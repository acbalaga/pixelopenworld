import type { AtlasGroup, SpriteDef } from '../types';
import { sprite } from './creatures';
import { figureMaker, quadMaker, wispMaker } from './creatureShapes';
import { Img, outlined, shadedEllipse, type Tones4, toSprite } from './img';

/** The shapes a player can take, and where each is come by (POW-M10-09). */
const DUSK: Tones4 = [24, 25, 26, 27];
const NIGHT: Tones4 = [0, 0, 24, 25];
const STONE: Tones4 = [16, 17, 18, 19];
const MOSS: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const GOLD: Tones4 = [44, 45, 46, 47];
const WOOD: Tones4 = [4, 5, 6, 7];
const PALE = 3;

const prop = (
  id: string,
  group: AtlasGroup,
  w: number,
  h: number,
  paint: (im: Img) => void,
): SpriteDef => {
  const im = new Img(w, h);
  paint(im);
  return toSprite(id, group, [w / 2, h - 2], { base: outlined(im) });
};

export const formSprites = (): SpriteDef[] => [
  sprite(
    quadMaker('form.wolf', {
      size: 24,
      build: 'hound',
      body: DUSK,
      snout: 1,
      eye: 47,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 27,
    }),
  ),
  sprite(wispMaker('form.wisp', GOLD, 'spore')),
  sprite(figureMaker('form.stone', { figure: 'rubblet', body: STONE, accent: MOSS, size: 24 })),
  sprite(figureMaker('form.tide', { figure: 'drowned', body: WATER, accent: MOSS, size: 24 })),
  sprite(figureMaker('form.shade', { figure: 'bones', body: NIGHT, accent: DUSK, size: 24 })),
  // A round pool, with a rim of flat stones and not a ripple in it.
  prop('prop.sm_still_pool', 'region-5', 24, 18, (im) => {
    shadedEllipse(im, 12, 9, 11, 7, STONE);
    shadedEllipse(im, 12, 9, 9, 5, [WATER[0], WATER[0], WATER[1], WATER[1]]);
    im.rect(8, 7, 11, 7, WATER[2]);
  }),
  // A standing stone, scratched by something at about the height of a chest.
  prop('prop.fs_howl_stone', 'region-6', 16, 26, (im) => {
    im.rect(4, 4, 11, 24, STONE[1]);
    im.rect(5, 2, 10, 4, STONE[1]);
    im.rect(4, 4, 6, 23, STONE[2]);
    im.rect(5, 2, 7, 3, STONE[3]);
    for (const x of [6, 8, 10]) im.rect(x, 11, x, 16, STONE[0]);
    im.rect(3, 23, 12, 24, 31);
  }),
  // Somebody made of stone, or somebody who sat very still. Snow on the shoulders.
  prop('prop.fs_stone_sitter', 'region-6', 18, 22, (im) => {
    shadedEllipse(im, 9, 6, 4, 4, STONE);
    shadedEllipse(im, 9, 13, 6, 5, STONE);
    im.rect(3, 16, 14, 20, STONE[1]);
    im.rect(3, 16, 14, 16, STONE[2]);
    im.rect(5, 2, 12, 3, 31);
    im.rect(3, 10, 5, 10, 31);
    im.rect(12, 10, 14, 10, 31);
    im.rect(7, 6, 7, 6, STONE[0]);
    im.rect(11, 6, 11, 6, STONE[0]);
  }),
  // A lamp post with no road to it.
  prop('prop.gd_lone_lamp', 'region-7', 16, 32, (im) => {
    im.rect(7, 10, 8, 29, WOOD[1]);
    im.rect(7, 10, 7, 29, WOOD[2]);
    im.rect(5, 29, 10, 30, WOOD[0]);
    im.rect(5, 3, 10, 9, WOOD[0]);
    im.rect(6, 4, 9, 8, GOLD[1]);
    im.rect(7, 5, 8, 7, GOLD[2]);
    im.rect(4, 2, 11, 2, WOOD[1]);
  }),
  // A dial on a drum of stone. Its shadow has a mind of its own.
  prop('prop.cr_sundial', 'region-8', 20, 20, (im) => {
    im.rect(5, 9, 14, 18, STONE[1]);
    im.rect(5, 9, 7, 18, STONE[2]);
    shadedEllipse(im, 10, 8, 8, 4, [STONE[1], STONE[2], STONE[3], PALE]);
    im.rect(10, 2, 10, 8, GOLD[2]);
    im.rect(11, 5, 11, 8, GOLD[1]);
    im.rect(4, 8, 9, 8, STONE[0]);
  }),
];
