/**
 * The Bottom (POW-M9-09): the lamps on the way in, that have to be lit together once and can then be put out in
 * their order, and what the Sleeper makes of its own. Every lamp of its hall that burns wakes another part of
 * it. With none lit anywhere, somebody who knows how can play it back to sleep.
 */
import type { BossDef } from '../../content/creatures/bosses/types';
import type { UnderRule } from '../../content/world/underRules';
import { centerPx } from '../combat/center';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { pointsOf } from '../skills';
import type { SimState } from '../state';
import type { Hands } from '../systems/bossDesert';
import { tapOpen } from '../taps';
import { deepOf, heroes, rulesOf, say } from './deep';

const WICK = 'uc.wick.';
const flagsOf = (state: SimState, who: EntityId): string[] =>
  getComp(state.entities, who, 'journal')?.flags ?? [];

/** Whether any lamp on the way in still burns. The rooms are too far apart to look, so the journal says. */
export const wicksLit = (state: SimState): boolean =>
  heroes(state).some((h) => flagsOf(state, h.id).some((f) => f.startsWith(WICK)));

/** Whether the Sleeper stirs at all: a lamp on the way in, or one of its own. */
export function stirs(state: SimState): boolean {
  if (wicksLit(state)) return true;
  return query(state.entities, 'fixture').some((id) => {
    const f = getComp(state.entities, id, 'fixture')!;
    return f.open && f.kind.startsWith('fixture.uc10_sleep_');
  });
}

/** Lights one of them, or puts it out in its turn. */
export function useWick(
  state: SimState,
  who: EntityId,
  id: EntityId,
  r: Extract<UnderRule, { is: 'wick' }>,
): void {
  const f = getComp(state.entities, id, 'fixture');
  const j = getComp(state.entities, who, 'journal');
  if (!f || !j) return;
  const lit = (n: number): boolean => j.flags.includes(WICK + n);
  if (!f.open) {
    f.open = true;
    if (!lit(r.nth)) j.flags.push(WICK + r.nth);
    emit(state.events, { type: 'switchChanged', id, on: true });
    const all = Array.from({ length: r.of }, (_, i) => i + 1).every(lit);
    if (all && !j.flags.includes(r.opens)) {
      j.flags.push(r.opens);
      emit(state.events, { type: 'flagSet', who, flag: r.opens });
      say(state, who, 'bottom');
    }
    return;
  }
  // It has to have been a lit place once. After that it can go dark again, from the first lamp on.
  if (!j.flags.includes(r.opens)) return say(state, who, 'wickStays');
  for (let n = 1; n < r.nth; n++) if (lit(n)) return say(state, who, 'wickTurn');
  f.open = false;
  j.flags = j.flags.filter((x) => x !== WICK + r.nth);
  emit(state.events, { type: 'switchChanged', id, on: false });
  say(state, who, wicksLit(state) ? 'wickOut' : 'dark');
}

/** Sits down beside it. */
export function useLull(
  state: SimState,
  who: EntityId,
  id: EntityId,
  r: Extract<UnderRule, { is: 'lull' }>,
): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f || f.open) return;
  if (stirs(state)) return say(state, who, 'awake');
  if (!r.skills.some((s) => pointsOf(state, who, s) >= r.points))
    return void emit(state.events, { type: 'doorLocked', id, who, key: r.skills[0]! });
  f.open = true;
  emit(state.events, { type: 'switchChanged', id, on: true });
}

/** One part of the Sleeper after another, out of the ones whose lamps burn. */
export function sleeperWakes(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  const w = def.wakes;
  const f = getComp(state.entities, id, 'fighter');
  const me = centerPx(state, id);
  const who = heroes(state)[0];
  if (!w || !f || !me || !who) return false;
  const d = deepOf(state);
  d.wake ??= { at: state.tick + w.every, n: 0 };
  if (state.tick < d.wake.at || f.state !== 'idle') return false;
  const up = w.attacks.filter((_, i) => tapOpen(state, w.lamps[i]!));
  // The more of it is awake, the sooner the next part stirs.
  d.wake.at = state.tick + Math.round(w.every / Math.max(1, up.length * 0.75));
  if (up.length === 0) return false;
  const attack = up[d.wake.n++ % up.length]!;
  hands.strike(state, id, attack, who.at);
  if (attack !== w.snuffs) return true;
  // The breath goes toward whoever it is after, and the lamp nearest them goes with it.
  let out: EntityId | null = null;
  let least = Infinity;
  for (const o of query(state.entities, 'fixture', 'pos')) {
    const g = getComp(state.entities, o, 'fixture')!;
    if (!g.open || !w.lamps.includes(g.kind)) continue;
    const p = getComp(state.entities, o, 'pos')!;
    const off = len({ x: p.x / SUBPX - who.at.x, y: p.y / SUBPX - who.at.y });
    if (off >= least) continue;
    least = off;
    out = o;
  }
  if (out !== null) {
    const g = getComp(state.entities, out, 'fixture')!;
    g.open = false;
    delete g.until;
    emit(state.events, { type: 'switchChanged', id: out, on: false });
  }
  return true;
}

/** Puts each lamp on the way in as the journal has it, for a room that has just come into view. */
export function wickSystem(state: SimState): void {
  const h = heroes(state)[0];
  if (!h) return;
  const flags = flagsOf(state, h.id);
  for (const { id, rule } of rulesOf(state, 'wick')) {
    const f = getComp(state.entities, id, 'fixture')!;
    f.open = flags.includes(WICK + rule.nth);
  }
}
