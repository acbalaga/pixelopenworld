import type { SceneArt } from './sceneArt';

/**
 * Small pictures of places, put together from the game's own tiles and props (POW-M12-07C): the
 * ground a saved character stands on at the title, the ground behind the setup preview, and the
 * card of each origin. Only sprites every start has loaded are used.
 */
export type SceneryId =
  | 'meadow'
  | 'forest'
  | 'shore'
  | 'hills'
  | 'town'
  | 'indoors'
  | 'farm'
  | 'road'
  | 'hunt'
  | 'river'
  | 'pilgrim'
  | 'fog'
  | 'lamps'
  | 'dock'
  | 'tinker'
  | 'herbs'
  | 'farshore';

export interface Scenery {
  /** Ground tiles, picked by place so a patch never looks ruled. */
  ground: readonly string[];
  /** A second ground from `from` px below the middle line down (a road, a stream, a floor). */
  low?: { from: number; tiles: readonly string[] };
  /** A sprite and where its foot stands, in px from the middle of the picture. Back to front. */
  things: readonly (readonly [sprite: string, x: number, y: number])[];
  /** Light over the whole picture: fog, or evening with lamps lit. */
  air?: 'fog' | 'evening';
}

const GRASS = ['tile.grass_0', 'tile.grass_1', 'tile.grass_2'] as const;
const COBBLE = ['tile.cobble_0', 'tile.cobble_1'] as const;
const SAND = ['tile.sand_0', 'tile.sand_1'] as const;
const PLANKS = ['tile.planks_0'] as const;
const WATER = ['tile.water'] as const;
const DIRT = ['tile.dirt'] as const;
const CAVE = ['tile.cave_floor_0', 'tile.cave_floor_1'] as const;

/** A tree's trunk and crown, standing at (x, y). */
const tree = (kind: string, x: number, y: number): Scenery['things'] => [
  [`prop.tree_${kind}_trunk`, x, y],
  [`prop.tree_${kind}_canopy`, x, y - 6],
];

export const SCENERY: Readonly<Record<SceneryId, Scenery>> = {
  meadow: {
    ground: GRASS,
    things: [
      ...tree('oak_1', -46, 2),
      ...tree('birch_0', 50, 0),
      ['prop.rock', 24, 0],
      ['prop.flower_white_0', -20, 4],
      ['prop.flower_violet_0', -7, 7],
      ['prop.flower_ochre_0', 34, 10],
      ['prop.bush_green_1', -28, 12],
    ],
  },
  forest: {
    ground: ['tile.moss_0', 'tile.grass_1', 'tile.moss_1'],
    things: [
      ...tree('pine_1', -44, 2),
      ...tree('pine_0', 48, 4),
      ['tile.fern_0', -26, 6],
      ['tile.mushroom_0', 24, 8],
      ['tile.stump', 30, 0],
    ],
  },
  shore: {
    ground: SAND,
    low: { from: 14, tiles: ['tile.wetsand_0', 'tile.wetsand_1'] },
    things: [
      ['tile.dune_grass_0', -44, -4],
      ['tile.dune_grass_1', 46, 0],
      ['tile.driftwood', -26, 8],
      ['tile.shell', 26, 10],
      ['tile.lobster_pot', 34, -2],
    ],
  },
  hills: {
    ground: CAVE,
    things: [
      ...tree('dead_1', -46, 2),
      ['tile.heather_0', -24, 6],
      ['tile.heather_1', 40, 8],
      ['prop.rock', 26, 2],
      ['prop.rock', 52, 0],
    ],
  },
  town: {
    ground: COBBLE,
    things: [
      ['prop.lamp_post', -26, 0],
      ['prop.lamp_post', 26, 0],
      ['prop.barrel', -44, 4],
      ['tile.crate', 46, 4],
      ['prop.flower_rose_0', 40, 12],
    ],
  },
  indoors: {
    ground: PLANKS,
    things: [
      ['prop.barrel', -30, 2],
      ['prop.chest', 30, 2],
      ['prop.barrel', -44, 6],
    ],
  },
  farm: {
    ground: GRASS,
    low: { from: 6, tiles: DIRT },
    things: [
      ['prop.scarecrow', -18, 2],
      ['prop.fair_hay', 18, 2],
      ['tile.crop_barley_1', 40, 6],
      ['tile.crop_barley_1', 54, 6],
      ...tree('oak_0', -46, 0),
    ],
  },
  road: {
    ground: GRASS,
    low: { from: -2, tiles: DIRT },
    things: [
      ['prop.sign', -18, 0],
      ['prop.bedroll', 16, 6],
      ...tree('autumn_0', 46, -2),
      ['prop.rock', -44, 0],
    ],
  },
  hunt: {
    ground: ['tile.grass_2', 'tile.grass_1'],
    things: [
      ...tree('pine_2', -20, 0),
      ['prop.target', 16, 4],
      ...tree('pine_0', 48, 0),
      ['prop.bush_autumn_0', -46, 6],
    ],
  },
  river: {
    ground: GRASS,
    low: { from: 4, tiles: WATER },
    things: [
      ['tile.reeds_0', -18, 4],
      ['tile.reeds_1', -34, 4],
      ['prop.rock', 18, 2],
      ['prop.flower_violet_0', 34, 0],
      ...tree('birch_1', 50, 0),
    ],
  },
  pilgrim: {
    ground: COBBLE,
    things: [
      ['prop.waystone', 16, 4],
      ['prop.flower_white_1', -14, 2],
      ['prop.flower_violet_1', -26, 6],
      ['tile.white_stone', -40, 4],
      ['tile.white_stone', 42, 2],
    ],
  },
  fog: {
    ground: ['tile.moss_1', 'tile.moss_0'],
    things: [
      ...tree('dead_0', -18, 2),
      ['prop.tablet', 16, 4],
      ...tree('dead_2', 48, 0),
      ['tile.mushroom_0', -42, 6],
    ],
    air: 'fog',
  },
  lamps: {
    ground: COBBLE,
    things: [
      ['prop.lamp_post', -16, 4],
      ['prop.lamp_post', 16, 4],
      ['prop.barrel', 38, 4],
      ['tile.crate', -40, 4],
    ],
    air: 'evening',
  },
  dock: {
    ground: PLANKS,
    low: { from: 8, tiles: WATER },
    things: [
      ['tile.crate', -16, 2],
      ['prop.barrel', 14, 2],
      ['tile.bollard', 30, 4],
      ['tile.net_rack', -40, 2],
      ['prop.barrel', 46, 2],
    ],
  },
  tinker: {
    ground: PLANKS,
    things: [
      ['prop.tinker_bench', -14, 2],
      ['prop.anvil', 16, 4],
      ['prop.chest', 40, 2],
      ['prop.barrel', -40, 4],
    ],
  },
  herbs: {
    ground: GRASS,
    things: [
      ['prop.alchemy_table', -14, 2],
      ['prop.bush_berry_0', 18, 2],
      ['prop.flower_rose_1', 4, 8],
      ['prop.flower_violet_0', 34, 8],
      ['prop.flower_ochre_1', -34, 8],
      ...tree('blossom_0', -50, 0),
      ...tree('blossom_1', 50, 0),
    ],
  },
  farshore: {
    ground: SAND,
    low: { from: 6, tiles: WATER },
    things: [
      ['tile.driftwood', -16, 2],
      ['tile.shell', 6, 2],
      ['tile.dune_grass_0', 20, 0],
      ['tile.lobster_pot', 40, 2],
      ['tile.dune_grass_1', -42, -2],
    ],
  },
};

/** The picture behind each origin. */
export const ORIGIN_SCENERY: Readonly<Record<string, SceneryId>> = {
  'origin.unremembered': 'meadow',
  'origin.farmhand': 'farm',
  'origin.road_weary': 'road',
  'origin.hunters_ward': 'hunt',
  'origin.river_found': 'river',
  'origin.pilgrims_child': 'pilgrim',
  'origin.fog_born': 'fog',
  'origin.lamp_minder': 'lamps',
  'origin.dockhands_kin': 'dock',
  'origin.tinkers_foundling': 'tinker',
  'origin.herb_wifes_charge': 'herbs',
  'origin.far_shore': 'farshore',
};

const TILE = 16;

/**
 * Lays a scene into a canvas. Its middle is the canvas's middle, and `line` is the height things
 * stand at: everything in the scene is placed from there, so one scene fills a card or a stage.
 */
export function paintScenery(
  ctx: CanvasRenderingContext2D,
  art: SceneArt,
  s: Scenery,
  w: number,
  h: number,
  line: number,
): void {
  const mid = Math.round(w / 2);
  ctx.imageSmoothingEnabled = false;
  const lay = (tiles: readonly string[], top: number): void => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, w, h - top);
    ctx.clip();
    for (let ty = Math.floor((top - line) / TILE); line + ty * TILE < h; ty++)
      for (let tx = Math.floor(-mid / TILE); mid + tx * TILE < w; tx++) {
        const pick = Math.abs(Math.imul(tx * 7 + 3, 31) ^ Math.imul(ty * 5 + 1, 17));
        art.draw(ctx, tiles[pick % tiles.length] as string, mid + tx * TILE, line + ty * TILE);
      }
    ctx.restore();
  };
  lay(s.ground, 0);
  if (s.low) lay(s.low.tiles, line + s.low.from);
  for (const [sprite, x, y] of [...s.things].sort((a, b) => a[2] - b[2]))
    art.draw(ctx, sprite, mid + x, line + y);
  if (s.air === 'fog') {
    ctx.fillStyle = 'rgba(214, 226, 226, 0.34)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(241, 235, 223, 0.22)';
    for (let i = 0; i < 4; i++)
      ctx.fillRect(((i * 37) % w) - 12, Math.round((h * (i + 0.6)) / 4), Math.round(w * 0.6), 3);
  }
  if (s.air === 'evening') {
    ctx.fillStyle = 'rgba(31, 31, 90, 0.46)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 214, 120, 0.3)';
    for (const [sprite, x, y] of s.things)
      if (sprite === 'prop.lamp_post')
        for (const r of [15, 9])
          for (let yy = -r; yy <= r; yy++) {
            const half = Math.floor(Math.sqrt(r * r - yy * yy));
            ctx.fillRect(mid + x - half, line + y - 10 + yy, half * 2 + 1, 1);
          }
  }
}
