/**
 * What the Undercroft's last five depths show (POW-M9-09): filings that run along a lane while its stone is awake, the
 * walls of a dark room by what is heard in it, the stones somebody carries, a floor that has had enough, and
 * the one door that is not like the rest. All of it is read from the sim's state.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { SUBPX, type Vec } from '../../sim/kernel/fixed';
import type { SimState } from '../../sim/state';
import { rulesOf, tileAt, way } from '../../sim/under/deep';
import { awake } from '../../sim/under/iron';
import { deafAt } from '../../sim/under/sound';
import { inPan } from '../../sim/under/weight';
import type { FxPen } from '../dungeonFx';
import { Layer } from '../renderer';
import type { View } from './hook';

const TILE = 16;

/** A steady number, 0 to 1. */
const noise = (n: number): number => {
  const h = Math.imul(n ^ (n >>> 13), 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

/** Bits of something running along a lane, `n` to a tile, in the way it goes. */
function drift(
  pen: FxPen,
  o: Vec,
  lane: readonly [number, number, number, number],
  d: Vec,
  now: number,
  o2: { n: number; speed: number; long: number; colors: readonly string[]; alpha: number },
): void {
  const [x, y, w, h] = lane;
  const [px, py] = [(o.x + x) * TILE, (o.y + y) * TILE];
  const along = (d.x !== 0 ? w : h) * TILE;
  const across = (d.x !== 0 ? h : w) * TILE;
  const count = Math.round(w * h * o2.n);
  for (let i = 0; i < count; i++) {
    const run =
      (noise(i * 7 + 1) * along + (now / 1000) * o2.speed * (0.7 + noise(i + 99) * 0.6)) % along;
    const a = d.x + d.y > 0 ? run : along - run;
    const b = noise(i * 13 + 5) * across;
    const color = o2.colors[i % o2.colors.length]!;
    // It comes in out of nothing and goes the same way.
    const k = o2.alpha * Math.min(1, run / 18, (along - run) / 18);
    if (d.x !== 0)
      pen.rect(Layer.Detail, Math.round(px + a), Math.round(py + b), o2.long, 1, color, k);
    else pen.rect(Layer.Detail, Math.round(px + b), Math.round(py + a), 1, o2.long, color, k);
  }
}

/** Cracks over a floor that bears only so much, and more of them while somebody is too heavy for it. */
function cracks(
  pen: FxPen,
  o: Vec,
  lane: readonly [number, number, number, number],
  bad: number,
): void {
  const [x, y, w, h] = lane;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const seed = i * 31 + j * 17;
      const cx = (o.x + x + i) * TILE + 2 + Math.floor(noise(seed) * 6);
      const cy = (o.y + y + j) * TILE + 3 + Math.floor(noise(seed + 3) * 8);
      pen.rect(Layer.Detail, cx, cy, 5, 1, '#2a2436', 0.55);
      pen.rect(Layer.Detail, cx + 4, cy + 1, 1, 3, '#2a2436', 0.55);
      pen.rect(Layer.Detail, cx + 5, cy + 3, 4, 1, '#2a2436', 0.4);
      if (bad > 0) {
        pen.rect(Layer.Detail, cx + 1, cy - 2, 1, 3, '#120e1c', bad);
        pen.rect(Layer.Detail, cx + 8, cy + 4, 1, 3, '#120e1c', bad);
      }
    }
}

/** Over the floor and under everybody on it. */
export function drawDeep(pen: FxPen, state: SimState, at: Vec, now: number): void {
  for (const { id, rule } of rulesOf(state, 'lode', 'draft', 'thin')) {
    const o = tileAt(getComp(state.entities, id, 'pos')!);
    if (rule.is === 'thin')
      cracks(pen, o, rule.lane, Math.min(1, (state.deep?.thin ?? 0) / UC.weight.thinTicks));
    else if (rule.is === 'draft')
      drift(pen, o, rule.lane, way(rule.dir), now, {
        n: 0.9,
        speed: 150,
        long: 9,
        colors: ['#f4ead2', '#cdbb98'],
        alpha: 0.5,
      });
    else if (awake(state, rule))
      drift(pen, o, rule.lane, way(rule.dir), now, {
        n: 1.6,
        speed: 70,
        long: 4,
        colors: ['#e05a6d', '#c9d6ea', '#8f9bb0', '#c9d6ea'],
        alpha: 0.85,
      });
  }
  const n = state.deep?.stones ?? 0;
  for (let i = 0; i < n; i++) {
    const x = at.x - 6 + (i % 3) * 5;
    const y = at.y - 20 - Math.floor(i / 3) * 4;
    pen.rect(Layer.Overhead, x - 1, y - 1, 6, 5, '#2a2436');
    pen.rect(Layer.Overhead, x, y, 4, 3, '#b8ab92');
    pen.rect(Layer.Overhead, x, y, 3, 1, '#efe3c8');
  }
}

/** The frame of a stone that is awake, a pan by what is in it, or a door with something changed about it. */
export function deepFrame(state: SimState, id: EntityId, frame: string): string {
  const kind = getComp(state.entities, id, 'fixture')?.kind ?? '';
  const r = FIXTURES[kind]?.under;
  if (!r) return frame;
  if (r.is === 'lode') return awake(state, r) ? 'on' : 'base';
  if (r.is === 'pan') return `n${Math.min(5, inPan(state, kind))}`;
  if (r.is === 'again') {
    const h = state.deep?.halls[r.hall];
    return h && h.odd === r.nth ? `odd_${h.what}` : 'up';
  }
  return frame;
}

/** The odd one out, glinting, for whoever asked for it in Settings. */
export function drawOver(pen: FxPen, state: SimState, now: number, hint: boolean): void {
  if (!hint) return;
  for (const { id, rule } of rulesOf(state, 'again')) {
    if (state.deep?.halls[rule.hall]?.odd !== rule.nth) continue;
    const beat = Math.sin(now / 260);
    if (beat < 0) continue;
    const p = getComp(state.entities, id, 'pos')!;
    const x = Math.round(p.x / SUBPX) + 5;
    const y = Math.round(p.y / SUBPX) - 24;
    pen.rect(Layer.Overhead, x - 1, y - 3, 2, 6, '#fbe58a', beat);
    pen.rect(Layer.Overhead, x - 3, y - 1, 6, 2, '#fbe58a', beat);
  }
}

const BAND = 4;
const DARK = '#07060c';
/** How long a ring takes to get to its edge, in ticks. */
const OPEN = 9;

interface Lit extends Vec {
  r: number;
  k: number;
}

/** Everything a sound shows now: how far it has got, and how much is left of it. */
function lights(state: SimState, at: Vec, longer: boolean): Lit[] {
  const last = UC.sound.showTicks * (longer ? 2.4 : 1);
  const out: Lit[] = [{ x: at.x, y: at.y, r: 15, k: 0.7 }];
  for (const s of (state.deep?.sounds ?? []).slice(-14)) {
    const t = state.tick - s.at;
    if (t >= last) continue;
    const k = t < OPEN ? 0.95 : 0.95 * (1 - (t - OPEN) / (last - OPEN));
    out.push({ x: s.x, y: s.y, r: s.r * Math.min(1, (t + 1) / OPEN), k });
  }
  return out;
}

/** The dark of a room where no light burns: what a sound has reached shows, and fades. */
export function drawDeaf(
  pen: FxPen,
  state: SimState,
  view: View,
  at: Vec,
  longer: boolean,
): boolean {
  if (!deafAt(state, { x: Math.floor(at.x / TILE), y: Math.floor(at.y / TILE) })) return false;
  const all = lights(state, at, longer);
  const right = view.x + view.w;
  for (let y = view.y; y < view.y + view.h; y += BAND) {
    // Where each light begins and ends along this band.
    const spans: { a: number; b: number; k: number }[] = [];
    for (const l of all) {
      const dy = y + BAND / 2 - l.y;
      const k = l.r * l.r - dy * dy;
      if (k <= 0) continue;
      const half = Math.round(Math.sqrt(k));
      spans.push({ a: Math.max(view.x, l.x - half), b: Math.min(right, l.x + half), k: l.k });
    }
    const cuts = [view.x, right, ...spans.flatMap((s) => [s.a, s.b])]
      .filter((x) => x >= view.x && x <= right)
      .sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1]!, cuts[i]!];
      if (b <= a) continue;
      const mid = (a + b) / 2;
      let k = 0;
      for (const s of spans) if (mid > s.a && mid < s.b && s.k > k) k = s.k;
      if (k < 0.98) pen.rect(Layer.Overhead, a, y, b - a, BAND, DARK, 1 - k);
    }
  }
  // The edge of each, going out.
  for (const s of (state.deep?.sounds ?? []).slice(-6)) {
    const t = state.tick - s.at;
    if (t > OPEN + 4) continue;
    const r = s.r * Math.min(1, (t + 1) / OPEN);
    const n = Math.max(12, Math.round(r / 3));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pen.rect(
        Layer.Overhead,
        Math.round(s.x + Math.cos(a) * r),
        Math.round(s.y + Math.sin(a) * r),
        2,
        1,
        s.by !== undefined && getComp(state.entities, s.by, 'ai') ? '#e05a6d' : '#b59be8',
        0.8 * (1 - t / (OPEN + 5)),
      );
    }
  }
  return true;
}
