import { CRAFTING } from '../../src/content/balance/crafting';
import { RECIPES } from '../../src/content/items/recipes';
import type { StepKind } from '../../src/content/items/stations';
import {
  RUNE_POINTS,
  bakeOf,
  beatsOf,
  runeOf,
  stitchOf,
  type StepPoint,
} from '../../src/content/items/stepPlans';
import {
  PRESS_STEPS,
  TAP_STEPS,
  heatAfter,
  heatWanted,
  stepView,
  stepWaits,
  type StepInput,
} from '../../src/sim/craftSteps';
import { activeStep } from '../../src/sim/crafting';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimState } from '../../src/sim/state';

/** Points along a line, `step` units apart. */
export function walk(path: readonly StepPoint[], step = 38): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = i === 1 ? 0 : 1; j <= n; j++)
      out.push([
        Math.round(a[0] + ((b[0] - a[0]) * j) / n),
        Math.round(a[1] + ((b[1] - a[1]) * j) / n),
      ]);
  }
  return out;
}

/** What a flawless hand does at tick `t` of a step, given what it has done so far. */
export function flawless(kind: StepKind, s: StepInput, t: number): Command[] {
  const v = stepView(kind, s, t);
  const C = CRAFTING.step;
  const tap: Command[] = [{ type: 'craftStep' }];
  const down = s.taps.length % 2 === 1;
  const press = (want: boolean): Command[] =>
    want === down ? [] : [{ type: 'craftHold', on: want }];
  switch (v.kind) {
    case 'strike':
      return !v.resting && Math.abs(v.pos - v.spot) <= C.strike.perfect ? tap : [];
    case 'quench':
      return !v.resting && Math.abs(v.heat - v.want) <= C.quench.perfect ? tap : [];
    case 'fit':
      return !v.resting && v.part === v.want ? tap : [];
    case 'rhythm':
      return beatsOf(s.recipe).includes(t) ? tap : [];
    case 'bellows':
      return v.heat < v.center - 40 ? tap : [];
    case 'saw':
      return press(!v.resting && v.pos >= v.from && v.pos < v.to);
    case 'simmer':
      return press(v.heat < heatWanted(s.recipe, t + 3));
    case 'hold':
      if (s.holdFrom === undefined) return [{ type: 'craftHold', on: true }];
      return heatAfter(t - s.holdFrom) >= bakeOf(s.recipe)
        ? [{ type: 'craftHold', on: false }]
        : [];
    case 'trace':
    case 'rune': {
      const path =
        kind === 'rune' ? runeOf(s.recipe).map((i) => RUNE_POINTS[i]!) : stitchOf(s.recipe);
      const at = walk(path)[(s.samples?.length ?? 0) / 2];
      return at ? [{ type: 'craftPoint', x: at[0], y: at[1] }] : [];
    }
  }
}

/** The press that starts a step (POW-M12-15): a tap, a hold, or the needle coming down. */
function firstPress(kind: StepKind, s: StepInput, t: number): Command[] {
  if (TAP_STEPS.has(kind)) return [{ type: 'craftStep' }];
  if (PRESS_STEPS.has(kind)) return [{ type: 'craftHold', on: true }];
  return flawless(kind, s, t);
}

/** Plays the craft under way to its end, a run and all. `idle` leaves the step alone. */
export function playCraft(
  s: SimState,
  who: number,
  tick: (...c: Command[]) => void,
  idle = false,
): void {
  for (let i = 0; i < 4000; i++) {
    const c = s.entities.comps.craft[who];
    if (!c) return;
    const kind = activeStep(s, who);
    const t = s.tick + 1 - c.start;
    tick(...(kind && !idle ? (stepWaits(c) ? firstPress : flawless)(kind, c, t) : []));
  }
  throw new Error('craft never ended');
}

/** Every step kind with a recipe that plays it. */
export const STEP_RECIPES: readonly (readonly [StepKind, string])[] = [
  ['strike', 'recipe.sword_iron'],
  ['bellows', 'recipe.froststeel_ingot'],
  ['quench', 'recipe.skysteel_ingot'],
  ['saw', 'recipe.oak_plank'],
  ['fit', Object.values(RECIPES).find((r) => r.craft === 'tinkering' && /ring/.test(r.id))!.id],
  ['rhythm', 'recipe.herb_tea'],
  ['hold', Object.values(RECIPES).find((r) => r.station === 'fixture.oven')!.id],
  ['simmer', 'recipe.potion_health_s'],
  ['trace', 'recipe.cap_wool'],
  ['rune', 'recipe.enchant_power_1'],
];
