import type { Maker, Pose } from './creatures';
import {
  ball,
  eyeAt,
  frontLift,
  gait,
  pair,
  patch,
  reachOf,
  sculpt,
  stamp,
  stroke,
  tube,
  type Part,
  Zoom,
} from './creatureKit';
import { sizeOf } from './creatureSizes';
import { Img, type Tones4 } from './img';

/**
 * The parametric creature shapes every region draws its roster from (POW-M4-05): four legged
 * animals, fliers, wisps, shelled crawlers, slugs and eels, and standing figures. Measurements are
 * in sixteenths of the canvas, so the same animal can be a 16 px hare or a 40 px stag. Light comes
 * from the top left and the outline is added to every frame afterwards.
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const STRAW: Tones4 = [44, 45, 46, 47];
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const MAW = 20;

export type Ears = 'long' | 'point' | 'round' | 'none';
export type Horns = 'ram' | 'antler' | 'none';
export type Tail = 'bush' | 'short' | 'long' | 'none';
/** Low and long, dog like, tall and long necked, thickset, or a bear. */
export type Build = 'low' | 'hound' | 'deer' | 'stout' | 'bear';

export interface QuadLook {
  /** For what `creatureSizes.ts` does not list. */
  size?: number;
  build: Build;
  body: Tones4;
  snout: number;
  eye: number;
  ears: Ears;
  horns: Horns;
  tail: Tail;
  /** A pale muzzle, chest and tail tip. */
  pale?: number;
  /** Curled wool in place of a smooth coat. */
  wool?: boolean;
  /** A camel's hump, seen from the side. */
  hump?: true;
}

interface Frame4 {
  /** Middle of the hind quarters, belly and chest, with their radii. */
  hind: readonly [number, number, number, number];
  belly: readonly [number, number, number, number];
  chest: readonly [number, number, number, number];
  /** Head middle, radius, and how far the muzzle runs forward and down. */
  head: readonly [number, number, number];
  muzzle: readonly [number, number, number];
  neck: number;
  /** Leg thickness and how far the hocks bend. */
  leg: number;
  bend: number;
  /** Front view: half width of the body and radius of the head, and the head's height. */
  front: readonly [number, number, number];
}

const BUILDS: Readonly<Record<Build, Frame4>> = {
  low: {
    hind: [5.2, 10.2, 2.9, 2.7],
    belly: [7.2, 10.8, 2.8, 2],
    chest: [8.8, 10.6, 2.2, 2.1],
    head: [10.7, 9.2, 2],
    muzzle: [2.1, 0.7, 0.9],
    neck: 1.6,
    leg: 0.9,
    bend: 0,
    front: [2.9, 2.5, 8.8],
  },
  hound: {
    hind: [4.8, 8.7, 2.2, 2.3],
    belly: [6.9, 8.6, 2.4, 1.8],
    chest: [8.7, 8.6, 2.2, 2.5],
    head: [10.8, 6.3, 1.9],
    muzzle: [2.2, 0.8, 0.95],
    neck: 1.6,
    leg: 1,
    bend: -0.9,
    front: [2.6, 2.4, 6.7],
  },
  deer: {
    hind: [4.7, 8.6, 2.2, 2.2],
    belly: [6.8, 8.7, 2.4, 1.9],
    chest: [8.6, 8.5, 2.1, 2.4],
    head: [11, 5.7, 1.45],
    muzzle: [1.8, 0.9, 0.8],
    neck: 1.25,
    leg: 0.8,
    bend: -0.7,
    front: [2.5, 1.9, 6.1],
  },
  stout: {
    hind: [4.8, 8.7, 2.8, 2.8],
    belly: [6.9, 8.9, 3, 2.7],
    chest: [8.8, 8.5, 2.7, 2.9],
    head: [11.1, 7.4, 2],
    muzzle: [1.8, 0.9, 1.05],
    neck: 2,
    leg: 1.25,
    bend: 0,
    front: [3.5, 2.5, 7.4],
  },
  bear: {
    hind: [4.7, 8.6, 3, 3.2],
    belly: [6.9, 8.9, 3.3, 2.9],
    chest: [8.9, 7.9, 3, 3.3],
    head: [11.3, 7.5, 2.1],
    muzzle: [1.7, 0.8, 1.1],
    neck: 2.4,
    leg: 1.8,
    bend: 0,
    front: [4, 2.7, 7],
  },
};

/** One leg from the body to the ground, bent at the hock, ending in a darker paw or hoof. */
function leg(
  im: Img,
  x: number,
  top: number,
  foot: number,
  ground: number,
  w: number,
  bend: number,
  tones: Tones4,
  near: boolean,
): void {
  const n = Math.max(1, ground - top);
  for (let y = Math.floor(top); y <= ground; y++) {
    const t = (y - top) / n;
    const at = Math.round(x + (foot - x) * t + Math.sin(t * Math.PI) * bend - w / 2);
    const c = near ? tones[1] : tones[0];
    im.rect(at, y, at + w - 1, y, c);
    if (near && w > 1 && t < 0.8) im.set(at, y, tones[2]);
    if (w > 2) im.set(at + w - 1, y, tones[0]);
  }
  // The foot, a pixel longer than the leg.
  const fx = Math.round(foot - w / 2);
  im.rect(fx, ground, fx + w - 1 + (w > 1 ? 1 : 0), ground, tones[0]);
}

/** Antlers: a beam with tines, drawn on the left side of the head and leaning back. */
function antler(im: Img, x: number, y: number, k: number, side: boolean, dx = 1): void {
  const w = k >= 2.3 ? 2 : 1;
  const at = (ax: number, ay: number): [number, number] => [x + ax * k * dx, y + ay * k];
  const lit = WOOD[3];
  const dark = WOOD[2];
  if (side) {
    stroke(im, [at(0, 0), at(-1.3, -1.4), at(-1.2, -3.1), at(-0.2, -4.3)], w, lit, dark);
    stroke(im, [at(-1.2, -1.6), at(0.4, -2.2)], w, lit, dark);
    stroke(im, [at(-1.2, -2.8), at(-2.4, -3.8)], w, lit, dark);
  } else {
    stroke(im, [at(0, 0), at(-1.8, -1.3), at(-2.4, -2.8), at(-1.7, -4.2)], w, lit, dark);
    stroke(im, [at(-1.6, -1.2), at(-3.4, -1.8)], w, lit, dark);
    stroke(im, [at(-2.3, -2.6), at(-4, -3.6)], w, lit, dark);
    stroke(im, [at(-1.7, -1.4), at(-0.9, -2.6)], w, lit, dark);
  }
}

/** A four legged animal. The side view is the main drawing. Front and back are narrower. */
export function quadMaker(id: string, look: QuadLook): Maker {
  const size = sizeOf(id, look.size);
  const k = size / 16;
  const b = BUILDS[look.build];
  const pale = look.pale;
  const paleTones: Tones4 | null =
    pale === undefined ? null : [look.body[2], pale === 3 ? 2 : pale, pale, pale];
  const legW = Math.max(1, Math.round(b.leg * k));
  const ground = Math.round(size - 2 * k) - (k > 2 ? 1 : 0);
  const step = Math.max(1, Math.round(k * 0.9));
  const furred = look.wool ? 0.42 : k >= 1.7 ? 0.15 : 0;

  /** Curls of wool over the back: short lit arcs with a dark gap under them. */
  function fleece(im: Img, cx: number, cy: number, rx: number, ry: number): void {
    for (let j = -ry; j <= ry; j += 2)
      for (let i = -rx + (Math.round(j / 2) & 1); i <= rx; i += 3) {
        if ((i / rx) ** 2 + (j / ry) ** 2 > 0.85) continue;
        const x = Math.round(cx + i);
        const y = Math.round(cy + j);
        im.set(x, y, look.body[1]);
      }
  }

  function side(im: Img, p: Pose): void {
    const reach = reachOf(p) * k;
    const lift = p.bob * Math.max(1, Math.round(k * 0.6)) + (p.rear ? 0 : 0);
    const X = (u: number): number => u * k + reach;
    const Y = (u: number): number => u * k - lift;
    const drop = p.rear ? 1.2 * k : 0;
    const legs = (far: boolean): void => {
      for (const [u, which, bend] of [
        [b.hind[0] - 0.5, 0, b.bend],
        [b.chest[0] + 0.3, 1, -b.bend * 0.3],
      ] as const) {
        const g = gait(p, (far ? 1 - which : which) as 0 | 1);
        const off = far ? 1.5 * k : 0;
        const hip = X(u) + off;
        const spread = p.lunge > 1 ? (which === 1 ? 1.2 : -0.8) * k : 0;
        leg(
          im,
          hip,
          Y(b.belly[1]),
          hip - reach + g.x * step * 1.2 + spread,
          ground - g.lift * step,
          legW,
          bend * k,
          look.body,
          !far,
        );
      }
    };
    legs(true);
    const at = [X(7), Y(9)] as const;
    const wag = p.step < 0 ? p.stretch * 0.5 : p.step === 1 ? 0.6 : p.step === 3 ? -0.4 : 0;
    const tx = X(b.hind[0] - b.hind[2] * 0.7);
    const ty = Y(b.hind[1] - b.hind[3] * 0.4);
    if (look.tail === 'bush') {
      const up = look.build === 'low';
      const end: [number, number] = up
        ? [tx - 1.2 * k, ty - (5.4 + wag) * k]
        : [tx - 1.6 * k, ty + (1.4 - wag) * k];
      const mid: [number, number] = up
        ? [tx - 1.7 * k, ty - 2.6 * k]
        : [tx - 0.9 * k, ty - 0.2 * k];
      sculpt(
        im,
        [
          tube(tx, ty, 0.8 * k, mid[0], mid[1], 1.5 * k),
          tube(mid[0], mid[1], 1.5 * k, end[0], end[1], 0.9 * k),
        ],
        look.body,
        { grain: 0.18, at },
      );
      if (paleTones) patch(im, end[0], end[1], 1.4 * k, 1.3 * k, look.body, paleTones);
    } else if (look.tail === 'long')
      stroke(
        im,
        [
          [tx, ty],
          [tx - 1.2 * k, ty - (0.4 + wag) * k],
          [tx - 2.4 * k, ty - (1.7 + wag) * k],
        ],
        Math.max(1, Math.round(0.6 * k)),
        look.body[2],
        look.body[1],
      );
    else if (look.tail === 'short')
      sculpt(
        im,
        [tube(tx, ty, 0.9 * k, tx - 0.7 * k, ty + (0.9 - wag) * k, 0.7 * k)],
        [look.body[1], look.body[1], look.body[2], pale ?? look.body[3]],
      );
    const s = 1 + p.stretch * 0.05;
    const hx = X(b.head[0]) + (p.lunge > 1 ? 0.5 * k : 0);
    const hy = Y(b.head[1]) + drop + (p.lunge > 1 ? 0.8 * k : 0);
    const trunk: Part[] = [
      ball(X(b.hind[0]), Y(b.hind[1]), b.hind[2] * k, b.hind[3] * k * s),
      ball(X(b.belly[0]), Y(b.belly[1]), b.belly[2] * k, b.belly[3] * k * s),
      ball(X(b.chest[0]), Y(b.chest[1]), b.chest[2] * k, b.chest[3] * k * s),
      tube(X(b.chest[0] + 0.2), Y(b.chest[1] - 0.8), b.neck * 1.15 * k, hx, hy, b.neck * 0.8 * k),
      ...(look.hump ? [ball(X(b.belly[0] - 0.4), Y(b.belly[1] - 2.7), 2 * k, 1.9 * k * s)] : []),
    ];
    sculpt(im, trunk, look.body, { grain: furred, at });
    if (look.wool) fleece(im, X(6.8), Y(8.4), 5 * k, 2.6 * k);
    if (paleTones && look.build !== 'bear')
      patch(im, X(b.chest[0] + 0.8), Y(b.chest[1] + 1.9), 2.3 * k, 1.7 * k, look.body, paleTones);
    legs(false);
    // The far ear, then the head and muzzle over the neck.
    const r = b.head[2] * k;
    ear(im, hx + 0.6 * k, hy - r * 0.6, k, true, 0);
    const mx = hx + b.muzzle[0] * k;
    const my = hy + b.muzzle[1] * k;
    sculpt(
      im,
      [ball(hx, hy, r, r * 0.95), tube(hx, hy + 0.2 * k, r * 0.75, mx, my, b.muzzle[2] * k)],
      look.body,
      { grain: furred * 0.6, at },
    );
    if (paleTones && look.build !== 'low')
      patch(im, mx, my + 0.8 * k, 1.8 * k, 1 * k, look.body, paleTones);
    const nose = Math.max(1, Math.round(k * 0.6));
    const nx = Math.floor(mx + b.muzzle[2] * k * 0.4);
    const ny = Math.floor(my - b.muzzle[2] * k * 0.6);
    im.rect(nx, ny, nx + nose - 1, ny + nose - 1, look.snout === 2 || look.snout === 3 ? 0 : 1);
    if (look.snout !== 2 && look.snout !== 3 && look.snout > 3)
      im.rect(nx, ny, nx + nose - 1, ny + nose - 1, look.snout);
    if (p.open) {
      const w = Math.max(2, Math.round(1.3 * k));
      const jy = Math.floor(my + b.muzzle[2] * k * 0.3);
      im.rect(nx - w + 1, jy, nx, jy + Math.max(0, Math.round(k * 0.5) - 1), MAW);
      im.set(nx, jy, 3);
    }
    eyeAt(im, hx + 0.45 * k, hy - 0.5 * k, look.eye, k, p.hurt);
    ear(im, hx - 0.7 * k, hy - r * 0.6, k, true, 1);
    if (look.horns === 'ram') ramHorn(im, hx - 0.7 * k, hy - 0.1 * k, k);
    else if (look.horns === 'antler') {
      antler(im, hx + 0.4 * k, hy - r * 0.8, k * 0.92, true);
      antler(im, hx - 0.8 * k, hy - r * 0.8, k * 0.92, true);
    }
  }

  function ear(im: Img, x: number, y: number, kk: number, side: boolean, near: number): void {
    const t = near
      ? look.body
      : ([look.body[0], look.body[0], look.body[1], look.body[1]] as const);
    if (look.ears === 'long')
      sculpt(im, [tube(x, y, 0.75 * kk, x - (side ? 1.1 : 0.4) * kk, y - 3.7 * kk, 0.7 * kk)], t);
    else if (look.ears === 'round') sculpt(im, [ball(x, y - 0.5 * kk, 1.05 * kk)], t);
    else if (look.ears === 'point') {
      const h = Math.max(2, Math.round((look.build === 'deer' ? 1.6 : 2) * kk));
      for (let i = 0; i < h; i++) {
        const w = Math.max(1, Math.round((1.7 * kk * (h - i)) / h));
        const ex = Math.floor(x - 0.6 * kk - (look.build === 'deer' ? i * 0.6 : i * 0.15));
        im.rect(ex, Math.floor(y - i), ex + w - 1, Math.floor(y - i), t[2]);
        if (w > 1) im.set(ex + w - 1, Math.floor(y - i), t[1]);
        else im.set(ex, Math.floor(y - i), t[3]);
      }
    }
    if (near && look.ears !== 'point' && look.ears !== 'none' && !side)
      im.set(Math.floor(x), Math.floor(y - 0.6 * kk), ROSE[1]);
  }

  /** A curled horn: a ring of ridged bone round its own middle. */
  function ramHorn(im: Img, x: number, y: number, kk: number): void {
    const r = 1.75 * kk;
    for (let a = 0; a < 26; a++) {
      const t = a / 25;
      const ang = -Math.PI * 0.75 - t * Math.PI * 1.55;
      const rr = r * (1 - t * 0.45);
      const px = Math.floor(x + Math.cos(ang) * rr);
      const py = Math.floor(y + Math.sin(ang) * rr);
      im.set(px, py, a % 6 < 2 ? METAL[1] : t < 0.5 ? METAL[3] : METAL[2]);
      if (t < 0.6) im.set(px + 1, py, a % 6 < 2 ? METAL[1] : METAL[2]);
    }
  }

  function facing(im: Img, p: Pose): void {
    const down = p.view === 'down';
    const c = size / 2;
    const lift = p.bob * Math.max(1, Math.round(k * 0.6));
    const fall = down ? Math.max(0, reachOf(p)) * k : 0;
    const [bw, hr, hyu] = b.front;
    const by = b.chest[1] * k - lift;
    const hy = hyu * k - lift + fall + (p.rear && down ? 0.8 * k : 0);
    const at = [c, by] as const;
    const bodyR = (b.hind[3] + 0.5) * k * (1 + p.stretch * 0.05);
    for (const i of [0, 1] as const) {
      const x = c + (i === 0 ? -1 : 1) * (bw - b.leg * 0.4) * k * 0.72;
      leg(im, x, by, x, ground - frontLift(p, i) * step, legW, 0, look.body, true);
    }
    const head = (): void => {
      sculpt(im, [ball(c, hy, hr * k, hr * 0.92 * k)], look.body, { grain: furred * 0.6, at });
    };
    const crown = (): void => {
      const ex = hr * 0.72 * k;
      pair(im, (h) => ear(h, c - ex, hy - hr * 0.62 * k, k, false, 1));
      if (look.horns === 'antler')
        pair(im, (h) => antler(h, c - 0.9 * k, hy - hr * 0.8 * k, k * 0.92, false));
      else if (look.horns === 'ram') pair(im, (h) => ramHorn(h, c - (hr + 0.5) * k, hy, k));
    };
    if (!down) {
      crown();
      head();
    }
    sculpt(
      im,
      [ball(c, by + 0.4 * k, bw * k, bodyR), ball(c, by - 0.8 * k, bw * 0.85 * k, bodyR * 0.75)],
      look.body,
      { grain: furred, at },
    );
    if (look.wool) fleece(im, c, by, bw * k, bodyR);
    if (down) {
      if (paleTones) patch(im, c, by + 1.5 * k, bw * 0.62 * k, 2 * k, look.body, paleTones);
      crown();
      head();
      const muzzle: Tones4 = paleTones ?? [look.body[1], look.body[2], look.body[3], look.body[3]];
      const my = hy + hr * 0.45 * k;
      sculpt(im, [ball(c, my, hr * 0.56 * k, hr * 0.5 * k)], muzzle);
      const nw = Math.max(1, Math.round(k * 0.5));
      const nose = look.snout > 3 ? look.snout : 0;
      im.rect(
        c - nw,
        Math.floor(my - 0.4 * k),
        c + nw - 1,
        Math.floor(my - 0.4 * k) + nw - 1,
        nose,
      );
      if (p.open)
        im.rect(c - nw, Math.floor(my + 0.6 * k), c + nw - 1, Math.floor(my + 0.6 * k) + nw, MAW);
      const ex = hr * 0.52 * k;
      pair(im, (h) => eyeAt(h, c - ex - (k >= 1.7 ? 1 : 0.5), hy - 0.55 * k, look.eye, k, p.hurt));
    } else if (look.tail !== 'none') {
      const sway = p.step < 0 ? 0 : ([0, 1, 0, -1][p.step] as number) * 0.7 * k;
      const ty = by + 0.6 * k;
      if (look.tail === 'long')
        stroke(
          im,
          [
            [c - 0.5, ty],
            [c - 0.5 + sway, ty + 1.6 * k],
            [c - 0.5 - sway * 0.5 + 1.2 * k, ty + 3 * k],
          ],
          Math.max(1, Math.round(0.6 * k)),
          look.body[0],
        );
      else {
        const rr = (look.tail === 'bush' ? 1.7 : 0.95) * k;
        const parts = [
          tube(
            c,
            ty - (look.tail === 'bush' ? 0.8 : 0.2) * k,
            rr * 0.8,
            c + sway,
            ty + 1.6 * k,
            rr,
          ),
        ];
        // A dark rim first, so the tail stands off the body behind it.
        sculpt(im, parts, [look.body[0], look.body[0], look.body[0], look.body[0]]);
        sculpt(
          im,
          [tube(c, ty - 0.8 * k, rr * 0.6, c + sway - 0.3, ty + 1.4 * k, rr * 0.8)],
          paleTones && look.tail === 'short' ? paleTones : look.body,
          { grain: 0.1, at },
        );
        if (paleTones && look.tail === 'bush')
          patch(im, c + sway, ty + 2.6 * k, 1.6 * k, 1.1 * k, look.body, paleTones);
      }
    }
  }

  return {
    id,
    size,
    origin: [size / 2, Math.round(size - 2 * k - 2)],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      if (p.view === 'right') side(im, p);
      else facing(im, p);
      return im;
    },
  };
}

export type FlierKind = 'bird' | 'owl' | 'wasp' | 'moth' | 'bat';

export interface BirdLook {
  /** For what `creatureSizes.ts` does not list. */
  size?: number;
  kind?: FlierKind;
  body: Tones4;
  wing: Tones4;
  beak: number;
  crest?: boolean;
}

/** Where the wings are, 1 full up to -1 full down, across a four frame beat. */
function beat(p: Pose): number {
  if (p.step >= 0) return [1, 0.2, -0.9, -0.1][p.step] as number;
  if (p.hurt) return 0.9;
  if (p.lunge < 0) return 1;
  if (p.lunge > 1) return -0.7;
  return p.stretch > 0 ? -0.25 : 0.4;
}

/** A flier on the wing: a bird, an owl, a wasp, a moth or a bat. */
export function birdMaker(id: string, look: BirdLook): Maker {
  const size = sizeOf(id, look.size);
  const k = size / 16;
  const kind = look.kind ?? 'bird';
  const lightEye = look.body[2] < 4 || kind === 'wasp';
  const eyeC = kind === 'bat' ? 22 : lightEye ? 0 : 3;

  /** A fan of feathers from (`x`, `y`). `a` is the leading edge, `turn` the way it opens. */
  function wing(im: Img, x: number, y: number, a: number, turn: number, len: number): void {
    const n = 4;
    const t = look.wing;
    for (let i = n - 1; i >= 0; i--) {
      const ang = a + turn * i * 0.34;
      const l = len * (1 - i * 0.13) * k;
      const ex = x + Math.cos(ang) * l;
      const ey = y + Math.sin(ang) * l;
      const c: Tones4 = i % 2 === 0 ? [t[1], t[1], t[2], t[2]] : [t[0], t[0], t[1], t[1]];
      sculpt(im, [tube(x, y, 0.95 * k, ex, ey, (kind === 'bat' ? 0.4 : 0.8) * k)], c);
    }
    stroke(
      im,
      [
        [x, y - 0.4 * k],
        [x + Math.cos(a) * len * 0.8 * k, y + Math.sin(a) * len * 0.8 * k],
      ],
      1,
      t[3],
    );
  }

  /** A gauze or powdered wing: one broad leaf, veined, with an eye spot on a moth's. */
  function leaf(im: Img, x: number, y: number, a: number, len: number, wide: number, t: Tones4) {
    const ex = x + Math.cos(a) * len * k;
    const ey = y + Math.sin(a) * len * k;
    sculpt(im, [tube(x, y, 0.5 * k, ex, ey, wide * k)], t);
    stroke(
      im,
      [
        [x, y],
        [ex, ey],
      ],
      1,
      t[3],
    );
    if (kind === 'moth') {
      const s = Math.max(1, Math.round(k * 0.6));
      im.rect(Math.floor(ex), Math.floor(ey), Math.floor(ex) + s, Math.floor(ey) + s, t[0]);
      im.set(Math.floor(ex), Math.floor(ey), 47);
    }
  }

  function side(im: Img, p: Pose): void {
    const f = beat(p);
    const dx = reachOf(p) * k;
    const bob = Math.round(p.bob * Math.max(1, k * 0.8));
    const X = (u: number): number => u * k + dx;
    const Y = (u: number): number => u * k - bob;
    if (kind === 'wasp' || kind === 'moth') {
      const far = look.wing.map((_, i) => look.wing[Math.max(0, i - 1)] as number);
      const t = look.wing;
      const up = -Math.PI / 2 - 0.35 + (1 - f) * (kind === 'wasp' ? 0.35 : 0.75) * -1;
      leaf(im, X(8.4), Y(8), up + 0.45, 4.6, kind === 'moth' ? 1.9 : 1.1, far as unknown as Tones4);
      if (kind === 'wasp') {
        // The abdomen hangs back and down, banded, to a sting.
        const abdomen = [tube(X(6.6), Y(9), 1.2 * k, X(3.6), Y(10.6), 1.9 * k)];
        sculpt(im, abdomen, look.body);
        for (let i = 0; i < 3; i++) {
          const bx = Math.floor(X(5.8 - i * 1.4));
          for (let y = 0; y < size; y++) if (im.get(bx, y) !== null && y > Y(8.2)) im.set(bx, y, 0);
        }
        const sx = X(2.2) + (p.open ? -0.5 * k : 0);
        stroke(
          im,
          [
            [X(2.6), Y(11.6)],
            [sx, Y(12.6)],
          ],
          1,
          1,
        );
        stroke(
          im,
          [
            [X(8.4), Y(10)],
            [X(7.6), Y(12)],
          ],
          1,
          0,
        );
        stroke(
          im,
          [
            [X(9.4), Y(10)],
            [X(9), Y(12)],
          ],
          1,
          0,
        );
      } else
        sculpt(im, [tube(X(8), Y(9), 1.5 * k, X(4.4), Y(10.6), 1.3 * k)], look.body, {
          grain: 0.2,
        });
      sculpt(im, [ball(X(8.6), Y(9), 1.8 * k)], look.body, { grain: kind === 'moth' ? 0.25 : 0 });
      sculpt(im, [ball(X(11), Y(8.4), 1.7 * k)], look.body);
      leaf(im, X(8), Y(8.2), up, 5, kind === 'moth' ? 2.1 : 1.2, t);
      if (kind === 'moth') leaf(im, X(7.6), Y(8.8), up - 0.8, 3.4, 1.5, t);
      const ax = X(11.4);
      stroke(
        im,
        [
          [ax, Y(7)],
          [ax + 1.3 * k, Y(5.4)],
        ],
        1,
        look.body[kind === 'moth' ? 3 : 0],
      );
      eyeAt(im, X(11.4), Y(8), 0, k, p.hurt);
      if (p.open)
        im.rect(
          Math.floor(X(12.2)),
          Math.floor(Y(9.2)),
          Math.floor(X(12.8)),
          Math.floor(Y(9.2)),
          MAW,
        );
      return;
    }
    // Far wing, tail, body, head, near wing.
    const a = Math.PI + 0.25 + f * 1.05;
    const dark: Tones4 = [look.wing[0], look.wing[0], look.wing[0], look.wing[1]];
    sculpt(
      im,
      [
        tube(
          X(8.6),
          Y(8),
          0.9 * k,
          X(8.6) + Math.cos(a + 0.35) * 4.6 * k,
          Y(8) + Math.sin(a + 0.35) * 4.6 * k,
          0.7 * k,
        ),
      ],
      dark,
    );
    if (kind === 'bird' || kind === 'owl') {
      for (const [ty, c] of [
        [10.6, look.wing[0]],
        [9.9, look.wing[1]],
      ] as const)
        stroke(
          im,
          [
            [X(5), Y(9.2)],
            [X(2), Y(ty)],
          ],
          Math.max(1, Math.round(k * 0.8)),
          c,
        );
      const fx = X(7.2);
      stroke(
        im,
        [
          [fx, Y(11)],
          [fx - 1.1 * k, Y(12)],
        ],
        1,
        look.beak || 1,
      );
    }
    const hx = X(kind === 'owl' ? 10.4 : 10.7);
    const hy = Y(kind === 'owl' ? 7.4 : 7.3) + (p.rear ? 0.6 * k : 0);
    const hr = kind === 'owl' ? 2.4 : 1.8;
    sculpt(
      im,
      [
        tube(X(8.6), Y(9), 2.2 * k, X(5.6), Y(9.5), 1.4 * k),
        ball(hx, hy, hr * k),
        ball(X(8.8), Y(9.2), 2.3 * k, 2.2 * k),
      ],
      look.body,
      { grain: k > 1.7 ? 0.12 : 0 },
    );
    if (look.crest) {
      const c = look.body[3];
      stroke(
        im,
        [
          [hx - 0.4 * k, hy - hr * k * 0.8],
          [hx - 1.6 * k, hy - (hr + 1.1) * k],
        ],
        Math.max(1, Math.round(k * 0.7)),
        c,
      );
    }
    if (kind === 'bat') {
      for (const e of [-0.9, 0.7])
        sculpt(
          im,
          [tube(hx + e * k, hy - k, 0.7 * k, hx + e * 1.2 * k, hy - 2.6 * k, 0.5 * k)],
          look.body,
        );
    }
    const bx = Math.floor(hx + hr * k * 0.85);
    const by = Math.floor(hy - 0.1 * k);
    if (kind === 'bat') {
      if (p.open) im.rect(bx - 1, by + 1, bx, by + 1, MAW);
      im.set(bx - 1, by + (p.open ? 2 : 1), 3);
    } else {
      const bl = Math.max(2, Math.round(1.8 * k));
      const c = look.beak || 1;
      const hook = c === 46 ? 45 : 0;
      im.rect(bx, by, bx + bl - 2, by, c);
      im.rect(bx, by + 1, bx + bl - 1, by + 1, k > 1.2 ? c : hook);
      im.set(bx + bl - 1, by + 2 + (p.open ? 1 : 0), hook);
      if (p.open) im.rect(bx, by + 2, bx + 1, by + 2, MAW);
    }
    if (kind === 'owl') {
      const ex = Math.floor(hx + 0.5 * k);
      im.rect(ex, Math.floor(hy - k), ex + 1, Math.floor(hy - k) + 1, p.hurt ? 0 : 47);
      if (!p.hurt) im.set(ex + 1, Math.floor(hy - k) + 1, 0);
    } else eyeAt(im, hx + 0.5 * k, hy - 0.6 * k, eyeC, k, p.hurt);
    wing(im, X(8), Y(8.4), a, -1, 5.4);
  }

  function facing(im: Img, p: Pose): void {
    const f = beat(p);
    const c = size / 2;
    const bob = Math.round(p.bob * Math.max(1, k * 0.8));
    const down = p.view === 'down';
    const drop = down ? Math.max(0, reachOf(p)) * k : 0;
    const Y = (u: number): number => u * k - bob + drop;
    if (kind === 'wasp' || kind === 'moth') {
      const wide = kind === 'moth' ? 2 : 1.2;
      pair(im, (h) => {
        leaf(h, c - 1.2 * k, Y(9), Math.PI - 0.35 + f * 0.2, 3.4, wide * 0.8, look.wing);
        leaf(h, c - 1.2 * k, Y(8), Math.PI + 0.3 + f * 0.5, 4.2, wide, look.wing);
      });
      sculpt(im, [tube(c, Y(9), 1.5 * k, c, Y(11.2), 1.3 * k)], look.body, {
        grain: kind === 'moth' ? 0.2 : 0,
      });
      if (kind === 'wasp')
        for (const y of [9.6, 11.2])
          im.rect(
            Math.floor(c - 1.4 * k),
            Math.floor(Y(y)),
            Math.ceil(c + 1.4 * k) - 1,
            Math.floor(Y(y)),
            0,
          );
      sculpt(im, [ball(c, Y(7), 1.95 * k)], look.body);
      pair(im, (h) => {
        stroke(
          h,
          [
            [c - 0.8 * k, Y(5.6)],
            [c - 2 * k, Y(3.9)],
          ],
          1,
          look.body[kind === 'moth' ? 3 : 0],
        );
        if (down) eyeAt(h, c - 1.4 * k, Y(6.8), 0, k, p.hurt);
      });
      if (down && p.open) im.rect(c - 1, Math.floor(Y(8.2)), c, Math.floor(Y(8.2)), MAW);
      return;
    }
    if (kind !== 'bat' && !down)
      for (const o of [-1, 0, 1])
        stroke(
          im,
          [
            [c - 0.5 + o * 0.5 * k, Y(10)],
            [c - 0.5 + o * 1.1 * k, Y(12.8)],
          ],
          1,
          look.wing[o === 0 ? 2 : 1],
        );
    pair(im, (h) => wing(h, c - 1.6 * k, Y(8.2), Math.PI + f * 0.85, -1, 4.6));
    const hr = kind === 'owl' ? 2.6 : 1.95;
    const hy = Y(kind === 'owl' ? 6.8 : 6.7);
    sculpt(im, [ball(c, Y(9.2), 2.3 * k, 2.6 * k), ball(c, hy, hr * k, hr * 0.95 * k)], look.body, {
      grain: k > 1.7 ? 0.12 : 0,
    });
    if (kind === 'bat' || kind === 'owl')
      pair(im, (h) =>
        sculpt(
          h,
          [
            tube(
              c - 1.4 * k,
              hy - 1.3 * k,
              0.7 * k,
              c - 1.9 * k,
              hy - (kind === 'bat' ? 3 : 2.5) * k,
              0.45 * k,
            ),
          ],
          look.body,
        ),
      );
    else if (look.crest)
      stroke(
        im,
        [
          [c - 0.5, hy - hr * k],
          [c - 0.5, hy - (hr + 1.3) * k],
        ],
        Math.max(1, Math.round(k * 0.7)),
        look.body[3],
      );
    if (!down) {
      im.rect(c - 1, Math.floor(Y(8.4)), c, Math.floor(Y(8.4)), look.body[1]);
      return;
    }
    if (kind === 'bird' || kind === 'owl') {
      // Flecks on the breast and two feet tucked under.
      for (const [dx, y] of [
        [-1.2, 9.8],
        [0.4, 10.4],
      ] as const)
        im.set(Math.floor(c + dx * k), Math.floor(Y(y)), look.body[1]);
      pair(im, (h) => void h.set(Math.floor(c - 1.2 * k), Math.floor(Y(11.9)), look.beak || 1));
    }
    const beakC = look.beak || (kind === 'bat' ? 3 : 1);
    if (kind === 'owl') {
      pair(im, (h) => {
        const ex = Math.floor(c - 2 * k);
        h.rect(ex, Math.floor(hy - 0.8 * k), ex + 1, Math.floor(hy - 0.8 * k) + 1, p.hurt ? 0 : 47);
        if (!p.hurt) h.set(ex + 1, Math.floor(hy - 0.8 * k) + 1, 0);
      });
    } else pair(im, (h) => eyeAt(h, c - (k >= 1.7 ? 1.4 : 1.2) * k, hy - 0.4 * k, eyeC, k, p.hurt));
    const bw = Math.max(1, Math.round(k * 0.5));
    const by = Math.floor(hy + 0.5 * k);
    im.rect(c - bw, by, c + bw - 1, by, beakC);
    if (k > 1.2)
      im.rect(
        c - bw + (k > 1.7 ? 1 : 0),
        by + 1,
        c + bw - 1 - (k > 1.7 ? 1 : 0),
        by + 1,
        beakC === 46 ? 45 : beakC,
      );
    if (p.open) im.rect(c - bw, by + 1, c + bw - 1, by + 1 + Math.round(k * 0.5), MAW);
  }

  return {
    id,
    size,
    origin: [size / 2, size - 3],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      if (p.view === 'right') side(im, p);
      else facing(im, p);
      return im;
    },
  };
}

export type WispKind = 'flame' | 'jelly' | 'spore';

/** A floating light. `glow` is its ramp, dark to light: a wisp of flame, a jelly bell or a spore. */
export function wispMaker(id: string, glow: Tones4 = WATER, kind: WispKind = 'flame'): Maker {
  const size = sizeOf(id);
  const k = size / 16;
  const core: Tones4 = [glow[2], glow[3], 3, 3];
  return {
    id,
    size,
    origin: [size / 2, Math.round(13 * k)],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const z = new Zoom(im, k);
      const right = p.view === 'right';
      const cx = 8 + (right ? Math.round(reachOf(p)) + 1 : 0);
      const cy = 6.6 - p.bob - (p.rear ? 0.6 : 0) + (p.view === 'down' && p.lunge > 1 ? 1 : 0);
      const n = p.step < 0 ? (p.stretch > 0 ? 1 : p.stretch < 0 ? 3 : 0) : p.step;
      if (kind === 'jelly') {
        // Tentacles, each a wave behind the next, under a domed bell that squeezes to swim.
        const squeeze = n % 2 === 1 ? 0.5 : 0;
        for (let i = 0; i < 5; i++) {
          const len = 4 + (i % 2) + (n === 2 ? 1 : 0);
          for (let j = 0; j < len; j++) {
            const x = Math.round(
              cx - 4 + i * 1.8 + Math.sin(j * 1.1 + n * 1.57 + i) * 0.8 - (right ? j * 0.5 : 0),
            );
            z.set(
              x,
              Math.round(cy + 1.5 + j),
              j > len - 3 ? glow[1] : i % 2 === 0 ? glow[2] : glow[3],
            );
          }
        }
        z.sculpt([ball(cx, cy, 4.6 - squeeze, 3.9 + squeeze)], glow);
        for (let x = 0; x < 16; x++)
          for (let y = Math.round(cy + 2.2); y < 16; y++)
            if (y < cy + 4 && Math.abs(x + 0.5 - cx) > 4) z.set(x, y, null);
        z.rect(Math.round(cx) - 2, Math.round(cy - 2), Math.round(cx) - 1, Math.round(cy - 2), 3);
      } else {
        // A teardrop of light whose tail licks from side to side.
        const lick = [0, 1.4, 0, -1.4][n] as number;
        const tail: Part[] = right
          ? [
              tube(cx, cy, 3, cx - 4, cy + 2.4 + lick * 0.5, 1.4),
              tube(cx - 4, cy + 2.4 + lick * 0.5, 1.4, cx - 6.2, cy + 1.6 + lick, 0.6),
            ]
          : [
              tube(cx, cy, 3, cx + lick * 0.7, cy + 4, 1.4),
              tube(cx + lick * 0.7, cy + 4, 1.4, cx - lick * 0.6, cy + 6.4, 0.6),
            ];
        z.sculpt([...tail, ball(cx, cy, 3.9)], [glow[1], glow[1], glow[2], glow[2]]);
        z.sculpt(
          [ball(cx, cy, 2.9 + (n % 2 === 1 ? 0.3 : 0))],
          [glow[2], glow[3], glow[3], glow[3]],
        );
        z.sculpt([ball(cx - 0.4, cy - 0.5, 1.7)], core);
        // Sparks that drift off it.
        const s = [
          [-5, -3],
          [5, -4],
          [-4, 5],
          [5, 3],
        ][n] as [number, number];
        z.set(Math.round(cx + s[0]), Math.round(cy + s[1]), glow[3]);
        if (kind === 'spore') {
          z.rect(
            Math.round(cx) - 3,
            Math.round(cy - 4),
            Math.round(cx) + 2,
            Math.round(cy - 3),
            glow[1],
          );
          z.rect(
            Math.round(cx) - 4,
            Math.round(cy - 2),
            Math.round(cx) + 3,
            Math.round(cy - 2),
            glow[0],
          );
          z.set(Math.round(cx) - 2, Math.round(cy - 4), 47);
          z.set(Math.round(cx) + 1, Math.round(cy - 3), 47);
        }
      }
      if (p.view === 'up') return im;
      const ey = Math.round(cy);
      const ex = right ? [Math.round(cx) + 1] : [Math.round(cx) - 2, Math.round(cx) + 1];
      for (const x of ex) z.rect(x, p.hurt ? ey + 1 : ey, x, ey + 1, 0);
      if (p.open)
        z.rect(
          Math.round(cx) - (right ? -1 : 1),
          ey + 2,
          Math.round(cx) + (right ? 1 : 0),
          ey + 2,
          0,
        );
      return im;
    },
  };
}

export type ShellKind = 'crab' | 'spider' | 'beetle' | 'tortoise' | 'crayfish' | 'bell';

export interface CrabLook {
  body: Tones4;
  claw: Tones4;
  kind?: ShellKind;
  /** 16 unless it is a boss. */
  size?: number;
}

/** The low crawlers: crabs, spiders, beetles, tortoises and crayfish. */
export function crabMaker(id: string, look: CrabLook): Maker {
  const size = sizeOf(id, look.size);
  const k = size / 16;
  const kind = look.kind ?? 'crab';
  const w = Math.max(1, Math.round(k * 0.9));
  const { body, claw } = look;
  const c = size / 2;

  /** Jointed legs on the left side: up and out to a knee, then down to a point. */
  function legs(im: Img, p: Pose, x: number, y: number, n: number, high: number): void {
    for (let i = 0; i < n; i++) {
      const g = p.step < 0 ? 0 : [1, 0, -1, 0][(p.step + i * 2) % 4]!;
      const up = p.step >= 0 && (p.step + i * 2) % 4 === 3 ? 1 : 0;
      const kx = x - (2 + i * 0.35 + (high ? 0.9 : 0)) * k;
      const ky = y + (i * 1.5 - high - 0.8) * k;
      const fx = kx - (0.9 - i * 0.4 + g * 0.5) * k;
      const fy = Math.min(size - 2, y + (2 + i * 0.9 - up * 0.8) * k + (high ? k : 0));
      stroke(
        im,
        [
          [x, y],
          [Math.max(1, kx), ky],
          [Math.max(1, fx), fy],
        ],
        w,
        body[i % 2 === 0 ? 1 : 0],
        body[0],
      );
    }
  }

  /** A pincer: a rounded hand with a notch that opens to strike. */
  function pincer(im: Img, x: number, y: number, open: boolean, toRight: boolean): void {
    sculpt(im, [ball(x, y, 1.9 * k, 1.7 * k)], claw);
    const o = open ? 1 : 0;
    const nx = Math.floor(x + (toRight ? 0.4 * k : -0.2 * k));
    im.rect(
      nx,
      Math.floor(y - 1.8 * k),
      nx + (open ? w : w - 1),
      Math.floor(y - 0.4 * k) + o,
      open ? null : 0,
    );
    if (toRight) im.set(Math.floor(x + 1.4 * k), Math.floor(y - 1.4 * k), claw[3]);
  }

  /** Marks on the back that say what it is. */
  function shell(im: Img, x: number, y: number, rx: number, ry: number, side: boolean): void {
    sculpt(im, [ball(x, y, rx, ry)], body, { grain: k > 1.7 ? 0.1 : 0 });
    const on = (px: number, py: number, t: number): void => {
      if (im.get(Math.floor(px), Math.floor(py)) !== null)
        im.set(Math.floor(px), Math.floor(py), t);
    };
    if (kind === 'tortoise') {
      // Plates: a middle row of hexes with seams running to the rim.
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + 0.3;
        for (let q = 0.5; q < 0.95; q += 0.12)
          on(x + Math.cos(ang) * rx * q, y + Math.sin(ang) * ry * q, body[0]);
        for (let q = 0; q < 1; q += 0.2) {
          const b2 = ang + (Math.PI / 3) * q;
          on(x + Math.cos(b2) * rx * 0.5, y + Math.sin(b2) * ry * 0.5, body[0]);
        }
      }
      for (let px = Math.floor(x - rx); px <= x + rx; px++) {
        const py = Math.floor(y + ry - 1);
        if (im.get(px, py) !== null) im.set(px, py, claw[3]);
      }
    } else if (kind === 'beetle') {
      if (side) for (let q = -0.8; q < 0.9; q += 0.1) on(x + q * rx, y - ry * 0.15, body[0]);
      else
        for (let q = -0.9; q < 1; q += 0.1) im.set(Math.floor(x), Math.floor(y + q * ry), body[0]);
      for (const [dx, dy] of [
        [-0.5, -0.3],
        [0.45, 0.05],
        [-0.35, 0.4],
      ] as const) {
        on(x + dx * rx, y + dy * ry, claw[2]);
        on(x + dx * rx + 1, y + dy * ry, claw[2]);
      }
    } else if (kind === 'spider') {
      for (const [dx, dy] of [
        [0, -0.45],
        [-0.25, -0.05],
        [0.25, -0.05],
        [0, 0.35],
      ] as const)
        on(x + dx * rx, y + dy * ry, claw[3]);
    } else if (kind === 'bell') {
      // A cracked bronze bell worn as a shell, green with verdigris at the lip.
      for (let q = -0.9; q < 1; q += 0.05) {
        on(x + q * rx, y + ry * 0.35, body[0]);
        on(x + q * rx, y - ry * 0.45, body[1]);
        if (Math.sin(q * 17) > 0.2) on(x + q * rx, y + ry * 0.55, 10);
      }
    } else
      for (const [dx, dy] of [
        [-0.35, -0.2],
        [0.3, -0.35],
        [0.45, 0.15],
        [-0.05, 0.2],
      ] as const) {
        on(x + dx * rx, y + dy * ry, body[1]);
        if (k > 1.5) on(x + dx * rx + 1, y + dy * ry, body[1]);
        on(x + dx * rx, y + dy * ry - 1, body[3]);
      }
  }

  function side(im: Img, p: Pose): void {
    const dx = reachOf(p) * k;
    const bob = p.bob * Math.max(1, Math.round(k * 0.6));
    const X = (u: number): number => u * k + dx;
    const Y = (u: number): number => u * k - bob;
    const eye = kind === 'spider' ? 21 : 3;
    if (kind === 'tortoise') {
      for (const [u, i] of [
        [4.5, 0],
        [10, 1],
      ] as const) {
        const g = gait(p, i);
        leg(im, X(u), Y(11), X(u) + g.x * k, 14 * k - g.lift * k, Math.round(2 * k), 0, claw, true);
      }
      sculpt(im, [tube(X(3), Y(11.6), 0.8 * k, X(1.8), Y(12.3), 0.5 * k)], claw);
      const out = p.rear || p.hurt ? 10.4 : 12;
      sculpt(im, [tube(X(9.5), Y(10.8), 1.3 * k, X(out), Y(9.8), 1.7 * k)], claw);
      shell(im, X(7), Y(9.3), 4.9 * k, 3.7 * k, true);
      eyeAt(im, X(out + 0.4), Y(9.2), 0, k, p.hurt);
      if (p.open)
        im.rect(
          Math.floor(X(out + 0.6)),
          Math.floor(Y(10.8)),
          Math.floor(X(out + 1.4)),
          Math.floor(Y(10.8)),
          MAW,
        );
      return;
    }
    if (kind === 'spider') {
      const hx = X(10.4);
      const legsAt = (far: boolean): void => {
        for (let i = 0; i < 4; i++) {
          const dir = (i - 1.5) / 1.5;
          const g =
            p.step < 0 ? 0 : ([0.9, 0, -0.9, 0][(p.step + i * 2 + (far ? 1 : 0)) % 4] as number);
          const up = p.step >= 0 && (p.step + i * 2 + (far ? 1 : 0)) % 4 === 3 ? 0.8 : 0;
          const kx = X(8.8) + dir * 3.2 * k;
          const strike = p.rear && i === 3 ? -4 * k : 0;
          stroke(
            im,
            [
              [X(8.8) + dir * k, Y(9.8)],
              [kx, Y(6.4 + Math.abs(dir) * 0.6) + strike * 0.4],
              [
                Math.min(size - 2, Math.max(1, X(8.4) + dir * (5 + g * 0.3) * k + g * k)),
                Math.min(size - 2, (13.6 - up) * k + strike),
              ],
            ],
            w,
            far ? body[0] : body[2],
            body[0],
          );
        }
      };
      legsAt(true);
      shell(im, X(5.4), Y(8.6), 3.9 * k, 3.3 * k, true);
      sculpt(im, [ball(hx, Y(10), 2.1 * k, 1.8 * k)], body);
      for (const [ex, ey] of [
        [0.6, 9.2],
        [1.5, 9.6],
        [0.4, 10.2],
      ] as const)
        im.set(Math.floor(hx + ex * k), Math.floor(Y(ey)), p.hurt ? 0 : eye);
      stroke(
        im,
        [
          [hx + 1.4 * k, Y(11)],
          [hx + 1.6 * k, Y(12) + (p.open ? k : 0)],
        ],
        w,
        3,
      );
      legsAt(false);
      return;
    }
    // Crab, crayfish, beetle and the hermit in its bell.
    const long = kind === 'crayfish';
    for (let i = 0; i < 3; i++) {
      const g = p.step < 0 ? 0 : ([0.9, 0, -0.9, 0][(p.step + i * 2) % 4] as number);
      const up = p.step >= 0 && (p.step + i * 2) % 4 === 3 ? 0.8 : 0;
      const lx = X(4.4 + i * 2.4);
      stroke(
        im,
        [
          [lx + 0.3 * k, Y(10.5)],
          [lx - 0.7 * k, Y(11.8)],
          [lx - 0.4 * k + g * k, (13.9 - up) * k - 0.2],
        ],
        w,
        body[1],
        body[0],
      );
    }
    if (long) {
      sculpt(im, [tube(X(6), Y(9.8), 2 * k, X(2.4), Y(11), 1.1 * k)], body);
      for (const u of [3.4, 4.8, 6])
        for (let y = 0; y < size; y++)
          if (im.get(Math.floor(X(u)), y) !== null && y > Y(8) && y < Y(12))
            im.set(Math.floor(X(u)), y, body[1]);
      stroke(
        im,
        [
          [X(2.2), Y(10.6)],
          [X(1.6), Y(12)],
        ],
        w,
        body[2],
      );
      stroke(
        im,
        [
          [X(11), Y(8)],
          [X(8.8), Y(4.6)],
        ],
        1,
        claw[1],
      );
    }
    const up = p.rear ? 2.2 : p.lunge > 1 ? -0.4 : 0;
    if (kind !== 'beetle') {
      stroke(
        im,
        [
          [X(9.6), Y(9.6)],
          [X(11), Y(8.4 - up)],
        ],
        Math.max(1, w),
        claw[0],
      );
      pincer(im, X(11.2), Y(7 - up), false, true);
    }
    if (kind === 'bell') shell(im, X(6.4), Y(8), 4.4 * k, 4.6 * k, true);
    else
      shell(
        im,
        X(long ? 8.6 : 7),
        Y(kind === 'beetle' ? 9.2 : 9.7),
        (long ? 2.8 : 4.4) * k,
        (kind === 'beetle' ? 3.5 : long ? 2.2 : 2.9) * k,
        true,
      );
    if (kind === 'beetle') {
      sculpt(im, [ball(X(11), Y(10), 1.9 * k)], claw);
      // The horn, and jaws that gape.
      stroke(
        im,
        [
          [X(11.8), Y(8.8)],
          [X(12.8), Y(7.4)],
          [X(12.6), Y(5.8)],
        ],
        w,
        claw[2],
        claw[1],
      );
      stroke(
        im,
        [
          [X(12.4), Y(11)],
          [X(13.4), Y(11.4) + (p.open ? k : 0)],
        ],
        w,
        0,
      );
      eyeAt(im, X(11.4), Y(9.6), eye, k, p.hurt);
      return;
    }
    for (const u of long ? [10.2] : [8.6, 10.2]) {
      im.rect(
        Math.floor(X(u)),
        Math.floor(Y(6.2)),
        Math.floor(X(u)) + w - 1,
        Math.floor(Y(8.4)),
        body[1],
      );
      im.rect(
        Math.floor(X(u)),
        Math.floor(Y(5.6)),
        Math.floor(X(u)) + w - 1,
        Math.floor(Y(5.6)) + w - 1,
        p.hurt ? 0 : kind === 'bell' ? 21 : 3,
      );
      if (!p.hurt) im.set(Math.floor(X(u)) + w - 1, Math.floor(Y(5.6)) + w - 1, 0);
    }
    pincer(im, X(11.4), Y(9.6 - up), p.open, true);
  }

  function facing(im: Img, p: Pose): void {
    const bob = p.bob * Math.max(1, Math.round(k * 0.6));
    const down = p.view === 'down';
    const drop = down && p.lunge > 1 ? 0.8 * k : 0;
    const Y = (u: number): number => u * k - bob + drop;
    if (kind === 'tortoise') {
      pair(im, (h) => {
        const i = frontLift(p, 0);
        leg(h, c - 3.4 * k, Y(10), c - 3.6 * k, 14 * k - i * k, Math.round(2 * k), 0, claw, true);
      });
      if (p.step >= 0)
        im.rect(c, Math.round(14 * k) - (p.step < 2 ? 0 : 1), size - 1, size - 1, null);
      if (!down) sculpt(im, [ball(c, Y(4.6), 1.6 * k)], claw);
      shell(im, c, Y(8.8), 4.7 * k, 4 * k, false);
      if (down) {
        const hy = p.rear || p.hurt ? 10.8 : 11.6;
        sculpt(im, [ball(c, Y(hy), 2 * k, 1.8 * k)], claw);
        pair(im, (h) => eyeAt(h, c - 1.4 * k, Y(hy - 0.4), 0, k, p.hurt));
        if (p.open) im.rect(c - 1, Math.floor(Y(hy + 1)), c, Math.floor(Y(hy + 1)), MAW);
      }
      return;
    }
    if (kind === 'spider') {
      const half = (flip: number): Img => {
        const h = new Img(size, size);
        for (let i = 0; i < 4; i++) {
          const g = p.step < 0 ? 0 : ([0.8, 0, -0.8, 0][(p.step + i * 2 + flip) % 4] as number);
          const lift =
            p.rear && i === 3 ? 4 : p.step >= 0 && (p.step + i * 2 + flip) % 4 === 3 ? 1 : 0;
          stroke(
            h,
            [
              [c - 1.4 * k, Y(9.4 + i * 0.4)],
              [c - (3.4 + (i % 2) * 0.8) * k, Y(4.6 + i * 1.9 - lift * 0.5)],
              [
                c - (6.4 - (i > 2 ? 1.6 : 0)) * k,
                Math.min(size - 2, (7.6 + i * 2.1 + g - lift) * k),
              ],
            ],
            w,
            body[2],
            body[0],
          );
        }
        return h;
      };
      const l = half(0);
      const r = half(2);
      stamp(im, l);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
          if (r.get(x, y) !== null) im.set(size - 1 - x, y, r.get(x, y));
      const [ay, hy] = down ? [7.4, 11] : [9.6, 6.2];
      if (!down) sculpt(im, [ball(c, Y(hy), 2 * k)], body);
      shell(im, c, Y(ay), 3.5 * k, 3.4 * k, false);
      if (down) {
        sculpt(im, [ball(c, Y(hy), 2.2 * k, 1.8 * k)], body);
        pair(im, (h) => {
          h.rect(
            Math.floor(c - 1.2 * k),
            Math.floor(Y(hy)),
            Math.floor(c - 1.2 * k) + w - 1,
            Math.floor(Y(hy)) + w - 1,
            p.hurt ? 0 : 21,
          );
          h.set(Math.floor(c - 1.9 * k), Math.floor(Y(hy - 0.7)), p.hurt ? 0 : 22);
          h.rect(
            Math.floor(c - 0.9 * k),
            Math.floor(Y(hy + 1.6)),
            Math.floor(c - 0.9 * k),
            Math.floor(Y(hy + 1.8)) + (p.open ? w : 0),
            3,
          );
        });
      }
      return;
    }
    const l = new Img(size, size);
    const r = new Img(size, size);
    legs(l, p, c - 2.8 * k, Y(10.4), 3, 0);
    legs(r, p.step < 0 ? p : { ...p, step: (p.step + 2) % 4 }, c - 2.8 * k, Y(10.4), 3, 0);
    stamp(im, l);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) if (r.get(x, y) !== null) im.set(size - 1 - x, y, r.get(x, y));
    const up = p.rear ? 1.8 : 0;
    if (kind === 'beetle') {
      if (!down) sculpt(im, [ball(c, Y(6), 1.9 * k)], claw);
      shell(im, c, Y(9), 4 * k, 3.9 * k, false);
      if (down) {
        sculpt(im, [ball(c, Y(11.6), 2.2 * k, 1.7 * k)], claw);
        pair(im, (h) => {
          stroke(
            h,
            [
              [c - 1.3 * k, Y(10.4)],
              [c - 2.4 * k, Y(9)],
              [c - 1.8 * k, Y(7.6)],
            ],
            w,
            claw[3],
            claw[1],
          );
          eyeAt(h, c - 1.8 * k, Y(11.4), 3, k, p.hurt);
          stroke(
            h,
            [
              [c - 1.2 * k, Y(13)],
              [c - (p.open ? 1.6 : 0.8) * k, Y(13.6)],
            ],
            1,
            0,
          );
        });
      }
      return;
    }
    if (!down) pair(im, (h) => pincer(h, c - 4.6 * k, Y(7.2), false, false));
    if (kind === 'crayfish') {
      sculpt(im, [ball(c, Y(down ? 7.4 : 11), 2 * k, 2.2 * k)], body);
      for (const u of down ? [5.8, 7.2] : [10.8, 12.2])
        im.rect(
          Math.floor(c - 1.6 * k),
          Math.floor(Y(u)),
          Math.ceil(c + 1.6 * k) - 1,
          Math.floor(Y(u)),
          body[1],
        );
      shell(im, c, Y(down ? 10.4 : 8.2), 2.7 * k, 2.6 * k, false);
    } else if (kind === 'bell') shell(im, c, Y(7.8), 4.2 * k, 4.6 * k, false);
    else shell(im, c, Y(9.7), 4.6 * k, 2.9 * k, false);
    if (!down) return;
    const face = kind === 'bell' ? 11.6 : 9.8;
    if (kind === 'bell') sculpt(im, [ball(c, Y(11.6), 2.6 * k, 1.5 * k)], FIRE);
    pair(im, (h) => {
      const ex = Math.floor(c - 1.9 * k);
      const top = kind === 'bell' ? 9.8 : 6;
      if (kind !== 'bell')
        h.rect(ex, Math.floor(Y(top)) + w, ex + w - 1, Math.floor(Y(7.6)), body[1]);
      h.rect(ex, Math.floor(Y(top)), ex + w - 1, Math.floor(Y(top)) + w - 1, p.hurt ? 0 : 3);
      if (w > 1 && !p.hurt) h.set(ex + w - 1, Math.floor(Y(top)) + w - 1, 0);
      stroke(
        h,
        [
          [c - 3.2 * k, Y(9.8)],
          [c - 4.6 * k, Y(8.6 - up)],
        ],
        w,
        claw[0],
      );
      pincer(h, c - 4.7 * k, Y(7 - up + (p.lunge > 1 ? 2 : 0)), p.open, false);
    });
    im.rect(
      Math.floor(c - 0.8 * k),
      Math.floor(Y(face + 1.4)),
      Math.ceil(c + 0.8 * k) - 1,
      Math.floor(Y(face + 1.4)) + (p.open ? w - 1 : 0),
      p.open ? MAW : body[0],
    );
  }

  return {
    id,
    size,
    origin: [size / 2, Math.round(14 * k)],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      // Crabs scuttle: they keep their face to the viewer and lead with one side.
      const scuttles = kind === 'crab' || kind === 'bell';
      if (p.view === 'right' && !scuttles) side(im, p);
      else if (p.view === 'right') {
        const face = new Img(size, size);
        facing(face, { ...p, view: 'down', lunge: Math.min(0, p.lunge) });
        stamp(im, face, p.lunge > 1 ? Math.round(k) : 0);
      } else facing(im, p);
      return im;
    },
  };
}

export type SlugKind = 'slug' | 'eel' | 'grub';

/** A long body: a slug that humps along, a finned eel that winds, or a fat ringed grub. */
export function leechMaker(id: string, tones: Tones4, kind: SlugKind = 'slug'): Maker {
  const size = sizeOf(id);
  const k = size / 16;
  const fat = kind === 'grub' ? 1.15 : kind === 'eel' ? 0.82 : 1;
  return {
    id,
    size,
    origin: [size / 2, Math.round(13 * k)],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const n = p.step < 0 ? (p.stretch > 0 ? 0.5 : 0) : p.step;
      const pts: [number, number, number][] = [];
      const count = 9;
      const right = p.view === 'right';
      const reach = reachOf(p);
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const wave = Math.sin(t * Math.PI * (kind === 'eel' ? 3.1 : 1.6) - n * (Math.PI / 2) + 0.9);
        const r =
          (kind === 'eel'
            ? 0.7 + 1.5 * Math.min(1, t * 2.2)
            : 0.9 + 1.7 * Math.sin(Math.PI * (0.12 + t * 0.66))) * fat;
        if (right) {
          const rise = kind === 'eel' ? 1.6 + wave * 1.5 * (1 - t * 0.6) : Math.max(0, wave) * 1.7;
          const head = t > 0.7 ? (t - 0.7) * (p.rear ? 14 : p.lunge > 1 ? 1 : 6) : 0;
          pts.push([2.3 + t * (9.6 + reach) + (p.rear ? 0 : 0), 13 - r - rise - head, r]);
        } else {
          // Winding away from the viewer: the near end is large, the far end small and high.
          const near = p.view === 'down' ? t : 1 - t;
          const rr = p.view === 'down' ? r : r;
          pts.push([
            8 +
              wave *
                ((kind === 'eel' ? 4 : 1.7) - Math.abs(t - 0.5)) *
                (p.view === 'down' ? 1 - t * 0.55 : t),
            (kind === 'eel' ? 2.6 : 3.6) +
              near * (kind === 'eel' ? 7.8 : 6.6) +
              (p.view === 'down' ? Math.max(0, reach) : 0),
            rr,
          ]);
        }
      }
      if (k !== 1) pts.forEach(([x, y, r], i) => (pts[i] = [x * k, y * k, r * k]));
      const parts: Part[] = [];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay, ar] = pts[i - 1]!;
        const [bx, by, br] = pts[i]!;
        parts.push(tube(ax, ay, ar, bx, by, br));
      }
      if (kind === 'eel' && right)
        for (let i = 1; i < pts.length - 2; i++) {
          const [x, y, r] = pts[i]!;
          im.rect(
            Math.floor(x),
            Math.floor(y - r - 1),
            Math.floor(x) + 1,
            Math.floor(y),
            i % 2 === 0 ? tones[3] : tones[2],
          );
        }
      sculpt(im, parts, tones);
      // Rings across the body, a shade down.
      if (kind !== 'eel')
        for (let i = 1; i < pts.length - 2; i += 1) {
          const [x, y, r] = pts[i]!;
          if (right) {
            for (let q = Math.floor(y - r); q <= y + r; q++) {
              const c = im.get(Math.floor(x), q);
              const at = c === null ? -1 : tones.indexOf(c);
              if (at > 0) im.set(Math.floor(x), q, tones[at - 1] as number);
            }
          } else if (i % 2 === 0)
            for (let q = Math.floor(x - r); q <= x + r; q++) {
              const c = im.get(q, Math.floor(y));
              const at = c === null ? -1 : tones.indexOf(c);
              if (at > 0) im.set(q, Math.floor(y), tones[at - 1] as number);
            }
        }
      const [hx, hy, hr] = pts[count - 1]!;
      const eye = p.hurt ? 0 : tones[2] < 4 ? 0 : 3;
      if (right) {
        if (kind === 'slug') {
          stroke(
            im,
            [
              [hx, hy - hr],
              [hx + 0.8, hy - hr - 1.8],
            ],
            1,
            tones[3],
          );
        }
        im.set(Math.floor(hx + 0.4), Math.floor(hy - 0.5), eye);
        if (kind === 'grub')
          im.rect(
            Math.floor(hx + hr - 0.6),
            Math.floor(hy + 0.4),
            Math.floor(hx + hr - 0.4),
            Math.floor(hy + 1),
            0,
          );
        if (p.open)
          im.rect(
            Math.floor(hx + 0.6),
            Math.floor(hy + 0.8),
            Math.floor(hx + hr - 0.4),
            Math.floor(hy + 0.8),
            MAW,
          );
      } else if (p.view === 'down') {
        const x = Math.floor(hx - 0.5);
        im.set(x - 1, Math.floor(hy), eye);
        im.set(x + 1, Math.floor(hy), eye);
        if (kind === 'slug') {
          im.set(x - 1, Math.floor(hy - hr - 0.2), tones[3]);
          im.set(x + 1, Math.floor(hy - hr - 0.2), tones[3]);
        }
        im.set(x, Math.floor(hy + 1), p.open ? MAW : tones[0]);
        if (p.open) im.set(x, Math.floor(hy + 2), MAW);
      }
      return im;
    },
  };
}

export type Figure = 'strawman' | 'bones' | 'rubblet' | 'toad' | 'stump' | 'engine' | 'drowned';

export interface FigureLook {
  figure: Figure;
  body: Tones4;
  accent: Tones4;
  size?: number;
}

/** A standing figure on two legs. The kind sets its build, its head and what it is made of. */
export function figureMaker(id: string, look: FigureLook): Maker {
  const size = sizeOf(id, look.size);
  const k = size / 16;
  const { body, accent, figure } = look;
  const w = Math.max(1, Math.round(k * 0.9));
  const ground = size - 2;

  return {
    id,
    size,
    origin: [size / 2, size - 2],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const right = p.view === 'right';
      const down = p.view === 'down';
      const cx = size / 2 + (right ? Math.round(reachOf(p) * k * 0.8) : 0);
      const bob = p.bob;
      const Y = (u: number): number => u * k - bob + (p.rear ? 0.4 * k : 0);
      const swing = (i: 0 | 1): number => gait(p, i).x;
      const eyes = (y: number, gap: number, c: number): void => {
        if (p.view === 'up') return;
        const s = k > 1.4 ? 2 : 1;
        const ey = Math.floor(Y(y));
        const xs = right
          ? [Math.floor(cx + gap * k * 0.6)]
          : [Math.floor(cx - gap * k) - (s - 1), Math.floor(cx + gap * k) - 0];
        if (!right) xs[1] = size - 1 - (xs[0] as number) - (s - 1);
        for (const x of xs) im.rect(x, ey, x + s - 1, ey, p.hurt ? 0 : c);
      };

      if (figure === 'toad') {
        // Squat and wide, haunches out, on a hop: it stretches as it leaves the ground. Drawn in
        // units of a 16 px body, so a hut-sized frog (Gulper) is the same frog.
        const hop = p.step === 1 ? 2 : p.step === 2 ? 1 : 0;
        const sq = p.step === 3 || p.stretch < 0 ? 0.5 : 0;
        const y0 = 10 - hop + sq - (p.stretch > 0 ? 0.3 : 0);
        const orb = (x: number, y: number, rx: number, ry: number): ReturnType<typeof ball> =>
          ball(x * k, y * k, rx * k, ry * k);
        const box = (h: Img, x0: number, y: number, x1: number, y1: number, c: number): void =>
          h.rect(
            Math.floor(x0 * k),
            Math.floor(y * k),
            Math.floor((x1 + 1) * k) - 1,
            Math.floor((y1 + 1) * k) - 1,
            c,
          );
        pair(im, (h) => {
          sculpt(h, [orb(8 - 4.2, 11.6 - hop, 2, 2)], body);
          const foot = 14 - hop + (hop > 0 ? 1 : 0);
          box(h, 2, foot, 5, foot, body[1]);
        });
        const ux = cx / k;
        const lx = right ? ux + 0.6 : ux;
        sculpt(im, [orb(lx, y0, 5, 3.9 - sq), orb(lx + (right ? 1.4 : 0), y0 - 2, 3.8, 2.6)], body);
        for (const [dx, dy] of [
          [-3, -1],
          [1.5, -3],
          [-1, 0],
          [3, 0],
        ] as const) {
          const x = Math.floor(lx + dx);
          const y = Math.floor(y0 + dy);
          box(im, x, y, x, y, body[3] === 10 ? 11 : body[3]);
        }
        if (p.view === 'up') return im;
        sculpt(
          im,
          [orb(lx + (right ? 2 : 0), y0 + 1.9, right ? 2.6 : 3.2, 1.7)],
          [accent[1], accent[2], accent[3], accent[3]],
        );
        const ex = right ? [Math.floor(ux + 2)] : [4, 10];
        for (const x of ex) {
          box(im, x, Math.floor(y0 - 6), x + 1, Math.floor(y0 - 4), body[2]);
          const ey = Math.floor(y0 - 5);
          box(im, x, ey, x + 1, ey, p.hurt ? 0 : accent[3]);
          const pupil = x + (right ? 1 : x < 8 ? 1 : 0);
          if (!p.hurt) box(im, pupil, ey, pupil, ey, 0);
        }
        const my = Math.floor(y0 - 0.5);
        const [m0, m1] = right ? [Math.floor(ux + 1), Math.floor(ux + 5)] : [5, 10];
        box(im, m0, my, m1, my + (p.open ? 1 : 0), p.open ? MAW : 0);
        return im;
      }

      if (figure === 'rubblet' || figure === 'engine') {
        // Boulders with gaps between: feet, a hulking trunk, slab fists and a small sunk head.
        const blocks: Tones4 = [body[0], body[1], body[2], body[3]];
        for (const i of [0, 1] as const) {
          const x =
            cx + (i === 0 ? -2.3 : 2.3) * k * (right ? 0.6 : 1) + (right ? swing(i) * k * 0.9 : 0);
          const lift = right ? gait(p, i).lift : frontLift(p, i);
          sculpt(im, [ball(x, ground - 0.9 * k - lift * w + 0.5, 1.7 * k, 1.6 * k)], blocks, {
            dim: -0.2,
          });
        }
        const punch = p.open ? 1 : 0;
        const arm = (i: 0 | 1): void => {
          const s = i === 0 ? -1 : 1;
          const raise = p.rear ? 3.4 : 0;
          const ax = right
            ? cx + (i === 0 ? -0.6 : 0.4) * k + (punch ? 3.6 : -swing(i)) * k
            : cx + s * 5 * k;
          const ay =
            Y(10.4 - raise + (punch && !right ? 1.4 : 0) - (right ? punch * 2 : 0)) -
            (right ? 0 : frontLift(p, i));
          sculpt(
            im,
            [tube(cx + (right ? 0 : s * 3.6 * k), Y(6.8), 1.2 * k, ax, ay, 1.75 * k)],
            figure === 'engine' && i === 1 ? METAL : blocks,
            { dim: right && i === 0 ? -0.35 : 0 },
          );
        };
        if (right) arm(0);
        sculpt(im, [ball(cx, Y(8.4), (right ? 3.4 : 4.1) * k, 3.7 * k)], blocks, {
          grain: 0.14,
          at: [cx, Y(8)],
        });
        // Cracks across the chest, lit from inside where the stone is hot.
        const crack = accent === body ? body[0] : accent[1];
        stroke(
          im,
          [
            [cx - 2.2 * k, Y(7)],
            [cx - 0.8 * k, Y(8.4)],
            [cx - 1.4 * k, Y(10)],
          ],
          1,
          crack,
        );
        stroke(
          im,
          [
            [cx - 0.8 * k, Y(8.4)],
            [cx + 1.4 * k, Y(8.8)],
          ],
          1,
          crack,
        );
        if (figure === 'engine') {
          for (const u of [-2.6, 1.4]) {
            im.rect(
              Math.floor(cx + u * k),
              Math.floor(Y(2)),
              Math.floor(cx + (u + 1.2) * k),
              Math.floor(Y(5.4)),
              METAL[1],
            );
            im.rect(
              Math.floor(cx + u * k),
              Math.floor(Y(2)),
              Math.floor(cx + u * k),
              Math.floor(Y(5.4)),
              METAL[2],
            );
            im.rect(
              Math.floor(cx + u * k),
              Math.floor(Y(2)),
              Math.floor(cx + (u + 1.2) * k),
              Math.floor(Y(2)),
              p.stretch > 0 || p.step % 2 === 1 || p.rear ? FIRE[2] : FIRE[1],
            );
          }
          if (p.view !== 'up') {
            // The furnace door: a barred grate with the fire behind it.
            const hot = p.stretch !== 0 || p.step % 2 === 1;
            im.rect(cx - 4, Math.floor(Y(7.4)), cx + 3, Math.floor(Y(10.4)), 0);
            im.rect(
              cx - 3,
              Math.floor(Y(7.4)) + 1,
              cx + 2,
              Math.floor(Y(10.4)) - 1,
              hot ? FIRE[2] : FIRE[1],
            );
            im.rect(cx - 3, Math.floor(Y(10.4)) - 1, cx + 2, Math.floor(Y(10.4)) - 1, FIRE[3]);
            for (const x of [cx - 2, cx + 1])
              im.rect(x, Math.floor(Y(7.4)), x, Math.floor(Y(10.4)), METAL[0]);
          }
        }
        sculpt(im, [ball(cx + (right ? 0.9 * k : 0), Y(4.2), 2.3 * k, 1.9 * k)], blocks, {
          grain: 0.1,
        });
        if (accent[0] === 1 || accent[0] === 2)
          for (const [dx, dy] of [
            [-2.8, 6.4],
            [2.4, 7.2],
            [0.4, 10],
            [-2, 9.6],
          ] as const) {
            const x = Math.floor(cx + dx * k);
            im.rect(x, Math.floor(Y(dy)), x + 1, Math.floor(Y(dy)) + 1, 3);
            im.set(x + 1, Math.floor(Y(dy)) + 1, 1);
          }
        eyes(4.1, 1, figure === 'engine' ? 23 : accent === body ? 23 : body[0] === 20 ? 47 : 15);
        if (!right) arm(0);
        arm(1);
        return im;
      }

      if (figure === 'stump') {
        // A walking stump: root feet, a barked trunk with a knothole face, a crown of leaves.
        for (const i of [0, 1] as const) {
          const s = i === 0 ? -1 : 1;
          const lift = right ? gait(p, i).lift : frontLift(p, i);
          const fx = cx + s * 2.4 * k + (right ? swing(i) * k : 0);
          sculpt(
            im,
            [tube(cx + s * 1.4 * k, Y(10), 1.2 * k, fx, ground - lift * w, 0.9 * k)],
            body,
          );
          stroke(
            im,
            [
              [fx, ground - lift * w],
              [fx + s * 1.4 * k, ground - lift * w],
            ],
            1,
            body[1],
          );
        }
        const reach = p.rear ? -4 : p.open ? 1 : 0;
        for (const s of [-1, 1]) {
          const sx = right ? 0.5 : s;
          const ex = cx + (right ? (p.open ? 5 : 2.6 * s) : s * 5) * k;
          stroke(
            im,
            [
              [cx + sx * 2.4 * k, Y(7.4)],
              [ex, Y(8.4 + reach * 0.6)],
              [ex + s * 0.4 * k, Y(10.4 + reach)],
            ],
            w,
            body[2],
            body[0],
          );
        }
        sculpt(im, [tube(cx, Y(5.4), 2.7 * k, cx, Y(10.2), 2.9 * k)], body, {
          grain: 0.2,
          at: [cx, Y(8)],
        });
        for (const u of [-1.6, 1.8])
          stroke(
            im,
            [
              [cx + u * k, Y(8.6)],
              [cx + u * k, Y(11.6)],
            ],
            1,
            body[0],
          );
        const leaves: Part[] = [
          ball(cx - 2 * k, Y(3.8), 2.1 * k, 1.7 * k),
          ball(cx + 2 * k, Y(3.9), 2 * k, 1.6 * k),
          ball(cx, Y(3), 2.4 * k, 1.8 * k),
        ];
        sculpt(im, leaves, [8, 9, 10, 11], { grain: 0.35, at: [cx, Y(3)] });
        if (p.view !== 'up') {
          eyes(6.6, 1.2, 46);
          const m = Math.floor(cx + (right ? 0.8 * k : -0.8 * k));
          im.rect(
            m,
            Math.floor(Y(8.4)),
            m + Math.round(1.4 * k) - 1,
            Math.floor(Y(8.4)) + (p.open ? 2 : 0),
            0,
          );
        }
        return im;
      }

      const bones = figure === 'bones' || figure === 'drowned';
      const straw = figure === 'strawman';
      // Legs.
      for (const i of [0, 1] as const) {
        const s = i === 0 ? -1 : 1;
        const lift = right ? gait(p, i).lift : frontLift(p, i);
        const x = cx + s * (right ? 0.5 : 1.5) * k - (bones ? 0.5 : 1);
        const fx = x + (right ? swing(i) * 1.4 * k : 0);
        const lw = bones ? w : w + 1;
        const c = bones ? body : accent;
        const dark = right && i === 0;
        stroke(
          im,
          [
            [x, Y(9.4)],
            [fx, ground - lift * w],
          ],
          lw,
          dark ? c[1] : c[2],
          c[1],
        );
        im.rect(
          Math.floor(fx),
          ground - lift * w,
          Math.floor(fx) + lw,
          ground - lift * w,
          straw ? STRAW[2] : c[1],
        );
      }
      const arm = (i: 0 | 1): void => {
        const s = i === 0 ? -1 : 1;
        const c = straw ? body : bones ? body : accent;
        const sx = cx + (right ? 0 : s * 2.4 * k) - 0.5;
        let ex = right ? sx - swing(i) * 1.6 * k : sx + s * 1.5 * k;
        let ey = Y(10.2);
        if (p.rear) {
          ex = right ? sx - k : sx + s * 1.8 * k;
          ey = Y(3.4);
        } else if (p.open && !p.hurt) {
          ex = right ? sx + 4 * k : sx + s * 0.8 * k;
          ey = Y(right ? 7.4 : 11);
        } else if (straw && !right) {
          ex = sx + s * 2.8 * k;
          ey = Y(7.6);
        }
        stroke(
          im,
          [
            [sx, Y(6.6)],
            [(sx + ex) / 2 + (right ? 0 : s * 0.6 * k), (Y(6.6) + ey) / 2],
            [ex, ey],
          ],
          straw ? w + 1 : w,
          right && i === 0 ? c[1] : c[2],
          c[1],
        );
        if (straw) {
          im.set(Math.floor(ex + (right ? 1 : s)), Math.floor(ey), STRAW[3]);
          im.set(Math.floor(ex), Math.floor(ey) + 2, STRAW[2]);
        } else im.set(Math.floor(ex), Math.floor(ey) + 1, c[3]);
      };
      arm(0);
      if (bones) {
        // Spine, three pairs of ribs and a pelvis.
        const sp = Math.floor(cx - (right ? 0.5 : 0) - w / 2);
        const rw = (right ? 1.6 : 2.3) * k;
        im.rect(
          Math.round(cx - rw),
          Math.floor(Y(6)),
          Math.round(cx + rw) - 1,
          Math.floor(Y(10.4)),
          figure === 'drowned' ? accent[0] : 0,
        );
        for (let i = 0; i < 3; i++) {
          const y = Math.floor(Y(6 + i * 1.55));
          im.rect(
            Math.round(cx - rw),
            y,
            Math.round(cx + rw) - 1,
            y + (k > 1.2 ? 0 : 0),
            body[i === 0 ? 3 : 2],
          );
          im.set(Math.round(cx + rw) - 1, y, body[1]);
        }
        im.rect(sp, Math.floor(Y(6)), sp + w - 1, Math.floor(Y(10.4)), body[2]);
        im.rect(
          Math.round(cx - rw * 0.8),
          Math.floor(Y(10.4)),
          Math.round(cx + rw * 0.8) - 1,
          Math.floor(Y(10.4)),
          body[2],
        );
        if (figure === 'drowned') {
          // Weed hung from the shoulders.
          for (const [u, l] of [
            [-2.2, 5],
            [0.8, 3.4],
            [2, 4.4],
          ] as const) {
            const sway =
              p.step >= 0 ? ([0, 1, 0, -1][p.step] as number) * 0.4 * k : p.stretch * 0.3;
            stroke(
              im,
              [
                [cx + u * k * (right ? 0.6 : 1), Y(5.8)],
                [cx + u * k * (right ? 0.6 : 1) + sway, Y(5.8 + l)],
              ],
              1,
              accent[2],
            );
          }
        }
      } else {
        // A stuffed sack tied at the waist, patched, with straw at the neck and hem.
        sculpt(im, [tube(cx, Y(7.2), 2.6 * k, cx, Y(9.4), 2.3 * k)], body);
        im.rect(
          Math.round(cx - 2.2 * k),
          Math.floor(Y(9.4)),
          Math.round(cx + 2.2 * k) - 1,
          Math.floor(Y(9.4)),
          accent[1],
        );
        im.rect(
          Math.floor(cx + 0.6 * k),
          Math.floor(Y(7)),
          Math.floor(cx + 0.6 * k) + 1,
          Math.floor(Y(7)) + 1,
          13,
        );
        for (const u of [-1.6, 0, 1.4])
          im.set(Math.floor(cx + u * k), Math.floor(Y(11.4)), STRAW[3]);
      }
      // Head.
      const hx = cx + (right ? 0.5 * k : 0);
      if (bones) {
        const t: Tones4 = body;
        sculpt(im, [ball(hx, Y(3.6), 2.3 * k, 2.1 * k)], t);
        im.rect(
          Math.round(hx - 1.3 * k),
          Math.floor(Y(5.4)),
          Math.round(hx + 1.3 * k) - 1,
          Math.floor(Y(5.4)),
          t[2],
        );
        if (p.view !== 'up') {
          const s = Math.max(1, Math.round(k));
          for (const x of right
            ? [Math.floor(hx + 0.6 * k)]
            : [Math.floor(hx - 1.6 * k), Math.floor(hx + 0.7 * k)]) {
            im.rect(
              x,
              Math.floor(Y(3.6)),
              x + s - 1 + (k <= 1.2 && !right ? 0 : 0),
              Math.floor(Y(3.6)) + 1,
              0,
            );
            if (!p.hurt)
              im.set(
                x + (x < hx ? s - 1 : 0),
                Math.floor(Y(3.6)) + 1,
                figure === 'drowned' ? 47 : 22,
              );
          }
          if (p.open)
            im.rect(
              Math.round(hx - 0.6 * k),
              Math.floor(Y(5.4)),
              Math.round(hx + 0.8 * k),
              Math.floor(Y(5.4)),
              0,
            );
          else im.set(Math.floor(hx + (right ? 1.2 * k : 0)), Math.floor(Y(5.4)), t[1]);
        }
      } else {
        sculpt(im, [ball(hx, Y(4.6), 2.2 * k, 1.9 * k)], STRAW);
        eyes(4.4, 1.1, 0);
        if (down)
          im.rect(
            Math.floor(cx - 1),
            Math.floor(Y(5.8)),
            Math.floor(cx),
            Math.floor(Y(5.8)) + (p.open ? 1 : 0),
            p.open ? MAW : WOOD[1],
          );
        // A battered hat, its crown dented and its brim wide.
        im.rect(
          Math.round(hx - 3.8 * k),
          Math.floor(Y(3)),
          Math.round(hx + 3.8 * k) - 1,
          Math.floor(Y(3)),
          WOOD[1],
        );
        im.rect(
          Math.round(hx - 3.8 * k),
          Math.floor(Y(3)),
          Math.round(hx - 0.4 * k),
          Math.floor(Y(3)),
          WOOD[2],
        );
        im.rect(
          Math.round(hx - 1.8 * k),
          Math.floor(Y(1.4)),
          Math.round(hx + 1.8 * k) - 1,
          Math.floor(Y(3)) - 1,
          WOOD[1],
        );
        im.rect(
          Math.round(hx - 1.8 * k),
          Math.floor(Y(1.4)),
          Math.round(hx - 0.4 * k),
          Math.floor(Y(1.4)),
          WOOD[3],
        );
        im.rect(
          Math.round(hx - 1.8 * k),
          Math.floor(Y(3)) - 1,
          Math.round(hx + 1.8 * k) - 1,
          Math.floor(Y(3)) - 1,
          ROSE[0],
        );
      }
      arm(1);
      return im;
    },
  };
}
