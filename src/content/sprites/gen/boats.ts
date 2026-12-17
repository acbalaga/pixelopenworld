import type { SpriteDef } from '../types';
import { Img, outlined, toSprite, type Tones4 } from './img';

/*
 * The three boats (POW-M8-05 part B): Skiff, Sloop and Cutter, seen from above and a little in
 * front like the rest of the world. Each has three facings (east, north, south; west is east
 * flipped) and two sails (up, down), and a wake of two phases. Hulls grow with the tier. Light
 * from the top left (tech/03 art bible).
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const WATER: Tones4 = [12, 13, 14, 15];
const PALE = 3;

interface Look {
  /** Hull length and beam, in pixels. */
  len: number;
  beam: number;
  hull: Tones4;
  trim: number;
  sail: number;
  /** Masts, as a fraction of the length from the stern, and the sail height of each. */
  masts: readonly [number, number][];
}

const LOOKS: Readonly<Record<string, Look>> = {
  skiff: { len: 18, beam: 8, hull: WOOD, trim: WOOD[0], sail: 3, masts: [[0.45, 9]] },
  sloop: { len: 26, beam: 10, hull: STONE, trim: STONE[0], sail: 3, masts: [[0.45, 14]] },
  cutter: {
    len: 34,
    beam: 12,
    hull: FLAME,
    trim: FLAME[0],
    sail: 3,
    masts: [
      [0.3, 16],
      [0.62, 12],
    ],
  },
};

/** The hull's half beam at a distance `t` (0 stern to 1 bow): a flat stern, a full waist, a point at the bow. */
const halfBeam = (t: number, beam: number): number =>
  (beam / 2) *
  (t > 0.7 ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)) : 0.78 + 0.22 * (t / 0.7));

/** The hull along +x, bow to the right, in a `size` square centred on (size/2, size/2). */
function hullEast(look: Look, size: number): Img {
  const im = new Img(size, size);
  const x0 = Math.floor((size - look.len) / 2);
  const cy = Math.floor(size / 2);
  for (let i = 0; i < look.len; i++) {
    const t = i / (look.len - 1);
    const hb = Math.max(0.6, halfBeam(t, look.beam));
    for (let dy = -Math.floor(hb); dy <= Math.floor(hb); dy++) {
      const edge = Math.abs(dy) >= Math.floor(hb);
      const tone = edge ? look.hull[0] : dy < 0 ? look.hull[3] : look.hull[2];
      im.set(x0 + i, cy + dy, tone);
    }
  }
  // The deck: a lighter strip down the waist, and a thwart or two.
  for (let i = 3; i < look.len - 4; i++) im.set(x0 + i, cy, look.hull[3]);
  for (const f of [0.35, 0.6]) {
    const x = x0 + Math.floor(look.len * f);
    im.rect(x, cy - 1, x, cy + 1, look.hull[1]);
  }
  // The rail: a bright line along the upper edge.
  for (let i = 2; i < look.len - 3; i++) {
    const t = i / (look.len - 1);
    im.set(x0 + i, cy - Math.floor(halfBeam(t, look.beam)), PALE);
  }
  return im;
}

/** Turns an east-facing square a quarter turn. `dir` is where the bow points. */
function turned(src: Img, dir: 'e' | 'n' | 's'): Img {
  if (dir === 'e') return src;
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) {
      const c = src.get(x, y);
      if (c === null) continue;
      // North: bow up (x, y) -> (y, size-1-x). South: bow down (x, y) -> (size-1-y, x).
      if (dir === 'n') out.set(y, src.w - 1 - x, c);
      else out.set(src.h - 1 - y, x, c);
    }
  return out;
}

function sails(im: Img, look: Look, dir: 'e' | 'n' | 's', up: boolean, size: number): void {
  const x0 = Math.floor((size - look.len) / 2);
  const cy = Math.floor(size / 2);
  for (const [f, h] of look.masts) {
    const mx = x0 + Math.floor(look.len * f);
    if (dir === 'e') {
      // Side on: a mast and a triangular sail sweeping aft, or a furled roll on the boom.
      im.rect(mx, cy - h, mx, cy, WOOD[0]);
      if (up) {
        for (let y = 1; y < h; y++) {
          const w = Math.floor(((h - y) / h) * (look.len * 0.32));
          im.rect(mx - w, cy - h + y, mx - 1, cy - h + y, y % 4 === 0 ? PALE : look.sail);
        }
        im.rect(mx - Math.floor(look.len * 0.32), cy - 2, mx, cy - 2, WOOD[1]);
      } else {
        im.rect(mx - Math.floor(look.len * 0.28), cy - 3, mx, cy - 2, PALE);
      }
    }
  }
}

/** Head-on facings put the mast on the axis, drawn after the turn so it stays upright. */
function mastsAfterTurn(im: Img, look: Look, dir: 'n' | 's', up: boolean, size: number): void {
  const cx = Math.floor(size / 2);
  const y0 = Math.floor((size - look.len) / 2);
  for (const [f, h] of look.masts) {
    // Along the hull, stern to bow runs bottom to top for north and top to bottom for south.
    const along = Math.floor(look.len * f);
    const hy = dir === 'n' ? y0 + look.len - 1 - along : y0 + along;
    im.rect(cx, hy - h, cx, hy, WOOD[0]);
    if (up) {
      const w = Math.floor(look.beam * 0.7);
      for (let y = 1; y < h; y++) {
        const half = Math.max(1, Math.floor((w * (h - y)) / h / 1.2));
        im.rect(cx - half, hy - h + y, cx + half, hy - h + y, y % 4 === 0 ? PALE : look.sail);
      }
    } else im.rect(cx - 1, hy - 3, cx + 1, hy - 2, PALE);
  }
}

function boat(tier: string): SpriteDef {
  const look = LOOKS[tier] as Look;
  const size = look.len + 8 + Math.max(...look.masts.map((m) => m[1]));
  const frames: Record<string, Img> = {};
  for (const dir of ['e', 'n', 's'] as const)
    for (const up of [true, false]) {
      const base = turned(hullEast(look, size), dir);
      const im = new Img(size, size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) im.set(x, y, base.get(x, y));
      if (dir === 'e') sails(im, look, 'e', up, size);
      else mastsAfterTurn(im, look, dir, up, size);
      frames[`${dir}_${up ? 'up' : 'down'}`] = outlined(im);
    }
  return toSprite(`boat.${tier}`, 'core', [Math.floor(size / 2), Math.floor(size / 2) + 2], frames);
}

/** The wake behind a moving boat: two short rings of foam that spread between two phases. */
function wake(v: number): SpriteDef {
  const im = new Img(20, 8);
  const w = 5 + v * 3;
  for (const [y, dx] of [
    [3, 0],
    [4, 2],
  ] as const) {
    im.rect(10 - w + dx, y, 10 - w + dx + 2, y, v === 0 ? PALE : WATER[3]);
    im.rect(10 + w - dx - 2, y, 10 + w - dx, y, v === 0 ? PALE : WATER[3]);
  }
  im.set(10, 5 + v, PALE);
  return toSprite(`fx.wake_${v}`, 'core', [10, 4], { base: im });
}

export function boatSprites(): SpriteDef[] {
  return [boat('skiff'), boat('sloop'), boat('cutter'), wake(0), wake(1)];
}
