import type { SpriteDef } from '../../types';
import { ball, sculpt, tube } from '../creatureKit';
import { Img, outlined, shadedEllipse, toSprite, type Tones4 } from '../img';

/**
 * The furniture of the dungeons (POW-M8-12): the things that say whose place this was. Each stands
 * on one tile and may rise above it. `solid` ones block, the rest are walked past.
 */
const GROUP = 'dungeon' as const;
const STONE: Tones4 = [16, 17, 18, 19];
const WOOD: Tones4 = [4, 5, 6, 7];
const DEEP: Tones4 = [32, 33, 34, 35];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [1, 2, 19, 3];
const SERPENT: Tones4 = [8, 29, 14, 15];

const box = (
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  d: number,
  t: Tones4,
): void => {
  im.rect(x0, y0, x1, y0 + d - 1, t[2]);
  im.rect(x0, y0, x1, y0, t[3]);
  im.rect(x0, y0 + d, x1, y1, t[1]);
  im.rect(x1, y0 + d, x1, y1, t[0]);
  im.rect(x0, y1, x1, y1, t[0]);
};
const line = (im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    im.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
};
const wheel = (im: Img, cx: number, cy: number, R: number, t: Tones4, teeth = 0): void => {
  for (let y = Math.floor(cy - R - 1); y <= cy + R + 1; y++)
    for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const rim = R + (teeth && Math.cos(a * teeth) > 0.1 ? 1 : 0);
      if (d > rim) continue;
      if (d > R - 2) im.set(x, y, dx + dy < 0 ? t[3] : t[1]);
      else if (d < 1.6) im.set(x, y, t[3]);
      else if (Math.abs(dx) < 1 || Math.abs(dy) < 1) im.set(x, y, t[2]);
    }
};
const mushroom = (
  im: Img,
  cx: number,
  base: number,
  h: number,
  r: number,
  t: Tones4,
  glow: number,
): void => {
  im.rect(cx - 1, base - h, cx + 1, base, BONE[2]);
  im.rect(cx - 1, base - h, cx - 1, base, BONE[3]);
  im.rect(cx + 1, base - h, cx + 1, base, BONE[1]);
  sculpt(im, [ball(cx + 0.5, base - h, r, r * 0.62)], t);
  im.rect(
    Math.round(cx - r + 1),
    base - h + Math.round(r * 0.4),
    Math.round(cx + r - 1),
    base - h + Math.round(r * 0.4),
    t[0],
  );
  im.set(cx - 2, base - h - 2, glow);
  im.set(cx + 2, base - h - 1, glow);
};

interface Piece {
  h: number;
  solid: boolean;
  draw: (im: Img) => void;
}
const P = (h: number, solid: boolean, draw: (im: Img) => void): Piece => ({ h, solid, draw });

export const SET_PIECES: Readonly<Record<string, Piece>> = {
  // Stores.
  barrel: P(18, true, (im) => {
    im.rect(2, 5, 13, 15, WOOD[2]);
    im.rect(3, 4, 12, 16, WOOD[2]);
    for (const x of [5, 8, 11]) im.rect(x, 5, x, 16, WOOD[1]);
    im.rect(13, 5, 13, 15, WOOD[0]);
    im.rect(2, 7, 13, 7, METAL[2]);
    im.rect(2, 13, 13, 13, METAL[2]);
    shadedEllipse(im, 8, 4, 5.6, 2.6, [WOOD[1], WOOD[2], WOOD[3], WOOD[3]]);
  }),
  casks: P(26, true, (im) => {
    for (const [x, y] of [
      [0, 15],
      [8, 15],
      [4, 6],
    ] as const) {
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 8; i++) {
          const d = Math.hypot(i - 3.5, j - 4);
          if (d < 4.4) im.set(x + i, y + j, d > 3.3 ? METAL[2] : d > 2 ? WOOD[2] : WOOD[3]);
        }
      im.set(x + 3, y + 6, WOOD[0]);
      im.set(x + 4, y + 6, WOOD[0]);
    }
    im.rect(0, 24, 15, 24, WOOD[0]);
  }),
  crates: P(24, true, (im) => {
    box(im, 1, 10, 14, 22, 3, WOOD);
    line(im, 2, 21, 13, 14, WOOD[2]);
    box(im, 3, 2, 11, 10, 3, WOOD);
    line(im, 4, 9, 10, 6, WOOD[2]);
  }),
  sacks: P(20, true, (im) => {
    sculpt(im, [ball(5, 14, 4.6, 4.4)], [44, 34, 35, 7]);
    sculpt(im, [ball(11, 14.5, 4.4, 4)], [44, 34, 35, 7]);
    sculpt(im, [ball(8, 7.5, 4.6, 4)], [44, 34, 35, 39]);
    im.rect(7, 3, 9, 4, 5);
  }),
  shelf: P(26, true, (im) => {
    im.rect(1, 1, 14, 24, WOOD[1]);
    im.rect(1, 1, 14, 1, WOOD[3]);
    for (const y of [3, 10, 17]) {
      im.rect(2, y, 13, y + 5, 0);
      im.rect(1, y + 6, 14, y + 6, WOOD[2]);
    }
    for (const [x, y, c, w] of [
      [3, 5, 9, 2],
      [6, 6, 13, 2],
      [10, 5, 21, 2],
      [3, 12, 46, 3],
      [9, 13, 26, 2],
      [12, 12, 14, 1],
      [4, 19, 41, 2],
      [8, 20, 10, 3],
    ] as const) {
      im.rect(x, y, x + w - 1, y + 3, c);
      im.set(x, y, 3);
    }
  }),
  bookcase: P(28, true, (im) => {
    im.rect(1, 0, 14, 26, WOOD[0]);
    im.rect(1, 0, 14, 1, WOOD[2]);
    im.rect(1, 2, 1, 26, WOOD[2]);
    const c = [21, 13, 9, 45, 25, 41, 2, 29, 21, 46, 12];
    for (const y of [3, 10, 17])
      for (let x = 2; x < 14; x++) {
        const k = c[(x * 3 + y) % c.length] as number;
        const top = y + ((x * 7 + y) % 3 === 0 ? 1 : 0);
        im.rect(x, top, x, y + 5, x % 2 ? k : k - (k % 4 ? 1 : 0));
      }
    for (const y of [9, 16, 23]) im.rect(1, y, 14, y, WOOD[2]);
  }),
  table: P(16, true, (im) => {
    im.rect(1, 4, 14, 8, WOOD[2]);
    im.rect(1, 4, 14, 4, WOOD[3]);
    im.rect(1, 9, 14, 9, WOOD[0]);
    im.rect(2, 10, 3, 14, WOOD[1]);
    im.rect(12, 10, 13, 14, WOOD[1]);
    im.rect(5, 1, 6, 4, 3);
    im.set(5, 0, FIRE[3]);
    im.rect(9, 5, 12, 6, 3);
  }),
  desk: P(20, true, (im) => {
    box(im, 0, 6, 15, 18, 5, WOOD);
    im.rect(2, 12, 6, 16, WOOD[2]);
    im.rect(9, 12, 13, 16, WOOD[2]);
    im.set(4, 14, OCHRE[3]);
    im.set(11, 14, OCHRE[3]);
    im.rect(3, 6, 8, 9, 3);
    im.rect(4, 7, 7, 7, 13);
    im.rect(11, 3, 12, 8, METAL[2]);
    im.rect(10, 2, 13, 4, LEAF[2]);
  }),
  bunk: P(26, true, (im) => {
    im.rect(1, 2, 2, 24, WOOD[2]);
    im.rect(13, 2, 14, 24, WOOD[1]);
    for (const y of [5, 16]) {
      im.rect(2, y, 13, y + 4, 13);
      im.rect(2, y, 5, y + 2, 3);
      im.rect(2, y + 5, 13, y + 5, WOOD[1]);
    }
  }),
  hammock: P(20, false, (im) => {
    for (let x = 0; x < 16; x++) {
      const y = 6 + Math.round(5 * Math.sin((x / 15) * Math.PI));
      im.rect(x, y, x, y + 3, x % 3 === 0 ? BONE[1] : BONE[2]);
      im.set(x, y, BONE[3]);
    }
  }),
  // Underground.
  cart: P(18, true, (im) => {
    im.rect(1, 5, 14, 12, METAL[1]);
    im.rect(1, 5, 14, 5, METAL[3]);
    im.rect(14, 6, 14, 12, METAL[0]);
    im.rect(2, 12, 13, 12, METAL[0]);
    for (const x of [4, 8, 12]) im.set(x, 8, METAL[3]);
    sculpt(im, [ball(5, 4, 3, 2.4), ball(10, 3.5, 3.4, 2.8)], STONE);
    im.set(5, 3, OCHRE[3]);
    im.set(10, 2, OCHRE[2]);
    for (const x of [3, 10]) {
      im.rect(x, 13, x + 2, 16, 0);
      im.set(x + 1, 14, METAL[2]);
    }
  }),
  prop: P(30, true, (im) => {
    im.rect(6, 4, 9, 29, WOOD[2]);
    im.rect(6, 4, 6, 29, WOOD[3]);
    im.rect(9, 4, 9, 29, WOOD[0]);
    im.rect(0, 0, 15, 4, WOOD[1]);
    im.rect(0, 0, 15, 0, WOOD[3]);
    line(im, 2, 5, 6, 10, WOOD[1]);
    line(im, 13, 5, 9, 10, WOOD[1]);
  }),
  cog: P(22, true, (im) => {
    wheel(im, 8, 10, 7, OCHRE, 8);
    im.rect(2, 19, 13, 20, STONE[1]);
  }),
  millwheel: P(32, true, (im) => {
    wheel(im, 8, 14, 7.4, WOOD, 6);
    im.rect(6, 22, 9, 30, WOOD[1]);
    im.rect(6, 22, 6, 30, WOOD[3]);
    im.rect(3, 30, 12, 31, STONE[1]);
  }),
  crane: P(32, true, (im) => {
    im.rect(3, 3, 5, 30, WOOD[1]);
    im.rect(3, 3, 3, 30, WOOD[3]);
    im.rect(3, 2, 14, 4, WOOD[2]);
    line(im, 5, 10, 11, 4, WOOD[1]);
    im.rect(12, 5, 12, 15, METAL[2]);
    im.rect(10, 16, 14, 20, STONE[2]);
    im.rect(10, 16, 14, 16, STONE[3]);
    im.rect(1, 30, 8, 31, WOOD[0]);
  }),
  engine: P(30, true, (im) => {
    box(im, 1, 10, 14, 28, 3, METAL);
    wheel(im, 5, 20, 3.6, OCHRE, 6);
    wheel(im, 11, 23, 2.6, OCHRE, 6);
    im.rect(10, 1, 13, 10, METAL[1]);
    im.rect(10, 1, 10, 10, METAL[3]);
    im.rect(9, 0, 14, 1, METAL[2]);
    im.rect(9, 14, 12, 17, FIRE[1]);
    im.rect(9, 14, 11, 15, FIRE[3]);
  }),
  kiln: P(30, true, (im) => {
    sculpt(im, [tube(8, 22, 7.4, 8, 8, 5)], [0, 20, 5, 22]);
    im.rect(5, 0, 10, 6, 5);
    im.rect(5, 0, 10, 0, 22);
    im.rect(5, 18, 10, 27, 0);
    im.rect(5, 22, 10, 27, FIRE[2]);
    im.rect(6, 24, 9, 27, FIRE[3]);
    for (const y of [9, 13, 17]) im.rect(3, y, 12, y, 20);
  }),
  // Growing things.
  stump: P(16, true, (im) => {
    im.rect(3, 5, 12, 14, WOOD[1]);
    im.rect(3, 5, 4, 14, WOOD[3]);
    im.rect(1, 12, 3, 14, WOOD[1]);
    im.rect(12, 12, 14, 14, WOOD[0]);
    shadedEllipse(im, 8, 5, 5.4, 2.8, [WOOD[2], WOOD[2], WOOD[3], WOOD[3]]);
    im.rect(7, 5, 9, 5, WOOD[1]);
  }),
  rootcoil: P(26, true, (im) => {
    sculpt(
      im,
      [tube(3, 24, 3, 7, 12, 3.4), tube(7, 12, 3.4, 12, 6, 2.6), tube(12, 24, 2.6, 9, 13, 3)],
      WOOD,
      { grain: 0.2 },
    );
    for (const [x, y] of [
      [12, 4],
      [5, 14],
      [10, 10],
    ] as const)
      im.rect(x, y, x + 1, y, LEAF[2]);
  }),
  glowtree: P(30, true, (im) => {
    mushroom(im, 8, 28, 14, 7.4, WATER, 3);
    mushroom(im, 3, 29, 6, 3, WATER, 3);
    mushroom(im, 13, 29, 4, 2.6, WATER, 3);
  }),
  agaric: P(28, true, (im) => {
    mushroom(im, 8, 26, 12, 7.4, FIRE, 3);
    im.rect(5, 10, 6, 11, 3);
    im.rect(10, 11, 11, 12, 3);
    im.rect(8, 8, 9, 8, 3);
    mushroom(im, 13, 27, 5, 2.6, FIRE, 3);
  }),
  puffball: P(24, true, (im) => {
    mushroom(im, 5, 22, 7, 5, VIOLET, 27);
    mushroom(im, 11, 23, 11, 4.4, ROSE, 43);
  }),
  bramble: P(22, true, (im) => {
    sculpt(im, [ball(8, 14, 7, 6.4)], [0, 8, 9, 9]);
    for (let k = 0; k < 5; k++)
      line(im, 1 + k * 2, 18 - k, 6 + k * 2, 5 + (k % 3) * 3, LEAF[1 + (k % 2)] as number);
    for (const [x, y] of [
      [3, 9],
      [8, 6],
      [12, 11],
      [5, 15],
    ] as const)
      im.set(x, y, LEAF[3]);
    im.rect(10, 7, 11, 8, ROSE[2]);
    im.rect(4, 12, 5, 13, ROSE[2]);
  }),
  bones: P(18, true, (im) => {
    sculpt(im, [ball(6, 9, 5, 4.6)], BONE);
    im.rect(4, 9, 5, 10, 0);
    im.rect(7, 9, 8, 10, 0);
    im.rect(4, 12, 9, 13, BONE[2]);
    for (const x of [5, 7]) im.set(x, 13, 0);
    for (const [x, y] of [
      [11, 4],
      [13, 6],
      [14, 9],
      [14, 12],
    ] as const)
      line(im, 9, 15, x, y, BONE[2]);
    im.rect(1, 15, 14, 16, BONE[1]);
  }),
  ribs: P(24, true, (im) => {
    for (const x of [2, 6, 10]) {
      line(im, x, 22, x, 8, BONE[2]);
      line(im, x, 8, x + 4, 3, BONE[3]);
      line(im, x + 1, 22, x + 1, 9, BONE[1]);
    }
    im.rect(2, 2, 15, 3, BONE[2]);
  }),
  nest: P(20, true, (im) => {
    sculpt(im, [ball(8, 13, 7.4, 5)], [32, 44, 45, 7]);
    shadedEllipse(im, 8, 10, 5.4, 2.8, [0, 32, 32, 32]);
    for (const x of [5, 8, 11]) {
      im.rect(x - 1, 8, x, 10, 3);
      im.set(x, 10, 2);
    }
    for (const [x, y] of [
      [1, 9],
      [14, 10],
      [3, 17],
      [12, 17],
    ] as const)
      im.set(x, y, 7);
  }),
  // Silk.
  cocoon: P(28, true, (im) => {
    line(im, 8, 0, 8, 6, BONE[2]);
    sculpt(im, [ball(8, 16, 5.6, 10)], BONE);
    for (const y of [9, 13, 17, 21]) line(im, 3, y, 12, y + 3, BONE[1]);
    line(im, 1, 26, 5, 22, BONE[2]);
    line(im, 14, 26, 11, 22, BONE[2]);
  }),
  eggs: P(18, true, (im) => {
    for (const [x, y, r] of [
      [4, 12, 3.4],
      [11, 12, 3.6],
      [8, 7, 3.6],
    ] as const) {
      sculpt(im, [ball(x, y, r, r * 1.1)], [25, 26, 27, 3]);
      im.set(x, y, 24);
    }
    line(im, 0, 15, 15, 14, BONE[2]);
  }),
  // Of the sea.
  anchor: P(28, true, (im) => {
    im.rect(7, 4, 8, 24, METAL[2]);
    im.rect(7, 4, 7, 24, METAL[3]);
    im.rect(3, 7, 12, 8, WOOD[1]);
    for (const [x, y] of [
      [6, 1],
      [9, 1],
      [7, 0],
      [8, 0],
      [6, 2],
      [9, 2],
      [7, 3],
      [8, 3],
    ] as const)
      im.set(x, y, METAL[2]);
    for (let k = 0; k < 6; k++) {
      im.rect(7 - k, 24 - (k >> 1) - (k > 3 ? 1 : 0), 7 - k, 26 - (k >> 1), METAL[1]);
      im.rect(8 + k, 24 - (k >> 1) - (k > 3 ? 1 : 0), 8 + k, 26 - (k >> 1), METAL[1]);
    }
    im.rect(1, 18, 2, 21, METAL[3]);
    im.rect(13, 18, 14, 21, METAL[1]);
  }),
  mast: P(32, true, (im) => {
    im.rect(6, 0, 9, 29, WOOD[2]);
    im.rect(6, 0, 6, 29, WOOD[3]);
    im.rect(9, 0, 9, 29, WOOD[0]);
    for (const y of [8, 20]) im.rect(5, y, 10, y + 1, METAL[2]);
    im.rect(3, 28, 12, 30, WOOD[1]);
    line(im, 10, 4, 15, 28, BONE[2]);
    line(im, 5, 4, 0, 28, BONE[2]);
  }),
  helm: P(24, true, (im) => {
    wheel(im, 8, 9, 6.4, WOOD, 8);
    im.rect(7, 16, 8, 22, WOOD[1]);
    im.rect(5, 21, 10, 22, WOOD[0]);
  }),
  bellwreck: P(26, true, (im) => {
    sculpt(im, [tube(8, 7, 4, 7, 20, 6.6)], [8, 9, 30, 15]);
    im.rect(1, 21, 14, 23, 29);
    im.rect(1, 21, 14, 21, 31);
    im.rect(6, 1, 9, 3, METAL[1]);
    line(im, 10, 10, 12, 19, 0);
    im.rect(3, 15, 4, 17, FIRE[1]);
  }),
  netrack: P(26, true, (im) => {
    im.rect(1, 2, 2, 24, WOOD[1]);
    im.rect(13, 2, 14, 24, WOOD[1]);
    im.rect(1, 2, 14, 3, WOOD[2]);
    for (let k = 0; k < 5; k++) {
      line(im, 3 + k * 2, 4, 8, 20, DEEP[3]);
      line(im, 12 - k * 2, 4, 5 + k, 18, DEEP[2]);
    }
    im.rect(5, 8, 6, 9, FIRE[2]);
    im.rect(10, 11, 11, 12, FIRE[2]);
  }),
  corals: P(22, true, (im) => {
    for (const [x, y, c] of [
      [3, 6, ROSE],
      [8, 2, ROSE],
      [13, 7, ROSE],
    ] as const) {
      line(im, 8, 20, x, y, c[2]);
      line(im, 9, 20, x + 1, y, c[1]);
      im.rect(x - 1, y - 1, x + 1, y, c[3]);
    }
    line(im, 6, 13, 1, 11, ROSE[2]);
    line(im, 10, 12, 15, 13, ROSE[2]);
  }),
  kelpbed: P(28, false, (im) => {
    for (const x of [3, 7, 11])
      for (let y = 1 + (x % 4); y < 27; y++) {
        const w = x + Math.round(Math.sin(y / 3 + x) * 1.6);
        im.rect(w, y, w + 1, y, y % 4 < 2 ? LEAF[2] : LEAF[1]);
        if (y % 5 === 0) im.rect(w + 2, y, w + 3, y, LEAF[3]);
      }
  }),
  coil: P(20, true, (im) => {
    sculpt(im, [ball(8, 11, 9, 7)], SERPENT);
    for (const [x, y] of [
      [2, 8],
      [5, 6],
      [8, 5],
      [11, 6],
      [14, 8],
      [4, 11],
      [8, 10],
      [12, 11],
    ] as const) {
      im.rect(x, y, x + 1, y, SERPENT[1]);
      im.set(x, y + 1, SERPENT[0]);
    }
    im.rect(0, 15, 15, 17, OCHRE[1]);
    im.rect(0, 15, 15, 15, OCHRE[2]);
  }),
  icestack: P(24, true, (im) => {
    box(im, 1, 11, 14, 22, 4, [13, 14, 15, 3]);
    box(im, 3, 2, 12, 11, 4, [13, 14, 15, 3]);
    line(im, 4, 9, 7, 7, 3);
    im.rect(8, 16, 11, 17, 13);
  }),
  saltspire: P(26, true, (im) => {
    for (const [x, w, top] of [
      [1, 5, 10],
      [5, 6, 1],
      [10, 5, 8],
    ] as const)
      for (let y = top; y < 25; y++) {
        const half = Math.min(w / 2, (y - top) * 0.5 + 0.7);
        for (let i = 0; i < w; i++)
          if (Math.abs(i + 0.5 - w / 2) <= half)
            im.set(x + i, y, i === 1 ? 3 : i < w / 2 ? 43 : 42);
      }
  }),
  // Of the dead and the keepers.
  coffin: P(20, true, (im) => {
    box(im, 2, 1, 13, 18, 12, STONE);
    im.rect(4, 3, 11, 11, STONE[1]);
    im.rect(7, 3, 8, 11, STONE[3]);
    im.rect(5, 5, 10, 6, STONE[3]);
  }),
  urn: P(18, true, (im) => {
    sculpt(im, [ball(8, 10, 5.4, 5)], [20, 5, 37, 7]);
    im.rect(6, 3, 9, 5, 37);
    im.rect(5, 2, 10, 2, 7);
    im.rect(3, 9, 12, 9, 0);
    im.rect(3, 11, 12, 11, 45);
    im.rect(6, 15, 9, 16, 5);
  }),
  statue: P(32, true, (im) => {
    im.rect(2, 26, 13, 31, STONE[1]);
    im.rect(2, 26, 13, 26, STONE[3]);
    sculpt(im, [tube(8, 24, 4.4, 8, 12, 4), ball(8, 6, 3.4, 3.8)], STONE);
    im.rect(6, 6, 9, 6, 0);
    im.rect(12, 8, 12, 25, METAL[2]);
    im.rect(10, 11, 14, 11, METAL[2]);
    im.rect(3, 13, 5, 20, STONE[2]);
  }),
  altar: P(20, true, (im) => {
    box(im, 0, 5, 15, 18, 5, STONE);
    im.rect(4, 11, 11, 16, STONE[2]);
    im.rect(7, 11, 8, 16, OCHRE[2]);
    im.rect(5, 13, 10, 13, OCHRE[2]);
    im.rect(2, 2, 3, 6, 3);
    im.rect(12, 2, 13, 6, 3);
    im.set(2, 1, FIRE[3]);
    im.set(12, 1, FIRE[3]);
  }),
  pew: P(16, true, (im) => {
    im.rect(0, 3, 15, 8, WOOD[1]);
    im.rect(0, 3, 15, 3, WOOD[3]);
    im.rect(0, 9, 15, 11, WOOD[2]);
    im.rect(1, 12, 2, 14, WOOD[0]);
    im.rect(13, 12, 14, 14, WOOD[0]);
  }),
  banner: P(30, false, (im) => {
    im.rect(2, 1, 13, 2, WOOD[2]);
    im.rect(4, 3, 11, 20, FIRE[1]);
    im.rect(4, 3, 5, 20, FIRE[2]);
    im.rect(11, 3, 11, 20, FIRE[0]);
    for (const [x, y] of [
      [5, 21],
      [6, 22],
      [9, 22],
      [10, 21],
      [4, 21],
      [11, 21],
    ] as const)
      im.set(x, y, FIRE[1]);
    im.rect(7, 7, 8, 13, OCHRE[2]);
    im.rect(6, 9, 9, 10, OCHRE[2]);
  }),
  lamp: P(28, true, (im) => {
    im.rect(7, 10, 8, 25, METAL[1]);
    im.rect(7, 10, 7, 25, METAL[3]);
    im.rect(4, 25, 11, 26, METAL[0]);
    im.rect(4, 2, 11, 10, METAL[1]);
    im.rect(5, 3, 10, 9, FIRE[3]);
    im.rect(7, 4, 8, 8, 3);
    im.rect(5, 1, 10, 1, METAL[2]);
  }),
  brazier: P(22, true, (im) => {
    im.rect(7, 13, 8, 20, METAL[1]);
    im.rect(4, 20, 11, 20, METAL[1]);
    im.rect(2, 9, 13, 12, METAL[1]);
    im.rect(2, 9, 13, 9, METAL[3]);
    sculpt(im, [ball(8, 6, 4.8, 4.4)], FIRE);
    im.rect(7, 1, 8, 7, FIRE[3]);
    im.rect(7, 5, 8, 8, 3);
  }),
  biglamp: P(32, true, (im) => {
    box(im, 1, 22, 14, 30, 3, METAL);
    im.rect(2, 3, 13, 21, OCHRE[1]);
    im.rect(3, 4, 12, 20, WATER[3]);
    im.rect(5, 6, 10, 18, FIRE[3]);
    im.rect(7, 8, 8, 16, 3);
    for (const x of [2, 7, 13]) im.rect(x, 3, x, 21, OCHRE[2]);
    im.rect(4, 0, 11, 2, OCHRE[2]);
  }),
  cage: P(24, true, (im) => {
    im.rect(2, 3, 13, 22, 0);
    for (const x of [2, 5, 8, 11, 13]) im.rect(x, 3, x, 22, METAL[2]);
    im.rect(2, 2, 13, 3, METAL[3]);
    im.rect(2, 21, 13, 22, METAL[1]);
    im.rect(7, 0, 8, 1, METAL[2]);
  }),
  ladder: P(32, false, (im) => {
    im.rect(4, 0, 5, 31, WOOD[2]);
    im.rect(10, 0, 11, 31, WOOD[1]);
    for (let y = 2; y < 31; y += 4) im.rect(4, y, 11, y + 1, WOOD[3]);
  }),
  hivelump: P(26, true, (im) => {
    sculpt(im, [ball(8, 14, 7.4, 10)], OCHRE);
    for (const y of [7, 12, 17, 21]) im.rect(2, y, 13, y, OCHRE[1]);
    im.rect(6, 13, 9, 16, 0);
    im.rect(6, 13, 9, 13, OCHRE[3]);
  }),
  vat: P(22, true, (im) => {
    im.rect(1, 7, 14, 19, WOOD[1]);
    for (const x of [4, 8, 12]) im.rect(x, 7, x, 19, WOOD[0]);
    im.rect(1, 9, 14, 9, METAL[2]);
    im.rect(1, 17, 14, 17, METAL[2]);
    shadedEllipse(im, 8, 6, 7, 3.6, [WOOD[1], WOOD[2], WOOD[3], WOOD[3]]);
    shadedEllipse(im, 8, 6, 5.4, 2.4, [9, 10, 10, 11]);
  }),
  still: P(26, true, (im) => {
    sculpt(im, [ball(6, 16, 5.4, 6)], [20, 37, 22, 23]);
    im.rect(5, 6, 7, 10, 37);
    line(im, 7, 6, 13, 9, 37);
    im.rect(13, 9, 13, 18, 37);
    im.rect(11, 19, 15, 23, LEAF[2]);
    im.rect(11, 19, 11, 23, LEAF[3]);
    im.rect(3, 22, 9, 24, FIRE[1]);
    im.rect(4, 22, 8, 22, FIRE[3]);
  }),
  fallenstone: P(16, true, (im) => {
    sculpt(im, [ball(6, 9, 6, 5), ball(11, 11, 4.6, 4)], STONE);
    im.rect(4, 7, 5, 9, STONE[1]);
    im.rect(2, 13, 4, 14, LEAF[1]);
  }),
};

export const PIECE_NAMES: readonly string[] = Object.keys(SET_PIECES);

export function setPieceSprites(): SpriteDef[] {
  return PIECE_NAMES.map((n) => {
    const p = SET_PIECES[n] as Piece;
    const im = new Img(16, p.h);
    p.draw(im);
    return toSprite(`tile.dg_p_${n}`, GROUP, [8, p.h - 2], { base: outlined(im) });
  });
}
