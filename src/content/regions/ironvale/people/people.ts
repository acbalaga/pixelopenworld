import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';
import { PLACES } from './places';

/**
 * The people of Ironvale (POW-M8-08 part C1, regions/04-ironvale section 9): their schedules and
 * what they like. Part of Ironvale's pack. Everyone goes under a roof in foul weather, or is
 * already under one. Hogg, Fen, Lark and Sabine may become partners (design/13's rule); the region
 * doc names Greta, Ada, Gunnhild and Jory in Threads and the pass, so they may not.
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

const ar = (id: string): string => `anvilrest.${id}`;

const list: PersonDef[] = [
  {
    npc: 'npc.greta',
    role: 'Mayor of Anvil Rest',
    home: ar('mayors_house'),
    work: ar('stamp_square'),
    schedule: dayWorker(ar('stamp_square'), ar('mayors_house'), {
      foul: ar('mayors_house'),
      dusk: ar('inn'),
    }),
    loved: ['item.ring_garnet', 'item.deepiron_ingot', 'item.saffron'],
    liked: [
      'item.herb_tea',
      'item.spiced_cider',
      'item.bakers_loaf',
      'item.honey_cake',
      'item.iron_ingot',
    ],
    disliked: ['item.sludge', 'item.rags'],
  },
  {
    npc: 'npc.dirk',
    role: 'Mine captain',
    home: 'copperbottom.hut_1',
    work: 'copperbottom.yard',
    schedule: dayWorker('copperbottom.yard', 'copperbottom.hut_1', {
      foul: 'copperbottom.canteen',
      dusk: 'copperbottom.canteen',
    }),
    loved: ['item.pick_deepiron', 'item.deepiron_ore', 'item.hearty_stew'],
    liked: [
      'item.coal',
      'item.iron_ore',
      'item.cobalt_ore',
      'item.roast_meat',
      'item.trail_biscuit',
    ],
    disliked: ['item.sunwort', 'item.silk_cloth'],
  },
  {
    npc: 'npc.brannoc',
    role: 'Master smith',
    home: ar('home_3'),
    work: ar('great_forge'),
    schedule: dayWorker(ar('great_forge'), ar('home_3'), { dusk: ar('inn') }),
    loved: ['item.deepiron_ingot', 'item.hammer_deepiron', 'item.fire_opal'],
    liked: [
      'item.cobalt_ingot',
      'item.coal',
      'item.ember_coal',
      'item.hearty_stew',
      'item.spiced_cider',
    ],
    disliked: ['item.slag', 'item.wool_tuft'],
  },
  {
    npc: 'npc.ada',
    role: 'Master of the Brass Union',
    home: ar('home_4'),
    work: ar('brass_union_works'),
    schedule: dayWorker(ar('brass_union_works'), ar('home_4'), { dusk: ar('brass_union_hall') }),
    loved: ['item.brass_fittings', 'item.lantern_guarded', 'item.amulet_fire_opal'],
    liked: ['item.rivets', 'item.quartz', 'item.copper_ingot', 'item.herb_tea', 'item.scrap'],
    disliked: ['item.burnt_mess', 'item.manure'],
  },
  {
    npc: 'npc.gunnhild',
    role: 'Captain of the Iron Oath',
    home: 'oathhold.barracks',
    work: 'oathhold.yard',
    schedule: dayWorker('oathhold.yard', 'oathhold.barracks', {
      foul: 'oathhold.armory',
      dusk: 'oathhold.muster',
    }),
    loved: ['item.maul_deepiron', 'item.shield_deepiron', 'item.roast_meat'],
    liked: [
      'item.hearty_stew',
      'item.raw_meat',
      'item.iron_ingot',
      'item.leather',
      'item.spiced_cider',
    ],
    disliked: ['item.honey_cake', 'item.silk_cloth'],
  },
  {
    npc: 'npc.bjarte',
    role: 'Shieldwarden of the Iron Oath',
    home: 'oathhold.barracks',
    work: 'oathhold.yard',
    schedule: dayWorker('oathhold.yard', 'oathhold.barracks', { foul: 'oathhold.armory' }),
    loved: ['item.shield_wall', 'item.heavy_leather', 'item.bakers_loaf'],
    liked: ['item.leather', 'item.rivets', 'item.oak_plank', 'item.herb_tea', 'item.roast_meat'],
    disliked: ['item.sludge', 'item.pepper'],
  },
  {
    npc: 'npc.teodor',
    role: 'Sword-master',
    home: 'oathhold.armory',
    work: 'oathhold.yard',
    schedule: dayWorker('oathhold.yard', 'oathhold.armory', {
      foul: 'oathhold.armory',
      dusk: 'oathhold.yard',
    }),
    loved: ['item.oathblade', 'item.sword_deepiron', 'item.garnet'],
    liked: ['item.whetstone', 'item.leather', 'item.herb_tea', 'item.apple_tart', 'item.saffron'],
    disliked: ['item.maul_iron', 'item.manure'],
  },
  {
    npc: 'npc.hask',
    role: 'Quarry stonecaller',
    home: ar('home_6'),
    work: 'quarry.cut',
    schedule: dayWorker('quarry.cut', ar('home_6'), { foul: ar('home_6') }),
    loved: ['item.essence_stone_deep', 'item.quartz', 'item.garnet'],
    liked: [
      'item.essence_stone',
      'item.clay',
      'item.trail_biscuit',
      'item.mushroom_soup',
      'item.herb_tea',
    ],
    disliked: ['item.essence_gale', 'item.duck_feather'],
  },
  {
    npc: 'npc.cass',
    role: 'Furnace keeper',
    home: 'cinderwell.bathhouse_2',
    work: 'cinderwell.smelters',
    schedule: dayWorker('cinderwell.smelters', 'cinderwell.bathhouse_2'),
    loved: ['item.essence_ember_deep', 'item.ember_coal', 'item.fire_opal'],
    liked: ['item.coal', 'item.essence_ember', 'item.pepper', 'item.spiced_cider', 'item.slag'],
    disliked: ['item.essence_tide', 'item.fish_ice_perch'],
  },
  {
    npc: 'npc.vintor',
    role: 'Enchanter',
    home: ar('rune_house'),
    work: ar('rune_house'),
    schedule: stays(ar('rune_house')),
    loved: ['item.rune_dust', 'item.essence_ember_true', 'item.garnet'],
    liked: ['item.quartz', 'item.spark_dust', 'item.dew_vial', 'item.herb_tea', 'item.honey_cake'],
    disliked: ['item.scrap', 'item.sludge'],
  },
  {
    npc: 'npc.nan',
    role: 'Old delver',
    home: 'copperbottom.hut_2',
    work: 'copperbottom.canteen',
    schedule: dayWorker('copperbottom.canteen', 'copperbottom.hut_2'),
    loved: ['item.lantern_guarded', 'item.fish_cave', 'item.mushroom_soup'],
    liked: ['item.glowcap', 'item.herb_tea', 'item.trail_biscuit', 'item.coal', 'item.rope'],
    disliked: ['item.melon', 'item.strawberry'],
  },
  {
    npc: 'npc.bryn',
    role: 'Pony herder',
    home: 'oathhold.barracks',
    work: 'fells.pony_pens',
    schedule: dayWorker('fells.pony_pens', 'oathhold.barracks', { foul: 'oathhold.barracks' }),
    loved: ['item.barley', 'item.carrot', 'item.apple_tart'],
    liked: ['item.hay', 'item.wheat', 'item.wool_cloth', 'item.milk', 'item.herb_tea'],
    disliked: ['item.slag', 'item.coal'],
  },
  {
    npc: 'npc.hogg',
    role: 'Innkeeper',
    home: ar('inn'),
    work: ar('inn'),
    schedule: stays(ar('inn')),
    loved: ['item.hops', 'item.saffron', 'item.fish_ember_carp'],
    liked: [
      'item.barley',
      'item.potato',
      'item.onion',
      'item.raw_meat',
      'item.spiced_cider',
    ],
    disliked: ['item.sludge', 'item.burnt_mess'],
    partner: true,
  },
  {
    npc: 'npc.marta',
    role: 'Assayer and shopkeeper',
    home: ar('home_7'),
    work: ar('marta_counter'),
    schedule: dayWorker(ar('marta_counter'), ar('home_7'), { dusk: ar('assay_office') }),
    loved: ['item.ring_garnet', 'item.deepiron_ore', 'item.honey_cake'],
    liked: ['item.cobalt_ore', 'item.iron_ore', 'item.quartz', 'item.herb_tea', 'item.salt'],
    disliked: ['item.slag', 'item.scrap'],
  },
  {
    npc: 'npc.jory',
    role: 'Railwright',
    home: ar('home_5'),
    work: 'yards.switch_tower',
    schedule: dayWorker('yards.switch_tower', ar('home_5'), { dusk: 'yards.cart_depot' }),
    loved: ['item.rivets', 'item.brass_fittings', 'item.pick_deepiron'],
    liked: [
      'item.iron_ingot',
      'item.larch_plank',
      'item.pitch',
      'item.trail_biscuit',
      'item.spiced_cider',
    ],
    disliked: ['item.wool_tuft', 'item.melon'],
  },
  {
    npc: 'npc.sulla',
    role: 'Bathhouse keeper',
    home: 'cinderwell.bathhouse',
    work: 'cinderwell.bathhouse',
    schedule: stays('cinderwell.bathhouse'),
    loved: ['item.fish_sulfur_eel', 'item.dewmint', 'item.silk_cloth'],
    liked: [
      'item.linen_cloth',
      'item.herb_tea',
      'item.sunwort',
      'item.fish_ember_carp',
      'item.salt',
    ],
    disliked: ['item.slag', 'item.manure'],
  },
  {
    npc: 'npc.fen',
    role: 'Carpenter',
    home: ar('home_1'),
    work: ar('carpentry'),
    schedule: dayWorker(ar('carpentry'), ar('home_1'), { dusk: ar('inn') }),
    loved: ['item.larch_plank', 'item.black_pine_plank', 'item.hearty_stew'],
    liked: [
      'item.oak_plank',
      'item.ash_plank',
      'item.pine_resin',
      'item.bakers_loaf',
      'item.spiced_cider',
    ],
    disliked: ['item.slag', 'item.sludge'],
    partner: true,
  },
  {
    npc: 'npc.lark',
    role: 'Tailor',
    home: ar('home_2'),
    work: ar('tailor'),
    schedule: dayWorker(ar('tailor'), ar('home_2'), { dusk: ar('stamp_square') }),
    loved: ['item.heat_cloth', 'item.silk_cloth', 'item.honey_cake'],
    liked: [
      'item.linen_cloth',
      'item.wool_cloth',
      'item.flax_fiber',
      'item.apple_tart',
      'item.herb_tea',
    ],
    disliked: ['item.coal', 'item.slag'],
    partner: true,
  },
  {
    npc: 'npc.sabine',
    role: 'Apothecary',
    home: ar('home_8'),
    work: ar('apothecary'),
    schedule: dayWorker(ar('apothecary'), ar('home_8'), { dusk: ar('inn') }),
    loved: ['item.dewmint', 'item.frostroot', 'item.potion_health_m'],
    liked: [
      'item.sunwort',
      'item.nightshade',
      'item.dew_vial',
      'item.glowcap',
      'item.herb_tea',
    ],
    disliked: ['item.ember_coal', 'item.burnt_mess'],
    partner: true,
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
