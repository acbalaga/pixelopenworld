import { blade, disc, dots, line, ring } from '../draw';
import { domeLight, rng, shadedEllipse, toneStep, type Img, type Tones4 } from '../img';
import {
  BARK,
  BONE,
  DARK,
  FLAME,
  FOOT,
  LEAF,
  METAL,
  MID,
  PALE,
  SOOT,
  STONE,
  STRAW,
  VIOLET,
  W,
  WATER,
  WOOD,
  boards,
  crag,
  dolmen,
  frame,
  gable,
  heap,
  hole,
  hut,
  lantern,
  masonry,
  mound,
  trunk,
  turf,
  type Ways,
} from './kit';

/** A toadstool: a stalk and a spotted cap. */
function cap(im: Img, x: number, foot: number, r: number, tall: number, t: Tones4): void {
  im.rect(x - 1, foot - tall, x + 1, foot, BONE[2]);
  im.rect(x + 1, foot - tall, x + 1, foot, BONE[1]);
  shadedEllipse(im, x + 0.5, foot - tall, r, r * 0.62, t);
  im.rect(x - r + 1, foot - tall + 1, x + r - 1, foot - tall + Math.ceil(r * 0.6), null);
  im.rect(x - 1, foot - tall + 1, x + 1, foot, BONE[2]);
  im.rect(x - r + 1, foot - tall, x + r - 1, foot - tall, t[0]);
  dots(im, PALE, [
    [x - 2, foot - tall - 2],
    [x + 2, foot - tall - 1],
  ]);
}

/** Roots that come down either side of a door and meet over it. */
function roots(im: Img, w: number, h: number, t: Tones4): void {
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++)
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * (Math.PI / 2);
        const x = MID + s * (Math.sin(a) * (w / 2 + 2 + k * 4)) - (s < 0 ? 1 : 0);
        const y = FOOT - Math.cos(a) * (h + 2 + k * 3);
        im.rect(
          Math.round(x),
          Math.round(y),
          Math.round(x) + 1,
          Math.round(y) + 1,
          t[k % 2 ? 1 : 2],
        );
        im.set(Math.round(x), Math.round(y), t[3 - (k % 2)]!);
      }
}

export const WHISPERWOOD_WAYS: Ways = {
  // Lantern Hollow Cellar: a low door under the town's own roots, where nobody sweeps. Two tiles wide.
  wm1: (im) => {
    const inside = heap(23, 24, 201);
    for (let y = 0; y <= FOOT; y++)
      for (let x = 1; x <= 49; x++)
        if (inside(x, y))
          im.set(x, y, BARK[(x + (y >> 1)) % 5 === 0 ? 0 : (x * 3 + y) % 7 < 3 ? 2 : 1]!);
    hole(im, 12, 15, { round: 8 });
    roots(im, 12, 15, BARK);
    turf(im, LEAF, 202);
    for (const [x, y] of [
      [14, 43],
      [17, 44],
      [34, 44],
      [37, 42],
      [31, 45],
    ] as const) {
      im.rect(x, y, x + 1, y, WOOD[2]);
      im.set(x, y - 1, WOOD[3]);
    }
  },
  // The Wending: two leaning white stones in the fog, and nothing behind them.
  wd: (im) => {
    mound(im, 21, 30, LEAF, 211);
    hole(im, 16, 25, { round: 10 });
    for (const s of [-1, 1])
      for (let y = 12; y <= FOOT; y++) {
        const x = MID + s * (9 + Math.round((y - 12) * 0.1)) - (s < 0 ? 5 : 0);
        im.rect(x, y, x + 5, y, BONE[2]);
        im.set(x, y, BONE[3]);
        im.set(x + 5, y, BONE[1]);
      }
    for (let y = 30; y <= FOOT; y++)
      for (let x = 2; x < 48; x++)
        if (Math.sin(x * 0.45 + y * 1.3) + Math.sin(x * 0.17 - y) > 1.05 - (y - 30) * 0.045)
          im.set(x, y, y % 2 ? METAL[3] : METAL[2]);
    turf(im, LEAF, 212, 14, 36);
  },
  // Spinner's Deep: a hole between roots, hung with web.
  sp: (im) => {
    mound(im, 23, 32, LEAF, 221);
    hole(im, 20, 25, { rim: BARK[0] });
    roots(im, 20, 25, BARK);
    for (const [x, y] of [
      [16, 20],
      [34, 20],
    ] as const)
      for (let k = 0; k < 4; k++)
        line(im, x, y, x + (x < MID ? 1 : -1) * (3 + k * 3), 33 - k * 4, METAL[3]);
    for (let k = 1; k < 4; k++) {
      line(im, 16, 20 + k * 4, 16 + k * 3, 20, METAL[2]);
      line(im, 34, 20 + k * 4, 34 - k * 3, 20, METAL[2]);
    }
    shadedEllipse(im, 30, 36, 2.5, 4, BONE);
    line(im, 30, 22, 30, 32, METAL[2]);
  },
  // Sawpit Tunnels: props and boards, logs stacked by, and a saw left leaning.
  wm2: (im) => {
    crag(im, heap(23, 30, 231), BARK, 232);
    turf(im, LEAF, 233);
    hole(im, 15, 20, { round: 0 });
    frame(im, 15, 20, WOOD);
    for (const [x, y] of [
      [5, 42],
      [11, 42],
      [8, 37],
    ] as const) {
      shadedEllipse(im, x, y, 3.4, 3.4, WOOD);
      disc(im, x, y, 1, WOOD[0]);
    }
    line(im, 39, 26, 45, 43, METAL[2]);
    line(im, 40, 26, 46, 43, METAL[1]);
    im.rect(37, 24, 40, 26, WOOD[0]);
  },
  // Owl Tower: a mossed round tower with two dark holes up by the eaves, like eyes.
  wm3: (im) => {
    masonry(im, 12, 14, 37, FOOT, STONE, 241);
    gable(im, 8, 41, 0, 14, BARK);
    for (const x of [16, 27]) {
      disc(im, x + 3, 21, 4, STONE[3]);
      disc(im, x + 3, 21, 3, DARK);
      im.set(x + 3, 20, STRAW[2]);
    }
    im.rect(24, 24, 25, 26, STRAW[1]);
    hole(im, 11, 15, { rim: STONE[3] });
    const r = rng(242);
    for (let k = 0; k < 70; k++) {
      const x = 12 + Math.floor(r() * 26);
      const y = 30 + Math.floor(r() * 16);
      if (im.get(x, y) !== DARK && im.get(x, y) !== SOOT && Math.abs(x - MID) > 6)
        im.set(x, y, LEAF[2]);
    }
  },
  // Sunken Boathouse: its doors stand in the water it was built beside.
  wm4: (im) => {
    hut(im, 18, 20, 4, (a, b, c, d) => boards(im, a, b, c, d, BARK, 4), WOOD);
    hole(im, 20, 22, { round: 0 });
    im.rect(15, 39, 34, FOOT, WATER[1]);
    for (const [x, y] of [
      [17, 40],
      [26, 42],
      [20, 44],
    ] as const)
      im.rect(x, y, x + 5, y, WATER[3]);
    im.rect(14, 23, 14, FOOT, BARK[3]);
    im.rect(35, 23, 35, FOOT, BARK[3]);
    line(im, 41, 22, 46, 44, WOOD[2]);
    shadedEllipse(im, 40.5, 20, 1.6, 4, WOOD);
  },
  // Fungus Gallery: caps as tall as the door.
  wm5: (im) => {
    crag(im, heap(20, 26, 251), BARK, 252, 6);
    turf(im, LEAF, 253);
    hole(im, 14, 18, { rim: BARK[3] });
    cap(im, 9, FOOT, 8, 27, FLAME);
    cap(im, 41, FOOT, 7, 20, VIOLET);
    cap(im, 15, FOOT, 4, 9, STRAW);
    cap(im, 36, FOOT, 3, 7, FLAME);
  },
  // Beetle Mound: packed earth in bands, a door of wax half rolled away.
  wm6: (im) => {
    const inside = heap(21, 38, 261);
    for (let y = 0; y <= FOOT; y++)
      for (let x = 0; x < W; x++)
        if (inside(x, y)) {
          const k = toneStep(domeLight((x - MID) / 21, (y - 26) / 24));
          im.set(
            x,
            y,
            WOOD[(y + Math.round(Math.sin(x * 0.3) * 2)) % 6 === 0 ? 0 : Math.min(2, k)]!,
          );
        }
    hole(im, 13, 17, { rim: WOOD[3] });
    shadedEllipse(im, 36, 37, 6, 8, STRAW);
    disc(im, 36, 37, 2, STRAW[1]);
    for (const [x, y] of [
      [14, 20],
      [34, 14],
      [22, 11],
    ] as const)
      disc(im, x, y, 1.5, DARK);
  },
  // The Burrow Maze: one way in, and a great many ways out.
  wm7: (im) => {
    mound(im, 24, 32, LEAF, 271);
    hole(im, 13, 14, { rim: BARK[2], round: 9 });
    for (const [cx, base, w, h] of [
      [9, 42, 7, 6],
      [41, 41, 7, 6],
      [13, 29, 6, 5],
      [36, 28, 6, 5],
      [25, 22, 6, 5],
    ] as const) {
      shadedEllipse(im, cx, base, w * 0.8, 2, BARK);
      hole(im, w, h, { cx, base, round: h - 1, rim: BARK[2] });
    }
  },
  // Smugglers' Stair: a stone stair straight down, and a lamp with a blue pane.
  wm8: (im) => {
    masonry(im, 8, 24, 41, FOOT, STONE, 281, 4);
    im.rect(15, 27, 34, FOOT, DARK);
    for (let k = 0; k < 5; k++)
      im.rect(15, FOOT - k * 4, 34, FOOT - k * 4 + 1, STONE[Math.max(0, 2 - (k >> 1))]!);
    im.rect(8, 24, 41, 24, STONE[3]);
    im.rect(39, 6, 41, 24, WOOD[1]);
    im.rect(39, 6, 39, 24, WOOD[3]);
    im.rect(32, 6, 40, 7, WOOD[1]);
    lantern(im, 32, 9, WATER);
    im.rect(9, 19, 15, 23, BARK[1]);
    im.rect(9, 19, 15, 19, BARK[3]);
    im.rect(12, 19, 12, 23, BARK[0]);
  },
  // Hermit's Stump: a stump as wide as a cottage, with a chimney, a round door and a window.
  wm9: (im) => {
    trunk(im, 15, 14, BARK, 291);
    shadedEllipse(im, 25, 14, 15, 5, WOOD);
    ring(im, 25, 14, 4, 1, [WOOD[0], WOOD[0], WOOD[1], WOOD[1]]);
    im.rect(33, 2, 36, 13, STONE[1]);
    im.rect(33, 2, 33, 13, STONE[3]);
    im.rect(32, 1, 37, 2, STONE[2]);
    hole(im, 12, 17, { rim: WOOD[3] });
    im.rect(33, 27, 37, 31, STRAW[2]);
    im.rect(35, 27, 35, 31, WOOD[0]);
    im.rect(33, 29, 37, 29, WOOD[0]);
    cap(im, 6, FOOT, 4, 6, FLAME);
  },
  // The Weeping Barrow: the mound has sunk on one side, and water stands on its step.
  wm10: (im) => {
    mound(im, 24, 28, [LEAF[0], LEAF[0], LEAF[1], LEAF[2]], 301);
    dolmen(im, [STONE[0], STONE[1], STONE[2], STONE[2]], 302, 14, 16);
    im.rect(18, 42, 31, FOOT, WATER[0]);
    im.rect(20, 43, 27, 43, WATER[2]);
    for (const x of [14, 19, 30, 36]) im.rect(x, 24, x, 29 + (x % 5), WATER[2]);
    for (const x of [4, 7, 43, 46]) blade(im, x, 30, FOOT, LEAF[2], x < MID ? -2 : 2);
  },
  // Wolf Den: a rock shelf with bones in front of it.
  wm11: (im) => {
    crag(im, heap(25, 31, 311), STONE, 312, 9);
    im.rect(5, 20, 45, 23, STONE[2]);
    im.rect(5, 20, 45, 20, STONE[3]);
    im.rect(5, 24, 45, 24, STONE[0]);
    hole(im, 20, 17, { round: 8 });
    dots(im, STRAW[3], [
      [22, 35],
      [27, 35],
    ]);
    for (const [x, y] of [
      [6, 43],
      [39, 44],
      [9, 40],
    ] as const) {
      im.rect(x, y, x + 5, y, PALE);
      dots(im, PALE, [
        [x - 1, y - 1],
        [x + 6, y + 1],
        [x - 1, y + 1],
        [x + 6, y - 1],
      ]);
    }
  },
  // Lookout Pine: the foot of the great pine, a door cut in it and pegs going up.
  wm12: (im) => {
    trunk(im, 13, 0, BARK, 321);
    hole(im, 11, 18, { rim: WOOD[3] });
    for (let k = 0; k < 5; k++)
      im.rect(k % 2 ? 13 : 33, 3 + k * 6, k % 2 ? 17 : 37, 4 + k * 6, WOOD[2]);
    for (const [x, y, rx] of [
      [8, 5, 8],
      [43, 9, 7],
      [5, 11, 5],
    ] as const)
      shadedEllipse(im, x, y, rx, 4, LEAF);
  },
};
