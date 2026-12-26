import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, toSprite, type Tones4 } from './img';

/**
 * Sprites for things in flight (G6a playtest: bolts and arrows were colored squares). Arrows have
 * eight facings. Bolts have two frames that the renderer alternates, so they flicker. 14 x 14
 * with the anchor at the center, so the sprite sits on the projectile's own position.
 */

const SIZE = 14;
const C = 7;
const FIRE: Tones4 = [20, 21, 22, 23];
const STONE: Tones4 = [16, 17, 18, 19];
const VIOLET: Tones4 = [24, 25, 26, 27];
const BILE: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const WIND: Tones4 = [28, 30, 15, 3];

/** East, south east, south, south west, west, north west, north, north east. */
export const ARROW_FACINGS = 8;
const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/** Frame name of the arrow facing a velocity (any scale). */
export function arrowFrame(vx: number, vy: number): string {
  const a = Math.atan2(vy, vx);
  const k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  return `d${k}`;
}

function arrowImg(k: number): Img {
  const [dx, dy] = DIRS[k] as readonly [number, number];
  const im = new Img(SIZE, SIZE);
  const diag = dx !== 0 && dy !== 0;
  const half = diag ? 3 : 5;
  const at = (i: number, side = 0): [number, number] => [
    C + dx * i - dy * side,
    C + dy * i + dx * side,
  ];
  for (let i = -half; i <= half; i++) {
    const [x, y] = at(i);
    im.set(x, y, i < 0 ? 5 : 6);
  }
  // Head: a lit point with two barbs behind it.
  const tip = at(half + 1);
  im.set(tip[0], tip[1], 31);
  for (const s of [-1, 1]) {
    const [x, y] = at(half - 1, s);
    im.set(x, y, 30);
  }
  const [hx, hy] = at(half);
  im.set(hx, hy, 29);
  // Fletching: two feathers at the tail.
  for (const s of [-1, 1]) {
    for (const i of [-half, -half + 1]) {
      const [x, y] = at(i, s);
      im.set(x, y, i === -half ? 2 : 3);
    }
  }
  return outlined(im);
}

function orb(tones: Tones4, r: number, flick: boolean): Img {
  const im = new Img(SIZE, SIZE);
  shadedEllipse(im, C, C, r, r, tones);
  // A flicker: a bright core and a spark that swaps sides between the two frames.
  im.set(C - 1, C - 1, tones[3]);
  im.set(flick ? C + r : C - r - 1, flick ? C - 2 : C + 1, tones[2]);
  im.set(flick ? C - 1 : C + 1, flick ? C + r : C - r - 1, tones[3]);
  return outlined(im);
}

function stoneImg(flip: boolean): Img {
  const im = new Img(SIZE, SIZE);
  const rows = ['..xxx..', '.xXXXx.', 'xXXWXXx', 'xXXXXXx', '.xXXXx.', '..xxx..'];
  const key: Record<string, number> = { x: STONE[0], X: STONE[2], W: STONE[3] };
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[flip ? row.length - 1 - x : x] as string;
      if (ch !== '.') im.set(C - 3 + x, C - 3 + y, key[ch] as number);
    }
  });
  return outlined(im);
}

/** Every projectile sprite. */
export function projectileSprites(): SpriteDef[] {
  const arrow: Record<string, Img> = {};
  for (let k = 0; k < ARROW_FACINGS; k++) arrow[`d${k}`] = arrowImg(k);
  return [
    toSprite('proj.archery', 'core', [C, C], arrow),
    toSprite('proj.ember', 'core', [C, C], { a: orb(FIRE, 3, false), b: orb(FIRE, 3, true) }),
    toSprite('proj.hexing', 'core', [C, C], { a: orb(VIOLET, 3, false), b: orb(VIOLET, 3, true) }),
    toSprite('proj.stone', 'core', [C, C], { a: stoneImg(false), b: stoneImg(true) }),
    toSprite('proj.tide', 'core', [C, C], { a: orb(WATER, 3, false), b: orb(WATER, 3, true) }),
    toSprite('proj.gale', 'core', [C, C], { a: orb(WIND, 3, false), b: orb(WIND, 3, true) }),
    toSprite('proj.none', 'core', [C, C], { a: orb(BILE, 2, false), b: orb(BILE, 2, true) }),
  ];
}
