import { describe, expect, it } from 'vitest';
import { TEMPLATES } from '../../src/content/chat/templates';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { SKILLS } from '../../src/content/skills';
import { createAvatar } from '../../src/sim/avatar';
import { animalGood, chatSystem } from '../../src/sim/chat/engine';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { travelersSystem } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { hold, stagedSeeds, type Cast } from '../support/stage';

/**
 * Animals in Traveler chat (POW-M6-34). Staged like the brag tests: a held cast, minute by minute.
 * The roll bound: 400 minutes at 20 speakers. `state.animals` has weight 0.8 of about 12 for a
 * Traveler who gathers or crafts, so one line in about 15 chatter rolls, and a burst runs most
 * minutes. 400 minutes is far past the point a line should have appeared on every staged seed, and
 * still runs in a couple of seconds.
 */
const MINUTES = 400;
const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
const animalIds = new Set(TEMPLATES.filter((t) => t.trigger === 'state.animals').map((t) => t.id));
type Spoke = Extract<SimEvent, { type: 'travelerSpoke' }>;

function world(seed: number): SimState {
  const T0 = (MON + 2) * 86_400_000 + 20 * 3_600_000;
  const s = createDemoState(seed, 0);
  s.world = { solidAt: (): number => 0 };
  createAvatar(s, px(3000), px(3000), 'Fred');
  s.weatherOverride = 'clear';
  s.clock = { nowMs: T0, epochMs: T0 - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

const grows = (focus: readonly string[]): boolean =>
  focus.some((f) => {
    const fam = SKILLS[f]?.family;
    return fam === 'gathering' || fam === 'crafting';
  });

/** Every `state.animals` line a held cast says over `MINUTES` minutes. */
function animalLines(seed: number, wantGrows: boolean): { lines: Spoke[]; cast: number } {
  const s = world(seed);
  const slots = identitiesOf(seed)
    .filter((t) => t.slot >= 24 && grows(t.focus) === wantGrows)
    .map((t) => t.slot)
    .slice(0, 20);
  const cast: Cast = { slots };
  const base = s.clock!.nowMs;
  const lines: Spoke[] = [];
  for (let m = 0; m < MINUTES; m++) {
    s.tick += 60;
    s.worldTick += 60;
    s.clock = { ...s.clock!, nowMs: base + m * 60_000 };
    s.events.list.length = 0;
    hold(s, cast);
    travelersSystem(s);
    chatSystem(s);
    for (const e of s.events.list)
      if (e.type === 'travelerSpoke' && animalIds.has(e.template)) lines.push(e);
  }
  return { lines, cast: slots.length };
}

describe('animal talk (POW-M6-34)', () => {
  it('has 8 templates with unique ids, 5 banter, 2 trade, 1 question, {item} in at least six', () => {
    const t = TEMPLATES.filter((x) => x.trigger === 'state.animals');
    expect(t.map((x) => x.id)).toEqual(
      Array.from({ length: 8 }, (_, i) => `animals.pen.n0${i + 1}`),
    );
    expect(t.filter((x) => x.category === 'banter')).toHaveLength(5);
    expect(t.filter((x) => x.category === 'trade')).toHaveLength(2);
    expect(t.filter((x) => x.category === 'question')).toHaveLength(1);
    expect(t.filter((x) => x.text.some((v) => v.includes('{item}'))).length).toBeGreaterThanOrEqual(
      6,
    );
    for (const x of t) for (const v of x.text) expect(v).not.toMatch(/—/);
  });

  it('animalGood returns only goods in ANIMALS, and every one at least once', () => {
    const names = new Map(
      ANIMALS.map((a) => [ITEM_STRINGS[`${a.good}.name`] ?? a.good, a.good] as const),
    );
    const seen = new Set<string>();
    let n = 0;
    const d = (): number => (n++ * 0.6180339887) % 1;
    for (let i = 0; i < 200; i++) {
      const g = animalGood(undefined as never, d);
      expect(g, 'a name').toBeDefined();
      expect(names.has(g!)).toBe(true);
      seen.add(g!);
    }
    expect(seen.size).toBe(names.size);
  });

  it('a gathering or crafting Traveler says a state.animals line, one without that focus never does', () => {
    for (const seed of stagedSeeds()) {
      const a = animalLines(seed, true);
      expect(a.cast, `seed ${seed} has gatherers`).toBeGreaterThan(0);
      expect(a.lines.length, `seed ${seed}`).toBeGreaterThan(0);
      const b = animalLines(seed, false);
      expect(
        b.lines.map((l) => l.template),
        `seed ${seed}, no focus`,
      ).toEqual([]);
    }
  });
});
