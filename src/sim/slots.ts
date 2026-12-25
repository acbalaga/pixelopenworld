/**
 * Slots (POW-M9-07): a hook that holds a sign, or a gap that holds a plank. Whoever comes to one puts in
 * what they carry, takes out what it holds, or changes the one for the other. What it holds is in the
 * fixture's `fed`, which is saved with it.
 */
import { FIXTURES } from '../content/world/fixtures';
import { countItem, give, removeItem } from './items';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';

export function useSlot(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const slot = f ? FIXTURES[f.kind]?.slot : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  if (!f || !slot || !inv) return;
  const holds = f.fed?.[0];
  const mine = slot.takes.find((k) => k !== holds && countItem(inv, k) > 0);
  if (holds === undefined && mine === undefined) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  if (mine !== undefined) removeItem(inv, mine, 1);
  if (holds !== undefined) give(state, who, holds, 1, 'chest');
  f.fed = mine === undefined ? [] : [mine];
  f.open = mine !== undefined;
  const body = getComp(state.entities, id, 'body');
  if (body && slot.bridge) body.solid = !f.open;
  emit(state.events, {
    type: 'slotUsed',
    who,
    id,
    item: mine ?? (holds as string),
    step: mine === undefined ? 'taken' : holds === undefined ? 'put' : 'changed',
  });
}

/** True while a hook of this kind holds this sign. */
export const signOn = (state: SimState, rule: { hook: string; sign: string }): boolean =>
  query(state.entities, 'fixture').some((id) => {
    const f = getComp(state.entities, id, 'fixture');
    return f?.kind === rule.hook && f.fed?.[0] === rule.sign;
  });
