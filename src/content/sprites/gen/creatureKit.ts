import type { Pose } from './creatures';
import { Img, domeLight, toneStep, type Tones4 } from './img';

/**
 * The sculpting kit the creatures are built with. A body is a few rounded parts, ellipses and
 * tapering tubes, whose surfaces blend where they overlap, so a shoulder flows into a neck instead
 * of one ball sitting on another. Coordinates are in pixels and may be fractions.
 */
export type Part =
  | { x: number; y: number; rx: number; ry: number }
  | { x: number; y: number; r: number; x1: number; y1: number; r1: number };

export const ball = (x: number, y: number, rx: number, ry = rx): Part => ({ x, y, rx, ry });
export const tube = (
  x: number,
  y: number,
  r: number,
  x1: number,
  y1: number,
  r1: number,
): Part => ({ x, y, r, x1, y1, r1 });

/** A steady pseudo random number, 0 to 1, for a cell of a body. */
function cell(x: number, y: number): number {
  let h = Math.imul(x + 511, 0x27d4eb2d) ^ Math.imul(y + 733, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 12)) >>> 0) / 4294967296;
}

export interface Coat {
  /** How rough the coat is: 0 for skin and shell, about 0.25 for fur. */
  grain?: number;
  /** The point the grain is fixed to, so it moves with the body and does not crawl. */
  at?: readonly [number, number];
  /** Added to the light everywhere: below 0 for the far side of a body. */
  dim?: number;
}

/** Fills the union of `parts`, lit from the top left as one soft body. */
export function sculpt(
  im: Img,
  parts: readonly Part[],
  tones: Tones4 | ((x: number, y: number) => Tones4),
  coat: Coat = {},
): void {
  const ox = Math.round(coat.at?.[0] ?? 0);
  const oy = Math.round(coat.at?.[1] ?? 0);
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      let sum = 0;
      let nx = 0;
      let ny = 0;
      for (const p of parts) {
        let dx: number;
        let dy: number;
        let r: number;
        if ('rx' in p) {
          dx = (x + 0.5 - p.x) / p.rx;
          dy = (y + 0.5 - p.y) / p.ry;
          r = Math.min(p.rx, p.ry);
        } else {
          const vx = p.x1 - p.x;
          const vy = p.y1 - p.y;
          const l = vx * vx + vy * vy;
          const t = l
            ? Math.min(1, Math.max(0, ((x + 0.5 - p.x) * vx + (y + 0.5 - p.y) * vy) / l))
            : 0;
          r = p.r + (p.r1 - p.r) * t;
          dx = (x + 0.5 - p.x - vx * t) / r;
          dy = (y + 0.5 - p.y - vy * t) / r;
        }
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const w = (Math.sqrt(1 - d) * r + 0.05) ** 3;
        sum += w;
        nx += dx * w;
        ny += dy * w;
      }
      if (sum === 0) continue;
      let l = domeLight(nx / sum, ny / sum) + (coat.dim ?? 0);
      if (coat.grain) {
        const row = y - oy;
        l += (cell(Math.floor((x - ox + (row & 1)) / 2), row) - 0.5) * 2 * coat.grain;
      }
      const t = typeof tones === 'function' ? tones(x, y) : tones;
      im.set(x, y, t[toneStep(l)]);
    }
}

/** Draws a bent line `w` pixels thick through `pts`, with its right or lower edge in `shade`. */
export function stroke(
  im: Img,
  pts: readonly (readonly [number, number])[],
  w: number,
  c: number,
  shade = c,
): void {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1] as readonly [number, number];
    const [bx, by] = pts[i] as readonly [number, number];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + ((bx - ax) * k) / n);
      const y = Math.floor(ay + ((by - ay) * k) / n);
      im.rect(x, y, x + w - 1, y + w - 1, w > 1 ? shade : c);
      if (w > 1) im.rect(x, y, x + w - 2, y + w - 2, c);
    }
  }
}

/** Draws something on the left half and its mirror image on the right. */
export function pair(im: Img, draw: (half: Img) => void): void {
  const half = new Img(im.w, im.h);
  draw(half);
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      const c = half.get(x, y);
      if (c === null) continue;
      im.set(x, y, c);
      im.set(im.w - 1 - x, y, c);
    }
}

/** Copies the filled pixels of `src` onto `im`, moved by whole pixels. */
export function stamp(im: Img, src: Img, dx = 0, dy = 0): void {
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) {
      const c = src.get(x, y);
      if (c !== null) im.set(x + dx, y + dy, c);
    }
}

/** Swaps the tones of the filled pixels inside an ellipse for another material's. */
export function patch(
  im: Img,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: Tones4,
  to: Tones4,
): void {
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      const c = im.get(x, y);
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (c === null || dx * dx + dy * dy > 1) continue;
      const i = from.indexOf(c);
      if (i >= 0) im.set(x, y, to[i] as number);
    }
}

/** An eye. Small ones are one pixel. From about 28 px bodies up they get a lid and a glint. */
export function eyeAt(im: Img, x: number, y: number, c: number, k: number, shut: boolean): void {
  const px = Math.floor(x);
  const py = Math.floor(y);
  if (k < 1.7) {
    im.set(px, py, shut ? 0 : c);
    return;
  }
  const w = k >= 2.3 ? 3 : 2;
  im.rect(px, py, px + w - 1, py, 0);
  if (shut) return;
  im.rect(px, py + 1, px + w - 1, py + 1, c === 0 ? 0 : c);
  if (c === 0) im.set(px, py, 3);
  else im.set(px + 1, py + 1, w === 3 ? 0 : c);
}

/**
 * A four beat step for a pair of legs that move together. `x` is how far the foot is ahead (+) or
 * behind (-), `lift` whether it is off the ground. Pair 1 is half a cycle behind pair 0.
 */
export function gait(p: Pose, which: 0 | 1): { x: number; lift: number } {
  if (p.step < 0) return { x: 0, lift: 0 };
  return (
    [
      { x: 1, lift: 0 },
      { x: 0, lift: 0 },
      { x: -1, lift: 0 },
      { x: 0, lift: 1 },
    ] as const
  )[(p.step + which * 2) % 4] as { x: number; lift: number };
}

/** The same step seen from the front or back: how far each foot is raised. */
export function frontLift(p: Pose, which: 0 | 1): number {
  return p.step < 0 ? 0 : p.step < 2 === (which === 1) ? 1 : 0;
}

/** How far the body leans into a strike along its facing: back while winding up, then forward. */
export const reachOf = (p: Pose): number => (p.lunge < 0 ? -0.8 : p.lunge > 1 ? 1 : p.lunge * 0.4);

/**
 * A 16 px drawing done at `k` times the size (a flower the size of a cart, a hen beside a cow). Places are in the small
 * drawing's pixels. Rounded parts come out smooth, and a dot is a square `k` px wide.
 */
export class Zoom {
  constructor(
    readonly im: Img,
    readonly k: number,
  ) {}
  rect(x0: number, y0: number, x1: number, y1: number, c: number | null): void {
    const { k } = this;
    const [x, y] = [Math.round(x0 * k), Math.round(y0 * k)];
    // Never thinner than a pixel, for what is drawn smaller than it was.
    const right = Math.max(x, Math.round((x1 + 1) * k) - 1);
    this.im.rect(x, y, right, Math.max(y, Math.round((y1 + 1) * k) - 1), c);
  }
  /** A line of dots, as thick as a dot. */
  line(x0: number, y0: number, x1: number, y1: number, c: number): void {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++)
      this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
  }
  set(x: number, y: number, c: number | null): void {
    this.rect(x, y, x, y, c);
  }
  stroke(pts: readonly (readonly [number, number])[], w: number, c: number, shade = c): void {
    const { k } = this;
    stroke(
      this.im,
      pts.map(([x, y]) => [x * k, y * k] as const),
      Math.round(w * k),
      c,
      shade,
    );
  }
  sculpt(parts: readonly Part[], tones: Tones4, coat: Coat = {}): void {
    const { k } = this;
    const big = parts.map((p) =>
      'rx' in p
        ? ball(p.x * k, p.y * k, p.rx * k, p.ry * k)
        : tube(p.x * k, p.y * k, p.r * k, p.x1 * k, p.y1 * k, p.r1 * k),
    );
    sculpt(this.im, big, tones, coat);
  }
}
