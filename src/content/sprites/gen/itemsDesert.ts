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

/** Bag icons of what the Glass Desert grows and what swims in its wells and under its salt (POW-M9-06). */
const at = (im: Img, c: number, pts: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

/** A plate on a chain, with what it is about cut in the middle. Each of the four is its own stuff. */
const ruleSign = (im: Img, stuff: readonly number[]): void => {
  line(im, 2, 3, 5, 0, METAL[1]);
  line(im, 9, 3, 6, 0, METAL[1]);
  im.rect(0, 3, 11, 10, stuff[1]!);
  im.rect(0, 3, 11, 3, stuff[3]!);
  im.rect(0, 4, 0, 10, stuff[2]!);
  im.rect(0, 10, 11, 10, stuff[0]!);
};

export const DESERT_ICONS: readonly SpriteDef[] = [
  // The House of Rules' signs, and a plank (POW-M9-07 part A).
  icon('rule_fall', (im) => {
    ruleSign(im, GOLD);
    line(im, 6, 5, 6, 8, 0);
    at(im, 0, [
      [5, 7],
      [7, 7],
      [4, 9],
      [8, 9],
    ]);
  }),
  icon('rule_small', (im) => {
    ruleSign(im, WOOD);
    im.rect(5, 7, 6, 9, 0);
    im.set(5, 6, 0);
    at(im, 0, [
      [2, 5],
      [9, 5],
    ]);
  }),
  icon('rule_speak', (im) => {
    ruleSign(im, METAL);
    im.rect(2, 6, 4, 8, 0);
    at(im, 0, [
      [6, 5],
      [7, 7],
      [6, 9],
      [9, 5],
      [10, 7],
      [9, 9],
    ]);
  }),
  icon('rule_quiet', (im) => {
    ruleSign(im, STONE);
    im.rect(3, 7, 8, 7, 0);
    im.rect(5, 5, 5, 9, 0);
    im.set(6, 9, 0);
  }),
  icon('gd_plank', (im) => {
    im.rect(0, 4, 11, 8, WOOD[2]);
    im.rect(0, 4, 11, 4, WOOD[3]);
    im.rect(0, 8, 11, 8, WOOD[0]);
    im.rect(3, 6, 7, 6, WOOD[1]);
    at(im, METAL[2], [
      [1, 5],
      [1, 7],
      [10, 5],
      [10, 7],
    ]);
  }),
  // Three dishes the drawn-to-pattern icons could not tell apart from older ones.
  icon('salt_baked_bream', (im) => {
    // A fish-shaped crust of salt, cracked open along the back.
    im.rect(2, 4, 8, 9, 3);
    im.rect(1, 5, 9, 8, 3);
    im.rect(3, 9, 8, 9, STONE[3]);
    im.rect(10, 3, 11, 10, 3);
    im.rect(10, 5, 10, 8, STONE[3]);
    im.rect(3, 5, 8, 6, FIRE[2]);
    at(im, FIRE[1], [
      [4, 7],
      [6, 7],
      [8, 5],
    ]);
    im.set(2, 6, 0);
    line(im, 5, 2, 6, 0, STONE[3]);
  }),
  icon('pupfish_crisps', (im) => {
    // A paper cone of tiny blue fish, tails up.
    for (const [x, y] of [
      [2, 1],
      [5, 0],
      [8, 1],
      [3, 3],
      [6, 2],
    ] as const) {
      im.rect(x, y, x + 1, y + 3, WATER[2]);
      im.set(x, y, WATER[3]);
      im.set(x + 1, y + 3, GOLD[2]);
    }
    for (let y = 5; y < 12; y++) {
      const w = Math.round((11 - y) * 0.75);
      im.rect(6 - w, y, 5 + w, y, CREAM[2]);
      im.set(6 - w, y, CREAM[3]);
      im.set(5 + w, y, CREAM[1]);
    }
    im.rect(1, 5, 10, 5, ROSE[2]);
  }),
  icon('barb_skewers', (im) => {
    // Two sticks crossed over a coal, a whole red barb on each.
    line(im, 0, 11, 10, 1, WOOD[1]);
    line(im, 11, 11, 1, 1, WOOD[1]);
    im.rect(6, 2, 9, 4, FIRE[2]);
    im.rect(2, 2, 5, 4, FIRE[1]);
    im.rect(2, 2, 4, 2, GOLD[2]);
    im.rect(7, 2, 9, 2, GOLD[3]);
    at(im, 0, [
      [3, 3],
      [8, 3],
    ]);
    im.rect(4, 9, 7, 11, METAL[0]);
    im.rect(5, 9, 6, 10, FIRE[2]);
  }),
  icon('water_bowl', (im) => {
    // A wide clay bowl seen from a little above, with the sky in it.
    im.rect(1, 3, 10, 6, FIRE[1]);
    im.rect(2, 2, 9, 7, FIRE[1]);
    im.rect(2, 3, 9, 5, WATER[2]);
    im.rect(3, 3, 5, 3, WATER[3]);
    im.rect(2, 7, 9, 8, FIRE[0]);
    im.rect(3, 9, 8, 9, FIRE[0]);
    im.rect(4, 10, 7, 10, WOOD[0]);
    im.rect(1, 3, 1, 5, FIRE[2]);
    im.set(7, 4, 3);
  }),
  icon('dune_date', (im) => {
    // Five dates still on the stalk.
    line(im, 6, 0, 5, 4, GOLD[1]);
    for (const [x, y] of [
      [1, 3],
      [7, 3],
      [4, 5],
      [1, 7],
      [7, 7],
    ] as const) {
      im.rect(x, y, x + 2, y + 3, WOOD[1]);
      im.rect(x, y, x, y + 2, WOOD[2]);
      im.set(x + 2, y + 3, WOOD[0]);
    }
    line(im, 2, 3, 6, 2, GOLD[1]);
    line(im, 6, 2, 8, 3, GOLD[1]);
  }),
  icon('cactus_fig', (im) => {
    // One rose fruit cut in half beside a whole one.
    im.rect(0, 4, 4, 10, ROSE[1]);
    im.rect(1, 3, 3, 10, ROSE[1]);
    im.rect(1, 4, 1, 8, ROSE[2]);
    at(im, LEAF[2], [
      [1, 2],
      [3, 2],
      [2, 5],
    ]);
    im.rect(6, 3, 11, 9, ROSE[1]);
    im.rect(7, 4, 10, 8, FIRE[1]);
    im.rect(7, 4, 10, 4, ROSE[3]);
    at(im, 0, [
      [8, 5],
      [10, 6],
      [8, 7],
      [9, 8],
    ]);
  }),
  icon('night_bloom', (im) => {
    // A white wheel of petals seen full on, violet behind them.
    im.rect(1, 1, 10, 9, VIOLET[3]);
    for (const [x, y] of [
      [1, 1],
      [10, 1],
      [1, 9],
      [10, 9],
    ] as const)
      im.set(x, y, null);
    line(im, 5, 0, 5, 10, 3);
    line(im, 6, 0, 6, 10, 3);
    line(im, 0, 5, 11, 5, 3);
    line(im, 2, 2, 9, 9, 3);
    line(im, 9, 2, 2, 9, 3);
    im.rect(4, 4, 7, 6, GOLD[2]);
    im.rect(5, 5, 6, 5, FIRE[2]);
  }),
  icon('fish_pan_pupfish', (im) => {
    // Four of them in a palm of brine, blue as paint.
    im.rect(0, 7, 11, 10, METAL[3]);
    im.rect(1, 6, 10, 6, 3);
    for (const [x, y] of [
      [1, 1],
      [6, 0],
      [3, 4],
      [8, 4],
    ] as const) {
      im.rect(x, y, x + 2, y + 1, WATER[2]);
      im.set(x + 3, y, WATER[1]);
      im.set(x, y, WATER[3]);
    }
  }),
  icon('fish_salt_bream', (im) => {
    // Deep and flat, crusted white over its back.
    im.rect(1, 3, 8, 9, GOLD[1]);
    im.rect(2, 2, 7, 10, GOLD[1]);
    im.rect(2, 1, 8, 4, 3);
    im.rect(1, 3, 3, 4, METAL[3]);
    im.rect(9, 5, 9, 7, GOLD[1]);
    im.rect(10, 3, 11, 9, GOLD[0]);
    im.rect(3, 8, 6, 9, GOLD[3]);
    im.set(3, 6, 0);
  }),
  icon('fish_mirror_carp', (im) => {
    // A few scales as big as coins, each with the sky in it.
    im.rect(0, 4, 8, 9, STONE[1]);
    im.rect(1, 3, 7, 10, STONE[1]);
    for (const [x, y] of [
      [2, 4],
      [5, 5],
      [2, 7],
      [6, 8],
    ] as const) {
      im.rect(x, y, x + 1, y + 1, WATER[3]);
      im.set(x, y, 3);
    }
    im.rect(9, 5, 9, 8, STONE[1]);
    im.rect(10, 3, 11, 10, STONE[2]);
    im.set(1, 5, GOLD[3]);
  }),
  icon('fish_white_eel', (im) => {
    // Eyeless and white, wound in an S.
    im.rect(1, 1, 8, 2, 3);
    im.rect(8, 2, 9, 5, 3);
    im.rect(2, 5, 8, 6, 3);
    im.rect(1, 6, 2, 9, 3);
    im.rect(2, 9, 10, 10, 3);
    im.rect(1, 2, 7, 2, METAL[2]);
    im.rect(3, 6, 8, 6, METAL[2]);
    im.rect(3, 10, 9, 10, METAL[2]);
    im.set(11, 10, ROSE[3]);
    im.set(1, 1, ROSE[3]);
  }),
  icon('fish_crystal_gar', (im) => {
    // A long clear snout, a body of facets.
    im.rect(0, 6, 4, 6, VIOLET[3]);
    im.rect(0, 7, 4, 7, METAL[2]);
    im.rect(4, 4, 9, 8, VIOLET[3]);
    at(im, 3, [
      [5, 4],
      [7, 4],
      [6, 5],
      [8, 5],
      [5, 6],
      [7, 6],
    ]);
    at(im, VIOLET[1], [
      [6, 7],
      [8, 7],
      [9, 6],
      [7, 8],
      [5, 8],
    ]);
    im.rect(10, 2, 11, 10, VIOLET[2]);
    im.set(4, 5, 0);
  }),
  icon('fish_well_barb', (im) => {
    // Small, silver, two whiskers and a rust tail, hanging straight down.
    im.rect(4, 1, 7, 8, METAL[2]);
    im.rect(4, 1, 5, 7, METAL[3]);
    im.rect(3, 3, 3, 5, FIRE[2]);
    im.rect(8, 4, 8, 6, FIRE[2]);
    im.rect(3, 9, 8, 10, FIRE[1]);
    im.set(5, 8, FIRE[1]);
    im.set(4, 0, STONE[1]);
    im.set(7, 0, STONE[1]);
    im.set(5, 2, 0);
  }),
  icon('fish_oasis_tilapia', (im) => {
    // Green gold, barred, a fin like a comb all down its back.
    im.rect(1, 5, 8, 9, LEAF[2]);
    im.rect(2, 8, 7, 10, GOLD[3]);
    for (const x of [3, 5, 7]) im.rect(x, 5, x, 8, LEAF[1]);
    for (let x = 2; x < 9; x += 2) im.rect(x, 2, x, 4, LEAF[3]);
    im.rect(2, 4, 8, 4, LEAF[1]);
    im.rect(9, 6, 9, 8, LEAF[2]);
    im.rect(10, 4, 11, 10, FIRE[2]);
    im.set(2, 6, FIRE[1]);
  }),
  icon('fish_cistern_cat', (im) => {
    // Seen head on: a wide mouth, whiskers out to the edges, two small eyes.
    im.rect(2, 3, 9, 9, STONE[1]);
    im.rect(3, 2, 8, 10, STONE[1]);
    im.rect(3, 2, 8, 3, STONE[2]);
    im.rect(3, 7, 8, 7, 0);
    im.rect(4, 8, 7, 9, CREAM[3]);
    line(im, 2, 6, 0, 3, STONE[3]);
    line(im, 9, 6, 11, 3, STONE[3]);
    line(im, 2, 8, 0, 11, STONE[3]);
    line(im, 9, 8, 11, 11, STONE[3]);
    at(im, GOLD[3], [
      [4, 4],
      [7, 4],
    ]);
  }),
  icon('fish_sand_lungfish', (im) => {
    // Curled in the ball of dry mud it sleeps in.
    im.rect(1, 1, 10, 10, WOOD[1]);
    im.rect(0, 3, 11, 8, WOOD[1]);
    im.rect(2, 1, 8, 2, WOOD[2]);
    im.rect(3, 3, 8, 8, WOOD[0]);
    im.rect(3, 3, 7, 4, GOLD[1]);
    im.rect(7, 4, 8, 7, GOLD[1]);
    im.rect(4, 7, 7, 8, GOLD[1]);
    im.rect(4, 5, 5, 6, GOLD[2]);
    im.set(5, 6, 0);
    line(im, 9, 9, 11, 11, WOOD[0]);
  }),
  icon('grandmother_carp', (im) => {
    // Older than the well: gold gone white, long barbels, a ring somebody dropped round one of them.
    im.rect(1, 3, 8, 9, GOLD[3]);
    im.rect(2, 2, 7, 10, GOLD[3]);
    im.rect(2, 2, 7, 4, 3);
    at(im, GOLD[1], [
      [4, 5],
      [6, 6],
      [3, 7],
      [5, 8],
      [7, 8],
    ]);
    im.rect(9, 4, 9, 8, GOLD[2]);
    im.rect(10, 1, 11, 11, FIRE[2]);
    line(im, 1, 8, 0, 11, STONE[3]);
    im.rect(1, 11, 2, 11, GOLD[1]);
    im.set(2, 5, 0);
  }),
  // POW-M9-07 part B: what its requests hand over, and its hidden quests' rewards.
  icon('line_flag', (im) => {
    im.rect(1, 2, 10, 6, FIRE[2]);
    im.rect(1, 2, 10, 2, FIRE[3]);
    im.rect(8, 7, 10, 9, FIRE[1]);
    im.rect(3, 7, 5, 8, FIRE[1]);
    line(im, 0, 0, 0, 11, CREAM[2]);
    line(im, 1, 1, 11, 1, CREAM[2]);
  }),
  icon('wax_paper', (im) => {
    im.rect(1, 1, 8, 11, 31);
    at(im, STONE[2], [
      [3, 3],
      [4, 3],
      [6, 3],
      [3, 5],
      [5, 5],
      [3, 7],
      [4, 7],
      [6, 7],
    ]);
    im.rect(9, 6, 11, 7, METAL[0]);
    im.rect(8, 8, 9, 9, METAL[1]);
  }),
  icon('shade_cloth', (im) => {
    im.rect(1, 3, 10, 9, CREAM[2]);
    im.rect(1, 3, 10, 3, CREAM[3]);
    im.rect(1, 6, 10, 6, ROSE[2]);
    at(im, METAL[2], [
      [0, 2],
      [11, 2],
      [0, 10],
      [11, 10],
    ]);
    line(im, 6, 4, 6, 9, CREAM[1]);
  }),
  icon('survey_peg', (im) => {
    im.rect(4, 0, 7, 3, GOLD[2]);
    im.rect(4, 0, 7, 0, GOLD[3]);
    im.set(5, 2, WOOD[0]);
    im.rect(5, 4, 6, 9, GOLD[1]);
    im.rect(5, 10, 5, 11, GOLD[1]);
    im.rect(8, 2, 10, 4, FIRE[2]);
  }),
  icon('old_sheet', (im) => {
    im.rect(0, 1, 11, 10, CREAM[2]);
    im.rect(0, 1, 11, 1, CREAM[3]);
    im.rect(4, 1, 4, 10, CREAM[1]);
    im.rect(8, 1, 8, 10, CREAM[1]);
    line(im, 1, 8, 5, 4, WATER[1]);
    line(im, 5, 4, 7, 6, WATER[1]);
    im.rect(9, 7, 11, 9, 31);
    im.set(2, 3, FIRE[1]);
  }),
  icon('camel_bell', (im) => {
    im.rect(4, 0, 7, 1, WOOD[2]);
    im.rect(3, 2, 8, 9, GOLD[1]);
    im.rect(3, 2, 4, 9, GOLD[2]);
    im.rect(2, 9, 9, 9, GOLD[2]);
    im.rect(5, 10, 6, 11, METAL[1]);
    im.set(4, 3, GOLD[3]);
    im.rect(3, 6, 8, 6, WOOD[1]);
  }),
  icon('mirage_bead', (im) => {
    im.rect(3, 2, 8, 9, WATER[3]);
    im.rect(2, 3, 9, 8, WATER[3]);
    im.rect(3, 6, 8, 7, WATER[2]);
    im.rect(4, 7, 7, 8, WATER[1]);
    im.rect(4, 3, 5, 4, 31);
    im.rect(5, 0, 6, 1, STONE[2]);
  }),
  icon('paper_parasol', (im) => {
    im.rect(4, 0, 7, 1, FIRE[1]);
    im.rect(2, 2, 9, 3, FIRE[2]);
    im.rect(0, 4, 11, 5, FIRE[2]);
    im.rect(1, 4, 3, 4, CREAM[3]);
    im.rect(5, 3, 7, 3, CREAM[3]);
    im.rect(8, 4, 10, 4, CREAM[3]);
    im.rect(5, 6, 5, 11, WOOD[2]);
    im.set(6, 11, WOOD[1]);
  }),
];
