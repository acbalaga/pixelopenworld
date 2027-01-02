import { Terrain } from './tileset';

/**
 * How one kind of ground meets another (POW-M12-31). Tiles are squares, and the land was drawn as
 * squares: every road, shore and meadow ended in a stair of boxes. `render/groundEdge.ts` rounds those
 * corners and lets the edge wander a little, by the rules here. Only the picture changes: what stops a
 * walker is the tile, as before, and the picture stays within a few px of it.
 */
export interface GroundLook {
  /** Which of two grounds lies on top, and so carries the edge line and throws the shade. */
  rank: number;
  /** Palette index of the line along its edge. */
  edge: number;
  /** How far the edge wanders, px at its most. 0 for laid stone against laid stone. */
  rough: number;
  /** How far it creeps over what it lies on, in px. */
  creep: number;
  /** How strongly the wide patches of light and shade show on it. Pale ground takes less. */
  tone: number;
  /** Water has no edge line of its own where it meets other water. */
  water?: true;
}

const look = (rank: number, edge: number, rough = 2.4, creep = 0, tone = 1): GroundLook => ({
  rank,
  edge,
  rough,
  creep,
  tone,
});
/** Snow, salt and pale stone: a shade that reads on grass is a stain here. */
const PALE = 0.4;
const STONE = 0.65;
const water = (rank: number, edge: number): GroundLook => ({
  rank,
  edge,
  rough: 1.6,
  creep: 0,
  tone: 0,
  water: true,
});

/**
 * Ground with soft edges. What is not here keeps the square it was laid in: boards, mats, cave and
 * dungeon floors, and ground whose tiles are part of a puzzle or a climb (slick ice, holds, sled runs),
 * where the square is what the player has to read.
 */
export const GROUND_LOOK: ReadonlyMap<number, GroundLook> = new Map([
  [Terrain.Sea, water(0, 3)],
  [Terrain.Water, water(0, 12)],
  [Terrain.Spring, water(0, 30)],
  [Terrain.BlackWater, water(0, 18)],
  [Terrain.Shallows, water(1, 3)],
  [Terrain.Wade, water(1, 18)],
  [Terrain.Murk, water(2, 10)],
  [Terrain.WetSand, look(3, 45)],
  [Terrain.Salt, look(4, 18, 2.4, 0, PALE)],
  [Terrain.Dirt, look(5, 4, 2.2)],
  [Terrain.Peat, look(5, 32, 2.4)],
  [Terrain.OrangeMud, look(5, 33)],
  [Terrain.RedFloor, look(5, 4)],
  [Terrain.Drove, look(6, 5)],
  [Terrain.Sand, look(6, 45, 2.4, 0, PALE)],
  [Terrain.Dune, look(7, 6, 3, 0, 0.5)],
  [Terrain.SaltPan, look(7, 19, 2.4, 0, PALE)],
  [Terrain.Glass, look(6, 14, 1.2, 0, PALE)],
  [Terrain.Ice, look(6, 14, 1.6, 0, PALE)],
  // Laid stone stands over the ground it was laid in, and keeps a truer line.
  [Terrain.Cobble, look(8, 17, 1, 0, STONE)],
  [Terrain.Slate, look(8, 16, 1, 0, STONE)],
  [Terrain.Scree, look(7, 17, 2.8, 0, STONE)],
  [Terrain.Court, look(8, 17, 0.8, 0, STONE)],
  [Terrain.OldPaving, look(8, 18, 1, 0, STONE)],
  [Terrain.WhitePave, look(8, 18, 0.8, 0, PALE)],
  [Terrain.KingRoad, look(9, 5, 0.6, 0, PALE)],
  [Terrain.StormRock, look(7, 16, 2.6)],
  // What grows or falls comes last, over everything.
  [Terrain.LowBog, look(10, 8, 2.8, 0.6)],
  [Terrain.Needles, look(10, 33, 3, 0.6)],
  [Terrain.GoldLitter, look(11, 44, 3, 0.6)],
  [Terrain.Sedge, look(12, 8, 2.8, 0.8)],
  [Terrain.Grass, look(13, 8, 2.8, 0.8)],
  [Terrain.Snow, look(14, 30, 2.8, 1, PALE)],
  [Terrain.DeepSnow, look(15, 30, 2.8, 1, PALE)],
]);

/** The light and shade that lies over open ground in wide patches, so it does not read as a grid. */
export const GROUND_TONE = {
  /** Width of a patch, px, more or less. A whole number of tiles. */
  cell: 64,
  /** Share of the noise a patch takes at either end: higher is rarer. */
  light: 0.64,
  shade: 0.36,
  lightColor: 23,
  lightAlpha: 0.08,
  shadeAlpha: 0.13,
} as const;

/** How dark the ground is along a bank, and how far it runs in from the water (share of a tile). */
export const BANK = { alpha: 0.3, reach: 0.17 } as const;

/** How dark the thin shade under a raised edge is. */
export const EDGE_SHADE = 0.34;
