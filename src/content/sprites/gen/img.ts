import { litOutline } from '../palette';
import type { AnimDef, AtlasGroup, SpriteDef } from '../types';

/** Small seeded RNG for generators (mulberry32). Same seed, same art, on every machine. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A pixel canvas of palette indices. `null` is transparent. */
export class Img {
  readonly p: (number | null)[][];
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.p = Array.from({ length: h }, () => Array<number | null>(w).fill(null));
  }
  get(x: number, y: number): number | null {
    return this.p[y]?.[x] ?? null;
  }
  set(x: number, y: number, c: number | null): void {
    const row = this.p[y];
    if (row && x >= 0 && x < this.w) row[x] = c;
  }
  rect(x0: number, y0: number, x1: number, y1: number, c: number | null): void {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c);
  }
  /** Paints only pixels that are already filled. */
  recolorWhere(test: (x: number, y: number) => boolean, c: number): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) if (this.get(x, y) !== null && test(x, y)) this.set(x, y, c);
  }
}

/** Moves the drawing vertically so its lowest filled row lands on `row`. */
export function alignBottom(src: Img, row: number): Img {
  let low = -1;
  for (let y = 0; y < src.h; y++) if (src.p[y]?.some((c) => c !== null)) low = y;
  if (low < 0) return src;
  const out = new Img(src.w, src.h);
  const dy = row - low;
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) out.set(x, y + dy, src.get(x, y));
  return out;
}

const CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-';

/** Character used for a palette index in generated text grids. */
export function charFor(index: number): string {
  return CHARS[index] as string;
}

/** Turns drawn images into a SpriteDef with a key built from the indices actually used. */
export function toSprite(
  id: string,
  group: AtlasGroup,
  origin: readonly [number, number],
  frames: Readonly<Record<string, Img>>,
  anims?: Readonly<Record<string, AnimDef>>,
): SpriteDef {
  const names = Object.keys(frames);
  const first = frames[names[0] as string] as Img;
  const used = new Set<number>();
  const grids: Record<string, string[]> = {};
  for (const name of names) {
    const img = frames[name] as Img;
    grids[name] = img.p.map((row) =>
      row
        .map((c) => {
          if (c === null) return '.';
          used.add(c);
          return charFor(c);
        })
        .join(''),
    );
  }
  const key: Record<string, number | null> = { '.': null };
  for (const c of [...used].sort((a, b) => a - b)) key[charFor(c)] = c;
  return {
    id,
    group,
    size: [first.w, first.h],
    origin,
    key,
    frames: grids,
    ...(anims ? { anims } : {}),
  };
}

/**
 * Adds a 1 px closed outline around a silhouette (art bible rule 2). The shaded side (right and
 * below) takes the darkest neutral. The lit side (top and left) takes the dark step of the
 * material it borders, so the light edge breaks up without leaving gaps in the shape. The drawing
 * needs a 1 px clear margin.
 */
export function outlined(src: Img): Img {
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const own = src.get(x, y);
      if (own !== null) {
        out.set(x, y, own);
        continue;
      }
      const lit = src.get(x, y + 1) ?? src.get(x + 1, y);
      const shaded = src.get(x - 1, y) ?? src.get(x, y - 1);
      if (shaded !== null) out.set(x, y, 0);
      else if (lit !== null) out.set(x, y, litOutline(lit));
    }
  }
  return out;
}

/** Four tones of one material, dark to light. */
export type Tones4 = readonly [number, number, number, number];

/**
 * How much light falls on a point of a rounded form, about -0.6 to 1. `dx` and `dy` are the
 * offsets from its middle, -1 to 1. The form is treated as a dome lit from the top left, so the
 * bands of tone curve round it instead of crossing it as straight stripes.
 */
export function domeLight(dx: number, dy: number): number {
  const dz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
  return -dx * 0.46 - dy * 0.66 + dz * 0.6;
}

/** The tone step, 0 to 3, for an amount of light. */
export function toneStep(light: number): 0 | 1 | 2 | 3 {
  return light > 0.88 ? 3 : light > 0.42 ? 2 : light > -0.12 ? 1 : 0;
}

/** Fills an ellipse shaded as a dome lit from the top left. */
export function shadedEllipse(
  im: Img,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tones: Tones4,
): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      im.set(x, y, tones[toneStep(domeLight(dx, dy))]);
    }
  }
}

/**
 * Surface grain: sets short runs of `c` on filled pixels, covering about `chance` of them. Runs of
 * two and three read as texture. Single scattered pixels read as noise.
 */
export function speckle(im: Img, r: () => number, c: number, chance: number): void {
  for (let y = 0; y < im.h; y++) {
    for (let x = 0; x < im.w; x++) {
      if (im.get(x, y) === null || r() >= chance * 0.45) continue;
      const run = r() < 0.4 ? 3 : 2;
      for (let k = 0; k < run; k++) if (im.get(x + k, y) !== null) im.set(x + k, y, c);
      x += run;
    }
  }
}

/** One stone of a laid surface: `x`, `y` its top left, `w` by `h` its size. */
function layStone(
  im: Img,
  x: number,
  y: number,
  w: number,
  h: number,
  t: Tones4,
  worn: boolean,
): void {
  const at = (i: number, j: number, c: number): void => im.set((x + i) % im.w, y + j, c);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1);
      if (corner && w > 2 && h > 2) continue;
      at(i, j, t[2]);
    }
  // A lit upper edge that stops short of the right end, and a shaded foot.
  for (let i = 1; i < (worn ? Math.ceil(w / 2) : w - 1); i++) at(i, 0, t[3]);
  if (h > 3) for (let i = Math.max(2, w - 3); i < w - 1; i++) at(i, h - 1, t[1]);
}

/**
 * Lays courses of rounded stones across the whole image, wrapping left to right so the tile
 * repeats. `t` is mortar shadow, mortar, stone, lit edge. Each course has its own stone widths.
 */
export function layCourses(
  im: Img,
  r: () => number,
  t: Tones4,
  courses: readonly number[],
  y0 = 0,
  wear = 0.5,
): void {
  let y = y0;
  for (const h of courses) {
    im.rect(0, y, im.w - 1, y + h - 1, t[1]);
    let x = Math.floor(r() * 5);
    const end = x + im.w;
    while (x < end) {
      let w = 5 + Math.floor(r() * 4);
      if (end - x - w < 5) w = end - x;
      layStone(im, x, y, w - 1, h - 1, t, r() < wear);
      x += w;
    }
    y += h;
  }
}

/** A cluster of leaves in a crown: its middle and radii. */
export interface Puff {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** Foliage tones, deepest first, then dark, mid, light and the sunlit tips. */
export type LeafTones = readonly [number, number, number, number, number];

/**
 * Draws a crown of foliage as overlapping puffs, back to front in the order given. Each puff is a
 * lit dome with a scalloped rim and a dark crease where it meets the one behind, and the crown as a
 * whole darkens away from the light. Small leaf marks break up the flat tones.
 */
export function leafMass(
  im: Img,
  r: () => number,
  puffs: readonly Puff[],
  tones: LeafTones,
  marks = 0.05,
): void {
  const x0 = Math.min(...puffs.map((p) => p.x - p.rx));
  const x1 = Math.max(...puffs.map((p) => p.x + p.rx));
  const y0 = Math.min(...puffs.map((p) => p.y - p.ry));
  const y1 = Math.max(...puffs.map((p) => p.y + p.ry));
  const level = new Int8Array(im.w * im.h).fill(-1);
  for (const p of puffs) {
    // Leaf lobes round the rim: a few bumps whose phase differs from puff to puff.
    const lobes = Math.max(5, Math.round((p.rx + p.ry) * 0.9));
    const turn = r() * Math.PI * 2;
    // How far this puff sits toward the light, across the whole crown.
    const gx = ((p.x - x0) / Math.max(1, x1 - x0)) * 2 - 1;
    const gy = ((p.y - y0) / Math.max(1, y1 - y0)) * 2 - 1;
    const bias = -0.08 - gx * 0.2 - gy * 0.34;
    for (let y = Math.floor(p.y - p.ry - 1); y <= Math.ceil(p.y + p.ry + 1); y++) {
      for (let x = Math.floor(p.x - p.rx - 1); x <= Math.ceil(p.x + p.rx + 1); x++) {
        if (x < 0 || y < 0 || x >= im.w || y >= im.h) continue;
        const dx = (x + 0.5 - p.x) / p.rx;
        const dy = (y + 0.5 - p.y) / p.ry;
        const d = Math.hypot(dx, dy);
        const rim = 0.93 + 0.1 * Math.cos(Math.atan2(dy, dx) * lobes + turn);
        if (d > rim) continue;
        const l = domeLight(dx * 0.92, dy * 0.92) + bias;
        let v = l > 1.06 ? 4 : l > 0.76 ? 3 : l > 0.36 ? 2 : l > -0.12 ? 1 : 0;
        // The crease: the lower right rim of every puff is a step darker.
        if (d > rim - 1.3 / Math.min(p.rx, p.ry) && dx + dy * 1.4 > 0.2) v = Math.max(0, v - 1);
        level[y * im.w + x] = v;
      }
    }
  }
  const lv = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= im.w || y >= im.h ? -1 : (level[y * im.w + x] as number);
  // Leaf marks: a lit pair with its shadow under it, a step either side of the tone it sits on.
  const area = level.reduce((n, v) => n + (v >= 0 ? 1 : 0), 0);
  for (let k = 0; k < area * marks; k++) {
    const x = Math.floor(x0 + r() * (x1 - x0));
    const y = Math.floor(y0 + r() * (y1 - y0));
    const v = lv(x, y);
    if (v < 0 || lv(x + 1, y) !== v || lv(x, y + 1) !== v) continue;
    if (v < 4) {
      level[y * im.w + x] = v + 1;
      level[y * im.w + x + 1] = v + 1;
    }
    if (v > 0 && lv(x + 1, y + 1) === v) level[(y + 1) * im.w + x + 1] = v - 1;
  }
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      const v = lv(x, y);
      if (v < 0) continue;
      // The underside and the right edge of the crown take the deepest tone.
      const under = lv(x, y + 1) < 0 || lv(x + 1, y) < 0;
      im.set(x, y, tones[under ? 0 : v] as number);
    }
}

/** Puffs ringed round a middle one, for a crown `rx` by `ry` about (`cx`, `cy`). Top ones first. */
export function crownPuffs(
  r: () => number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
): Puff[] {
  const out: Puff[] = [];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < count; k++) {
    const a = turn + (k / count) * Math.PI * 2 + (r() - 0.5) * 0.5;
    const s = 0.42 + r() * 0.12;
    out.push({
      x: cx + Math.cos(a) * rx * (1 - s),
      y: cy + Math.sin(a) * ry * (1 - s),
      rx: rx * s,
      ry: ry * (s + 0.06),
    });
  }
  out.sort((p, q) => p.y - q.y);
  // The heart fills the middle: over the back puffs, under the front ones.
  const heart = { x: cx, y: cy - ry * 0.08, rx: rx * 0.66, ry: ry * 0.66 };
  out.splice(Math.floor(count / 2), 0, heart);
  return out;
}
