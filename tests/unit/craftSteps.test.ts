import { describe, expect, it } from 'vitest';
import { CRAFTING } from '../../src/content/balance/crafting';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { RECIPES } from '../../src/content/items/recipes';
import { STATIONS, type StepKind } from '../../src/content/items/stations';
import {
  RUNE_POINTS,
  beatsOf,
  heatsOf,
  runeOf,
  stitchOf,
  type StepPoint,
} from '../../src/content/items/stepPlans';
import { UI_STRINGS as S } from '../../src/content/strings/ui';
import { drawCraftStep } from '../../src/render/craftStep';
import {
  cutOf,
  glowOf,
  gradeHold,
  gradeTrace,
  heatAfter,
  partsOf,
  stepView,
  type StepInput,
} from '../../src/sim/craftSteps';
import { flawless, STEP_RECIPES, walk } from '../support/craftHand';

const C = CRAFTING.step;
const LONG = 400;

/** Plays a step with `hand`, as the sim would, and says how it ended. */
function play(
  kind: StepKind,
  recipe: string,
  hand: (s: StepInput, t: number) => ReturnType<typeof flawless>,
  start = 1000,
): { grade: number; ticks: number; marks: readonly number[] } {
  const s = { recipe, start, taps: [] as number[], samples: [] as number[] } as StepInput & {
    taps: number[];
    samples: number[];
    holdFrom?: number;
    holdTo?: number;
  };
  for (let t = 1; t < LONG; t++) {
    for (const c of hand(s, t)) {
      if (c.type === 'craftStep') {
        if (t - (s.taps.at(-1) ?? -99) >= C.debounce) s.taps.push(t);
      } else if (c.type === 'craftPoint') s.samples.push(c.x, c.y);
      else if (c.type === 'craftHold') {
        if (kind !== 'hold') s.taps.push(t);
        else if (c.on) s.holdFrom ??= t;
        else s.holdTo ??= t;
      }
    }
    const v = stepView(kind, s, t);
    if (v.over) return { grade: v.grade, ticks: t, marks: v.marks };
  }
  throw new Error(`${kind} never ended`);
}

describe('every station plays its own step (POW-M9-12)', () => {
  it('no two stations of the world share one, and each has its words', () => {
    // The camp at the Crown's forge has benches of its own (POW-M9-08), which are the same stations.
    const base = [...new Map(Object.values(STATIONS).map((s) => [s.kind, s])).values()];
    expect(new Set(base.map((s) => s.step)).size).toBe(base.length);
    for (const s of base) {
      expect(S.craft.steps[s.step], s.kind).toBeTruthy();
      // Pixel text beside the pips: a short line.
      expect((S.craft.cues[s.step] ?? '').length, s.kind).toBeLessThanOrEqual(18);
    }
  });

  it.each(STEP_RECIPES)(
    '%s: a flawless hand earns the full grade, whatever the start',
    (kind, id) => {
      for (const start of [1, 77, 1000, 54_321, 999_983]) {
        const r = play(kind, id, (s, t) => flawless(kind, s, t), start);
        expect(r.grade, `start ${start}`).toBe(C.grade);
        expect(r.ticks).toBeLessThan(180);
      }
    },
  );

  it.each(STEP_RECIPES)(
    '%s: a hand that starts it and never moves earns nothing, and is not kept waiting',
    (kind, id) => {
      const r = play(kind, id, () => []);
      expect(r.grade).toBe(0);
      expect(r.ticks).toBeLessThanOrEqual(kind === 'rune' ? C.rune.window + 1 : 135);
    },
  );

  it.each(STEP_RECIPES)(
    '%s: blind tapping, holding or scribbling is never worth a steady hand',
    (kind, id) => {
      let best = 0;
      for (const every of [3, 5, 8, 13]) {
        let sum = 0;
        const starts = Array.from({ length: 24 }, (_, i) => 1000 + i * 411);
        for (const start of starts)
          sum += play(
            kind,
            id,
            (s, t) => {
              if (kind === 'trace' || kind === 'rune')
                return [{ type: 'craftPoint', x: (t * 97 * every) % 1000, y: (t * 61) % 1000 }];
              if (kind === 'hold')
                return t === 1
                  ? [{ type: 'craftHold', on: true }]
                  : t === 4 + every + (start % 60)
                    ? [{ type: 'craftHold', on: false }]
                    : [];
              if (t % every !== 0) return [];
              return kind === 'saw' || kind === 'simmer'
                ? [{ type: 'craftHold', on: s.taps.length % 2 === 0 }]
                : [{ type: 'craftStep' }];
            },
            start,
          ).grade;
        best = Math.max(best, sum / starts.length);
      }
      expect(best).toBeLessThan(C.grade * 0.6);
    },
  );

  it.each(STEP_RECIPES)(
    '%s: the grade of a view and what it draws come from the same input',
    (kind, id) => {
      const drawn: number[][] = [];
      const rect = kind === 'trace' || kind === 'rune' ? { w: 100, h: 100 } : { w: 124, h: 40 };
      play(kind, id, (s, t) => {
        drawCraftStep(
          { drawRect: (_l, x, y, w, h) => void drawn.push([x, y, w, h]) },
          { x: 20, y: 30, ...rect },
          stepView(kind, s, t),
          t,
        );
        return flawless(kind, s, t);
      });
      expect(drawn.length).toBeGreaterThan(20);
      // Whole pixels, inside the frame and the strip under it.
      for (const [x, y, w, h] of drawn as [number, number, number, number][]) {
        for (const v of [x, y, w, h]) expect(Number.isInteger(v)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(18);
        expect(x + w).toBeLessThanOrEqual(20 + rect.w + 2);
        expect(y).toBeGreaterThanOrEqual(28);
        expect(y + h).toBeLessThanOrEqual(30 + rect.h + UI_BALANCE.meter.tailPx);
      }
    },
  );
});

describe('what is new each time, and what can be learned', () => {
  it('the glow moves between blows and from piece to piece, and never sits at an edge', () => {
    const seen = new Set<number>();
    for (let start = 0; start < 200; start++)
      for (let k = 0; k < 3; k++) {
        const g = glowOf({ recipe: 'recipe.sword_iron', start }, k);
        expect(g - C.strike.good).toBeGreaterThan(0);
        expect(g + C.strike.good).toBeLessThan(1000);
        if (k > 0)
          expect(
            Math.abs(g - glowOf({ recipe: 'recipe.sword_iron', start }, k - 1)),
          ).toBeGreaterThanOrEqual(180);
        seen.add(g);
      }
    expect(seen.size).toBeGreaterThan(100);
  });
  it('every cut leaves time to press before the wood and to let go after it', () => {
    for (let start = 0; start < 200; start++)
      C.saw.stroke.forEach((stroke, k) => {
        const c = cutOf({ recipe: 'recipe.oak_plank', start }, k);
        expect(c.from).toBeGreaterThanOrEqual(5);
        expect(c.to).toBeLessThanOrEqual(stroke - 1);
        expect(c.to - c.from).toBeGreaterThanOrEqual(11);
      });
  });
  it('every shape goes by the socket, and the right one is never the first', () => {
    const wants = new Set<number>();
    for (let start = 0; start < 200; start++) {
      const { order, want } = partsOf({ recipe: 'recipe.x', start }, 0);
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
      expect(order[0]).not.toBe(want);
      wants.add(want);
    }
    expect(wants.size).toBe(C.fit.shapes);
  });
  it('a dish keeps its beat, dishes differ, and beats leave room for each other', () => {
    const pot = Object.values(RECIPES).filter((r) => STATIONS[r.station]?.step === 'rhythm');
    expect(new Set(pot.map((r) => beatsOf(r.id).join())).size).toBeGreaterThan(12);
    for (const r of pot) {
      const b = beatsOf(r.id);
      expect(b).toEqual(beatsOf(r.id));
      expect(b.length).toBe(r.tier <= 2 ? 4 : r.tier <= 4 ? 5 : 6);
      for (let i = 1; i < b.length; i++)
        expect(b[i]! - b[i - 1]!).toBeGreaterThanOrEqual(C.rhythm.unit);
    }
  });
  it('no two enchants share a rune, and no line of a rune is drawn twice or passes a point it skips', () => {
    const runes = Object.values(RECIPES)
      .filter((r) => r.enchant)
      .map((r) => runeOf(r.id));
    expect(new Set(runes.map((r) => r.join())).size).toBe(runes.length);
    for (const r of runes) {
      const lines = r.slice(1).map((b, i) => [r[i]!, b].sort().join());
      expect(new Set(lines).size).toBe(lines.length);
    }
    for (const [ai, a] of RUNE_POINTS.entries())
      for (const [bi, b] of RUNE_POINTS.entries())
        for (const [pi, p] of RUNE_POINTS.entries()) {
          if (ai >= bi || pi === ai || pi === bi) continue;
          const near = Math.min(
            ...walk([a, b], 10).map(([x, y]) => Math.hypot(x - p[0], y - p[1])),
          );
          expect(near, `${ai}-${bi} past ${pi}`).toBeGreaterThan(C.rune.reach + 60);
        }
  });
  it('the heats of a potion stay on the scale and each is a real change', () => {
    for (const r of Object.values(RECIPES).filter((x) => x.craft === 'alchemy')) {
      const h = heatsOf(r.id);
      for (const x of h) {
        expect(x - C.simmer.band).toBeGreaterThan(0);
        expect(x + C.simmer.band).toBeLessThan(1000);
      }
      for (let i = 1; i < h.length; i++) expect(Math.abs(h[i]! - h[i - 1]!)).toBeGreaterThan(130);
    }
  });
});

describe('the seam', () => {
  const path = stitchOf('recipe.cap_wool');
  const flat = (p: readonly (readonly number[])[]): number[] => p.flatMap((x) => [...x]);
  const off = (d: number, p: readonly StepPoint[] = path): number[] =>
    flat(walk(p).map(([x, y]) => [x + d, y + d]));
  it('a thumb that follows the line the whole way earns the full grade, one far off it nothing', () => {
    expect(gradeTrace(path, off(0))).toBe(C.grade);
    expect(gradeTrace(path, off(30))).toBe(C.grade);
    expect(gradeTrace(path, off(200))).toBeLessThan(C.grade / 2);
  });
  it('half the line, a rush through it, or parking on one spot scales the grade down', () => {
    const all = off(0);
    expect(gradeTrace(path, all.slice(0, Math.floor(all.length / 4) * 2))).toBeLessThan(
      C.grade * 0.7,
    );
    expect(gradeTrace(path, flat(walk(path, 260)))).toBeLessThan(C.grade * 0.7);
    expect(gradeTrace(path, Array.from({ length: 80 }, () => [...path[0]!]).flat())).toBe(0);
    expect(gradeTrace(path, [])).toBe(0);
  });
  it('the step ends when the needle gets to the end, not when the time runs out', () => {
    const r = play('trace', 'recipe.cap_wool', (s, t) => flawless('trace', s, t));
    expect(r.ticks).toBeLessThan(C.trace.window / 2);
  });
});

describe('the bake', () => {
  const center = C.hold.centers[1]!;
  it('is full in the band, partial nearby and nothing far off, and never better farther away', () => {
    const at = Math.round(center / C.hold.perTick);
    expect(gradeHold(at, center)).toBe(C.grade);
    const partial = gradeHold(Math.round((center + 100) / C.hold.perTick), center);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(C.grade);
    expect(gradeHold(2, center)).toBe(0);
    expect(gradeHold(null, center)).toBe(0);
    expect(heatAfter(1000)).toBe(1000);
    let last: number = C.grade;
    for (let t = at; t < 80; t++) {
      const g = gradeHold(t, center);
      expect(g).toBeLessThanOrEqual(last);
      last = g;
    }
  });
});

describe('the rune to follow (owner, 2027-01-01)', () => {
  const runes = [
    ...new Map(
      Object.values(RECIPES)
        .filter((r) => r.enchant)
        .map((r) => [runeOf(r.id).join(), r.id]),
    ).values(),
  ];
  const rect = { x: 0, y: 0, w: 100, h: 100 };
  /** The colors on top at the middle of each line of the rune, and at the points of it. */
  const seen = (s: StepInput, t: number, waits: boolean, still = false) => {
    const top = new Map<string, string>();
    drawCraftStep(
      {
        drawRect: (_l, x, y, w, h, c) => {
          for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) top.set(`${i},${j}`, c);
        },
      },
      rect,
      stepView('rune', s, waits ? 0 : t),
      t,
      still,
      waits,
    );
    const at = (x: number, y: number) => top.get(`${Math.round(x / 10)},${Math.round(y / 10)}`);
    const pts = runeOf(s.recipe).map((i) => RUNE_POINTS[i]!);
    return {
      stone: at(500, 920),
      lines: pts.slice(1).map((b, i) => at((pts[i]![0] + b[0]) / 2, (pts[i]![1] + b[1]) / 2)),
    };
  };
  it('every line of every rune shows before the first press, and after it until it is joined', () => {
    expect(runes.length).toBeGreaterThan(20);
    for (const recipe of runes) {
      const s: StepInput = { recipe, start: 9, taps: [] };
      for (const still of [false, true])
        for (const t of [0, 7, C.rune.show, C.rune.show + C.rune.rest, 200]) {
          const v = seen(s, t, true, still);
          for (const c of v.lines) expect(c, `${recipe} waits at ${t}`).not.toBe(v.stone);
        }
      const path = walk(runeOf(recipe).map((i) => RUNE_POINTS[i]!));
      for (let n = 1; n <= path.length; n += 6) {
        const v = seen({ ...s, samples: path.slice(0, n).flat() }, n, false);
        for (const c of v.lines) expect(c, `${recipe} after ${n}`).not.toBe(v.stone);
      }
    }
  });
});
describe('strokes and slips', () => {
  it('a beat takes the nearest tap, a missed one does not spoil the rest, and extra taps cost', () => {
    const id = 'recipe.herb_tea';
    const b = beatsOf(id);
    const at = (taps: number[]) => stepView('rhythm', { recipe: id, start: 0, taps }, 300);
    expect(at([...b]).grade).toBe(C.grade);
    expect(at(b.map((x) => x + C.rhythm.perfect + 1)).grade).toBe(C.grade / 2);
    expect(at(b.slice(1)).marks).toEqual([0, 2, 2, 2]);
    expect(at([3, ...b]).grade).toBe(C.grade - C.rhythm.stray);
  });
  it('a rune joined out of turn costs a slip, names the right point and can still be finished', () => {
    const id = 'recipe.enchant_power_1';
    const r = runeOf(id);
    const wrong = [0, 1, 2, 3, 4].find((i) => i !== r[0] && i !== r[1])!;
    const pts = [RUNE_POINTS[r[0]!]!, RUNE_POINTS[wrong]!].flat();
    const v = stepView('rune', { recipe: id, start: 0, taps: [], samples: pts }, 60);
    expect(v).toMatchObject({ got: 1, slips: 1, hint: r[1] });
    const rest = [...pts, ...r.slice(1).flatMap((i) => [...RUNE_POINTS[i]!])];
    const done = stepView('rune', { recipe: id, start: 0, taps: [], samples: rest }, 90);
    expect(done).toMatchObject({ over: true, slips: 1 });
    expect(done.grade).toBe(C.grade - C.rune.slip);
  });
  it('the wrong part is a miss, and the right one the second time round is only good', () => {
    const s = { recipe: 'recipe.x', start: 9 };
    const { order, want } = partsOf(s, 0);
    const at = order.indexOf(want) * C.fit.dwell + C.fit.lead + 3;
    const mark = (tap: number): number | undefined =>
      stepView('fit', { ...s, taps: [tap] }, tap + 1).marks[0];
    expect(mark(at)).toBe(2);
    expect(mark(at + C.fit.dwell * C.fit.shapes)).toBe(1);
    expect(mark(C.fit.lead + 3)).toBe(0);
  });
});
