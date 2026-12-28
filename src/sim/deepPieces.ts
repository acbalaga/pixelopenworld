/**
 * What the pieces of the Undercroft's last five depths do, wherever they are taken (POW-M9-09). The Honest Pan is
 * read by the shop's own panel, and the Sleeper's Tune is a song (`sim/performance`).
 */
import { UNDERCROFT as UC } from '../content/balance/undercroft';
import { restOf } from './combat/knowledge';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';
import { dayIndex } from './time';

/** North, on a finger: it turns the next thing that flies at whoever wears it, and then finds itself again. */
export function northTurns(state: SimState, who: EntityId): boolean {
  const worn = getComp(state.entities, who, 'inventory')?.equipment.accessory?.item;
  if (worn !== 'item.north_ring' || state.tick < (state.northRest ?? 0)) return false;
  state.northRest = state.tick + restOf(state, who, UC.northTicks);
  emit(state.events, { type: 'under', who, step: 'north' });
  return true;
}

const COAT = 'uc.coat.';
const inCoat = (state: SimState, who: EntityId): boolean =>
  getComp(state.entities, who, 'inventory')?.equipment.body?.item === 'item.yesterdays_coat';

/** Remembers where whoever wears Yesterday's Coat has just been. */
export function coatSystem(state: SimState): void {
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos')!;
    // Through a door, or out of the coat, there is no yesterday to go back to.
    if (!inCoat(state, who) || state.events.list.some((e) => e.type === 'roomChanged'))
      state.trail = undefined;
    if (!inCoat(state, who)) continue;
    const t = (state.trail ??= []);
    t.push({ x: p.x, y: p.y });
    if (t.length > UC.coat.back) t.shift();
  }
}

/** The Health the coat leaves whoever would have fallen, once a day, back where they stood. Or null. */
export function coatSaves(state: SimState, who: EntityId): number | null {
  if (!getComp(state.entities, who, 'avatar') || !inCoat(state, who)) return null;
  const j = getComp(state.entities, who, 'journal');
  const p = getComp(state.entities, who, 'pos');
  const pools = getComp(state.entities, who, 'pools');
  const today = `${COAT}${dayIndex(state.worldTick)}`;
  if (!j || !p || !pools || j.flags.includes(today)) return null;
  j.flags = [...j.flags.filter((f) => !f.startsWith(COAT)), today];
  const back = state.trail?.[0];
  if (back) {
    p.x = back.x;
    p.y = back.y;
  }
  emit(state.events, { type: 'under', who, step: 'coat' });
  return Math.max(1, Math.ceil((pools.hpMax * UC.coat.hpPct) / 100));
}

/** The Listener's Bell: everything alive shows for a moment, walls or no walls. */
export function ringListener(state: SimState, who: EntityId, item: string): boolean {
  if (state.tick < (state.heedRest ?? 0)) {
    emit(state.events, { type: 'denied', id: who, reason: 'cooldown' });
    return true;
  }
  state.heedRest = state.tick + restOf(state, who, UC.bell.rest);
  state.heed = state.tick + UC.bell.ticks;
  emit(state.events, { type: 'gadgetUsed', who, item, gadget: 'heed' });
  return true;
}
