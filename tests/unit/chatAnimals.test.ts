import { describe, expect, it } from 'vitest';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { ITEMS } from '../../src/content/items';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { SKILLS } from '../../src/content/skills';
import { TEMPLATES } from '../../src/content/chat/templates';
import { ANIMAL_TALK } from '../../src/content/chat/templates/animals';
import { createAvatar } from '../../src/sim/avatar';
import { animalGood, chatSystem } from '../../src/sim/chat/engine';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { travelersSystem } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { hold, stagedSeeds, type Cast } from '../support/stage';

/** The names of the eight goods, as the engine fills `{item}`. */
const GOODS = new Set(ANIMALS.map((a) => ITEM_STRINGS[ITEMS[a.good]!.nameKey]!));

const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);

function world(seed: number): SimState {
  const T0 = (MON + 2) * 86_400_000 + 20 * 3_600_000;
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  createAvatar(s, px(3000), px(3000), 'Fred');
  s.weatherOverride = 'clear';
  s.clock = { nowMs: T0, epochMs: T0 - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

/** True for a Traveler whose focus has a gathering or crafting skill (the engine's rule). */
function grows(seed: number, slot: number): boolean {
  const t = identitiesOf(seed)[slot]!;
  return t.focus.some((f) => {
    const fam = SKILLS[f]?.family;
    return fam === 'gathering' || fam === 'crafting';
  });
}

/** Minutes of staged chat run for each cast, and who spoke a pens line. */
const MINUTES = 300;
function penLines(seed: number, slots: readonly number[], minutes = MINUTES): number[] {
  const s = world(seed);
  const cast: Cast = { slots };
  const base = s.clock!.nowMs;
  const out: number[] = [];
  for (let m = 0; m < minutes; m++) {
    s.tick += 60;
    s.worldTick += 60;
    s.clock = { ...s.clock!, nowMs: base + m * 60_000 };
    s.events.list.length = 0;
    hold(s, cast);
    travelersSystem(s);
    chatSystem(s);
    for (const e of s.events.list)
      if (e.type === 'travelerSpoke' && e.template.startsWith('animals.pen.')) out.push(e.slot);
  }
  return out;
}

describe('animal talk (POW-M6-34)', () => {
  it('has eight templates with unique ids, in the mix the ticket asks for', () => {
    expect(ANIMAL_TALK).toHaveLength(8);
    expect(new Set(ANIMAL_TALK.map((t) => t.id)).size).toBe(8);
    const kinds = (k: string): number => ANIMAL_TALK.filter((t) => t.category === k).length;
    expect([kinds('banter'), kinds('trade'), kinds('question')]).toEqual([5, 2, 1]);
    expect(
      ANIMAL_TALK.filter((t) => t.text.some((x) => x.includes('{item}'))).length,
    ).toBeGreaterThanOrEqual(6);
    for (const t of ANIMAL_TALK) expect(TEMPLATES).toContain(t);
  });

  it('animalGood returns only the goods of the eight animals, and each of them', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const name = animalGood(() => (i + 0.5) / 200)!;
      expect(GOODS.has(name), name).toBe(true);
      seen.add(name);
    }
    expect([...seen].sort()).toEqual([...GOODS].sort());
  });

  it('a gathering or crafting Traveler talks about the pens, and nobody else does', () => {
    // Growers get ten times as long. The weight is 0.8 of about 17 among a grower's options, and a
    // cast of 40 says one to two hundred unprompted lines in 600 minutes, so a pens line comes along
    // every few hundred minutes.
    for (const seed of stagedSeeds()) {
      const all = identitiesOf(seed)
        .map((t) => t.slot)
        .filter((slot) => slot >= 24);
      const growers = all.filter((x) => grows(seed, x)).slice(0, 40);
      const others = all.filter((x) => !grows(seed, x)).slice(0, 40);
      const spoke = penLines(seed, growers, 10 * MINUTES);
      expect(
        spoke.length,
        `seed ${seed}: growers say it within ${10 * MINUTES} minutes`,
      ).toBeGreaterThan(0);
      for (const slot of spoke) expect(grows(seed, slot), `seed ${seed} slot ${slot}`).toBe(true);
      expect(penLines(seed, others), `seed ${seed}: non-growers never do`).toEqual([]);
    }
  });
});
