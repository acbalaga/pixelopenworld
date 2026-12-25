import { CONSUMABLES56 } from '../content/balance/consumables56';
import { CONSUMABLES78 } from '../content/balance/consumables78';
import { T75 } from '../content/balance/techniques75';

/**
 * What a cloud looks like (POW-M9-10A): small blocks of color round its middle, worked out from its
 * kind, its size and the clock alone. Fire is tongues of flame on scorched ground, smoke a thick
 * dark bank, frost a ring of flakes that opens outward, a flash a star of light. Steam keeps the
 * pale puffs it always had.
 */
export interface Dab {
  dx: number;
  dy: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
}

/** A steady number from 0 to 1 for the `i`th block and a step of time. */
const rnd = (i: number, k = 0): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** The `i`th of `n` points spread evenly over a flattened disc. */
const spread = (i: number, n: number, r: number): [number, number] => {
  const d = Math.sqrt((i + 0.5) / n) * r;
  const a = i * 2.39996;
  return [Math.cos(a) * d, Math.sin(a) * d * 0.62];
};

function steam(r: number, now: number, k: number, out: Dab[]): void {
  for (let i = 0; i < 5; i++) {
    const a = (now / 600 + i * 1.3) % (Math.PI * 2);
    const x = Math.round(Math.cos(a) * r * 0.5);
    const y = Math.round(Math.sin(a) * r * 0.35);
    out.push({ dx: x - 7, dy: y - 12, w: 14, h: 9, color: '#e8eef2', alpha: 0.55 * k });
  }
}

/** A round puff: a wide block and a tall one, crossed. */
function puff(x: number, y: number, s: number, color: string, alpha: number, out: Dab[]): void {
  out.push({
    dx: Math.round(x - s),
    dy: Math.round(y - s + 2),
    w: s * 2,
    h: s * 2 - 4,
    color,
    alpha,
  });
  out.push({
    dx: Math.round(x - s + 2),
    dy: Math.round(y - s),
    w: s * 2 - 4,
    h: s * 2,
    color,
    alpha,
  });
}

/** A disc of light, in rows two px high. */
function glow(y0: number, r: number, color: string, alpha: number, out: Dab[]): void {
  for (let y = -r; y < r; y += 2) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - (y + 1) * (y + 1))));
    if (w > 0) out.push({ dx: -w, dy: y0 + y, w: w * 2, h: 2, color, alpha });
  }
}

/** Three tones of a bank of smoke: lit from above on the far side, dark on the near one. */
const SMOKE = ['#8c8d96', '#5b5f73', '#4a423e'] as const;
/** What a wrong pour goes up in, and what comes off a tub of salt (the Mire, POW-M9-03). */
const BREW = ['#b8c46a', '#6f8f4a', '#3d5a3a'] as const;
/** A roof of snow coming down (Undersnow, POW-M9-05). */
const SNOW = ['#ffffff', '#e4f0f2', '#9fd4ea'] as const;
const SALT = ['#ffffff', '#d6d9dd', '#a4a8b0'] as const;

function smoke(
  r: number,
  now: number,
  k: number,
  out: Dab[],
  tones: readonly [string, string, string] = SMOKE,
): void {
  const n = 30;
  const puffs = Array.from({ length: n }, (_, i) => {
    const [x, y] = spread(i, n, r * 0.85);
    const drift = Math.sin(now / 900 + i) * 3;
    return { x: x + drift, y: y - 6 + Math.cos(now / 1100 + i * 2) * 2, s: 6 + (i % 3) };
  }).sort((a, b) => a.y - b.y);
  puffs.forEach((p, i) => {
    const color = i < n / 3 ? tones[0] : i < (2 * n) / 3 ? tones[1] : tones[2];
    puff(p.x, p.y, p.s, color, 0.62 * k, out);
  });
}

function fire(r: number, now: number, k: number, out: Dab[]): void {
  // Scorched ground: three bands of an ellipse.
  for (const [w, h] of [
    [0.95, 0.3],
    [0.8, 0.46],
    [0.55, 0.58],
  ] as const)
    out.push({
      dx: Math.round(-r * w),
      dy: Math.round(-r * h),
      w: Math.round(r * w * 2),
      h: Math.round(r * h * 2),
      color: '#1a1614',
      alpha: 0.22 * k,
    });
  const n = 24;
  const step = Math.floor(now / 110);
  const flames = Array.from({ length: n }, (_, i) => {
    const [x, y] = spread(i, n, r * 0.88);
    return { x, y, h: 4 + Math.floor(rnd(i, step) * 6) };
  }).sort((a, b) => a.y - b.y);
  for (const f of flames) {
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    out.push({ dx: x - 2, dy: y - f.h + 1, w: 5, h: f.h, color: '#c2402a', alpha: 0.95 * k });
    out.push({ dx: x - 1, dy: y - f.h - 1, w: 3, h: f.h, color: '#ef8a2e', alpha: k });
    out.push({ dx: x, dy: y - f.h + 1, w: 1, h: f.h - 2, color: '#ffd96a', alpha: k });
  }
}

function frost(r: number, p: number, out: Dab[]): void {
  const open = 0.35 + 0.65 * Math.min(1, p * 2);
  const k = p < 0.6 ? 1 : (1 - p) / 0.4;
  for (let i = 0; i < 26; i++) {
    const [x, y] = spread(i, 26, r * open);
    const dx = Math.round(x);
    const dy = Math.round(y - 4);
    const color = i % 3 === 0 ? '#e4f0f2' : i % 3 === 1 ? '#9fd4ea' : '#4f95d0';
    // A flake: a small cross, every fourth one larger.
    const s = i % 4 === 0 ? 3 : 2;
    out.push({ dx: dx - s, dy, w: s * 2 + 1, h: 1, color, alpha: k });
    out.push({ dx, dy: dy - s, w: 1, h: s * 2 + 1, color, alpha: k });
  }
}

function flash(r: number, p: number, out: Dab[]): void {
  const k = 1 - p;
  const core = Math.round(r * (0.35 + 0.25 * p));
  glow(-6, core, '#fbe58a', 0.55 * k, out);
  glow(-6, Math.max(3, Math.round(core * 0.6)), '#ffffff', 0.9 * k, out);
  const reach = r * (0.6 + 0.4 * p);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    for (let d = core; d < reach * (i % 2 === 0 ? 1 : 0.75); d += 3)
      out.push({
        dx: Math.round(Math.cos(a) * d) - 1,
        dy: Math.round(Math.sin(a) * d * 0.8) - 7,
        w: 2,
        h: 2,
        color: i % 2 === 0 ? '#ffffff' : '#fbe58a',
        alpha: 0.95 * k,
      });
  }
}

/** A band of sand thrown up: warm puffs that open outward and thin. */
const SAND = ['#f2dfae', '#d9b56c', '#a87f43'] as const;
/** A hush: slow rings of pale violet going out. */
function quiet(r: number, p: number, out: Dab[]): void {
  for (const lag of [0, 0.25, 0.5]) {
    const k = p - lag;
    if (k <= 0) continue;
    const d = r * Math.min(1, k * 1.6);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      out.push({
        dx: Math.round(Math.cos(a) * d) - 1,
        dy: Math.round(Math.sin(a) * d * 0.62) - 5,
        w: 2,
        h: 2,
        color: i % 2 === 0 ? '#cfc2ea' : '#8f83b8',
        alpha: 0.85 * (1 - p),
      });
    }
  }
}

/** Broken glass on the ground, a few pieces of it catching the light. */
function glass(r: number, now: number, k: number, out: Dab[]): void {
  const step = Math.floor(now / 160);
  for (let i = 0; i < 30; i++) {
    const [x, y] = spread(i, 30, r * 0.92);
    const dx = Math.round(x);
    const dy = Math.round(y);
    const tall = 2 + (i % 3);
    out.push({ dx, dy: dy - tall + 1, w: 1, h: tall, color: '#4f8fa0', alpha: 0.9 * k });
    out.push({
      dx: dx + 1,
      dy: dy - tall + 2,
      w: 1,
      h: tall - 1,
      color: '#bfe6ea',
      alpha: 0.9 * k,
    });
    if (rnd(i, step) > 0.9)
      out.push({ dx: dx - 1, dy: dy - tall, w: 3, h: 1, color: '#ffffff', alpha: k });
  }
}

/** Lightning coming down on one spot: a broken line from above and a burst where it lands. */
function storm(p: number, now: number, out: Dab[]): void {
  const k = 1 - p;
  let x = 0;
  for (let y = -46, i = 0; y < -4; y += 4, i++) {
    const next = Math.round((rnd(i, Math.floor(now / 60)) - 0.5) * 8 * (-y / 46));
    out.push({
      dx: Math.min(x, next),
      dy: y,
      w: Math.abs(next - x) + 2,
      h: 4,
      color: '#e8f3ff',
      alpha: k,
    });
    x = next;
  }
  glow(-5, 8, '#8fb8ff', 0.5 * k, out);
  glow(-5, 4, '#ffffff', 0.9 * k, out);
}

/** The circle a star is coming down on, closing in, and the star over it. */
function star(r: number, left: number, now: number, out: Dab[]): void {
  const total = T75.star.fallTicks;
  const p = 1 - Math.min(1, left / total);
  const n = 36;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push({
      dx: Math.round(Math.cos(a) * r) - 1,
      dy: Math.round(Math.sin(a) * r * 0.62) - 1,
      w: 2,
      h: 2,
      color: (i + Math.floor(now / 90)) % 4 === 0 ? '#ffd96a' : '#ef8a2e',
      alpha: 0.9,
    });
  }
  const fall = Math.round((1 - p) * 150);
  for (let i = 5; i >= 0; i--)
    glow(
      -8 - fall - i * 7,
      5 - Math.floor(i / 2),
      i === 0 ? '#ffffff' : '#ef8a2e',
      0.9 - i * 0.13,
      out,
    );
}

/** Arrows falling in a circle, and those that stand in the ground. */
function arrowfall(r: number, left: number, now: number, out: Dab[]): void {
  const k = Math.min(1, left / 10);
  for (let i = 0; i < 22; i++) {
    const [x, y] = spread(i, 22, r * 0.9);
    const t = ((now / 420 + rnd(i)) % 1) * 1.4;
    const dx = Math.round(x);
    if (t < 1) {
      const h = Math.round((1 - t) * 60);
      out.push({ dx, dy: Math.round(y) - h - 9, w: 1, h: 9, color: '#e9dcc0', alpha: 0.95 * k });
      out.push({ dx: dx - 1, dy: Math.round(y) - h - 10, w: 3, h: 2, color: '#c2402a', alpha: k });
    } else {
      out.push({ dx, dy: Math.round(y) - 6, w: 1, h: 6, color: '#8a6a44', alpha: k });
      out.push({ dx: dx - 1, dy: Math.round(y) - 7, w: 3, h: 2, color: '#c2402a', alpha: k });
    }
  }
}

/** A Gatehouse: two posts and a barred gate of light between them. */
function gatehouse(r: number, now: number, k: number, out: Dab[]): void {
  const w = Math.round(r * 0.8);
  const beat = 0.75 + 0.25 * Math.sin(now / 160);
  for (const s of [-1, 1]) {
    out.push({ dx: s * w - 3, dy: -30, w: 6, h: 34, color: '#8fb8ff', alpha: 0.75 * k });
    out.push({ dx: s * w - 4, dy: -34, w: 8, h: 4, color: '#e8f3ff', alpha: 0.9 * k });
  }
  for (let x = -w + 6; x < w - 4; x += 6)
    out.push({ dx: x, dy: -28, w: 2, h: 32, color: '#cfe3ff', alpha: 0.55 * k * beat });
  for (const y of [-28, -16, -4])
    out.push({ dx: -w + 3, dy: y, w: w * 2 - 6, h: 2, color: '#e8f3ff', alpha: 0.6 * k });
}

/** The double a dodge leaves: a pale shape of a person that thins. */
function double(k: number, out: Dab[]): void {
  const c = '#bcd6ff';
  out.push({ dx: -3, dy: -12, w: 6, h: 6, color: c, alpha: 0.7 * k });
  out.push({ dx: -5, dy: -6, w: 10, h: 8, color: c, alpha: 0.6 * k });
  out.push({ dx: -4, dy: 2, w: 3, h: 5, color: c, alpha: 0.55 * k });
  out.push({ dx: 1, dy: 2, w: 3, h: 5, color: c, alpha: 0.55 * k });
}

/** The blocks to draw for a cloud, back to front. `left` is the ticks it has still to run. */
export function cloudDabs(kind: string, radius: number, left: number, now: number): Dab[] {
  const out: Dab[] = [];
  const fade = Math.max(0, Math.min(1, left / 20));
  const B = CONSUMABLES56.bomb;
  const B78 = CONSUMABLES78.bomb;
  if (kind === 'smoke') smoke(radius, now, fade, out);
  else if (kind === 'brew') smoke(radius, now, fade, out, BREW);
  else if (kind === 'salt') smoke(radius, now, fade, out, SALT);
  else if (kind === 'snow') smoke(radius, now, fade, out, SNOW);
  else if (kind === 'fire') fire(radius, now, fade, out);
  else if (kind === 'frost') frost(radius, 1 - Math.min(1, left / B.frost.showTicks), out);
  else if (kind === 'flash') flash(radius, 1 - Math.min(1, left / B.flash.showTicks), out);
  else if (kind === 'sand') smoke(radius, now, fade, out, SAND);
  else if (kind === 'glass') glass(radius, now, fade, out);
  else if (kind === 'storm') storm(1 - Math.min(1, left / B78.storm.showTicks), now, out);
  else if (kind === 'quiet') quiet(radius, 1 - Math.min(1, left / B78.quiet.showTicks), out);
  else if (kind === 'star') star(radius, left, now, out);
  else if (kind === 'arrowfall') arrowfall(radius, left, now, out);
  else if (kind === 'gatehouse') gatehouse(radius, now, fade, out);
  else if (kind === 'double') double(Math.min(1, left / 45), out);
  else steam(radius, now, fade, out);
  return out;
}

const RING = 14;
/**
 * The Bog Court's mark over whoever carries it (POW-M9-03): a ring of sparks that go out one by one
 * as its time runs, and turn red for the last of it. `left` is 1 to 0.
 */
export function markDabs(left: number, now: number): Dab[] {
  const on = Math.ceil(Math.max(0, Math.min(1, left)) * RING);
  const last = left < 0.3;
  const beat = last && Math.floor(now / 120) % 2 === 0;
  return Array.from({ length: on }, (_, i): Dab => {
    const a = (i / RING) * Math.PI * 2 - Math.PI / 2;
    return {
      dx: Math.round(Math.cos(a) * 8) - 1,
      dy: Math.round(Math.sin(a) * 5) - 1,
      w: 2,
      h: 2,
      color: last ? (beat ? '#ffffff' : '#d8463c') : i % 2 === 0 ? '#c58af0' : '#8a4fc0',
      alpha: 0.95,
    };
  });
}

/** The small flame someone carries, on its own middle: two tongues that lean and a bright heart. */
export function flameDabs(now: number): Dab[] {
  const lean = Math.round(Math.sin(now / 170));
  const tall = 7 + Math.round(Math.sin(now / 90) * 1.4);
  return [
    { dx: -2, dy: 1, w: 5, h: 2, color: '#6b4a2c', alpha: 1 },
    { dx: -2, dy: -4, w: 5, h: 5, color: '#c2402a', alpha: 0.95 },
    { dx: -1 + lean, dy: -tall, w: 3, h: tall, color: '#ef8a2e', alpha: 1 },
    { dx: 0, dy: -4, w: 1, h: 4, color: '#ffd96a', alpha: 1 },
  ];
}
