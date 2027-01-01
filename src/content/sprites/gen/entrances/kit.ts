import { box, disc, dots, line, ring } from '../draw';
import {
  domeLight,
  Img,
  layCourses,
  rng,
  shadedEllipse,
  type Tones4,
  toneStep,
} from '../img';

/** What the pictures of the ways in are drawn with (`./index`). */


export const W = 50;
export const H = 48;
/** The middle column, and the lowest row: where the picture meets the ground in front of the door. */
export const MID = 25;
export const FOOT = 45;
export const DARK = 0;
export const SOOT = 1;
export const PALE = 3;

export const WOOD: Tones4 = [4, 5, 6, 7];
export const LEAF: Tones4 = [8, 9, 10, 11];
export const WATER: Tones4 = [12, 13, 14, 15];
export const STONE: Tones4 = [16, 17, 18, 19];
export const FLAME: Tones4 = [20, 21, 22, 23];
export const VIOLET: Tones4 = [24, 25, 26, 27];
export const METAL: Tones4 = [28, 29, 30, 31];
export const BARK: Tones4 = [32, 33, 34, 35];
export const ROSE: Tones4 = [40, 41, 42, 43];
export const STRAW: Tones4 = [44, 45, 46, 47];
export const SNOW: Tones4 = [29, 30, 31, PALE];
export const ICE: Tones4 = [13, 14, 15, 31];
export const PEAT: Tones4 = [DARK, 32, 33, 34];
export const SAND: Tones4 = [34, 35, 7, 39];
export const RED: Tones4 = [32, 33, 5, 6];
export const BONE: Tones4 = [SOOT, 2, 19, PALE];
export const BRICK: Tones4 = [32, 20, 5, 6];
export const SALT: Tones4 = [30, 19, 31, PALE];

type Test = (x: number, y: number) => boolean;

// ---- Strokes

/** Craggy rock wherever `inside` says: flat faces that catch the light as a dome would. */
export function crag(im: Img, inside: Test, t: Tones4, seed: number, cell = 7): void {
  const r = rng(seed);
  const sites: { x: number; y: number; k: number }[] = [];
  for (let gy = 0; gy * cell < im.h + cell; gy++)
    for (let gx = 0; gx * cell < im.w + cell; gx++) {
      const x = (gx + r()) * cell;
      const y = (gy + r()) * cell;
      const light = domeLight((x - MID) / 27, (y - 30) / 24) + (r() - 0.5) * 0.5;
      sites.push({ x, y, k: toneStep(light) });
    }
  const near = (x: number, y: number): number => {
    let best = 0;
    let d = Infinity;
    sites.forEach((s, i) => {
      const e = (s.x - x) ** 2 + ((s.y - y) * 1.25) ** 2;
      if (e < d) {
        d = e;
        best = i;
      }
    });
    return best;
  };
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      if (!inside(x, y)) continue;
      const i = near(x, y);
      let k = sites[i]!.k;
      if (near(x + 1, y) !== i || near(x, y + 1) !== i) k = Math.max(0, k - 1);
      else if (near(x - 1, y) !== i && k < 3) k++;
      im.set(x, y, t[k]!);
    }
}

/** Inside a heap with a ragged edge: `rx` and `ry` from its foot on the ground line. */
export function heap(rx: number, ry: number, seed: number, cx = MID): Test {
  const r = rng(seed);
  const wob = [r() * 6, r() * 6, r() * 6];
  return (x, y) => {
    if (y > FOOT) return false;
    const a = Math.atan2(FOOT - y, x - cx);
    const edge =
      1 + 0.06 * Math.sin(a * 5 + wob[0]!) + 0.05 * Math.sin(a * 9 + wob[1]!) + 0.03 * Math.sin(a * 15 + wob[2]!);
    return Math.hypot((x - cx) / rx, (y - FOOT) / ry) <= edge;
  };
}

/** The dark of an opening: round at the top, or square with `round` 0. Steps of `tread` go down into it. */
export function hole(
  im: Img,
  w: number,
  h: number,
  o: { cx?: number; base?: number; round?: number; rim?: number; tread?: Tones4 } = {},
): void {
  const { cx = MID, base = FOOT, round = w / 2, rim, tread } = o;
  const half = w / 2;
  const inside: Test = (x, y) => {
    const dx = Math.abs(x + 0.5 - cx);
    if (dx > half || y > base || y <= base - h) return false;
    const up = base - h + round - y;
    return up <= 0 || Math.hypot(dx / half, up / Math.max(1, round)) <= 1;
  };
  for (let y = base - h - 2; y <= base; y++)
    for (let x = Math.floor(cx - half) - 2; x <= cx + half + 2; x++) {
      if (inside(x, y)) {
        im.set(x, y, inside(x, y - 2) && inside(x - 2, y) ? DARK : SOOT);
      } else if (
        rim !== undefined &&
        (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x + 1, y + 1))
      )
        im.set(x, y, rim);
    }
  if (tread)
    for (let k = 0; k < 3; k++) {
      const y = base - k * 3;
      for (let x = 0; x < im.w; x++)
        if (inside(x, y) && inside(x - k, y) && inside(x + k, y)) im.set(x, y, tread[2 - k]!);
    }
}

/** Laid stone or brick over a rectangle, darker down the right side. */
export function masonry(
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: Tones4,
  seed: number,
  course = 5,
): void {
  const part = new Img(x1 - x0 + 1, y1 - y0 + 1);
  layCourses(
    part,
    rng(seed),
    t,
    Array.from({ length: Math.ceil(part.h / course) }, () => course),
  );
  for (let y = 0; y < part.h; y++)
    for (let x = 0; x < part.w; x++) {
      const c = part.get(x, y);
      if (c === null) continue;
      const k = t.indexOf(c);
      const shade = x > part.w * 0.78 ? 1 : 0;
      im.set(x0 + x, y0 + y, t[Math.max(0, k - shade)]!);
    }
}

/** Upright boards over a rectangle. */
export function boards(
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: Tones4,
  wide = 4,
): void {
  for (let x = x0; x <= x1; x++) {
    const i = (x - x0) % wide;
    im.rect(x, y0, x, y1, i === 0 ? t[0] : i === 1 ? t[2] : t[1]);
  }
  im.rect(x0, y0, x1, y0, t[3]);
}

/** A gable roof of straight courses, its ridge at `top`, `over` px past the walls at the eaves. */
export function gable(im: Img, x0: number, x1: number, top: number, eaves: number, t: Tones4): void {
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  for (let y = top; y <= eaves; y++) {
    const w = Math.round(((y - top) / (eaves - top)) * half);
    for (let x = Math.ceil(mid - w); x <= mid + w; x++) {
      const lit = x < mid;
      const course = (y - top) % 4 === 3;
      im.set(x, y, course ? t[0] : lit ? t[2] : t[1]);
    }
    im.set(Math.ceil(mid - w), y, t[3]);
  }
}

/** Two posts and a beam. */
export function frame(im: Img, w: number, h: number, t: Tones4, base = FOOT, cx = MID): void {
  const x0 = Math.round(cx - w / 2);
  const x1 = Math.round(cx + w / 2) - 1;
  for (const x of [x0 - 3, x1 + 1]) {
    im.rect(x, base - h, x + 2, base, t[1]);
    im.rect(x, base - h, x, base, t[3]);
    im.rect(x + 2, base - h, x + 2, base, t[0]);
  }
  im.rect(x0 - 5, base - h - 3, x1 + 5, base - h, t[1]);
  im.rect(x0 - 5, base - h - 3, x1 + 5, base - h - 3, t[3]);
  im.rect(x0 - 5, base - h, x1 + 5, base - h, t[0]);
}

/** Grass along the top edge of whatever is drawn, and hanging over it. */
export function turf(im: Img, t: Tones4, seed: number, from = 0, to = W): void {
  const r = rng(seed);
  for (let x = from; x < to; x++) {
    let y = 0;
    while (y < im.h && im.get(x, y) === null) y++;
    if (y >= FOOT - 4) continue;
    const deep = 3 + Math.floor(r() * 4);
    for (let j = 0; j < deep; j++) im.set(x, y + j, j === 0 ? t[3] : j < deep - 1 ? t[2] : t[1]);
    if (r() < 0.25) im.set(x, y - 1, t[2]);
  }
}

/** A grassed mound, its blades drawn in short strokes. */
export function mound(im: Img, rx: number, ry: number, t: Tones4, seed: number): void {
  const r = rng(seed);
  const inside = heap(rx, ry, seed);
  for (let y = 0; y <= FOOT; y++)
    for (let x = 0; x < im.w; x++)
      if (inside(x, y))
        im.set(x, y, t[toneStep(domeLight((x - MID) / rx, ((y - FOOT) / ry) * 1.3 + 0.55))]);
  for (let k = 0; k < rx * ry * 0.16; k++) {
    const x = Math.floor(r() * im.w);
    const y = Math.floor(r() * FOOT);
    const c = im.get(x, y);
    if (c === null || !inside(x, y + 2)) continue;
    const i = t.indexOf(c);
    if (i < 0) continue;
    im.set(x, y, t[Math.min(3, i + 1)]);
    im.set(x, y + 1, t[Math.max(0, i - 1)]);
  }
}

/** A lantern on a hook: a small case with a flame in it. */
export function lantern(im: Img, x: number, y: number, flame: Tones4 = FLAME): void {
  im.rect(x, y, x + 3, y, METAL[0]);
  im.rect(x, y + 1, x + 3, y + 4, flame[2]);
  im.rect(x + 1, y + 2, x + 2, y + 3, flame[3]);
  im.rect(x, y + 5, x + 3, y + 5, METAL[0]);
  im.set(x + 1, y - 1, METAL[1]);
}

/** A round hollow log or trunk standing up, bark in long strokes, roots at its foot. */
export function trunk(im: Img, half: number, top: number, t: Tones4, seed: number): void {
  const r = rng(seed);
  for (let y = top; y <= FOOT; y++) {
    const flare = Math.max(0, y - (FOOT - 12));
    const w = half + Math.round((flare * flare) / 26);
    for (let x = MID - w; x <= MID + w; x++) {
      const d = (x - MID) / w;
      im.set(x, y, t[d < -0.72 ? 1 : d < -0.2 ? 2 : d < 0.45 ? 1 : 0]);
    }
  }
  for (let k = 0; k < half * 3; k++) {
    const x = MID - half + Math.floor(r() * half * 2);
    const y = top + Math.floor(r() * (FOOT - top - 10));
    const n = 4 + Math.floor(r() * 7);
    const c = r() < 0.6 ? t[0] : t[3];
    for (let j = 0; j < n; j++) if (im.get(x, y + j) !== null) im.set(x, y + j, c);
  }
}

/** A square tower with its door at the foot. */
export function tower(im: Img, half: number, top: number, t: Tones4, seed: number, crenels = true): void {
  masonry(im, MID - half, top + 4, MID + half - 1, FOOT, t, seed);
  im.rect(MID - half - 2, top + 4, MID + half + 1, top + 6, t[2]);
  im.rect(MID - half - 2, top + 4, MID + half + 1, top + 4, t[3]);
  im.rect(MID - half - 2, top + 7, MID + half + 1, top + 7, t[0]);
  if (crenels)
    for (let x = MID - half - 2; x < MID + half; x += 7) {
      im.rect(x, top, x + 3, top + 3, t[2]);
      im.rect(x, top, x + 3, top, t[3]);
      im.rect(x + 3, top + 1, x + 3, top + 3, t[1]);
    }
}

/** A narrow lit or dark window. */
export function slit(im: Img, x: number, y: number, c: number = DARK): void {
  im.rect(x, y, x + 2, y + 5, c);
  im.rect(x, y, x + 2, y, SOOT);
}

/** Cellar doors laid back against a low kerb, both leaves thrown open, with steps going down. */
export function cellar(im: Img, t: Tones4, kerb: Tones4): void {
  masonry(im, 9, 26, 40, FOOT, kerb, 7, 5);
  im.rect(15, 28, 34, FOOT, DARK);
  for (let k = 0; k < 4; k++) {
    const y = FOOT - k * 4;
    im.rect(15 + k, y - 1, 34 - k, y, k < 2 ? kerb[2 - k]! : kerb[0]);
  }
  for (const [x, lean] of [
    [3, 1],
    [35, -1],
  ] as const)
    for (let i = 0; i < 12; i++) {
      const rise = lean > 0 ? 11 - i : i;
      const y0 = 22 - Math.round(rise * 0.4);
      im.rect(x + i, y0, x + i, y0 + 20, i % 4 === 0 ? t[0] : lean > 0 ? t[2] : t[1]);
      im.set(x + i, y0, t[3]);
      im.rect(x + i, y0 + 5, x + i, y0 + 6, METAL[1]);
      im.rect(x + i, y0 + 15, x + i, y0 + 16, METAL[1]);
    }
}

/** A few pebbles and tufts at the foot, either side of the way. */
export function litter(im: Img, t: Tones4, seed: number): void {
  const r = rng(seed);
  for (let k = 0; k < 5; k++) {
    const x = k % 2 ? 3 + Math.floor(r() * 10) : 36 + Math.floor(r() * 9);
    shadedEllipse(im, x + 1, FOOT - 1, 2 + r(), 1.6, t);
  }
}

/** A hut front: boards or stone, a gable, and a doorway. */
export function hut(
  im: Img,
  half: number,
  wall: number,
  top: number,
  walls: (x0: number, y0: number, x1: number, y1: number) => void,
  roof: Tones4,
): void {
  walls(MID - half, wall, MID + half - 1, FOOT);
  gable(im, MID - half - 4, MID + half + 3, top, wall + 2, roof);
}

// ---- The pictures

export type Draw = (im: Img) => void;
/** A land's pictures, by the dungeon's short name. */
export type Ways = Readonly<Record<string, Draw>>;
/** A cave in rock: the plainest way in, and what most of the others are built on. */
export const cave =
  (t: Tones4, seed: number, rx = 23, ry = 36, w = 14, h = 20): Draw =>
  (im) => {
    crag(im, heap(rx, ry, seed), t, seed);
    hole(im, w, h, { rim: t[0] });
  };

/** Two uprights and a capstone. */
export function dolmen(im: Img, t: Tones4, seed: number, w = 12, h = 17): void {
  const r = rng(seed);
  const half = w / 2;
  hole(im, w, h, { round: 0 });
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? MID - half - 6 : MID + half;
    for (let y = FOOT - h; y <= FOOT; y++)
      for (let i = 0; i < 6; i++)
        im.set(x0 + i, y, t[i === 0 ? 3 : i > 4 ? 0 : r() < 0.15 ? 1 : 2]);
  }
  for (let i = -half - 9; i < half + 9; i++) {
    const y = FOOT - h - 6 + (i < -half - 6 || i > half + 5 ? 1 : 0);
    im.rect(MID + i, y, MID + i, FOOT - h, t[1]);
    im.set(MID + i, y, t[3]);
    im.set(MID + i, y + 1, t[2]);
    im.set(MID + i, FOOT - h, t[0]);
  }
}

