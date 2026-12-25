import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of the Glass Desert (POW-M9-07 part B, regions/07-glass-desert): their schedules and what
 * they like. Part of the region's pack. Everyone goes under a roof in foul weather, a sandstorm first
 * of all. Two keep the night: Cyprian and Linnet of Lantern Steps sleep by day, and Senna's rune wagon
 * opens at dusk. Senna, Leda, Haddon and Farrow may become partners (design/13's rule), so no request,
 * quest line or delivery names them.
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

/** Sleeps through dawn and day, and works from dusk on. */
const nightWorker = (work: string, home: string): ScheduleSlot[] => [
  { phases: ['dawn', 'day'], place: home },
  ...(PLACES[work]?.indoors
    ? []
    : [{ phases: ['dusk', 'night'] as const, weather: FOUL, place: home }]),
  { phases: ['dusk', 'night'], place: work },
];

/** Keeps to one roof at every hour. */
const stays = (place: string): ScheduleSlot[] => [{ phases: ALL, place }];

const mi = (id: string): string => `mirage.${id}`;

const list: PersonDef[] = [
  {
    npc: 'npc.oriel',
    role: 'Caravan master of Mirage',
    home: mi('home_1'),
    work: mi('market'),
    schedule: dayWorker(mi('market'), mi('home_1'), { foul: mi('home_1'), dusk: mi('square') }),
    loved: ['item.water_skin', 'item.caravan_feast', 'item.amulet_lapis'],
    liked: [
      'item.dune_date',
      'item.date_cakes',
      'item.rope',
      'item.lantern_oil',
      'item.star_iron_ingot',
    ],
    disliked: ['item.sludge', 'item.frozen_fish'],
  },
  {
    npc: 'npc.idris',
    role: 'Reader of inscriptions',
    home: 'buried_city.readers_tent',
    work: 'buried_city.court',
    schedule: dayWorker('buried_city.court', 'buried_city.readers_tent', {
      foul: 'buried_city.readers_tent',
    }),
    loved: ['item.lapis', 'item.night_bloom_tea', 'item.glasses_smoked'],
    liked: ['item.fig_ice', 'item.linen_cloth', 'item.quartz', 'item.lantern_oil', 'item.herb_tea'],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.marlo',
    role: 'Cook at the inn tent',
    home: mi('inn'),
    work: mi('inn'),
    schedule: stays(mi('inn')),
    loved: ['item.saffron', 'item.fish_sand_lungfish', 'item.night_bloom'],
    liked: ['item.dune_date', 'item.onion', 'item.garlic', 'item.salt', 'item.cactus_fig'],
    disliked: ['item.burnt_mess', 'item.trail_biscuit'],
  },
  {
    npc: 'npc.joss',
    role: 'Wagon-maker',
    home: mi('home_4'),
    work: mi('wright'),
    schedule: dayWorker(mi('wright'), mi('home_4'), { dusk: mi('square') }),
    loved: ['item.ironpalm_plank', 'item.mirage_stew', 'item.hammer_star_iron'],
    liked: ['item.ironpalm_log', 'item.rivets', 'item.horn_glue', 'item.glass_resin', 'item.rope'],
    disliked: ['item.silk_cloth', 'item.sludge'],
  },
  {
    npc: 'npc.sabeth',
    role: 'Weaver of dune silk',
    home: mi('home_5'),
    work: mi('weaver'),
    schedule: dayWorker(mi('weaver'), mi('home_5'), { dusk: mi('inn_yard') }),
    loved: ['item.sunweave', 'item.lapis', 'item.fig_ice'],
    liked: [
      'item.dune_silk',
      'item.thread_spool',
      'item.silk_cloth',
      'item.night_bloom',
      'item.honey_cake',
    ],
    disliked: ['item.rags', 'item.manure'],
  },
  {
    npc: 'npc.amara',
    role: 'Keeper of the oasis gardens',
    home: 'oasis.gardeners_tent',
    work: 'oasis.gardens',
    schedule: dayWorker('oasis.gardens', 'oasis.gardeners_tent', { foul: 'oasis.gardeners_tent' }),
    loved: ['item.water_bowl', 'item.tilapia_tagine', 'item.sickle_star_iron'],
    liked: ['item.manure', 'item.dew_vial', 'item.cactus_fig', 'item.melon', 'item.clay'],
    disliked: ['item.salt', 'item.salt_coal'],
  },
  {
    npc: 'npc.cyprian',
    role: 'Lamplighter of Lantern Steps',
    home: 'lantern_steps.lamp_room',
    work: 'lantern_steps.terrace',
    schedule: nightWorker('lantern_steps.terrace', 'lantern_steps.lamp_room'),
    loved: ['item.lamp_bread', 'item.sunstone', 'item.lantern_guarded'],
    liked: [
      'item.lantern_oil',
      'item.salt_coal',
      'item.night_bloom',
      'item.essence_ember',
      'item.date_cakes',
    ],
    disliked: ['item.frozen_fish', 'item.sludge'],
  },
  {
    npc: 'npc.linnet',
    role: 'Hunter of Lantern Steps',
    home: 'lantern_steps.hunters_room',
    work: 'lantern_steps.stair',
    schedule: nightWorker('lantern_steps.stair', 'lantern_steps.hunters_room'),
    loved: ['item.bow_ironpalm', 'item.barb_skewers', 'item.cap_viper'],
    liked: [
      'item.sinew_cord',
      'item.viperskin',
      'item.roast_meat',
      'item.trail_biscuit',
      'item.edelweiss_tea',
    ],
    disliked: ['item.spiced_cider', 'item.wool_tuft'],
  },
  {
    npc: 'npc.corvin',
    role: 'Head of the Society of the Folded Map',
    home: 'map_hall.hall',
    work: 'map_hall.tables',
    schedule: dayWorker('map_hall.tables', 'map_hall.hall', { foul: 'map_hall.hall' }),
    loved: ['item.lapis', 'item.linen_cloth', 'item.eel_in_fig'],
    liked: [
      'item.quartz',
      'item.night_bloom_tea',
      'item.herb_tea',
      'item.lantern_oil',
      'item.brass_fittings',
    ],
    disliked: ['item.spiced_cider', 'item.burnt_mess'],
  },
  {
    npc: 'npc.senna',
    role: 'Rune-carver, awake all night',
    home: mi('home_2'),
    work: mi('rune_house'),
    schedule: nightWorker(mi('rune_house'), mi('home_2')),
    loved: ['item.sunstone', 'item.night_bloom_tea', 'item.essence_stone_great'],
    liked: ['item.rune_dust', 'item.quartz', 'item.lapis', 'item.night_bloom', 'item.lantern_oil'],
    disliked: ['item.manure', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.leda',
    role: 'Smith with a forge on wheels',
    home: mi('home_3'),
    work: mi('smithy'),
    schedule: dayWorker(mi('smithy'), mi('home_3'), { dusk: mi('inn_yard') }),
    loved: ['item.star_iron_ingot', 'item.fig_ice', 'item.maul_star_iron'],
    liked: [
      'item.star_iron_ore',
      'item.salt_coal',
      'item.whetstone',
      'item.dew_vial',
      'item.barb_skewers',
    ],
    disliked: ['item.wool_cloth', 'item.edelweiss'],
    partner: true,
  },
  {
    npc: 'npc.haddon',
    role: 'Gadget maker, seller of smoked glasses',
    home: mi('home_6'),
    work: mi('tinker'),
    schedule: dayWorker(mi('tinker'), mi('home_6'), { dusk: mi('square') }),
    loved: ['item.brass_fittings', 'item.pupfish_crisps', 'item.shield_mirror'],
    liked: [
      'item.glass_resin',
      'item.quartz',
      'item.rivets',
      'item.sinew_cord',
      'item.fish_mirror_carp',
    ],
    disliked: ['item.sludge', 'item.hay'],
    partner: true,
  },
  {
    npc: 'npc.farrow',
    role: 'Salt cutter at Saltcamp',
    home: 'saltcamp.cutters_hut',
    work: 'saltcamp.saws',
    schedule: dayWorker('saltcamp.saws', 'saltcamp.cutters_hut', { foul: 'saltcamp.cutters_hut' }),
    loved: ['item.salt_baked_bream', 'item.cloak_shade', 'item.pick_star_iron'],
    liked: ['item.dew_vial', 'item.cactus_fig', 'item.fish_salt_bream', 'item.rope', 'item.hay'],
    disliked: ['item.honey_cake', 'item.silk_cloth'],
    partner: true,
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
