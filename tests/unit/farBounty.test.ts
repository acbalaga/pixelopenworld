import { describe, expect, it } from 'vitest';
import { FAR_BOUNTY as B } from '../../src/content/balance/unwritten';
import { REQUEST_BALANCE as RB } from '../../src/content/balance/requests';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { validateSave } from '../../src/save/integrity';
import { bountiesOf } from '../../src/sim/far/bounty';
import { getComp, query } from '../../src/sim/kernel/entities';
import { jobsInHand, startRequest, turnIn } from '../../src/sim/systems/requests';
import { titleOf } from '../../src/sim/requestGen';
import { objectiveText } from '../../src/sim/requestLog';
import { createDemoState } from '../../src/sim/state';
import { farDistance, farTier } from '../../src/sim/world/far/place';
import { outpostById } from '../../src/sim/world/far/outposts';
import { stoneKey } from '../../src/content/world/waystones';
import { fill } from '../../src/shared/text';
import { REQUEST_STRINGS } from '../../src/content/strings/requests';
import { FarBot } from '../support/farBot';
import { plainFor } from '../support/saves';

const BOARDS = Object.keys(B.boards);
const askOf = (d: { askKey: string; vars?: Record<string, string | number> }): string =>
  fill(REQUEST_STRINGS[d.askKey]!, d.vars ?? {});

describe('bounties (POW-M11-08)', () => {
  it('are three a day on each of three boards, near, far and further', () => {
    const s = createDemoState(5, 0, 'slice');
    const said = new Set<string>();
    for (const board of BOARDS)
      for (let day = 0; day < 12; day++) {
        const all = bountiesOf(s, board, day);
        expect(all, `${board} on ${day}`).toHaveLength(3);
        all.forEach((d, k) => {
          const h = d.hunt!;
          const [cx, cy] = [Math.floor(h.x / 32), Math.floor(h.y / 32)];
          const [lo, hi] = B.reach[k]!;
          expect(farDistance(cx, cy)).toBeGreaterThanOrEqual(lo);
          expect(farDistance(cx, cy)).toBeLessThan(hi);
          expect(d.reward.coin).toBe(B.coin[farTier(cx, cy)]);
          expect(titleOf(d).length).toBeLessThanOrEqual(RB.titleMax);
          expect(askOf(d)).not.toMatch(/[{}]|undefined/);
          said.add(titleOf(d));
        });
        // The same save and day post the same three.
        expect(bountiesOf(s, board, day)).toEqual(all);
      }
    expect(said.size).toBeGreaterThan(50);
    expect(bountiesOf(s, 'board.square', 3)).toEqual([]);
  });

  it('are told from the nearest Waystone that was mended', () => {
    const s = createDemoState(5, 0, 'slice');
    const was = bountiesOf(s, 'board.stiltwater', 4).map(askOf);
    expect(was[0]).toMatch(/of the way out past Peatcut/);
    for (let x = -4; x <= 1; x++)
      for (let y = -3; y <= 9; y++) {
        const o = outpostById(`o.${x},${y}`);
        if (o) s.map.waystones.push(stoneKey(UNWRITTEN, o.id));
      }
    for (const t of bountiesOf(s, 'board.stiltwater', 4).map(askOf))
      expect(t).not.toMatch(/Peatcut/);
  });

  it('put the creature there, count that one alone, pay, and leave a clean save', () => {
    const demo = createDemoState(5, 0, 'slice');
    const d = bountiesOf(demo, 'board.highhearth', 2)[0]!;
    const step = d.solutions[0]!.steps[0]!;
    if (step.kind !== 'defeat') throw new Error('not a hunt');
    const bot = new (class extends FarBot {
      override spares(): boolean {
        return true;
      }
    })({ x: d.hunt!.x + 90, y: d.hunt!.y });
    expect(startRequest(bot.s, bot.me, d)).toBe(true);
    expect(jobsInHand(bot.s, bot.me)).toBe(1);
    expect(objectiveText(step).startsWith('Defeat')).toBe(true);
    bot.move({ x: d.hunt!.x, y: d.hunt!.y });
    const rec = getComp(bot.s.entities, bot.me, 'journal')!.requests[d.id]!;
    const near = (twist: boolean): number | undefined =>
      query(bot.s.entities, 'ai').find((id) => {
        const ai = getComp(bot.s.entities, id, 'ai')!;
        return (
          ai.creature === step.creature && !!ai.twists?.includes(step.twist as never) === twist
        );
      });
    const id = near(true);
    expect(id).toBeDefined();
    expect(rec.state).toBe('active');
    // One blow away, and right in front of whoever holds the sword.
    for (let i = 0; i < 90 && rec.state === 'active'; i++) {
      const p = getComp(bot.s.entities, bot.me, 'pos')!;
      if (bot.s.entities.alive[id!]) {
        getComp(bot.s.entities, id!, 'pools')!.hp = 1;
        getComp(bot.s.entities, id!, 'fighter')!.invuln = 0;
        Object.assign(getComp(bot.s.entities, id!, 'pos')!, { x: p.x, y: p.y + 12 * 256 });
      }
      getComp(bot.s.entities, bot.me, 'avatar')!.facing = 4;
      bot.tick();
    }
    expect(rec.state).toBe('ready');
    expect(turnIn(bot.s, bot.me, d.id)).toBe(true);
    expect(bot.s.ledger.requestRewards).toEqual({ bounties: 1, bountyCoin: d.reward.coin });
    bot.s.tick = 5400;
    const reasons = (): string =>
      validateSave(plainFor(bot.s))
        .reasons.map((r) => `${r.code} ${r.detail}`)
        .join();
    expect(reasons()).toBe('');
    rec.gen!.reward.coin = 9000;
    expect(reasons()).toMatch(/REQUEST_STATE/);
    rec.gen!.reward.coin = d.reward.coin;
    bot.s.ledger.requestRewards.bounties = 900;
    expect(reasons()).toMatch(/bounties 900/);
  });
});
