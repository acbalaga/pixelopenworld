import { describe, expect, it } from 'vitest';
import { RAID, RAID_REGIONS, SCHEDULES } from '../../src/content/balance/events';
import { GOALS } from '../../src/content/balance/guilds';
import { PLACE_SPOTS } from '../../src/content/regions/ironvale/people/placeSpots';
import { GUILD_STRINGS } from '../../src/content/strings/guild';
import { GUILDS } from '../../src/content/travelers/guilds';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateSave } from '../../src/save/integrity';
import { createAvatar } from '../../src/sim/avatar';
import {
  atOwnHall,
  contribute,
  currentGoals,
  goalsFor,
  hallOf,
  joinGuild,
} from '../../src/sim/guild';
import { addItem, countItem } from '../../src/sim/items';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { addRenown } from '../../src/sim/renown';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { localMinute } from '../../src/sim/travelers/schedule';
import { slotAt, worldEventsSystem } from '../../src/sim/worldEvents';
import { findAvatar } from '../../src/shared/summary';
import { plainFor } from '../support/saves';

/**
 * Ironvale's guild halls and their duties (POW-M8-08 part C1): the Iron Oath at Oathhold, whose
 * members on the muster ground get a share of an Ironvale raid on top of its pay, and the Brass
 * Union on Forge Street, whose weekly table holds quality commissions.
 */
function atHall(hall: string): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  spawnFixture(s, hall, 10, 10);
  const me = createAvatar(s, px(10 * 16 + 8), px(11 * 16 + 14));
  s.entities.comps.avatar[me]!.facing = 0;
  return { s, me };
}
const points = (s: SimState, me: number, skill: string, n: number): void => {
  s.entities.comps.skills[me]!.points[skill] = n;
};

describe('the Iron Oath hall (guild 1)', () => {
  it('is at Oathhold and joins by an Arms skill at 30 and Renown', () => {
    expect(GUILDS.find((g) => g.id === 1)!.hall).toBe('oathhold.hall');
    expect(FIXTURES['fixture.guild_hall_iron_oath']).toMatchObject({ type: 'guildHall', hall: 1 });
    expect(hallOf(1)).toBe(1);
    const { s, me } = atHall('fixture.guild_hall_iron_oath');
    points(s, me, 'skill.heavy_arms', 30);
    expect(joinGuild(s, me, 1)).toBe(false);
    addRenown(s, me, 'dawnmeadow', 20);
    expect(joinGuild(s, me, 1)).toBe(true);
    expect(atOwnHall(s, me)).toBe(true);
  });
});

describe('the Brass Union hall (guild 2)', () => {
  it('is on Forge Street and joins by any craft at 25', () => {
    expect(GUILDS.find((g) => g.id === 2)!.hall).toBe('anvilrest.brass_union_hall');
    expect(FIXTURES['fixture.guild_hall_brass_union']).toMatchObject({
      type: 'guildHall',
      hall: 2,
    });
    const { s, me } = atHall('fixture.guild_hall_brass_union');
    points(s, me, 'skill.tinkering', 24);
    expect(joinGuild(s, me, 2)).toBe(false);
    points(s, me, 'skill.tinkering', 25);
    expect(joinGuild(s, me, 2)).toBe(true);
    expect(atOwnHall(s, me)).toBe(true);
  });

  it('keeps at least two quality commissions in its weekly table', () => {
    const q = GOALS[2]!.filter((g) => g.kind === 'give' && (g.minQuality ?? 0) > 0);
    expect(q.length).toBeGreaterThanOrEqual(2);
    expect(GUILD_STRINGS.goalGiveQuality).toContain('{quality}');
  });

  it('refuses a piece under the commission quality and takes one at it', () => {
    const { s, me } = atHall('fixture.guild_hall_brass_union');
    points(s, me, 'skill.tinkering', 25);
    joinGuild(s, me, 2);
    // A week whose goals hold a quality commission.
    let week = 0;
    while (!goalsFor(s.seed, 2, week).some((g) => (g.minQuality ?? 0) > 0)) week++;
    s.guild.week = week;
    const i = currentGoals(s).findIndex((x) => (x.def.minQuality ?? 0) > 0);
    const goal = currentGoals(s)[i]!.def;
    const inv = s.entities.comps.inventory[me]!;
    addItem(inv, goal.thing, goal.qty);
    s.events.list.length = 0;
    expect(contribute(s, me, i)).toBe(0);
    expect(countItem(inv, goal.thing)).toBe(goal.qty);
    expect(s.events.list.some((e) => e.type === 'guildGoalRefused')).toBe(true);
    addItem(inv, goal.thing, goal.qty, { q: goal.minQuality ?? 1 });
    expect(contribute(s, me, i)).toBe(goal.qty);
    // The Common pieces stay in the bag; the Fine ones went.
    expect(countItem(inv, goal.thing)).toBe(goal.qty);
    expect(countItem(inv, goal.thing, goal.minQuality)).toBe(0);
  });
});

describe('the Iron Oath muster in Ironvale', () => {
  const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
  const DAY = 86_400_000;
  const T0 = (MON + 1) * DAY + 20 * 3_600_000;
  const muster = PLACE_SPOTS[RAID_REGIONS.ironvale!.muster]!.rect;
  const onMuster = { x: (muster.x + muster.w / 2) * 16, y: (muster.y + muster.h / 2) * 16 + 8 };

  function advance(s: SimState, minutes: number, seen?: (e: SimEvent) => void): void {
    for (let i = 0; i < minutes; i++) {
      s.clock = { ...s.clock!, nowMs: s.clock!.nowMs + 60_000 };
      s.tick += 60;
      s.worldTick += 60;
      s.events.list.length = 0;
      worldEventsSystem(s);
      if (seen) for (const e of s.events.list) seen(e);
    }
  }

  /** In Ironvale on the muster ground, just as a raid starts. */
  function raidStart(seed: number, member: boolean): SimState {
    const s = createDemoState(seed, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    s.region = 'ironvale';
    s.weatherOverride = 'clear';
    createAvatar(s, px(onMuster.x), px(onMuster.y));
    s.clock = { nowMs: T0, epochMs: T0 - 5 * DAY, tzOffsetMin: 0 };
    if (member) s.guild.id = RAID.firstGuild;
    advance(s, 1);
    const now = localMinute(s.clock.nowMs, 0);
    const sl = slotAt(s.seed, 'raid', now)!;
    const target = sl.start + SCHEDULES.raid!.period;
    s.clock = { ...s.clock, nowMs: s.clock.nowMs + (target - now - 1) * 60_000 };
    advance(s, 2);
    return s;
  }

  /** Musters (or not), then walks to the site and brings the boss down with half its Health. */
  function run(
    member: boolean,
    reload = false,
  ): { s: SimState; mustered: boolean; paid: number[] } {
    const s = raidStart(17, member);
    let ev = s.worldEvents!.active.find((a) => a.kind === 'raid')!;
    expect(ev.region).toBe('ironvale');
    expect(RAID_REGIONS.ironvale!.sites).toContain(ev.site);
    let mustered = false;
    advance(s, RAID.musterMin + 1, (e) => {
      if (e.type === 'raidMustered') mustered = true;
    });
    // A reload during the raid: running events are rebuilt from the saved calendar.
    if (reload) {
      s.calendar = JSON.parse(JSON.stringify(s.calendar)) as typeof s.calendar;
      s.worldEvents = undefined;
      advance(s, 1);
      ev = s.worldEvents!.active.find((a) => a.kind === 'raid')!;
    }
    const site = PLACE_SPOTS[ev.site!]!.rect;
    const me = findAvatar(s)!;
    const p = s.entities.comps.pos[me]!;
    p.x = px((site.x + site.w / 2) * 16);
    p.y = px((site.y + site.h / 2) * 16 + 40);
    advance(s, 1);
    expect(ev.boss).toBeDefined();
    expect(s.entities.comps.ai[ev.boss!]!.creature).toBe(RAID_REGIONS.ironvale!.boss);
    const hp = s.entities.comps.pools[ev.boss!]!.hpMax;
    const paid: number[] = [];
    s.events.list.length = 0;
    s.events.list.push(
      {
        type: 'damageDealt',
        src: me,
        dst: ev.boss!,
        amount: Math.round(hp / 2),
        crit: false,
        bonus: false,
        heavy: false,
        tag: 'blades',
      },
      { type: 'died', id: ev.boss!, team: 1 },
    );
    worldEventsSystem(s);
    for (const e of s.events.list) if (e.type === 'eventRewarded') paid.push(e.coin);
    return { s, mustered, paid };
  }

  it('brings a scaled Cinderwing and pays a member who mustered at Oathhold a share on top', () => {
    const { s, mustered, paid } = run(true);
    expect(mustered).toBe(true);
    expect(paid).toHaveLength(2);
    expect(paid[1]).toBe(RAID.musterShare);
    expect(s.ledger.coinEarned.musterShare).toBe(RAID.musterShare);
    expect(validateSave(plainFor(s)).reasons.map((x) => x.code)).not.toContain('EVENT_IMPLAUSIBLE');
  });

  it('keeps the muster share across a reload during the raid (POW-M8-10)', () => {
    const { s, paid } = run(true, true);
    expect(paid).toHaveLength(2);
    expect(paid[1]).toBe(RAID.musterShare);
    expect(s.calendar.mustered).toBeDefined();
  });

  it('pays no share to a player outside the Iron Oath', () => {
    const { s, mustered, paid } = run(false);
    expect(mustered).toBe(false);
    expect(paid).toHaveLength(1);
    expect(s.ledger.coinEarned.musterShare ?? 0).toBe(0);
  });
});
