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
 * Frostspine's creatures (POW-M9-04), in the `region-6` atlas with the region's tiles. Every body is
 * one of the shared shapes in snow, ice, slate and dusk tones, dark enough at the edges to read on
 * white ground. Light from the top left, a 1 px outline added to every frame.
 */
const SNOW: Tones4 = [29, 30, 31, 3];
const ICE: Tones4 = [12, 14, 15, 31];
const SLATE: Tones4 = [16, 17, 18, 19];
const STEEL: Tones4 = [28, 29, 30, 31];
const BROWN: Tones4 = [32, 33, 34, 35];
const DUN: Tones4 = [4, 5, 6, 7];
const DUSK: Tones4 = [24, 25, 26, 27];
const NIGHT: Tones4 = [0, 12, 13, 14];
const WAX: Tones4 = [18, 19, 31, 3];

const GROUP = 'region-6' as const;

export function frostspineCreatureSprites(): SpriteDef[] {
  return [
    // High pasture.
    quadMaker('creature.woolback', {
      size: 24,
      build: 'stout',
      body: [18, 19, 31, 3],
      snout: 33,
      eye: 0,
      ears: 'round',
      horns: 'ram',
      tail: 'short',
      pale: 34,
      wool: true,
    }),
    quadMaker('creature.snow_hare', {
      size: 16,
      build: 'low',
      body: SNOW,
      snout: 38,
      eye: 0,
      ears: 'long',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    birdMaker('creature.snow_grouse', { size: 16, body: SNOW, wing: SLATE, beak: 0 }),
    quadMaker('creature.rime_wolf', {
      size: 20,
      build: 'hound',
      body: STEEL,
      snout: 1,
      eye: 23,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    quadMaker('creature.frost_fox', {
      size: 16,
      build: 'low',
      body: [17, 30, 15, 31],
      snout: 0,
      eye: 0,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    // Cloud pines.
    quadMaker('creature.pine_marten', {
      size: 16,
      build: 'low',
      body: BROWN,
      snout: 0,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'bush',
      pale: 47,
    }),
    quadMaker('creature.snow_ape', {
      size: 20,
      build: 'bear',
      body: SNOW,
      snout: 37,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'none',
      pale: 38,
      wool: true,
    }),
    birdMaker('creature.ice_moth', { size: 16, body: SNOW, wing: ICE, beak: 0, kind: 'moth' }),
    // Glacier.
    crabMaker('creature.glacier_crab', { body: ICE, claw: STEEL, kind: 'crab' }),
    wispMaker('creature.ice_sprite', ICE, 'jelly'),
    // Avalanche valley, snowfields and the White.
    quadMaker('creature.rimehorn', {
      size: 24,
      build: 'stout',
      body: DUN,
      snout: 0,
      eye: 0,
      ears: 'point',
      horns: 'ram',
      tail: 'long',
      pale: 31,
      wool: true,
    }),
    figureMaker('creature.frozen_pilgrim', {
      figure: 'drowned',
      body: STEEL,
      accent: ICE,
      size: 20,
    }),
    // Broken crags and the Ledgewalk.
    figureMaker('creature.cairnling', { figure: 'rubblet', body: SLATE, accent: SNOW }),
    quadMaker('creature.snow_leopard', {
      size: 20,
      build: 'low',
      body: [17, 18, 19, 31],
      snout: 38,
      eye: 14,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 3,
    }),
    // The visitor from the Crown.
    birdMaker('creature.skyling', { size: 24, body: DUSK, wing: WAX, beak: 47, crest: true }),
    // Dungeon-only.
    wispMaker('creature.cold_candle', [24, 13, 14, 31], 'flame'),
    figureMaker('creature.drop_icicle', { figure: 'strawman', body: ICE, accent: SNOW }),
    // Underwhite: a pike as long as a cart, white over a black back.
    leechMaker('creature.underwhite', [NIGHT[0], 29, 30, 3], 'eel', 32),
    // The dungeons' bosses (POW-M9-05 part A): a bear of ice and a lump of it, a house's cold given
    // legs, a ram with a great deal to say, and the pass's own snow, up on its feet.
    quadMaker('creature.shardback', {
      size: 32,
      build: 'bear',
      body: ICE,
      snout: 31,
      eye: 23,
      ears: 'round',
      horns: 'none',
      tail: 'none',
      pale: 3,
    }),
    figureMaker('creature.ice_shard', { figure: 'rubblet', body: ICE, accent: SNOW, size: 16 }),
    figureMaker('creature.hearthless', { figure: 'drowned', body: NIGHT, accent: SNOW, size: 32 }),
    quadMaker('creature.ram_king', {
      size: 32,
      build: 'stout',
      body: DUN,
      snout: 0,
      eye: 22,
      ears: 'point',
      horns: 'ram',
      tail: 'short',
      pale: 47,
      wool: true,
    }),
    quadMaker('creature.whitemane', {
      size: 32,
      build: 'bear',
      body: SNOW,
      snout: 16,
      eye: 14,
      ears: 'point',
      horns: 'ram',
      tail: 'bush',
      pale: 3,
      wool: true,
    }),
  ].map((m) => regionSprite(m, GROUP));
}
