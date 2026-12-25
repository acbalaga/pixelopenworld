import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS } from '../support/content';
import { TIME } from '../../src/content/balance/time';
import { IRONVALE_TRIALS } from '../../src/content/skills/ironvaleTrials';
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
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { mapSystem } from '../../src/sim/systems/map';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { trialsSystem } from '../../src/sim/systems/trials';
import { dayPhase } from '../../src/sim/time';
import { RECIPES } from '../../src/content/items/recipes';
import { TECHNIQUES } from '../../src/content/combat/techniques';

const OPEN = { solidAt: (): number => 0 };

function world(giver: string): { s: SimState; me: number } {
  const s = createDemoState(9, 0, 'slice');
  s.world = OPEN;
  s.region = 'ironvale';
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

describe('Ironvale rank 30 and 50 Trials (POW-M8-08 part C1)', () => {
  it('has twelve rank 30 Trials and twelve rank 50 (eight added by POW-M8-09 part D, Leadership by POW-M9-08)', () => {
    expect(IRONVALE_TRIALS.filter((t) => t.threshold === 30)).toHaveLength(12);
    expect(IRONVALE_TRIALS.filter((t) => t.threshold === 50)).toHaveLength(12);
  });

  it('a rank 50 Trial is not offered before the rank 30 one is passed', () => {
    for (const t50 of IRONVALE_TRIALS.filter((t) => t.threshold === 50)) {
      const { s, me } = world(t50.giver);
      offer(s, me, t50);
      expect(s.entities.comps.skills[me]!.offered).not.toContain(rankTrialId(t50));
    }
  });

  for (const t of IRONVALE_TRIALS) {
    const id = rankTrialId(t);
    it(`${id}: offered by ${NPCS[t.giver]!.name}, and passed by what it asks`, () => {
      const { s, me } = world(t.giver);
      if (t.threshold === 50) s.entities.comps.skills[me]!.passed.push(trialKey(t.skill, 30));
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
      } else if (o.kind === 'craft') {
        expect(RECIPES[o.recipe], o.recipe).toBeDefined();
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
        feed(s, crafted(o.minQuality - 1));
        expect(passed(s, me, t), 'below the quality').toBe(false);
        feed(s, crafted(o.minQuality));
      } else if (o.kind === 'reach') {
        spawnFixture(s, o.from, 20, 21);
        feed(s);
        feed(s, { type: 'roomChanged', who: me, from: 'x', to: o.room });
      } else if (o.kind === 'perform' && o.action === 'haggle') {
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'haggleWon', who: me, shop: 'shop.orrin', item: 'item.rope', price: 3 });
        }
      } else if (o.kind === 'perform' && o.action === 'parry') {
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'parried', who: me, src: 1 });
        }
      } else if (o.kind === 'tend') {
        const goods = (kind: string, hearts: number): SimEvent => ({
          type: 'goodsCollected',
          who: me,
          pen: 0,
          kind,
          qty: 1,
          hearts,
        });
        feed(s, goods('a', o.minHearts - 1), goods('b', o.minHearts), goods('b', o.minHearts));
        expect(passed(s, me, t), 'one kind at the hearts asked').toBe(false);
        for (let i = 0; i < o.kinds; i++) feed(s, goods(`k${i}`, o.minHearts));
      } else if (o.kind === 'perform' && o.action === 'perfectDodge') {
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'perfectDodge', id: me, src: 1 });
        }
      } else if (o.kind === 'sell') {
        const crafted = Object.values(RECIPES).find((r) => r.result !== '')!.result;
        feed(s, {
          type: 'sold',
          who: me,
          item: crafted,
          qty: o.count - 1,
          coin: 1,
          haggled: false,
        });
        expect(passed(s, me, t)).toBe(false);
        feed(s, { type: 'sold', who: me, item: crafted, qty: 1, coin: 1, haggled: false });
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
        feed(s, crop('crop.a', 1), crop('crop.b', 0));
        expect(passed(s, me, t), 'two of three').toBe(false);
        feed(s, crop('crop.c', 0));
      } else if (o.kind === 'read') {
        o.fixtures.slice(0, o.count).forEach((kind, i) => {
          expect(passed(s, me, t)).toBe(false);
          const tablet = spawnFixture(s, kind, 30 + i * 2, 21);
          feed(s, { type: 'tabletRead', id: tablet, who: me });
        });
      } else if (o.kind === 'perform' && o.action === 'technique') {
        // An attack counts as it starts, a song when it finishes, anything else when it is cast.
        const tech = TECHNIQUES[o.technique!]!;
        const one = (): SimEvent =>
          tech.attack
            ? { type: 'attackStarted', id: me, attack: tech.attack }
            : tech.channel
              ? { type: 'perform', who: me, technique: tech.id }
              : { type: 'techniqueUsed', who: me, technique: tech.id };
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, one());
        }
      } else if (o.kind === 'lead') {
        // Somebody going down does not spoil these; a fight led is a fight led.
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t), `after ${i}`).toBe(false);
          feed(s, {
            type: 'ledFight',
            who: me,
            foes: o.foes ?? 1,
            members: o.members ?? 1,
            downed: o.noneDown ? 0 : 1,
          });
        }
      } else throw new Error(`unhandled objective ${o.kind}`);
      expect(passed(s, me, t), 'passed').toBe(true);
    });
  }
});
