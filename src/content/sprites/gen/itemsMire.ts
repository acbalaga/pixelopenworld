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

/** Bag icons of what Sunken Mire grows and what swims in it (POW-M9-02). Dishes draw themselves. */
const DEEP = [32, 33, 34, 35] as const;
const at = (im: Img, c: number, pts: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

export const MIRE_ICONS: readonly SpriteDef[] = [
  icon('cattail_root', (im) => {
    // A knuckled white root on the slant with a green shoot.
    im.rect(1, 7, 4, 10, CREAM[3]);
    im.rect(4, 5, 7, 8, 3);
    im.rect(7, 4, 8, 6, CREAM[3]);
    line(im, 4, 7, 4, 10, WOOD[2]);
    line(im, 7, 5, 7, 8, WOOD[2]);
    line(im, 9, 4, 11, 0, LEAF[2]);
    line(im, 8, 3, 8, 0, LEAF[1]);
    at(im, WOOD[1], [
      [2, 11],
      [0, 9],
      [6, 9],
    ]);
  }),
  // POW-M9-03 part A: the court's three finds and the small bell.
  icon('court_writ', (im) => {
    im.rect(2, 1, 9, 10, WOOD[2]);
    im.rect(3, 2, 8, 9, WOOD[3]);
    for (const y of [3, 5, 7]) line(im, 4, y, y === 7 ? 6 : 8, y, WOOD[0]);
    im.rect(7, 8, 9, 10, ROSE[1]);
  }),
  icon('court_seal', (im) => {
    im.rect(4, 0, 7, 5, WOOD[1]);
    im.rect(5, 0, 5, 5, WOOD[2]);
    im.rect(2, 6, 9, 9, GOLD[2]);
    im.rect(2, 6, 9, 6, GOLD[3]);
    im.rect(2, 9, 9, 10, GOLD[1]);
  }),
  icon('court_glove', (im) => {
    im.rect(3, 4, 8, 9, WOOD[1]);
    for (const x of [3, 5, 7]) im.rect(x, 0, x, 4, WOOD[2]);
    im.rect(9, 4, 10, 6, WOOD[2]);
    im.rect(3, 10, 8, 11, WOOD[0]);
    line(im, 4, 6, 7, 6, WOOD[2]);
  }),
  icon('drowned_bell', (im) => {
    im.rect(4, 1, 7, 3, METAL[1]);
    im.rect(3, 3, 8, 7, LEAF[2]);
    im.rect(2, 8, 9, 9, LEAF[1]);
    im.rect(3, 4, 4, 7, LEAF[3]);
    im.rect(5, 10, 6, 11, GOLD[2]);
  }),
  // POW-M9-03 part B: what the requests hand over, and the hidden quests' rewards.
  icon('court_rubbing', (im) => {
    im.rect(1, 2, 10, 10, CREAM[2]);
    im.rect(1, 2, 10, 2, CREAM[3]);
    line(im, 5, 2, 5, 10, CREAM[1]);
    line(im, 3, 8, 3, 4, 0);
    line(im, 3, 4, 8, 4, 0);
    line(im, 8, 4, 8, 7, 0);
    im.set(6, 8, 0);
  }),
  icon('night_parcel', (im) => {
    im.rect(1, 3, 10, 10, WOOD[2]);
    im.rect(1, 3, 10, 4, WOOD[3]);
    im.rect(5, 3, 6, 10, CREAM[2]);
    im.rect(1, 6, 10, 6, CREAM[2]);
    im.rect(4, 1, 5, 2, CREAM[3]);
    im.rect(7, 1, 8, 2, CREAM[3]);
  }),
  icon('walk_plank', (im) => {
    for (let k = 0; k < 9; k++) im.rect(k, 9 - k, k + 2, 11 - k, k % 3 === 0 ? DEEP[1] : DEEP[2]);
    line(im, 1, 9, 9, 1, WOOD[3]);
    im.set(2, 10, METAL[3]);
    im.set(9, 3, METAL[3]);
  }),
  icon('last_cure', (im) => {
    im.rect(4, 0, 7, 1, WOOD[2]);
    im.rect(4, 2, 7, 4, METAL[3]);
    im.rect(3, 5, 8, 10, ROSE[2]);
    im.rect(3, 5, 8, 6, GOLD[3]);
    im.rect(4, 7, 4, 9, 3);
  }),
  icon('peat_ring', (im) => {
    im.rect(3, 3, 8, 4, DEEP[1]);
    im.rect(2, 4, 3, 9, DEEP[1]);
    im.rect(8, 4, 9, 9, DEEP[0]);
    im.rect(3, 9, 8, 10, DEEP[0]);
    line(im, 4, 3, 7, 3, METAL[3]);
    im.set(2, 6, METAL[2]);
  }),
  icon('hand_bell', (im) => {
    im.rect(5, 0, 6, 4, WOOD[2]);
    im.rect(4, 4, 7, 5, GOLD[1]);
    im.rect(3, 6, 8, 8, GOLD[2]);
    im.rect(2, 9, 9, 9, GOLD[3]);
    im.rect(5, 10, 6, 11, METAL[1]);
    im.set(4, 6, GOLD[3]);
  }),
  icon('grey_cloak', (im) => {
    im.rect(4, 0, 7, 2, STONE[1]);
    im.rect(3, 2, 8, 6, STONE[2]);
    im.rect(2, 6, 9, 10, STONE[2]);
    im.rect(5, 3, 6, 10, STONE[0]);
    im.rect(2, 10, 9, 11, STONE[1]);
    im.rect(3, 3, 3, 9, STONE[3]);
  }),
  icon('candle_hat', (im) => {
    im.rect(0, 9, 11, 10, WOOD[1]);
    im.rect(3, 5, 8, 9, WOOD[2]);
    im.rect(3, 8, 8, 8, VIOLET[1]);
    im.rect(5, 2, 6, 4, CREAM[3]);
    im.set(5, 1, GOLD[3]);
    im.set(6, 0, FIRE[2]);
    im.set(6, 1, GOLD[3]);
  }),
  icon('cloudberry', (im) => {
    im.rect(3, 4, 8, 9, FIRE[2]);
    im.rect(4, 3, 7, 10, FIRE[2]);
    for (const [x, y] of [
      [4, 4],
      [7, 5],
      [5, 7],
      [8, 8],
    ] as const)
      im.rect(x, y, x, y, FIRE[3]);
    at(im, FIRE[1], [
      [6, 5],
      [4, 8],
      [7, 9],
      [3, 6],
    ]);
    im.rect(2, 1, 9, 2, LEAF[2]);
    im.rect(5, 0, 6, 1, LEAF[1]);
  }),
  icon('moonwort', (im) => {
    line(im, 5, 11, 5, 0, VIOLET[3]);
    for (const y of [2, 5, 8]) {
      im.rect(1, y, 4, y + 1, WATER[3]);
      im.rect(6, y, 9, y + 1, VIOLET[3]);
      im.set(1, y + 1, null);
      im.set(9, y + 1, null);
      im.set(2, y, 3);
      im.set(8, y, 3);
    }
  }),
  icon('hexcap', (im) => {
    im.rect(1, 3, 10, 6, VIOLET[1]);
    im.rect(3, 1, 8, 2, VIOLET[2]);
    im.rect(1, 6, 10, 6, VIOLET[0]);
    im.rect(2, 7, 9, 7, CREAM[3]);
    at(im, LEAF[3], [
      [3, 3],
      [6, 2],
      [8, 4],
      [5, 5],
    ]);
    im.rect(4, 8, 7, 11, 3);
    im.rect(7, 8, 7, 11, STONE[3]);
  }),
  icon('candlefly', (im) => {
    im.rect(5, 2, 6, 5, WOOD[1]);
    im.rect(4, 6, 7, 10, FIRE[3]);
    im.rect(5, 7, 6, 9, 3);
    im.rect(0, 2, 3, 4, STONE[3]);
    im.rect(8, 2, 11, 4, STONE[3]);
    im.rect(1, 5, 3, 6, STONE[2]);
    im.rect(8, 5, 10, 6, STONE[2]);
    im.set(4, 0, WOOD[1]);
    im.set(7, 0, WOOD[1]);
  }),
  icon('candlefly_jar', (im) => {
    im.rect(2, 0, 9, 1, WOOD[2]);
    im.rect(1, 2, 10, 11, WATER[1]);
    im.rect(2, 3, 9, 10, 1);
    im.rect(1, 2, 1, 10, WATER[3]);
    for (const [x, y] of [
      [3, 4],
      [7, 3],
      [5, 6],
      [8, 7],
      [3, 9],
    ] as const) {
      im.rect(x, y, x + 1, y + 1, FIRE[3]);
      im.set(x, y, 3);
    }
  }),
  // ---- Dishes whose template is full (`HAND_DRAWN_DISHES`)
  icon('eel_pie', (im) => {
    // A long dish with a crust plait and the eel's head looking out at the end.
    im.rect(0, 6, 11, 10, STONE[2]);
    im.rect(1, 10, 10, 11, STONE[1]);
    im.rect(0, 4, 9, 7, GOLD[2]);
    im.rect(1, 3, 8, 4, GOLD[3]);
    for (const x of [1, 3, 5, 7]) line(im, x, 7, x + 2, 4, WOOD[2]);
    im.rect(9, 2, 11, 5, LEAF[1]);
    im.set(10, 3, 3);
  }),
  icon('pike_dumplings', (im) => {
    // Four pale dumplings in a dark broth, seen from above.
    im.rect(2, 0, 9, 11, WOOD[1]);
    im.rect(0, 2, 11, 9, WOOD[1]);
    im.rect(2, 2, 9, 9, LEAF[0]);
    for (const [x, y] of [
      [2, 2],
      [6, 3],
      [3, 6],
      [7, 7],
    ] as const) {
      im.rect(x, y, x + 2, y + 2, CREAM[3]);
      im.set(x, y, 3);
      im.set(x + 2, y + 2, CREAM[2]);
    }
  }),
  icon('cloudberry_tart', (im) => {
    // One slice, point down, berries along the crust.
    im.rect(0, 0, 11, 2, GOLD[1]);
    for (let y = 3; y < 11; y++) {
      const w = Math.round((11 - y) / 1.6);
      im.rect(5 - w, y, 6 + w, y, y < 9 ? FIRE[2] : GOLD[2]);
    }
    at(im, FIRE[3], [
      [3, 4],
      [6, 4],
      [8, 5],
      [5, 6],
      [6, 8],
    ]);
    at(im, 3, [
      [4, 5],
      [7, 6],
    ]);
    im.rect(1, 0, 10, 0, GOLD[3]);
  }),
  // ---- The shallows
  icon('fish_mudfish', (im) => {
    // A brown lump of a fish: all belly, a small round tail.
    im.rect(1, 4, 8, 9, WOOD[1]);
    im.rect(2, 3, 7, 4, WOOD[0]);
    im.rect(2, 8, 7, 10, WOOD[3]);
    im.rect(9, 5, 10, 8, WOOD[2]);
    at(im, WOOD[0], [
      [4, 6],
      [6, 5],
      [7, 7],
    ]);
    im.set(2, 5, 3);
  }),
  icon('fish_loach', (im) => {
    // A whiskered finger, bent, banded dark and pale.
    for (let x = 1; x < 10; x++) {
      const y = 3 + Math.round(Math.sin(x / 2) * 1.5);
      im.rect(x, y, x, y + 2, x % 3 === 0 ? WOOD[0] : GOLD[2]);
    }
    im.rect(10, 1, 11, 5, GOLD[1]);
    at(im, WOOD[2], [
      [0, 6],
      [1, 7],
      [2, 8],
    ]);
  }),
  icon('fish_lamprey', (im) => {
    // Coiled, with its round mouth open to the viewer.
    im.rect(1, 1, 5, 5, DEEP[2]);
    im.rect(2, 2, 4, 4, ROSE[1]);
    im.set(3, 3, 0);
    at(im, 3, [
      [2, 2],
      [4, 2],
      [2, 4],
      [4, 4],
    ]);
    im.rect(4, 5, 6, 8, DEEP[1]);
    im.rect(6, 8, 10, 10, DEEP[1]);
    im.rect(9, 4, 10, 8, DEEP[2]);
    im.set(6, 9, DEEP[3]);
    im.set(8, 9, DEEP[3]);
  }),
  icon('fish_fen_eel', (im) => {
    // Olive, in one long S, with a pale belly.
    im.rect(1, 1, 8, 2, LEAF[1]);
    im.rect(8, 2, 9, 5, LEAF[1]);
    im.rect(2, 5, 9, 6, LEAF[1]);
    im.rect(1, 6, 2, 9, LEAF[1]);
    im.rect(2, 9, 10, 10, LEAF[1]);
    im.rect(2, 3, 7, 3, CREAM[3]);
    im.rect(3, 7, 9, 7, CREAM[3]);
    im.set(11, 9, LEAF[2]);
    im.set(2, 1, 3);
  }),
  icon('fish_reed_pike', (im) => {
    // Long and straight up and down like a stem, barred, jaws at the top.
    im.rect(5, 0, 6, 2, LEAF[3]);
    im.rect(4, 2, 7, 9, LEAF[2]);
    im.rect(4, 2, 4, 9, LEAF[3]);
    for (const y of [3, 5, 7, 9]) im.rect(5, y, 7, y, LEAF[0]);
    im.rect(8, 6, 9, 8, FIRE[1]);
    im.rect(3, 10, 8, 11, FIRE[1]);
    im.rect(5, 10, 6, 10, LEAF[1]);
    im.set(5, 2, 0);
  }),
  icon('fish_lantern_bream', (im) => {
    // Tall and flat as a plate, gold, lit from inside.
    im.rect(3, 1, 7, 10, GOLD[2]);
    im.rect(2, 3, 8, 8, GOLD[2]);
    im.rect(4, 4, 6, 7, FIRE[3]);
    im.rect(5, 5, 5, 6, 3);
    im.rect(9, 2, 11, 3, GOLD[1]);
    im.rect(9, 8, 11, 9, GOLD[1]);
    im.rect(9, 4, 9, 7, GOLD[1]);
    im.set(3, 4, 0);
  }),
  // ---- The deep pools
  icon('fish_black_tench', (im) => {
    im.rect(1, 3, 8, 8, 1);
    im.rect(2, 2, 7, 9, 16);
    im.rect(3, 3, 6, 4, 17);
    im.rect(2, 8, 6, 9, LEAF[0]);
    im.rect(9, 4, 11, 5, 16);
    im.rect(9, 7, 11, 8, 16);
    im.rect(9, 5, 10, 7, 1);
    im.set(2, 5, FIRE[2]);
  }),
  icon('fish_bowfin', (im) => {
    // The fin runs the whole back, and a spot on the tail watches behind it.
    im.rect(1, 6, 10, 9, LEAF[0]);
    im.rect(1, 9, 9, 10, LEAF[2]);
    for (let x = 2; x < 10; x++) im.rect(x, x % 2 === 0 ? 2 : 3, x, 5, LEAF[1]);
    im.rect(10, 5, 11, 10, LEAF[1]);
    im.set(10, 7, 0);
    im.set(11, 7, FIRE[2]);
    im.set(1, 7, 3);
  }),
  icon('fish_walking_catfish', (im) => {
    // Head on and up on its fins, four long whiskers.
    im.rect(3, 2, 8, 6, STONE[1]);
    im.rect(4, 1, 7, 2, STONE[2]);
    im.rect(4, 6, 7, 8, CREAM[2]);
    im.rect(4, 5, 7, 5, 0);
    im.set(4, 3, FIRE[3]);
    im.set(7, 3, FIRE[3]);
    line(im, 3, 5, 0, 3, STONE[3]);
    line(im, 8, 5, 11, 3, STONE[3]);
    line(im, 3, 6, 0, 8, STONE[3]);
    line(im, 8, 6, 11, 8, STONE[3]);
    line(im, 4, 8, 2, 11, STONE[0]);
    line(im, 7, 8, 9, 11, STONE[0]);
  }),
  icon('fish_swamp_gar', (im) => {
    // All jaw, on the slant, in scales like slates.
    for (let i = 0; i < 6; i++) {
      im.rect(5 + i, 5 + i, 6 + i, 7 + i, i % 2 ? STONE[2] : METAL[2]);
      im.set(5 + i, 8 + i, STONE[0]);
    }
    line(im, 0, 0, 5, 5, METAL[3]);
    line(im, 1, 0, 6, 5, METAL[1]);
    at(im, 3, [
      [1, 2],
      [3, 4],
      [3, 1],
      [5, 3],
    ]);
    im.rect(9, 10, 11, 11, STONE[1]);
    im.set(6, 6, 0);
  }),
  icon('fish_blind_carp', (im) => {
    im.rect(2, 4, 8, 8, 2);
    im.rect(3, 3, 7, 9, 3);
    im.rect(3, 8, 7, 9, ROSE[3]);
    im.rect(9, 3, 11, 9, ROSE[3]);
    im.rect(10, 5, 11, 7, 2);
    im.rect(4, 1, 6, 2, ROSE[3]);
    at(im, STONE[3], [
      [5, 5],
      [7, 6],
      [6, 7],
      [4, 6],
    ]);
    im.set(3, 5, WATER[3]);
  }),
  icon('the_abbot', (im) => {
    // A broad bald head from above, a ring of white whiskers, and a long dark body behind.
    im.rect(2, 0, 9, 5, DEEP[1]);
    im.rect(3, 0, 8, 2, DEEP[3]);
    im.rect(4, 5, 7, 11, DEEP[1]);
    im.rect(5, 5, 5, 10, DEEP[2]);
    im.set(3, 3, FIRE[3]);
    im.set(8, 3, FIRE[3]);
    for (const [x0, y0, x1, y1] of [
      [2, 4, 0, 7],
      [9, 4, 11, 7],
      [3, 6, 1, 10],
      [8, 6, 10, 10],
    ] as const)
      line(im, x0, y0, x1, y1, 3);
  }),
];
