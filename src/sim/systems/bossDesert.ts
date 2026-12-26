/**
 * What the Glass Desert's four bosses do besides strike (POW-M9-07, regions/07-glass-desert): a beam that
 * comes back off a mirror (the Lens), a rule written up in the middle of a fight (the Recorder), a floor
 * that runs toward the middle and sand let down from the roof (the Grinder), and lying in the light to
 * mend (the Noon Lion). The numbers are in each `BossDef`.
 */
import { ATTACKS } from '../../content/combat/attacks';
import type { BossDef } from '../../content/creatures/bosses/types';
import { centerPx } from '../combat/center';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';
import { shutTap, tapOpen } from '../taps';
import { nudge } from './movement';

/** What the boss system lends these: laying a boss open, Health lost, and feet held. */
export interface Hands {
  layOpen(state: SimState, id: EntityId, ticks: number): void;
  hurt(state: SimState, id: EntityId, amount: number, by: EntityId): void;
  hold(state: SimState, id: EntityId, ticks: number): void;
  strike(state: SimState, id: EntityId, attack: string, at: Vec): void;
}

const TILE = 16;
/** Ticks before the same foot is fined again. */
const FINE_REST = 45;

/** Costs a boss part of its Health and lays it open. */
function pays(hands: Hands, state: SimState, id: EntityId, pct: number, opens: number): void {
  const hpMax = getComp(state.entities, id, 'pools')?.hpMax ?? 0;
  hands.hurt(state, id, Math.ceil((hpMax * pct) / 100), id);
  hands.layOpen(state, id, opens);
}

const alive = (state: SimState, id: EntityId): boolean =>
  getComp(state.entities, id, 'fighter')?.state !== 'dead';

const heroes = (state: SimState): { id: EntityId; at: Vec }[] =>
  query(state.entities, 'avatar', 'pos').flatMap((id) => {
    const at = alive(state, id) ? centerPx(state, id) : null;
    return at ? [{ id, at }] : [];
  });

/** The Lens: its beam against a mirror somebody has turned and stands behind. */
function turnback(state: SimState, id: EntityId, def: BossDef, hands: Hands): void {
  const r = def.turnback;
  const f = getComp(state.entities, id, 'fighter');
  const me = r ? centerPx(state, id) : null;
  if (!r || !f || !me || f.state !== 'attack' || f.atk !== r.attack) return;
  if (f.t !== (ATTACKS[r.attack]?.windup ?? 0) - 1) return;
  const aim = len(f.aim);
  if (aim === 0) return;
  const u = { x: f.aim.x / aim, y: f.aim.y / aim };
  const along = (p: Vec): { on: number; off: number } => {
    const d = { x: p.x - me.x, y: p.y - me.y };
    return { on: d.x * u.x + d.y * u.y, off: Math.abs(d.x * u.y - d.y * u.x) };
  };
  for (const q of query(state.entities, 'fixture', 'pos')) {
    const m = getComp(state.entities, q, 'fixture');
    const p = getComp(state.entities, q, 'pos');
    if (!m?.open || !p || !r.mirrors.includes(m.kind)) continue;
    const at = along({ x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 });
    if (at.on <= 0 || at.off > r.px) continue;
    if (!heroes(state).some((h) => along(h.at).on > at.on && along(h.at).off <= r.px)) continue;
    m.open = false;
    emit(state.events, { type: 'switchChanged', id: q, on: false });
    pays(hands, state, id, r.hurtPct, r.opens);
    emit(state.events, { type: 'turnedBack', id, boss: def.id });
    return;
  }
}

/** Puts one of the Recorder's boards up or down, with no hand on it. */
function board(state: SimState, kind: string, up: boolean): void {
  for (const q of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, q, 'fixture');
    if (f?.kind === kind) f.open = up;
  }
}

function decrees(state: SimState, id: EntityId, def: BossDef, hands: Hands): void {
  const r = def.decrees;
  const b = getComp(state.entities, id, 'boss');
  if (!r || !b) return;
  if (!b.decree) {
    for (const k of r.boards) if (tapOpen(state, k)) board(state, k, false);
    if (!r.phases.includes(b.phase)) return;
    b.decreeAt ??= state.tick + Math.floor(r.every / 3);
    if (state.tick < b.decreeAt) return;
    const n = b.decrees ?? 0;
    b.decrees = n + 1;
    b.decree = {
      rule: r.rules[n % r.rules.length]!,
      board: r.boards[(n * 2 + 1) % r.boards.length]!,
    };
    board(state, b.decree.board, true);
    emit(state.events, { type: 'decree', id, step: 'made', rule: b.decree.rule });
    return;
  }
  const { rule } = b.decree;
  if (!tapOpen(state, b.decree.board)) {
    b.decree = undefined;
    b.decreeAt = state.tick + r.every;
    pays(hands, state, id, r.hurtPct, r.opens);
    emit(state.events, { type: 'decree', id, step: 'lifted', rule });
    return;
  }
  if (state.tick < (b.finedAt ?? 0)) return;
  for (const h of heroes(state)) {
    const broke =
      rule === 'run'
        ? getComp(state.entities, h.id, 'avatar')?.sprinting === true
        : state.events.list.some((e) =>
            rule === 'roll'
              ? e.type === 'dodgeStarted' && e.id === h.id
              : e.type === 'techniqueUsed' && e.who === h.id,
          );
    if (!broke) continue;
    const hpMax = getComp(state.entities, h.id, 'pools')?.hpMax ?? 0;
    b.finedAt = state.tick + FINE_REST;
    hands.hurt(state, h.id, Math.ceil((hpMax * r.finePct) / 100), id);
    emit(state.events, { type: 'decree', id, step: 'broken', rule });
  }
}

/** The Grinder: the floor runs toward it, on a beat. */
function drags(state: SimState, id: EntityId, def: BossDef): void {
  const r = def.drags;
  const b = getComp(state.entities, id, 'boss');
  const me = r ? centerPx(state, id) : null;
  if (!r || !b || !me || !r.phases.includes(b.phase)) return;
  if (getComp(state.entities, id, 'fighter')?.state === 'stagger') return;
  const t = (state.tick - b.phaseTick) % r.period;
  // The beat begins with a rest, so a phase never opens with somebody already on the slide.
  if (t < r.period - r.on) return;
  if (t === r.period - r.on) emit(state.events, { type: 'bossDrag', id });
  for (const h of heroes(state)) {
    const d = { x: me.x - h.at.x, y: me.y - h.at.y };
    const l = len(d);
    if (l > r.px || l < TILE) continue;
    nudge(state, h.id, Math.round((d.x / l) * r.pull), Math.round((d.y / l) * r.pull));
  }
}

/** Sand let down by a lever, on whatever stands under it. */
function falls(state: SimState, id: EntityId, def: BossDef, hands: Hands): void {
  const r = def.falls;
  const home = getComp(state.entities, id, 'ai')?.home;
  const me = r ? centerPx(state, id) : null;
  if (!r || !home || !me) return;
  for (const e of state.events.list.slice()) {
    if (e.type !== 'switchChanged' || !e.on) continue;
    const kind = getComp(state.entities, e.id, 'fixture')?.kind;
    const s = r.spots.find((k) => k.lever === kind);
    if (!s) continue;
    const at = { x: home.x / SUBPX + s.at[0] * TILE, y: home.y / SUBPX + s.at[1] * TILE };
    const hit = len({ x: me.x - at.x, y: me.y - at.y }) <= r.px;
    emit(state.events, { type: 'sandFall', ...at, hit });
    if (hit) pays(hands, state, id, r.hurtPct, r.opens);
  }
}

/** The Noon Lion lies in the light. True while it does, and has no eyes for anyone. */
function basks(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  const r = def.basks;
  const b = getComp(state.entities, id, 'boss');
  const f = getComp(state.entities, id, 'fighter');
  const pools = getComp(state.entities, id, 'pools');
  if (!r || !b || !f || !pools || b.basked || !r.phases.includes(b.phase)) return false;
  if (state.tick === b.phaseTick) emit(state.events, { type: 'basking', id, step: 'down' });
  if (r.lenses.every((k) => tapOpen(state, k))) {
    b.basked = true;
    hands.layOpen(state, id, r.opens);
    emit(state.events, { type: 'basking', id, step: 'up' });
    return false;
  }
  hands.hold(state, id, 3);
  if (f.state === 'attack') {
    f.state = 'idle';
    f.atk = null;
    f.dv = { x: 0, y: 0 };
  }
  if ((state.tick - b.phaseTick) % r.every === r.every - 1)
    pools.hp = Math.min(pools.hpMax, pools.hp + Math.ceil((pools.hpMax * r.healPct) / 100));
  return true;
}

/** Everything above, once a tick for a boss that is up. True while it leaves its pattern alone. */
export function desertBossTurn(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  turnback(state, id, def, hands);
  decrees(state, id, def, hands);
  drags(state, id, def);
  falls(state, id, def, hands);
  return basks(state, id, def, hands);
}

/** When a boss is down, or gone to sleep: no rule of its stands. */
export function desertBossDone(state: SimState, def: BossDef): void {
  for (const k of def.decrees?.boards ?? []) shutTap(state, k);
}
