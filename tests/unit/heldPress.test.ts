import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FISHING } from '../../src/content/balance/fishing';
import { RECIPES, expand } from '../../src/content/items/recipes';
import type { StepKind } from '../../src/content/items/stations';
import { createControls, newPad, type ControlDeps } from '../../src/game/controls';
import type { Scene } from '../../src/game/scene';
import { attachInput } from '../../src/platform/input/dom';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { activeStep, craftMeter } from '../../src/sim/crafting';
import { handDown, stepWaits } from '../../src/sim/craftSteps';
import { give, learnRecipe } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { STEP_RECIPES } from '../support/craftHand';

/**
 * A finger whose lift never came (owner, 2027-01-02: "the action is always pressed"). These play the
 * page's own listeners over the real sim, so a lift can be lost the way a phone loses it.
 */
const HELD = ['saw', 'simmer', 'hold'] as const satisfies readonly StepKind[];

/** The page: only what the input layer asks of it. */
class Surface extends EventTarget {
  getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 800 });
  setPointerCapture = (): void => {};
}
const newPage = () => Object.assign(new EventTarget(), { hidden: false });
let page = newPage();

beforeEach(() => {
  page = newPage();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', page);
});
afterEach(() => vi.unstubAllGlobals());

function rig(loaded?: { s: SimState; me: number }) {
  const s = loaded?.s ?? createDemoState(7, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const p = feetAt(20, 20);
  const me = loaded?.me ?? createAvatar(s, p.x, p.y);
  s.entities.comps.avatar[me]!.facing = 4;
  const canvas = new Surface();
  const input = attachInput(canvas as unknown as HTMLElement, { leftHanded: () => false });
  const sent: Command[] = [];
  const controls = createControls(
    { state: s, who: me } as unknown as Scene,
    {
      canvas,
      input,
      pad: newPad(),
      send: (c: Command) => void sent.push(c),
    } as unknown as ControlDeps,
  );
  /** A tick as the game runs it: the fingers, then the sim. */
  const tick = (n = 1, ...more: Command[]): void => {
    for (let i = 0; i < n; i++) {
      controls.minigames(input.sampler.sample(performance.now()));
      stepWorld(s, me, { commands: [...sent.splice(0), ...more.splice(0)] });
    }
  };
  /** One sample of the fingers, and what the line is told of it. The fight itself is not run. */
  const reel = (): boolean[] => {
    controls.minigames(input.sampler.sample(performance.now()));
    return sent.splice(0).flatMap((c) => (c.type === 'reel' ? [c.on] : []));
  };
  const touch = (type: string, id: number, isPrimary = true): void =>
    void canvas.dispatchEvent(
      Object.assign(new Event(`pointer${type}`, { cancelable: true }), {
        pointerId: id,
        pointerType: 'touch',
        isPrimary,
        clientX: 100,
        clientY: 500,
      }),
    );
  /** What `releaseKeys` does as any sheet opens. */
  const sheetOpens = (): void => input.sampler.releaseAll();
  const craft = (kind: StepKind): void => {
    const r = RECIPES[STEP_RECIPES.find(([k]) => k === kind)![1]]!;
    spawnFixture(s, 'fixture.anvil', 20, 21);
    s.entities.comps.interactable.find((c) => c?.kind === 'fixture.anvil')!.kind = r.station;
    learnRecipe(s, me, r.id);
    const units = expand(r.ingredients);
    for (const u of units) give(s, me, u, 1, 'seed');
    tick(1, { type: 'craft', items: units });
    expect(activeStep(s, me)).toBe(kind);
  };
  /** The step as the meter draws it has the hand down. */
  const pressed = (): boolean => {
    const c = s.entities.comps.craft[me];
    // The oven's step ends as it is let go of.
    if (!c) return false;
    const m = craftMeter(s, me);
    return m && 'step' in m && m.step.kind === 'saw' ? m.step.cutting : handDown(c);
  };
  const waits = (): boolean => stepWaits(s.entities.comps.craft[me]!);
  return { s, me, tick, reel, touch, sheetOpens, craft, pressed, waits };
}

describe.each(HELD)('a step that is held: %s', (kind) => {
  it('is down while a finger is, and only then', () => {
    const r = rig();
    r.craft(kind);
    r.tick(5);
    expect(r.waits()).toBe(true);
    r.touch('down', 1);
    r.tick(4);
    expect(r.pressed()).toBe(true);
    r.touch('up', 1);
    r.tick();
    expect(r.pressed()).toBe(false);
  });

  it('a thumb that was walking as the sheet opened, and lifted over it, holds nothing', () => {
    const r = rig();
    r.touch('down', 1);
    r.tick(3);
    r.sheetOpens();
    // The sheet takes the lift: the page never hears of it.
    r.craft(kind);
    r.tick(5);
    expect(r.waits()).toBe(true);
    r.touch('down', 2);
    r.tick(3);
    expect(r.pressed()).toBe(true);
    r.touch('up', 2);
    r.tick();
    expect(r.pressed()).toBe(false);
  });

  it('lets go when the page goes to the background', () => {
    const r = rig();
    r.touch('down', 1);
    r.tick();
    page.hidden = true;
    page.dispatchEvent(new Event('visibilitychange'));
    r.craft(kind);
    r.tick(5);
    expect(r.waits()).toBe(true);
  });

  it('a lift lost for any other reason is made good by the next touch', () => {
    const r = rig();
    r.touch('down', 1);
    r.tick();
    // No sheet, no blur: the lift is just gone. The next finger is the only one on the glass.
    r.touch('down', 2);
    r.touch('up', 2);
    r.tick();
    r.craft(kind);
    r.tick(5);
    expect(r.waits()).toBe(true);
  });

  it('a second finger that lifts leaves the first one holding', () => {
    const r = rig();
    r.craft(kind);
    r.touch('down', 1);
    r.tick();
    r.touch('down', 2, false);
    r.touch('up', 2, false);
    r.tick();
    expect(r.pressed()).toBe(true);
  });

  it('a craft loaded with the hand down is let go of, since no finger is', () => {
    const r = rig();
    r.craft(kind);
    r.touch('down', 1);
    r.tick(2);
    expect(r.pressed()).toBe(true);
    const again = rig({ s: r.s, me: r.me });
    again.tick();
    expect(again.pressed()).toBe(false);
  });
});

describe('a fish on the line', () => {
  const hooked = (r: ReturnType<typeof rig>, hold = false): void => {
    const fish = {
      item: 'item.fish_river',
      phase: 'reel' as const,
      t: 0,
      m: FISHING.center,
      v: 0,
      band: FISHING.track,
      fill: 1,
      pull: 1 as const,
      pullT: 0,
      rest: 1000,
      hold,
    };
    r.s.entities.comps.gather[r.me] = { node: -1, t: 0, swing: 0, wait: 0, fish } as never;
  };
  it('is held by a finger, and not by one whose lift a sheet took', () => {
    const r = rig();
    r.touch('down', 1);
    r.tick();
    r.sheetOpens();
    hooked(r);
    expect(r.reel()).toEqual([]);
    r.touch('down', 2);
    expect(r.reel()).toEqual([true]);
    r.touch('up', 2);
    expect(r.reel()).toEqual([false]);
  });
  it('a line loaded as held is let go of, since no finger is down', () => {
    const r = rig();
    hooked(r, true);
    expect(r.reel()).toEqual([false]);
  });
});
