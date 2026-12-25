import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of Frostspine (POW-M9-05 part B, regions/06-frostspine section 9): their schedules and
 * what they like. Part of Frostspine's pack. Everyone goes under a roof in foul weather, which up here
 * is mostly snow. Magnus, Astrid, Jonas and Signe may become partners (design/13's rule), so no
 * request, quest line or delivery names them.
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

const hh = (id: string): string => `highhearth.${id}`;

const list: PersonDef[] = [
  {
    npc: 'npc.ursel',
    role: 'Abbess of Highhearth',
    home: hh('home_6'),
    work: hh('hearth_court'),
    schedule: dayWorker(hh('hearth_court'), hh('home_6'), {
      foul: hh('guesthouse'),
      dusk: hh('guesthouse'),
    }),
    loved: ['item.amulet_moonstone', 'item.long_night_supper', 'item.snowfelt'],
    liked: [
      'item.cloud_pine_log',
      'item.edelweiss_tea',
      'item.herb_tea',
      'item.monks_porridge',
      'item.lantern_oil',
    ],
    disliked: ['item.sludge', 'item.spiced_cider'],
  },
  {
    npc: 'npc.eirik',
    role: 'Mountain guide',
    home: 'base_camp.guides_tent',
    work: 'base_camp.flagpole',
    schedule: dayWorker('base_camp.flagpole', 'base_camp.guides_tent', { foul: 'base_camp.hall' }),
    loved: ['item.ice_rope', 'item.warming_tonic', 'item.pine_smoked_trout'],
    liked: [
      'item.rope',
      'item.trail_biscuit',
      'item.herders_toast',
      'item.lantern_oil',
      'item.fire_salve',
    ],
    disliked: ['item.silk_cloth', 'item.melon'],
  },
  {
    npc: 'npc.sunniva',
    role: 'Head of the Summit Club',
    home: 'base_camp.hall',
    work: 'base_camp.hall',
    schedule: dayWorker('base_camp.hall', 'base_camp.hall', { dusk: 'base_camp.flagpole' }),
    loved: ['item.ice_spikes', 'item.belt_ice_rope', 'item.frostberry_tart'],
    liked: [
      'item.potion_stamina_6',
      'item.frostberry',
      'item.rope',
      'item.trail_biscuit',
      'item.snowcap_buns',
    ],
    disliked: ['item.sludge', 'item.manure'],
  },
  {
    npc: 'npc.bram',
    role: 'Head of the Ninth Bell',
    home: 'bell_court.hall',
    work: 'bell_court.yard',
    schedule: dayWorker('bell_court.yard', 'bell_court.hall', { foul: 'bell_court.hall' }),
    loved: ['item.saber_ice', 'item.sword_froststeel', 'item.char_in_crust'],
    liked: [
      'item.whetstone',
      'item.froststeel_ingot',
      'item.roast_meat',
      'item.spiced_cider',
      'item.hearth_soup',
    ],
    disliked: ['item.wool_tuft', 'item.rags'],
  },
  {
    npc: 'npc.kasper',
    role: 'Fencer',
    home: 'bell_court.hall',
    work: 'bell_court.yard',
    schedule: dayWorker('bell_court.yard', 'bell_court.hall', { foul: 'bell_court.hall' }),
    loved: ['item.ring_topaz', 'item.blue_topaz', 'item.snowcap_buns'],
    liked: [
      'item.whetstone',
      'item.silk_cloth',
      'item.honey_cake',
      'item.edelweiss',
      'item.spiced_cider',
    ],
    disliked: ['item.burnt_mess', 'item.slag'],
  },
  {
    npc: 'npc.ingrid',
    role: 'Spear teacher',
    home: 'bell_court.hall',
    work: 'bell_court.yard',
    schedule: dayWorker('bell_court.yard', 'bell_court.hall', { foul: 'bell_court.hall' }),
    loved: ['item.pike_ice', 'item.spear_froststeel', 'item.glass_pike_roast'],
    liked: [
      'item.cloud_pine_plank',
      'item.rime_leather',
      'item.herders_toast',
      'item.whetstone',
      'item.herb_tea',
    ],
    disliked: ['item.honey_cake', 'item.sludge'],
  },
  {
    npc: 'npc.oswin',
    role: 'Monk',
    home: hh('home_3'),
    work: hh('cloister_walk'),
    schedule: dayWorker(hh('cloister_walk'), hh('home_3'), { foul: hh('home_3') }),
    loved: ['item.monks_porridge', 'item.wraps_rime', 'item.edelweiss'],
    liked: [
      'item.herb_tea',
      'item.edelweiss_tea',
      'item.wool_cloth',
      'item.barley',
      'item.snowcap',
    ],
    disliked: ['item.spiced_cider', 'item.roast_meat'],
  },
  {
    npc: 'npc.yrsa',
    role: 'Bell-ringer of Highhearth',
    home: hh('bell_tower'),
    work: hh('bell_tower'),
    schedule: stays(hh('bell_tower')),
    loved: ['item.moonstone', 'item.edelweiss_tea', 'item.lute_oak'],
    liked: [
      'item.rope',
      'item.ice_rope',
      'item.brass_fittings',
      'item.lantern_oil',
      'item.honey_cake',
    ],
    disliked: ['item.slag', 'item.burnt_mess'],
  },
  {
    npc: 'npc.nils',
    role: 'Map painter',
    home: hh('home_4'),
    work: hh('pilgrim_market'),
    schedule: dayWorker(hh('pilgrim_market'), hh('home_4'), { foul: hh('home_4') }),
    loved: ['item.blue_topaz', 'item.linen_cloth', 'item.fried_smelt'],
    liked: ['item.blue_coal', 'item.edelweiss', 'item.berry_blue', 'item.quartz', 'item.herb_tea'],
    disliked: ['item.sludge', 'item.raw_meat'],
  },
  {
    npc: 'npc.dorte',
    role: 'Herder at Snowline',
    home: 'snowline.herders_tent',
    work: 'snowline.pens',
    schedule: dayWorker('snowline.pens', 'snowline.herders_tent', {
      foul: 'snowline.herders_tent',
      dusk: 'snowline.fire',
    }),
    loved: ['item.snowfelt', 'item.herders_toast', 'item.hood_snowfelt'],
    liked: ['item.hay', 'item.snow_wool', 'item.frostberry', 'item.goat_milk', 'item.barley'],
    disliked: ['item.silk_cloth', 'item.fish_river'],
  },
  {
    npc: 'npc.magnus',
    role: 'Cook and host of the guesthouse',
    home: hh('guesthouse'),
    work: hh('guesthouse'),
    schedule: stays(hh('guesthouse')),
    loved: ['item.fish_blue_burbot', 'item.snowcap', 'item.saffron'],
    liked: ['item.fish_ice_char', 'item.barley', 'item.onion', 'item.salt', 'item.frostberry'],
    disliked: ['item.burnt_mess', 'item.slag'],
    partner: true,
  },
  {
    npc: 'npc.astrid',
    role: 'Smith',
    home: hh('home_1'),
    work: hh('smithy'),
    schedule: dayWorker(hh('smithy'), hh('home_1'), { dusk: hh('guesthouse') }),
    loved: ['item.froststeel_ingot', 'item.hammer_froststeel', 'item.burbot_chowder'],
    liked: ['item.rime_ore', 'item.blue_coal', 'item.whetstone', 'item.coal', 'item.hearth_soup'],
    disliked: ['item.wool_tuft', 'item.edelweiss'],
    partner: true,
  },
  {
    npc: 'npc.jonas',
    role: 'Sled maker',
    home: hh('home_2'),
    work: hh('sled_shop'),
    schedule: dayWorker(hh('sled_shop'), hh('home_2'), { dusk: hh('guesthouse') }),
    loved: ['item.sled', 'item.cloud_pine_plank', 'item.frostberry_tart'],
    liked: [
      'item.cloud_pine_log',
      'item.horn_glue',
      'item.rivets',
      'item.rope',
      'item.snowcap_buns',
    ],
    disliked: ['item.silk_cloth', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.signe',
    role: 'Merchant',
    home: hh('home_5'),
    work: hh('signe_counter'),
    schedule: dayWorker(hh('signe_counter'), hh('home_5'), { dusk: hh('pilgrim_market') }),
    loved: ['item.moonstone', 'item.saffron', 'item.robe_snowfelt'],
    liked: ['item.salt', 'item.snowfelt', 'item.spiced_cider', 'item.honey_cake', 'item.pepper'],
    disliked: ['item.manure', 'item.sludge'],
    partner: true,
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
