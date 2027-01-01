import { blade, box, disc, line } from '../draw';
import { rng, shadedEllipse, type Img, type Tones4 } from '../img';
import {
  BARK,
  BONE,
  BRICK,
  DARK,
  FLAME,
  FOOT,
  ICE,
  LEAF,
  METAL,
  MID,
  PALE,
  ROSE,
  SOOT,
  STONE,
  STRAW,
  VIOLET,
  WATER,
  WOOD,
  crag,
  gable,
  heap,
  hole,
  masonry,
  trunk,
  turf,
  type Ways,
} from './kit';

const WHITE: Tones4 = [2, 19, 31, PALE];
const GILT: Tones4 = [44, 45, 46, 47];
const STORM: Tones4 = [DARK, 16, 17, 27];
const HEDGE: Tones4 = [8, 8, 9, 10];

/** A white court front with a gilt band. */
function court(im: Img, seed: number, top = 10): void {
  masonry(im, 6, top + 3, 43, FOOT, WHITE, seed, 6);
  im.rect(4, top, 45, top + 3, WHITE[3]);
  im.rect(4, top + 3, 45, top + 3, GILT[1]);
  im.rect(4, top + 4, 45, top + 4, WHITE[0]);
}

/** Clipped green, square to the eye. */
function hedge(im: Img, x0: number, y0: number, x1: number, y1: number, seed: number): void {
  const r = rng(seed);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const k = y - y0 < 3 ? 2 : x > x1 - 3 ? 0 : 1;
      im.set(x, y, HEDGE[r() < 0.25 ? Math.min(3, k + 1) : r() < 0.2 ? Math.max(0, k - 1) : k]!);
    }
}

/** A lump of the ground that floats: white rock under grass, the underside in shadow. */
function adrift(im: Img, seed: number): void {
  crag(im, heap(23, 33, seed), WHITE, seed + 1);
  turf(im, LEAF, seed + 2);
}

export const CROWN_WAYS: Ways = {
  // The Pantry: a kitchen door, a ham, and a string of onions.
  cm1: (im) => {
    court(im, 901, 8);
    hole(im, 15, 23, { round: 0, rim: WOOD[1] });
    im.rect(33, 23, 39, FOOT, WOOD[2]);
    for (const x of [33, 36, 39]) im.rect(x, 23, x, FOOT, WOOD[0]);
    im.rect(33, 23, 39, 23, WOOD[3]);
    line(im, 12, 13, 12, 18, STRAW[1]);
    shadedEllipse(im, 12, 22, 3.5, 5, ROSE);
    for (let k = 0; k < 4; k++) disc(im, 7 + (k % 2), 17 + k * 4, 1.6, STRAW[2]);
  },
  // The Clockless Tower: a clock face with no hands on it.
  cm2: (im) => {
    masonry(im, 12, 12, 37, FOOT, WHITE, 911, 6);
    gable(im, 9, 40, 0, 12, [WATER[0], WATER[0], WATER[1], GILT[2]]);
    disc(im, 25, 20, 6, GILT[1]);
    disc(im, 25, 20, 5, PALE);
    for (let k = 0; k < 12; k += 3) {
      const a = (k / 12) * Math.PI * 2;
      im.set(Math.round(25 + Math.cos(a) * 4), Math.round(20 + Math.sin(a) * 4), DARK);
    }
    hole(im, 12, 15, { rim: GILT[2] });
  },
  // The Royal Kennels: a low gilt arch with a dish beside it.
  cm3: (im) => {
    court(im, 921, 15);
    hole(im, 18, 20, { rim: GILT[2] });
    for (const x of [8, 37]) {
      im.rect(x, 6, x + 4, 14, WHITE[2]);
      im.rect(x, 6, x, 14, WHITE[3]);
      shadedEllipse(im, x + 2, 5, 3, 3, GILT);
    }
    shadedEllipse(im, 41, 42, 6, 2.6, GILT);
    shadedEllipse(im, 41, 41, 4, 1.5, BARK);
    im.rect(20, 9, 29, 13, BONE[3]);
    im.rect(18, 8, 20, 10, BONE[3]);
    im.rect(29, 8, 31, 10, BONE[3]);
    im.rect(18, 12, 20, 14, BONE[3]);
    im.rect(29, 12, 31, 14, BONE[3]);
  },
  // The Hedge Maze: a gap in a clipped wall that is not quite as wide as it was.
  cm4: (im) => {
    hedge(im, 3, 12, 46, FOOT, 931);
    for (const x of [8, 42]) shadedEllipse(im, x, 8, 6, 6, [LEAF[0], LEAF[1], LEAF[1], LEAF[2]]);
    hole(im, 16, 27, { round: 9 });
    const r = rng(932);
    for (let y = 20; y < FOOT; y += 3)
      for (const s of [-1, 1]) {
        const n = 2 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++)
          im.set(MID + s * (8 - i) - (s > 0 ? 1 : 0), y + (i >> 1), LEAF[1 + (i % 2)]!);
      }
  },
  // The Seed Vault: a glass lantern of a house, and one pot by the door.
  cm5: (im) => {
    im.rect(8, 17, 41, FOOT, ICE[2]);
    for (let x = 8; x <= 41; x += 6) im.rect(x, 17, x, FOOT, WHITE[3]);
    for (let y = 17; y <= FOOT; y += 9) im.rect(8, y, 41, y, WHITE[3]);
    for (let k = 0; k < 5; k++) line(im, 10 + k * 6, 25, 13 + k * 6, 19, PALE);
    gable(im, 5, 44, 3, 17, [ICE[0], ICE[1], ICE[2], PALE]);
    im.rect(24, 3, 25, 17, GILT[2]);
    im.rect(8, 40, 41, FOOT, WHITE[1]);
    hole(im, 13, 20, { rim: GILT[2] });
    box(im, 37, 38, 8, 8, 2, BRICK);
    for (const l of [-3, 0, 3]) blade(im, 41, 28 + Math.abs(l), 38, LEAF[2], l);
  },
  // Hollow Trunk: a white tree, its bark peeling, sap run down and set.
  cm6: (im) => {
    trunk(im, 13, 0, [BONE[1], BONE[2], BONE[3], PALE], 951);
    for (let x = 10; x < 41; x++) im.rect(x, 0, x, 1 + ((x * 5) % 7), null);
    hole(im, 13, 21, { rim: BONE[1] });
    for (const [x, y, n] of [
      [15, 12, 15],
      [33, 6, 20],
      [29, 9, 8],
    ] as const) {
      im.rect(x, y, x + 1, y + n, STRAW[2]);
      im.set(x, y + n + 1, STRAW[3]);
    }
  },
  // The Charcoal Pit: a smoking heap under turf, and a rake.
  cm7: (im) => {
    crag(im, heap(22, 29, 961), [DARK, SOOT, STONE[0], STONE[1]], 962, 5);
    turf(im, LEAF, 963, 6, 20);
    hole(im, 14, 17, { rim: FLAME[0] });
    im.rect(20, 42, 29, 44, FLAME[1]);
    im.rect(22, 43, 27, 43, FLAME[3]);
    for (const [x, y] of [
      [28, 13],
      [25, 8],
      [29, 3],
    ] as const)
      shadedEllipse(im, x, y, 3.6, 2.2, STONE);
    line(im, 42, 14, 38, FOOT, WOOD[2]);
    line(im, 43, 14, 39, FOOT, WOOD[1]);
    im.rect(38, 12, 47, 13, METAL[1]);
    for (let x = 38; x < 48; x += 2) im.rect(x, 9, x, 12, METAL[1]);
  },
  // One Room, Adrift: a front door with no house on it, on a lump of its own ground.
  cm8: (im) => {
    adrift(im, 971);
    im.rect(13, 9, 36, FOOT, ROSE[1]);
    im.rect(13, 9, 36, 10, WHITE[3]);
    for (let x = 15; x < 36; x += 4) im.rect(x, 11, x, FOOT, ROSE[2]);
    hole(im, 13, 25, { round: 0, rim: GILT[2] });
    im.rect(15, 15, 16, 18, PALE);
    im.rect(20, 13, 30, 16, WHITE[3]);
    im.rect(24, 14, 26, 15, GILT[1]);
  },
  // The Lost Stair: three steps, a gap, and the rest of it further up.
  cm9: (im) => {
    adrift(im, 981);
    hole(im, 16, 25, { rim: WHITE[3], round: 8 });
    for (const [x, y, w] of [
      [18, 43, 14],
      [20, 39, 11],
      [26, 32, 8],
      [34, 15, 9],
      [40, 7, 8],
    ] as const) {
      im.rect(x, y, x + w, y + 1, WHITE[3]);
      im.rect(x, y + 2, x + w, y + 2, WHITE[0]);
    }
  },
  // The Rod and the Kite: storm rock split down the middle, an iron rod stuck in it.
  cm10: (im) => {
    crag(im, heap(23, 34, 991), STORM, 992);
    hole(im, 14, 21, { rim: VIOLET[2] });
    im.rect(34, 0, 35, 22, METAL[2]);
    im.rect(33, 0, 36, 1, GILT[2]);
    for (const [a, b, c, d] of [
      [31, 2, 27, 7],
      [27, 7, 30, 9],
      [30, 9, 25, 16],
    ] as const)
      line(im, a, b, c, d, STRAW[3]);
    for (let k = 0; k < 5; k++) im.rect(9 - k, 4 + k, 9 + k, 4 + k, FLAME[1]);
    for (let k = 0; k < 6; k++) im.rect(4 + k, 9 + k, 14 - k, 9 + k, FLAME[2]);
    line(im, 9, 15, 13, 25, PALE);
  },
  // The Mint: a small gold door in a great deal of wall.
  cm12: (im) => {
    masonry(im, 4, 6, 45, FOOT, GILT, 995, 7);
    im.rect(2, 3, 47, 6, GILT[3]);
    im.rect(2, 7, 47, 7, GILT[0]);
    hole(im, 12, 19, { round: 0, rim: WHITE[3] });
    for (const x of [12, 36]) {
      disc(im, x, 21, 5, GILT[0]);
      disc(im, x, 21, 4, GILT[3]);
      im.rect(x - 1, 19, x + 1, 23, GILT[1]);
    }
    im.rect(19, 13, 30, 20, GILT[1]);
    im.rect(21, 15, 28, 15, GILT[3]);
    im.rect(21, 18, 28, 18, GILT[3]);
  },
};
