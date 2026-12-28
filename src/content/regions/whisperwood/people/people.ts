import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of Whisperwood (POW-M8-03C, regions/02-whisperwood section 9): their schedules and
 * what they like. Part of Whisperwood's pack. Everyone goes under a roof in foul weather.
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
    npc: 'npc.thessaly',
    role: 'Elder of Mossgate',
    home: 'mossgate.home_1',
    work: 'mossgate.root_square',
    schedule: dayWorker('mossgate.root_square', 'mossgate.home_1', {
      foul: 'mossgate.home_1',
      dusk: 'mossgate.inn',
    }),
    loved: ['item.honeygrape_tart', 'item.amulet_bone', 'item.furn_tapestry'],
    liked: [
      'item.herb_tea',
      'item.moss_cake',
      'item.woad_tea',
      'item.mushroom_soup',
      'item.wheat_loaf',
    ],
    disliked: ['item.sludge', 'item.slag'],
  },
  {
    // Sorrel walks the Eaves at first light and sells the finds at the market by day.
    npc: 'npc.sorrel',
    role: 'Forager',
    home: 'mossgate.home_2',
    work: 'mossgate.stalls',
    schedule: outAt('mossgate.home_2', [
      [['dawn'], 'whisperwood.eaves'],
      [['day'], 'mossgate.stalls'],
    ]),
    loved: ['item.truffle', 'item.glowcap_pie', 'item.satchel'],
    liked: [
      'item.glowcap',
      'item.moss_tuft',
      'item.berry_blue',
      'item.dewmint',
      'item.mushroom_soup',
    ],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.ysolde',
    role: 'Head of the Wardens',
    home: 'lodge.hall',
    work: 'lodge.pens',
    schedule: dayWorker('lodge.pens', 'lodge.hall', { foul: 'lodge.hall' }),
    loved: ['item.spear_steel', 'item.feast_roast', 'item.wayfarers_cloak'],
    liked: ['item.raw_meat', 'item.hay', 'item.hearty_stew', 'item.leather', 'item.whetstone'],
    disliked: ['item.honey_cake', 'item.sludge'],
  },
  {
    npc: 'npc.hob',
    role: 'Bowyer',
    home: 'barkhollow.bowyer_shed',
    work: 'barkhollow.range',
    schedule: dayWorker('barkhollow.range', 'barkhollow.bowyer_shed', {
      foul: 'barkhollow.bowyer_shed',
    }),
    loved: ['item.bow_long', 'item.arrow_t2', 'item.ash_plank'],
    liked: [
      'item.ash_log',
      'item.leather_strip',
      'item.crow_feather',
      'item.duck_feather',
      'item.trail_biscuit',
    ],
    disliked: ['item.rags', 'item.slag'],
  },
  {
    npc: 'npc.corran',
    role: 'Woodcutter',
    home: 'barkhollow.bowyer_shed',
    work: 'barkhollow.sawpit',
    schedule: dayWorker('barkhollow.sawpit', 'barkhollow.bowyer_shed', {
      foul: 'barkhollow.bowyer_shed',
    }),
    loved: ['item.axe_iron', 'item.harvest_stew', 'item.hop_ale'],
    liked: [
      'item.oak_log',
      'item.ash_log',
      'item.roast_meat',
      'item.bakers_loaf',
      'item.whetstone',
    ],
    disliked: ['item.herb_tea', 'item.sludge'],
  },
  {
    npc: 'npc.pim',
    partner: true,
    role: 'Carpenter',
    home: 'mossgate.home_8',
    work: 'mossgate.carpentry',
    schedule: dayWorker('mossgate.carpentry', 'mossgate.home_8', { dusk: 'mossgate.inn' }),
    loved: ['item.furn_rocking_chair', 'item.oak_plank', 'item.pattern_carpenter'],
    liked: [
      'item.ash_plank',
      'item.furn_stool',
      'item.honey_cake',
      'item.spiced_cider',
      'item.wood_scraps',
    ],
    disliked: ['item.burnt_mess', 'item.rags'],
  },
  {
    // The lamplighter keeps the night's hours: the Root Walk lamps out at dawn, the arches lit at
    // dusk, the Root Walk again through the night, and sleep by day.
    npc: 'npc.wick',
    role: 'Lamplighter',
    home: 'mossgate.home_3',
    work: 'mossgate.east_arch',
    schedule: outAt('mossgate.home_3', [
      [['dawn', 'night'], 'whisperwood.root_walk'],
      [['dusk'], 'mossgate.east_arch'],
    ]),
    loved: ['item.lantern', 'item.hanging_lantern', 'item.lantern_oil'],
    liked: [
      'item.furn_candle',
      'item.spiced_cider',
      'item.trail_biscuit',
      'item.crow_feather_charm',
      'item.warming_draught',
    ],
    disliked: ['item.sludge', 'item.fish_carp'],
  },
  {
    npc: 'npc.greythorn',
    role: 'Ranger and mapper',
    home: 'lodge.hall',
    work: 'lodge.hall',
    schedule: dayWorker('lodge.hall', 'lodge.hall', { dusk: 'lodge.lookout' }),
    loved: ['item.worn_map', 'item.furn_globe', 'item.outfit_wayfarer'],
    liked: [
      'item.chalk_stub',
      'item.water_flask',
      'item.trail_biscuit',
      'item.herb_tea',
      'item.quartz',
    ],
    disliked: ['item.hop_ale', 'item.burnt_mess'],
  },
  {
    // Nightjar sleeps by day and keeps to the crown of the Bole from dusk until dawn.
    npc: 'npc.nightjar',
    role: 'Keeper of the crown',
    home: 'mossgate.home_4',
    work: 'mossgate.crown',
    schedule: outAt('mossgate.home_4', [[['dusk', 'night'], 'mossgate.crown']]),
    loved: ['item.smoke_pellet', 'item.hood_silk', 'item.spark_flint'],
    liked: [
      'item.grit_pouch',
      'item.snare',
      'item.berry_red',
      'item.nightshade',
      'item.ring_copper',
    ],
    disliked: ['item.bell_charm', 'item.custard_tart'],
  },
  {
    npc: 'npc.ondine',
    role: 'Rune-reader',
    home: 'mossgate.rune_house',
    work: 'mossgate.rune_house',
    schedule: stays('mossgate.rune_house'),
    loved: ['item.rune_dust', 'item.manual_hex', 'item.quartz'],
    liked: [
      'item.essence_stone',
      'item.chalk_stub',
      'item.woad_tea',
      'item.nightshade',
      'item.furn_bookshelf',
    ],
    disliked: ['item.slag', 'item.hop_ale'],
  },
  {
    npc: 'npc.liss',
    role: 'Apothecary',
    home: 'mossgate.apothecary',
    work: 'mossgate.apothecary',
    schedule: stays('mossgate.apothecary'),
    loved: ['item.potion_clarity', 'item.glowcap', 'item.antidote'],
    liked: ['item.dewmint', 'item.sunwort', 'item.dew_vial', 'item.herb_tea', 'item.fire_salve'],
    disliked: ['item.burnt_mess', 'item.sludge'],
  },
  {
    npc: 'npc.kestrel',
    role: 'Wind-reader',
    home: 'lodge.hall',
    work: 'lodge.lookout',
    schedule: dayWorker('lodge.lookout', 'lodge.hall', { foul: 'lodge.hall' }),
    loved: ['item.essence_gale', 'item.manual_gust', 'item.duck_feather'],
    liked: [
      'item.crow_feather',
      'item.spark_dust',
      'item.mint_water',
      'item.flute_reed',
      'item.berry_compote',
    ],
    disliked: ['item.smoke_pellet', 'item.sludge'],
  },
  {
    npc: 'npc.tansy',
    partner: true,
    role: 'Innkeeper',
    home: 'mossgate.inn',
    work: 'mossgate.inn',
    schedule: stays('mossgate.inn'),
    loved: ['item.lute_oak', 'item.honeygrape_jelly', 'item.flute_reed'],
    liked: [
      'item.hop_ale',
      'item.spiced_cider',
      'item.pumpkin_pie',
      'item.drum_hide',
      'item.bakers_loaf',
    ],
    disliked: ['item.sludge', 'item.burnt_mess'],
  },
  {
    npc: 'npc.osric',
    role: 'Merchant',
    home: 'mossgate.home_5',
    work: 'mossgate.osric_counter',
    schedule: dayWorker('mossgate.osric_counter', 'mossgate.home_5'),
    loved: ['item.ring_silver', 'item.saffron', 'item.cookbook_market'],
    liked: [
      'item.silk_cloth',
      'item.honey_cake',
      'item.salt',
      'item.spiced_cider',
      'item.linen_cloth',
    ],
    disliked: ['item.slag', 'item.rags'],
  },
  {
    npc: 'npc.edwy',
    role: 'Smith',
    home: 'mossgate.home_6',
    work: 'mossgate.smithy',
    schedule: dayWorker('mossgate.smithy', 'mossgate.home_6', { dusk: 'mossgate.inn' }),
    loved: ['item.iron_ingot', 'item.hammer_iron', 'item.sword_steel'],
    liked: ['item.coal', 'item.copper_ingot', 'item.whetstone', 'item.hearty_stew', 'item.hop_ale'],
    disliked: ['item.berry_compote', 'item.sludge'],
  },
  {
    npc: 'npc.wynn',
    partner: true,
    role: 'Silk weaver',
    home: 'mossgate.home_7',
    work: 'mossgate.tailor',
    schedule: dayWorker('mossgate.tailor', 'mossgate.home_7'),
    loved: ['item.silk_cloth', 'item.robe_silk', 'item.mulberry_leaf'],
    liked: [
      'item.silk_floss',
      'item.thread_spool',
      'item.woad_leaf',
      'item.herb_tea',
      'item.honeygrape',
    ],
    disliked: ['item.slag', 'item.burnt_mess'],
  },
  {
    npc: 'npc.fidget',
    role: 'Tinker',
    home: 'mossgate.tinker_shed',
    work: 'mossgate.tinker_shed',
    schedule: stays('mossgate.tinker_shed'),
    loved: ['item.repair_kit', 'item.furn_clock', 'item.furn_music_box'],
    liked: [
      'item.scrap',
      'item.spark_flint',
      'item.copper_ingot',
      'item.lantern_oil',
      'item.carrot_cake',
    ],
    disliked: ['item.sludge', 'item.kale_soup'],
  },
  {
    npc: 'npc.hale',
    partner: true,
    role: 'Fisher',
    home: 'glimmerpool.hut',
    work: 'glimmerpool.jetty',
    schedule: dayWorker('glimmerpool.jetty', 'glimmerpool.hut', { foul: 'glimmerpool.hut' }),
    loved: ['item.fish_pike', 'item.rod_yew', 'item.spiced_chowder'],
    liked: [
      'item.fish_trout',
      'item.fish_perch',
      'item.fishing_net',
      'item.grub',
      'item.fish_baked',
    ],
    disliked: ['item.honey_cake', 'item.slag'],
  },
  {
    // The hermit's stump is hollow and lived in. She does not leave it for anyone.
    npc: 'npc.agaric',
    role: 'Hermit',
    home: 'whisperwood.hermit_stump',
    work: 'whisperwood.hermit_stump',
    schedule: stays('whisperwood.hermit_stump'),
    loved: ['item.truffle_risotto', 'item.glowcap_stew', 'item.furn_glowcap_jar'],
    liked: [
      'item.moss_tuft',
      'item.glowcap',
      'item.nightshade',
      'item.mushroom_soup',
      'item.seed_glowcap',
    ],
    disliked: ['item.spiced_cider', 'item.sunwort_porridge'],
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
