import { M8_REGIONAL_BOSSES, PATHS_BALANCE as B } from '../balance/paths';
import { LAST_DEEDS } from './last';

/**
 * Deeds (M3-08): counted things. A deed reads sim events and keeps a number (or a set of names).
 * Only the avatar's own manual doing counts: `by` names the event field that must be the avatar.
 */
export interface EventMatcher {
  /** The `SimEvent` type. */
  type: string;
  /**
   * The field that holds who did it. It must be the avatar. Absent for an event of the world that
   * names nobody (a muster, a boss resolved): the one avatar there is gets it (POW-M8-09 part D).
   */
  by?: string;
  /** Other fields that must have exactly these values. */
  is?: Readonly<Record<string, string | number | boolean>>;
}

export interface DeedDef {
  id: string;
  /**
   * `count` adds one per match, `sum` adds the event's `field`, `distinct` records the event's
   * `field` once each, and `countSinceReset` counts like `count` until the `reset` event, which
   * zeroes it and notes when. `watch` is counted by a named watcher in the sim (POW-M8-09 part D)
   * for what no one event says: time spent at sea, a mine's lowest level, a crossing in fog.
   */
  kind: 'count' | 'sum' | 'distinct' | 'countSinceReset' | 'watch';
  on?: EventMatcher | readonly EventMatcher[];
  field?: string;
  reset?: EventMatcher;
  /** For `distinct`: only these values count. */
  among?: readonly string[];
  /** For `watch`: the watcher's name (`sim/systems/deedWatch.ts`), and whether it keeps names. */
  watch?: DeedWatch;
  store?: 'count' | 'distinct';
}

/** The watchers the sim runs for `watch` deeds. Each is a function in `sim/systems/deedWatch.ts`. */
export type DeedWatch =
  | 'sailing'
  | 'mineBottom'
  | 'lowestTide'
  | 'stormOutdoors'
  | 'stormAtSea'
  | 'shaftsClaimed'
  | 'routineOre'
  | 'handOre'
  | 'commissions'
  | 'ordersUnder'
  | 'fogCrossing'
  | 'spellStrike';

/** Ore, for the Shaftmaster and Hand Miner counts. */
export const ORE_ITEMS: readonly string[] = [
  'item.copper_ore',
  'item.iron_ore',
  'item.cobalt_ore',
  'item.deepiron_ore',
];

const watch = (id: string, w: DeedWatch, store: 'count' | 'distinct' = 'count'): DeedDef => ({
  id,
  kind: 'watch',
  watch: w,
  store,
});

const LIST: readonly DeedDef[] = [
  // One-handed kills: a killing blow with a blade or bare hands.
  {
    id: 'deed.kills_onehand',
    kind: 'count',
    on: [
      { type: 'killed', by: 'src', is: { tag: 'blades' } },
      { type: 'killed', by: 'src', is: { tag: 'unarmed' } },
    ],
  },
  // A fight won with nothing taken: sent by the deed system itself when a fight ends.
  { id: 'deed.untouched_fights', kind: 'count', on: { type: 'untouchedFight', by: 'who' } },
  { id: 'deed.parries', kind: 'count', on: { type: 'parried', by: 'who' } },
  {
    id: 'deed.ember_damage',
    kind: 'sum',
    on: { type: 'damageDealt', by: 'src', is: { tag: 'ember' } },
    field: 'amount',
  },
  {
    id: 'deed.wet_applied',
    kind: 'count',
    on: { type: 'statusApplied', by: 'src', is: { status: 'wet', self: false } },
  },
  { id: 'deed.forage', kind: 'count', on: { type: 'gathered', by: 'id', is: { tag: 'foraging' } } },
  { id: 'deed.ore', kind: 'count', on: { type: 'gathered', by: 'id', is: { tag: 'mining' } } },
  {
    id: 'deed.metal_crafted',
    kind: 'count',
    on: { type: 'crafted', by: 'id', is: { tag: 'smithing' } },
  },
  { id: 'deed.repairs', kind: 'count', on: { type: 'repaired', by: 'id' } },
  {
    id: 'deed.cloth_crafted',
    kind: 'count',
    on: { type: 'crafted', by: 'id', is: { tag: 'tailoring' } },
  },
  { id: 'deed.dishes', kind: 'count', on: { type: 'crafted', by: 'id', is: { tag: 'cooking' } } },
  {
    id: 'deed.dish_recipes',
    kind: 'distinct',
    on: { type: 'crafted', by: 'id', is: { tag: 'cooking' } },
    field: 'recipe',
  },
  { id: 'deed.raw_eaten', kind: 'count', on: { type: 'eaten', by: 'id', is: { raw: true } } },
  { id: 'deed.haggles_won', kind: 'count', on: { type: 'haggleWon', by: 'who' } },
  {
    // Units, not taps: a stack sold at once counts as it would one by one (POW-M8-28).
    id: 'deed.plain_sales',
    kind: 'sum',
    on: { type: 'sold', by: 'who', is: { haggled: false } },
    field: 'fresh',
  },
  { id: 'deed.songs', kind: 'count', on: { type: 'perform', by: 'who' } },
  { id: 'deed.sneaks', kind: 'count', on: { type: 'sneak', by: 'who' } },
  {
    id: 'deed.mossling_meets',
    kind: 'countSinceReset',
    on: { type: 'met', by: 'who', is: { kind: 'creature.mossling' } },
    reset: { type: 'killed', by: 'src', is: { kind: 'creature.mossling' } },
  },
  {
    id: 'deed.mossling_kills',
    kind: 'count',
    on: { type: 'killed', by: 'src', is: { kind: 'creature.mossling' } },
  },
  // The M8 Paths (POW-M8-09 part D, design/14 section 6).
  watch('deed.sail_ticks', 'sailing'),
  {
    id: 'deed.cutters',
    kind: 'count',
    on: { type: 'boatBuilt', by: 'who', is: { tier: 'cutter' } },
  },
  watch('deed.mine_bottoms', 'mineBottom', 'distinct'),
  watch('deed.lowest_tides', 'lowestTide', 'distinct'),
  watch('deed.storm_ticks', 'stormOutdoors'),
  watch('deed.storm_sea_ticks', 'stormAtSea'),
  watch('deed.shafts', 'shaftsClaimed'),
  watch('deed.routine_ore', 'routineOre'),
  watch('deed.hand_ore', 'handOre'),
  { id: 'deed.musters', kind: 'count', on: { type: 'raidMustered' } },
  watch('deed.commissions', 'commissions'),
  { id: 'deed.orders_filled', kind: 'count', on: { type: 'orderFilled', by: 'who' } },
  watch('deed.orders_under', 'ordersUnder', 'distinct'),
  watch('deed.fog_crossings', 'fogCrossing'),
  { id: 'deed.lanterns_hung', kind: 'count', on: { type: 'lanternHung', by: 'who' } },
  {
    id: 'deed.bosses_fought',
    kind: 'distinct',
    on: { type: 'bossResolved', is: { how: 'fight' } },
    field: 'boss',
    among: M8_REGIONAL_BOSSES,
  },
  {
    id: 'deed.bosses_spared',
    kind: 'distinct',
    on: { type: 'bossResolved', is: { how: 'objective' } },
    field: 'boss',
    among: M8_REGIONAL_BOSSES,
  },
  { id: 'deed.tiles_swum', kind: 'count', on: { type: 'swum', by: 'who' } },
  { id: 'deed.ledges', kind: 'count', on: { type: 'climbed', by: 'who' } },
  ...LAST_DEEDS,
];

export const DEEDS: Readonly<Record<string, DeedDef>> = Object.fromEntries(
  LIST.map((d) => [d.id, d]),
);
export const DEED_LIST: readonly DeedDef[] = LIST;

/** Where a Mossling counts as met: it comes within this many px, and is "away" again past `leavePx`. */
export const MEET = { radiusPx: B.mossfriend.radiusPx, leavePx: B.mossfriend.leavePx };
