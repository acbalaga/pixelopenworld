import type { SpriteDef } from '../types';
import { GOLD, icon, LEAF, line, METAL, STONE, WOOD } from './iconKit';

/** Bag icons of what the trails of the Unwritten end in (POW-M11-04). */
const PALE = 3;
export const TRAIL_ICONS: readonly SpriteDef[] = [
  icon('boardmans_boots', (im) => {
    for (const x of [0, 6]) {
      im.rect(x + 1, 1, x + 3, 8, WOOD[1]);
      im.rect(x + 1, 1, x + 1, 8, WOOD[2]);
      im.rect(x + 1, 0, x + 3, 0, PALE);
      im.rect(x + 1, 8, x + 5, 10, WOOD[2]);
      im.rect(x + 1, 11, x + 5, 11, WOOD[0]);
      im.rect(x + 3, 3, x + 3, 3, GOLD[3]);
      im.set(x + 3, 6, GOLD[3]);
    }
  }),
  icon('counters_cap', (im) => {
    im.rect(2, 3, 8, 7, LEAF[1]);
    im.rect(3, 2, 7, 2, LEAF[2]);
    im.rect(2, 3, 3, 6, LEAF[2]);
    im.rect(1, 8, 11, 9, LEAF[0]);
    im.rect(8, 8, 11, 8, LEAF[2]);
    for (const x of [4, 5, 6]) im.rect(x, 4, x, 6, x === 5 ? LEAF[1] : PALE);
    line(im, 3, 6, 7, 4, PALE);
  }),
  icon('cooks_apron', (im) => {
    im.rect(4, 0, 4, 2, STONE[2]);
    im.rect(7, 0, 7, 2, STONE[2]);
    im.rect(3, 2, 8, 5, PALE);
    im.rect(1, 5, 10, 11, PALE);
    im.rect(1, 5, 1, 11, STONE[3]);
    im.rect(9, 5, 10, 11, STONE[3]);
    im.rect(0, 5, 11, 5, STONE[2]);
    im.rect(4, 7, 7, 9, STONE[3]);
    im.rect(4, 7, 7, 7, STONE[1]);
    im.set(8, 3, 20);
    im.set(3, 10, 20);
  }),
  icon('shared_mitten', (im) => {
    im.rect(3, 1, 8, 8, 5);
    im.rect(4, 0, 7, 0, 5);
    im.rect(3, 1, 4, 7, 6);
    im.rect(9, 4, 10, 6, 5);
    im.rect(9, 4, 9, 4, 6);
    im.rect(3, 9, 8, 11, PALE);
    im.rect(3, 10, 8, 10, STONE[3]);
    im.rect(5, 3, 6, 4, GOLD[3]);
  }),
  icon('tall_hat', (im) => {
    im.rect(4, 0, 7, 7, GOLD[2]);
    im.rect(4, 0, 4, 7, GOLD[3]);
    im.rect(7, 1, 7, 7, GOLD[1]);
    im.rect(0, 8, 11, 9, GOLD[2]);
    im.rect(0, 8, 6, 8, GOLD[3]);
    im.rect(1, 10, 10, 10, GOLD[1]);
    im.rect(4, 6, 7, 7, LEAF[1]);
    line(im, 5, 5, 8, 0, LEAF[2]);
  }),
  icon('stubborn_handle', (im) => {
    line(im, 2, 10, 9, 1, WOOD[2]);
    line(im, 3, 10, 10, 1, WOOD[1]);
    line(im, 1, 10, 8, 1, WOOD[3]);
    im.rect(8, 0, 11, 2, METAL[1]);
    im.rect(8, 0, 9, 0, METAL[3]);
    im.rect(0, 9, 3, 11, 5);
    im.rect(0, 9, 1, 9, 6);
    im.rect(5, 5, 6, 6, 5);
  }),
  icon('dry_towel', (im) => {
    im.rect(1, 2, 10, 9, PALE);
    im.rect(1, 6, 10, 9, STONE[3]);
    im.rect(1, 2, 10, 2, 27);
    im.rect(1, 4, 10, 4, 26);
    im.rect(1, 8, 10, 8, 26);
    im.rect(1, 5, 10, 5, STONE[2]);
    for (const x of [1, 3, 5, 7, 9]) im.set(x, 10, PALE);
  }),
  icon('carriers_strap', (im) => {
    line(im, 0, 9, 9, 0, WOOD[1]);
    line(im, 1, 10, 10, 1, WOOD[2]);
    line(im, 2, 10, 11, 1, WOOD[3]);
    im.rect(4, 4, 7, 7, GOLD[2]);
    im.rect(5, 5, 6, 6, WOOD[0]);
    im.rect(4, 4, 6, 4, GOLD[3]);
    im.rect(0, 9, 3, 11, WOOD[1]);
    im.set(1, 10, GOLD[3]);
  }),
  // What the great foes leave (POW-M11-08).
  icon('sump_stone', (im) => {
    im.rect(3, 3, 9, 9, STONE[1]);
    im.rect(4, 2, 8, 10, STONE[1]);
    im.rect(3, 4, 7, 7, STONE[2]);
    im.rect(4, 3, 6, 4, STONE[3]);
    im.rect(8, 8, 9, 9, LEAF[0]);
    im.rect(5, 9, 8, 10, LEAF[1]);
    im.set(7, 5, LEAF[2]);
  }),
  icon('hoarmane_collar', (im) => {
    im.rect(2, 1, 9, 3, PALE);
    im.rect(0, 3, 3, 8, PALE);
    im.rect(8, 3, 11, 8, STONE[3]);
    im.rect(2, 8, 9, 10, STONE[3]);
    for (const [x, y] of [
      [1, 2],
      [5, 0],
      [10, 2],
      [0, 9],
      [6, 11],
      [11, 9],
    ] as const)
      im.set(x, y, PALE);
    im.rect(5, 8, 6, 9, GOLD[3]);
  }),
  icon('noon_scale', (im) => {
    im.rect(3, 1, 8, 8, 6);
    im.rect(4, 9, 7, 10, 5);
    im.rect(5, 11, 6, 11, 5);
    im.rect(3, 1, 4, 7, GOLD[3]);
    im.rect(8, 2, 8, 8, 5);
    line(im, 6, 2, 6, 9, 5);
    im.rect(4, 2, 5, 2, PALE);
  }),
  icon('swathe_whisker', (im) => {
    line(im, 1, 11, 4, 6, PALE);
    line(im, 4, 6, 7, 3, PALE);
    line(im, 7, 3, 11, 1, STONE[3]);
    line(im, 2, 11, 5, 6, STONE[2]);
    im.rect(0, 10, 2, 11, GOLD[1]);
    im.set(1, 10, GOLD[3]);
  }),
  icon('green_twig', (im) => {
    line(im, 2, 11, 8, 2, WOOD[1]);
    line(im, 3, 11, 9, 2, WOOD[2]);
    im.rect(8, 0, 11, 2, LEAF[2]);
    im.rect(9, 0, 10, 0, LEAF[3]);
    im.rect(2, 5, 4, 7, LEAF[1]);
    im.rect(2, 5, 3, 5, LEAF[3]);
    im.rect(8, 6, 10, 8, LEAF[1]);
    im.set(9, 6, LEAF[3]);
  }),
  icon('kettle_lid', (im) => {
    im.rect(5, 1, 6, 2, GOLD[2]);
    im.rect(3, 3, 8, 4, METAL[2]);
    im.rect(1, 5, 10, 8, METAL[1]);
    im.rect(1, 5, 3, 7, METAL[3]);
    im.rect(0, 9, 11, 9, METAL[0]);
    im.rect(9, 6, 10, 8, 5);
  }),
];
