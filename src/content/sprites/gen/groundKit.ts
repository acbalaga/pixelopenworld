import { Img, type Tones4 } from './img';

/**
 * Shared pieces for ground, water, roofs, windows and doors. Ground stays quiet: one flat tone with
 * a few small marks grouped into shapes the eye can name (a tuft, a pebble, a ripple), so figures
 * standing on it read first. Everything wraps at the tile edge.
 */

const FOLIAGE: Tones4 = [8, 9, 10, 11];
const WOOD: Tones4 = [4, 5, 6, 7];
const WATER: Tones4 = [12, 13, 14, 15];

export function fill(c: number): Img {
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, c);
  return im;
}

/** Sets a pixel, wrapping round the tile. */
export function wrap(im: Img, x: number, y: number, c: number): void {
  im.set(((x % im.w) + im.w) % im.w, ((y % im.h) + im.h) % im.h, c);
}

/** Points spread over a 16 x 16 tile, one to a cell of a jittered grid, so marks never clump. */
export function scatter(r: () => number, cells: number): [number, number][] {
  const step = 16 / cells;
  const out: [number, number][] = [];
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++)
      out.push([
        Math.floor((i + 0.15 + r() * 0.7) * step),
        Math.floor((j + 0.15 + r() * 0.7) * step),
      ]);
  return out;
}

/** Meadow grass: a flat green with small three-blade tufts and a few dark dips. `lush` 0 to 1. */
export function grassTile(r: () => number, lush: number): Img {
  const im = fill(FOLIAGE[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.14 + lush * 0.3) {
      // A tuft: two side blades, a taller one between, and its shadow at the root.
      wrap(im, x, y, FOLIAGE[2]);
      wrap(im, x + 2, y, FOLIAGE[2]);
      wrap(im, x + 1, y - 1, r() < 0.3 + lush * 0.3 ? FOLIAGE[3] : FOLIAGE[2]);
      wrap(im, x + 1, y, FOLIAGE[2]);
      wrap(im, x + 1, y + 1, FOLIAGE[0]);
      wrap(im, x + 2, y + 1, FOLIAGE[0]);
    } else if (k < 0.5) {
      // A single leaning blade.
      wrap(im, x, y, FOLIAGE[2]);
      wrap(im, x + 1, y - 1, FOLIAGE[2]);
    } else if (k < 0.6) {
      wrap(im, x, y, FOLIAGE[0]);
      wrap(im, x + 1, y, FOLIAGE[0]);
    }
  }
  return im;
}

/** Trodden earth: a flat brown with half-buried pebbles and short scuffs. */
export function dirtTile(r: () => number, t: Tones4 = WOOD): Img {
  const im = fill(t[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.18) {
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y, t[2]);
      wrap(im, x, y + 1, t[2]);
      wrap(im, x + 1, y + 1, t[0]);
      wrap(im, x + 2, y + 1, t[0]);
      if (r() < 0.4) wrap(im, x, y, t[3]);
    } else if (k < 0.4) {
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y, t[2]);
    } else if (k < 0.55) {
      wrap(im, x, y, t[0]);
      wrap(im, x + 1, y, t[0]);
    }
  }
  return im;
}

/**
 * Water in one phase: curved wavelets with a dark trough under them, and a glint or two. The
 * second phase carries every wavelet along and flattens it, so the surface rolls.
 */
export function waterTile(
  r: () => number,
  phase: number,
  base: number,
  crest: number,
  trough: number | null,
  glint: number,
  waves = 4,
): Img {
  const im = fill(base);
  const spots = scatter(r, 3);
  for (let k = 0; k < waves; k++) {
    const [x0, y] = spots[(k * 2 + (k > 4 ? 1 : 0)) % spots.length] as [number, number];
    const x = x0 + phase * 2;
    const len = 5 + Math.floor(r() * 2);
    for (let i = 0; i < len; i++) {
      // The ends dip a row, so the crest is an arc.
      const dip = phase === 0 && (i === 0 || i === len - 1) ? 1 : 0;
      wrap(im, x + i, y + dip, crest);
      if (trough !== null && i > 0 && i < len - 1) wrap(im, x + i, y + 1, trough);
    }
    if (k % 2 === phase) wrap(im, x + 1 + Math.floor(len / 2), y, glint);
  }
  return im;
}

/** Wind-rippled ground (sand): broad low ridges, each a broken lit line with shade under it. */
export function rippleTile(r: () => number, base: number, shade: number, fleck: number): Img {
  const im = fill(base);
  for (const y0 of [2, 7, 12]) {
    const x0 = Math.floor(r() * 16);
    const len = 7 + Math.floor(r() * 4);
    const turn = r() * 6;
    for (let i = 0; i < len; i++)
      wrap(im, x0 + i, y0 + Math.round(Math.sin(i * 0.7 + turn) * 0.8), shade);
  }
  for (let k = 0; k < 3; k++) wrap(im, Math.floor(r() * 16), Math.floor(r() * 16), fleck);
  return im;
}

/**
 * Courses of round-ended roof tiles. Each has a lit upper left, a shaded right side and a dark gap
 * under its curved foot. Four rows of tiles to a map tile, staggered, so pieces join on all sides.
 */
export function shingles(t: Tones4): Img {
  const im = fill(t[1]);
  for (let row = 0; row < 4; row++) {
    const y = row * 4;
    const off = row % 2 === 0 ? 0 : 2;
    for (let k = 0; k < 4; k++) {
      const x = off + k * 4;
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y, t[2]);
      wrap(im, x, y + 1, t[2]);
      wrap(im, x, y + 2, t[2]);
      wrap(im, x + 3, y, t[0]);
      wrap(im, x + 3, y + 1, t[0]);
      wrap(im, x + 3, y + 2, t[0]);
      wrap(im, x, y + 3, t[0]);
      wrap(im, x + 2, y + 3, t[0]);
      wrap(im, x + 3, y + 3, t[0]);
    }
  }
  return im;
}

/** A four pane window with a glint across the glass, a lit lintel and a sill with its shadow. */
export function windowIn(
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  glass: Tones4 = WATER,
  frame: Tones4 = WOOD,
): void {
  im.rect(x0, y0, x1, y1, frame[0]);
  im.rect(x0, y0, x1, y0, frame[2]);
  im.rect(x0, y0, x0, y1, frame[1]);
  im.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, glass[1]);
  for (let y = y0 + 1; y < y1; y++)
    for (let x = x0 + 1; x < x1; x++) {
      const d = x - x0 + (y - y0);
      if (d < 5) im.set(x, y, glass[2]);
      if (d === 4 || d === 9) im.set(x, y, glass[3]);
    }
  // The shadow the lintel throws on the glass, then the glazing bars.
  im.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 1, glass[0]);
  const mx = Math.floor((x0 + x1) / 2);
  const my = Math.floor((y0 + y1 + 1) / 2);
  im.rect(mx, y0 + 1, mx + ((x1 - x0) % 2), y1 - 1, frame[1]);
  im.rect(x0 + 1, my, x1 - 1, my, frame[1]);
  im.rect(x0 - 1, y1 + 1, x1 + 1, y1 + 1, frame[3]);
  im.rect(x0, y1 + 2, x1 + 1, y1 + 2, frame[0]);
}

/** A plank door in its frame: an arched head, two iron straps, a handle and a worn step. */
export function doorIn(
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  step: number,
  handle: number,
  t: Tones4 = WOOD,
): void {
  im.rect(x0, y0, x1, 15, t[0]);
  im.rect(x0, y0, x1, y0, t[2]);
  im.rect(x0, y0, x0, 14, t[1]);
  im.rect(x0 + 1, y0 + 1, x1 - 1, 14, t[2]);
  im.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 1, t[0]);
  im.set(x0 + 1, y0 + 2, t[0]);
  im.set(x1 - 1, y0 + 2, t[0]);
  for (let x = x0 + 1; x < x1; x++) {
    const k = (x - x0 - 1) % 3;
    if (k === 0) im.rect(x, y0 + 3, x, 14, t[3]);
    if (k === 2) im.rect(x, y0 + 2, x, 14, t[1]);
  }
  for (const y of [y0 + 4, 12]) {
    im.rect(x0 + 1, y, x1 - 2, y, 28);
    im.set(x0 + 1, y, 29);
  }
  im.rect(x1 - 2, 9, x1 - 2, 10, handle);
  im.rect(x0, 15, x1, 15, step);
}
