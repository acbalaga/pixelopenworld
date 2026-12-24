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
 * Sunken Mire's creatures (POW-M9-02), in the `region-5` atlas with the region's tiles. Every body
 * is one of the shared shapes in the bog's peat, reed, black water and lamp tones. Light from the
 * top left, a 1 px outline added to every frame.
 */
const PEAT: Tones4 = [0, 4, 5, 6];
const REED: Tones4 = [44, 45, 46, 47];
const MOSS: Tones4 = [8, 9, 10, 11];
const BLACK: Tones4 = [0, 1, 16, 17];
const STONE: Tones4 = [16, 17, 18, 19];
const METAL: Tones4 = [28, 29, 30, 31];
const LAMP: Tones4 = [21, 22, 23, 3];
const VIOLET: Tones4 = [24, 25, 26, 27];
const PALE: Tones4 = [18, 19, 2, 3];
const DEEP: Tones4 = [0, 12, 13, 14];
const DUST: Tones4 = [4, 44, 45, 46];

const COPPER: Tones4 = [4, 32, 21, 22];

const GROUP = 'region-5' as const;

export function sunkenMireCreatureSprites(): SpriteDef[] {
  return [
    // Eel shallows and lantern reeds.
    quadMaker('creature.reedbuck', {
      size: 20,
      build: 'deer',
      body: REED,
      snout: 3,
      eye: 0,
      ears: 'long',
      horns: 'antler',
      tail: 'short',
      pale: 3,
    }),
    birdMaker('creature.stilt_crane', {
      size: 20,
      body: PALE,
      wing: [1, 17, 18, 19],
      beak: 22,
      crest: true,
    }),
    crabMaker('creature.snapback', { body: MOSS, claw: PEAT, kind: 'tortoise' }),
    birdMaker('creature.candlefly', { size: 16, body: LAMP, wing: PALE, beak: 0, kind: 'moth' }),
    leechMaker('creature.blackleech', BLACK, 'slug'),
    // Drowned wood and alder swamp.
    leechMaker('creature.bog_adder', [4, 9, 45, 46], 'eel'),
    wispMaker('creature.hexcap', VIOLET, 'spore'),
    quadMaker('creature.mire_hound', {
      size: 20,
      build: 'hound',
      body: [0, 1, 8, 9],
      snout: 1,
      eye: 23,
      ears: 'point',
      horns: 'none',
      tail: 'long',
      pale: 5,
    }),
    // Peat fields.
    quadMaker('creature.fen_ox', {
      size: 24,
      build: 'stout',
      body: PEAT,
      snout: 3,
      eye: 0,
      ears: 'round',
      horns: 'ram',
      tail: 'long',
      pale: 7,
      wool: true,
    }),
    figureMaker('creature.peatman', { figure: 'drowned', body: PEAT, accent: MOSS, size: 20 }),
    // Still marsh and the quaking bog.
    figureMaker('creature.rot_toad', { figure: 'toad', body: [8, 9, 45, 46], accent: VIOLET }),
    crabMaker('creature.reed_mantis', { body: MOSS, claw: REED, kind: 'spider' }),
    // Straight ruins: the same pale stone as the rows, walking.
    figureMaker('creature.row_sentry', { figure: 'rubblet', body: METAL, accent: STONE, size: 20 }),
    // Weir pools.
    leechMaker('creature.murk_eel', DEEP, 'eel'),
    figureMaker('creature.dry_husk', { figure: 'bones', body: DUST, accent: REED, size: 20 }),
    // Dungeon-only.
    leechMaker('creature.vat_slime', [9, 10, 11, 47], 'slug'),
    figureMaker('creature.pale_diver', { figure: 'drowned', body: PALE, accent: DEEP, size: 20 }),
    // Gulper: a bullfrog the size of a hut, lamplight in its throat.
    figureMaker('creature.gulper', { figure: 'toad', body: [0, 8, 9, 10], accent: LAMP, size: 32 }),
    // The dungeons' bosses (POW-M9-03 part A): a copper boiler on legs, a judge gone to peat, the
    // rows' own stone in a long coat of moss, and a heron as tall as the gatehouse.
    figureMaker('creature.old_proof', {
      figure: 'engine',
      body: COPPER,
      accent: [8, 9, 10, 11],
      size: 32,
    }),
    figureMaker('creature.peat_judge', { figure: 'drowned', body: PEAT, accent: PALE, size: 32 }),
    figureMaker('creature.sexton', { figure: 'rubblet', body: STONE, accent: MOSS, size: 32 }),
    birdMaker('creature.grey_heron', {
      size: 32,
      body: [17, 28, 29, 30],
      wing: [0, 16, 28, 29],
      beak: 46,
      crest: true,
    }),
  ].map((m) => regionSprite(m, GROUP));
}
