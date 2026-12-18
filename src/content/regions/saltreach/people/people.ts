import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of Saltreach (POW-M8-06 part C1, regions/03-saltreach section 9): their schedules and
 * what they like. Part of Saltreach's pack. Everyone goes under a roof in foul weather, or is already under one.
 */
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
    ...(o.dusk && !PLACES[o.dusk]?.indoors
      ? [{ phases: ['dusk'] as const, weather: FOUL, place: home }]
      : []),
    { phases: ['dusk'], place: o.dusk ?? home },
    { phases: ['night'], place: home },
  ];
}

/** Keeps to one roof at every hour. */
const stays = (place: string): ScheduleSlot[] => [{ phases: ALL, place }];

/** Out of doors at the hours given, home otherwise, and home whenever the weather turns. */
function outAt(home: string, out: readonly [readonly DayPhase[], string][]): ScheduleSlot[] {
  return [
    { phases: ALL, weather: FOUL, place: home },
    ...out.map(([phases, place]) => ({ phases, place })),
    { phases: ALL, place: home },
  ];
}

const list: PersonDef[] = [
  {
    npc: 'npc.quill',
    role: 'Harbormaster',
    home: 'portbrine.home_5',
    work: 'portbrine.bell_tower',
    schedule: dayWorker('portbrine.bell_tower', 'portbrine.home_5', {
      foul: 'portbrine.bell_tower',
      dusk: 'portbrine.harbor_square',
    }),
    loved: ['item.bell_charm', 'item.furn_clock', 'item.fish_swordfish'],
    liked: [
      'item.spiced_cider',
      'item.fish_baked',
      'item.herb_tea',
      'item.trail_biscuit',
      'item.silver_chowder',
    ],
    disliked: ['item.sludge', 'item.slag'],
  },
  {
    npc: 'npc.gannet',
    role: 'Master of the Quiet Hooks',
    home: 'portbrine.home_6',
    work: 'piers.long_pier',
    schedule: dayWorker('piers.long_pier', 'portbrine.home_6', {
      foul: 'piers.quiet_hooks',
      dusk: 'piers.quiet_hooks',
    }),
    loved: ['item.fish_moonfish', 'item.rod_yew', 'item.fish_golden_carp'],
    liked: [
      'item.fish_sea_bass',
      'item.fish_cod',
      'item.herb_fish',
      'item.spiced_fish',
      'item.trail_biscuit',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
  },
  {
    npc: 'npc.ottilie',
    role: 'Factor of the Brine Ledger Company',
    home: 'portbrine.ledger_house',
    work: 'portbrine.ledger_house',
    schedule: stays('portbrine.ledger_house'),
    loved: ['item.ring_silver', 'item.furn_globe', 'item.silk_cloth'],
    liked: [
      'item.salt',
      'item.saffron',
      'item.spiced_cider',
      'item.honey_cake',
      'item.linen_cloth',
    ],
    disliked: ['item.rags', 'item.slag'],
  },
  {
    npc: 'npc.ebb',
    role: 'Keeper of the sea shrine',
    home: 'portbrine.home_1',
    work: 'tideflats.shrine',
    schedule: dayWorker('tideflats.shrine', 'portbrine.home_1', { foul: 'portbrine.home_1' }),
    loved: ['item.essence_tide', 'item.furn_candle', 'item.amulet_bone'],
    liked: [
      'item.herb_tea',
      'item.dewmint',
      'item.mint_water',
      'item.rune_dust',
      'item.bone_shard',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
  },
  {
    npc: 'npc.dagny',
    role: 'Cook and innkeeper',
    home: 'portbrine.inn',
    work: 'portbrine.inn',
    schedule: stays('portbrine.inn'),
    loved: ['item.saffron_fish', 'item.honeygrape_tart', 'item.truffle_roast'],
    liked: [
      'item.fish_pie',
      'item.silver_chowder',
      'item.garlic_bread',
      'item.hop_ale',
      'item.apple_tart',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.perrin',
    role: 'Sailmaker',
    home: 'portbrine.home_8',
    work: 'portbrine.sail_loft',
    schedule: dayWorker('portbrine.sail_loft', 'portbrine.home_8'),
    loved: ['item.silk_cloth', 'item.robe_silk', 'item.furn_loom'],
    liked: [
      'item.wool_cloth',
      'item.linen_cloth',
      'item.thread_spool',
      'item.rope',
      'item.sail_canvas',
    ],
    disliked: ['item.slag', 'item.rags'],
    partner: true,
  },
  {
    npc: 'npc.vell',
    role: 'Apothecary',
    home: 'portbrine.home_9',
    work: 'portbrine.apothecary',
    schedule: dayWorker('portbrine.apothecary', 'portbrine.home_9'),
    loved: ['item.potion_clarity', 'item.nightshade', 'item.furn_alchemy_shelf'],
    liked: ['item.dewmint', 'item.sunwort', 'item.glowcap', 'item.antidote', 'item.herb_tea'],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.halvard',
    role: 'Sergeant of the harbor guard',
    home: 'portbrine.home_10',
    work: 'portbrine.guard_house',
    schedule: dayWorker('portbrine.guard_house', 'portbrine.home_10'),
    loved: ['item.spear_steel', 'item.helm_iron', 'item.shield_iron'],
    liked: [
      'item.hearty_stew',
      'item.roast_meat',
      'item.hop_ale',
      'item.whetstone',
      'item.trail_biscuit',
    ],
    disliked: ['item.sludge', 'item.rags'],
  },
  {
    npc: 'npc.brannagh',
    role: 'Dockhand and pit fighter',
    home: 'portbrine.home_11',
    work: 'portbrine.quay',
    schedule: dayWorker('portbrine.quay', 'portbrine.home_11', {
      foul: 'portbrine.inn',
      dusk: 'portbrine.inn',
    }),
    loved: ['item.hop_ale', 'item.wraps_leather', 'item.potion_vigor'],
    liked: [
      'item.hearty_stew',
      'item.fish_pie',
      'item.grit_pouch',
      'item.trail_biscuit',
      'item.roast_meat',
    ],
    disliked: ['item.slag', 'item.rags'],
  },
  {
    npc: 'npc.sprat',
    role: 'Ropewalker and acrobat',
    home: 'portbrine.home_12',
    work: 'portbrine.rope_loft',
    schedule: outAt('portbrine.home_12', [
      [['dawn', 'day'], 'portbrine.rope_loft'],
      [['dusk'], 'portbrine.harbor_square'],
    ]),
    loved: ['item.furn_bunting', 'item.fair_hat', 'item.rope'],
    liked: [
      'item.pancakes',
      'item.berry_compote',
      'item.honey_cake',
      'item.apple_tart',
      'item.strawberry_tart',
    ],
    disliked: ['item.sludge', 'item.burnt_mess'],
    partner: true,
  },
  {
    npc: 'npc.maren',
    role: 'Egg climber',
    home: 'gullrock.house_2',
    work: 'gullrock.ledge',
    schedule: dayWorker('gullrock.ledge', 'gullrock.house_2', { foul: 'gullrock.house_2' }),
    loved: ['item.crow_feather_charm', 'item.potion_swift', 'item.furn_pennant'],
    liked: ['item.egg_large', 'item.duck_egg', 'item.omelette', 'item.trail_biscuit', 'item.rope'],
    disliked: ['item.sludge', 'item.burnt_mess'],
  },
  {
    npc: 'npc.abel',
    role: 'Lighthouse keeper',
    home: 'lampwick.cottage',
    work: 'lampwick.lighthouse',
    schedule: dayWorker('lampwick.lighthouse', 'lampwick.cottage'),
    loved: ['item.lantern_oil', 'item.hanging_lantern', 'item.furn_oil_lamp'],
    liked: [
      'item.fish_baked',
      'item.spiced_cider',
      'item.herb_tea',
      'item.hearty_stew',
      'item.trail_biscuit',
    ],
    disliked: ['item.sludge', 'item.burnt_mess'],
  },
  {
    npc: 'npc.ruth',
    role: 'Farmer',
    home: 'brinefield.farm_1',
    work: 'brinefield.yard',
    schedule: dayWorker('brinefield.yard', 'brinefield.farm_1', { foul: 'brinefield.farm_1' }),
    loved: ['item.melon', 'item.compost', 'item.furn_scarecrow'],
    liked: ['item.turnip', 'item.potato', 'item.cabbage', 'item.carrot', 'item.baked_potato'],
    disliked: ['item.sludge', 'item.slag'],
  },
  {
    npc: 'npc.dunstan',
    role: 'Shipwright',
    home: 'portbrine.home_2',
    work: 'portbrine.shipwright',
    schedule: dayWorker('portbrine.shipwright', 'portbrine.home_2'),
    loved: ['item.tarred_plank', 'item.hammer_iron', 'item.furn_workbench'],
    liked: ['item.pitch', 'item.rope', 'item.ash_plank', 'item.oak_plank', 'item.hearty_stew'],
    disliked: ['item.sludge', 'item.burnt_mess'],
  },
  {
    npc: 'npc.orrin',
    role: 'Market clerk',
    home: 'portbrine.home_3',
    work: 'portbrine.market_hall',
    schedule: dayWorker('portbrine.market_hall', 'portbrine.home_3'),
    loved: ['item.ring_silver', 'item.furn_clock', 'item.saffron'],
    liked: [
      'item.salt',
      'item.silk_cloth',
      'item.spiced_cider',
      'item.honey_cake',
      'item.worn_map',
    ],
    disliked: ['item.rags', 'item.slag'],
  },
  {
    npc: 'npc.iona',
    role: 'Smith',
    home: 'portbrine.home_4',
    work: 'portbrine.smithy',
    schedule: dayWorker('portbrine.smithy', 'portbrine.home_4'),
    loved: ['item.iron_ingot', 'item.hammer_iron', 'item.sword_steel'],
    liked: ['item.coal', 'item.whetstone', 'item.hop_ale', 'item.roast_meat', 'item.copper_ingot'],
    disliked: ['item.sludge', 'item.burnt_mess'],
    partner: true,
  },
  {
    npc: 'npc.tibbet',
    role: 'Tinker',
    home: 'portbrine.home_7',
    work: 'portbrine.tinker_shed',
    schedule: dayWorker('portbrine.tinker_shed', 'portbrine.home_7'),
    loved: ['item.spark_dust', 'item.furn_clock', 'item.scrap'],
    liked: ['item.copper_ingot', 'item.rope', 'item.coal', 'item.water_flask', 'item.hearty_stew'],
    disliked: ['item.sludge', 'item.burnt_mess'],
  },
  {
    npc: 'npc.juno',
    role: 'Rune-reader',
    home: 'portbrine.rune_house',
    work: 'portbrine.rune_house',
    schedule: stays('portbrine.rune_house'),
    loved: ['item.rune_dust', 'item.essence_stone', 'item.furn_candle'],
    liked: ['item.herb_tea', 'item.quartz', 'item.dewmint', 'item.bone_shard', 'item.spiced_cider'],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
