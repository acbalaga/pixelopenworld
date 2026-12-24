import { describe, expect, it } from 'vitest';
import { TIME } from '../../src/content/balance/time';
import { ROOST_LEAVES } from '../../src/content/regions/ironvale/roamers';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { feedCreature, feedTarget } from '../../src/sim/creatureFeed';
import { getComp } from '../../src/sim/kernel/entities';
import { dirStep } from '../../src/sim/kernel/fixed';
import { addItem } from '../../src/sim/items';
import { createDemoState, type SimState } from '../../src/sim/state';
import { dayPhase, minuteOfDay } from '../../src/sim/time';
import '../support/content';

/**
 * Cinderwing can be calmed with Taming 30 and a whole roast while it roosts (POW-M8-08 part A,
 * regions/04-ironvale section 8): dusk to dawn, and it then stays calm the rest of the roost.
 */

function rig(phase: 'day' | 'night', taming: number): { s: SimState; me: number; drake: number } {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y);
  let t = 0;
  while (dayPhase(t) !== phase) t += 300;
  s.worldTick = t;
  s.entities.comps.skills[me]!.points['skill.taming'] = taming;
  addItem(s.entities.comps.inventory[me]!, 'item.whole_roast', 2);
  addItem(s.entities.comps.inventory[me]!, 'item.raw_meat', 2);
  const a = s.entities.comps.avatar[me]!;
  const p = s.entities.comps.pos[me]!;
  const d = dirStep(a.facing);
  const drake = spawnCreature(
    s,
    'creature.cinderwing',
    Math.round(p.x / 256 + d.x * 20),
    Math.round(p.y / 256 + d.y * 20),
  );
  return { s, me, drake };
}

const slotOf = (s: SimState, me: number, item: string): number =>
  s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === item);

describe('calming Cinderwing on its roost', () => {
  it('takes a whole roast at night from a Taming 30 hand and stays calm the rest of the roost', () => {
    const { s, me, drake } = rig('night', 30);
    expect(feedTarget(s, me, 'item.whole_roast')).toBe(drake);
    expect(feedCreature(s, me, slotOf(s, me, 'item.whole_roast'))).toBe(true);
    const ai = getComp(s.entities, drake, 'ai')!;
    // Calm until it leaves the roost at the end of dawn, however late in the night it was fed.
    expect(minuteOfDay(ai.calmUntil!)).toBeCloseTo(ROOST_LEAVES, 5);
    expect(ai.calmUntil! - s.worldTick).toBeLessThanOrEqual(16 * TIME.ticksPerMinute);
    expect(s.entities.comps.inventory[me]!.slots[slotOf(s, me, 'item.whole_roast')]?.qty).toBe(1);
  });

  it('fed in the last minutes of dawn, is calm only until it sets off', () => {
    const { s, me, drake } = rig('night', 30);
    // Move the clock to a minute before it leaves the roost, still in the dawn it takes food in.
    while (Math.abs(minuteOfDay(s.worldTick) - (ROOST_LEAVES - 1)) > 0.01) s.worldTick += 30;
    expect(feedCreature(s, me, slotOf(s, me, 'item.whole_roast'))).toBe(true);
    const ai = getComp(s.entities, drake, 'ai')!;
    expect(ai.calmUntil! - s.worldTick).toBeLessThanOrEqual(TIME.ticksPerMinute + 1);
  });

  it('refuses a hand under Taming 30, the day, and any other food', () => {
    const low = rig('night', 29);
    expect(feedTarget(low.s, low.me, 'item.whole_roast')).toBeNull();
    const day = rig('day', 30);
    expect(feedTarget(day.s, day.me, 'item.whole_roast')).toBeNull();
    const meat = rig('night', 30);
    expect(feedTarget(meat.s, meat.me, 'item.raw_meat')).toBeNull();
  });
});

describe('calming Gulper out on the bog (POW-M9-02, regions/05 section 8)', () => {
  const frog = (phase: 'day' | 'night', taming: number): ReturnType<typeof rig> => {
    const r = rig(phase, taming);
    addItem(r.s.entities.comps.inventory[r.me]!, 'item.candlefly_jar', 1);
    const p = r.s.entities.comps.pos[r.drake]!;
    p.x -= 1_000_000;
    const at = r.s.entities.comps.pos[r.me]!;
    const d = dirStep(r.s.entities.comps.avatar[r.me]!.facing);
    const drake = spawnCreature(
      r.s,
      'creature.gulper',
      Math.round(at.x / 256 + d.x * 20),
      Math.round(at.y / 256 + d.y * 20),
    );
    return { ...r, drake };
  };

  it('takes a jar of Candleflies after dark from a Taming 50 hand, and is calm until dawn is over', () => {
    const { s, me, drake } = frog('night', 50);
    expect(feedCreature(s, me, slotOf(s, me, 'item.candlefly_jar'))).toBe(true);
    expect(minuteOfDay(getComp(s.entities, drake, 'ai')!.calmUntil!)).toBeCloseTo(4, 5);
  });

  it('refuses a lesser hand, and the day', () => {
    const low = frog('night', 49);
    expect(feedTarget(low.s, low.me, 'item.candlefly_jar')).toBeNull();
    const day = frog('day', 50);
    expect(feedTarget(day.s, day.me, 'item.candlefly_jar')).toBeNull();
  });
});

describe('calming Underwhite out under the snow (POW-M9-04, regions/06 section 8)', () => {
  const pike = (phase: 'day' | 'night', taming: number): ReturnType<typeof rig> => {
    const r = rig(phase, taming);
    addItem(r.s.entities.comps.inventory[r.me]!, 'item.frozen_fish', 1);
    const p = r.s.entities.comps.pos[r.drake]!;
    p.x -= 1_000_000;
    const at = r.s.entities.comps.pos[r.me]!;
    const d = dirStep(r.s.entities.comps.avatar[r.me]!.facing);
    const drake = spawnCreature(
      r.s,
      'creature.underwhite',
      Math.round(at.x / 256 + d.x * 20),
      Math.round(at.y / 256 + d.y * 20),
    );
    return { ...r, drake };
  };

  it('takes a frozen fish after dark from a Taming 50 hand, and is calm until dawn is over', () => {
    const { s, me, drake } = pike('night', 50);
    expect(feedCreature(s, me, slotOf(s, me, 'item.frozen_fish'))).toBe(true);
    expect(minuteOfDay(getComp(s.entities, drake, 'ai')!.calmUntil!)).toBeCloseTo(4, 5);
  });

  it('refuses a lesser hand, and the day', () => {
    const low = pike('night', 49);
    expect(feedTarget(low.s, low.me, 'item.frozen_fish')).toBeNull();
    const day = pike('day', 50);
    expect(feedTarget(day.s, day.me, 'item.frozen_fish')).toBeNull();
  });
});
