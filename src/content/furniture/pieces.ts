/**
 * Furniture (POW-M6-07 and POW-M6-13, design/13 section 6): all sixty pieces. A piece has a
 * footprint in tiles (before rotation), a layer, and sometimes a function. Pieces are items, so they
 * sit in the Bag's "other" filter until placed.
 *
 * Layers: `floor` pieces stand on the floor and block it, `rug` pieces lie under them, `wall` pieces
 * hang on the wall row above the floor.
 */
export type PieceLayer = 'floor' | 'rug' | 'wall';
/**
 * What a piece does. `bed` gives Rested like the inn bed, `storage` opens your storage, `mirror`
 * changes your look, `station` is a working station for a craft, `trophy` and `tank` show what the
 * player has brought down and landed, `bookshelf` holds found lore, `warmth` is a fireplace, and
 * `planter` grows a tier 1 herb slowly.
 */
export type PieceFunction =
  | 'bed'
  | 'storage'
  | 'mirror'
  | 'station'
  | 'trophy'
  | 'tank'
  | 'bookshelf'
  | 'warmth'
  | 'planter'
  | 'counter';

/** A storage compartment (POW-M7-15). Filters and order are in `furniture/storage.ts`. */
export type Compartment = 'general' | 'seeds' | 'pantry' | 'wardrobe';

/** Where a piece is crafted: the carpentry bench, the loom, the anvil or the tinker bench. */
export type PieceBench = 'workbench' | 'loom' | 'anvil' | 'tinker';

export interface PieceDef {
  id: string;
  /** The item it is in the Bag: `item.furn_<id>`. */
  item: string;
  /** Tiles across and down at rotation 0. */
  w: number;
  h: number;
  layer: PieceLayer;
  fn?: PieceFunction;
  /** Coin value. Buying costs 150 percent (`SHOP_BALANCE.buyPct`). */
  value: number;
  /** What it is made from at its bench, at most four units in all. Absent: bought only. */
  made?: readonly (readonly [item: string, qty?: number])[];
  /** The bench it is made at. Default: the loom for a rug, the carpentry bench for the rest. */
  bench?: PieceBench;
  /** A station: the interactable kind of the world station it stands in for. */
  station?: string;
  /** A planter: the herb it grows. */
  herb?: string;
  /** Storage (POW-M7-15): the compartment it adds to, by its filter (`furniture/storage.ts`). */
  holds?: Compartment;
  /** Storage: the slots it adds to that compartment. */
  slots?: number;
  /** Who sells it besides Pell, who sells the first twelve and every piece that is not marked. */
  soldBy?: 'pell' | 'mara' | 'fair';
}

const piece = (
  id: string,
  w: number,
  h: number,
  layer: PieceLayer,
  value: number,
  more: Partial<PieceDef> = {},
): PieceDef => ({ id, item: `item.furn_${id}`, w, h, layer, value, ...more });

export const PIECES: readonly PieceDef[] = [
  // ---- The first twelve (POW-M6-07) ----
  piece('straw_bed', 1, 2, 'floor', 12, {
    fn: 'bed',
    made: [
      ['item.oak_plank', 2],
      ['item.flax_fiber', 2],
    ],
  }),
  piece('small_chest', 1, 1, 'floor', 14, {
    fn: 'storage',
    holds: 'general',
    slots: 8,
    made: [
      ['item.oak_plank', 2],
      ['item.copper_ingot', 2],
    ],
  }),
  piece('stool', 1, 1, 'floor', 5, { made: [['item.oak_plank']] }),
  piece('small_table', 2, 1, 'floor', 10, { made: [['item.oak_plank', 2], ['item.oak_log']] }),
  piece('candle', 1, 1, 'floor', 3),
  piece('lantern', 1, 1, 'floor', 9, { made: [['item.copper_ingot']] }),
  piece('rug_red', 2, 2, 'rug', 12, { made: [['item.wool_cloth', 2], ['item.berry_red']] }),
  piece('rug_blue', 2, 2, 'rug', 12, { made: [['item.wool_cloth', 2], ['item.berry_blue']] }),
  piece('potted_fern', 1, 1, 'floor', 6, { fn: 'planter', herb: 'item.dewmint' }),
  piece('mirror', 1, 1, 'wall', 16, { fn: 'mirror' }),
  piece('clock', 1, 1, 'wall', 18),
  piece('wardrobe', 1, 2, 'floor', 24, {
    fn: 'storage',
    holds: 'wardrobe',
    slots: 12,
    made: [['item.oak_plank', 3], ['item.thread_spool']],
  }),

  // ---- Beds (4 in all) ----
  piece('oak_bed', 2, 2, 'floor', 45, {
    fn: 'bed',
    made: [['item.oak_plank', 3], ['item.linen_cloth']],
  }),
  piece('quilted_bed', 2, 2, 'floor', 95, {
    fn: 'bed',
    soldBy: 'mara',
    made: [
      ['item.oak_plank', 2],
      ['item.wool_cloth', 2],
    ],
  }),
  piece('four_poster', 2, 3, 'floor', 220, {
    fn: 'bed',
    made: [['item.ash_plank', 2], ['item.silk_cloth'], ['item.thread_spool']],
  }),

  // ---- Storage (5 in all) ----
  piece('big_chest', 2, 1, 'floor', 40, {
    fn: 'storage',
    holds: 'general',
    slots: 16,
    made: [['item.oak_plank', 2], ['item.iron_ingot'], ['item.copper_ingot']],
  }),
  piece('pantry', 1, 2, 'floor', 55, {
    fn: 'storage',
    holds: 'pantry',
    slots: 10,
    made: [['item.oak_plank', 3], ['item.salt']],
  }),
  piece('seed_box', 1, 1, 'floor', 22, {
    fn: 'storage',
    holds: 'seeds',
    slots: 10,
    made: [['item.oak_plank'], ['item.flax_fiber', 2]],
  }),

  // ---- Stations (7): each works as the station it is named for, at tier 1 and 2 ----
  piece('cook_pot', 1, 1, 'floor', 30, {
    fn: 'station',
    station: 'camp_pot',
    bench: 'tinker',
    made: [['item.iron_ingot'], ['item.clay', 2]],
  }),
  piece('oven', 2, 1, 'floor', 120, {
    fn: 'station',
    station: 'fixture.oven',
    bench: 'tinker',
    made: [['item.clay', 3], ['item.iron_ingot']],
  }),
  piece('workbench', 2, 1, 'floor', 60, {
    fn: 'station',
    station: 'fixture.workbench',
    made: [['item.oak_plank', 3], ['item.iron_ingot']],
  }),
  piece('loom', 2, 1, 'floor', 80, {
    fn: 'station',
    station: 'fixture.loom',
    made: [['item.ash_plank', 2], ['item.flax_fiber'], ['item.thread_spool']],
  }),
  piece('small_anvil', 1, 1, 'floor', 90, {
    fn: 'station',
    station: 'fixture.anvil',
    bench: 'anvil',
    made: [['item.iron_ingot', 3], ['item.coal']],
  }),
  piece('alchemy_shelf', 1, 2, 'floor', 70, {
    fn: 'station',
    station: 'fixture.alchemy_table',
    made: [['item.oak_plank', 2], ['item.glowcap'], ['item.dewmint']],
  }),
  piece('tinker_table', 2, 1, 'floor', 85, {
    fn: 'station',
    station: 'fixture.tinker_bench',
    bench: 'tinker',
    made: [['item.oak_plank', 2], ['item.iron_ingot'], ['item.spark_dust']],
  }),

  // ---- Tables and seats (10 in all) ----
  piece('bench', 2, 1, 'floor', 16, { made: [['item.oak_log', 2], ['item.flax_fiber']] }),
  piece('chair', 1, 1, 'floor', 12, { made: [['item.oak_plank'], ['item.oak_log']] }),
  piece('armchair', 1, 1, 'floor', 48, {
    soldBy: 'mara',
    made: [['item.oak_plank'], ['item.wool_cloth', 2]],
  }),
  piece('rocking_chair', 1, 1, 'floor', 36, { made: [['item.ash_plank', 2], ['item.oak_plank']] }),
  piece('dining_table', 3, 2, 'floor', 75, { made: [['item.oak_plank', 3], ['item.oak_log']] }),
  piece('desk', 2, 1, 'floor', 55, {
    made: [['item.oak_plank', 2], ['item.copper_ingot'], ['item.flax_fiber']],
  }),
  piece('side_table', 1, 1, 'floor', 14, { made: [['item.oak_log', 2], ['item.oak_plank']] }),
  piece('tea_table', 1, 1, 'floor', 20, { made: [['item.ash_plank'], ['item.oak_plank']] }),

  // ---- Light (6 in all) ----
  piece('oil_lamp', 1, 1, 'floor', 18, { made: [['item.copper_ingot'], ['item.flax_fiber']] }),
  piece('chandelier', 2, 1, 'wall', 130, {
    bench: 'anvil',
    made: [['item.iron_ingot', 2], ['item.copper_ingot'], ['item.quartz']],
  }),
  piece('fireplace', 2, 1, 'floor', 160, {
    fn: 'warmth',
    bench: 'tinker',
    made: [['item.clay', 3], ['item.coal']],
  }),
  piece('glowcap_jar', 1, 1, 'floor', 24, { made: [['item.glowcap', 2], ['item.quartz']] }),

  // ---- Display (6): a trophy stand and a fish tank show what the player has done ----
  piece('trophy_stand', 1, 1, 'floor', 60, {
    fn: 'trophy',
    made: [['item.oak_plank', 2], ['item.iron_ingot']],
  }),
  piece('fish_tank', 2, 1, 'floor', 85, {
    fn: 'tank',
    made: [['item.quartz', 2], ['item.ash_plank']],
  }),
  piece('bookshelf', 2, 1, 'floor', 70, {
    fn: 'bookshelf',
    made: [['item.oak_plank', 3], ['item.flax_fiber']],
  }),
  piece('weapon_rack', 2, 1, 'floor', 50, {
    made: [
      ['item.oak_plank', 2],
      ['item.iron_ingot', 2],
    ],
  }),
  piece('banner', 1, 1, 'wall', 30, { made: [['item.wool_cloth'], ['item.oak_plank']] }),
  piece('pedestal', 1, 1, 'floor', 40, { made: [['item.clay', 3]] }),

  // ---- Rugs and walls (8 in all): two more rugs, two wallpapers, two wall hangings ----
  piece('rug_green', 2, 2, 'rug', 12, { made: [['item.wool_cloth', 2], ['item.moss_tuft']] }),
  piece('rug_gold', 3, 2, 'rug', 40, { made: [['item.wool_cloth', 3], ['item.sunwort']] }),
  piece('wallpaper_vine', 2, 1, 'wall', 20, {
    bench: 'loom',
    made: [['item.linen_cloth'], ['item.moss_tuft']],
  }),
  piece('wallpaper_stripe', 2, 1, 'wall', 20, {
    bench: 'loom',
    made: [['item.linen_cloth'], ['item.berry_blue']],
  }),
  piece('tapestry', 2, 1, 'wall', 55, {
    bench: 'loom',
    made: [['item.wool_cloth', 2], ['item.thread_spool']],
  }),
  piece('pennant', 1, 1, 'wall', 15, {
    bench: 'loom',
    made: [['item.linen_cloth'], ['item.thread_spool']],
  }),

  // ---- Plants (6 in all): a planted pot grows a tier 1 herb slowly ----
  piece('potted_sunwort', 1, 1, 'floor', 10, {
    fn: 'planter',
    herb: 'item.sunwort',
    soldBy: 'mara',
    made: [['item.clay'], ['item.sunwort']],
  }),
  piece('flower_box', 2, 1, 'floor', 16, {
    fn: 'planter',
    herb: 'item.dewmint',
    made: [['item.oak_plank'], ['item.sunwort'], ['item.dewmint']],
  }),
  piece('small_tree', 1, 2, 'floor', 35, { made: [['item.oak_log'], ['item.moss_tuft', 2]] }),
  piece('hanging_basket', 1, 1, 'wall', 14, {
    made: [['item.flax_fiber', 2], ['item.moss_tuft']],
  }),
  piece('cactus', 1, 1, 'floor', 12),

  // ---- Decor (8 in all) ----
  piece('music_box', 1, 1, 'floor', 70, { soldBy: 'mara' }),
  piece('painting', 2, 1, 'wall', 60, {
    made: [['item.linen_cloth'], ['item.ash_plank'], ['item.berry_red']],
  }),
  piece('globe', 1, 1, 'floor', 55, {
    made: [['item.quartz'], ['item.copper_ingot'], ['item.oak_plank']],
  }),
  piece('vase', 1, 1, 'floor', 16, { made: [['item.clay', 2]] }),
  piece('dried_flowers', 1, 1, 'floor', 8, { made: [['item.sunwort'], ['item.flax_fiber']] }),
  piece('rocking_horse', 1, 1, 'floor', 45, {
    made: [['item.oak_plank', 2], ['item.wool_tuft']],
  }),
  // ---- The fair stall (POW-M6-10): bought with fair tokens, never from a shop ----
  piece('bunting', 2, 1, 'wall', 14, { soldBy: 'fair' }),
  piece('scarecrow', 1, 2, 'floor', 28, { soldBy: 'fair' }),
  piece('harvest_wreath', 1, 1, 'wall', 18, { soldBy: 'fair' }),
  piece('lantern_string', 2, 1, 'wall', 20, { soldBy: 'fair' }),
  piece('hay_seat', 1, 1, 'floor', 16, { soldBy: 'fair' }),
  piece('pumpkin_lamp', 1, 1, 'floor', 22, { soldBy: 'fair' }),
  // ---- The storefront (POW-M6-11) ----
  piece('shop_counter', 2, 1, 'floor', 60, {
    fn: 'counter',
    made: [['item.oak_plank', 2], ['item.oak_log'], ['item.flax_fiber']],
  }),
];

export const PIECE_BY_ID: Readonly<Record<string, PieceDef>> = Object.fromEntries(
  PIECES.map((p) => [p.id, p]),
);
export const PIECE_BY_ITEM: Readonly<Record<string, PieceDef>> = Object.fromEntries(
  PIECES.map((p) => [p.item, p]),
);

/** The room's own bed and chest: placed from the start, and counted as made by the integrity rules. */
export const STARTER_PIECES: readonly string[] = ['straw_bed', 'small_chest'];

/**
 * All twelve pieces in the inn room at once: for the screenshot and a test that the layout follows
 * the rules. Each is `[piece, x, y, rot]` on the floor (laid out for the first 4 by 4 inn room, still valid on 6 by 5), wall pieces at y -1.
 */
export const FULL_INN_LAYOUT: readonly (readonly [string, number, number, number])[] = [
  ['rug_blue', 0, 0, 0],
  ['rug_red', 2, 2, 0],
  ['wardrobe', 0, 0, 0],
  ['small_chest', 2, 0, 0],
  ['straw_bed', 3, 0, 0],
  ['stool', 0, 2, 0],
  ['potted_fern', 0, 3, 0],
  ['small_table', 2, 2, 0],
  ['candle', 2, 3, 0],
  ['lantern', 3, 3, 0],
  ['mirror', 0, -1, 0],
  ['clock', 2, -1, 0],
];
