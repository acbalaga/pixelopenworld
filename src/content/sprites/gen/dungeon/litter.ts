import type { SpriteDef } from '../../types';
import { ball, sculpt, tube } from '../creatureKit';
import { Img, outlined, toSprite, type Tones4 } from '../img';

/**
 * Loose things on a dungeon floor (POW-M8-12): what fell, grew or was left there. None of them
 * block, and the room builder strews them by a seeded scatter, most of them along the walls.
 */
const GROUP = 'dungeon' as const;
const STONE: Tones4 = [16, 17, 18, 19];
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const PALE: Tones4 = [36, 37, 38, 39];
const ROSE: Tones4 = [40, 41, 42, 43];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [1, 2, 19, 3];

type Px = readonly (readonly [number, number])[];
const dots = (im: Img, c: number, at: Px): void => {
  for (const [x, y] of at) im.set(x, y, c);
};
const line = (im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    im.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
};
/** A small capped mushroom: stem at (x, y), cap `w` wide. */
const cap = (im: Img, x: number, y: number, w: number, t: Tones4, h = 2): void => {
  im.rect(x, y - h, x, y, BONE[2]);
  const l = x - (w >> 1);
  im.rect(l, y - h - 1, l + w - 1, y - h - 1, t[1]);
  im.rect(l, y - h - 2, l + w - 1, y - h - 2, t[2]);
  im.rect(l + 1, y - h - 3, l + w - 2, y - h - 3, t[3]);
};
const flower = (im: Img, x: number, y: number, t: Tones4): void => {
  dots(im, t[2], [
    [x, y - 1],
    [x - 1, y],
    [x + 1, y],
    [x, y + 1],
  ]);
  im.set(x, y, t[3]);
};

type Draw = (im: Img) => void;

export const LITTER: Readonly<Record<string, Draw>> = {
  pebble(im) {
    sculpt(im, [ball(5, 12, 2.6, 2)], STONE);
    sculpt(im, [ball(10, 10, 1.8, 1.5)], STONE);
    im.set(12, 13, STONE[2]);
  },
  rubble(im) {
    sculpt(im, [ball(6, 11, 3.6, 2.8)], STONE);
    sculpt(im, [ball(11, 12, 2.4, 2)], STONE);
    sculpt(im, [ball(9, 7, 1.8, 1.5)], STONE);
  },
  rootlet(im) {
    line(im, 2, 13, 6, 9, WOOD[1]);
    line(im, 6, 9, 12, 8, WOOD[2]);
    line(im, 7, 9, 9, 13, WOOD[1]);
    line(im, 12, 8, 14, 5, WOOD[2]);
  },
  glowcap(im) {
    cap(im, 5, 13, 5, WATER, 3);
    cap(im, 10, 14, 5, WATER, 2);
    cap(im, 12, 9, 3, WATER, 1);
    dots(im, 3, [
      [5, 8],
      [10, 10],
    ]);
  },
  mistcap(im) {
    cap(im, 6, 13, 5, METAL, 4);
    cap(im, 11, 13, 3, METAL, 2);
  },
  sporecap(im) {
    cap(im, 5, 13, 5, ROSE, 3);
    cap(im, 11, 12, 5, FIRE, 2);
    dots(im, ROSE[3], [
      [2, 5],
      [8, 4],
      [13, 6],
    ]);
  },
  fern(im) {
    for (const [x, y] of [
      [3, 7],
      [6, 5],
      [10, 5],
      [13, 8],
    ] as const)
      line(im, 8, 13, x, y, LEAF[1]);
    dots(im, LEAF[2], [
      [3, 7],
      [4, 8],
      [6, 5],
      [6, 7],
      [10, 5],
      [10, 7],
      [13, 8],
      [12, 9],
    ]);
    dots(im, LEAF[3], [
      [6, 4],
      [10, 4],
    ]);
  },
  weed(im) {
    for (const x of [5, 7, 9, 11]) line(im, x, 13, x + (x % 4 === 1 ? -1 : 1), 9, LEAF[2]);
    dots(im, ROSE[2], [
      [6, 8],
      [11, 8],
    ]);
  },
  tuft(im) {
    for (const [a, b] of [
      [4, 3],
      [6, 6],
      [8, 9],
      [10, 12],
    ] as const)
      line(im, a + 1, 13, b, 8, OCHRE[1]);
    dots(im, OCHRE[2], [
      [3, 8],
      [6, 8],
      [9, 8],
      [12, 8],
    ]);
  },
  reed(im) {
    for (const x of [4, 7, 11]) {
      line(im, x, 14, x, 4, LEAF[1]);
      im.rect(x, 3, x, 6, WOOD[1]);
    }
    line(im, 9, 14, 13, 8, LEAF[2]);
  },
  grain(im) {
    sculpt(im, [ball(8, 12, 5, 2.4)], OCHRE);
    dots(im, OCHRE[3], [
      [3, 11],
      [13, 13],
      [12, 10],
      [5, 8],
    ]);
  },
  sack(im) {
    sculpt(im, [ball(8, 10, 4.6, 4.2)], [44, 34, 35, 7]);
    im.rect(6, 5, 9, 6, 34);
    im.rect(6, 6, 9, 6, 5);
  },
  straw(im) {
    for (const [a, b, c, d] of [
      [2, 12, 8, 10],
      [5, 14, 12, 12],
      [7, 9, 13, 11],
      [4, 8, 6, 13],
    ] as const)
      line(im, a, b, c, d, OCHRE[2]);
    line(im, 3, 11, 9, 13, OCHRE[3]);
  },
  puddle(im) {
    for (let y = 8; y < 14; y++)
      for (let x = 1; x < 15; x++) {
        const d = (x - 7.5) ** 2 / 40 + (y - 10.6) ** 2 / 7;
        if (d < 1) im.set(x, y, d > 0.72 ? 28 : 29);
      }
    im.rect(4, 10, 7, 10, 30);
    im.set(10, 12, 30);
  },
  oil(im) {
    for (let y = 8; y < 14; y++)
      for (let x = 2; x < 14; x++)
        if ((x - 7.5) ** 2 / 30 + (y - 10.6) ** 2 / 6 < 1) im.set(x, y, 44);
    im.rect(4, 10, 7, 10, 46);
  },
  ore(im) {
    sculpt(im, [ball(6, 11, 3.4, 2.8)], STONE);
    sculpt(im, [ball(11, 12, 2.2, 2)], STONE);
    dots(im, OCHRE[2], [
      [5, 10],
      [7, 12],
      [11, 11],
    ]);
    dots(im, OCHRE[3], [[6, 9]]);
  },
  chain(im) {
    for (let i = 0; i < 6; i++) {
      const x = 2 + i * 2;
      const y = 9 + Math.round(Math.sin(i) * 2);
      im.rect(x, y, x + 1, y + 1, i % 2 ? METAL[2] : METAL[1]);
    }
    im.set(13, 9, METAL[3]);
  },
  petal(im) {
    dots(im, ROSE[2], [
      [3, 12],
      [4, 12],
      [8, 9],
      [12, 13],
      [13, 12],
    ]);
    dots(im, ROSE[3], [
      [3, 11],
      [9, 9],
      [12, 12],
    ]);
    flower(im, 9, 13, ROSE);
  },
  cocoon(im) {
    sculpt(im, [ball(8, 10, 5, 3.4)], BONE);
    line(im, 5, 8, 11, 12, BONE[0]);
    line(im, 4, 10, 9, 13, BONE[1]);
    line(im, 1, 13, 4, 11, BONE[2]);
  },
  silk(im) {
    line(im, 1, 13, 13, 6, BONE[1]);
    line(im, 2, 7, 12, 14, BONE[1]);
    line(im, 7, 5, 7, 14, BONE[2]);
    line(im, 4, 8, 10, 8, BONE[1]);
    line(im, 4, 12, 11, 12, BONE[1]);
  },
  bones(im) {
    line(im, 2, 13, 8, 10, BONE[2]);
    dots(im, BONE[3], [
      [1, 12],
      [2, 14],
      [8, 9],
      [9, 11],
    ]);
    sculpt(im, [ball(11, 11, 2.8, 2.4)], BONE);
    dots(im, 0, [
      [10, 11],
      [12, 11],
    ]);
  },
  fishbone(im) {
    line(im, 3, 11, 12, 11, BONE[3]);
    for (const x of [5, 7, 9]) line(im, x, 9, x, 13, BONE[2]);
    im.rect(12, 10, 13, 12, BONE[3]);
    dots(im, BONE[2], [
      [2, 9],
      [2, 13],
    ]);
  },
  leafpile(im) {
    sculpt(im, [ball(8, 12, 5.6, 2.6)], [20, 5, 21, 22]);
    dots(im, OCHRE[2], [
      [5, 10],
      [9, 11],
      [12, 13],
      [2, 13],
      [7, 13],
    ]);
    dots(im, FIRE[2], [
      [7, 10],
      [11, 11],
    ]);
  },
  acorn(im) {
    for (const [x, y] of [
      [5, 11],
      [11, 12],
    ] as const) {
      im.rect(x - 1, y - 2, x + 1, y - 2, WOOD[1]);
      im.rect(x - 1, y - 1, x + 1, y, WOOD[2]);
      im.set(x, y + 1, WOOD[3]);
      im.set(x, y - 3, WOOD[0]);
    }
  },
  shaving(im) {
    dots(im, WOOD[3], [
      [3, 11],
      [4, 10],
      [5, 11],
      [9, 13],
      [10, 12],
      [11, 13],
      [8, 8],
      [9, 7],
    ]);
    dots(im, WOOD[2], [
      [4, 12],
      [10, 14],
      [9, 9],
      [13, 9],
    ]);
  },
  shell(im) {
    sculpt(im, [ball(6, 11, 3, 2.6)], PALE);
    for (const x of [4, 6, 8]) line(im, 6, 13, x, 9, PALE[1]);
    sculpt(im, [ball(12, 13, 1.8, 1.4)], ROSE);
  },
  starfish(im) {
    for (const [x, y] of [
      [8, 5],
      [12, 8],
      [10, 13],
      [5, 13],
      [3, 8],
    ] as const)
      line(im, 8, 10, x, y, FIRE[2]);
    dots(im, FIRE[3], [
      [8, 10],
      [8, 8],
      [7, 9],
      [9, 9],
    ]);
    dots(im, FIRE[1], [
      [8, 11],
      [7, 11],
      [9, 11],
    ]);
  },
  kelp(im) {
    for (const x of [4, 8, 11])
      for (let y = 4; y < 15; y++) im.set(x + (y % 4 < 2 ? 0 : 1), y, y % 3 ? LEAF[1] : LEAF[2]);
  },
  rope(im) {
    for (const [rx, ry, c] of [
      [5.4, 3.4, WOOD[3]],
      [3.4, 2, WOOD[2]],
    ] as const)
      for (let a = 0; a < 40; a++)
        im.set(
          Math.round(8 + Math.cos(a / 6.3) * rx),
          Math.round(11 + Math.sin(a / 6.3) * ry),
          a % 3 ? c : WOOD[1],
        );
    line(im, 13, 11, 15, 14, WOOD[3]);
  },
  barnacle(im) {
    for (const [x, y] of [
      [4, 12],
      [8, 13],
      [6, 9],
      [11, 11],
    ] as const) {
      im.rect(x - 1, y - 1, x + 1, y, STONE[3]);
      im.set(x, y - 1, 0);
      im.set(x + 1, y, STONE[1]);
    }
  },
  coin(im) {
    for (const [x, y] of [
      [4, 12],
      [9, 10],
      [11, 13],
    ] as const) {
      im.rect(x - 1, y - 1, x + 1, y, OCHRE[2]);
      im.set(x - 1, y - 1, OCHRE[3]);
      im.set(x + 1, y, OCHRE[1]);
    }
  },
  feather(im) {
    line(im, 4, 13, 11, 7, BONE[2]);
    line(im, 5, 11, 10, 7, BONE[3]);
    line(im, 7, 12, 12, 8, BONE[1]);
    line(im, 10, 13, 14, 12, STONE[2]);
  },
  nest(im) {
    sculpt(im, [ball(8, 12, 5.4, 2.6)], [32, 44, 45, 7]);
    im.rect(5, 10, 11, 11, 32);
    dots(im, 3, [
      [6, 10],
      [8, 10],
      [9, 10],
    ]);
    dots(im, BONE[2], [
      [6, 11],
      [8, 11],
      [9, 11],
    ]);
  },
  pellet(im) {
    sculpt(im, [ball(7, 12, 3, 2)], [0, 1, 2, 19]);
    dots(im, 3, [
      [6, 11],
      [9, 12],
    ]);
    line(im, 11, 10, 13, 13, BONE[1]);
  },
  bottle(im) {
    im.rect(4, 9, 6, 13, LEAF[1]);
    im.rect(5, 7, 5, 8, LEAF[2]);
    im.set(4, 10, LEAF[3]);
    line(im, 9, 13, 13, 12, WATER[2]);
    im.set(9, 12, WATER[3]);
  },
  bolt(im) {
    line(im, 3, 13, 11, 7, WOOD[2]);
    dots(im, METAL[3], [
      [12, 6],
      [12, 7],
      [11, 6],
    ]);
    dots(im, FIRE[1], [
      [3, 12],
      [4, 13],
    ]);
  },
  candle(im) {
    im.rect(5, 9, 6, 13, 3);
    im.rect(10, 11, 11, 13, 3);
    dots(im, FIRE[3], [
      [5, 7],
      [10, 9],
    ]);
    dots(im, FIRE[2], [
      [5, 8],
      [10, 10],
    ]);
    im.rect(4, 13, 7, 13, BONE[1]);
  },
  ash(im) {
    sculpt(im, [ball(7, 12, 5, 2)], [0, 1, 2, 19]);
    dots(im, FIRE[2], [
      [6, 11],
      [9, 12],
    ]);
  },
  ember(im) {
    dots(im, FIRE[2], [
      [4, 12],
      [9, 13],
      [12, 10],
    ]);
    dots(im, FIRE[3], [
      [4, 11],
      [9, 12],
    ]);
    dots(im, FIRE[1], [
      [5, 12],
      [10, 13],
      [12, 11],
    ]);
  },
  shard(im) {
    dots(im, WOOD[2], [
      [3, 12],
      [4, 12],
      [4, 11],
      [9, 13],
      [10, 12],
      [10, 13],
      [12, 9],
    ]);
    dots(im, WOOD[3], [
      [4, 10],
      [10, 11],
    ]);
    dots(im, WOOD[1], [
      [5, 12],
      [11, 13],
      [13, 9],
    ]);
  },
  page(im) {
    im.rect(3, 9, 8, 13, 3);
    for (const y of [10, 12]) im.rect(4, y, 7, y, 2);
    im.rect(10, 11, 13, 14, BONE[2]);
    im.rect(11, 12, 12, 12, 1);
  },
  ink(im) {
    im.rect(4, 10, 7, 13, 12);
    im.rect(5, 9, 6, 9, 2);
    for (const [x, y] of [
      [10, 12],
      [11, 12],
      [11, 13],
      [13, 11],
    ] as const)
      im.set(x, y, 12);
  },
  urnlet(im) {
    sculpt(im, [ball(7, 11, 2.8, 2.8)], WOOD);
    im.rect(6, 7, 8, 8, WOOD[3]);
    dots(im, WOOD[2], [
      [11, 13],
      [12, 13],
      [12, 12],
    ]);
  },
  honey(im) {
    for (let y = 9; y < 14; y++)
      for (let x = 2; x < 14; x++)
        if ((x - 7.5) ** 2 / 30 + (y - 11) ** 2 / 5 < 1) im.set(x, y, 46);
    im.rect(4, 10, 7, 10, 3);
    im.set(11, 12, 47);
  },
  wing(im) {
    sculpt(im, [ball(6, 11, 3.4, 1.6)], WATER);
    sculpt(im, [ball(11, 12, 2.6, 1.3)], METAL);
  },
  glass(im) {
    dots(im, WATER[3], [
      [4, 12],
      [5, 11],
      [9, 13],
      [12, 10],
    ]);
    dots(im, WATER[2], [
      [5, 12],
      [10, 13],
      [12, 11],
    ]);
    dots(im, 3, [
      [4, 11],
      [9, 12],
    ]);
  },
  nailbox(im) {
    im.rect(4, 9, 11, 13, WOOD[2]);
    im.rect(5, 9, 10, 10, 0);
    dots(im, METAL[3], [
      [6, 9],
      [8, 8],
      [9, 9],
    ]);
    line(im, 12, 13, 14, 11, METAL[2]);
  },
  sap(im) {
    sculpt(im, [ball(7, 12, 4, 2)], [44, 22, 46, 47]);
    im.set(12, 13, 46);
  },
  ice(im) {
    sculpt(im, [ball(6, 11, 3.4, 2.8)], [13, 14, 15, 3]);
    sculpt(im, [ball(11, 12, 2.2, 1.8)], [13, 14, 15, 3]);
  },
  sail(im) {
    sculpt(im, [tube(3, 12, 3, 12, 11, 2.6)], BONE);
    line(im, 5, 11, 12, 12, BONE[0]);
  },
  saltlump(im) {
    for (const [x, y, w] of [
      [3, 9, 5],
      [9, 11, 4],
    ] as const) {
      im.rect(x, y, x + w - 1, y + 3, 38);
      im.rect(x, y, x + w - 1, y, 3);
      im.rect(x + w - 1, y + 1, x + w - 1, y + 3, 42);
    }
  },
};

export const LITTER_NAMES: readonly string[] = Object.keys(LITTER);

export function litterSprites(): SpriteDef[] {
  return LITTER_NAMES.map((n) => {
    const im = new Img(16, 16);
    (LITTER[n] as Draw)(im);
    const plain = /puddle|oil|honey|silk|petal|ember|rootlet|shaving|straw|kelp/.test(n);
    return toSprite(`tile.dg_l_${n}`, GROUP, [8, 14], { base: plain ? im : outlined(im) });
  });
}
