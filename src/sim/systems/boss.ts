import { findBoss } from '../../content/registry';
/**
 * Boss runtime (M4-08): phases, scripted attack patterns, hazards, health gates and the
 * non-combat objective route. All of it reads `content/creatures/bosses`. A boss is an ordinary
 * creature with a `boss` component, so every combat rule still applies to it.
 */

import type { BossDef, ObjectiveDone, Shatter, Summon } from '../../content/creatures/bosses/types';
import { centerPx, kill, startAttack } from '../combat/fighter';
import { len } from '../combat/geometry';
import { spawnCreature } from '../combat/enemy';
import { destroy, getComp, isAlive, query, setComp, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { ATTACKS } from '../../content/combat/attacks';
import { atPeace, douseTarget, firesOf } from '../bossFires';
import { applyStatus, drain } from '../statuses';
import { countItem } from '../items';
import { shutTap, tapOpen } from '../taps';
import { rippling } from '../mireWater';
import type { SimState } from '../state';
import { crownBossDone, crownBossTurn } from './bossCrown';
import { underSim } from '../under/hook';
import { desertBossDone, desertBossTurn, type Hands } from './bossDesert';

const TILE = 16;

/** Places a boss and its creature at a feet position in whole px. */
export function spawnBoss(
  state: SimState,
  bossId: string,
  xPx: number,
  yPx: number,
  spawner = -1,
): EntityId {
  const def = findBoss(bossId);
  if (!def) throw new Error(`unknown boss ${bossId}`);
  const id = spawnCreature(state, def.creature, xPx, yPx, spawner);
  setComp(state.entities, id, 'boss', {
    id: bossId,
    phase: 0,
    step: 0,
    wait: 0,
    phaseTick: state.tick,
    hazardHit: false,
    events: [],
    done: [],
  });
  return id;
}

/** True while a boss's phase has a pattern, so the creature's own attack choice stands aside. */
export function patternDriven(state: SimState, id: EntityId): boolean {
  const b = getComp(state.entities, id, 'boss');
  const def = b ? findBoss(b.id) : undefined;
  return !!b && !!def && (def.phases[b.phase]?.pattern.length ?? 0) > 0;
}

/** How near is too near for anyone to go unheard, px. */
const BESIDE_PX = 44;

/** True if a boss can tell where `who` is: always, unless it hunts by ripples (the Grey Heron). */
function heard(state: SimState, def: BossDef, phase: number, who: EntityId, d: number): boolean {
  if (!def.hears || d <= BESIDE_PX) return true;
  const px = def.hears.px[Math.min(phase, def.hears.px.length - 1)] ?? 0;
  return d <= px && rippling(state, who);
}

/** True if a boss that hunts by ripples has lost `who`: they stand still, or are too far to hear. */
export function lostTo(state: SimState, id: EntityId, who: EntityId): boolean {
  const b = getComp(state.entities, id, 'boss');
  const def = b ? findBoss(b.id) : undefined;
  // With all its fires burning it leaves whoever lit them alone (the Whitemane).
  if (def?.fires?.calm && atPeace(state, id)) return true;
  // While somebody stands its watch for it, the Regent has no quarrel with anyone.
  if (b?.watch) return true;
  const me = def?.hears ? centerPx(state, id) : null;
  const c = me ? centerPx(state, who) : null;
  if (!b || !def || !me || !c) return false;
  return !heard(state, def, b.phase, who, len({ x: c.x - me.x, y: c.y - me.y }));
}

/** Fixture kinds that switched on, were pressed, broke or opened this tick. */
function eventKinds(state: SimState): string[] {
  const out: string[] = [];
  for (const e of state.events.list) {
    let id: number | null = null;
    if (e.type === 'switchChanged' && e.on) id = e.id;
    else if (e.type === 'plateChanged' && e.pressed) id = e.id;
    else if (e.type === 'wallBroken' || e.type === 'gateOpened') id = e.id;
    const kind = id === null ? undefined : getComp(state.entities, id, 'fixture')?.kind;
    if (kind) out.push(kind);
  }
  return out;
}

/** True if a fixture of this kind stands open (broken, switched on, pressed). */
function fixtureOpen(state: SimState, kind: string): boolean {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind && f.open) return true;
  }
  return false;
}

function stepDone(state: SimState, done: ObjectiveDone, who: EntityId | null): boolean {
  if ('fixtureOpen' in done) return fixtureOpen(state, done.fixtureOpen);
  if ('flag' in done) {
    for (const j of state.entities.comps.journal) if (j?.flags.includes(done.flag)) return true;
    return false;
  }
  const inv = who === null ? undefined : getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  if (done.q === undefined) return countItem(inv, done.item) >= done.qty;
  let n = 0;
  for (const st of inv.slots) if (st?.item === done.item && (st.q ?? 0) >= done.q) n += st.qty;
  return n >= done.qty;
}

/**
 * Calls a phase's creatures in a ring around the boss, on open ground where there is any. Returns
 * their ids.
 */
function summon(state: SimState, id: EntityId, call: Summon): EntityId[] {
  const at = centerPx(state, id);
  const out: EntityId[] = [];
  if (!at) return out;
  for (let k = 0; k < call.count; k++) {
    const turn = (k / call.count) * Math.PI * 2;
    const x = Math.round(at.x + Math.cos(turn) * call.radius * TILE);
    const y = Math.round(at.y + Math.sin(turn) * call.radius * TILE) + 4;
    const solid = state.world?.solidAt(Math.floor(x / TILE), Math.floor((y - 4) / TILE)) ?? 0;
    const c = spawnCreature(
      state,
      call.creature,
      solid !== 0 ? Math.round(at.x) : x,
      solid !== 0 ? Math.round(at.y) + 8 : y,
    );
    emit(state.events, { type: 'spawned', id: c, creature: call.creature });
    out.push(c);
  }
  return out;
}

/** Lays a boss open: off its feet for `ticks`, whatever it was doing. */
function layOpen(state: SimState, id: EntityId, ticks: number): void {
  const f = getComp(state.entities, id, 'fighter');
  if (!f || f.state === 'dead') return;
  f.state = 'stagger';
  f.t = 0;
  f.atk = null;
  f.dv = { x: 0, y: 0 };
  applyStatus(state, id, 'dazed', id, { ticks });
  applyStatus(state, id, 'rooted', id, { ticks });
  emit(state.events, { type: 'staggerBreak', id });
}

/** What the desert's and the Crown's bosses do to anybody goes through here. */
const HANDS: Hands = {
  layOpen,
  hurt: (state, id, amount, by) => {
    drain(state, id, amount, by, 'hazard');
  },
  hold: (state, id, ticks) => {
    applyStatus(state, id, 'rooted', id, { ticks });
  },
  strike: (state, id, attack, at) => {
    startAttack(state, id, attack, at);
  },
};

/** Breaks a boss into pieces. It is nowhere to be hit until they come together. */
function breakApart(state: SimState, id: EntityId, def: BossDef, s: Shatter): void {
  const b = getComp(state.entities, id, 'boss');
  const body = getComp(state.entities, id, 'body');
  if (!b) return;
  b.shards = { until: state.tick + s.ticks, ids: summon(state, id, s) };
  if (body) body.solid = false;
  emit(state.events, { type: 'shattered', id, boss: def.id, step: 'apart' });
}

/** The pieces: each melts beside a lit fire, and those left at the end go home and mend it. */
function pieces(state: SimState, id: EntityId, def: BossDef, s: Shatter): void {
  const b = getComp(state.entities, id, 'boss');
  const f = getComp(state.entities, id, 'fighter');
  const pools = getComp(state.entities, id, 'pools');
  if (!b?.shards || !f || !pools) return;
  f.invuln = 2;
  const fires = firesOf(state, def).filter((x) => x.lit);
  const left = b.shards.ids.filter(
    (k) => isAlive(state.entities, k) && getComp(state.entities, k, 'fighter')?.state !== 'dead',
  );
  if (state.tick % 10 === 0)
    for (const k of left) {
      const at = centerPx(state, k);
      const hp = getComp(state.entities, k, 'pools')?.hpMax ?? 0;
      if (at && fires.some((x) => len({ x: x.at.x - at.x, y: x.at.y - at.y }) <= s.meltPx))
        drain(state, k, Math.ceil((hp * 10) / s.meltTicks), id, 'hazard');
    }
  if (left.length > 0 && state.tick < b.shards.until) return;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = true;
  b.shards = undefined;
  for (const k of left) destroy(state.entities, k);
  if (left.length > 0) {
    pools.hp = Math.min(
      pools.hpMax,
      pools.hp + Math.ceil((pools.hpMax * s.healPct * left.length) / 100),
    );
    emit(state.events, { type: 'shattered', id, boss: def.id, step: 'whole' });
  } else {
    layOpen(state, id, s.dazeTicks);
    emit(state.events, { type: 'shattered', id, boss: def.id, step: 'melted' });
  }
}

/** A charge that runs into something solid: the Ram King and his pillars. */
function crashes(state: SimState, id: EntityId, def: BossDef): void {
  const b = getComp(state.entities, id, 'boss');
  const f = getComp(state.entities, id, 'fighter');
  const p = getComp(state.entities, id, 'pos');
  const pools = getComp(state.entities, id, 'pools');
  if (!def.crash || !b || !f || !p || !pools) return;
  const was = b.lastAt;
  b.lastAt = { x: p.x, y: p.y };
  const a = f.atk === def.crash.attack ? ATTACKS[f.atk] : undefined;
  if (!was || !a || f.state !== 'attack') return;
  // From the second tick of the run: he is moving by then if he is going to.
  if (f.t < a.windup + 2 || f.t >= a.windup + a.active) return;
  const want = len({ x: f.dv.x, y: f.dv.y });
  if (want === 0 || len({ x: p.x - was.x, y: p.y - was.y }) > want / 3) return;
  drain(state, id, Math.ceil((pools.hpMax * def.crash.hurtPct) / 100), id, 'hazard');
  layOpen(state, id, def.crash.opens);
  emit(state.events, { type: 'bossCrash', id, boss: def.id });
}

/** Marks the hazards' tiles that hurt now, and hurts an avatar standing on one. */
function hazards(state: SimState, id: EntityId, def: BossDef, bossHome: { x: number; y: number }) {
  const b = getComp(state.entities, id, 'boss');
  if (!b) return;
  const phase = def.phases[b.phase];
  if (!phase?.hazards) return;
  for (const h of phase.hazards) {
    const t = (state.tick - b.phaseTick) % h.period;
    if (t < h.telegraph) b.hazardHit = false;
    if (h.opens && t === h.telegraph + h.active) layOpen(state, id, h.opens);
    if (t < h.telegraph || t >= h.telegraph + h.active) continue;
    if (b.hazardHit) continue;
    for (const a of query(state.entities, 'avatar', 'pos')) {
      if (getComp(state.entities, a, 'fighter')?.state === 'dead') continue;
      const c = centerPx(state, a);
      if (!c) continue;
      for (const [tx, ty] of h.tiles) {
        const cx = bossHome.x + tx * TILE;
        const cy = bossHome.y + ty * TILE;
        if (Math.abs(c.x - cx) <= TILE / 2 && Math.abs(c.y - cy) <= TILE / 2) {
          drain(state, a, h.damage, id, 'hazard');
          b.hazardHit = true;
        }
      }
    }
  }
}

/** Once per tick, after fixtures and before the dungeon system. */
export function bossSystem(state: SimState): void {
  const seen = eventKinds(state);
  for (const id of query(state.entities, 'boss', 'fighter', 'pos', 'pools')) {
    const b = getComp(state.entities, id, 'boss');
    const f = getComp(state.entities, id, 'fighter');
    const pools = getComp(state.entities, id, 'pools');
    const def = b ? findBoss(b.id) : undefined;
    if (!b || !f || !pools || !def) continue;
    if (b.resolved) continue;
    if (f.state === 'dead') {
      b.resolved = 'fight';
      desertBossDone(state, def);
      crownBossDone(state, def);
      emit(state.events, { type: 'bossResolved', id, boss: def.id, how: 'fight' });
      continue;
    }
    for (const k of seen) if (!b.events.includes(k)) b.events.push(k);

    // A health gate holds Health at its floor until its event has been seen. It acts before the
    // phase is worked out, so a burst cannot carry Health through the floor into the next phase.
    // The event alone is not enough: Ember and Stone hits land in the elements system, after this
    // one, and events are cleared at the start of the next tick, so the boss never saw them. A
    // fixture that stands open now (a bloom broken, a switch on) counts as seen, and stays seen.
    const gated = def.phases[b.phase]?.gate;
    if (gated && !b.events.includes(gated.until) && fixtureOpen(state, gated.until))
      b.events.push(gated.until);
    if (gated && !b.events.includes(gated.until)) {
      const floor = Math.ceil((pools.hpMax * gated.holdHpPct) / 100);
      if (pools.hp < floor) pools.hp = floor;
    }

    // Phases only move forward: the highest one whose trigger has been met.
    const hpPct = (pools.hp * 100) / pools.hpMax;
    let target = b.phase;
    def.phases.forEach((p, i) => {
      const met = 'hpPct' in p.enter ? hpPct <= p.enter.hpPct : b.events.includes(p.enter.event);
      if (met && i > target) target = i;
    });
    if (target !== b.phase) {
      b.phase = target;
      b.step = 0;
      b.wait = 0;
      b.phaseTick = state.tick;
      b.hazardHit = false;
      emit(state.events, { type: 'bossPhase', id, boss: def.id, phase: target });
      const call = def.phases[target]?.summon;
      if (call) summon(state, id, call);
      const split = def.phases[target]?.shatter;
      if (split) breakApart(state, id, def, split);
    }
    const phase = def.phases[b.phase];
    if (!phase) continue;
    if (b.shards) {
      if (phase.shatter) pieces(state, id, def, phase.shatter);
      continue;
    }
    crashes(state, id, def);
    const busy =
      desertBossTurn(state, id, def, HANDS) ||
      crownBossTurn(state, id, def, HANDS) ||
      (underSim()?.bossTurn(state, id, def, HANDS) ?? false);

    // The scripted pattern: one attack, a wait, the next, around.
    if (!busy && phase.pattern.length > 0 && f.state === 'idle' && f.hitstop === 0) {
      if (b.wait > 0) b.wait--;
      // On its way to a fire, or at peace, it has no eyes for anyone.
      else if (!douseTarget(state, id) && !atPeace(state, id)) {
        const me = centerPx(state, id);
        let aim: { x: number; y: number } | null = null;
        let best = Infinity;
        for (const a of query(state.entities, 'avatar', 'pos')) {
          if (getComp(state.entities, a, 'fighter')?.state === 'dead') continue;
          const c = centerPx(state, a);
          if (!c || !me) continue;
          const d = len({ x: c.x - me.x, y: c.y - me.y });
          if (!heard(state, def, b.phase, a, d)) continue;
          if (d < best && d <= 400) {
            best = d;
            aim = c;
          }
        }
        const step = phase.pattern[b.step % phase.pattern.length];
        // Old Proof drinks what stands open, and it changes what it does next.
        const drink = def.drinks?.find((k) => tapOpen(state, k.tap));
        if (aim && step && startAttack(state, id, drink?.attack ?? step.attack, aim)) {
          if (drink) {
            shutTap(state, drink.tap);
            emit(state.events, { type: 'bossDrank', id, boss: def.id, tap: drink.tap });
            if (drink.hurtPct > 0)
              drain(state, id, Math.ceil((pools.hpMax * drink.hurtPct) / 100), -1, 'hazard');
          }
          b.wait = step.wait;
          b.step = (b.step + 1) % phase.pattern.length;
        }
      }
    }

    const home = getComp(state.entities, id, 'ai')?.home ?? getComp(state.entities, id, 'pos');
    if (home) hazards(state, id, def, { x: home.x / SUBPX, y: home.y / SUBPX });

    // The other way out: every step of the objective graph, in order.
    if (def.objective) {
      const who = query(state.entities, 'avatar')[0] ?? null;
      for (const s of def.objective.steps) {
        if (b.done.includes(s.id) || !s.requires.every((r) => b.done.includes(r))) continue;
        if (stepDone(state, s.done, who)) {
          b.done.push(s.id);
          emit(state.events, { type: 'bossObjective', id, boss: def.id, step: s.id });
        }
      }
      if (def.objective.steps.every((s) => b.done.includes(s.id))) {
        b.resolved = 'objective';
        desertBossDone(state, def);
        crownBossDone(state, def);
        // What was done to it was done to it today: tomorrow's has to be followed again.
        const flags = who === null ? undefined : getComp(state.entities, who, 'journal')?.flags;
        for (const s of def.objective.steps) {
          const k = flags && 'flag' in s.done ? flags.indexOf(s.done.flag) : -1;
          if (k >= 0 && 'flag' in s.done && s.done.flag.startsWith('followed:'))
            flags!.splice(k, 1);
        }
        // The same death path as a fight, so the reward table, the ledger and any way this boss
        // keeps shut all work as they do for a kill. Only the line it is announced with differs.
        kill(state, id);
        emit(state.events, { type: 'bossResolved', id, boss: def.id, how: 'objective' });
      }
    }
  }
}
