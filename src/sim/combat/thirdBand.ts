import { PERFORM } from '../../content/balance/festivals';
import { STATUS_BALANCE as SB } from '../../content/balance/status';
import { TECHNIQUE_BALANCE as TB } from '../../content/balance/techniques';
import { HARMFUL_STATUSES, type StatusId } from '../../content/combat/statuses';
import { TECHNIQUES } from '../../content/combat/techniques';
import { findCreature } from '../../content/registry';
import { dayIndex } from '../time';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { nextU32 } from '../kernel/rng';
import { give, rollDrops } from '../items';
import { earnCoin } from '../ledger';
import { isPartyEnt } from '../party';
import { inSquare } from '../performance';
import type { SimState } from '../state';
import { coatOf } from '../dot';
import { activeMods, applyMods, modAdd } from '../mods';
import { applyStatus, clearStatus, drain, hasStatus } from '../statuses';
import { centerPx } from './fighter';
import { len } from './geometry';
import { knows } from './knowledge';

/**
 * The third technique band (POW-M8-09 part B, design/14 section 5): the rules that are not a plain
 * hit. Fighter hit resolution reads the stances (Counter Grip, Stoneskin, Riposte) itself; what
 * those and the band's hits set going (Dazed on a thrown attacker, the statuses a hit inflicts,
 * Echo's repeat, Riposte's window) runs here off the tick's events.
 */

/** The units the caster counts as companions: party members' and a tamed companion. */
function companions(state: SimState, who: EntityId): EntityId[] {
  const out: EntityId[] = [];
  for (const id of state.crowd?.ents.keys() ?? []) if (isPartyEnt(state, id)) out.push(id);
  const c = state.companionRt?.ent;
  if (c !== undefined && c !== who) out.push(c);
  return out;
}

const near = (state: SimState, a: EntityId, b: EntityId, radius: number): boolean => {
  const p = centerPx(state, a);
  const q = centerPx(state, b);
  return !!p && !!q && len({ x: p.x - q.x, y: p.y - q.y }) <= radius;
};

/** The families of weapon a poison can be put on: what is swung or shot, never a spell. */
const COATED: ReadonlySet<string> = new Set(['blades', 'heavy', 'polearms', 'unarmed', 'archery']);

/** A feather (POW-M12-20): a perfect dodge gives a little Health back. */
function lighten(state: SimState, who: EntityId): void {
  const pools = getComp(state.entities, who, 'pools');
  const n = pools ? modAdd(activeMods(state, who), 'dodgeHp') : 0;
  if (!pools || n <= 0 || pools.hp <= 0) return;
  const before = pools.hp;
  pools.hp = Math.min(pools.hpMax, pools.hp + n);
  if (pools.hp > before)
    emit(state.events, {
      type: 'healed',
      id: who,
      src: who,
      amount: pools.hp - before,
      tag: 'feather',
    });
}

/** Cleanse: harmful statuses off the caster and companions near, and a little Health. */
function cleanse(state: SimState, who: EntityId, heal: number, radius: number): void {
  for (const id of [who, ...companions(state, who).filter((c) => near(state, who, c, radius))])
    for (const s of HARMFUL_STATUSES) clearStatus(state, id, s);
  const pools = getComp(state.entities, who, 'pools');
  if (pools && pools.hp > 0) {
    const before = pools.hp;
    pools.hp = Math.min(pools.hpMax, pools.hp + applyMods(heal, 'healPct', activeMods(state, who)));
    if (pools.hp > before)
      emit(state.events, {
        type: 'healed',
        id: who,
        src: who,
        amount: pools.hp - before,
        tag: 'cleanse',
      });
  }
  emit(state.events, { type: 'cleansed', who });
}

/** Rally starts: Courage to party members, a companion and Travelers near the song. */
function rallyStarts(state: SimState, who: EntityId, radius: number): void {
  for (const id of [...companions(state, who), ...(state.crowd?.ents.keys() ?? [])])
    if (id !== who && near(state, who, id, radius)) applyStatus(state, id, 'courage', who);
}

/** True for a creature that has not noticed anyone: it is idle or wandering, with no target. */
function unaware(state: SimState, id: EntityId): boolean {
  const ai = getComp(state.entities, id, 'ai');
  return !!ai && ai.target === null && (ai.state === 'idle' || ai.state === 'wander');
}

/**
 * Pickpocket: from Hide, one roll of the drop table of an unaware creature within `reach`, the
 * locked one first. Each creature once. Coin and items are made under `pickpocket`, and the pick
 * is counted in `ledger.picks`, which bounds them as kills bound loot.
 */
export function pickpocket(state: SimState, who: EntityId, reach: number): boolean {
  const f = getComp(state.entities, who, 'fighter');
  if (!f) return false;
  const ok = (id: EntityId): boolean => {
    const ai = getComp(state.entities, id, 'ai');
    const g = getComp(state.entities, id, 'fighter');
    return (
      !!ai &&
      !!g &&
      g.team === 1 &&
      g.state !== 'dead' &&
      !ai.picked &&
      !ai.patrol &&
      unaware(state, id) &&
      near(state, who, id, reach)
    );
  };
  let target: EntityId | null = f.lock !== null && ok(f.lock) ? f.lock : null;
  if (target === null) {
    let best = Infinity;
    for (const id of query(state.entities, 'ai', 'fighter', 'pos')) {
      if (!ok(id)) continue;
      const p = centerPx(state, id);
      const me = centerPx(state, who);
      const d = p && me ? len({ x: p.x - me.x, y: p.y - me.y }) : Infinity;
      if (d < best) {
        best = d;
        target = id;
      }
    }
  }
  const ai = target === null ? undefined : getComp(state.entities, target, 'ai');
  const kind = target === null ? undefined : getComp(state.entities, target, 'combatant')?.kind;
  const def = kind ? findCreature(kind) : undefined;
  if (target === null || !ai || !kind || !def) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return false;
  }
  ai.picked = true;
  const picks = (state.ledger.picks ??= {});
  picks[kind] = (picks[kind] ?? 0) + 1;
  const got: { item: string; qty: number }[] = [];
  for (const d of rollDrops(state.rng.loot, def.drops)) {
    if (d.item === 'item.coin') earnCoin(state, who, d.qty, 'pickpocket');
    else give(state, who, d.item, d.qty, 'pickpocket');
    got.push(d);
  }
  emit(state.events, { type: 'pickpocketed', who, target, kind, items: got });
  return true;
}

/**
 * Rally ends: in a town square, each Traveler near the player may tip, inside Performance's daily
 * tip cap (the same `tip` ledger line and cap the busking songs use).
 */
export function rallyEnds(state: SimState, who: EntityId): void {
  const at = centerPx(state, who);
  if (!at || !inSquare(at.x, at.y)) return;
  const pf = state.perform;
  const day = dayIndex(state.worldTick);
  if (pf.tipsDay !== day) {
    pf.tipsDay = day;
    pf.tips = 0;
  }
  let tip = 0;
  for (const id of state.crowd?.ents.keys() ?? []) {
    if (!near(state, who, id, TB.rally.radius)) continue;
    if (nextU32(state.rng.combat) % 100 >= TB.rally.tipPct) continue;
    tip += TB.rally.tipCoin;
  }
  tip = Math.max(0, Math.min(tip, PERFORM.tipsPerDayMax - pf.tips));
  if (tip <= 0) return;
  earnCoin(state, who, tip, 'tip');
  pf.tips += tip;
  emit(state.events, { type: 'rallyTipped', who, coin: tip });
}

/** The statuses this tick's hits inflict, Riposte's window, a thrown attacker's Daze, Echo. */
export function thirdBandSystem(state: SimState): void {
  const count = state.events.list.length;
  const riposte = TECHNIQUES['technique.evasion_riposte'];
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (!e) continue;
    if (e.type === 'techniqueUsed' || e.type === 'perform') {
      // A technique's effects that reach past the caster's own fight: Cleanse, Pickpocket, Rally.
      const t = TECHNIQUES[e.technique];
      for (const x of t?.effects ?? []) {
        if (e.type === 'techniqueUsed' && x.kind === 'cleanse')
          cleanse(state, e.who, x.heal, x.radius);
        else if (e.type === 'techniqueUsed' && x.kind === 'pickpocket')
          pickpocket(state, e.who, x.reach);
        else if (e.type === 'techniqueUsed' && x.kind === 'rally')
          rallyStarts(state, e.who, x.radius);
        else if (e.type === 'perform' && x.kind === 'rally') rallyEnds(state, e.who);
      }
    } else if (e.type === 'perfectDodge') {
      if (riposte && knows(state, e.id, riposte)) applyStatus(state, e.id, 'riposte', e.id);
      lighten(state, e.id);
    } else if (e.type === 'caught') {
      applyStatus(state, e.src, 'dazed', e.who, { ticks: TB.counterGrip.dazedTicks });
    } else if (e.type === 'damageDealt') {
      if (getComp(state.entities, e.dst, 'fighter')?.state === 'dead') continue;
      for (const x of e.inflict ?? []) {
        const base = x.ticks ?? undefined;
        const ticks =
          base !== undefined && e.bonus && x.staggeredPct
            ? Math.floor((base * x.staggeredPct) / 100)
            : base;
        applyStatus(
          state,
          e.dst,
          x.status as StatusId,
          e.src,
          ticks !== undefined ? { ticks } : {},
        );
      }
      // A poison on the weapon goes on with every blow of it (POW-M12-20).
      if (COATED.has(e.tag) && e.amount > 0 && e.src !== e.dst && coatOf(state, e.src) > 0)
        applyStatus(state, e.dst, 'poisoned', e.src);
      // Echo: the next damage the marked target takes lands again at half. Not its own repeat.
      if (e.tag !== 'echo' && e.amount > 0 && hasStatus(state, e.dst, 'echoed')) {
        clearStatus(state, e.dst, 'echoed');
        drain(state, e.dst, Math.max(1, Math.floor((e.amount * TB.echo.pct) / 100)), e.src, 'echo');
      }
    }
  }
  // Fire Field: whatever stands in the burning ground catches fire.
  if (state.tick % SB.fireField.every !== 0) return;
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (c?.kind !== 'fire' || !p) continue;
    // It burns whoever lit it, and spares the rest of their side.
    const side = getComp(state.entities, c.src, 'fighter')?.team;
    for (const u of query(state.entities, 'fighter', 'pos')) {
      const f = getComp(state.entities, u, 'fighter');
      if (!f || f.state === 'dead' || (u !== c.src && f.team === side)) continue;
      const q = centerPx(state, u);
      if (q && len({ x: q.x - p.x / SUBPX, y: q.y - p.y / SUBPX }) <= c.radius)
        applyStatus(state, u, 'burning', c.src);
    }
  }
}
