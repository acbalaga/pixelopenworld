import type { DayPhase, Weather } from '../balance/time';
import { PLACES } from './places';

export { PLACES } from './places';
export type { PlaceDef } from './places';

/**
 * The people of Dawnmeadow (POW-M4-12, regions/01-dawnmeadow section 9): where each lives and
 * works, where they are at each hour and in bad weather, and what they like. Friendship itself
 * arrives in M6; this is the data it will read. The NPCs' looks and speech are in
 * `content/dialogue`.
 */

/** One entry of a schedule: during these phases (and, if named, in this weather), be here. */
export interface ScheduleSlot {
  phases: readonly DayPhase[];
  /** Absent: any weather. A slot with weather is listed before the plain one it overrides. */
  weather?: readonly Weather[];
  /** A place id from `PLACES`. */
  place: string;
}

export interface PersonDef {
  /** The NPC id, as in `content/dialogue` (`NPCS`). */
  npc: string;
  role: string;
  home: string;
  work: string;
  /** First slot that matches the phase and weather wins. Every phase is covered in every weather. */
  schedule: readonly ScheduleSlot[];
  /** Items this person is delighted to be given (POW-M6-09). Three. */
  loved: readonly string[];
  /** Items this person is glad to be given. Five. */
  liked: readonly string[];
  /** Items this person would rather not be given. Two. */
  disliked: readonly string[];
  /**
   * May become the player's partner (design/13 section 7). Only people no request, thread, delivery,
   * dungeon, boss or lore role names. A content test holds this against every authored name.
   */
  partner?: true;
}

/** Weather that keeps people who work outdoors under a roof. */
export const FOUL: readonly Weather[] = ['rain', 'storm', 'snow', 'fog'];

const ALL: readonly DayPhase[] = ['dawn', 'day', 'dusk', 'night'];

/** Works at `work` through dawn and day, goes home at dusk and stays there. Indoors in foul weather. */
function dayWorker(
  work: string,
  home: string,
  o: { foul?: string; dusk?: string } = {},
): ScheduleSlot[] {
  return [
    ...(o.foul ? [{ phases: ['dawn', 'day'] as const, weather: FOUL, place: o.foul }] : []),
    { phases: ['dawn', 'day'], place: work },
    // An evening out of doors is called off in foul weather.
    ...(o.dusk && !PLACES[o.dusk]?.indoors
      ? [{ phases: ['dusk'] as const, weather: FOUL, place: home }]
      : []),
    { phases: ['dusk'], place: o.dusk ?? home },
    { phases: ['night'], place: home },
  ];
}

const list: PersonDef[] = [
  {
    npc: 'npc.shopkeeper',
    role: 'Shopkeeper',
    home: 'hearthford.brin_shop',
    work: 'hearthford.brin_shop',
    schedule: [{ phases: ALL, place: 'hearthford.brin_shop' }],
    loved: ['item.charm_sun', 'item.honeygrape_jelly', 'item.cookbook_market'],
    liked: [
      'item.dish_bread',
      'item.ring_silver',
      'item.honey_cake',
      'item.saffron',
      'item.apple_tart',
    ],
    disliked: ['item.slag', 'item.sludge'],
  },
  {
    npc: 'npc.smith',
    role: 'Smith',
    home: 'hearthford.smithy',
    work: 'hearthford.smithy',
    schedule: dayWorker('hearthford.smithy', 'hearthford.smithy', { dusk: 'hearthford.inn' }),
    loved: ['item.sword_steel', 'item.hammer_iron', 'item.copper_ingot'],
    liked: [
      'item.coal',
      'item.iron_ingot',
      'item.spiced_cider',
      'item.whetstone',
      'item.hearty_stew',
    ],
    disliked: ['item.sludge', 'item.berry_compote'],
  },
  {
    npc: 'npc.outfitter',
    role: 'Outfitter and tailor',
    home: 'hearthford.tailor',
    work: 'hearthford.tailor',
    schedule: dayWorker('hearthford.tailor', 'hearthford.tailor'),
    loved: ['item.linen_cloth', 'item.woad_leaf', 'item.pattern_weaver'],
    liked: [
      'item.silk_cloth',
      'item.thread_spool',
      'item.herb_tea',
      'item.flax_fiber',
      'item.rabbit_wool',
    ],
    disliked: ['item.slag', 'item.burnt_mess'],
  },
  {
    npc: 'npc.herbalist',
    role: 'Herbalist and apothecary',
    home: 'hearthford.apothecary',
    work: 'hearthford.apothecary',
    schedule: dayWorker('hearthford.apothecary', 'hearthford.apothecary'),
    loved: ['item.glowcap', 'item.potion_clarity', 'item.frostroot'],
    liked: ['item.dewmint', 'item.sunwort', 'item.dew_vial', 'item.mint_water', 'item.antidote'],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.cook',
    role: 'Innkeeper and cook',
    home: 'hearthford.inn',
    work: 'hearthford.inn',
    schedule: [{ phases: ALL, place: 'hearthford.inn' }],
    loved: ['item.saffron', 'item.truffle', 'item.cookbook_old'],
    liked: ['item.salt', 'item.berry_red', 'item.mushroom_soup', 'item.garlic', 'item.milk'],
    disliked: ['item.burnt_mess', 'item.sludge'],
  },
  {
    npc: 'npc.guard',
    role: 'Gate guard',
    home: 'hearthford.guard_yard',
    work: 'hearthford.guard_yard',
    schedule: [{ phases: ALL, place: 'hearthford.guard_yard' }],
    loved: ['item.shield_iron', 'item.spear_steel', 'item.arrow_bundle'],
    liked: [
      'item.whetstone',
      'item.roast_meat',
      'item.trail_biscuit',
      'item.hop_ale',
      'item.bell_charm',
    ],
    disliked: ['item.rags', 'item.burnt_mess'],
  },
  {
    npc: 'npc.scholar',
    role: 'Scholar',
    home: 'hearthford.rune_house',
    work: 'hearthford.rune_house',
    schedule: [{ phases: ALL, place: 'hearthford.rune_house' }],
    loved: ['item.essence_gale', 'item.essence_tide', 'item.potion_clarity'],
    liked: [
      'item.rune_dust',
      'item.quartz',
      'item.worn_map',
      'item.herb_tea',
      'item.essence_stone',
    ],
    disliked: ['item.slag', 'item.boar_hide'],
  },
  {
    // The Pilgrim keeps to the square by day and the wayside chapel at night.
    npc: 'npc.pilgrim',
    role: 'Wanderer',
    home: 'wayside.chapel',
    work: 'hearthford.square',
    schedule: [
      { phases: ['dawn', 'day', 'dusk'], weather: FOUL, place: 'hearthford.inn' },
      { phases: ['dawn', 'day', 'dusk'], place: 'hearthford.square' },
      { phases: ['night'], place: 'wayside.chapel' },
    ],
    loved: ['item.lantern_oil', 'item.wayfarers_cloak', 'item.bell_charm'],
    liked: [
      'item.flute_reed',
      'item.herb_tea',
      'item.chalk_stub',
      'item.trail_biscuit',
      'item.dish_bread',
    ],
    disliked: ['item.slag', 'item.raw_meat'],
  },
  {
    npc: 'npc.carpenter',
    role: 'Carpenter',
    home: 'hearthford.carpentry',
    work: 'hearthford.carpentry',
    schedule: dayWorker('hearthford.carpentry', 'hearthford.carpentry', {
      dusk: 'hearthford.inn',
    }),
    loved: ['item.ash_plank', 'item.pattern_carpenter', 'item.old_gnarl'],
    liked: ['item.oak_plank', 'item.ash_log', 'item.axe_iron', 'item.oak_log', 'item.hammer_iron'],
    disliked: ['item.slag', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.tinker',
    role: 'Tinker',
    home: 'hearthford.tinker_shed',
    work: 'hearthford.tinker_shed',
    schedule: dayWorker('hearthford.tinker_shed', 'hearthford.tinker_shed', {
      dusk: 'hearthford.square',
    }),
    loved: ['item.spark_dust', 'item.repair_kit', 'item.lantern'],
    liked: [
      'item.spark_flint',
      'item.scrap',
      'item.lantern_oil',
      'item.copper_ingot',
      'item.watering_can',
    ],
    disliked: ['item.milk', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.miller',
    role: 'Miller',
    home: 'millbrook.mill',
    work: 'millbrook.mill',
    schedule: dayWorker('millbrook.mill', 'millbrook.mill'),
    loved: ['item.flour', 'item.wheat_loaf', 'item.cookbook_hearth'],
    liked: ['item.dish_bread', 'item.bakers_loaf', 'item.seed_pod', 'item.wheat', 'item.barley'],
    disliked: ['item.slag', 'item.burnt_mess'],
  },
  {
    npc: 'npc.farmer',
    role: "Farmer's daughter",
    home: 'millbrook.farm_one',
    work: 'millbrook.fields',
    schedule: dayWorker('millbrook.fields', 'millbrook.farm_one', { foul: 'millbrook.farm_one' }),
    loved: ['item.strawberry_tart', 'item.milk_large', 'item.pumpkin_pie'],
    liked: ['item.berry_blue', 'item.honey_cake', 'item.apple_tart', 'item.strawberry', 'item.egg'],
    disliked: ['item.raw_meat', 'item.sludge'],
  },
  {
    npc: 'npc.fisher',
    role: 'Fisher',
    home: 'reedmouth.hut',
    work: 'reedmouth.jetty',
    schedule: dayWorker('reedmouth.jetty', 'reedmouth.hut', { foul: 'reedmouth.hut' }),
    loved: ['item.fish_golden_carp', 'item.silver_chowder', 'item.fishing_net'],
    liked: ['item.fish_baked', 'item.rod_ash', 'item.salt', 'item.rod_yew', 'item.fish_trout'],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.foreman',
    role: 'Quarry foreman',
    home: 'stonecrop.foreman_tent',
    work: 'stonecrop.quarry',
    schedule: dayWorker('stonecrop.quarry', 'stonecrop.foreman_tent', {
      foul: 'stonecrop.foreman_tent',
    }),
    loved: ['item.helm_iron', 'item.maul_iron', 'item.potion_vigor'],
    liked: [
      'item.pick_iron',
      'item.hearty_stew',
      'item.coal',
      'item.iron_ore',
      'item.spiced_cider',
    ],
    disliked: ['item.fish_minnow', 'item.sludge'],
  },
  {
    // The hermit keeps to the well on fine days and a shelter beside it when it is foul or dark.
    npc: 'npc.hermit',
    role: 'Hermit',
    home: 'cairnmoor.shelter',
    work: 'cairnmoor.well',
    schedule: [
      { phases: ['dawn', 'day', 'dusk'], weather: FOUL, place: 'cairnmoor.shelter' },
      { phases: ['dawn', 'day', 'dusk'], place: 'cairnmoor.well' },
      { phases: ['night'], place: 'cairnmoor.shelter' },
    ],
    loved: ['item.hop_tea', 'item.potion_ward', 'item.lantern'],
    liked: [
      'item.herb_tea',
      'item.worn_map',
      'item.mushroom_soup',
      'item.trail_biscuit',
      'item.cap_wool',
    ],
    disliked: ['item.sludge', 'item.hop_ale'],
  },
  {
    npc: 'npc.reeve',
    role: 'Reeve of Hearthford',
    home: 'hearthford.bell_tower',
    work: 'hearthford.bell_tower',
    schedule: [
      { phases: ['dawn', 'dusk'], place: 'hearthford.bell_tower' },
      { phases: ['day'], weather: FOUL, place: 'hearthford.bell_tower' },
      { phases: ['day'], place: 'hearthford.square' },
      { phases: ['night'], place: 'hearthford.bell_tower' },
    ],
    loved: ['item.harvest_pie', 'item.custard_tart', 'item.satchel'],
    liked: [
      'item.apple_tart',
      'item.spiced_cider',
      'item.chalk_stub',
      'item.herb_tea',
      'item.berry_pie',
    ],
    disliked: ['item.slag', 'item.raw_meat'],
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);

/** True if the id names a place in `PLACES`. */
export const knownPlace = (id: string): boolean => PLACES[id] !== undefined;
