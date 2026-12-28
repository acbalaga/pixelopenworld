import type { SpriteDef } from '../types';
import { FIRE, GOLD, icon, LEAF, line, METAL, STONE, WATER, WOOD } from './iconKit';

/** Bag icons of the Undercroft's nine pieces that are things, and of the Underlake's three fish (POW-M9-09). */
export const UNDERCROFT_ICONS: readonly SpriteDef[] = [
  icon('cellar_lantern', (im) => {
    im.rect(4, 0, 7, 0, METAL[3]);
    im.rect(3, 1, 3, 2, METAL[2]);
    im.rect(8, 1, 8, 2, METAL[1]);
    im.rect(2, 3, 9, 3, METAL[3]);
    im.rect(2, 4, 9, 9, GOLD[3]);
    im.rect(4, 5, 7, 9, FIRE[2]);
    im.rect(5, 6, 6, 8, 3);
    im.rect(2, 4, 2, 9, METAL[2]);
    im.rect(9, 4, 9, 9, METAL[1]);
    im.rect(1, 10, 10, 11, METAL[2]);
  }),
  icon('rootwalkers', (im) => {
    for (const x of [1, 7]) {
      im.rect(x, 1, x + 2, 7, WOOD[2]);
      im.rect(x, 1, x, 7, WOOD[3]);
      im.rect(x, 8, x + 3, 10, WOOD[1]);
      im.rect(x, 0, x + 2, 0, LEAF[2]);
      line(im, x, 11, x - 1, 11, WOOD[1]);
      im.set(x + 4, 10, WOOD[1]);
    }
    im.set(3, 3, LEAF[3]);
    im.set(9, 4, LEAF[3]);
  }),
  icon('long_rope', (im) => {
    im.rect(1, 3, 9, 9, GOLD[2]);
    im.rect(3, 5, 7, 7, GOLD[0]);
    for (const y of [3, 5, 7, 9]) im.rect(1, y, 2, y, GOLD[3]);
    im.rect(1, 9, 9, 9, GOLD[1]);
    line(im, 9, 4, 11, 1, GOLD[2]);
    im.rect(10, 0, 11, 1, METAL[3]);
  }),
  icon('shoal_jar', (im) => {
    im.rect(4, 0, 7, 1, WOOD[2]);
    im.rect(2, 2, 9, 10, WATER[1]);
    im.rect(3, 11, 8, 11, WATER[0]);
    im.rect(2, 2, 2, 9, WATER[3]);
    for (const [x, y] of [
      [4, 4],
      [6, 6],
      [3, 8],
      [7, 9],
    ] as const)
      im.rect(x, y, x + 1, y, 3);
  }),
  icon('forty_keys', (im) => {
    im.rect(3, 0, 8, 1, METAL[2]);
    im.rect(2, 1, 3, 4, METAL[3]);
    im.rect(8, 1, 9, 4, METAL[1]);
    im.rect(3, 4, 8, 5, METAL[2]);
    for (const [x, c] of [
      [1, GOLD[2]],
      [4, METAL[3]],
      [7, GOLD[3]],
      [10, METAL[2]],
    ] as const) {
      im.rect(x, 5, x, 11, c);
      im.set(x + 1, 9, c);
      im.set(x + 1, 11, c);
    }
  }),
  icon('north_ring', (im) => {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      im.set(
        Math.round(5.5 + Math.cos(a) * 4.2),
        Math.round(7 + Math.sin(a) * 4),
        METAL[i < 12 ? 1 : 3],
      );
    }
    line(im, 5, 6, 5, 9, METAL[3]);
    line(im, 5, 0, 5, 5, FIRE[2]);
    im.set(5, 0, FIRE[3]);
    im.set(6, 5, METAL[2]);
  }),
  icon('listeners_bell', (im) => {
    im.rect(5, 0, 6, 1, WOOD[2]);
    im.rect(4, 2, 7, 3, STONE[2]);
    im.rect(3, 4, 8, 7, STONE[1]);
    im.rect(3, 4, 3, 7, STONE[3]);
    im.rect(2, 8, 9, 9, STONE[2]);
    im.rect(2, 8, 9, 8, STONE[3]);
    im.rect(5, 10, 6, 11, 26);
    im.set(0, 5, 27);
    im.set(11, 5, 27);
    im.set(1, 3, 26);
    im.set(10, 3, 26);
  }),
  icon('honest_pan', (im) => {
    line(im, 5, 0, 1, 6, METAL[2]);
    line(im, 6, 0, 10, 6, METAL[1]);
    im.rect(0, 7, 11, 8, GOLD[2]);
    im.rect(0, 7, 11, 7, GOLD[3]);
    im.rect(2, 9, 9, 10, GOLD[1]);
    im.rect(4, 5, 7, 6, GOLD[3]);
    im.set(5, 5, 3);
  }),
  icon('yesterdays_coat', (im) => {
    im.rect(3, 1, 8, 10, STONE[1]);
    im.rect(1, 2, 2, 8, STONE[2]);
    im.rect(9, 2, 10, 8, STONE[0]);
    im.rect(3, 1, 3, 10, STONE[3]);
    line(im, 5, 1, 5, 10, STONE[0]);
    im.set(6, 4, GOLD[3]);
    im.set(6, 7, GOLD[3]);
    im.rect(4, 1, 7, 1, 26);
    im.rect(3, 11, 7, 11, STONE[0]);
  }),
  icon('fish_shoalfin', (im) => {
    for (const [x, y] of [
      [1, 2],
      [5, 5],
      [2, 8],
    ] as const) {
      im.rect(x, y, x + 4, y + 1, WATER[3]);
      im.rect(x, y, x + 1, y, 3);
      im.set(x + 5, y - 1, WATER[2]);
      im.set(x + 5, y + 2, WATER[2]);
    }
  }),
  icon('fish_slate_loach', (im) => {
    line(im, 0, 8, 8, 4, STONE[1]);
    line(im, 0, 7, 8, 3, STONE[2]);
    line(im, 1, 6, 8, 2, STONE[3]);
    im.rect(9, 1, 11, 5, STONE[1]);
    im.set(1, 7, 0);
    line(im, 0, 9, 1, 11, STONE[3]);
  }),
  icon('fish_white_carp', (im) => {
    im.rect(1, 4, 8, 9, 3);
    im.rect(2, 3, 7, 10, 3);
    im.rect(2, 9, 8, 10, STONE[3]);
    im.rect(4, 1, 6, 2, STONE[3]);
    im.rect(9, 5, 9, 8, STONE[3]);
    im.rect(10, 3, 11, 5, 3);
    im.rect(10, 8, 11, 10, STONE[3]);
    im.rect(2, 5, 3, 5, STONE[2]);
  }),
  // Four fish of POW-M9-10 part C: two of the lake below, two of Ironvale's streams.
  icon('fish_drip_eel', (im) => {
    im.rect(1, 9, 7, 10, WATER[1]);
    im.rect(7, 6, 8, 9, WATER[1]);
    im.rect(4, 5, 8, 6, WATER[2]);
    im.rect(3, 3, 4, 5, WATER[2]);
    im.rect(3, 1, 9, 2, WATER[3]);
    im.set(9, 1, 0);
    im.set(10, 4, 3);
    im.set(10, 6, WATER[3]);
    im.rect(0, 10, 1, 11, WATER[0]);
  }),
  icon('fish_toll_sturgeon', (im) => {
    im.rect(2, 5, 9, 8, STONE[1]);
    im.rect(2, 8, 8, 9, STONE[3]);
    for (const x of [3, 5, 7]) im.rect(x, 3, x, 4, GOLD[2]);
    im.rect(4, 6, 8, 6, GOLD[1]);
    im.rect(0, 7, 1, 8, STONE[2]);
    im.set(2, 6, 3);
    im.rect(10, 3, 11, 5, STONE[1]);
    im.rect(10, 7, 10, 9, STONE[2]);
  }),
  icon('fish_tin_dace', (im) => {
    line(im, 2, 9, 8, 3, STONE[3]);
    line(im, 2, 8, 7, 3, 3);
    line(im, 3, 9, 9, 3, STONE[2]);
    line(im, 3, 10, 8, 5, STONE[1]);
    im.rect(9, 1, 10, 2, STONE[2]);
    im.set(11, 3, STONE[2]);
    im.set(2, 9, 0);
    im.set(5, 6, 26);
  }),
  icon('fish_pit_lamprey', (im) => {
    im.rect(8, 0, 10, 11, 24);
    im.rect(8, 0, 8, 11, 26);
    im.rect(5, 2, 8, 4, STONE[0]);
    im.rect(3, 4, 5, 7, STONE[0]);
    im.rect(1, 7, 3, 11, STONE[1]);
    im.rect(4, 3, 5, 3, STONE[2]);
    im.set(7, 2, 40);
    im.set(7, 4, 40);
  }),
];
