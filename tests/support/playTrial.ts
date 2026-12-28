import { expect } from 'vitest';
import { TIME } from '../../src/content/balance/time';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import type { TrialDef } from '../../src/content/skills/types';
import { TAMEABLES } from '../../src/content/taming';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import type { SimEvent } from '../../src/sim/kernel/events';
import { trialPassed } from '../../src/sim/skills';
import type { SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { trialsSystem } from '../../src/sim/systems/trials';
import { dayPhase } from '../../src/sim/time';

/**
 * Plays an offered Trial of any kind the way a player would, as the events the sim sends: first what does
 * not count (the wrong weapon, too plain a piece, one short), then what does. Checks each on the way, and
 * that it is passed at the end.
 */

function feed(s: SimState, ...evs: SimEvent[]): void {
  s.tick++;
  s.events.list.length = 0;
  s.events.list.push(...evs);
  trialsSystem(s);
}

const tickAt = (phase: string): number => {
  for (let t = 0; t < 48 * TIME.ticksPerMinute; t += TIME.ticksPerMinute)
    if (dayPhase(t) === phase) return t;
  throw new Error(phase);
};

export function playTrial(s: SimState, me: number, t: TrialDef): void {
  const passed = (): boolean => trialPassed(s.entities.comps.skills[me]!, t.skill, t.threshold);
  const not = (why: string): void => expect(passed(), `${t.id}: ${why}`).toBe(false);
  /** Feeds `n` of an event, which must be exactly enough. */
  const run = (n: number, one: (i: number) => SimEvent): void => {
    for (let i = 0; i < n; i++) {
      not(`after ${i}`);
      feed(s, one(i));
    }
  };
  const o = t.objective;
  not('before anything');
  // The wrong hour never counts.
  const hour = (some: () => void): void => {
    if (!('phases' in o) || !o.phases) return;
    s.worldTick = tickAt(o.phases.includes('day') ? 'night' : 'day');
    some();
    not('at the wrong hour');
    s.worldTick = tickAt(o.phases[0]!);
  };

  if (o.kind === 'gather') {
    const one = (): SimEvent => ({
      type: 'gathered',
      id: me,
      tag: o.tag ?? 'x',
      item: o.item ?? 'item.iron_ore',
      tier: 2,
      qty: 1,
    });
    hour(() => run(o.count, one));
    run(o.count, one);
  } else if (o.kind === 'defeat') {
    const hit = (src: number, dst: number, tag: string): SimEvent => ({
      type: 'damageDealt',
      src,
      dst,
      amount: 3,
      crit: false,
      bonus: false,
      heavy: false,
      tag,
    });
    const kill = (tag: string): SimEvent => {
      const foe = spawnEnemy(s, o.creature!, 400, 300);
      s.entities.comps.fighter[foe]!.state = 'dead';
      return hit(me, foe, tag);
    };
    const tag = o.only?.weapon ?? o.only?.element ?? 'blades';
    hour(() => run(o.count, () => kill(tag)));
    if (o.only) {
      run(o.count, () => kill('wrong'));
      not('with the wrong weapon');
    }
    if (o.untouched) {
      run(o.count - 1, () => kill(tag));
      feed(s, hit(spawnEnemy(s, o.creature!, 400, 300), me, 'bite'));
    }
    run(o.count, () => kill(tag));
  } else if (o.kind === 'craft') {
    const crafted = (quality: number): SimEvent => ({
      type: 'crafted',
      id: me,
      tag: 'x',
      recipe: o.recipe,
      tier: 2,
      item: 'item.x',
      qty: 1,
      quality: quality as 0,
      source: 'manual',
    });
    if (o.minQuality > 0) feed(s, crafted(o.minQuality - 1));
    run(1, () => crafted(o.minQuality));
  } else if (o.kind === 'reach') {
    feed(s, { type: 'roomChanged', who: me, from: 'x', to: o.room });
    not('without starting at the start');
    spawnFixture(s, o.from, 20, 21);
    feed(s);
    run(1, () => ({ type: 'roomChanged', who: me, from: 'x', to: o.room }));
  } else if (o.kind === 'tend') {
    const goods = (kind: string, hearts: number): SimEvent => ({
      type: 'goodsCollected',
      who: me,
      pen: 0,
      kind,
      qty: 1,
      hearts,
    });
    for (let i = 0; i < o.kinds; i++) feed(s, goods(`k${i}`, o.minHearts - 1));
    run(o.kinds, (i) => goods(`k${i}`, o.minHearts));
  } else if (o.kind === 'harvest') {
    const crop = (name: string, quality: number): SimEvent => ({
      type: 'harvested',
      who: me,
      plot: 0,
      crop: name,
      item: `item.${name}`,
      qty: 1,
      quality,
      tier: 1,
    });
    for (let i = 0; i < 3; i++) feed(s, crop('crop.0', o.minQuality));
    for (let i = 1; i < o.distinct - 1; i++) feed(s, crop(`crop.${i}`, 0));
    run(1, () => crop('crop.last', 0));
  } else if (o.kind === 'read') {
    run(o.count, (i) => ({
      type: 'tabletRead',
      id: spawnFixture(s, o.fixtures[i]!, 30 + i * 2, 21),
      who: me,
    }));
  } else if (o.kind === 'use') {
    const spot = (i: number): SimEvent => ({
      type: 'fixtureUsed',
      id: spawnFixture(s, o.fixture, 30 + i * 2, 21),
      who: me,
      kind: o.fixture,
    });
    hour(() => run(o.count, spot));
    if (o.withinTicks !== undefined) {
      run(o.count - 1, spot);
      s.tick += o.withinTicks + 1;
      feed(s, spot(o.count - 1));
      not('too slow');
      run(o.count - 1, spot);
    } else run(o.count, spot);
  } else if (o.kind === 'explore') {
    feed(s, { type: 'revealed', who: me, blocks: o.blocks - 1 });
    run(1, () => ({ type: 'revealed', who: me, blocks: 1 }));
  } else if (o.kind === 'lead') {
    const fight = (foes: number, members: number, downed: number): SimEvent => ({
      type: 'ledFight',
      who: me,
      foes,
      members,
      downed,
    });
    for (let i = 0; i < o.count; i++) {
      feed(s, fight(o.foes! - 1, o.members!, 0), fight(o.foes!, o.members! - 1, 0));
      if (o.noneDown) feed(s, fight(o.foes! + 4, o.members!, 1));
    }
    run(o.count, () => fight(o.foes!, o.members!, 0));
  } else if (o.kind === 'tame') {
    const kinds = new Map<string, string>();
    for (const [kind, x] of Object.entries(TAMEABLES))
      if (!kinds.has(x.cond.kind)) kinds.set(x.cond.kind, kind);
    const list = [...kinds.values()];
    expect(list.length, 'there are that many askings').toBeGreaterThanOrEqual(o.conditions);
    for (let i = 0; i < 3; i++) feed(s, { type: 'tamed', who: me, kind: list[0]!, companion: 1 });
    run(o.conditions - 1, (i) => ({
      type: 'tamed',
      who: me,
      kind: list[i + 1]!,
      companion: 1,
    }));
  } else if (o.kind === 'perform') {
    // An attack counts as it starts, a song when it finishes, anything else when it is cast.
    const tech = o.technique ? TECHNIQUES[o.technique] : undefined;
    const one = (): SimEvent => {
      switch (o.action) {
        case 'parry':
          return { type: 'parried', who: me, src: 1 };
        case 'perfectDodge':
          return { type: 'perfectDodge', id: me, src: 1 };
        case 'haggle':
          return { type: 'haggleWon', who: me, shop: 'shop.orrin', item: 'item.rope', price: 3 };
        case 'sleepOutdoors':
          return { type: 'sleptOutdoors', who: me, wake: null };
        case 'technique':
          return tech!.attack
            ? { type: 'attackStarted', id: me, attack: tech!.attack }
            : tech!.channel
              ? { type: 'perform', who: me, technique: tech!.id }
              : { type: 'techniqueUsed', who: me, technique: tech!.id };
        default:
          throw new Error(`unhandled action ${o.action}`);
      }
    };
    hour(() => run(o.count, one));
    run(o.count, one);
  } else throw new Error(`unhandled objective ${o.kind}`);
  expect(passed(), `${t.id}: passed`).toBe(true);
}
