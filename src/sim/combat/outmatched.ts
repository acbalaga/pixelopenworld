import { TEMPERAMENT } from '../../content/balance/temperament';
import { ITEMS } from '../../content/items';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/** How hard a creature is: its tier, or the step past the last one that far land has given it. */
export const hardnessOf = (state: SimState, id: EntityId): number => {
  const c = getComp(state.entities, id, 'combatant');
  return c ? (c.hard ?? c.tier) : 0;
};

/** The tier of the weapon in the main hand. Bare hands have none. */
export function weaponTier(state: SimState, who: EntityId): number {
  const main = getComp(state.entities, who, 'inventory')?.equipment.main;
  return (main && ITEMS[main.item]?.tier) || 0;
}

/** Whether a creature is so far above the weapon in hand that its name has a mark (POW-M11-03). */
export const outmatched = (state: SimState, who: EntityId, foe: EntityId): boolean =>
  hardnessOf(state, foe) - weaponTier(state, who) >= TEMPERAMENT.markGap;
