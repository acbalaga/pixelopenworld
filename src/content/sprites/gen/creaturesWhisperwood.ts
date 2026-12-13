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
} from './creaturesDawnmeadow';

/**
 * Whisperwood's creatures (POW-M8-03), drawn with Dawnmeadow's parametric shapes in the wood's
 * colors: moss greens, bark browns, fog greys and the violet of the deep wood. They sit in the
 * `region-2` atlas, so the core atlas keeps its room. The same rules hold: light from the top
 * left, a 1 px outline added to every frame, no more than three tones a material.
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const FOLIAGE: Tones4 = [8, 9, 10, 11];
const MOSS: Tones4 = [8, 9, 9, 10];
const STONE: Tones4 = [16, 17, 18, 19];
const FOG: Tones4 = [17, 18, 19, 3];
const VIOLET: Tones4 = [24, 25, 26, 27];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BARK: Tones4 = [32, 33, 34, 35];
const WATER: Tones4 = [12, 13, 14, 15];
const PALE: Tones4 = [2, 3, 3, 3];

const GROUP = 'region-2' as const;

export function whisperwoodCreatureSprites(): SpriteDef[] {
  return [
    quadMaker('creature.moss_deer', {
      size: 20,
      body: [33, 34, 35, 35],
      snout: 2,
      eye: 0,
      ears: 'point',
      horns: 'antler',
      tail: 'short',
      pale: 11,
      lean: true,
    }),
    quadMaker('creature.nutcache_squirrel', {
      size: 16,
      body: [4, 5, 6, 6],
      snout: 7,
      eye: 0,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 7,
    }),
    wispMaker('creature.willow_wisp', FOLIAGE),
    birdMaker('creature.lantern_moth', { size: 16, body: OCHRE, wing: [45, 46, 47, 47], beak: 0 }),
    crabMaker('creature.barkback_beetle', { body: BARK, claw: MOSS }),
    birdMaker('creature.hollow_owl', { size: 20, body: WOOD, wing: BARK, beak: 46, crest: true }),
    quadMaker('creature.root_weasel', {
      size: 16,
      body: [4, 5, 5, 6],
      snout: 3,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
      lean: true,
    }),
    figureMaker('creature.mire_toad', { figure: 'rubblet', body: MOSS, accent: OCHRE }),
    crabMaker('creature.pale_crayfish', { body: PALE, claw: [2, 3, 3, 3] }),
    figureMaker('creature.stumpwalker', { figure: 'strawman', body: WOOD, accent: MOSS, size: 20 }),
    wispMaker('creature.sporeling', VIOLET),
    quadMaker('creature.fog_wolf', {
      size: 20,
      body: FOG,
      snout: 1,
      eye: 15,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
      lean: true,
    }),
    quadMaker('creature.briar_lynx', {
      size: 20,
      body: OCHRE,
      snout: 3,
      eye: 9,
      ears: 'point',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    crabMaker('creature.gloom_spider', { body: VIOLET, claw: STONE }),
    birdMaker('creature.sinkfly', { size: 16, body: MOSS, wing: WATER, beak: 0, wasp: true }),
    // The Mireling: a tier 3 creature out of the Sinks, a long thing of black water and weed.
    leechMaker('creature.mireling', [8, 12, 13, 9]),
    birdMaker('creature.driftgull', { size: 16, body: PALE, wing: STONE, beak: 46 }),
    figureMaker('creature.rootling', { figure: 'bones', body: WOOD, accent: FOLIAGE }),
    birdMaker('creature.hush_bat', { size: 16, body: VIOLET, wing: [24, 24, 25, 25], beak: 0 }),
    // Greymaw: an old fog bear, as big as Hollowhorn, grey with a pale muzzle and violet eyes.
    quadMaker('creature.greymaw', {
      size: 40,
      body: FOG,
      snout: 2,
      eye: 26,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 19,
    }),
  ].map((m) => regionSprite(m, GROUP));
}
