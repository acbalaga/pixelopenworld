import type { SpriteDef } from '../types';
import type { Tones4 } from './img';
import { regionSprite } from './creatures';
import {
  birdMaker,
  crabMaker,
  figureMaker,
  leechMaker,
  quadMaker,
  wispMaker,
} from './creatureShapes';

/**
 * Ironvale's creatures (POW-M8-08 part A), in the `region-4` atlas with the region's tiles, so the
 * core atlas keeps its room. Every body is one of the shared shapes in the hills' slate, ash, rust
 * and ember tones. Light from the top left, a 1 px outline added to every frame.
 */
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const WOOD: Tones4 = [4, 5, 6, 7];
const KELP: Tones4 = [8, 9, 10, 11];
const SAND: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [2, 3, 3, 3];
const SOOT: Tones4 = [16, 16, 17, 18];
const ICE: Tones4 = [13, 14, 15, 3];
const SULFUR: Tones4 = [44, 45, 46, 3];

const GROUP = 'region-4' as const;

export function ironvaleCreatureSprites(): SpriteDef[] {
  return [
    // Lower hills.
    quadMaker('creature.hill_pony', {
      size: 20,
      build: 'deer',
      body: WOOD,
      snout: 3,
      eye: 0,
      ears: 'point',
      horns: 'none',
      tail: 'long',
      pale: 3,
    }),
    quadMaker('creature.fell_ibex', {
      size: 20,
      build: 'stout',
      body: SAND,
      snout: 3,
      eye: 0,
      ears: 'point',
      horns: 'ram',
      tail: 'short',
      pale: 3,
    }),
    crabMaker('creature.rock_beetle', { body: STONE, claw: METAL, kind: 'beetle' }),
    quadMaker('creature.fell_wolf', {
      size: 20,
      build: 'hound',
      body: STONE,
      snout: 1,
      eye: 22,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    leechMaker('creature.glowworm_grub', [44, 45, 46, 3], 'grub'),
    // Rail yards and the depot's sheds.
    quadMaker('creature.ore_hound', {
      size: 20,
      build: 'hound',
      body: FLAME,
      snout: 1,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    quadMaker('creature.tunnel_rat', {
      size: 16,
      build: 'low',
      body: SOOT,
      snout: 3,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
    }),
    birdMaker('creature.soot_bat', {
      size: 16,
      body: SOOT,
      wing: [16, 16, 17, 18],
      beak: 0,
      kind: 'bat',
    }),
    // Mine heads and quarries.
    leechMaker('creature.scree_snake', SAND, 'eel'),
    figureMaker('creature.gravel_golem', {
      figure: 'rubblet',
      body: SAND,
      accent: STONE,
      size: 20,
    }),
    birdMaker('creature.ashhawk', {
      size: 20,
      body: SOOT,
      wing: [16, 17, 18, 19],
      beak: 22,
      crest: true,
    }),
    // Hot springs.
    figureMaker('creature.furnace_toad', { figure: 'toad', body: FLAME, accent: SULFUR }),
    wispMaker('creature.ember_sprite', FLAME, 'flame'),
    leechMaker('creature.sulfur_slime', SULFUR, 'slug'),
    // The Fells, the old works and the high pass.
    quadMaker('creature.crag_bear', {
      size: 24,
      build: 'bear',
      body: STONE,
      snout: 3,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    figureMaker('creature.stone_sentinel', {
      figure: 'rubblet',
      body: STONE,
      accent: KELP,
      size: 20,
    }),
    // The Rimeback: a frost-backed ram of the high passes, pale blue and stone.
    quadMaker('creature.rimeback', {
      size: 24,
      build: 'stout',
      body: ICE,
      snout: 3,
      eye: 22,
      ears: 'point',
      horns: 'ram',
      tail: 'short',
      pale: 3,
      wool: true,
    }),
    // Dungeon-only.
    crabMaker('creature.tunnel_crawler', { body: METAL, claw: STONE, kind: 'spider' }),
    birdMaker('creature.deep_shrieker', {
      size: 16,
      body: VIOLET,
      wing: [24, 24, 25, 26],
      beak: 0,
      kind: 'bat',
    }),
    // Cinderwing: a quarry drake, ash grey with ember-bright wings, drawn at boss size.
    birdMaker('creature.cinderwing', {
      size: 32,
      body: SOOT,
      wing: FLAME,
      beak: BONE[0],
      crest: true,
    }),
    // Dungeon bosses (POW-M8-08 part B1). The Firedamp is a sick green body of gas, its drifts
    // the same smaller; Clatterjaw a rock beetle the size of a cart, iron-dark, with soot claws.
    wispMaker('creature.firedamp', [8, 9, 10, 3], 'flame'),
    wispMaker('creature.firedamp_drift', [8, 9, 10, 11], 'flame'),
    crabMaker('creature.clatterjaw', { body: SOOT, claw: METAL, kind: 'beetle', size: 32 }),
    // The Slag Golem (part B2a): a hulk of black slag with the run still glowing in its seams.
    figureMaker('creature.slag_golem', { figure: 'rubblet', body: SOOT, accent: FLAME, size: 32 }),
    figureMaker('creature.gatekeeper', { figure: 'engine', body: METAL, accent: SAND, size: 32 }),
  ].map((m) => regionSprite(m, GROUP));
}
