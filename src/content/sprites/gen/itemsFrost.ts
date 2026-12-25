import type { SpriteDef } from '../types';
import type { Img } from './img';
import {
  CREAM,
  FIRE,
  GOLD,
  icon,
  LEAF,
  line,
  METAL,
  ROSE,
  STONE,
  VIOLET,
  WATER,
  WOOD,
} from './iconKit';

/** Bag icons of what Frostspine grows, what swims under its ice, and the sled (POW-M9-04). */
const DEEP = [32, 33, 34, 35] as const;
const at = (im: Img, c: number, pts: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

export const FROST_ICONS: readonly SpriteDef[] = [
  icon('frostberry', (im) => {
    // A sprig with four berries hanging, rimed on top.
    line(im, 1, 1, 10, 3, DEEP[1]);
    for (const [x, y] of [
      [1, 4],
      [5, 5],
      [8, 4],
      [4, 9],
    ] as const) {
      im.rect(x, y, x + 2, y + 2, VIOLET[1]);
      im.set(x, y, 31);
      im.set(x + 1, y, WATER[3]);
      im.set(x + 2, y + 2, VIOLET[0]);
      line(im, x + 1, 2, x + 1, y - 1, LEAF[1]);
    }
  }),
  icon('snowcap', (im) => {
    // One tall white cap over a brown skirt.
    im.rect(4, 1, 7, 1, 31);
    im.rect(2, 2, 9, 5, 31);
    im.rect(1, 4, 10, 5, 31);
    im.rect(1, 6, 10, 6, WOOD[2]);
    im.rect(4, 7, 7, 11, CREAM[2]);
    im.rect(4, 7, 4, 11, CREAM[3]);
    at(im, METAL[2], [
      [8, 3],
      [9, 4],
      [10, 5],
    ]);
  }),
  icon('edelweiss', (im) => {
    // Six felt points round a gold heart.
    line(im, 5, 0, 5, 9, 3);
    line(im, 6, 0, 6, 9, CREAM[3]);
    line(im, 1, 2, 10, 7, 3);
    line(im, 1, 7, 10, 2, CREAM[3]);
    line(im, 2, 2, 10, 6, CREAM[3]);
    im.rect(4, 3, 7, 6, GOLD[2]);
    at(im, GOLD[3], [
      [4, 3],
      [6, 4],
      [5, 5],
    ]);
    line(im, 6, 9, 8, 11, LEAF[1]);
  }),
  icon('frozen_fish', (im) => {
    // A fish in a block of ice.
    im.rect(0, 1, 11, 10, WATER[2]);
    im.rect(0, 1, 11, 2, 31);
    im.rect(0, 1, 0, 10, WATER[3]);
    im.rect(2, 5, 7, 8, METAL[1]);
    im.rect(3, 4, 6, 4, METAL[2]);
    im.rect(8, 6, 8, 7, METAL[1]);
    im.rect(9, 4, 9, 9, METAL[1]);
    im.set(3, 6, 0);
    line(im, 6, 9, 9, 3, 31);
  }),
  icon('sled', (im) => {
    // From the side: slats on two curled runners, a rope at the nose.
    im.rect(1, 5, 9, 6, WOOD[2]);
    im.rect(1, 5, 9, 5, WOOD[3]);
    for (const x of [2, 5, 8]) im.rect(x, 7, x, 8, WOOD[1]);
    im.rect(0, 9, 9, 9, METAL[2]);
    line(im, 10, 8, 11, 6, METAL[2]);
    im.set(11, 5, METAL[3]);
    line(im, 9, 4, 11, 1, GOLD[2]);
    im.set(10, 1, GOLD[3]);
  }),
  // Three dishes the drawn-to-pattern icons could not tell apart from older ones.
  icon('glass_pike_roast', (im) => {
    // A pike on a long board, seen through to the bones, a red pepper at each end.
    im.rect(0, 3, 11, 9, WOOD[1]);
    im.rect(0, 3, 11, 3, WOOD[3]);
    im.rect(2, 5, 9, 7, CREAM[3]);
    line(im, 2, 6, 9, 6, WOOD[2]);
    for (const x of [3, 5, 7]) {
      im.set(x, 5, WOOD[2]);
      im.set(x, 7, WOOD[2]);
    }
    im.rect(0, 5, 1, 7, FIRE[1]);
    im.rect(10, 5, 11, 7, FIRE[1]);
    line(im, 2, 1, 4, 0, METAL[1]);
    line(im, 7, 1, 9, 0, METAL[1]);
  }),
  icon('snowcap_buns', (im) => {
    // Three white buns in a bamboo steamer.
    im.rect(0, 6, 11, 11, GOLD[1]);
    im.rect(0, 6, 11, 6, GOLD[3]);
    im.rect(0, 9, 11, 9, WOOD[1]);
    for (const x of [0, 4, 8]) {
      im.rect(x, 3, x + 3, 5, 31);
      im.rect(x + 1, 2, x + 2, 2, 31);
      im.set(x + 1, 3, METAL[2]);
      im.set(x + 3, 5, METAL[1]);
    }
  }),
  icon('herders_toast', (im) => {
    // A thick slice, black at the crust, cheese running off one corner.
    im.rect(1, 1, 10, 9, WOOD[0]);
    im.rect(2, 2, 9, 8, WOOD[3]);
    im.rect(2, 2, 9, 5, GOLD[3]);
    im.rect(3, 6, 4, 8, GOLD[3]);
    im.rect(7, 6, 8, 11, GOLD[3]);
    im.rect(8, 6, 8, 11, GOLD[2]);
    at(im, WOOD[1], [
      [4, 3],
      [7, 4],
      [5, 5],
    ]);
  }),
  icon('fish_ice_char', (im) => {
    // Red below, blue above, white edges to the fins, nose down on the slant.
    for (let i = 0; i < 8; i++) {
      im.rect(1 + i, 8 - i, 3 + i, 9 - i, FIRE[1]);
      im.rect(1 + i, 6 - i < 0 ? 0 : 6 - i, 2 + i, 7 - i, WATER[1]);
    }
    im.rect(9, 0, 11, 1, WATER[2]);
    im.rect(10, 2, 11, 3, 31);
    im.rect(5, 8, 6, 9, 31);
    at(im, FIRE[3], [
      [3, 6],
      [5, 4],
      [7, 2],
    ]);
    im.set(1, 7, 0);
  }),
  icon('fish_snow_smelt', (im) => {
    // Three of them, thin as needles.
    for (const [x, y] of [
      [0, 2],
      [2, 5],
      [1, 8],
    ] as const) {
      im.rect(x, y, x + 7, y + 1, METAL[3]);
      im.rect(x + 1, y + 1, x + 7, y + 1, METAL[1]);
      im.rect(x + 8, y, x + 9, y + 1, METAL[2]);
      im.set(x, y, 0);
    }
  }),
  icon('fish_ghost_perch', (im) => {
    // High shouldered and pale, bars like breath on glass, a tall spined fin.
    im.rect(1, 5, 8, 9, 31);
    im.rect(2, 4, 7, 10, 31);
    for (const x of [3, 5, 7]) im.rect(x, 4, x, 9, METAL[1]);
    for (const x of [2, 4, 6]) im.rect(x, 1, x, 3, METAL[2]);
    im.rect(2, 3, 7, 3, METAL[1]);
    im.rect(9, 6, 9, 8, METAL[2]);
    im.rect(10, 4, 11, 10, METAL[2]);
    im.set(2, 6, VIOLET[1]);
  }),
  icon('fish_blue_burbot', (im) => {
    // Flat head to the left, a body that narrows to nothing, one whisker.
    im.rect(0, 3, 4, 7, WATER[0]);
    im.rect(4, 4, 7, 7, WATER[0]);
    im.rect(7, 6, 9, 8, WATER[0]);
    im.rect(9, 8, 11, 10, WATER[0]);
    im.rect(1, 3, 4, 3, WATER[1]);
    im.rect(4, 7, 7, 8, WATER[2]);
    im.rect(5, 3, 8, 3, WATER[1]);
    line(im, 1, 8, 1, 10, 3);
    at(im, WATER[2], [
      [5, 5],
      [7, 7],
      [3, 6],
      [9, 9],
    ]);
    im.set(1, 4, GOLD[3]);
  }),
  icon('fish_glass_pike', (im) => {
    // See-through: an outline of blue, the spine and the teeth in white.
    im.rect(0, 4, 10, 7, WATER[1]);
    im.rect(1, 5, 9, 6, WATER[2]);
    line(im, 3, 5, 10, 5, 31);
    for (const x of [4, 6, 8]) im.set(x, 6, 31);
    im.rect(0, 5, 2, 5, 31);
    im.rect(7, 2, 9, 3, WATER[2]);
    im.rect(7, 8, 9, 9, WATER[2]);
    im.rect(11, 3, 11, 8, WATER[3]);
    im.set(3, 4, 0);
  }),
  icon('fish_melt_trout', (im) => {
    // Bent like a bow, rose along the side, spotted.
    im.rect(0, 6, 2, 8, ROSE[2]);
    im.rect(2, 4, 5, 7, STONE[3]);
    im.rect(4, 3, 8, 6, STONE[3]);
    im.rect(8, 5, 10, 8, STONE[3]);
    line(im, 1, 7, 4, 6, ROSE[2]);
    line(im, 4, 5, 9, 6, ROSE[2]);
    im.rect(9, 9, 11, 11, STONE[2]);
    at(im, 1, [
      [3, 4],
      [5, 3],
      [7, 4],
      [9, 5],
      [1, 6],
    ]);
  }),
  icon('fish_glacier_grayling', (im) => {
    // The sail is most of it: violet, edged in rose.
    im.rect(1, 7, 8, 10, METAL[2]);
    im.rect(2, 10, 7, 10, 31);
    for (let x = 2; x < 9; x++) im.rect(x, 1 + Math.abs(x - 6), x, 6, VIOLET[1 + (x % 2)]!);
    im.set(6, 1, ROSE[2]);
    im.set(5, 2, ROSE[2]);
    im.set(7, 2, ROSE[2]);
    im.rect(9, 7, 9, 9, METAL[1]);
    im.rect(10, 6, 11, 11, METAL[1]);
    im.set(2, 8, 0);
  }),
  icon('fish_stone_sculpin', (im) => {
    // From above: a wide head, two fans, and hardly any fish behind it.
    im.rect(3, 1, 8, 5, STONE[1]);
    im.rect(4, 0, 7, 1, STONE[2]);
    im.rect(0, 4, 2, 7, STONE[2]);
    im.rect(9, 4, 11, 7, STONE[2]);
    im.rect(4, 6, 7, 8, STONE[1]);
    im.rect(5, 9, 6, 11, STONE[0]);
    at(im, STONE[3], [
      [0, 5],
      [1, 7],
      [11, 5],
      [10, 7],
      [5, 4],
      [6, 7],
    ]);
    im.set(4, 2, FIRE[3]);
    im.set(7, 2, FIRE[3]);
  }),
  icon('fish_silver_huchen', (im) => {
    // Long, heavy and bright, standing on its tail.
    im.rect(4, 0, 7, 9, METAL[2]);
    im.rect(4, 1, 5, 8, 31);
    im.rect(7, 2, 7, 8, WATER[1]);
    im.rect(2, 3, 3, 5, FIRE[1]);
    im.rect(8, 5, 9, 7, FIRE[1]);
    im.rect(2, 10, 9, 11, FIRE[0]);
    at(im, 1, [
      [6, 3],
      [5, 5],
      [6, 7],
      [5, 1],
    ]);
  }),
  icon('the_winter_king', (im) => {
    // White from nose to tail, a crown of ice, a beard of it, one gold eye.
    im.rect(1, 5, 8, 9, 31);
    im.rect(3, 9, 8, 10, WATER[3]);
    for (const [x, y] of [
      [1, 1],
      [3, 0],
      [5, 1],
    ] as const)
      im.rect(x, y, x, 4, WATER[3]);
    im.rect(1, 4, 5, 4, GOLD[2]);
    im.rect(9, 6, 9, 8, METAL[2]);
    im.rect(10, 3, 11, 11, WATER[3]);
    im.set(2, 6, GOLD[2]);
    line(im, 1, 10, 1, 11, 31);
    line(im, 3, 11, 3, 11, 31);
    at(im, METAL[2], [
      [5, 6],
      [7, 7],
      [6, 8],
    ]);
  }),
  // POW-M9-05 part B: what the requests hand over, a carving, and the hidden quests' rewards.
  icon('box_trap', (im) => {
    im.rect(0, 5, 11, 10, WOOD[1]);
    im.rect(0, 5, 11, 5, WOOD[3]);
    for (const x of [2, 5, 8]) im.rect(x, 6, x, 10, METAL[2]);
    im.rect(1, 2, 3, 4, WOOD[2]);
    im.set(10, 8, FIRE[1]);
  }),
  icon('hut_stores', (im) => {
    im.rect(1, 3, 10, 11, WOOD[1]);
    im.rect(1, 3, 10, 5, WOOD[2]);
    im.rect(3, 0, 8, 2, GOLD[2]);
    im.rect(3, 0, 8, 0, GOLD[3]);
    im.rect(5, 6, 6, 8, METAL[3]);
    im.rect(0, 6, 0, 10, WATER[1]);
    im.rect(11, 6, 11, 10, WATER[1]);
  }),
  icon('route_flag', (im) => {
    line(im, 3, 11, 3, 0, WOOD[2]);
    im.rect(4, 0, 10, 2, FIRE[2]);
    im.rect(4, 3, 8, 4, FIRE[1]);
    im.set(3, 0, GOLD[3]);
  }),
  icon('name_page', (im) => {
    im.rect(2, 0, 9, 11, 31);
    im.rect(8, 0, 9, 1, METAL[2]);
    for (const y of [3, 5, 7, 9]) im.rect(3, y, y === 7 ? 6 : 8, y, DEEP[1]);
  }),
  icon('name_paint', (im) => {
    im.rect(2, 4, 9, 11, METAL[1]);
    im.rect(2, 4, 3, 11, METAL[2]);
    im.rect(3, 3, 8, 4, WATER[2]);
    im.rect(5, 5, 6, 8, WATER[1]);
    line(im, 7, 3, 10, 0, WOOD[2]);
  }),
  icon('pine_carving', (im) => {
    // A ram, no bigger than a thumb.
    im.rect(2, 5, 9, 8, WOOD[2]);
    im.rect(2, 5, 9, 5, WOOD[3]);
    im.rect(0, 2, 3, 6, WOOD[2]);
    im.rect(3, 1, 5, 2, WOOD[1]);
    im.rect(5, 2, 5, 4, WOOD[1]);
    im.set(1, 4, 0);
    im.rect(3, 9, 3, 11, WOOD[1]);
    im.rect(8, 9, 8, 11, WOOD[1]);
  }),
  icon('tenth_bell', (im) => {
    im.rect(5, 0, 6, 1, METAL[2]);
    im.rect(4, 2, 7, 4, WATER[3]);
    im.rect(3, 5, 8, 8, WATER[2]);
    im.rect(2, 9, 9, 9, WATER[3]);
    im.rect(5, 10, 6, 11, GOLD[2]);
    im.set(4, 5, 31);
  }),
  icon('carrot_hat', (im) => {
    im.rect(1, 9, 10, 10, METAL[3]);
    im.rect(3, 4, 8, 9, 31);
    im.rect(3, 8, 8, 8, FIRE[1]);
    im.rect(8, 5, 11, 6, FIRE[2]);
    im.set(5, 5, 0);
    im.set(7, 4, 0);
  }),
  icon('guest_scarf', (im) => {
    im.rect(1, 2, 10, 4, FIRE[1]);
    im.rect(1, 2, 10, 2, FIRE[2]);
    im.rect(2, 5, 4, 10, FIRE[1]);
    im.rect(6, 5, 8, 8, FIRE[0]);
    for (const x of [2, 4]) im.set(x, 11, GOLD[3]);
    im.rect(2, 7, 4, 7, GOLD[2]);
  }),
];
