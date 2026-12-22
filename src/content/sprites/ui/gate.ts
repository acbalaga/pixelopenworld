/**
 * The gate (POW-M12-07C): the stone portal with the daylight world inside it, the emblem's drawing
 * at the size the opening screens use. The loading splash shows it as a still picture in the page's
 * HTML, and the title draws the same stones and the same world in the same place, moving.
 */
import { shadedOutline } from '../palette';

export const GATE_W = 76;
export const GATE_H = 90;
/** The middle of the ring, and the outer and inner reach of its stones. */
export const GATE = { cx: 37.5, cy: 41, outX: 33, outY: 40, inX: 24.5, inY: 31.5 } as const;

/** No stone here. */
export const CLEAR = -1;
/** The opening: whatever `gateWorld` says. */
export const OPEN = -2;

const STONE = [16, 17, 18, 19] as const;
const LEAF = [8, 9, 10, 11] as const;
const STONES = 15;

const reach = (x: number, y: number, rx: number, ry: number): number =>
  Math.hypot((x - GATE.cx) / rx, (y - GATE.cy) / ry);

/** A small steady noise, 0 to 1. */
const grain = (x: number, y: number): number => {
  let n = Math.imul(x + 11, 374761393) ^ Math.imul(y + 5, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 15), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

/** The ring, its moss and the steps, as rows of palette indices with `CLEAR` and `OPEN`. */
export function gateStone(): number[][] {
  const g = Array.from({ length: GATE_H }, () => Array<number>(GATE_W).fill(CLEAR));
  const set = (x: number, y: number, c: number): void => {
    const row = g[y];
    if (row && x >= 0 && x < GATE_W) row[x] = c;
  };
  for (let y = 0; y < GATE_H; y++)
    for (let x = 0; x < GATE_W; x++) {
      const out = reach(x, y, GATE.outX, GATE.outY);
      if (out > 1) continue;
      if (reach(x, y, GATE.inX, GATE.inY) <= 1) {
        set(x, y, OPEN);
        continue;
      }
      const angle = Math.atan2((y - GATE.cy) / GATE.outY, (x - GATE.cx) / GATE.outX);
      const turn = (angle / (Math.PI * 2) + 1.02) * STONES;
      const block = Math.floor(turn) % STONES;
      const across = turn % 1;
      // Each stone sticks out a little more or less than the next one.
      const rough = 0.965 + (grain(block, 7) > 0.5 ? 0.035 : 0);
      if (out > rough) continue;
      const depth = (out - 0.76) / (rough - 0.76);
      if (across < 0.07 || out > rough - 0.035) {
        set(x, y, shadedOutline(17));
        continue;
      }
      const lit = -(x - GATE.cx) / GATE.outX - ((y - GATE.cy) / GATE.outY) * 1.05;
      let step = lit > 0.5 ? 3 : lit > -0.25 ? 2 : lit > -1 ? 1 : 0;
      // A lit edge along the top of each stone, and a dark one at its foot.
      if (depth > 0.72) step += lit > 0 ? 1 : -1;
      if (across < 0.16) step += x < GATE.cx ? 1 : -1;
      if (across > 0.9) step -= 1;
      if (grain(x, y) > 0.93) step -= 1;
      set(x, y, STONE[Math.max(0, Math.min(3, step))] as number);
    }
  // Moss on the shoulders and at the foot.
  for (const [mx, my, r] of [
    [14, 13, 6],
    [57, 9, 4.5],
    [7, 56, 5],
    [66, 62, 5],
    [46, 3, 3],
  ] as const)
    for (let y = my - 7; y <= my + 7; y++)
      for (let x = mx - 7; x <= mx + 7; x++) {
        const at = g[y]?.[x];
        if (at === undefined || at < 0 || at === shadedOutline(17)) continue;
        const d = Math.hypot(x - mx, (y - my) * 1.3) + grain(x, y) * 2.6;
        if (d < r) set(x, y, LEAF[d < r * 0.5 ? 3 : x < GATE.cx ? 2 : 1] as number);
      }
  // Three steps up to it.
  for (const [y0, half] of [
    [76, 20],
    [80, 25],
    [84, 30],
  ] as const)
    for (let y = y0; y < y0 + 5; y++)
      for (let x = Math.ceil(GATE.cx - half); x <= GATE.cx + half; x++) {
        const edge = x < GATE.cx - half + 1 || x > GATE.cx + half - 1;
        const row = y - y0;
        const c =
          edge || row === 4
            ? shadedOutline(17)
            : row === 0
              ? STONE[3]
              : row === 1
                ? STONE[x < GATE.cx + half * 0.5 ? 3 : 2]
                : STONE[grain(x >> 2, y0) > 0.6 ? 2 : 1];
        set(x, y, c);
      }
  return g;
}

/** A soft hill line, one per ridge. */
const ridge = (x: number, base: number, sway: number, phase: number): number =>
  base + Math.round(Math.sin(x * 0.12 + phase) * sway + Math.sin(x * 0.31 + phase * 2) * 0.8);

/**
 * What the gate looks onto at (x, y): morning over a green valley, with snow peaks, a road and a
 * small town. `t` is seconds: clouds drift, and a pale shimmer crosses the opening.
 */
export function gateWorld(x: number, y: number, t: number): number {
  const c = scenery(x, y, t);
  const edge = reach(x, y, GATE.inX - 1.6, GATE.inY - 1.6);
  // A lit rim, where one world meets the other.
  if (edge > 1) return reach(x, y, GATE.inX - 0.8, GATE.inY - 0.8) > 1 ? 46 : 47;
  const band = (((x + y * 0.6 - t * 9) % 74) + 74) % 74;
  if (band < 3 || (band > 6 && band < 7.5)) return LIGHTER[c] ?? c;
  return c;
}

/** One step lighter, for the shimmer. */
const LIGHTER: Readonly<Record<number, number>> = {
  5: 6,
  6: 7,
  9: 10,
  10: 11,
  13: 14,
  14: 15,
  15: 3,
  21: 22,
  28: 29,
  29: 30,
  30: 3,
};

function scenery(x: number, y: number, t: number): number {
  const near = ridge(x, 58, 1.6, 0.4);
  const mid = ridge(x, 50, 2.4, 2.1);
  const far = ridge(x, 44, 1.8, 4.2);
  // The road runs from the steps to the town.
  const bend = 37 + Math.sin((y - 40) * 0.16) * 5.5;
  const wide = 0.7 + Math.max(0, y - 46) * 0.2;
  if (y >= mid && Math.abs(x - bend) <= wide) return x > bend + wide * 0.4 ? 6 : 7;
  if (y >= near) {
    if (y === near) return 11;
    if (grain(x, y) > 0.965) return y % 2 ? 47 : 43;
    return grain(x >> 1, y) > 0.82 ? 9 : 10;
  }
  if (y >= mid) return y === mid ? 11 : grain(x, y) > 0.9 ? 9 : 10;
  // A few trees on the far ridge, and the town with its red roofs.
  for (const [hx, hy, w, h] of [
    [44, 45, 5, 4],
    [50, 46, 4, 3],
    [40, 46, 3, 3],
  ] as const) {
    if (x >= hx && x < hx + w && y >= hy && y < hy + h) return x === hx ? 7 : 2;
    const roof = hy - y;
    if (roof > 0 && roof <= 3 && x >= hx - 1 + roof && x <= hx + w - roof)
      return x < hx + w / 2 ? 22 : 21;
  }
  if (x === 47 && y >= 38 && y < 42) return 7;
  if (x === 47 && y >= 35 && y < 38) return 21;
  if (y >= far) return y === far ? 10 : 9;
  for (const tx of [18, 21, 25, 30, 57]) {
    const top = far - 4;
    if (y >= top && Math.abs(x - tx) <= (y - top) * 0.45) return x <= tx ? 9 : 8;
  }
  for (const [px, top, half] of [
    [27, 24, 0.85],
    [40, 29, 0.95],
    [17, 33, 0.9],
  ] as const) {
    const w = (y - top) * half;
    if (y >= top && Math.abs(x - px) <= w) {
      const snow = y - top < 6 + ((x * 3) % 4);
      return snow ? (x <= px ? 3 : 30) : x <= px ? 29 : 28;
    }
  }
  const sun = Math.hypot(x - 50, y - 24);
  if (sun < 4.4) return 3;
  if (sun < 6) return 47;
  if (sun < 8.4 && (x + y) % 2 === 0) return 47;
  const drift = Math.floor(t * 1.2);
  for (const [cx, cy, w] of [
    [16, 18, 8],
    [44, 15, 6],
    [70, 30, 9],
  ] as const) {
    const at = (((x - cx + drift) % 90) + 90) % 90;
    const u = at / w;
    if (u >= 0 && u <= 1) {
      const tall = Math.round(Math.sin(u * Math.PI) * 2.4 + (u > 0.35 && u < 0.7 ? 1 : 0));
      if (y <= cy && y > cy - tall) return 3;
    }
  }
  if (y < 17) return 14;
  if (y < 20) return (x + y) % 2 ? 14 : 15;
  return y > 34 && (x + y) % 2 === 0 ? 3 : 15;
}

/** The gate on its own at time `t`: palette indices, with `CLEAR` round it. */
export function gatePicture(t: number): number[][] {
  return gateStone().map((row, y) => row.map((c, x) => (c === OPEN ? gateWorld(x, y, t) : c)));
}
