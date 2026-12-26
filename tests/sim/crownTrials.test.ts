import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS } from '../support/content';
import { TIME } from '../../src/content/balance/time';
import { CROWN_TRIALS } from '../../src/content/skills/crownTrials';
import {
  rankTrialButton,
  rankTrialId,
  type RankTrial,
} from '../../src/content/skills/whisperwoodTrials';
import { trialKey } from '../../src/content/skills';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import type { SimEvent } from '../../src/sim/kernel/events';
import { trialPassed } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { mapSystem } from '../../src/sim/systems/map';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { trialsSystem } from '../../src/sim/systems/trials';
import { dayPhase } from '../../src/sim/time';
import { TAMEABLES } from '../../src/content/taming';

const OPEN = { solidAt: (): number => 0 };

function world(giver: string): { s: SimState; me: number } {
  const s = createDemoState(9, 0, 'slice');
  s.world = OPEN;
  s.region = 'crown';
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  spawnNpc(s, giver, 21, 20);
  mapSystem(s);
  s.events.list.length = 0;
  return { s, me };
}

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

const passed = (s: SimState, me: number, t: RankTrial): boolean =>
  trialPassed(s.entities.comps.skills[me]!, t.skill, t.threshold);

function offer(s: SimState, me: number, t: RankTrial): void {
  const tests = DIALOGUES[t.giver]!.nodes['rq_tests']!;
  const at = tests.choices!.findIndex((c) => c.text === rankTrialButton(t));
  expect(at, 'the giver offers it').toBeGreaterThanOrEqual(0);
  stepWorld(s, me, { commands: [{ type: 'talk', npc: t.giver, node: 'rq_tests', choice: at }] });
}

describe('Crown rank 75 Trials (POW-M9-08)', () => {
  it('has six, all at rank 75', () => {
    expect(CROWN_TRIALS).toHaveLength(6);
    for (const t of CROWN_TRIALS) expect(t.threshold, t.skill).toBe(75);
  });

  it('is not offered before the rank 50 one is passed', () => {
    for (const t of CROWN_TRIALS) {
      const { s, me } = world(t.giver);
      offer(s, me, t);
      expect(s.entities.comps.skills[me]!.offered).not.toContain(rankTrialId(t));
    }
  });

  for (const t of CROWN_TRIALS) {
    const id = rankTrialId(t);
    it(`${id}: offered by ${NPCS[t.giver]!.name}, and passed by what it asks`, () => {
      const { s, me } = world(t.giver);
      s.entities.comps.skills[me]!.passed.push(trialKey(t.skill, 50));
      offer(s, me, t);
      expect(s.entities.comps.skills[me]!.offered, 'offered').toContain(id);
      expect(passed(s, me, t)).toBe(false);

      const o = t.objective;
      if (o.kind === 'gather') {
        const tag = o.tag ?? 'mining';
        const item = o.item ?? 'item.iron_ore';
        if (o.phases) {
          s.worldTick = tickAt('day');
          for (let i = 0; i < o.count; i++)
            feed(s, { type: 'gathered', id: me, tag, item, tier: 2, qty: 1 });
          expect(passed(s, me, t), 'at noon').toBe(false);
          s.worldTick = tickAt(o.phases[0]!);
        }
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'gathered', id: me, tag, item, tier: 2, qty: 1 });
        }
      } else if (o.kind === 'defeat') {
        const tag = o.only?.weapon ?? o.only?.element ?? 'blades';
        if (o.phases) s.worldTick = tickAt(o.phases[0]!);
        const kill = (tg: string): SimEvent => {
          const foe = spawnEnemy(s, o.creature!, 400, 300);
          s.entities.comps.fighter[foe]!.state = 'dead';
          return {
            type: 'damageDealt',
            src: me,
            dst: foe,
            amount: 3,
            crit: false,
            bonus: false,
            heavy: false,
            tag: tg,
          };
        };
        for (let i = 0; i < o.count; i++) feed(s, kill('wrong'));
        expect(passed(s, me, t), 'the wrong weapon').toBe(false);
        if (o.untouched) {
          for (let i = 0; i < o.count - 1; i++) feed(s, kill(tag));
          const foe = spawnEnemy(s, o.creature!, 400, 300);
          const hit: SimEvent = {
            type: 'damageDealt',
            src: foe,
            dst: me,
            amount: 3,
            crit: false,
            bonus: false,
            heavy: false,
            tag: 'bite',
          };
          feed(s, hit);
          feed(s, kill(tag));
          expect(passed(s, me, t), 'a hit taken starts the count over').toBe(false);
        }
        // After a hit taken, one kill already stands in the new count.
        for (let i = o.untouched ? 1 : 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, kill(tag));
        }
      } else if (o.kind === 'perform' && o.action === 'parry') {
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'parried', who: me, src: 1 });
        }
      } else if (o.kind === 'lead') {
        const fight = (foes: number, members: number, downed: number): SimEvent => ({
          type: 'ledFight',
          who: me,
          foes,
          members,
          downed,
        });
        feed(s, fight(o.foes! - 1, o.members!, 0));
        feed(s, fight(o.foes!, o.members! - 1, 0));
        feed(s, fight(o.foes! + 4, o.members!, 1));
        expect(passed(s, me, t), 'too few, or somebody fell').toBe(false);
        for (let i = 0; i < o.count; i++) feed(s, fight(o.foes!, o.members!, 0));
      } else if (o.kind === 'tame') {
        const kinds = new Map<string, string>();
        for (const [kind, x] of Object.entries(TAMEABLES))
          if (!kinds.has(x.cond.kind)) kinds.set(x.cond.kind, kind);
        const list = [...kinds.values()];
        expect(list.length, 'there are that many askings').toBeGreaterThanOrEqual(o.conditions);
        feed(s, { type: 'tamed', who: me, kind: list[0]!, companion: 1 });
        for (const kind of list.slice(0, o.conditions - 1))
          feed(s, { type: 'tamed', who: me, kind, companion: 1 });
        expect(passed(s, me, t), 'one asking short').toBe(false);
        feed(s, { type: 'tamed', who: me, kind: list[o.conditions - 1]!, companion: 1 });
      } else throw new Error(`unhandled objective ${o.kind}`);
      expect(passed(s, me, t), 'passed').toBe(true);
    });
  }
});
