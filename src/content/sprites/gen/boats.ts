import type { SpriteDef } from '../types';
import { ball, sculpt, stroke, tube } from './creatureKit';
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
  skiff: { len: 28, beam: 12, hull: WOOD, trim: WOOD[0], sail: 3, masts: [[0.45, 14]] },
  sloop: { len: 38, beam: 14, hull: STONE, trim: STONE[0], sail: 3, masts: [[0.45, 22]] },
  cutter: {
    len: 50,
    beam: 18,
    hull: FLAME,
    trim: FLAME[0],
    sail: 3,
    masts: [
      [0.3, 27],
      [0.62, 21],
    ],
  },
};

/** The hull's half beam at a distance `t` (0 stern to 1 bow): a flat stern, a full waist, a point at the bow. */
const halfBeam = (t: number, beam: number): number =>
  (beam / 2) *
  (t > 0.7 ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)) : 0.78 + 0.22 * (t / 0.7));

/**
 * The hull side on, bow to the right: the near side planked and curved, the far rail above it and
 * the open deck between, with a stem post, a transom and thwarts.
 */
function hullEast(im: Img, look: Look, size: number): void {
  const x0 = Math.floor((size - look.len) / 2);
  const cy = Math.floor(size / 2);
  const top = Math.round(look.beam * 0.3);
  const deep = Math.round(look.beam * 0.55);
  for (let i = 0; i < look.len; i++) {
    const t = i / (look.len - 1);
    // The sheer: the rail rises toward the bow and a little at the stern.
    const sheer = Math.round(t ** 3 * 3 + (1 - t) ** 4 * 1.4);
    const taper = t > 0.72 ? Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.28) ** 2)) : 1;
    const far = cy - Math.round(top * taper) - sheer;
    const near = cy + Math.round((top - 1) * taper * 0.6) - sheer;
    const keel =
      cy +
      Math.round(
        deep *
          (t < 0.12
            ? 0.6 + t * 3.3
            : t > 0.7
              ? Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2))
              : 1),
      );
    const x = x0 + i;
    // The deck inside, darkest under the far rail.
    for (let y = far; y <= near; y++) im.set(x, y, y <= far + 1 ? WOOD[1] : WOOD[2]);
    im.set(x, far, look.hull[2]);
    // The near side: a bright rail, strakes, and shade toward the water.
    for (let y = near; y <= Math.max(near, keel); y++) {
      const v = (y - near) / Math.max(1, keel - near);
      const c =
        y === near ? PALE : v < 0.35 ? look.hull[3] : v < 0.75 ? look.hull[2] : look.hull[1];
      im.set(x, y, c);
    }
    if (keel - near > 3 && i > 1 && t < 0.9) im.set(x, near + 2, look.trim);
  }
  for (const f of [0.25, 0.55]) {
    const x = x0 + Math.floor(look.len * f);
    im.rect(x, cy - top + 1, x + 1, cy, WOOD[3]);
  }
  // Transom, stem post and rudder.
  im.rect(x0, cy - 1, x0, cy + 1, look.hull[1]);
  im.rect(x0 - 1, cy, x0 - 1, cy + deep - 1, WOOD[0]);
}

/** The hull along the line of sight. North shows the transom, south the bow. */
function hullAlong(im: Img, look: Look, dir: 'n' | 's', size: number): void {
  const cx = size / 2;
  const y0 = Math.floor((size - look.len) / 2);
  for (let i = 0; i < look.len; i++) {
    const t = dir === 'n' ? 1 - i / (look.len - 1) : i / (look.len - 1);
    const hb = Math.max(0.5, halfBeam(t, look.beam));
    const y = y0 + i;
    const x0 = Math.round(cx - hb);
    const x1 = Math.round(cx + hb) - 1;
    im.rect(x0, y, x1, y, WOOD[2]);
    im.rect(x0 + 2, y, Math.max(x0 + 2, x0 + 2), y, WOOD[1]);
    im.set(x0, y, look.hull[3]);
    im.set(x0 + 1, y, look.hull[2]);
    im.set(x1, y, look.hull[1]);
    im.set(x1 - 1, y, look.hull[2]);
    if (i % 3 === 0 && hb > 2.5) im.rect(x0 + 3, y, x1 - 2, y, WOOD[1]);
    if (t > 0.93) im.rect(x0, y, x1, y, look.hull[2]);
  }
  for (const f of [0.25, 0.6]) {
    const y = y0 + Math.floor(look.len * (dir === 'n' ? 1 - f : f));
    im.rect(Math.round(cx - look.beam / 2) + 2, y, Math.round(cx + look.beam / 2) - 3, y, WOOD[3]);
  }
  // The near end stands up out of the water: a planked transom, or the curve of the bow.
  const end = y0 + look.len - 1;
  const half = dir === 'n' ? Math.round(look.beam * 0.39) : Math.round(look.beam * 0.24);
  for (let k = 0; k < 3; k++) {
    const w = dir === 'n' ? half - (k === 2 ? 1 : 0) : Math.max(1, half - k);
    im.rect(cx - w, end + k, cx + w - 1, end + k, look.hull[k === 0 ? 3 : k === 1 ? 2 : 1]);
    im.set(cx + w - 1, end + k, look.hull[1]);
  }
  if (dir === 'n') im.rect(cx - 1, end - 1, cx, end + 2, WOOD[0]);
}

/** Masts and sails. Set, a sail bellies with the wind and shows its seams. Furled, it is a roll on the boom. */
function sails(im: Img, look: Look, dir: 'e' | 'n' | 's', up: boolean, size: number): void {
  const x0 = Math.floor((size - look.len) / 2);
  const cy = Math.floor(size / 2);
  const order = dir === 's' ? look.masts : [...look.masts].reverse();
  for (const [f, h] of order) {
    const along = Math.floor(look.len * f);
    const mx = dir === 'e' ? x0 + along : cy;
    const foot = dir === 'e' ? cy - 1 : dir === 'n' ? x0 + look.len - 1 - along : x0 + along;
    const top = foot - h;
    im.rect(mx, top, mx, foot, WOOD[1]);
    im.set(mx, top, WOOD[3]);
    // A pennant that streams while she sails and droops at rest.
    if (up) {
      im.rect(mx - 3, top - 1, mx - 1, top - 1, FLAME[1]);
      im.set(mx - 4, top, FLAME[1]);
    } else im.rect(mx - 1, top, mx - 1, top + 2, FLAME[1]);
    if (dir === 'e') {
      const boom = Math.floor(look.len * 0.34);
      im.rect(mx - boom, foot - 2, mx, foot - 2, WOOD[2]);
      if (!up) {
        im.rect(mx - boom + 1, foot - 4, mx - 1, foot - 3, PALE);
        for (let x = mx - boom + 2; x < mx; x += 3) im.rect(x, foot - 4, x, foot - 3, 2);
        continue;
      }
      for (let y = 1; y < h - 2; y++) {
        const t = y / (h - 3);
        const w = Math.round(boom * t ** 0.85 + Math.sin(t * Math.PI) * 1.4);
        for (let k = 1; k <= w; k++) {
          const u = k / w;
          im.set(mx - k, top + y, u > 0.82 ? 2 : (y + Math.floor(k / 3)) % 5 === 0 ? 2 : look.sail);
        }
      }
      // A jib from the masthead to the bow, on the foremost mast.
      if (f === Math.max(...look.masts.map((m) => m[0]))) {
        const reach = Math.min(look.len - along - 3, Math.round(h * 0.6));
        for (let y = 2; y < h - 1; y++) {
          const w = Math.round((reach * (y - 2)) / (h - 3));
          for (let k = 2; k <= w; k++)
            im.set(mx + k, top + y, k >= w - 1 ? STONE[3] : k % 4 === 0 ? 2 : look.sail);
        }
      }
    } else if (up) {
      // Seen from ahead or astern the sail is a curved wedge, lit on the left.
      const w = look.beam * 0.62;
      im.rect(Math.round(mx - w), foot - 2, Math.round(mx + w) - 1, foot - 2, WOOD[2]);
      for (let y = 1; y < h - 2; y++) {
        const t = y / (h - 3);
        const half = Math.max(1, Math.round(w * (0.25 + 0.75 * t ** 0.8)));
        for (let k = -half; k < half; k++) {
          const u = k / half;
          im.set(mx + k, top + y, u > 0.62 ? STONE[3] : u > 0.25 || y % 4 === 0 ? 2 : look.sail);
        }
        if (dir === 'n') im.set(mx, top + y, WOOD[1]);
      }
    } else {
      im.rect(mx - 3, foot - 3, mx + 2, foot - 2, PALE);
      im.rect(mx, foot - 3, mx + 2, foot - 2, 2);
    }
  }
}

function boat(tier: string): SpriteDef {
  const look = LOOKS[tier] as Look;
  const size = look.len + 8 + Math.max(...look.masts.map((m) => m[1]));
  const frames: Record<string, Img> = {};
  for (const dir of ['e', 'n', 's'] as const)
    for (const up of [true, false]) {
      const im = new Img(size, size);
      if (dir === 'e') hullEast(im, look, size);
      else hullAlong(im, look, dir, size);
      sails(im, look, dir, up, size);
      frames[`${dir}_${up ? 'up' : 'down'}`] = outlined(im);
    }
  return toSprite(`boat.${tier}`, 'core', [Math.floor(size / 2), Math.floor(size / 2) + 2], frames);
}

/** The wake behind a moving boat: two short rings of foam that spread between two phases. */
function wake(v: number): SpriteDef {
  const im = new Img(20, 8);
  // A V of foam opening behind the hull: bright crests, then thinner blue as it spreads.
  const w = 4 + v * 2;
  for (let k = 0; k < 3; k++) {
    const y = 2 + k * 2;
    const x = w + k * 2 - v;
    const c = k === 0 ? PALE : v === 0 && k === 1 ? PALE : WATER[3];
    im.rect(9 - x, y, 10 - x + (k === 0 ? 2 : 1), y, c);
    im.rect(9 + x - (k === 0 ? 2 : 1), y, 10 + x, y, c);
  }
  im.rect(9 - v, 4 + v, 10, 4 + v, PALE);
  im.set(8 + v * 3, 1, WATER[3]);
  return toSprite(`fx.wake_${v}`, 'core', [10, 4], { base: im });
}

/** A rock standing in the sea: a heap of dark stone with a ring of foam. Light from the top left. */
function rock(): SpriteDef {
  const im = new Img(16, 16);
  sculpt(
    im,
    [ball(5.4, 11, 3.6, 3.4), ball(11, 11.4, 3.2, 2.8), tube(8.4, 4.2, 1.8, 8.2, 11, 4)],
    STONE,
    {
      grain: 0.3,
    },
  );
  // Cracks and weed, then the collar of foam where the swell breaks on it.
  stroke(
    im,
    [
      [9, 5],
      [8, 8],
      [10, 11],
    ],
    1,
    STONE[0],
  );
  im.rect(3, 12, 5, 12, 9);
  im.rect(9, 12, 11, 12, 9);
  im.rect(2, 13, 13, 15, null);
  for (const [a, b, y] of [
    [1, 5, 13],
    [7, 11, 13],
    [13, 14, 13],
    [3, 7, 14],
    [10, 13, 14],
  ] as const)
    im.rect(a, y, b, y, y === 13 ? PALE : WATER[3]);
  return toSprite('sea.rock', 'core', [8, 14], { base: im });
}

/** A reef: low flat rock just under the surface. Dry (breaking) and awash (the tide over it). */
function reef(awash: boolean): SpriteDef {
  const im = new Img(16, 16);
  const flat: Tones4 = awash ? [WATER[1], WATER[1], WATER[2], WATER[2]] : STONE;
  sculpt(im, [ball(5, 8.4, 4, 2.6), ball(10.6, 9.4, 4.2, 2.8), ball(9, 6.8, 3, 1.8)], flat, {
    grain: 0.35,
  });
  if (!awash)
    for (const [x, y] of [
      [4, 7],
      [9, 6],
      [12, 9],
    ] as const)
      im.set(x, y, 42);
  for (const [x, y] of awash
    ? ([
        [4, 7],
        [9, 10],
        [11, 7],
      ] as const)
    : ([
        [3, 10],
        [7, 6],
        [11, 11],
        [12, 8],
      ] as const))
    im.set(x, y, PALE);
  return toSprite(`sea.reef_${awash ? 'awash' : 'dry'}`, 'core', [8, 14], { base: im });
}

export function boatSprites(): SpriteDef[] {
  return [
    boat('skiff'),
    boat('sloop'),
    boat('cutter'),
    wake(0),
    wake(1),
    rock(),
    reef(false),
    reef(true),
  ];
}
