import { ITEMS } from '../../content/items';
import { NODES, RECIPES } from '../../content/items/recipes';
import { CROP_BY_SEED } from '../../content/farming/crops';
import { ANIMAL_BY_ID, eats } from '../../content/husbandry/animals';
import { cropUnits } from '../farming';
import { HUSBANDRY } from '../../content/balance/husbandry';
import type { SimState } from '../state';
import { siteOfPlace, type Site } from '../sites';
import { storeOf } from './places';
import { yieldsFor } from '../gathering';
import type { Quality, RecipeDef } from '../../content/items/types';
import { pastBench } from '../benchReach';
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

/** Whether unit `k` (from 0) is the last of a batch of `n`. */
const lastOf = (k: number, n: number): boolean => k % n === n - 1;

/**
 * The first seed in the store, in slot order: that is the crop the hand keeps planting. One unit is
 * one crop picked, and a seed gives a whole harvest (`cropUnits`), as it does by hand. It is taken
 * with the last crop of its harvest, so the store still shows what is growing until then.
 */
const farm: ActivityImpl = (state, who, r, k, q) => {
  const slots = storeOf(state, who, r.place) ?? [];
  const seed = slots.find((s) => !!s && !!CROP_BY_SEED[s.item]);
  if (!seed) return { stop: 'waitingInputs', reason: 'seed' };
  const crop = CROP_BY_SEED[seed.item]!;
  return {
    inputs: lastOf(k, cropUnits(crop)) ? [{ item: seed.item, qty: 1 }] : [],
    outputs: [
      {
        item: crop.result,
        qty: 1,
        ...(ITEMS[crop.result]?.quality && q ? { q: q as Quality } : {}),
      },
    ],
  };
};

/**
 * Pens: one unit is one good collected. The hand feeds the kinds the pens hold, in turn, one feed
 * item from the store per batch of goods, as by hand, and never harms an animal.
 */
const pens: ActivityImpl = (state, who, r, k, q) => {
  const on = siteOfPlace(state, r.place)?.site;
  // The homestead's hand sees to every pen but the outposts', each of which has its own.
  const { first, n } = on?.claim ? on.pens : { first: 0, n: HUSBANDRY.outpost.first };
  const kinds = kindsIn(state, first, n);
  if (kinds.length === 0) return { stop: 'waitingInputs', reason: 'animals' };
  const kind = kinds[k % kinds.length]!;
  const a = ANIMAL_BY_ID[kind]!;
  const slots = storeOf(state, who, r.place) ?? [];
  const feed = slots.find((s) => !!s && eats(kind, s.item));
  if (!feed) return { stop: 'waitingInputs', reason: `feed:${kind}` };
  return {
    inputs: lastOf(Math.floor(k / kinds.length), a.batch) ? [{ item: feed.item, qty: 1 }] : [],
    outputs: [
      { item: a.good, qty: 1, ...(ITEMS[a.good]?.quality && q ? { q: q as Quality } : {}) },
    ],
  };
};

/** Crafting: one unit is one craft of the recipe, inputs from the store, at a workshop holding its station. */
const craft: ActivityImpl = (state, _who, r, _k, q) => {
  const on = siteOfPlace(state, r.place)?.site;
  const rec = RECIPES[r.activity.slice('craft:'.length)];
  if (!rec) return { stop: 'refused', reason: 'activity' };
  if (!on || !workshopMakes(on, rec)) return { stop: 'refused', reason: 'station' };
  return {
    inputs: rec.ingredients,
    outputs: [
      {
        item: rec.result,
        qty: rec.qty,
        ...(ITEMS[rec.result]?.quality && q ? { q: q as Quality } : {}),
      },
    ],
  };
};

/** The kinds kept in some of the pens. */
const kindsIn = (state: SimState, first: number, n: number): string[] => [
  ...new Set(
    state.husbandry.pens
      .slice(first, first + n)
      .flatMap((p) => (p.animals.length > 0 && p.kind ? [p.kind] : [])),
  ),
];

/** Does a workshop of a site hold the recipe's station, and can a station of its land make it? */
export const workshopMakes = (on: Site, rec: RecipeDef): boolean =>
  !pastBench(on.region, rec) &&
  on.built.some((b) => b.kind === 'workshop' && b.station === rec.station);

export const IMPLS: Record<string, ActivityImpl> = { gather, farm, pens, craft };
