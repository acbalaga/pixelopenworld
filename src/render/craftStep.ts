import { CRAFTING } from '../content/balance/crafting';
import { RUNE_POINTS, type StepPoint } from '../content/items/stepPlans';
import { PALETTE } from '../content/sprites/palette';
import { CRAFT_ART, INKS, PART_ART } from '../content/ui/craftArt';
import type { Mark, StepView } from '../sim/craftSteps';
import type { Draws, MeterRect } from './actionMeter';
import { Layer } from './renderer';

const C = CRAFTING.step;
const pal = (i: number): string => PALETTE[i] as string;
const INK = pal(3);
const DARK = pal(0);
const GOLD = pal(47);
const FLOOR = pal(16);
const STONE = pal(17);
const EMBER = [pal(20), pal(21), pal(22), pal(23)] as const;
const WOOD = pal(6);
const WOOD_LIGHT = pal(7);
const WOOD_DARK = pal(5);
/** The band of a meter: wide and dull for good, narrow and bright for perfect. */
const DULL = '#8a7a3a';

/**
 * Draws one craft step in `r`. `t` drives flicker only, and stands still under reduced motion. While it
 * `waits` for the press that starts it, the scene is still and lies in shade. What is there to be
 * followed is not: the seam lies in full light, and a light runs along the rune.
 */
export function drawCraftStep(
  renderer: Draws,
  r: MeterRect,
  view: StepView,
  t: number,
  still = false,
  waits = false,
): void {
  renderer.drawRect(Layer.Hud, r.x - 2, r.y - 2, r.w + 4, r.h + 4, DARK);
  renderer.drawRect(Layer.Hud, r.x - 1, r.y - 1, r.w + 2, r.h + 2, pal(4));
  // Nothing leaves the scene's frame: a saw at the end of its stroke is cut off by it.
  const box = (x: number, y: number, w: number, h: number, c: string, a = 1): void => {
    const x0 = Math.max(0, Math.round(x));
    const x1 = Math.min(r.w, Math.round(x) + Math.round(w));
    const y0 = Math.max(0, Math.round(y));
    const y1 = Math.round(y) + Math.round(h);
    if (x1 > x0 && y1 > y0)
      renderer.drawRect(Layer.Hud, r.x + x0, r.y + y0, x1 - x0, y1 - y0, c, a);
  };
  const rests = still || (waits && view.kind !== 'rune');
  const p: Pen = { box, w: r.w, h: r.h, t: rests ? 0 : t };
  box(0, 0, r.w, r.h, FLOOR);
  if (view.kind === 'rune') rune(p, view, waits && !still);
  else scene(p, view);
  if (waits && view.kind !== 'hold' && view.kind !== 'trace' && view.kind !== 'rune')
    box(0, 0, r.w, r.h, DARK, 0.5);
}

function scene(p: Pen, view: Exclude<StepView, { kind: 'rune' }>): void {
  switch (view.kind) {
    case 'strike':
      return strike(p, view);
    case 'quench':
      return quench(p, view);
    case 'saw':
      return saw(p, view);
    case 'fit':
      return fit(p, view);
    case 'rhythm':
      return rhythm(p, view);
    case 'hold':
      return bake(p, view);
    case 'bellows':
    case 'simmer':
      return keep(p, view);
    case 'trace':
      return trace(p, view);
  }
}

/** A piece being worked with no step, and the run it belongs to: a bar that fills. */
export function drawCraftWork(renderer: Draws, r: MeterRect, done: number): void {
  renderer.drawRect(Layer.Hud, r.x - 1, r.y - 1, r.w + 2, r.h + 2, DARK);
  renderer.drawRect(Layer.Hud, r.x, r.y, r.w, r.h, '#3a3f46');
  renderer.drawRect(Layer.Hud, r.x, r.y, Math.round(r.w * done), r.h, GOLD);
}

interface Pen {
  box: (x: number, y: number, w: number, h: number, c: string, a?: number) => void;
  w: number;
  h: number;
  t: number;
}
type Of<K extends StepView['kind']> = Extract<StepView, { kind: K }>;

/** Draws rows of letters, one box a run. `#` takes `fill`. `flip` mirrors it. */
function paint(
  p: Pen,
  rows: readonly string[],
  x: number,
  y: number,
  o: { fill?: string; flip?: boolean; alpha?: number } = {},
): void {
  const w = rows[0]?.length ?? 0;
  rows.forEach((row, dy) => {
    for (const m of row.matchAll(/([^.])\1*/g)) {
      const ch = m[1] as string;
      const color = ch === '#' ? o.fill : pal(INKS[ch] ?? 0);
      if (color === undefined) continue;
      const from = m.index;
      const len = m[0].length;
      p.box(x + (o.flip ? w - from - len : from), y + dy, len, 1, color, o.alpha ?? 1);
    }
  });
}

/**
 * The strokes so far, in the strip under the scene: a box each, filled to its height. Full is
 * perfect, half is good and a sliver is a miss, so it reads without color.
 */
function pips(p: Pen, marks: readonly (Mark | null)[], n: number): void {
  for (let i = 0; i < n; i++) {
    const x = i * 8;
    p.box(x, p.h + 3, 7, 7, DARK);
    const m = marks[i];
    const h = m === 2 ? 5 : m === 1 ? 3 : m === 0 ? 1 : 0;
    if (h > 0) p.box(x + 1, p.h + 9 - h, 5, h, m === 2 ? GOLD : INK);
  }
}

/** The time left, in the strip under the scene. */
function timeBar(p: Pen, left: number, w = p.w): void {
  p.box(0, p.h + 4, w, 4, DARK);
  p.box(0, p.h + 4, w * left, 4, GOLD);
}

/** A heat bar along the foot of the scene: the wide band, its bright core, and a pointer from above. */
function heatBar(
  p: Pen,
  o: { heat: number; center: number; good: number; perfect: number; y: number },
): void {
  const x = 6;
  const w = p.w - 12;
  const k = w / 1000;
  p.box(x - 1, o.y - 1, w + 2, 8, DARK);
  p.box(x, o.y, w, 6, '#3a3f46');
  const band = (half: number, c: string): void => {
    const a = Math.max(0, o.center - half);
    const b = Math.min(1000, o.center + half);
    p.box(x + a * k, o.y, (b - a) * k, 6, c);
  };
  band(o.good, DULL);
  band(o.perfect, GOLD);
  // Posts at the ends of the band, so it is a place and not only a color.
  for (const e of [o.center - o.good, o.center + o.good])
    if (e > 0 && e < 1000) p.box(x + e * k, o.y - 2, 1, 9, INK);
  const at = x + o.heat * k;
  p.box(at - 1, o.y - 3, 3, 10, DARK);
  p.box(at - 2, o.y - 5, 5, 2, INK);
  p.box(at - 1, o.y - 3, 3, 1, INK);
  p.box(at, o.y - 2, 1, 8, INK);
}

/** Flames `h` px tall on the line `y`, from `x` over `w`. */
function flames(p: Pen, x: number, y: number, w: number, h: number): void {
  if (h < 1) return;
  const n = Math.floor(w / 4);
  for (let i = 0; i < n; i++) {
    const mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 1.1;
    const wave = Math.sin(p.t * 0.45 + i * 1.9) * 0.18 + 0.9;
    const tall = Math.max(1, Math.round(h * mid * wave));
    p.box(x + i * 4, y - tall, 4, tall, EMBER[1]);
    p.box(x + i * 4 + 1, y - Math.round(tall * 0.66), 3, Math.round(tall * 0.66), EMBER[2]);
    p.box(x + i * 4 + 1, y - Math.round(tall * 0.33), 2, Math.round(tall * 0.33), EMBER[3]);
  }
}

/** The anvil: a glowing bar, the bright spot to hit, and the hammer over it. */
function strike(p: Pen, v: Of<'strike'>): void {
  const x = 8;
  const w = p.w - 16;
  const k = w / 1000;
  p.box(0, 0, p.w, p.h, pal(28));
  paint(p, CRAFT_ART.anvil, p.w / 2 - 14, p.h - 7);
  p.box(x - 1, p.h - 14, w + 2, 8, DARK);
  p.box(x, p.h - 13, w, 6, EMBER[v.heat > 0.6 ? 1 : 0]);
  const spot = x + v.spot * k;
  if (!v.over) {
    const good = C.strike.good * k;
    const perfect = C.strike.perfect * k;
    p.box(Math.max(x, spot - good), p.h - 13, Math.min(good * 2, x + w - spot + good), 6, EMBER[2]);
    p.box(spot - perfect, p.h - 13, perfect * 2, 6, pal(23));
    // Two posts and a notch mark the spot without color.
    p.box(spot - perfect - 1, p.h - 17, 1, 11, INK);
    p.box(spot + perfect, p.h - 17, 1, 11, INK);
  }
  const at = x + v.pos * k - 6;
  const down = v.resting && v.marks.length > 0;
  if (!v.resting || v.marks.length > 0 || v.k > 0)
    paint(p, CRAFT_ART.hammer, at, down ? p.h - 25 : p.h - 34);
  else paint(p, CRAFT_ART.hammer, x - 6, p.h - 34);
  if (down)
    for (const [dx, dy] of [
      [-8, 2],
      [-5, -2],
      [15, -2],
      [18, 2],
    ] as const)
      p.box(at + dx, p.h - 16 + dy, 2, 2, pal(23));
  pips(p, v.marks, C.strike.swing.length);
}

/** The workbench: a plank with the wood to cut marked, and a saw that crosses it. */
function saw(p: Pen, v: Of<'saw'>): void {
  const x = 6;
  const w = p.w - 12;
  const y = 20;
  const place = (u: number): number => x + (v.back ? 1 - u : u) * w;
  const span = (a: number, b: number, dy: number, h: number, c: string, al = 1): void => {
    const l = Math.min(place(a), place(b));
    p.box(l, y + dy, Math.abs(place(b) - place(a)), h, c, al);
  };
  p.box(0, 0, p.w, p.h, pal(33));
  p.box(x - 3, y - 1, w + 6, 16, DARK);
  p.box(x - 2, y, w + 4, 14, WOOD);
  p.box(x - 2, y, w + 4, 2, WOOD_LIGHT);
  for (const [gx, gy, gl] of [
    [6, 5, 26],
    [44, 4, 30],
    [82, 6, 22],
    [18, 10, 34],
    [66, 11, 28],
  ] as const)
    p.box(x + gx, y + gy, Math.min(gl, w - gx), 1, WOOD_DARK);
  // The wood to cut: a pale strip between two posts, with a chalk line along it.
  span(v.from, v.to, 0, 14, pal(23), 0.55);
  for (const e of [v.from, v.to]) p.box(place(e) - 1, y - 3, 2, 19, INK);
  for (let u = v.from; u < v.to - 0.02; u += 0.06) span(u, u + 0.03, 7, 1, INK);
  for (const [a, b] of v.kerf) span(a, b, 6, 3, DARK);
  const at = place(v.pos);
  // The saw's teeth meet the wood at its middle.
  paint(p, CRAFT_ART.saw, at - 16, v.cutting ? y + 2 : y - 8, { flip: v.back });
  p.box(at - 1, v.cutting ? y + 7 : y - 3, 2, 3, GOLD);
  if (v.cutting)
    for (let i = 0; i < 5; i++)
      p.box(at - 6 + ((i * 7 + p.t * 3) % 13), y + 9 + ((i * 5 + p.t) % 6), 1, 1, WOOD_LIGHT);
  pips(p, v.marks, C.saw.stroke.length);
}

/** The tinker bench: the socket, the part over it and the one that comes next. */
function fit(p: Pen, v: Of<'fit'>): void {
  const mid = Math.round(p.w / 2);
  p.box(0, 0, p.w, p.h, pal(28));
  // The belt the parts ride.
  p.box(0, 15, p.w, 3, STONE);
  for (let i = 0; i < p.w; i += 8) p.box((i + 800 - v.through * 8) % p.w, 16, 4, 1, DARK);
  // The bench with the hole in it.
  p.box(mid - 16, 21, 32, 19, DARK);
  p.box(mid - 15, 22, 30, 18, pal(29));
  paint(p, PART_ART[v.want] ?? [], mid - 5, 25, { fill: DARK });
  // What stands over it, in a frame, and the next one waiting.
  p.box(mid - 9, 0, 1, 15, INK);
  p.box(mid + 8, 0, 1, 15, INK);
  if (!v.resting || v.marks.length > 0)
    paint(p, PART_ART[v.part] ?? [], mid - 5, v.resting ? 25 : 2, {
      fill: v.resting && v.marks[v.marks.length - 1] !== 0 ? GOLD : pal(31),
    });
  if (!v.over) paint(p, PART_ART[v.next] ?? [], mid + 24, 2, { fill: pal(30), alpha: 0.6 });
  p.box(mid + 14, 6, 5, 1, INK);
  p.box(mid + 14, 5, 1, 3, INK);
  // How long this part stays.
  p.box(mid - 15, 19, 30, 2, DARK);
  if (!v.resting) p.box(mid - 15, 19, 30 * (1 - v.through), 2, GOLD);
  pips(p, v.marks, C.fit.rounds);
}

/** The pot: bubbles drift to the ring, and each is a beat. */
function rhythm(p: Pen, v: Of<'rhythm'>): void {
  const ring = 26;
  const y = 12;
  const perTick = 1.9;
  p.box(0, 0, p.w, p.h, pal(33));
  p.box(4, p.h - 4, 42, 4, WOOD_DARK);
  flames(p, 12, p.h, 28, 7);
  paint(p, CRAFT_ART.pot, ring - 11, p.h - 16);
  p.box(ring - 8, p.h - 15, 16, 1, pal(22));
  p.box(0, y, p.w, 1, STONE);
  // The ring to tap on.
  for (const [dx, dy, w, h] of [
    [-3, -7, 7, 2],
    [-3, 6, 7, 2],
    [-7, -3, 2, 7],
    [6, -3, 2, 7],
    [-5, -5, 2, 2],
    [4, -5, 2, 2],
    [-5, 4, 2, 2],
    [4, 4, 2, 2],
  ] as const)
    p.box(ring + dx, y + dy, w, h, GOLD);
  v.beats.forEach((b, i) => {
    const how = v.judged[i];
    const x = ring + (b - v.t) * perTick;
    if (how !== null && how !== undefined && how > 0) {
      // Popped: four sparks at the ring for a moment.
      const age = v.t - b;
      if (age < 7)
        for (const [sx, sy] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ] as const)
          p.box(ring + sx * (6 + age), y + sy * (5 + age / 2), 2, 2, how === 2 ? GOLD : INK);
      return;
    }
    if (x < 4 || x > p.w - 4) return;
    const gone = how === 0;
    p.box(x - 2, y - 4, 5, 9, gone ? STONE : INK);
    p.box(x - 4, y - 2, 9, 5, gone ? STONE : INK);
    p.box(x - 3, y - 3, 7, 7, gone ? STONE : INK);
    if (gone) return;
    p.box(x - 3, y - 2, 7, 5, pal(14));
    p.box(x - 2, y - 3, 5, 7, pal(14));
    p.box(x - 2, y - 2, 2, 1, INK);
    p.box(x - 2, y - 1, 1, 1, INK);
    p.box(x, y + 2, 3, 1, pal(15));
  });
  pips(p, v.judged, v.beats.length);
}

/** The oven: the loaf browns as it heats, over the heat bar. */
function bake(p: Pen, v: Of<'hold'>): void {
  p.box(0, 0, p.w, p.h, pal(20));
  p.box(10, 1, p.w - 20, 24, DARK);
  p.box(12, 3, p.w - 24, 22, v.heat > 0 ? pal(4) : pal(32));
  flames(p, 16, 25, p.w - 32, 4 + v.heat / 160);
  const off = v.heat - v.center;
  const crust =
    off < -400
      ? pal(3)
      : off < -C.hold.good
        ? pal(7)
        : off <= C.hold.good
          ? pal(22)
          : off < 280
            ? pal(5)
            : pal(4);
  paint(p, CRAFT_ART.loaf, p.w / 2 - 12, 12, { fill: crust });
  if (Math.abs(off) <= C.hold.good)
    for (const dx of [-6, 0, 6])
      p.box(p.w / 2 + dx, 6 + (Math.floor(p.t / 3 + dx) & 1), 1, 4, INK, 0.7);
  heatBar(p, {
    heat: v.heat,
    center: v.center,
    good: C.hold.good,
    perfect: C.hold.perfect,
    y: p.h - 8,
  });
}

/** The Crown's forge: a blade cooling over a trough, the color it wants, and the steam when it goes in. */
function quench(p: Pen, v: Of<'quench'>): void {
  p.box(0, 0, p.w, p.h, pal(28));
  const mid = Math.round(p.w / 2);
  const under = v.resting && v.marks.length > 0;
  const hot =
    v.heat > 820 ? pal(3) : EMBER[v.heat > 560 ? 3 : v.heat > 300 ? 2 : v.heat > 90 ? 1 : 0];
  // The trough, with the sky in it.
  p.box(mid - 30, 18, 60, 9, DARK);
  p.box(mid - 28, 18, 56, 7, pal(13));
  p.box(mid - 28, 18, 56, 1, pal(15));
  // The blade in its tongs: over the water, or under it.
  const y = under ? 19 : 6;
  p.box(mid - 23, y - 1, 40, 5, under ? pal(13) : DARK);
  p.box(mid - 22, y, 38, 3, hot);
  p.box(mid + 16, y, 14, 1, INK);
  p.box(mid + 16, y + 2, 14, 1, INK);
  if (under)
    for (let i = 0; i < 7; i++) {
      const up = (p.t * 0.7 + i * 5) % 16;
      p.box(mid - 22 + i * 6, 16 - up, 4, 3, INK, Math.max(0, 0.7 - up / 22));
    }
  heatBar(p, {
    heat: v.heat,
    center: v.want,
    good: C.quench.good,
    perfect: C.quench.perfect,
    y: p.h - 8,
  });
  pips(p, v.marks, C.quench.fall.length);
}

/** The great hearth and the alchemy table: a heat to keep in its band for as long as it lasts. */
function keep(p: Pen, v: Of<'bellows' | 'simmer'>): void {
  p.box(0, 0, p.w, p.h, v.kind === 'bellows' ? pal(28) : pal(24));
  const mid = Math.round(p.w / 2);
  if (v.kind === 'bellows') {
    p.box(mid - 27, 24, 54, 3, STONE);
    flames(p, mid - 22, 24, 44, 3 + v.heat / 48);
    p.box(mid - 20, 16, 40, 4, DARK);
    p.box(mid - 19, 17, 38, 2, EMBER[v.share > 0.66 ? 3 : v.share > 0.33 ? 2 : 1]);
    paint(p, CRAFT_ART.bellows, 6, 17);
  } else {
    paint(p, CRAFT_ART.flask, mid - 7, 3);
    // The brew fills as it is kept at the right heat, and boils over it when too hot.
    const full = Math.round(v.share * 5);
    for (let i = 0; i <= full; i++) {
      const w = i === 0 ? 11 : 13 - i * 2;
      p.box(mid - 7 + (15 - w) / 2, 13 - i, w, 1, pal(v.inBand ? 27 : 26));
    }
    flames(p, mid - 8, 24, 16, 1 + v.heat / 140);
    p.box(mid - 14, 24, 28, 2, STONE);
  }
  // Kept so far, on the right: a glass that fills. Full marks are at the line.
  const full = v.kind === 'bellows' ? C.bellows.full : C.simmer.full;
  p.box(p.w - 14, 3, 8, 22, DARK);
  p.box(p.w - 13, 4, 6, 20, '#3a3f46');
  p.box(p.w - 13, 24 - 20 * v.share, 6, 20 * v.share, GOLD);
  p.box(p.w - 15, 24 - (20 * full) / 100, 10, 1, INK);
  heatBar(p, { heat: v.heat, center: v.center, good: v.band, perfect: v.band / 2, y: p.h - 8 });
  timeBar(p, v.left, 40);
}

/** Boxes along a line, `step` px apart. */
function along(
  a: StepPoint,
  b: StepPoint,
  k: number,
  step: number,
  each: (x: number, y: number, i: number) => void,
): void {
  const n = Math.max(1, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) * k) / step));
  for (let j = 0; j <= n; j++)
    each((a[0] + ((b[0] - a[0]) * j) / n) * k, (a[1] + ((b[1] - a[1]) * j) / n) * k, j);
}

/** The loom: cloth with a chalked seam as wide as it counts, the stitches made, and the needle. */
function trace(p: Pen, v: Of<'trace'>): void {
  const k = p.w / 1000;
  p.box(0, 0, p.w, p.h, pal(13));
  for (let y = 1; y < p.h; y += 4) p.box(0, y, p.w, 1, pal(12), 0.5);
  const half = Math.max(2, C.trace.width * k);
  const lens = v.path
    .slice(1)
    .map((b, i) => Math.hypot(b[0] - (v.path[i]?.[0] ?? 0), b[1] - (v.path[i]?.[1] ?? 0)));
  const total = lens.reduce((x, y) => x + y, 0);
  const lines = (
    step: number,
    each: (x: number, y: number, at: number, i: number) => void,
  ): void => {
    let run = 0;
    v.path.slice(1).forEach((b, i) => {
      const a = v.path[i] as StepPoint;
      const len = lens[i] as number;
      const n = Math.max(1, Math.round((len * k) / step));
      along(a, b, k, step, (x, y, j) => each(x, y, (run + (len * j) / n) / total, j));
      run += len;
    });
  };
  lines(2, (x, y) => p.box(x - half, y - half, half * 2 + 1, half * 2 + 1, pal(15)));
  lines(3, (x, y, _at, i) => i % 2 === 0 && p.box(x, y, 1, 1, pal(12)));
  // Sewn: thread over the seam, a stitch and a gap.
  lines(2, (x, y, at, i) => {
    if (at <= v.sewn && i % 3 !== 2) p.box(x - 1, y - 1, 3, 3, pal(21));
  });
  const end = v.path[v.path.length - 1] as StepPoint;
  p.box(end[0] * k - 3, end[1] * k - 3, 7, 7, DARK);
  p.box(end[0] * k - 2, end[1] * k - 2, 5, 5, GOLD);
  paint(p, CRAFT_ART.needle, v.needle[0] * k, v.needle[1] * k - 7);
  p.box(v.needle[0] * k - 1, v.needle[1] * k - 1, 3, 3, INK);
  timeBar(p, v.left);
}

/**
 * The rune stone: five points and the whole rune between them, the lines joined so far in gold, and the
 * next one bright with its end lit. While `runs`, a light goes along all of it to show the way.
 */
function rune(p: Pen, v: Of<'rune'>, runs: boolean): void {
  const k = p.w / 1000;
  p.box(0, 0, p.w, p.h, pal(17));
  p.box(3, 3, p.w - 6, p.h - 6, pal(16));
  const point = (i: number): StepPoint => RUNE_POINTS[v.route[i] as number] as StepPoint;
  const legs = v.route.length - 1;
  const leg = (i: number, step: number, size: number, c: string): void =>
    along(point(i), point(i + 1), k, step, (x, y) => p.box(x - 1, y - 1, size, size, c));
  for (let i = Math.max(0, v.got - 1); i < legs; i++) leg(i, 1, 2, pal(26));
  for (let i = 0; i < v.got - 1; i++) leg(i, 1, 3, GOLD);
  if (v.got > 0 && !v.over) leg(v.got - 1, 1, 2, INK);
  if (runs) {
    const R = C.rune;
    const upto = Math.min(1, (p.t % (R.show + R.rest)) / R.show) * legs;
    for (let i = 0; i < upto; i++) {
      const a = point(i);
      const b = point(i + 1);
      const u = Math.min(1, upto - i);
      const head: StepPoint = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      along(a, head, k, 1, (x, y) => p.box(x - 1, y - 1, 3, 3, INK));
      if (i + 1 >= upto) p.box(head[0] * k - 3, head[1] * k - 3, 7, 7, GOLD);
    }
  }
  RUNE_POINTS.forEach((pt, i) => {
    const x = pt[0] * k;
    const y = pt[1] * k;
    const lit = v.route.slice(0, v.got).includes(i);
    const next = !v.over && v.route[v.got] === i;
    const beat = next && Math.floor(p.t / 6) % 2 === 0 ? 1 : 0;
    p.box(x - 5 - beat, y - 3, 11 + beat * 2, 7, next ? INK : DARK);
    p.box(x - 3, y - 5 - beat, 7, 11 + beat * 2, next ? INK : DARK);
    p.box(x - 3, y - 3, 7, 7, next ? pal(23) : lit ? GOLD : pal(25));
  });
  p.box(v.needle[0] * k - 3, v.needle[1] * k - 3, 7, 7, DARK);
  p.box(v.needle[0] * k - 2, v.needle[1] * k - 2, 5, 5, INK);
  timeBar(p, v.left);
}
