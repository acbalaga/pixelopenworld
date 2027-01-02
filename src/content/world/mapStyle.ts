/**
 * How the map is drawn (POW-M4-06). The map is made from chunk data, one pixel for each 2 x 2
 * tiles, in the master palette only. Each cell gets one kind. When a cell holds more than one,
 * the highest priority shows, so a roof hides the grass under it and a pond reads as a pond.
 */
import { PALETTE } from '../sprites/palette';
import { FLOOR_TERRAIN_BASE } from './dungeons/themes';
import { Terrain, TILESET } from './tileset';

/** Kinds of map cell. 0 means the chunk has not been seen yet. */
export const Cell = {
  Unknown: 0,
  Grass: 1,
  Dirt: 2,
  Water: 3,
  Cobble: 4,
  Planks: 5,
  Cave: 6,
  Tree: 7,
  Rock: 8,
  Roof: 9,
  Wall: 10,
  Crop: 11,
  /** Frostspine (POW-M9-04): snow, ice, and the packed snow of a sled run. */
  Snow: 12,
  Ice: 13,
  /** The Glass Desert (POW-M9-06): sand, glass, the salt pan and red rock floor. */
  Sand: 14,
  Glass: 15,
  Salt: 16,
  RedRock: 17,
  /** The Crown (POW-M9-08): open air, pale paving, and the crownwood's gold floor. */
  Sky: 18,
  Pave: 19,
  Gold: 20,
} as const;

/** Higher wins when a cell holds several kinds. */
export const CELL_PRIORITY: Readonly<Record<number, number>> = {
  [Cell.Unknown]: 0,
  [Cell.Grass]: 1,
  [Cell.Snow]: 1,
  [Cell.Ice]: 2,
  [Cell.Sand]: 1,
  [Cell.Glass]: 2,
  [Cell.Salt]: 1,
  [Cell.RedRock]: 1,
  [Cell.Sky]: 1,
  [Cell.Pave]: 1,
  [Cell.Gold]: 1,
  [Cell.Cave]: 2,
  [Cell.Dirt]: 3,
  [Cell.Crop]: 4,
  [Cell.Cobble]: 5,
  [Cell.Planks]: 5,
  [Cell.Water]: 6,
  [Cell.Tree]: 7,
  [Cell.Rock]: 8,
  [Cell.Wall]: 9,
  [Cell.Roof]: 10,
};

/** Palette index of each kind: the body color, and the darker ink used for edges. */
export const CELL_COLOR: Readonly<Record<number, { fill: number; ink: number; alt?: number }>> = {
  [Cell.Grass]: { fill: 10, ink: 9, alt: 11 },
  [Cell.Dirt]: { fill: 6, ink: 5 },
  [Cell.Snow]: { fill: 31, ink: 30, alt: 3 },
  [Cell.Ice]: { fill: 15, ink: 14, alt: 31 },
  [Cell.Sand]: { fill: 7, ink: 6, alt: 8 },
  [Cell.Glass]: { fill: 14, ink: 13, alt: 15 },
  [Cell.Salt]: { fill: 3, ink: 31, alt: 2 },
  [Cell.RedRock]: { fill: 5, ink: 4, alt: 6 },
  [Cell.Sky]: { fill: 15, ink: 14, alt: 31 },
  [Cell.Pave]: { fill: 2, ink: 1, alt: 3 },
  [Cell.Gold]: { fill: 46, ink: 45, alt: 47 },
  [Cell.Water]: { fill: 13, ink: 12, alt: 14 },
  [Cell.Cobble]: { fill: 18, ink: 17 },
  [Cell.Planks]: { fill: 6, ink: 4 },
  [Cell.Cave]: { fill: 17, ink: 16 },
  [Cell.Tree]: { fill: 9, ink: 8, alt: 10 },
  [Cell.Rock]: { fill: 18, ink: 16 },
  [Cell.Roof]: { fill: 5, ink: 4 },
  [Cell.Wall]: { fill: 2, ink: 1 },
  [Cell.Crop]: { fill: 11, ink: 10 },
};

/** The map of the Unwritten, where nothing draws itself (POW-M11-06). */
export const MAP_DARK = 0;
/** Parchment behind the map and under fog (palette index), and the mark for ground seen but not yet drawn. */
export const MAP_PAPER = 7;
export const MAP_UNDRAWN = 2;
/** Palette indices of the map's marks. */
export const MAP_MARK = {
  player: 3,
  landmark: 47,
  waystone: 14,
  note: 21,
  /** What the player built, and a claim. */
  own: 42,
  rumor: 38,
  /** A place a request names (POW-M6-28), and the outline of a place the player tapped. */
  request: 44,
  ink: 0,
  /** Behind a name or a tag's picture, so it reads on any ground. */
  name: 61,
} as const;

/** The ground under what the player built: tilled earth, a pen's grass and a roof. */
export const MAP_OWN = { plot: 5, pen: 11, house: 21 } as const;

/** What an object or overhead tile does to a map cell, by tile definition id. */
function kindOfTile(def: string): number {
  if (
    /^tile\.(tree_|bush_|alder_|cloudpine_|ironpalm_|cactus_|crownwood_|hedge_|stone_trunk_)/.test(
      def,
    )
  )
    return Cell.Tree;
  if (/^tile\.roof_/.test(def)) return Cell.Roof;
  if (
    /^tile\.(wall_|fence_|root_[hvk]|bole_|lighthouse_|sealed_|gate_pier|iron_door|brick_|forge_chimney_|weir_|bell_shaft|bell_foot|row_|abbey_|pilgrim_gate|frozen_beacon|old_wall|old_column|cliff_door|cliff_window|gd_solid|mirror_gate|read_gate|crown_column|gilt_pillar|cr_solid|balustrade_|crown_arch|way_|arch_broken)/.test(
      def,
    )
  )
    return Cell.Wall;
  if (
    /^tile\.(rock|cave_wall|mine_|white_stone|sea_stack|salt_heap|quarry_|spoil_|cairn|ice_wall|peat_face|reedwall|snow_cliff|snow_rock|ice_spire|red_cliff|red_rock|glass_spire|sand_bank|salt_stack|crown_cliff|crown_rock|storm_spire|black_|grey_cliff|red_pillar|stone_log|den_fallen)/.test(
      def,
    )
  )
    return Cell.Rock;
  if (/^tile\.(crop_|hay_|reeds_|cattail_|long_grass_)/.test(def)) return Cell.Crop;
  return Cell.Unknown;
}

/** Cell kind by tileset id (index 0 is the empty tile). */
export const TILE_CELL: Uint8Array = Uint8Array.from([
  Cell.Unknown,
  ...TILESET.map((d) => kindOfTile(d)),
]);

/** Cell kind of a ground terrain id. */
export function terrainCell(id: number): number {
  if (id >= FLOOR_TERRAIN_BASE) return Cell.Cave;
  switch (id) {
    case Terrain.Dirt:
    case Terrain.Sand:
    case Terrain.WetSand:
    case Terrain.Salt:
    case Terrain.Scree:
    case Terrain.Slate:
    case Terrain.Peat:
      return Cell.Dirt;
    case Terrain.Water:
    case Terrain.Sea:
    case Terrain.Shallows:
    case Terrain.Spring:
    case Terrain.BlackWater:
    case Terrain.Wade:
    case Terrain.Murk:
      return Cell.Water;
    case Terrain.Cobble:
    case Terrain.Court:
    case Terrain.Holds:
      return Cell.Cobble;
    case Terrain.OldPaving:
    case Terrain.Mats:
      return Cell.Cobble;
    case Terrain.Drove:
    case Terrain.OrangeMud:
      return Cell.Dirt;
    case Terrain.Dune:
      return Cell.Sand;
    case Terrain.Glass:
      return Cell.Glass;
    case Terrain.SaltPan:
      return Cell.Salt;
    case Terrain.RedFloor:
      return Cell.RedRock;
    case Terrain.Sky:
      return Cell.Sky;
    case Terrain.WhitePave:
    case Terrain.GiltFloor:
      return Cell.Pave;
    case Terrain.KingRoad:
    case Terrain.UnderCobble:
      return Cell.Cobble;
    case Terrain.StormRock:
      return Cell.Rock;
    case Terrain.GoldLitter:
      return Cell.Gold;
    case Terrain.Snow:
    case Terrain.DeepSnow:
    case Terrain.Needles:
      return Cell.Snow;
    case Terrain.Ice:
    case Terrain.IceHolds:
    case Terrain.SlickIce:
    case Terrain.SledRun:
      return Cell.Ice;
    case Terrain.Planks:
    case Terrain.Deck:
      return Cell.Planks;
    case Terrain.Cave:
      return Cell.Cave;
    default:
      return Cell.Grass;
  }
}

/** The palette as [r, g, b] bytes. */
export const PALETTE_RGB: readonly (readonly [number, number, number])[] = PALETTE.map((hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]);
