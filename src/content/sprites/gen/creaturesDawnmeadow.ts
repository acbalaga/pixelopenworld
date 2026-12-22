import type { SpriteDef } from '../types';
import type { Tones4 } from './img';
import { sprite } from './creatures';
import {
  birdMaker,
  crabMaker,
  figureMaker,
  leechMaker,
  quadMaker,
  wispMaker,
} from './creatureShapes';

/**
 * Dawnmeadow's creatures (POW-M4-05): the shared shapes of `creatureShapes.ts` in the meadow's
 * colors.
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const FIRE: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const STRAW: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [1, 2, 3, 3];
const WATER: Tones4 = [12, 13, 14, 15];

/** Every Dawnmeadow creature sprite. */
export function dawnmeadowCreatureSprites(): SpriteDef[] {
  return [
    quadMaker('creature.meadow_hare', {
      size: 16,
      build: 'low',
      body: [36, 37, 38, 39],
      snout: 40,
      eye: 3,
      ears: 'long',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    birdMaker('creature.hedge_sparrow', { size: 16, body: [36, 37, 38, 39], wing: WOOD, beak: 46 }),
    wispMaker('creature.moor_wisp'),
    quadMaker('creature.downs_ram', {
      size: 20,
      build: 'stout',
      body: [1, 2, 3, 3],
      wool: true,
      snout: 41,
      eye: 0,
      ears: 'round',
      horns: 'ram',
      tail: 'short',
      pale: 3,
    }),
    quadMaker('creature.grain_rat', {
      size: 16,
      build: 'low',
      body: [17, 18, 19, 19],
      snout: 41,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'long',
    }),
    quadMaker('creature.fox', {
      size: 16,
      build: 'hound',
      body: FIRE,
      snout: 3,
      eye: 0,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    figureMaker('creature.strawman', { figure: 'strawman', body: STRAW, accent: WOOD }),
    quadMaker('creature.burrow_mole', {
      size: 16,
      build: 'low',
      body: [17, 17, 18, 18],
      snout: 42,
      eye: 0,
      ears: 'none',
      horns: 'none',
      tail: 'short',
    }),
    birdMaker('creature.thistle_wasp', {
      size: 16,
      body: STRAW,
      wing: WATER,
      beak: 0,
      kind: 'wasp',
    }),
    figureMaker('creature.barrow_bones', { figure: 'bones', body: BONE, accent: STONE }),
    crabMaker('creature.reed_crab', { body: FIRE, claw: [21, 22, 23, 23] }),
    leechMaker('creature.marsh_leech', [40, 33, 34, 35]),
    // The Undermill's boss: a long eel in the colors of deep water.
    leechMaker('creature.millrace_eel', [12, 13, 14, 15], 'eel'),
    leechMaker('creature.root_grub', [37, 38, 39, 3], 'grub'),
    // The Deeps' boss: a clockwork digger, a rubblet built big with a furnace glow.
    figureMaker('creature.foremans_engine', {
      figure: 'engine',
      body: STONE,
      accent: FIRE,
      size: 24,
    }),
    figureMaker('creature.rubblet', { figure: 'rubblet', body: STONE, accent: STONE }),
    birdMaker('creature.crag_hawk', {
      size: 20,
      body: WOOD,
      wing: [4, 5, 5, 6],
      beak: 46,
      crest: true,
    }),
    quadMaker('creature.moorhound', {
      size: 20,
      build: 'hound',
      body: METAL,
      snout: 1,
      eye: 22,
      ears: 'point',
      horns: 'none',
      tail: 'long',
    }),
    quadMaker('creature.hollowhorn', {
      size: 40,
      build: 'deer',
      body: [32, 33, 34, 35],
      snout: 36,
      eye: 22,
      ears: 'point',
      horns: 'antler',
      tail: 'short',
      pale: 39,
    }),
  ].map(sprite);
}
