import { ITEMS } from '../../content/items';
import { NODES } from '../../content/items/recipes';
import { yieldsFor } from '../gathering';
import type { Quality } from '../../content/items/types';
import { rollFor } from './rolls';
import type { ActivityImpl } from './types';

/**
 * The rules of each family of activities, by the first part of the key. A Routine never depletes
 * the nodes a player sees: gathering draws from the claim's abstract supply at the measured rate.
 */
const gather: ActivityImpl = (state, _who, r, k, q) => {
  const def = NODES[r.activity.slice('gather:'.length)];
  if (!def) return { stop: 'refused', reason: 'activity' };
  const ys = yieldsFor(def, state);
  const total = ys.reduce((n, y) => n + y.weight, 0);
  let roll = rollFor(state, r, k, 1) * total;
  let pick = ys[0]!;
  for (const y of ys) {
    if (roll < y.weight) {
      pick = y;
      break;
    }
    roll -= y.weight;
  }
  return {
    inputs: [],
    outputs: [
      { item: pick.item, qty: 1, ...(ITEMS[pick.item]?.quality && q ? { q: q as Quality } : {}) },
    ],
    ...(def.tool ? { tool: def.tool } : {}),
  };
};

export const IMPLS: Record<string, ActivityImpl> = { gather };
