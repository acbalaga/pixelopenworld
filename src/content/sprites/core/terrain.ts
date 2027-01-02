import type { SpriteDef } from '../types';
import { dirtTile, grassTile, waterTile } from '../gen/groundKit';
import { rng, toSprite } from '../gen/img';

/*
 * The base terrain tiles: meadow grass in three variants, dirt in three, and water in two phases on the
 * global timer. No outline, light from the top left. Seeded, so the same code is the same art.
 */
const grass = (v: number, seed: number, lush: number): SpriteDef =>
  toSprite(`tile.grass_${v}`, 'core', [0, 0], { base: grassTile(rng(seed), lush) });

export const tileGrass0: SpriteDef = grass(0, 101, 0.1);
export const tileGrass1: SpriteDef = grass(1, 102, 0);
export const tileGrass2: SpriteDef = grass(2, 107, 0.7);

const dirt = (id: string, seed: number): SpriteDef =>
  toSprite(id, 'core', [0, 0], { base: dirtTile(rng(seed)) });
export const DIRT_TILES: readonly SpriteDef[] = [
  dirt('tile.dirt', 110),
  dirt('tile.dirt_1', 113),
  dirt('tile.dirt_2', 118),
];

const flow = (phase: number) => waterTile(rng(120), phase, 13, 14, 12, 15);
export const tileWater: SpriteDef = toSprite(
  'tile.water',
  'core',
  [0, 0],
  { flow_0: flow(0), flow_1: flow(1) },
  { flow: { frames: ['flow_0', 'flow_1'], fps: 2 } },
);
