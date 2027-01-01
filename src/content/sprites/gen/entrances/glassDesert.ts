import { box, dots, line } from '../draw';
import { shadedEllipse, type Img } from '../img';
import {
  BONE,
  BRICK,
  DARK,
  FLAME,
  FOOT,
  METAL,
  MID,
  PALE,
  RED,
  ROSE,
  SALT,
  SAND,
  SOOT,
  STRAW,
  VIOLET,
  W,
  WATER,
  WOOD,
  crag,
  heap,
  hole,
  lantern,
  masonry,
  type Ways,
} from './kit';

/** Sand blown against the foot, either side of the door. */
function drifted(im: Img): void {
  shadedEllipse(im, 8, 44, 10, 5, SAND);
  shadedEllipse(im, 43, 44, 9, 4, SAND);
  im.rect(0, 46, W - 1, 47, null);
}

/** A front of the buried city: old pale stone between two columns, a carved band over the door. */
function oldFront(im: Img, seed: number): void {
  masonry(im, 7, 12, 42, FOOT, BONE, seed, 6);
  for (const x of [7, 38]) {
    im.rect(x, 10, x + 4, FOOT, BONE[2]);
    im.rect(x, 10, x, FOOT, BONE[3]);
    im.rect(x + 4, 10, x + 4, FOOT, BONE[1]);
    im.rect(x - 1, 9, x + 5, 11, BONE[3]);
  }
  im.rect(5, 5, 44, 9, BONE[2]);
  im.rect(5, 5, 44, 5, BONE[3]);
  im.rect(5, 9, 44, 9, BONE[1]);
}

export const GLASS_DESERT_WAYS: Ways = {
  // The Dry Cistern: a stepped kerb, a broken winch, and jars with nothing in them.
  gm1: (im) => {
    masonry(im, 5, 30, 44, FOOT, SAND, 801, 4);
    masonry(im, 10, 25, 39, 30, SAND, 802, 4);
    im.rect(15, 28, 34, FOOT, DARK);
    for (let k = 0; k < 4; k++)
      im.rect(15, FOOT - k * 4, 34, FOOT - k * 4 + 1, SAND[Math.max(0, 2 - k)]!);
    for (const x of [11, 37]) im.rect(x, 9, x + 1, 27, WOOD[2]);
    im.rect(8, 12, 41, 14, WOOD[1]);
    im.rect(8, 12, 41, 12, WOOD[3]);
    line(im, 25, 15, 25, 20, STRAW[1]);
    for (const [x, y] of [
      [4, 24],
      [42, 23],
    ] as const) {
      shadedEllipse(im, x + 2, y + 3, 4, 5, FLAME);
      im.rect(x, y - 3, x + 4, y - 2, FLAME[2]);
    }
  },
  // Jackal Den: a scrape under a slab, and a bell on a cord that somebody will want back.
  gm2: (im) => {
    crag(im, heap(23, 24, 811), RED, 812);
    for (let x = 2; x < 47; x++) {
      const y = 18 - Math.round(x * 0.12);
      im.rect(x, y, x, y + 5, RED[2]);
      im.set(x, y, RED[3]);
      im.set(x, y + 6, RED[0]);
    }
    hole(im, 19, 16, { round: 8, rim: RED[0] });
    dots(im, STRAW[3], [
      [22, 36],
      [26, 36],
    ]);
    line(im, 36, 20, 37, 30, BONE[2]);
    im.rect(35, 31, 39, 35, STRAW[2]);
    im.rect(34, 35, 40, 36, STRAW[1]);
    drifted(im);
  },
  // The Antlion Farm: a cone of loose sand with a plank over the edge of it.
  gm3: (im) => {
    shadedEllipse(im, 25, 33, 24, 13, SAND);
    for (let k = 0; k < 6; k++)
      shadedEllipse(
        im,
        25,
        34 + k,
        20 - k * 3,
        10 - k * 1.5,
        k % 2 ? [SAND[0], SAND[0], SAND[1], SAND[1]] : [SAND[0], SAND[1], SAND[1], SAND[2]],
      );
    shadedEllipse(im, 25, 40, 9, 6, [DARK, DARK, DARK, DARK]);
    im.rect(19, 41, 31, FOOT, DARK);
    for (let i = 0; i < 4; i++) line(im, 6, 22 + i, 24, 36 + i, WOOD[i === 0 ? 3 : 1]);
    for (const [x, d] of [
      [36, 1],
      [41, -1],
    ] as const) {
      line(im, x, 18, x + d * 3, 26, RED[0]);
      line(im, x + 1, 18, x + 1 + d * 3, 26, RED[1]);
    }
  },
  // Potter's Cellar: an old front with a row of jars along its ledge.
  gm4: (im) => {
    oldFront(im, 821);
    hole(im, 15, 23, { round: 0, rim: BONE[1], tread: BONE });
    for (const [x, t] of [
      [8, FLAME],
      [16, BRICK],
      [24, FLAME],
      [32, WATER],
      [40, BRICK],
    ] as const) {
      shadedEllipse(im, x + 1, 2.5, 3, 3.2, t);
    }
    drifted(im);
  },
  // The Long Queue: an old front, and the stone before it worn in a line by feet.
  gm5: (im) => {
    oldFront(im, 831);
    hole(im, 13, 24, { rim: BONE[3] });
    for (let k = 0; k < 5; k++) {
      const x = 10 + k * 7;
      im.rect(x, 1, x + 1, 2, BONE[3]);
      im.rect(x - 1, 3, x + 2, 4, BONE[2]);
    }
    for (const x of [13, 36]) {
      im.rect(x, 26, x + 1, FOOT, STRAW[1]);
      im.rect(x - 1, 25, x + 2, 26, STRAW[3]);
    }
    drifted(im);
  },
  // Whispering Slot: two red walls that nearly touch, a bell hung between them.
  gm6: (im) => {
    crag(
      im,
      (x, y) => heap(25, 46, 841)(x, y) && Math.abs(x - MID - Math.sin(y * 0.2) * 3) > 3 + y * 0.06,
      RED,
      842,
      9,
    );
    for (let y = 8; y <= FOOT; y++) {
      const mid = MID + Math.sin(y * 0.2) * 3;
      const w = 3 + y * 0.06;
      for (let x = Math.ceil(mid - w); x <= mid + w; x++)
        im.set(x, y, x < mid - w + 1.5 ? SOOT : DARK);
    }
    im.rect(20, 11, 32, 12, WOOD[1]);
    im.rect(25, 13, 28, 16, STRAW[2]);
    im.rect(24, 17, 29, 17, STRAW[1]);
  },
  // Vulture's Table: ledges like shelves, and somebody sitting on the top one.
  gm7: (im) => {
    for (const [x0, x1, y] of [
      [4, 46, 34],
      [8, 42, 24],
      [13, 37, 14],
    ] as const) {
      crag(im, (x, yy) => x >= x0 && x <= x1 && yy >= y && yy <= FOOT, RED, 851 + y, 8);
      im.rect(x0 - 1, y, x1 + 1, y + 1, RED[3]);
      im.rect(x0, y + 2, x1, y + 2, RED[0]);
    }
    hole(im, 13, 19, { rim: RED[0] });
    shadedEllipse(im, 29, 8, 4, 5, [DARK, SOOT, SOOT, 2]);
    im.rect(25, 3, 27, 5, ROSE[2]);
    im.rect(23, 5, 24, 5, STRAW[2]);
    im.rect(26, 5, 29, 6, PALE);
  },
  // The Salt Maze: a white block with square cuts out of it.
  gm8: (im) => {
    masonry(im, 5, 14, 44, FOOT, SALT, 861, 8);
    for (const [x, y, w, h] of [
      [5, 14, 7, 9],
      [34, 14, 11, 5],
      [20, 9, 8, 5],
    ] as const)
      if (y < 14) masonry(im, x, y, x + w, y + h, SALT, 862, 6);
      else im.rect(x, y, x + w, y + h, null);
    hole(im, 14, 21, { round: 0, rim: SALT[0] });
    hole(im, 4, 6, { cx: 12, base: 35, round: 0, rim: SALT[0] });
    hole(im, 4, 6, { cx: 38, base: 32, round: 0, rim: SALT[0] });
  },
  // Glassblower's Shop: a clay front with a furnace glow, and three things in the window.
  gm9: (im) => {
    im.rect(6, 12, 43, FOOT, SAND[1]);
    im.rect(6, 12, 8, FOOT, SAND[2]);
    im.rect(40, 12, 43, FOOT, SAND[0]);
    im.rect(4, 9, 45, 12, SAND[2]);
    im.rect(4, 9, 45, 9, SAND[3]);
    hole(im, 14, 20, { rim: SAND[3] });
    im.rect(20, 41, 29, 44, FLAME[1]);
    im.rect(22, 42, 27, 43, FLAME[3]);
    im.rect(9, 17, 40, 20, DARK);
    for (const [x, t] of [
      [13, WATER],
      [24, VIOLET],
      [35, ROSE],
    ] as const) {
      shadedEllipse(im, x + 1, 18, 2.5, 2.5, t);
      im.rect(x, 14, x + 1, 16, t[3]);
    }
    im.rect(34, 1, 38, 9, BRICK[1]);
    im.rect(34, 1, 34, 9, BRICK[3]);
  },
  // The Singing Floor: five pipes of glass over the door, tall to short.
  gm10: (im) => {
    masonry(im, 8, 21, 41, FOOT, [METAL[0], METAL[1], METAL[2], METAL[3]], 881, 6);
    hole(im, 15, 20, { rim: METAL[3] });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 7;
      const top = 2 + k * 3;
      im.rect(x, top, x + 3, 22, [WATER, METAL, VIOLET, WATER, VIOLET][k]![2]);
      im.rect(x, top, x, 22, PALE);
      im.rect(x + 3, top, x + 3, 22, [WATER, METAL, VIOLET, WATER, VIOLET][k]![1]);
      im.rect(x + 1, top, x + 2, top + 1, DARK);
    }
  },
  // The Night School: a neat little door in the rock, a lamp, and a slate by it.
  gm12: (im) => {
    crag(im, heap(24, 38, 891), RED, 892);
    masonry(im, 13, 19, 36, FOOT, SAND, 893, 4);
    hole(im, 12, 19, { rim: WOOD[1] });
    lantern(im, 23, 14);
    box(im, 37, 33, 9, 8, 1, WOOD);
    im.rect(38, 34, 44, 39, WATER[0]);
    line(im, 39, 36, 42, 36, PALE);
    line(im, 39, 38, 43, 38, PALE);
  },
};
