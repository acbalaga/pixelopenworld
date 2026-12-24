import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of Sunken Mire (POW-M9-03 part B, regions/05-sunken-mire section 9): their schedules
 * and what they like. Part of Sunken Mire's pack. Everyone goes under a roof in foul weather, which
 * here is most of it, or is already under one. Tam, Ivo, Roz and Petra may become partners
 * (design/13's rule), so no request, quest line or delivery names them.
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

const st = (id: string): string => `stiltwater.${id}`;

const list: PersonDef[] = [
  {
    npc: 'npc.hettie',
    role: 'Reeve of Stiltwater',
    home: st('home_1'),
    work: st('lamp_deck'),
    schedule: dayWorker(st('lamp_deck'), st('home_1'), { foul: st('inn'), dusk: st('inn') }),
    loved: ['item.ring_amber', 'item.lantern_guarded', 'item.cloudberry_tart'],
    liked: [
      'item.lantern_oil',
      'item.herb_tea',
      'item.eel_pie',
      'item.bog_oak_plank',
      'item.honey_cake',
    ],
    disliked: ['item.sludge', 'item.rags'],
  },
  {
    npc: 'npc.silas',
    role: 'Apothecary',
    home: st('home_5'),
    work: st('apothecary'),
    schedule: dayWorker(st('apothecary'), st('home_5')),
    loved: ['item.moonwort', 'item.elixir_quiet', 'item.essence_tide_old'],
    liked: ['item.nightshade', 'item.hexcap', 'item.dew_vial', 'item.glowcap', 'item.herb_tea'],
    disliked: ['item.burnt_mess', 'item.spiced_cider'],
  },
  {
    npc: 'npc.morwen',
    role: 'Rune-reader and hexer',
    home: st('rune_house'),
    work: st('rune_house'),
    schedule: stays(st('rune_house')),
    loved: ['item.jet', 'item.rune_dust', 'item.charm_jet'],
    liked: ['item.hexcap', 'item.quartz', 'item.moonwort_tea', 'item.candlefly', 'item.dew_vial'],
    disliked: ['item.honey_cake', 'item.sunwort'],
  },
  {
    npc: 'npc.lisbet',
    role: 'Head of the Stiltwalkers',
    home: 'halfway.hall',
    work: 'halfway.deck',
    schedule: dayWorker('halfway.deck', 'halfway.hall', { foul: 'halfway.hall' }),
    loved: ['item.stilts', 'item.elixir_quiet', 'item.flask_smoke'],
    liked: [
      'item.antidote',
      'item.eelskin_leather',
      'item.bog_oak_plank',
      'item.rope',
      'item.trail_biscuit',
    ],
    disliked: ['item.lantern_guarded', 'item.spiced_cider'],
  },
  {
    npc: 'npc.bede',
    role: 'Healer',
    home: st('healers_house'),
    work: st('healers_house'),
    schedule: dayWorker(st('healers_house'), st('healers_house'), { dusk: st('inn') }),
    loved: ['item.potion_health_5', 'item.linen_cloth', 'item.fen_stew'],
    liked: [
      'item.bog_cotton',
      'item.antidote',
      'item.dewmint',
      'item.herb_tea',
      'item.bakers_loaf',
    ],
    disliked: ['item.hexcap', 'item.sludge'],
  },
  {
    npc: 'npc.nerys',
    role: 'Weir-warden',
    home: 'weir.gatehouse',
    work: 'weir.steps',
    schedule: dayWorker('weir.steps', 'weir.gatehouse', { foul: 'weir.gatehouse' }),
    loved: ['item.waders_waxed', 'item.essence_tide_true', 'item.moonwort_tea'],
    liked: [
      'item.lantern_oil',
      'item.waxed_cloth',
      'item.rope',
      'item.peat_smoked_eel',
      'item.brass_fittings',
    ],
    disliked: ['item.rags', 'item.sunwort'],
  },
  {
    npc: 'npc.posy',
    role: 'Herb gatherer',
    home: 'lowlight.lamp_house',
    work: 'lowlight.boards',
    schedule: dayWorker('lowlight.boards', 'lowlight.lamp_house', { foul: 'lowlight.lamp_house' }),
    loved: ['item.sickle_bog_iron', 'item.cloudberry', 'item.candlefly_jar'],
    liked: [
      'item.moonwort',
      'item.dewmint',
      'item.sunwort',
      'item.cattail_root',
      'item.honey_cake',
    ],
    disliked: ['item.slag', 'item.raw_meat'],
  },
  {
    npc: 'npc.roz',
    role: 'Eel fisher',
    home: 'lowlight.fishers_house',
    work: 'lowlight.jetty',
    schedule: dayWorker('lowlight.jetty', 'lowlight.fishers_house', {
      foul: 'lowlight.eel_loft',
      dusk: 'lowlight.eel_loft',
    }),
    loved: ['item.rod_bog_oak', 'item.fish_swamp_gar', 'item.cloudberry_tart'],
    liked: [
      'item.fish_loach',
      'item.reed_cord',
      'item.grub',
      'item.spiced_cider',
      'item.bakers_loaf',
    ],
    disliked: ['item.fish_river', 'item.slag'],
    partner: true,
  },
  {
    npc: 'npc.col',
    role: 'Peat cutter and digger',
    home: 'peatcut.warm_hut',
    work: 'peatcut.stacks',
    schedule: dayWorker('peatcut.stacks', 'peatcut.warm_hut', { foul: 'peatcut.warm_hut' }),
    loved: ['item.pick_bog_iron', 'item.fen_stew', 'item.lantern_guarded'],
    liked: [
      'item.peat_brick',
      'item.rope',
      'item.trail_biscuit',
      'item.spiced_cider',
      'item.roast_meat',
    ],
    disliked: ['item.silk_cloth', 'item.melon'],
  },
  {
    npc: 'npc.ivo',
    role: 'Innkeeper of the Dry Boot',
    home: st('inn'),
    work: st('inn'),
    schedule: stays(st('inn')),
    loved: ['item.hops', 'item.fish_fen_eel', 'item.lute_oak'],
    liked: ['item.barley', 'item.salt', 'item.cattail_root', 'item.onion', 'item.spiced_cider'],
    disliked: ['item.burnt_mess', 'item.bog_tar'],
    partner: true,
  },
  {
    npc: 'npc.tam',
    role: 'Boat and stilt maker',
    home: st('home_3'),
    work: st('stilt_shop'),
    schedule: dayWorker(st('stilt_shop'), st('home_3'), { dusk: st('inn') }),
    loved: ['item.bog_oak_plank', 'item.axe_bog_iron', 'item.eel_pie'],
    liked: ['item.bog_tar', 'item.reed_cord', 'item.oak_plank', 'item.rivets', 'item.herb_tea'],
    disliked: ['item.slag', 'item.silk_cloth'],
    partner: true,
  },
  {
    npc: 'npc.petra',
    role: 'Merchant',
    home: st('home_7'),
    work: st('petra_counter'),
    schedule: dayWorker(st('petra_counter'), st('home_7'), { dusk: st('punt_market') }),
    loved: ['item.amber', 'item.silk_cloth', 'item.saffron'],
    liked: ['item.pepper', 'item.salt', 'item.spiced_cider', 'item.honey_cake', 'item.quartz'],
    disliked: ['item.bog_tar', 'item.manure'],
    partner: true,
  },
  {
    npc: 'npc.gil',
    role: 'Smith',
    home: st('home_2'),
    work: st('smithy'),
    schedule: dayWorker(st('smithy'), st('home_2'), { dusk: st('inn') }),
    loved: ['item.bog_iron_ingot', 'item.hammer_bog_iron', 'item.black_soup'],
    liked: [
      'item.bog_iron_ore',
      'item.peat_brick',
      'item.coal',
      'item.whetstone',
      'item.spiced_cider',
    ],
    disliked: ['item.wool_tuft', 'item.fish_mudfish'],
  },
  {
    npc: 'npc.agnes',
    role: 'Head of Peatcut',
    home: 'peatcut.warm_hut',
    work: 'peatcut.kiln',
    schedule: dayWorker('peatcut.kiln', 'peatcut.warm_hut', { foul: 'peatcut.warm_hut' }),
    loved: ['item.wool_cloth', 'item.cattail_cakes', 'item.spiced_cider'],
    liked: ['item.peat_brick', 'item.bakers_loaf', 'item.hay', 'item.herb_tea', 'item.hearty_stew'],
    disliked: ['item.sludge', 'item.jet'],
  },
  {
    npc: 'npc.crake',
    role: 'Hermit of the Last Posts',
    home: 'last_posts.hut',
    work: 'last_posts.planks',
    schedule: dayWorker('last_posts.planks', 'last_posts.hut', { foul: 'last_posts.hut' }),
    loved: ['item.candlefly_jar', 'item.black_soup', 'item.rope'],
    liked: [
      'item.candlefly',
      'item.bog_oak_plank',
      'item.lantern_oil',
      'item.trail_biscuit',
      'item.herb_tea',
    ],
    disliked: ['item.spiced_cider', 'item.slag'],
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
