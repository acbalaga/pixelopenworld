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

/** Bag icons of what the Crown grows, and what swims in its ponds and its streets (POW-M9-08). */
const at = (im: Img, c: number, pts: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

export const CROWN_ICONS: readonly SpriteDef[] = [
  icon('sky_pear', (im) => {
    // Upside down, because it hangs upward: the fat end on top, the leaf below.
    im.rect(3, 1, 8, 5, WATER[3]);
    im.rect(4, 0, 7, 0, WATER[3]);
    im.rect(4, 6, 7, 8, WATER[3]);
    im.rect(3, 2, 4, 4, 3);
    im.rect(7, 3, 8, 5, WATER[2]);
    im.rect(6, 7, 7, 8, GOLD[3]);
    line(im, 5, 9, 5, 11, WOOD[1]);
    im.rect(7, 10, 9, 11, LEAF[2]);
  }),
  icon('crown_truffle', (im) => {
    im.rect(1, 3, 10, 9, STONE[3]);
    im.rect(2, 2, 9, 10, STONE[3]);
    im.rect(2, 2, 7, 5, 3);
    im.rect(9, 6, 10, 9, STONE[2]);
    at(im, WOOD[1], [
      [4, 4],
      [7, 3],
      [3, 7],
      [6, 7],
      [8, 9],
      [9, 5],
    ]);
    im.rect(5, 11, 8, 11, WOOD[0]);
  }),
  icon('cloudcress', (im) => {
    // A tied bunch, round leaves with a drop in each.
    for (const [x, y] of [
      [1, 1],
      [5, 0],
      [8, 2],
      [3, 4],
      [7, 5],
    ] as const) {
      im.rect(x, y, x + 2, y + 2, LEAF[2]);
      im.set(x, y, LEAF[3]);
      im.set(x + 1, y + 1, 3);
    }
    line(im, 4, 7, 5, 11, LEAF[1]);
    line(im, 8, 7, 6, 11, LEAF[1]);
    im.rect(4, 9, 7, 9, ROSE[2]);
  }),
  icon('fish_gilt_minnow', (im) => {
    // Two, nose to tail, solid gold.
    for (const [x, y, f] of [
      [1, 1, 1],
      [2, 7, -1],
    ] as const) {
      im.rect(x + 1, y, x + 6, y + 3, GOLD[2]);
      im.rect(x, y + 1, x + 7, y + 2, GOLD[2]);
      im.rect(x + 1, y, x + 5, y, GOLD[3]);
      const tail = f > 0 ? x + 8 : x - 1;
      im.rect(tail, y, tail, y + 3, FIRE[2]);
      im.set(f > 0 ? x + 1 : x + 6, y + 1, 0);
    }
  }),
  icon('fish_court_koi', (im) => {
    // Seen from above, as a koi is: white with a rose saddle.
    im.rect(4, 0, 7, 8, 3);
    im.rect(3, 2, 8, 6, 3);
    im.rect(4, 3, 7, 5, ROSE[2]);
    im.rect(5, 0, 6, 1, ROSE[2]);
    im.rect(1, 3, 2, 5, STONE[3]);
    im.rect(9, 3, 10, 5, STONE[3]);
    im.rect(5, 9, 6, 9, 3);
    im.rect(3, 10, 4, 11, STONE[3]);
    im.rect(7, 10, 8, 11, STONE[3]);
    at(im, 0, [
      [4, 1],
      [7, 1],
    ]);
  }),
  icon('fish_fountain_bream', (im) => {
    // As round as a plate, with green over the back.
    im.rect(1, 2, 8, 9, WATER[2]);
    im.rect(2, 1, 7, 10, WATER[2]);
    im.rect(2, 1, 7, 2, LEAF[2]);
    im.rect(2, 7, 7, 9, METAL[3]);
    im.rect(9, 4, 9, 7, WATER[1]);
    im.rect(10, 2, 11, 9, WATER[1]);
    im.set(3, 4, 0);
    line(im, 5, 3, 5, 8, WATER[1]);
  }),
  icon('fish_moon_perch', (im) => {
    // Grey, with a pale moon on its side.
    im.rect(0, 4, 9, 9, STONE[1]);
    im.rect(2, 3, 8, 10, STONE[1]);
    im.rect(3, 1, 7, 2, STONE[0]);
    im.rect(4, 5, 7, 8, 3);
    im.rect(6, 5, 7, 6, STONE[1]);
    im.rect(10, 3, 11, 10, STONE[2]);
    im.set(1, 5, GOLD[3]);
  }),
  icon('fish_cloud_trout', (im) => {
    // Leaping, white mist behind it.
    line(im, 2, 10, 5, 4, VIOLET[2]);
    line(im, 3, 10, 6, 4, VIOLET[3]);
    im.rect(5, 1, 9, 4, VIOLET[3]);
    im.rect(6, 1, 9, 1, 3);
    im.rect(9, 3, 11, 5, VIOLET[2]);
    im.set(10, 3, 0);
    at(im, ROSE[2], [
      [5, 5],
      [6, 3],
      [8, 3],
    ]);
    im.rect(0, 9, 1, 11, VIOLET[1]);
    im.rect(4, 9, 9, 11, 3);
    im.rect(6, 8, 8, 8, 3);
  }),
  icon('fish_gutter_loach', (im) => {
    // Thin and brown along the bottom, a row of blotches.
    im.rect(0, 6, 10, 8, WOOD[2]);
    im.rect(1, 5, 9, 5, WOOD[3]);
    for (const x of [2, 5, 8]) im.rect(x, 6, x, 7, WOOD[0]);
    im.set(11, 5, WOOD[1]);
    im.set(11, 9, WOOD[1]);
    line(im, 0, 9, 1, 11, STONE[2]);
    line(im, 2, 9, 3, 11, STONE[2]);
    im.set(1, 6, 0);
  }),
  icon('fish_lamp_eel', (im) => {
    // Coiled in the dark round its own light.
    im.rect(1, 1, 10, 10, WATER[0]);
    im.rect(3, 3, 8, 8, 0);
    im.rect(1, 1, 9, 2, WATER[1]);
    im.rect(4, 4, 7, 7, GOLD[3]);
    im.rect(5, 5, 6, 6, 3);
    im.rect(9, 5, 10, 8, WATER[1]);
    im.set(2, 9, GOLD[3]);
    im.rect(0, 9, 3, 10, WATER[1]);
    im.set(1, 9, 3);
  }),
  icon('fish_drain_catfish', (im) => {
    // A face filling the round end of a pipe.
    im.rect(1, 1, 10, 10, STONE[2]);
    im.rect(0, 3, 11, 8, STONE[2]);
    im.rect(2, 2, 9, 9, WOOD[1]);
    im.rect(3, 6, 8, 7, 0);
    im.rect(4, 8, 7, 9, CREAM[3]);
    at(im, GOLD[3], [
      [3, 4],
      [8, 4],
    ]);
    line(im, 2, 6, 0, 9, WOOD[3]);
    line(im, 9, 6, 11, 9, WOOD[3]);
  }),
  icon('fish_street_pike', (im) => {
    // Long, striped like a kerb, and all teeth at one end.
    im.rect(0, 5, 9, 8, LEAF[1]);
    for (const x of [3, 6]) im.rect(x, 5, x + 1, 8, 3);
    im.rect(0, 4, 2, 4, LEAF[2]);
    im.rect(0, 7, 2, 7, 3);
    im.rect(7, 3, 8, 4, LEAF[0]);
    im.rect(10, 4, 11, 9, LEAF[2]);
    im.set(1, 5, FIRE[2]);
    im.rect(0, 9, 3, 9, LEAF[0]);
  }),
  icon('fish_crate', (im) => {
    // Slats, cress, and three tails out of the top.
    im.rect(0, 5, 11, 11, WOOD[1]);
    im.rect(0, 5, 11, 5, WOOD[3]);
    im.rect(0, 8, 11, 8, WOOD[0]);
    im.rect(1, 6, 1, 11, WOOD[2]);
    im.rect(10, 6, 10, 11, WOOD[2]);
    im.rect(1, 3, 10, 4, LEAF[2]);
    for (const [x, c] of [
      [2, METAL[3]],
      [5, ROSE[2]],
      [8, GOLD[2]],
    ] as const) {
      im.rect(x, 0, x + 1, 3, c);
      im.set(x, 0, 3);
    }
  }),
  icon('the_ambassador', (im) => {
    // An old koi, gold and white, a ribbon round its tail.
    im.rect(3, 0, 7, 7, 3);
    im.rect(2, 2, 8, 5, 3);
    im.rect(3, 2, 7, 3, GOLD[2]);
    im.rect(4, 5, 6, 6, FIRE[2]);
    line(im, 2, 1, 0, 4, GOLD[3]);
    line(im, 8, 1, 10, 4, GOLD[3]);
    im.rect(4, 8, 6, 8, ROSE[2]);
    im.set(3, 9, ROSE[2]);
    im.set(8, 9, ROSE[1]);
    im.rect(4, 9, 5, 11, 3);
    im.rect(6, 10, 8, 11, STONE[3]);
    at(im, 0, [
      [3, 1],
      [7, 1],
    ]);
  }),
  // Dishes whose template has no free variant left.
  icon('cress_sandwiches', (im) => {
    // Two white triangles, no crusts, standing on a silver stand.
    for (let k = 0; k < 6; k++) {
      im.rect(5 - k, 1 + k, 5, 1 + k, 3);
      im.rect(7, 1 + k, 7 + Math.min(k, 4), 1 + k, 3);
    }
    line(im, 1, 6, 5, 2, LEAF[2]);
    line(im, 7, 2, 11, 6, LEAF[2]);
    im.rect(0, 8, 11, 8, METAL[3]);
    im.rect(5, 9, 6, 10, METAL[2]);
    im.rect(3, 11, 8, 11, METAL[1]);
  }),
  icon('minnow_toast', (im) => {
    // Four gold minnows on one slice, all looking left.
    im.rect(1, 1, 10, 11, WOOD[2]);
    im.rect(2, 2, 9, 10, CREAM[2]);
    for (const y of [2, 4, 7, 9]) {
      im.rect(2, y, 7, y + 1, GOLD[3]);
      im.rect(8, y, 9, y + 1, FIRE[2]);
      im.set(2, y, 0);
    }
  }),
  icon('lamp_eel_pie', (im) => {
    // The pie glows through its slits.
    im.rect(1, 3, 10, 8, WATER[0]);
    im.rect(2, 2, 9, 2, WATER[1]);
    line(im, 3, 4, 4, 6, GOLD[3]);
    line(im, 6, 3, 6, 6, 3);
    line(im, 9, 4, 8, 6, GOLD[3]);
    im.rect(0, 7, 11, 8, WOOD[3]);
    im.rect(1, 9, 10, 11, STONE[1]);
    at(im, GOLD[3], [
      [1, 0],
      [5, 0],
      [10, 0],
    ]);
  }),
  icon('watchmans_supper', (im) => {
    // One plate turned over another, a little steam and a slip of paper.
    im.rect(3, 3, 8, 3, 3);
    im.rect(1, 4, 10, 6, 3);
    im.rect(4, 2, 7, 2, STONE[3]);
    im.rect(1, 6, 10, 6, WATER[2]);
    im.rect(0, 7, 11, 8, STONE[3]);
    im.rect(2, 9, 9, 9, STONE[2]);
    im.rect(7, 8, 11, 11, CREAM[3]);
    im.rect(8, 9, 10, 9, WOOD[0]);
    at(im, STONE[2], [
      [2, 1],
      [9, 0],
    ]);
  }),
  icon('fountain_bream_bake', (im) => {
    // A round fish on a long dish, a pear at each end.
    im.rect(0, 9, 11, 10, METAL[2]);
    im.rect(3, 3, 8, 8, FIRE[2]);
    im.rect(4, 2, 7, 9, FIRE[2]);
    im.rect(4, 3, 6, 4, GOLD[3]);
    im.set(4, 5, 0);
    line(im, 6, 4, 6, 8, WOOD[1]);
    line(im, 8, 4, 8, 7, WOOD[1]);
    im.rect(0, 5, 2, 8, WATER[3]);
    im.rect(1, 3, 1, 4, WATER[3]);
    im.rect(9, 5, 11, 8, WATER[3]);
    im.rect(10, 3, 10, 4, WATER[3]);
  }),
  icon('last_banquet', (im) => {
    // A gold tureen with its lid off and everything in it.
    im.rect(1, 5, 10, 9, GOLD[2]);
    im.rect(2, 10, 9, 10, GOLD[1]);
    im.rect(4, 11, 7, 11, GOLD[1]);
    im.rect(0, 6, 0, 8, GOLD[3]);
    im.rect(11, 6, 11, 8, GOLD[1]);
    im.rect(2, 6, 9, 6, GOLD[3]);
    im.rect(1, 4, 10, 4, ROSE[1]);
    im.rect(1, 1, 3, 4, WATER[3]);
    im.rect(4, 2, 6, 4, 3);
    im.rect(7, 1, 8, 4, LEAF[2]);
    im.rect(9, 0, 10, 3, LEAF[1]);
    im.set(9, 0, 3);
  }),
  // What its requests hand over, and its hidden quests' rewards.
  icon('paper_kite', (im) => {
    for (let k = 0; k < 5; k++) im.rect(6 - k, k, 6 + k, k, FIRE[2]);
    for (let k = 0; k < 4; k++) im.rect(3 + k, 5 + k, 9 - k, 5 + k, FIRE[1]);
    line(im, 6, 0, 6, 8, CREAM[3]);
    line(im, 2, 4, 10, 4, CREAM[3]);
    at(im, WATER[2], [
      [5, 9],
      [4, 10],
      [5, 11],
    ]);
  }),
  icon('crown_sapling', (im) => {
    im.rect(3, 8, 8, 11, FIRE[1]);
    im.rect(2, 7, 9, 8, FIRE[2]);
    im.rect(5, 3, 6, 7, CREAM[3]);
    im.rect(2, 2, 4, 4, GOLD[2]);
    im.rect(7, 1, 9, 3, GOLD[3]);
    im.rect(5, 0, 6, 1, GOLD[2]);
  }),
  icon('guide_rope', (im) => {
    im.rect(1, 2, 10, 9, CREAM[2]);
    im.rect(3, 4, 8, 7, 0);
    for (let x = 1; x < 11; x += 2) {
      im.set(x, 2, CREAM[3]);
      im.set(x, 9, CREAM[1]);
    }
    im.rect(8, 9, 10, 11, CREAM[1]);
    im.rect(5, 1, 6, 10, FIRE[2]);
  }),
  icon('camp_kettle', (im) => {
    im.rect(2, 5, 9, 10, METAL[1]);
    im.rect(2, 5, 3, 10, METAL[2]);
    im.rect(3, 4, 8, 4, METAL[2]);
    im.rect(5, 3, 6, 3, METAL[3]);
    line(im, 2, 3, 5, 0, METAL[0]);
    line(im, 6, 0, 9, 3, METAL[0]);
    im.rect(10, 5, 11, 6, METAL[1]);
  }),
  icon('late_letter', (im) => {
    im.rect(0, 3, 11, 10, CREAM[3]);
    line(im, 0, 3, 5, 7, CREAM[1]);
    line(im, 11, 3, 6, 7, CREAM[1]);
    im.rect(5, 6, 6, 7, FIRE[1]);
    im.rect(0, 10, 11, 10, CREAM[1]);
  }),
  icon('last_letter', (im) => {
    im.rect(1, 1, 10, 11, CREAM[3]);
    im.rect(1, 4, 10, 4, CREAM[1]);
    im.rect(1, 8, 10, 8, CREAM[1]);
    im.rect(3, 6, 8, 6, WOOD[1]);
    line(im, 8, 9, 10, 11, GOLD[2]);
    im.set(9, 9, GOLD[3]);
  }),
  icon('dancing_shoes', (im) => {
    im.rect(0, 6, 5, 8, ROSE[2]);
    im.rect(0, 5, 2, 6, ROSE[2]);
    im.rect(0, 9, 1, 10, ROSE[1]);
    im.rect(3, 9, 5, 9, ROSE[1]);
    im.rect(6, 3, 11, 5, ROSE[3]);
    im.rect(6, 2, 8, 3, ROSE[3]);
    im.rect(6, 6, 7, 7, ROSE[2]);
    im.rect(9, 6, 11, 6, ROSE[2]);
    im.set(4, 6, GOLD[3]);
    im.set(10, 3, GOLD[3]);
  }),
  icon('weather_jar', (im) => {
    im.rect(3, 0, 8, 1, WOOD[2]);
    im.rect(2, 2, 9, 11, WATER[3]);
    im.rect(2, 2, 2, 11, 3);
    im.rect(3, 4, 8, 6, 3);
    im.rect(4, 3, 6, 3, 3);
    im.rect(3, 6, 8, 6, STONE[3]);
    at(im, WATER[1], [
      [4, 8],
      [6, 9],
      [8, 8],
    ]);
  }),
  icon('glass_bell', (im) => {
    im.rect(5, 0, 6, 1, GOLD[2]);
    im.rect(3, 2, 8, 8, WATER[3]);
    im.rect(3, 2, 4, 7, 3);
    im.rect(8, 3, 8, 8, WATER[2]);
    im.rect(2, 9, 9, 9, WATER[2]);
    im.rect(5, 10, 6, 11, GOLD[3]);
  }),
  // What the small dungeons lend you (POW-M9-08 part B).
  icon('clock_hand_long', (im) => {
    line(im, 1, 10, 9, 2, GOLD[1]);
    line(im, 2, 10, 10, 2, GOLD[3]);
    im.rect(9, 1, 11, 2, GOLD[2]);
    im.rect(0, 9, 3, 11, GOLD[2]);
    im.set(1, 10, 0);
  }),
  icon('clock_hand_short', (im) => {
    line(im, 4, 9, 7, 5, GOLD[1]);
    line(im, 5, 9, 8, 5, GOLD[3]);
    for (const [x, y] of [
      [6, 3],
      [8, 2],
      [9, 4],
    ] as const)
      im.rect(x, y, x + 1, y + 1, GOLD[2]);
    im.rect(2, 8, 5, 11, GOLD[2]);
    im.rect(3, 9, 4, 10, 0);
  }),
  ...(
    [
      ['seed_root', WOOD, WOOD],
      ['seed_vine', LEAF, LEAF],
      ['seed_bloom', ROSE, GOLD],
    ] as const
  ).map(([name, t, sprout], i) =>
    icon(name, (im) => {
      im.rect(3, 5, 8, 9, t[2]);
      im.rect(4, 4, 7, 10, t[2]);
      im.rect(4, 5, 5, 6, t[3]);
      im.rect(7, 8, 8, 9, t[1]);
      if (i === 0) for (const x of [3, 5, 8]) line(im, x, 10, x + (x > 5 ? 1 : -1), 11, WOOD[1]);
      if (i === 1) {
        line(im, 6, 4, 9, 1, sprout[1]);
        im.rect(9, 1, 11, 2, sprout[3]);
        line(im, 3, 9, 1, 7, sprout[1]);
      }
      if (i === 2) {
        im.rect(5, 0, 6, 3, sprout[3]);
        im.rect(4, 1, 7, 2, sprout[2]);
      }
    }),
  ),
  icon('mint_bar', (im) => {
    im.rect(1, 5, 10, 9, GOLD[2]);
    im.rect(2, 3, 11, 5, GOLD[3]);
    im.rect(1, 9, 10, 9, GOLD[0]);
    im.rect(11, 4, 11, 7, GOLD[1]);
    im.rect(4, 6, 7, 8, GOLD[1]);
    im.set(5, 7, 3);
  }),
];
