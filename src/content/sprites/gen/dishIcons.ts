import { COOKBOOKS, DISHES, LAST_DISH_KEYS, type DishDef } from '../../items/dishes';
import type { SpriteDef } from '../types';
import {
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  METAL,
  ROSE,
  STONE,
  VIOLET,
  WATER,
  WOOD,
  disc,
  icon,
  line,
  type Ramp,
} from './iconKit';

/**
 * Dish icons (POW-M6-04). Each dish is drawn from a template its name picks (a bowl for soup, a pie
 * for a tart, a loaf, a plate, a cup, a jar, a skewer), in the color of its main ingredient with
 * a garnish of the next. `v` turns small knobs (the bowl, the steam, the garnish, the shape) so two
 * dishes of one template and color still differ: `DISH_ICON_VARIANT` holds the first `v` for each
 * dish that passes the look-alike check against every other icon (found once by
 * `tools/dish-icon-variants.ts`, kept here as data).
 */

const PEACH: Ramp = [36, 37, 38, 39];
const DEEP: Ramp = [32, 33, 34, 35];
const PALE: Ramp = [16, 2, 3, 3];

/** The color each ingredient brings to a dish. */
const COLOR: Readonly<Record<string, Ramp>> = {
  'item.turnip': PALE,
  'item.radish': ROSE,
  'item.potato': WOOD,
  'item.pea_pod': LEAF,
  'item.leek': LEAF,
  'item.flour': CREAM,
  'item.fish_river': WATER,
  'item.fish_silver': METAL,
  'item.sunwort': GOLD,
  'item.dewmint': LEAF,
  'item.onion': DEEP,
  'item.carrot': FIRE,
  'item.corn': GOLD,
  'item.bean': LEAF,
  'item.tomato': FIRE,
  'item.cabbage': LEAF,
  'item.hops': LEAF,
  'item.berry_blue': VIOLET,
  'item.berry_red': ROSE,
  'item.barley': PEACH,
  'item.garlic': PALE,
  'item.raw_meat': [20, 4, 5, 41],
  'item.strawberry': ROSE,
  'item.pepper': FIRE,
  'item.beet': [24, 40, 41, 42],
  'item.pumpkin': FIRE,
  'item.glowcap': WATER,
  'item.woad_leaf': WATER,
  'item.saffron': GOLD,
  'item.honeygrape': GOLD,
  'item.melon': LEAF,
  'item.kale': WATER,
  'item.frostroot': PALE,
  'item.artichoke': LEAF,
  'item.egg': CREAM,
  'item.duck_egg': CREAM,
  'item.milk': PALE,
  'item.goat_milk': PALE,
  'item.truffle': DEEP,
  'item.fish_cod': METAL,
  'item.fish_mackerel': WATER,
  'item.fish_sardine': METAL,
  'item.fish_herring': WATER,
  'item.fish_squid': PEACH,
  'item.fish_red_snapper': ROSE,
  'item.fish_shrimp': ROSE,
  'item.fish_crab': FIRE,
  'item.fish_octopus': VIOLET,
  'item.fish_tuna': [20, 4, 5, 41],
  'item.fish_sea_bream': METAL,
  // Sunken Mire (POW-M9-02).
  'item.fish_fen_eel': LEAF,
  'item.peat_brick': DEEP,
  'item.fish_reed_pike': LEAF,
  'item.cattail_root': WOOD,
  'item.cloudberry': FIRE,
  'item.moonwort': VIOLET,
  'item.hexcap': VIOLET,
  'item.fish_swamp_gar': STONE,
  'item.fish_lamprey': DEEP,
  'item.fish_walking_catfish': PEACH,
  'item.fish_black_tench': DEEP,
  // Frostspine (POW-M9-04).
  'item.snowcap': PALE,
  'item.frostberry': VIOLET,
  'item.edelweiss': CREAM,
  'item.fish_ice_char': FIRE,
  'item.fish_snow_smelt': METAL,
  'item.fish_blue_burbot': WATER,
  'item.fish_glass_pike': WATER,
  'item.fish_melt_trout': PEACH,
  'item.fish_silver_huchen': METAL,
  'item.cloud_pine_log': DEEP,
  // The Glass Desert (POW-M9-06).
  'item.dune_date': WOOD,
  'item.cactus_fig': ROSE,
  'item.night_bloom': VIOLET,
  'item.fish_pan_pupfish': WATER,
  'item.fish_salt_bream': PALE,
  'item.fish_mirror_carp': METAL,
  'item.fish_white_eel': PALE,
  'item.fish_well_barb': FIRE,
  'item.fish_oasis_tilapia': LEAF,
  'item.fish_cistern_cat': DEEP,
  // The Crown (POW-M9-08).
  'item.sky_pear': WATER,
  'item.crown_truffle': PALE,
  'item.cloudcress': LEAF,
  'item.silver_sap': METAL,
  'item.fish_gilt_minnow': GOLD,
  'item.fish_court_koi': ROSE,
  'item.fish_fountain_bream': WATER,
  'item.fish_moon_perch': METAL,
  'item.fish_cloud_trout': VIOLET,
  'item.fish_lamp_eel': WATER,
  'item.fish_street_pike': LEAF,
  // The last fish to be cooked (POW-M9-10 part C).
  'item.fish_minnow': METAL,
  'item.fish_perch': GOLD,
  'item.fish_chub': WOOD,
  'item.fish_trout': PEACH,
  'item.fish_carp': GOLD,
  'item.fish_flounder': WOOD,
  'item.fish_sea_bass': METAL,
  'item.fish_root_carp': WOOD,
  'item.fish_lantern': GOLD,
  'item.fish_swordfish': PEACH,
  'item.fish_pufferfish': CREAM,
  'item.fish_moonfish': ROSE,
  'item.fish_sunfish': PALE,
  'item.fish_char': ROSE,
  'item.fish_stonefish': STONE,
  'item.fish_mountain_trout': PEACH,
  'item.fish_ember_carp': FIRE,
  'item.fish_sulfur_eel': GOLD,
  'item.fish_tin_dace': METAL,
  'item.fish_bowfin': LEAF,
  'item.fish_blind_carp': PALE,
  'item.fish_lantern_bream': GOLD,
  'item.fish_white_carp': PALE,
  'item.fish_slate_loach': STONE,
  'item.fish_ghost_perch': PALE,
  'item.fish_stone_sculpin': WOOD,
  'item.fish_crystal_gar': WATER,
  'item.fish_drain_catfish': DEEP,
  'item.fish_gutter_loach': STONE,
  'item.salt': STONE,
  'item.dew_vial': WATER,
};

type Template = 'bowl' | 'pie' | 'loaf' | 'plate' | 'cup' | 'jar' | 'skewer' | 'board' | 'parcel';

/** The template a dish's name asks for. */
export function templateOf(d: DishDef): Template {
  const k = d.key;
  // The last dishes are nearly all one fish, whole: on a board, or folded in a leaf.
  if (LAST_DISH_KEYS.has(k) && !/pie|soup|stew|broth|chowder|curry|pot$/.test(k))
    return d.station === 'pot' ? 'board' : 'parcel';
  if (/pie|tart|custard|gratin/.test(k)) return 'pie';
  if (/bread|loaf|cake|flatbread|fritter|pancake/.test(k)) return 'loaf';
  if (/tea|water|ale|sorbet/.test(k)) return 'cup';
  if (/jelly|pickle/.test(k)) return 'jar';
  if (/skewer/.test(k)) return 'skewer';
  if (
    /roast|salad|platter|rolls|hearts|baked|fish$|boiled|vegetables|peppers|omelette|bowl/.test(k)
  )
    return 'plate';
  return 'bowl';
}

const CONTAINERS: readonly Ramp[] = [STONE, WOOD, METAL, CREAM];

/** Templates a dish may fall back to when its own is taken, in order. */
const FALLBACK: Readonly<Record<Template, readonly Template[]>> = {
  bowl: ['bowl', 'jar', 'cup', 'plate', 'board', 'parcel'],
  pie: ['pie', 'loaf', 'plate', 'bowl', 'board', 'parcel'],
  loaf: ['loaf', 'pie', 'plate', 'skewer', 'board', 'parcel'],
  plate: ['plate', 'bowl', 'skewer', 'pie', 'board', 'parcel'],
  cup: ['cup', 'jar', 'bowl', 'loaf', 'board', 'parcel'],
  jar: ['jar', 'cup', 'bowl', 'plate', 'board', 'parcel'],
  skewer: ['skewer', 'plate', 'bowl', 'loaf', 'board', 'parcel'],
  board: ['board', 'parcel', 'plate', 'bowl', 'jar', 'pie'],
  parcel: ['parcel', 'board', 'pie', 'loaf', 'plate', 'bowl'],
};

/** The colors of a dish: its ingredients in order, without salt and flour, each a ramp. */
function colorsOf(d: DishDef): Ramp[] {
  const out: Ramp[] = [];
  for (const [i] of d.ingredients) {
    if (i === 'item.salt' || i === 'item.flour') continue;
    const c = COLOR[i];
    if (c && !out.includes(c)) out.push(c);
  }
  return out.length > 0 ? out : [GOLD];
}

/**
 * Variant `v` picks, from slowest to fastest changing: the template (its own, then its
 * fallbacks), which ingredient colors the food and which the garnish, a shape knob, and the
 * container. 6 x 3 x 3 x 4 = 216 variants.
 */
export const DISH_VARIANTS = 216;

function knobs(
  d: DishDef,
  v: number,
): { t: Template; food: Ramp; garnish: Ramp; box: Ramp; alt: number } {
  const box = CONTAINERS[v % 4] as Ramp;
  const alt = Math.floor(v / 4) % 3;
  const pick = Math.floor(v / 12) % 3;
  const t = FALLBACK[templateOf(d)][Math.floor(v / 36) % 6] as Template;
  const cs = colorsOf(d);
  const extra: readonly Ramp[] = [ROSE, VIOLET, WATER, GOLD, LEAF, FIRE];
  const food = cs[pick % cs.length] as Ramp;
  const g = cs.find((c) => c !== food) ?? (extra.find((c) => c !== food) as Ramp);
  const garnish = pick === 2 ? (extra[(cs.length + d.key.length) % extra.length] as Ramp) : g;
  return { t, food, garnish: garnish === food ? LEAF : garnish, box, alt };
}

/** One dish icon at variant `v`. */
export function dishIcon(d: DishDef, v: number): SpriteDef {
  const { t, food, garnish, box, alt } = knobs(d, v);
  const name = d.key;
  switch (t) {
    case 'bowl':
      return icon(name, (im) => {
        im.rect(1, 6, 10, 7, box[2]);
        im.rect(2, 8, 9, 9, box[1]);
        im.rect(3, 10, 8, 10, box[0]);
        im.rect(2, 4, 9, 6, food[2]);
        im.rect(3, 3, 8, 3, food[1]);
        im.rect(2, 4, 4, 4, food[3]);
        if (alt !== 1) for (const x of [4, 7]) im.set(x, 5 + (x % 2), garnish[2]);
        if (alt !== 2) {
          line(im, 4, 3, 5, 1, STONE[3]);
          line(im, 7, 3, 8, 1, STONE[3]);
        } else im.rect(5, 4, 6, 4, garnish[3]);
      });
    case 'pie':
      return icon(name, (im) => {
        const crust = alt === 2 ? CREAM : GOLD;
        im.rect(1, 6, 10, 9, crust[1]);
        im.rect(1, 5, 10, 6, crust[2]);
        im.rect(2, 4, 9, 5, food[2]);
        im.rect(2, 4, 4, 4, food[3]);
        if (alt === 1) for (const x of [3, 6, 9]) line(im, x, 3, x - 1, 6, crust[3]);
        else for (const x of [4, 7]) im.set(x, 5, garnish[2]);
        im.rect(2, 10, 9, 10, box[1]);
      });
    case 'loaf':
      return icon(name, (im) => {
        if (alt === 1) disc(im, 6, 6, 4, food);
        else {
          im.rect(1, 4, 10, 9, food[2]);
          im.rect(2, 3, 9, 3, food[3]);
          im.rect(1, 9, 10, 9, food[1]);
        }
        for (const x of [3, 6, 9]) line(im, x, 4, x + 1, 6, garnish[alt === 2 ? 3 : 1] as number);
        im.rect(0, 10, 11, 10, box[1]);
      });
    case 'plate':
      return icon(name, (im) => {
        im.rect(0, 8, 11, 9, box[3]);
        im.rect(1, 10, 10, 10, box[1]);
        disc(im, 5, 5, 3, food);
        if (alt !== 1) disc(im, 9, 6, 1, garnish);
        else im.rect(8, 3, 10, 7, garnish[2]);
        if (alt === 2) im.rect(2, 2, 3, 3, LEAF[3]);
      });
    case 'cup':
      return icon(name, (im) => {
        im.rect(2, 3, 8, 10, box[2]);
        im.rect(2, 3, 3, 10, box[3]);
        im.rect(9, 5, 10, 8, box[1]);
        im.rect(3, 3, 7, 4, food[alt === 1 ? 3 : 2] as number);
        if (alt !== 2) line(im, 5, 1, 6, 0, STONE[3]);
        im.set(5, 6, garnish[2]);
      });
    case 'jar':
      return icon(name, (im) => {
        im.rect(2, 3, 9, 10, WATER[3]);
        im.rect(3, 5, 8, 10, food[2]);
        im.rect(3, 5, 4, 7, food[3]);
        im.rect(2, 1, 9, 2, alt === 1 ? box[1] : garnish[1]);
        im.set(6, 7, garnish[3]);
      });
    case 'board':
      return icon(name, (im) => {
        // A whole fish on a board, with something green or bright beside it.
        im.rect(0, 9, 11, 10, box[1]);
        im.rect(0, 9, 11, 9, box[3]);
        im.rect(2, 4, 8, 7, food[2]);
        im.rect(3, 3, 7, 3, food[3]);
        im.rect(2, 7, 8, 8, food[1]);
        im.rect(9, 5, 9, 6, food[2]);
        im.rect(10, 3, 11, 4, food[3]);
        im.rect(10, 7, 11, 8, food[1]);
        im.set(3, 5, 0);
        if (alt === 0) for (const x of [5, 7]) im.rect(x, 4, x, 7, garnish[2]);
        else if (alt === 1) im.rect(4, 0, 8, 1, garnish[2]);
        else for (const x of [1, 4, 7]) im.rect(x, 1, x + 1, 2, garnish[2]);
      });
    case 'parcel':
      return icon(name, (im) => {
        // Baked in a folded leaf or crust, tied across.
        const wrap = alt === 1 ? CREAM : alt === 2 ? WOOD : LEAF;
        im.rect(1, 5, 10, 9, wrap[2]);
        im.rect(1, 9, 10, 10, wrap[1]);
        line(im, 1, 5, 5, 2, wrap[3]);
        line(im, 10, 5, 6, 2, wrap[3]);
        im.rect(4, 4, 7, 6, food[2]);
        im.rect(4, 4, 6, 4, food[3]);
        im.rect(3, 7, 3, 10, box[2]);
        im.rect(8, 7, 8, 10, box[2]);
        im.set(6, 6, garnish[2]);
        im.set(4, 6, garnish[3]);
      });
    case 'skewer':
      return icon(name, (im) => {
        line(im, 1, 11, 10, 1, WOOD[1]);
        for (let k = 0; k < 3; k++) {
          const c = k % 2 === 0 ? food : garnish;
          im.rect(3 + k * 2, 6 - k * 2, 4 + k * 2, 7 - k * 2, c[2]);
          im.set(3 + k * 2, 6 - k * 2, c[3]);
        }
        if (alt === 1) im.rect(9, 9, 10, 10, box[2]);
      });
  }
}

/**
 * The first variant of each dish whose icon passes the look-alike check. Data: regenerate with
 * `npx tsx tools/dish-icon-variants.ts` after adding or redrawing a dish. A dish not listed uses 0.
 */
export const DISH_ICON_VARIANT: Readonly<Record<string, number>> = {
  pea_soup: 1,
  leek_broth: 2,
  turnip_stew: 3,
  pea_mash: 8,
  onion_soup: 8,
  carrot_soup: 8,
  bean_broth: 11,
  tomato_soup: 9,
  hop_tea: 1,
  berry_porridge: 8,
  roast_vegetables: 1,
  wheat_loaf: 4,
  barley_stew: 8,
  strawberry_tart: 5,
  berry_pie: 8,
  tomato_stew: 10,
  corn_chowder: 9,
  beet_soup: 8,
  pumpkin_soup: 11,
  leek_pie: 36,
  cabbage_soup: 36,
  corn_bread: 73,
  glowcap_stew: 9,
  hop_bread: 4,
  woad_tea: 2,
  spiced_fish: 1,
  milk_bread: 4,
  goat_porridge: 9,
  pumpkin_pie: 40,
  garlic_roast: 1,
  saffron_stew: 8,
  silver_pie: 36,
  melon_salad: 1,
  kale_soup: 3,
  frostroot_mash: 10,
  artichoke_hearts: 2,
  glowcap_tart: 36,
  woad_bread: 4,
  hop_ale: 48,
  tomato_pie: 48,
  harvest_stew: 8,
  spiced_chowder: 9,
  melon_sorbet: 92,
  saffron_bread: 74,
  beet_salad: 1,
  frostroot_pie: 48,
  custard_tart: 40,
  duck_egg_pie: 73,
  creamed_kale: 48,
  pumpkin_custard: 73,
  feast_roast: 2,
  honeygrape_tart: 48,
  summer_bowl: 3,
  kale_pie: 52,
  frostroot_stew: 20,
  artichoke_gratin: 52,
  golden_bread: 75,
  glowcap_pie: 74,
  harvest_pie: 74,
  fire_stew: 32,
  winter_broth: 108,
  royal_platter: 1,
  truffle_risotto: 10,
  cod_chowder: 8,
  mackerel_skewer: 39,
  sardine_flatbread: 4,
  herring_pickle: 12,
  squid_stew: 10,
  snapper_roast: 1,
  shrimp_fritter: 4,
  crab_boiled: 3,
  tuna_roast: 3,
  baked_bream: 2,
  harbor_stew: 21,
  miners_stew: 9,
  whole_roast: 46,
  artichoke_tart: 85,
  melon_ice: 23,
  frostroot_hash: 110,
  honey_roast: 47,
  truffle_omelette: 1,
  saffron_broth: 10,
  forge_flatbread: 87,
  miners_platter: 71,
  peat_smoked_eel: 21,
  cattail_cakes: 74,
  moonwort_tea: 36,
  hexcap_fry: 109,
  fen_stew: 21,
  black_soup: 11,
  catfish_skewer: 36,
  stiltwater_supper: 36,
  hearth_soup: 36,
  char_in_crust: 36,
  fried_smelt: 36,
  burbot_chowder: 134,
  pine_smoked_trout: 9,
  frostberry_tart: 36,
  edelweiss_tea: 36,
  monks_porridge: 11,
  long_night_supper: 10,
  mirage_stew: 48,
  date_cakes: 75,
  fig_ice: 10,
  night_bloom_tea: 82,
  lamp_bread: 4,
  drovers_porridge: 23,
  tilapia_tagine: 135,
  eel_in_fig: 23,
  caravan_feast: 134,
  court_soup: 111,
  koi_in_silver: 35,
  sky_pear_tart: 86,
  crown_omelette: 15,
  storm_broth: 110,
  pear_cordial: 34,
  carp_in_ale: 1,
  flounder_parcel: 4,
  salt_crust_bass: 8,
  root_carp_stew: 145,
  lantern_broth: 146,
  moonfish_roast: 36,
  sunfish_chowder: 144,
  char_on_embers: 1,
  stone_soup: 10,
  trout_and_truffle: 37,
  ember_carp_curry: 144,
  aired_eel: 39,
  dace_fritters: 5,
  bowfin_pot: 144,
  blind_carp_broth: 123,
  lantern_bream_bake: 44,
  supper_below: 1,
  ghost_perch_soup: 146,
  sculpin_pie: 146,
  cistern_cat_stew: 144,
  crystal_gar_in_fig: 36,
  catfish_royal: 37,
};

/** The materials and books the cooking set adds. */
function extras(): SpriteDef[] {
  const sack = icon('flour', (im) => {
    im.rect(2, 3, 9, 10, CREAM[2]);
    im.rect(3, 2, 8, 2, CREAM[1]);
    im.rect(2, 3, 3, 10, CREAM[3]);
    im.rect(4, 5, 7, 7, GOLD[1]);
    im.rect(5, 1, 6, 1, WOOD[1]);
  });
  const egg = (name: string, c: Ramp, big: boolean): SpriteDef =>
    icon(name, (im) => {
      disc(im, 6, 6, big ? 4 : 3, c);
      im.rect(5, big ? 1 : 2, 6, big ? 1 : 2, c[2]);
      if (big) im.set(4, 5, WATER[2]);
    });
  const jug = (name: string, c: Ramp, cap: Ramp): SpriteDef =>
    icon(name, (im) => {
      im.rect(3, 4, 8, 10, c[2]);
      im.rect(3, 4, 4, 10, c[3]);
      im.rect(4, 2, 7, 3, cap[2]);
      im.rect(9, 5, 10, 8, c[1]);
    });
  const truffle = icon('truffle', (im) => {
    disc(im, 6, 7, 3, DEEP);
    for (const [x, y] of [
      [4, 6],
      [7, 8],
      [6, 5],
    ] as const)
      im.set(x, y, WOOD[0]);
    im.rect(2, 10, 9, 10, WOOD[1]);
  });
  const book = (id: string, cover: Ramp, band: Ramp): SpriteDef =>
    icon(id.replace(/^item\./, ''), (im) => {
      im.rect(2, 2, 9, 10, cover[2]);
      im.rect(2, 2, 3, 10, cover[1]);
      im.rect(4, 4, 8, 5, band[3]);
      im.rect(10, 3, 10, 10, STONE[3]);
      im.set(6, 8, band[2]);
    });
  return [
    sack,
    egg('egg', CREAM, false),
    egg('duck_egg', [12, 13, 15, 15], true),
    jug('milk', PALE, WATER),
    jug('goat_milk', PEACH, LEAF),
    truffle,
    book(COOKBOOKS.hearth, FIRE, GOLD),
    book(COOKBOOKS.market, LEAF, ROSE),
    book(COOKBOOKS.old, WOOD, STONE),
    book(COOKBOOKS.coast, WATER, PALE),
  ];
}

/** Dishes drawn by hand (`itemsMire.ts`, `itemsFrost.ts`, `itemsDesert.ts`, `itemsCrown.ts`), because every variant of their template is taken. */
export const HAND_DRAWN_DISHES: ReadonlySet<string> = new Set([
  'eel_pie',
  'pike_dumplings',
  'cloudberry_tart',
  'glass_pike_roast',
  'snowcap_buns',
  'herders_toast',
  'salt_baked_bream',
  'pupfish_crisps',
  'barb_skewers',
  'cress_sandwiches',
  'minnow_toast',
  'lamp_eel_pie',
  'watchmans_supper',
  'fountain_bream_bake',
  'last_banquet',
]);

export function dishIcons(): SpriteDef[] {
  const drawn = DISHES.filter((d) => !HAND_DRAWN_DISHES.has(d.key));
  return [...drawn.map((d) => dishIcon(d, DISH_ICON_VARIANT[d.key] ?? 0)), ...extras()];
}
