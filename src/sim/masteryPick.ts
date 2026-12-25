import { ITEMS } from '../content/items';
import { RECIPES } from '../content/items/recipes';
import { mastered } from './combat/knowledge';
import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/**
 * The two rank 75 techniques that ask the player for a choice (POW-M9-10B): House Dish, one dish to
 * call their own, and Two in One, what the second draught in a potion gives. Both are saved in the
 * journal, and can be changed or let go at any time.
 */
export const DRAUGHTS = ['hp', 'sta', 'foc'] as const;

/** Dishes the player can cook: the ones House Dish may name. */
export function dishesKnown(state: SimState, who: EntityId): string[] {
  const inv = getComp(state.entities, who, 'inventory');
  const out = new Set<string>();
  for (const id of inv?.recipes ?? []) {
    const r = RECIPES[id];
    if (r?.craft === 'cooking' && ITEMS[r.result]?.food?.fed) out.add(r.result);
  }
  return [...out];
}

/** Makes or clears ('') a choice. A pick that is not one of the player's to make changes nothing. */
export function pickMastery(
  state: SimState,
  who: EntityId,
  what: 'houseDish' | 'twoInOne',
  pick: string,
): boolean {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return false;
  if (pick === '') {
    delete j[what];
    return true;
  }
  if (what === 'houseDish') {
    if (!mastered(state, who, 'skill.cooking') || !dishesKnown(state, who).includes(pick))
      return false;
    j.houseDish = pick;
    return true;
  }
  const p = DRAUGHTS.find((x) => x === pick);
  if (!p || !mastered(state, who, 'skill.alchemy')) return false;
  j.twoInOne = p;
  return true;
}
