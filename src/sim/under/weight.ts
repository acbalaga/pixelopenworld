/**
 * The Weighing Rooms (POW-M9-09): what somebody weighs is them, the iron they wear, and the stones they carry.
 * A stone belongs to its room. Beams hang level or they don't, a thin floor bears so much, and a draft
 * carries off whoever is too light for it.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { MOVEMENT } from '../../content/balance/movement';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { setGate } from '../systems/desertRooms';
import { nudge } from '../systems/movement';
import { tapOpen } from '../taps';
import { deepOf, heroes, inLane, rulesOf, say, tileAt, way } from './deep';
import { ironOn } from './iron';

const TILE = 16;

export const weightOf = (state: SimState, who: EntityId): number =>
  UC.weight.you + ironOn(state, who, true) + (state.deep?.stones ?? 0);

/** What is in a pan. */
export function inPan(state: SimState, kind: string): number {
  const r = FIXTURES[kind]?.under;
  return state.deep?.pans[kind] ?? (r?.is === 'pan' ? r.starts : 0);
}

/** A hand on a pile: one more stone, and past the most of them, all of them back. */
export function usePile(state: SimState, who: EntityId, kind: string, most: number): void {
  const d = deepOf(state);
  d.hand = { kind, take: true };
  d.stones = d.stones >= most ? 0 : d.stones + 1;
  say(state, who, d.stones === 0 ? 'stonesBack' : 'stone', weightOf(state, who));
}

/** A hand on a pan. It takes for as long as it came to take, and gives for as long as it came to give. */
export function usePan(state: SimState, who: EntityId, kind: string): void {
  const d = deepOf(state);
  const has = inPan(state, kind);
  if (d.hand?.kind !== kind) d.hand = { kind, take: d.stones === 0 };
  if (d.hand.take && has === 0) d.hand.take = false;
  if (!d.hand.take && d.stones === 0) d.hand.take = true;
  if (d.hand.take && has === 0)
    return void emit(state.events, { type: 'denied', id: who, reason: 'requires' });
  const n = d.hand.take ? 1 : -1;
  d.stones += n;
  d.pans[kind] = has - n;
  say(state, who, n > 0 ? 'panLess' : 'panMore', has - n);
}

/** Whether a beam hangs level: as many in the one side as in the other. */
export function level(state: SimState, beam: string): boolean {
  let n = 0;
  for (const { kind, rule } of rulesOf(state, 'pan'))
    if (rule.beam === beam) n += inPan(state, kind) * (rule.side === 'a' ? 1 : -1);
  return n === 0;
}

export function weightSystem(state: SimState): void {
  for (const { id, rule } of rulesOf(state, 'level'))
    setGate(state, id, level(state, rule.beam) || (!!rule.or && tapOpen(state, rule.or)));
  const d = deepOf(state);
  let gives = false;
  for (const { id, rule } of rulesOf(state, 'thin', 'draft'))
    for (const h of heroes(state)) {
      if (!inLane(state, id, rule.lane, h.tile)) continue;
      const w = weightOf(state, h.id);
      if (rule.is === 'draft') {
        if (w >= rule.holds) continue;
        const n = Math.round((MOVEMENT.walkSpeed * UC.weight.draftPct) / 100);
        nudge(state, h.id, way(rule.dir).x * n, way(rule.dir).y * n);
        if (state.tick % 90 === 0) say(state, h.id, 'draft', rule.holds);
        continue;
      }
      if (w <= rule.bears) continue;
      gives = true;
      if (++d.thin < UC.weight.thinTicks) continue;
      d.thin = 0;
      const p = getComp(state.entities, h.id, 'pos')!;
      const t = tileAt(getComp(state.entities, id, 'pos')!);
      p.x = ((t.x + rule.back[0]) * TILE + TILE / 2) * SUBPX;
      p.y = ((t.y + rule.back[1] + 1) * TILE - 2) * SUBPX;
      const pools = getComp(state.entities, h.id, 'pools');
      if (pools) {
        const amount = Math.min(pools.hp - 1, Math.ceil((pools.hpMax * UC.weight.thinPct) / 100));
        pools.hp -= amount;
        emit(state.events, { type: 'fell', who: h.id, amount });
      }
      say(state, h.id, 'through', rule.bears);
    }
  if (!gives) d.thin = 0;
}
