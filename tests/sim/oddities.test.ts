import { describe, expect, it } from 'vitest';
import { CR_GUESTBOOK } from '../../src/content/pois/crownSingularSites';
import { NEW_STORIES, OLD_CHIPS, STORIES } from '../../src/content/chat/stories';
import { CLOCK_LINES, ODD } from '../../src/content/lore/oddities';
import { SHUT_ROOMS } from '../../src/content/world/shutRooms';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import type { Command } from '../../src/sim/kernel/commands';
import { allStill, answerKeeper, atRest, crowdShare, storyOpen } from '../../src/sim/oddities';
import { hasFound, loreFor, loreOf } from '../../src/sim/lore';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { DAY_TICKS } from '../../src/sim/time';
import { crowdOf, onlineCount } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { MIN_PER_DAY, sessionAt, sessionsFor } from '../../src/sim/travelers/schedule';

/** The quiet oddities, the last room, and a world gone quiet (POW-M10-06 and 08). */
const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
const EVENING = (MON + 2) * 86_400_000 + 20 * 3_600_000;

function world(seed = 5): { s: SimState; me: number; go: (n: number, c?: Command[]) => string[] } {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.clock = { nowMs: EVENING, epochMs: EVENING - 5 * 86_400_000, tzOffsetMin: 0 };
  const f = feetAt(192, 193);
  const me = createAvatar(s, f.x, f.y);
  return {
    s,
    me,
    go: (n, c = []) => {
      const seen: string[] = [];
      for (let i = 0; i < n; i++) {
        stepWorld(s, me, { commands: i === 0 ? c : [], worldTick: s.worldTick + 1 });
        seen.push(...s.events.list.map((e) => e.type));
      }
      return seen;
    },
  };
}

describe('those who keep odd hours (POW-M10-06)', () => {
  it('one of them has never been seen to leave, at any hour', () => {
    for (const seed of [1, 5, 9]) {
      expect(identitiesOf(seed)[ODD.mira.slot]!.handle).toBe('mira_');
      for (let h = 0; h < 48; h += 5) {
        const { s, go } = world(seed);
        s.clock!.nowMs = MON * 86_400_000 + h * 3_600_000;
        go(2);
        expect(crowdOf(s).online[ODD.mira.slot], `seed ${seed}, hour ${h}`).toBe(1);
      }
    }
  });

  it('three come on at the same minute every day, and say the same thing once a week', () => {
    for (const slot of ODD.clock.slots) {
      const t = identitiesOf(5)[slot]!;
      for (let d = 0; d < 14; d++) {
        const own = sessionsFor(5, t, MON + d);
        expect(own.some((s) => s.start === ODD.clock.start)).toBe(true);
        const line = sessionAt(5, t, (MON + d) * MIN_PER_DAY + ODD.clock.start + 1)?.line;
        // MON is a Monday, and 0 is Sunday.
        expect(line !== undefined, `slot ${slot} day ${d}`).toBe(
          CLOCK_LINES[slot]!.weekday === (d + 1) % 7,
        );
      }
    }
    for (const t of identitiesOf(5).filter((x) => !ODD.clock.slots.includes(x.slot as 7)))
      expect(sessionsFor(5, t, MON).some((s) => s.line !== undefined)).toBe(false);
  });

  it('stands still only while "maintenance" begins', () => {
    const { s, go } = world();
    go(3);
    expect(allStill(s)).toBe(false);
    s.worldEvents!.stillFrom = s.tick;
    expect(allStill(s)).toBe(true);
    s.tick += ODD.still.ticks;
    expect(allStill(s)).toBe(false);
  });

  it('keeps the guest book and the counter as seen, once each, and only when looked at', () => {
    for (const [kind, id] of [
      [CR_GUESTBOOK, 's_guest'],
      ['fixture.uc_counter', 's_count'],
    ] as const) {
      const { s, go } = world();
      s.world = { solidAt: () => 0 };
      spawnFixture(s, kind, 192, 194);
      go(3);
      expect(hasFound(s, id), `${id} before`).toBe(false);
      const seen = [...go(2, [{ type: 'interact' }]), ...go(20, [{ type: 'interact' }])];
      expect(hasFound(s, id), id).toBe(true);
      expect(seen.filter((t) => t === 'loreFound')).toHaveLength(1);
    }
  });

  it('a story is told again after a good while, and never sooner', () => {
    const { s } = world();
    expect(storyOpen(s, 4)).toBe(true);
    loreFor(s).told[4] = 0;
    expect(storyOpen(s, 4)).toBe(false);
    s.worldTick = ODD.storyAgainDays * DAY_TICKS;
    expect(storyOpen(s, 4)).toBe(true);
  });

  it('has words that give nothing away', () => {
    const all = [
      ...STORIES,
      ...NEW_STORIES,
      ...OLD_CHIPS.flatMap((c) => [c.say, c.answer]),
      ...Object.values(CLOCK_LINES).map((c) => c.text),
    ];
    expect(new Set(all).size).toBe(all.length);
    for (const t of all) {
      expect(t).not.toMatch(/[\u2013\u2014]/);
      expect(t).not.toMatch(/\b(echo(es)?|keeper|simulat|server|npc|bot|ai)\b/i);
    }
  });
});

describe('the last room (POW-M10-08)', () => {
  const inside = (w: ReturnType<typeof world>): void => {
    const room = SHUT_ROOMS.find((r) => r.id === 'room.shut_8')!;
    w.s.region = 'undercroft';
    const f = feetAt(Math.floor((room.x0 + room.x1) / 2), Math.floor((room.y0 + room.y1) / 2));
    Object.assign(w.s.entities.comps.pos[w.me]!, f);
  };

  it('hears an answer only from someone standing in it', () => {
    const w = world();
    answerKeeper(w.s, w.me, 'rest');
    expect(loreOf(w.s).keeper).toBeUndefined();
    inside(w);
    answerKeeper(w.s, w.me, 'rest');
    expect(loreOf(w.s).keeper).toMatchObject({ answer: 'rest', from: 1 });
  });

  it('lets the world go quiet over some days, and fills it again when asked', () => {
    const w = world();
    inside(w);
    const shares = (): number[] =>
      Array.from({ length: ODD.restDays + 1 }, (_, d) => {
        w.s.worldTick = start + d * DAY_TICKS;
        return crowdShare(w.s);
      });
    let start = w.s.worldTick;
    answerKeeper(w.s, w.me, 'rest');
    const down = shares();
    expect(down[0]).toBeCloseTo(1);
    for (let i = 1; i < down.length; i++) expect(down[i]!).toBeLessThan(down[i - 1]!);
    expect(down.at(-1)).toBe(0);
    // The one on the pier is the last to go.
    w.s.worldTick = start + (ODD.restDays - 0.1) * DAY_TICKS;
    expect(atRest(w.s, ODD.mira.slot)).toBe(false);
    w.s.worldTick = start + ODD.restDays * DAY_TICKS;
    for (let slot = 0; slot < 240; slot++) expect(atRest(w.s, slot)).toBe(true);
    // Asked back, by the same door, everyone is back in a day.
    start = w.s.worldTick;
    answerKeeper(w.s, w.me, 'keep');
    expect(crowdShare(w.s)).toBe(0);
    w.s.worldTick = start + ODD.returnDays * DAY_TICKS;
    expect(crowdShare(w.s)).toBe(1);
    for (let slot = 0; slot < 240; slot++) expect(atRest(w.s, slot)).toBe(false);
  });

  it('starts from where things stand when an answer is changed half way', () => {
    const w = world();
    inside(w);
    answerKeeper(w.s, w.me, 'rest');
    w.s.worldTick += (ODD.restDays / 2) * DAY_TICKS;
    const half = crowdShare(w.s);
    expect(half).toBeCloseTo(0.5, 1);
    answerKeeper(w.s, w.me, 'keep');
    expect(crowdShare(w.s)).toBeCloseTo(half);
  });

  it('changes nobody for a player who was never asked', () => {
    const { s } = world();
    expect(crowdShare(s)).toBe(1);
    for (let slot = 0; slot < 240; slot++) expect(atRest(s, slot)).toBe(false);
  });

  it('a quiet world still runs, saves and loads: nobody on, nothing broken', () => {
    const w = world();
    w.go(60);
    expect(onlineCount(crowdOf(w.s))).toBeGreaterThan(17);
    loreFor(w.s).keeper = {
      answer: 'rest',
      day: w.s.worldTick / DAY_TICKS - ODD.restDays,
      from: 1,
    };
    // Whoever stands about finishes what they were at, and goes.
    w.go(1800);
    expect(onlineCount(crowdOf(w.s))).toBe(0);
    const back = deserializeState(serializeState(w.s));
    expect(crowdShare(back)).toBe(0);
    loreFor(w.s).keeper = {
      answer: 'keep',
      day: w.s.worldTick / DAY_TICKS - ODD.returnDays,
      from: 0,
    };
    w.go(300);
    expect(onlineCount(crowdOf(w.s))).toBeGreaterThan(17);
  }, 120_000);
});
