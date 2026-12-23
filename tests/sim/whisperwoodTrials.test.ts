import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PLACES } from '../support/content';
import { TIME } from '../../src/content/balance/time';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import {
  WHISPERWOOD_TRIALS,
  rankTrialButton,
  rankTrialId,
  type RankTrial,
} from '../../src/content/skills/whisperwoodTrials';
import { TAMEABLES } from '../../src/content/taming';
import { trialKey } from '../../src/content/skills';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { give } from '../../src/sim/items';
import type { SimEvent } from '../../src/sim/kernel/events';
import { trialPassed } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { mapSystem } from '../../src/sim/systems/map';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { trialsSystem } from '../../src/sim/systems/trials';
import { dayPhase } from '../../src/sim/time';

const OPEN = { solidAt: (): number => 0 };

function world(giver: string): { s: SimState; me: number } {
  const s = createDemoState(9, 0, 'slice');
  s.world = OPEN;
  s.region = 'whisperwood';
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

/** Offers the Trial through the giver's own test menu, as a player would. */
function offer(s: SimState, me: number, t: RankTrial): void {
  const tests = DIALOGUES[t.giver]!.nodes['rq_tests']!;
  const at = tests.choices!.findIndex((c) => c.text === rankTrialButton(t));
  expect(at, 'the giver offers it').toBeGreaterThanOrEqual(0);
  stepWorld(s, me, { commands: [{ type: 'talk', npc: t.giver, node: 'rq_tests', choice: at }] });
}

describe('Whisperwood rank 30 and 50 Trials (POW-M8-03C)', () => {
  it('a rank 50 Trial is not offered before the rank 30 one is passed', () => {
    const t50 = WHISPERWOOD_TRIALS.find((t) => t.threshold === 50)!;
    const { s, me } = world(t50.giver);
    offer(s, me, t50);
    expect(s.entities.comps.skills[me]!.offered).not.toContain(rankTrialId(t50));
  });

  for (const t of WHISPERWOOD_TRIALS) {
    const id = rankTrialId(t);
    it(`${id}: offered by ${NPCS[t.giver]!.name}, and passed by what it asks`, () => {
      const { s, me } = world(t.giver);
      if (t.threshold === 50) {
        // The rank 30 Trial of the same skill is behind them.
        s.entities.comps.skills[me]!.passed.push(trialKey(t.skill, 30));
      }
      offer(s, me, t);
      expect(s.entities.comps.skills[me]!.offered, 'offered').toContain(id);
      expect(passed(s, me, t)).toBe(false);

      const o = t.objective;
      if (o.kind === 'gather') {
        const tag = o.tag ?? 'foraging';
        const item = o.item ?? 'item.berry_red';
        if (o.phases) {
          // Outside the phases asked, nothing counts.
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
      } else if (o.kind === 'tame') {
        const kinds: string[] = [];
        const conds = new Set<string>();
        for (const [creature, def] of Object.entries(TAMEABLES))
          if (!conds.has(def.cond.kind) && kinds.length < o.conditions) {
            conds.add(def.cond.kind);
            kinds.push(creature);
          }
        expect(kinds).toHaveLength(o.conditions);
        const tamed = (kind: string): SimEvent => ({ type: 'tamed', who: me, kind, companion: 1 });
        feed(s, tamed(kinds[0]!));
        feed(s, tamed(kinds[0]!));
        for (const k of kinds.slice(1)) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, tamed(k));
        }
      } else if (o.kind === 'feed') {
        const fed = (kind: string): SimEvent => ({
          type: 'creatureFed',
          who: me,
          id: 1,
          kind,
          item: 'item.raw_meat',
        });
        feed(s, fed('creature.moss_deer'));
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, fed(o.creature!));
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
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, kill(tag));
        }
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
        feed(s, crafted(o.minQuality - 1));
        expect(passed(s, me, t), 'below the quality').toBe(false);
        feed(s, crafted(o.minQuality));
      } else if (o.kind === 'carry') {
        const rect = PLACES[o.place]!.spot!.rect;
        give(s, me, o.item, 1, 'start');
        const p = s.entities.comps.pos[me]!;
        const f = feetAt(rect.x + 1, rect.y + 1);
        p.x = f.x;
        p.y = f.y;
        s.worldTick = tickAt('day');
        feed(s);
        expect(passed(s, me, t), 'by day').toBe(false);
        s.worldTick = tickAt(o.phases![0]!);
        feed(s);
      } else if (o.kind === 'explore') {
        feed(s, { type: 'revealed', who: me, blocks: o.blocks - 1 });
        expect(passed(s, me, t)).toBe(false);
        feed(s, { type: 'revealed', who: me, blocks: 1 });
      } else if (o.kind === 'reach') {
        spawnFixture(s, o.from, 20, 21);
        feed(s);
        feed(s, { type: 'roomChanged', who: me, from: 'x', to: o.room });
      } else if (o.kind === 'perform' && o.action === 'technique') {
        const tech = TECHNIQUES[o.technique!]!;
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(
            s,
            tech.channel
              ? { type: 'perform', who: me, technique: o.technique! }
              : !tech.attack
                ? { type: 'techniqueUsed', who: me, technique: o.technique! }
                : { type: 'attackStarted', id: me, attack: tech.attack },
          );
        }
      } else if (o.kind === 'perform' && o.action === 'sleepOutdoors') {
        for (let i = 0; i < o.count; i++) {
          expect(passed(s, me, t)).toBe(false);
          feed(s, { type: 'sleptOutdoors', who: me, wake: null });
        }
      } else throw new Error(`unhandled objective ${o.kind}`);
      expect(passed(s, me, t), 'passed').toBe(true);
    });
  }
});
