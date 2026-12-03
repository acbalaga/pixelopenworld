import type { Img } from './img';
import {
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  METAL,
  type Ramp,
  ROSE,
  RUST,
  STEEL,
  STONE,
  VIOLET,
  WATER,
  WOOD,
  disc,
  line,
} from './iconKit';

/**
 * The art of the forty-eight pieces POW-M6-13 adds (the first twelve are in `furniture.ts`). Each
 * drawing is made once at its footprint, 16 px a tile, feet on the bottom row, light from the top
 * left. Painters are shared by kind of piece, so a family reads as a family.
 */
export type Art = (im: Img, w: number, h: number) => void;

/** A bed: a frame, a sheet in `cover`, a pillow, and posts if there are any. */
const bed =
  (cover: Ramp, posts = false): Art =>
  (im, w, h) => {
    im.rect(1, 2, w - 2, h - 2, WOOD[1]);
    im.rect(2, 3, w - 3, h - 4, CREAM[2]);
    im.rect(2, 3, w - 3, 9, CREAM[3]);
    im.rect(2, 11, w - 3, h - 5, cover[2]);
    im.rect(2, 11, w - 3, 12, cover[3]);
    for (let x = 4; x < w - 3; x += 6) im.rect(x, 14, x + 2, h - 6, cover[1]);
    im.rect(1, h - 4, w - 2, h - 2, WOOD[2]);
    if (posts) {
      im.rect(1, 0, 3, h - 2, WOOD[3]);
      im.rect(w - 4, 0, w - 2, h - 2, WOOD[3]);
      im.rect(1, 0, w - 2, 1, ROSE[2]);
    }
  };

/** A box that opens: a lid band, a body, a clasp. Chests, seed boxes, pantries. */
const chest =
  (body: Ramp, tall = false): Art =>
  (im, w, h) => {
    const top = tall ? 2 : Math.max(4, h - 12);
    im.rect(2, top, w - 3, h - 2, body[2]);
    im.rect(2, top, w - 3, top + 2, body[3]);
    im.rect(2, h - 4, w - 3, h - 2, body[1]);
    im.rect(2, top + 5, w - 3, top + 5, body[1]);
    im.rect((w >> 1) - 1, top + 4, w >> 1, top + 7, GOLD[3]);
    if (tall) im.rect(3, top + 3, w - 4, top + 3, body[1]);
  };

/** A flat top on legs. Tables, desks, benches. */
const table =
  (top: Ramp, drawer = false): Art =>
  (im, w, h) => {
    const t = Math.max(3, h - 13);
    im.rect(1, t, w - 2, t + 3, top[3]);
    im.rect(1, t + 4, w - 2, t + 5, top[1]);
    im.rect(3, t + 6, 4, h - 2, WOOD[2]);
    im.rect(w - 5, t + 6, w - 4, h - 2, WOOD[2]);
    if (h > 20) {
      im.rect(3, t + 6, 4, h - 2, WOOD[2]);
      im.rect(1, t + 5, w - 2, t + 5, top[0]);
    }
    if (drawer) {
      im.rect(6, t + 6, w - 7, t + 9, WOOD[1]);
      im.set(w >> 1, t + 8, GOLD[3]);
    }
  };

/** A seat with a back, in `cloth` if upholstered. */
const seat =
  (frame: Ramp, cloth?: Ramp, rockers = false): Art =>
  (im, w, h) => {
    im.rect(3, 2, w - 4, 4, frame[3]);
    im.rect(3, 2, 4, h - 5, frame[2]);
    im.rect(w - 5, 2, w - 4, h - 5, frame[2]);
    im.rect(3, 8, w - 4, 10, cloth ? cloth[3] : frame[3]);
    im.rect(3, 11, w - 4, 12, cloth ? cloth[1] : frame[1]);
    if (cloth) im.rect(5, 4, w - 6, 7, cloth[2]);
    im.rect(4, 12, 5, h - 2, frame[2]);
    im.rect(w - 6, 12, w - 5, h - 2, frame[2]);
    if (rockers) im.rect(1, h - 2, w - 2, h - 1, frame[1]);
  };

/** A rug: a border, a field, a pattern. */
const rug =
  (border: Ramp, field: Ramp, mark: Ramp): Art =>
  (im, w, h) => {
    im.rect(1, 1, w - 2, h - 2, border[1]);
    im.rect(3, 3, w - 4, h - 4, field[3]);
    for (let y = 6; y < h - 5; y += 4) line(im, 5, y, w - 6, y, mark[3]);
    for (let x = 2; x < w - 2; x += 4) {
      im.set(x, 2, mark[3]);
      im.set(x, h - 3, mark[3]);
    }
  };

/** A hanging on the wall row: a rod, a cloth in `a`, a stripe in `b`. */
const hanging =
  (a: Ramp, b: Ramp, pattern: 'vine' | 'stripe' | 'weave' | 'flag'): Art =>
  (im, w, h) => {
    im.rect(0, 0, w - 1, 1, WOOD[2]);
    if (pattern === 'flag') {
      im.rect(3, 2, w - 4, h - 5, a[2]);
      for (let k = 0; k < 4; k++) im.rect(3 + k, h - 5 + k, w - 4 - k, h - 5 + k, a[2]);
      im.rect(5, 4, w - 6, 6, b[3]);
      return;
    }
    im.rect(1, 2, w - 2, h - 2, a[2]);
    im.rect(1, 2, w - 2, 3, a[3]);
    if (pattern === 'stripe') for (let x = 3; x < w - 2; x += 4) im.rect(x, 4, x + 1, h - 3, b[3]);
    else if (pattern === 'vine') {
      for (let x = 3; x < w - 2; x += 6) line(im, x, 4, x + 2, h - 3, b[3]);
      for (let x = 5; x < w - 2; x += 6) im.set(x, 8, b[2]);
    } else {
      im.rect(3, 5, w - 4, h - 4, b[2]);
      for (let y = 6; y < h - 4; y += 3) line(im, 3, y, w - 4, y, a[3]);
    }
  };

const pot = (im: Img, x0: number, x1: number, h: number): void => {
  im.rect(x0 + 1, h - 7, x1 - 1, h - 2, RUST[1]);
  im.rect(x0, h - 8, x1, h - 8, RUST[2]);
  im.rect(x0 + 2, h - 3, x1 - 2, h - 2, RUST[0]);
};

export const FURNITURE_ART: Readonly<Record<string, Art>> = {
  oak_bed: bed(ROSE),
  quilted_bed: bed(VIOLET),
  four_poster: bed(WATER, true),
  big_chest: chest(WOOD),
  pantry: chest(WOOD, true),
  seed_box: chest(LEAF),
  cook_pot: (im, w, h) => {
    im.rect(3, h - 4, w - 4, h - 3, STONE[1]);
    im.rect(4, h - 12, w - 5, h - 4, METAL[1]);
    im.rect(3, h - 13, w - 4, h - 12, METAL[3]);
    im.rect(5, h - 15, w - 6, h - 13, FIRE[1]);
    im.rect(4, h - 3, 5, h - 1, FIRE[2]);
    im.rect(w - 6, h - 3, w - 5, h - 1, FIRE[2]);
  },
  oven: (im, w, h) => {
    im.rect(1, 3, w - 2, h - 2, STONE[2]);
    im.rect(1, 3, w - 2, 5, STONE[3]);
    im.rect(5, 8, w - 6, h - 4, METAL[0]);
    im.rect(7, 10, w - 8, h - 6, FIRE[1]);
    im.rect(9, 12, w - 10, h - 7, FIRE[3]);
    im.rect(w - 6, 1, w - 3, 3, METAL[1]);
  },
  workbench: (im, w, h) => {
    im.rect(0, 0, w - 1, 2, STEEL[2]);
    for (const x of [2, 6, 10]) im.rect(x, 3, x + 1, 5, STEEL[1]);
    im.rect(1, 4, w - 2, 7, WOOD[3]);
    im.rect(1, 8, w - 2, 9, WOOD[1]);
    im.rect(3, 10, 4, h - 2, WOOD[2]);
    im.rect(w - 5, 10, w - 4, h - 2, WOOD[2]);
    im.rect(5, 2, 8, 3, METAL[3]);
    line(im, w - 9, 3, w - 5, 3, METAL[2]);
  },
  loom: (im, w, h) => {
    im.rect(2, 1, 4, h - 2, WOOD[2]);
    im.rect(w - 5, 1, w - 3, h - 2, WOOD[2]);
    im.rect(2, 1, w - 3, 3, WOOD[3]);
    for (let x = 6; x < w - 5; x += 2) line(im, x, 4, x, h - 5, CREAM[3]);
    im.rect(6, h - 8, w - 7, h - 5, ROSE[2]);
  },
  small_anvil: (im, w, h) => {
    im.rect(2, h - 4, w - 3, h - 2, WOOD[1]);
    im.rect(4, h - 8, w - 5, h - 4, METAL[1]);
    im.rect(1, h - 12, w - 2, h - 8, METAL[2]);
    im.rect(1, h - 12, w - 2, h - 11, METAL[3]);
    im.rect(0, h - 11, 1, h - 10, METAL[2]);
  },
  alchemy_shelf: (im, w, h) => {
    im.rect(1, 2, w - 2, h - 2, WOOD[1]);
    for (const y of [10, 20]) im.rect(1, y, w - 2, y + 1, WOOD[3]);
    for (const [x, y, c] of [
      [3, 5, WATER],
      [8, 6, LEAF],
      [4, 14, ROSE],
      [9, 15, VIOLET],
      [5, 25, GOLD],
    ] as const) {
      im.rect(x, y, x + 2, y + 4, c[2]);
      im.rect(x, y, x + 2, y, c[3]);
    }
  },
  tinker_table: (im, w, h) => {
    im.rect(1, 4, w - 2, 7, WOOD[3]);
    im.rect(1, 8, w - 2, 9, WOOD[1]);
    im.rect(3, 10, 4, h - 2, WOOD[2]);
    im.rect(w - 5, 10, w - 4, h - 2, WOOD[2]);
    im.rect(1, 4, w - 2, 7, METAL[3]);
    disc(im, 6, 2, 4, GOLD);
    disc(im, w - 8, 1, 3, STEEL);
    im.rect(w - 9, 0, w - 8, 3, METAL[2]);
  },
  bench: (im, w, h) => {
    im.rect(0, h - 10, w - 1, h - 6, ROSE[3]);
    im.rect(0, h - 6, w - 1, h - 5, ROSE[1]);
    im.rect(1, h - 5, 3, h - 1, WOOD[1]);
    im.rect(w - 4, h - 5, w - 2, h - 1, WOOD[1]);
    im.rect(0, h - 12, w - 1, h - 11, WOOD[3]);
  },
  chair: seat(WOOD),
  armchair: seat(WOOD, VIOLET),
  rocking_chair: (im, w, h) => {
    im.rect(3, 0, w - 4, 2, WOOD[3]);
    im.rect(3, 0, 5, h - 6, ROSE[2]);
    im.rect(w - 6, 0, w - 4, h - 6, ROSE[2]);
    im.rect(3, h - 12, w - 4, h - 9, ROSE[3]);
    im.rect(0, h - 5, w - 1, h - 3, WOOD[1]);
    im.rect(1, h - 2, w - 2, h - 1, WOOD[3]);
  },
  dining_table: table(WOOD),
  desk: (im, w, h) => {
    im.rect(0, 2, w - 1, 6, LEAF[3]);
    im.rect(0, 7, w - 1, 8, WOOD[1]);
    im.rect(1, 9, 9, h - 2, WOOD[2]);
    im.rect(w - 10, 9, w - 2, h - 2, WOOD[2]);
    for (const x of [3, w - 8]) {
      im.rect(x, 11, x + 4, 13, WOOD[1]);
      im.rect(x, 16, x + 4, 18, WOOD[1]);
      im.set(x + 2, 12, GOLD[3]);
      im.set(x + 2, 17, GOLD[3]);
    }
  },
  side_table: table(WOOD),
  tea_table: table(CREAM),
  oil_lamp: (im, w, h) => {
    im.rect(4, h - 5, w - 5, h - 2, GOLD[1]);
    im.rect(6, h - 9, w - 7, h - 5, GOLD[2]);
    im.rect(5, h - 12, w - 6, h - 9, CREAM[3]);
    im.rect(7, h - 15, w - 8, h - 12, FIRE[2]);
  },
  chandelier: (im, w) => {
    im.rect(1, 0, w - 2, 1, METAL[1]);
    im.rect((w >> 1) - 1, 0, w >> 1, 4, METAL[2]);
    im.rect(2, 5, w - 3, 6, GOLD[1]);
    for (let x = 4; x < w - 3; x += 6) {
      im.rect(x, 7, x + 1, 9, CREAM[3]);
      im.rect(x, 6, x + 1, 6, FIRE[2]);
    }
    im.rect(1, 4, 2, 5, GOLD[2]);
    im.rect(w - 3, 4, w - 2, 5, GOLD[2]);
  },
  fireplace: (im, w, h) => {
    im.rect(0, 2, w - 1, h - 1, STONE[2]);
    im.rect(0, 2, w - 1, 4, STONE[3]);
    im.rect(4, 7, w - 5, h - 1, STONE[0]);
    im.rect(6, 10, w - 7, h - 1, FIRE[1]);
    im.rect(9, 8, w - 10, h - 3, FIRE[2]);
    im.rect(12, 10, w - 13, h - 5, FIRE[3]);
    for (let x = 0; x < w; x += 8) im.rect(x, 5, x, 6, STONE[1]);
  },
  glowcap_jar: (im, w, h) => {
    im.rect(4, h - 12, w - 5, h - 2, WATER[3]);
    im.rect(5, h - 11, w - 6, h - 3, WATER[2]);
    im.rect(5, h - 14, w - 6, h - 12, WOOD[2]);
    disc(im, 7, h - 7, 3, GOLD);
    im.rect(6, h - 8, 8, h - 6, CREAM[3]);
  },
  trophy_stand: (im, w, h) => {
    im.rect(3, h - 4, w - 4, h - 2, WOOD[1]);
    im.rect(5, h - 12, w - 6, h - 4, WOOD[2]);
    im.rect(3, h - 14, w - 4, h - 12, GOLD[2]);
    im.rect(6, h - 17, w - 7, h - 14, GOLD[3]);
    im.set(w >> 1, h - 17, CREAM[3]);
  },
  fish_tank: (im, w, h) => {
    im.rect(1, 4, w - 2, h - 2, WATER[3]);
    im.rect(2, 5, w - 3, h - 4, WATER[1]);
    im.rect(2, 5, w - 3, 6, WATER[2]);
    im.rect(1, h - 4, w - 2, h - 2, WOOD[2]);
    im.rect(1, 3, w - 2, 4, WOOD[3]);
    im.rect(8, 11, 13, 13, GOLD[2]);
    im.rect(14, 12, 16, 12, GOLD[3]);
    im.rect(20, 9, 24, 10, FIRE[2]);
    im.rect(4, h - 6, w - 5, h - 5, STONE[2]);
  },
  bookshelf: (im, w, h) => {
    im.rect(1, 1, w - 2, h - 2, WOOD[2]);
    im.rect(2, 2, w - 3, h - 3, WOOD[0]);
    for (const y of [2, 8]) {
      im.rect(2, y + 5, w - 3, y + 6, WOOD[3]);
      let x = 3;
      for (const c of [ROSE, WATER, LEAF, VIOLET, GOLD, ROSE, WATER] as const) {
        if (x > w - 6) break;
        im.rect(x, y + 1, x + 2, y + 5, c[2]);
        im.rect(x, y + 1, x, y + 5, c[3]);
        x += 4;
      }
    }
  },
  weapon_rack: (im, w, h) => {
    im.rect(1, 2, 2, h - 2, WOOD[2]);
    im.rect(w - 3, 2, w - 2, h - 2, WOOD[2]);
    im.rect(1, 5, w - 2, 6, WOOD[3]);
    im.rect(1, 11, w - 2, 12, WOOD[3]);
    line(im, 6, 1, 9, 10, STEEL[2]);
    line(im, 14, 1, 16, 10, STEEL[1]);
    im.rect(21, 1, 22, 10, WOOD[3]);
    im.rect(20, 1, 23, 2, STEEL[2]);
  },
  banner: (im, w, h) => {
    im.rect(0, 0, w - 1, 1, WOOD[2]);
    im.rect(2, 2, w - 3, h - 5, ROSE[2]);
    for (let k = 0; k < 4; k++) im.rect(2 + k, h - 4 + k, w - 3 - k, h - 4 + k, ROSE[2]);
    im.rect(4, 5, w - 5, 6, GOLD[3]);
    im.rect(6, 7, w - 7, 10, GOLD[2]);
  },
  pedestal: (im, w, h) => {
    im.rect(2, h - 3, w - 3, h - 2, STONE[1]);
    im.rect(4, h - 11, w - 5, h - 3, STONE[2]);
    im.rect(3, h - 13, w - 4, h - 11, STONE[3]);
    disc(im, w >> 1, h - 17, 3, GOLD);
  },
  rug_green: rug(LEAF, LEAF, CREAM),
  rug_gold: rug(GOLD, GOLD, ROSE),
  wallpaper_vine: hanging(CREAM, LEAF, 'vine'),
  wallpaper_stripe: hanging(WATER, CREAM, 'stripe'),
  tapestry: hanging(VIOLET, GOLD, 'weave'),
  pennant: hanging(WATER, GOLD, 'flag'),
  potted_sunwort: (im, w, h) => {
    pot(im, 4, w - 5, h);
    line(im, 7, h - 9, 7, 3, LEAF[2]);
    disc(im, 7, 4, 2, GOLD);
    line(im, 7, h - 11, 4, h - 14, LEAF[2]);
    line(im, 7, h - 11, 10, h - 14, LEAF[2]);
  },
  flower_box: (im, w, h) => {
    im.rect(1, h - 7, w - 2, h - 2, WOOD[2]);
    im.rect(1, h - 7, w - 2, h - 6, WOOD[3]);
    for (let x = 4; x < w - 3; x += 5) {
      line(im, x, h - 8, x, h - 13, LEAF[2]);
      disc(im, x, h - 14, 1, x % 10 === 4 ? ROSE : GOLD);
    }
  },
  small_tree: (im, w, h) => {
    im.rect(7, 12, 8, h - 2, WOOD[1]);
    pot(im, 3, w - 4, h);
    disc(im, 8, 8, 7, LEAF);
    disc(im, 4, 12, 3, LEAF);
    disc(im, 12, 12, 3, LEAF);
  },
  hanging_basket: (im, w) => {
    line(im, 3, 0, 7, 5, METAL[1]);
    line(im, w - 4, 0, 8, 5, METAL[1]);
    im.rect(3, 6, w - 4, 10, WOOD[2]);
    im.rect(3, 6, w - 4, 7, WOOD[3]);
    for (const x of [4, 7, 10]) line(im, x, 6, x - 1, 13, LEAF[2]);
  },
  cactus: (im, w, h) => {
    pot(im, 4, w - 5, h);
    im.rect(6, 3, 9, h - 8, LEAF[2]);
    im.rect(6, 3, 7, h - 8, LEAF[3]);
    im.rect(3, 6, 5, 7, LEAF[2]);
    im.rect(3, 6, 4, 4, LEAF[2]);
    im.rect(10, 5, 12, 6, LEAF[2]);
    im.rect(11, 3, 12, 5, LEAF[2]);
    im.set(7, 4, ROSE[3]);
  },
  music_box: (im, w, h) => {
    im.rect(2, h - 9, w - 3, h - 2, WOOD[2]);
    im.rect(2, h - 11, w - 3, h - 9, WOOD[3]);
    im.rect(4, h - 7, w - 5, h - 5, GOLD[2]);
    im.rect(w - 5, h - 13, w - 4, h - 11, GOLD[3]);
    im.set(w >> 1, h - 12, ROSE[3]);
  },
  painting: (im, w, h) => {
    im.rect(0, 0, w - 1, h - 1, GOLD[2]);
    im.rect(2, 2, w - 3, h - 3, WATER[3]);
    im.rect(2, 8, w - 3, h - 3, LEAF[2]);
    im.rect(3, 6, 8, 8, LEAF[1]);
    disc(im, w - 8, 5, 2, GOLD);
  },
  globe: (im, w, h) => {
    im.rect(4, h - 3, w - 5, h - 2, WOOD[1]);
    im.rect(7, h - 6, 8, h - 3, WOOD[2]);
    disc(im, 7, h - 11, 5, WATER);
    im.rect(5, h - 13, 8, h - 11, LEAF[2]);
    im.rect(9, h - 10, 10, h - 8, LEAF[2]);
    line(im, 2, h - 15, 12, h - 7, GOLD[2]);
  },
  vase: (im, w, h) => {
    im.rect(5, h - 3, w - 6, h - 2, WATER[1]);
    im.rect(4, h - 9, w - 5, h - 3, WATER[2]);
    im.rect(4, h - 9, 5, h - 3, WATER[3]);
    im.rect(6, h - 12, w - 7, h - 9, WATER[2]);
    im.rect(5, h - 13, w - 6, h - 12, WATER[3]);
  },
  dried_flowers: (im, w, h) => {
    im.rect(5, h - 6, w - 6, h - 2, RUST[1]);
    for (const [x, c] of [
      [5, ROSE],
      [7, GOLD],
      [9, VIOLET],
    ] as const) {
      line(im, 7, h - 6, x, h - 14, LEAF[1]);
      disc(im, x, h - 15, 1, c);
    }
  },
  shop_counter: (im, w, h) => {
    im.rect(1, h - 9, w - 2, h - 2, WOOD[2]);
    im.rect(1, h - 10, w - 2, h - 9, WOOD[3]);
    im.rect(3, h - 7, w - 4, h - 3, WOOD[1]);
    for (let x = 2; x < w - 2; x += 4)
      im.rect(x, h - 13, x + 1, h - 10, x % 8 ? ROSE[2] : CREAM[2]);
    im.set(w >> 1, h - 11, GOLD[3]);
  },
  rocking_horse: (im, w, h) => {
    im.rect(1, h - 2, w - 2, h - 1, WOOD[1]);
    im.rect(4, h - 10, w - 5, h - 4, WOOD[3]);
    im.rect(w - 6, h - 14, w - 3, h - 9, WOOD[3]);
    im.rect(w - 4, h - 16, w - 3, h - 14, WOOD[2]);
    im.set(w - 5, h - 13, STONE[0]);
    im.rect(2, h - 12, 4, h - 9, CREAM[2]);
    im.rect(5, h - 4, 6, h - 2, WOOD[2]);
    im.rect(w - 8, h - 4, w - 7, h - 2, WOOD[2]);
  },
  // ---- The fair stall's six (POW-M6-10) ----
  bunting: (im, w) => {
    line(im, 1, 3, w - 2, 3, WOOD[1]);
    for (let x = 3; x < w - 3; x += 5) {
      const c = (x / 5) % 2 === 0 ? ROSE[2] : GOLD[2];
      im.rect(x, 4, x + 3, 5, c);
      im.rect(x + 1, 6, x + 2, 7, c);
      im.set(x + 1, 8, c);
    }
  },
  scarecrow: (im, w, h) => {
    im.rect(7, 5, 8, h - 2, WOOD[1]);
    im.rect(1, 12, w - 2, 14, WOOD[2]);
    disc(im, 8, 6, 3, GOLD);
    im.rect(4, 2, 12, 3, WOOD[3]);
    im.rect(6, 0, 10, 2, WOOD[2]);
    im.rect(5, 14, 11, 24, ROSE[1]);
    im.rect(5, 14, 7, 18, ROSE[2]);
    im.set(7, 5, STONE[0]);
    im.set(9, 5, STONE[0]);
  },
  harvest_wreath: (im) => {
    disc(im, 8, 8, 6, GOLD);
    disc(im, 8, 8, 3, LEAF);
    for (const [x, y] of [
      [3, 8],
      [13, 8],
      [8, 3],
      [8, 13],
    ] as const)
      im.rect(x, y, x + 1, y + 1, FIRE[2]);
    im.rect(7, 13, 9, 15, ROSE[2]);
  },
  lantern_string: (im, w) => {
    line(im, 1, 3, w - 2, 5, STEEL[1]);
    for (let x = 4; x < w - 3; x += 7) {
      const y = 4 + Math.floor((x * 2) / w);
      im.rect(x, y + 1, x + 3, y + 5, GOLD[2]);
      im.rect(x + 1, y + 2, x + 2, y + 4, FIRE[3]);
    }
  },
  hay_seat: (im, w, h) => {
    im.rect(1, 5, w - 2, h - 2, GOLD[2]);
    im.rect(1, 5, w - 2, 7, GOLD[3]);
    for (let y = 8; y < h - 2; y += 3) line(im, 2, y, w - 3, y, GOLD[1]);
    im.rect(1, 9, w - 2, 10, WOOD[2]);
    im.rect(1, 13, w - 2, 14, WOOD[2]);
  },
  pumpkin_lamp: (im) => {
    disc(im, 8, 10, 6, FIRE);
    im.rect(7, 2, 8, 5, LEAF[1]);
    im.rect(5, 8, 6, 9, GOLD[3]);
    im.rect(10, 8, 11, 9, GOLD[3]);
    im.rect(6, 12, 10, 12, GOLD[3]);
    im.set(7, 13, GOLD[3]);
    im.set(9, 13, GOLD[3]);
  },
};
