import { CRAFTING } from '../content/balance/crafting';
import type { StepKind } from '../content/items/stations';
import {
  RUNE_POINTS,
  bakeOf,
  beatsOf,
  heatsOf,
  runeOf,
  stepHash,
  stitchOf,
  type StepPoint,
} from '../content/items/stepPlans';

/**
 * The manual step of a craft (POW-M9-12), one for every station. A session keeps only what the hand
 * did (ticks of taps, or needle samples), and everything else is worked out here from that: where
 * the hammer is, how hot the pot is, what each stroke was worth and when the step is over. The
 * meter draws the same view the grade comes from, so what is shown is what counts. Pure.
 */
const C = CRAFTING.step;

/** What the hand has done so far. A `CraftSession` is one. */
export interface StepInput {
  recipe: string;
  /** The tick the craft began. It places what is new each time (the glow, the parts). */
  start: number;
  /**
   * Ticks since `start`. Taps for strike, bellows, quench, fit and rhythm. For saw and simmer the pointer
   * going down and up in turn, so even entries are presses.
   */
  taps: readonly number[];
  samples?: readonly number[];
  holdFrom?: number;
  holdTo?: number;
}

/** How a stroke went: 0 a miss, 1 good, 2 perfect. */
export type Mark = 0 | 1 | 2;

interface Common {
  over: boolean;
  /** 0 to `CRAFTING.step.grade`: what the step is worth if it ends now. */
  grade: number;
  /** Strokes judged so far, in order. Empty for a step that is judged as a whole. */
  marks: readonly Mark[];
}
export type StepView = Common &
  (
    | { kind: 'strike'; k: number; spot: number; pos: number; resting: boolean; heat: number }
    | { kind: 'quench'; k: number; heat: number; want: number; resting: boolean }
    | {
        kind: 'saw';
        k: number;
        from: number;
        to: number;
        pos: number;
        back: boolean;
        cutting: boolean;
        /** What this stroke has sawn so far, as shares of it. */
        kerf: readonly (readonly [number, number])[];
        resting: boolean;
      }
    | {
        kind: 'fit';
        k: number;
        want: number;
        part: number;
        next: number;
        /** How far the part in place is through its stay, 0 to 1. */
        through: number;
        resting: boolean;
      }
    | {
        kind: 'rhythm';
        t: number;
        beats: readonly number[];
        judged: readonly (Mark | null)[];
        strays: number;
      }
    | { kind: 'hold'; heat: number; center: number; holding: boolean }
    | {
        kind: 'bellows' | 'simmer';
        heat: number;
        center: number;
        band: number;
        /** Share of the judged ticks spent in the band, 0 to 1. */
        share: number;
        inBand: boolean;
        left: number;
      }
    | {
        kind: 'trace';
        path: readonly StepPoint[];
        needle: StepPoint;
        /** How far along the line has been sewn, 0 to 1. */
        sewn: number;
        left: number;
      }
    | {
        kind: 'rune';
        route: readonly number[];
        /** How many of the route's points are joined. */
        got: number;
        slips: number;
        /** The right point after a slip, until it is joined, or null. */
        hint: number | null;
        needle: StepPoint;
        left: number;
      }
  );

/** The steps a tap plays, those the pointer's press and release play, and those the needle plays. */
export const TAP_STEPS: ReadonlySet<StepKind> = new Set([
  'strike',
  'bellows',
  'quench',
  'fit',
  'rhythm',
]);
export const PRESS_STEPS: ReadonlySet<StepKind> = new Set(['saw', 'simmer', 'hold']);
export const NEEDLE_STEPS: ReadonlySet<StepKind> = new Set(['trace', 'rune']);

/** The grade of a list of marks out of `n` strokes: their share of all perfect. */
function gradeMarks(marks: readonly Mark[], n: number): number {
  const P = C.points;
  const sum = marks.reduce<number>(
    (s, m) => s + (m === 2 ? P.perfect : m === 1 ? P.good : P.miss),
    0,
  );
  return Math.floor((C.grade * sum) / (n * P.perfect));
}

/** The hand has not touched the step yet: it waits for the press that starts it (POW-M12-15). */
export const stepWaits = (s: Pick<StepInput, 'taps' | 'samples' | 'holdFrom'>): boolean =>
  s.taps.length === 0 && s.samples === undefined && s.holdFrom === undefined;

/** The hand is down on a step that is held: the saw, the flame or the oven. */
export const handDown = (s: Pick<StepInput, 'taps' | 'holdFrom' | 'holdTo'>): boolean =>
  s.taps.length % 2 === 1 || (s.holdFrom !== undefined && s.holdTo === undefined);

/** The step ends when nobody has touched it for this long after the press that started it. */
const untouched = (s: StepInput, t: number): boolean => t > C.idle && !s.taps.some((x) => x > 0);

/** Where the hammer is, 0 to 1000, `t` ticks into a blow: there and back, `swing` ticks each way. */
function pendulum(t: number, swing: number): number {
  const p = (t / swing) % 2;
  return Math.round((p <= 1 ? p : 2 - p) * 1000);
}

/** Where the glow of blow `k` sits. Never at the edges, and never near the last one. */
export function glowOf(s: Pick<StepInput, 'recipe' | 'start'>, k: number): number {
  const at = (n: number): number => 220 + (stepHash(s.recipe, s.start + n * 97) % 561);
  let spot = at(0);
  for (let i = 1; i <= k; i++) {
    const next = at(i);
    spot = Math.abs(next - spot) >= 180 ? next : spot >= 500 ? spot - 260 : spot + 260;
  }
  return spot;
}

function strike(s: StepInput, t: number): StepView {
  const R = C.strike;
  const n = R.swing.length;
  const marks: Mark[] = [];
  let from: number = R.lead;
  let i = 0;
  let pos = 0;
  for (let k = 0; k < n; k++) {
    const swing = R.swing[k] as number;
    const cold = from + swing * R.passes;
    // Taps before the hammer is up (the rest after a blow) are not blows.
    while (i < s.taps.length && (s.taps[i] as number) < from) i++;
    const tap = s.taps[i];
    if (tap !== undefined && tap <= cold && tap <= t) {
      pos = pendulum(tap - from, swing);
      const d = Math.abs(pos - glowOf(s, k));
      marks.push(d <= R.perfect ? 2 : d <= R.good ? 1 : 0);
      i++;
      from = tap + R.rest;
    } else if (t > cold) {
      marks.push(0);
      pos = 0;
      from = cold + 1;
    } else {
      const resting = t < from;
      // While it rests the hammer lies where it fell.
      if (!resting) pos = pendulum(t - from, swing);
      const heat = resting ? 1 : 1 - (t - from) / (cold - from);
      return {
        kind: 'strike',
        k,
        spot: glowOf(s, k),
        pos,
        resting,
        heat,
        marks,
        grade: gradeMarks(marks, n),
        over: untouched(s, t),
      };
    }
  }
  const k = n - 1;
  return {
    kind: 'strike',
    k,
    spot: glowOf(s, k),
    pos,
    resting: true,
    heat: 0,
    marks,
    grade: gradeMarks(marks, n),
    over: true,
  };
}

/** The marked wood of cut `k`, as ticks into the stroke. */
export function cutOf(
  s: Pick<StepInput, 'recipe' | 'start'>,
  k: number,
): { from: number; to: number } {
  const stroke = C.saw.stroke[k] as number;
  const h = stepHash(s.recipe, s.start + k * 131);
  const long = 11 + (h % 6);
  const from = 5 + ((h >>> 8) % Math.max(1, stroke - long - 7));
  return { from, to: from + long };
}

/** Whether the pointer is down at tick `t`, from the presses and releases in turn. */
function downAt(taps: readonly number[], t: number): boolean {
  let down = false;
  for (const at of taps) {
    if (at > t) break;
    down = !down;
  }
  return down;
}

function saw(s: StepInput, t: number): StepView {
  const R = C.saw;
  const n = R.stroke.length;
  const marks: Mark[] = [];
  let from: number = R.lead;
  for (let k = 0; k < n; k++) {
    const stroke = R.stroke[k] as number;
    const cut = cutOf(s, k);
    const end = from + stroke;
    if (t >= end) {
      let both = 0;
      let any = 0;
      for (let i = 0; i < stroke; i++) {
        const wood = i >= cut.from && i < cut.to;
        const held = downAt(s.taps, from + i);
        if (wood && held) both++;
        if (wood || held) any++;
      }
      const fit = any === 0 ? 0 : (both * 100) / any;
      marks.push(fit >= R.perfect ? 2 : fit >= R.good ? 1 : 0);
      from = end + R.rest;
      if (k < n - 1) continue;
    }
    const at = Math.max(0, Math.min(stroke, t - from));
    const kerf: [number, number][] = [];
    for (let i = 0; i < (marks.length > k ? stroke : at); i++) {
      if (!downAt(s.taps, (marks.length > k ? end - stroke : from) + i)) continue;
      const last = kerf[kerf.length - 1];
      if (last && last[1] === i / stroke) last[1] = (i + 1) / stroke;
      else kerf.push([i / stroke, (i + 1) / stroke]);
    }
    return {
      kind: 'saw',
      k,
      from: cut.from / stroke,
      to: cut.to / stroke,
      pos: marks.length > k ? 1 : at / stroke,
      back: k % 2 === 1,
      cutting: downAt(s.taps, t),
      kerf,
      resting: t < from,
      marks,
      grade: gradeMarks(marks, n),
      over: marks.length >= n || untouched(s, t),
    };
  }
  throw new Error('a saw step has at least one cut');
}

/** The order the parts come by in round `k`, and the one the socket wants. It is never the first. */
export function partsOf(
  s: Pick<StepInput, 'recipe' | 'start'>,
  k: number,
): { order: readonly number[]; want: number } {
  const n = C.fit.shapes;
  const h = stepHash(s.recipe, s.start + k * 61);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = (h >>> (i * 3)) % (i + 1);
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  return { order, want: order[1 + ((h >>> 20) % (n - 1))] as number };
}

function fit(s: StepInput, t: number): StepView {
  const R = C.fit;
  const marks: Mark[] = [];
  let from: number = R.lead;
  let i = 0;
  const view = (k: number, at: number, resting: boolean, over: boolean): StepView => {
    const { order, want } = partsOf(s, k);
    const slot = Math.max(0, Math.floor(at / R.dwell));
    return {
      kind: 'fit',
      k,
      want,
      part: order[slot % R.shapes] as number,
      next: order[(slot + 1) % R.shapes] as number,
      through: (Math.max(0, at) % R.dwell) / R.dwell,
      resting,
      marks,
      grade: gradeMarks(marks, R.rounds),
      over,
    };
  };
  let last = 0;
  for (let k = 0; k < R.rounds; k++) {
    const { order, want } = partsOf(s, k);
    const end = from + R.dwell * R.shapes * R.passes;
    while (i < s.taps.length && (s.taps[i] as number) < from) i++;
    const tap = s.taps[i];
    if (tap !== undefined && tap < end && tap <= t) {
      last = tap - from;
      const slot = Math.floor(last / R.dwell);
      marks.push(order[slot % R.shapes] !== want ? 0 : slot < R.shapes ? 2 : 1);
      i++;
      from = tap + R.rest;
      if (t < from && k < R.rounds - 1) return view(k, last, true, false);
    } else if (t >= end) {
      marks.push(0);
      last = end - from - 1;
      from = end;
    } else return view(k, t - from, t < from, untouched(s, t));
  }
  return view(R.rounds - 1, last, true, true);
}

function rhythm(s: StepInput, t: number): StepView {
  const R = C.rhythm;
  const beats = beatsOf(s.recipe);
  const judged: (Mark | null)[] = beats.map(() => null);
  let strays = 0;
  for (const tap of s.taps) {
    if (tap > t) break;
    // The press that started it is on no beat.
    if (tap === 0) continue;
    let best = -1;
    let bestD = Infinity;
    beats.forEach((b, i) => {
      const d = Math.abs(tap - b);
      if (judged[i] === null && d < bestD) {
        best = i;
        bestD = d;
      }
    });
    if (best >= 0 && bestD <= R.good) judged[best] = bestD <= R.perfect ? 2 : 1;
    else strays++;
  }
  // A beat gone by with no tap is a miss.
  beats.forEach((b, i) => {
    if (judged[i] === null && t > b + R.good) judged[i] = 0;
  });
  const marks = judged.filter((m): m is Mark => m !== null);
  return {
    kind: 'rhythm',
    t,
    beats,
    judged,
    strays,
    marks,
    grade: Math.max(0, gradeMarks(marks, beats.length) - strays * R.stray),
    over: judged.every((m) => m !== null) || t > (beats[beats.length - 1] ?? 0) + R.end,
  };
}

/** The oven's heat (0 to 1000) after the pointer has been held for `ticks`. */
export function heatAfter(ticks: number): number {
  return Math.min(1000, Math.max(0, ticks) * C.hold.perTick);
}

/** Grades a bake to 0..`grade` by how far the heat at release is from the center. No release is 0. */
export function gradeHold(heldTicks: number | null, center: number): number {
  const R = C.hold;
  if (heldTicks === null) return 0;
  const d = Math.abs(heatAfter(heldTicks) - center);
  if (d <= R.perfect) return C.grade;
  if (d >= R.good) return 0;
  const floor = (C.grade * R.goodPoints) / 100;
  const k = (d - R.perfect) / (R.good - R.perfect);
  return Math.floor(C.grade - (C.grade - floor) * k);
}

function hold(s: StepInput, t: number): StepView {
  const R = C.hold;
  const center = bakeOf(s.recipe);
  // Held at the top too long, it is let go for you.
  const top = Math.ceil(1000 / R.perTick) + R.overGrace;
  const to = s.holdTo ?? (s.holdFrom !== undefined && t - s.holdFrom > top ? t : undefined);
  const held = s.holdFrom === undefined ? null : (to ?? t) - s.holdFrom;
  return {
    kind: 'hold',
    heat: heatAfter(held ?? 0),
    center,
    holding: s.holdFrom !== undefined && to === undefined,
    marks: [],
    grade: to === undefined ? 0 : gradeHold(held, center),
    over: to !== undefined || (s.holdFrom === undefined && t > R.window),
  };
}

/** The share of judged ticks in the band as a grade: `full` percent of them is full marks. */
const gradeShare = (inside: number, judged: number, full: number): number =>
  judged <= 0 ? 0 : Math.min(C.grade, Math.floor((C.grade * inside * 100) / (judged * full)));

function bellows(s: StepInput, t: number): StepView {
  const R = C.bellows;
  let heat: number = R.start;
  let inside = 0;
  // The press that started it pumps nothing.
  let i = s.taps[0] === 0 ? 1 : 0;
  const end = Math.min(t, R.window);
  for (let k = 1; k <= end; k++) {
    heat = Math.max(0, heat - R.fall);
    while (i < s.taps.length && (s.taps[i] as number) <= k) {
      heat = Math.min(1000, heat + R.pump);
      i++;
    }
    if (k > R.from && Math.abs(heat - R.center) <= R.band) inside++;
  }
  return bandView('bellows', heat, R.center, R, inside, t);
}

/** The color heat `k` of a piece of skysteel is quenched at, never near the last one's. */
export function temperOf(s: Pick<StepInput, 'recipe' | 'start'>, k: number): number {
  const R = C.quench;
  const span = R.high - R.low;
  const at = (n: number): number => R.low + (stepHash(s.recipe, s.start + n * 211) % (span + 1));
  let want = at(0);
  for (let i = 1; i <= k; i++) {
    const next = at(i);
    want =
      Math.abs(next - want) >= 130 ? next : want >= (R.low + R.high) / 2 ? want - 200 : want + 200;
  }
  return want;
}

/** How hot the steel is `t` ticks out of the fire: white for a while, and then very quickly not. */
const cooled = (t: number, fall: number): number =>
  Math.round(1000 * (1 - Math.min(1, t / fall) ** 2));

function quench(s: StepInput, t: number): StepView {
  const R = C.quench;
  const n = R.fall.length;
  const marks: Mark[] = [];
  let from: number = R.lead;
  let i = 0;
  let heat = 1000;
  for (let k = 0; k < n; k++) {
    const fall = R.fall[k] as number;
    const black = from + fall;
    // Taps while the next piece is still in the fire quench nothing.
    while (i < s.taps.length && (s.taps[i] as number) < from) i++;
    const tap = s.taps[i];
    if (tap !== undefined && tap <= black && tap <= t) {
      heat = cooled(tap - from, fall);
      const d = Math.abs(heat - temperOf(s, k));
      marks.push(d <= R.perfect ? 2 : d <= R.good ? 1 : 0);
      i++;
      from = tap + R.rest;
    } else if (t > black) {
      marks.push(0);
      heat = 0;
      from = black + R.rest;
    } else {
      const resting = t < from;
      return {
        kind: 'quench',
        k,
        heat: resting ? (k === 0 ? 1000 : heat) : cooled(t - from, fall),
        want: temperOf(s, k),
        resting,
        marks,
        grade: gradeMarks(marks, n),
        over: untouched(s, t),
      };
    }
  }
  return {
    kind: 'quench',
    k: n - 1,
    heat,
    want: temperOf(s, n - 1),
    resting: true,
    marks,
    grade: gradeMarks(marks, n),
    over: true,
  };
}

/** Where a potion wants its heat at tick `t`. */
export function heatWanted(recipe: string, t: number): number {
  const R = C.simmer;
  const h = heatsOf(recipe);
  let at = h[0] as number;
  R.moves.forEach((m, i) => {
    const to = h[i + 1] as number;
    const from = h[i] as number;
    if (t >= m) at = Math.round(from + (to - from) * Math.min(1, (t - m) / R.slide));
  });
  return at;
}

function simmer(s: StepInput, t: number): StepView {
  const R = C.simmer;
  let heat: number = R.start;
  let inside = 0;
  const end = Math.min(t, R.window);
  for (let k = 1; k <= end; k++) {
    heat = Math.min(1000, Math.max(0, heat + (downAt(s.taps, k) ? R.up : -R.down)));
    if (k > R.from && Math.abs(heat - heatWanted(s.recipe, k)) <= R.band) inside++;
  }
  return bandView('simmer', heat, heatWanted(s.recipe, end), R, inside, t);
}

function bandView(
  kind: 'bellows' | 'simmer',
  heat: number,
  center: number,
  R: { window: number; from: number; band: number; full: number },
  inside: number,
  t: number,
): StepView {
  const judged = Math.max(0, Math.min(t, R.window) - R.from);
  return {
    kind,
    heat,
    center,
    band: R.band,
    share: judged > 0 ? inside / judged : 0,
    inBand: Math.abs(heat - center) <= R.band,
    left: Math.max(0, 1 - t / R.window),
    marks: [],
    // Of the whole window, so a step cut short is worth what was kept.
    grade: gradeShare(inside, R.window - R.from, R.full),
    over: t >= R.window,
  };
}

/** Distance from a point to the nearest spot of a line, and how far along it (0 to 1) that is. */
function nearOnPath(path: readonly StepPoint[], x: number, y: number): { d: number; at: number } {
  let total = 0;
  const lens: number[] = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1] as StepPoint;
    const b = path[i] as StepPoint;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lens.push(l);
    total += l;
  }
  let best = { d: Infinity, at: 0 };
  let run = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1] as StepPoint;
    const b = path[i] as StepPoint;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
    const d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
    if (d < best.d) best = { d, at: (run + t * (lens[i - 1] as number)) / (total || 1) };
    run += lens[i - 1] as number;
  }
  return best;
}

/** How a line was followed: the share of samples inside its width, and the stretch they covered. */
function followed(
  path: readonly StepPoint[],
  samples: readonly number[],
): { share: number; lo: number; hi: number; n: number } {
  const n = Math.floor(samples.length / 2);
  let inside = 0;
  let lo = 1;
  let hi = 0;
  for (let i = 0; i < n; i++) {
    const r = nearOnPath(path, samples[i * 2] as number, samples[i * 2 + 1] as number);
    if (r.d > C.trace.width) continue;
    inside++;
    lo = Math.min(lo, r.at);
    hi = Math.max(hi, r.at);
  }
  return { share: n > 0 ? inside / n : 0, lo, hi, n };
}

/**
 * Grades a trace from the needle's samples (flat x, y pairs, one per tick it moved) to 0..`grade`:
 * the share inside the width, scaled by how much of the line they reached and by having taken the
 * time to follow it at all.
 */
export function gradeTrace(path: readonly StepPoint[], samples: readonly number[]): number {
  if (path.length < 2) return 0;
  const f = followed(path, samples);
  if (f.n === 0 || f.hi <= f.lo) return 0;
  const coverage = Math.min(1, (f.hi - f.lo) / (C.trace.minCoverage / 100));
  return Math.floor(C.grade * f.share * coverage * Math.min(1, f.n / C.trace.minSamples));
}

const lastSample = (s: StepInput, start: StepPoint): StepPoint => {
  const x = s.samples ?? [];
  return x.length >= 2 ? [x[x.length - 2] as number, x[x.length - 1] as number] : start;
};

function trace(s: StepInput, t: number): StepView {
  const R = C.trace;
  const path = stitchOf(s.recipe);
  const samples = s.samples ?? [];
  const f = followed(path, samples);
  const end = path[path.length - 1] as StepPoint;
  const needle = lastSample(s, path[0] as StepPoint);
  const there =
    f.lo <= 0.1 &&
    f.hi * 1000 >= R.atEnd &&
    Math.hypot(needle[0] - end[0], needle[1] - end[1]) <= R.width;
  return {
    kind: 'trace',
    path,
    needle,
    sewn: f.hi >= f.lo ? f.hi : 0,
    left: Math.max(0, 1 - t / R.window),
    marks: [],
    grade: gradeTrace(path, samples),
    over: there || t > R.window,
  };
}

/** The points of the rune stone a move from `a` to `b` passes over, nearest to `a` first. */
function crossed(a: StepPoint, b: StepPoint): number[] {
  const hit: { i: number; at: number }[] = [];
  RUNE_POINTS.forEach((p, i) => {
    const near = nearOnPath([a, b], p[0], p[1]);
    if (near.d <= C.rune.reach) hit.push({ i, at: near.at });
  });
  return hit.sort((x, y) => x.at - y.at).map((h) => h.i);
}

function rune(s: StepInput, t: number): StepView {
  const R = C.rune;
  const route = runeOf(s.recipe);
  const x = s.samples ?? [];
  let got = 0;
  let slips = 0;
  let hint: number | null = null;
  let on = -1;
  // The needle comes down where the first sample is, and joins from there.
  let prev: StepPoint | null = null;
  for (let i = 0; i + 1 < x.length && got < route.length; i += 2) {
    const at: StepPoint = [x[i] as number, x[i + 1] as number];
    for (const p of crossed(prev ?? at, at)) {
      if (p === on || got >= route.length) continue;
      on = p;
      if (p === route[got]) {
        got++;
        hint = null;
      } else if (got > 0) {
        // Out of turn. Before the rune is begun it is only a thumb on its way.
        slips++;
        hint = route[got] as number;
      }
    }
    prev = at;
  }
  return {
    kind: 'rune',
    route,
    got,
    slips,
    hint,
    needle: lastSample(s, RUNE_POINTS[route[0] as number] as StepPoint),
    left: Math.max(0, 1 - t / R.window),
    marks: [],
    grade: Math.max(0, Math.floor((C.grade * got) / route.length) - slips * R.slip),
    over: got >= route.length || t > R.window,
  };
}

/** The step as it stands `t` ticks after the craft began. */
export function stepView(kind: StepKind, s: StepInput, t: number): StepView {
  switch (kind) {
    case 'strike':
      return strike(s, t);
    case 'bellows':
      return bellows(s, t);
    case 'quench':
      return quench(s, t);
    case 'saw':
      return saw(s, t);
    case 'fit':
      return fit(s, t);
    case 'rhythm':
      return rhythm(s, t);
    case 'hold':
      return hold(s, t);
    case 'simmer':
      return simmer(s, t);
    case 'trace':
      return trace(s, t);
    case 'rune':
      return rune(s, t);
  }
}

/** Where the needle of a trace or a rune begins. */
export const needleStart = (kind: StepKind, recipe: string): StepPoint =>
  kind === 'rune'
    ? (RUNE_POINTS[runeOf(recipe)[0] as number] as StepPoint)
    : (stitchOf(recipe)[0] as StepPoint);
