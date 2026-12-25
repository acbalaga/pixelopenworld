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
 * The Glass Desert's creatures (POW-M9-06), in the `region-7` atlas with the region's tiles. Every
 * body is one of the shared shapes in rust, bone, glass and ink, dark enough at the edges to read on
 * pale sand. Light from the top left, a 1 px outline added to every frame.
 */
const RUST: Tones4 = [32, 33, 5, 6];
const DUN: Tones4 = [33, 34, 35, 7];
const SMOKE: Tones4 = [0, 1, 17, 18];
const GOLD: Tones4 = [44, 45, 46, 47];
const GLASS: Tones4 = [29, 30, 31, 3];
const PRISM: Tones4 = [25, 26, 27, 3];
const SALT: Tones4 = [18, 19, 31, 3];
const BONE: Tones4 = [1, 2, 19, 3];
const EMBER: Tones4 = [20, 21, 22, 23];
const INK: Tones4 = [0, 12, 24, 25];
const JADE: Tones4 = [8, 9, 10, 11];

const GROUP = 'region-7' as const;

export function glassDesertCreatureSprites(): SpriteDef[] {
  return [
    // The dunes.
    quadMaker('creature.sand_skink', {
      size: 16,
      build: 'low',
      body: [33, 45, 46, 47],
      snout: 0,
      eye: 0,
      ears: 'none',
      horns: 'none',
      tail: 'long',
      pale: 3,
    }),
    quadMaker('creature.dune_hopper', {
      size: 16,
      build: 'hound',
      body: DUN,
      snout: 0,
      eye: 0,
      ears: 'long',
      horns: 'none',
      tail: 'long',
      pale: 3,
    }),
    crabMaker('creature.antlion', { body: RUST, claw: SMOKE, kind: 'beetle', size: 20 }),
    quadMaker('creature.moon_jackal', {
      size: 20,
      build: 'hound',
      body: [1, 33, 34, 35],
      snout: 0,
      eye: 23,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 7,
    }),
    quadMaker('creature.fennec', {
      size: 16,
      build: 'low',
      body: [34, 35, 7, 39],
      snout: 0,
      eye: 0,
      ears: 'long',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    // The oasis.
    quadMaker('creature.saltback_camel', {
      size: 32,
      build: 'deer',
      body: DUN,
      snout: 33,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 31,
      hump: true,
    }),
    // The salt pan.
    figureMaker('creature.salt_golem', { figure: 'rubblet', body: SALT, accent: GLASS, size: 24 }),
    birdMaker('creature.cinder_vulture', { size: 20, body: SMOKE, wing: EMBER, beak: 47 }),
    // The red canyons.
    leechMaker('creature.horned_viper', [33, 5, 45, 47], 'eel', 20),
    quadMaker('creature.sunray_lizard', {
      size: 20,
      build: 'low',
      body: GOLD,
      snout: 21,
      eye: 20,
      ears: 'none',
      horns: 'ram',
      tail: 'long',
      pale: 21,
    }),
    // The glass flats.
    crabMaker('creature.glass_scorpion', { body: GLASS, claw: PRISM, kind: 'crayfish', size: 20 }),
    birdMaker('creature.mirrorfly', { size: 16, body: PRISM, wing: GLASS, beak: 0, kind: 'wasp' }),
    // The buried city.
    figureMaker('creature.dust_clerk', { figure: 'bones', body: BONE, accent: RUST, size: 20 }),
    crabMaker('creature.jar_lurker', { body: RUST, claw: INK, kind: 'bell', size: 20 }),
    // The visitor from the Crown.
    figureMaker('creature.stone_herald', { figure: 'engine', body: BONE, accent: GOLD, size: 28 }),
    // Dungeon-only.
    figureMaker('creature.glass_sentry', {
      figure: 'rubblet',
      body: PRISM,
      accent: GOLD,
      size: 20,
    }),
    wispMaker('creature.ink_blot', INK, 'jelly'),
    // Manyfold: a mantis as tall as a wagon, green as a bottle.
    crabMaker('creature.manyfold', { body: JADE, claw: PRISM, kind: 'spider', size: 32 }),
    // Its four others, which the bake gives no shadow.
    crabMaker('fx.manyfold', { body: JADE, claw: PRISM, kind: 'spider', size: 32 }),
    // The dungeons' bosses (POW-M9-07 part A): a lamp that learned to look back, a clerk with a great deal
    // of ink in it, an antlion the size of a hall, and what lies on the horizon at midday.
    figureMaker('creature.burning_lens', {
      figure: 'engine',
      body: GOLD,
      accent: PRISM,
      size: 32,
    }),
    figureMaker('creature.recorder', { figure: 'bones', body: INK, accent: BONE, size: 32 }),
    crabMaker('creature.grinder', { body: [32, 33, 34, 35], claw: SALT, kind: 'beetle', size: 32 }),
    ...(['creature.noon_lion', 'fx.noon_lion'] as const).map((id) =>
      quadMaker(id, {
        size: 32,
        build: 'bear',
        body: GOLD,
        snout: 33,
        eye: 3,
        ears: 'round',
        horns: 'none',
        tail: 'long',
        pale: 3,
        wool: true,
      }),
    ),
  ].map((m) => regionSprite(m, GROUP));
}
