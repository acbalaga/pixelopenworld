import { describe, expect, it } from 'vitest';
import '../support/content';
import { FROST } from '../../src/content/balance/frost';
import { GOALS, GUILD } from '../../src/content/balance/guilds';
import { TIME } from '../../src/content/balance/time';
import {
  FS_GUEST_NOTE,
  FS_GUEST_TABLE,
  FS_HIDDEN_FLAGS,
  FS_LEDGE_BELL,
  FS_SINGULAR_SITES,
  FS_SNOW_HEAP,
  FS_SNOWMEN,
  FS_TENTH_BELL,
} from '../../src/content/pois/frostspineSingularSites';
import { FS_HEARTH_BOWL, FS_REQUEST_FLAGS } from '../../src/content/pois/frostspineRequestSites';
import { SINGULARS } from '../../src/content/singulars';
import { trialKey } from '../../src/content/skills';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { GUILDS } from '../../src/content/travelers/guilds';
import { FIXTURES } from '../../src/content/world/fixtures';
import { FROSTSPINE } from '../../src/content/world/regions/frostspine/spec';
import { SLED_RUNS } from '../../src/content/world/sledRuns';
import { STAMPS } from '../../src/content/world/stamps';
import { blizzardStart } from '../../src/content/world/weather';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { isPresent } from '../../src/sim/fixturePresent';
import { touchFlame } from '../../src/sim/flame';
import { atOwnHall, currentGoals, goalsFor, guildSystem, joinGuild } from '../../src/sim/guild';
import { addItem, countItem } from '../../src/sim/items';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { runPar, summitWall } from '../../src/sim/summitWall';
import { coldSystem } from '../../src/sim/systems/cold';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { DAY_TICKS } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/**
 * Frostspine's hidden quests, its two guild halls and what they keep (POW-M9-05 part B, regions/06
 * sections 9 and 11).
 */
function game(): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'frostspine';
  s.world = { solidAt: () => 0 };
  s.weatherOverride = 'clear';
  const f = feetAt(300, 300);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const flags = (s: SimState, me: number): string[] => s.entities.comps.journal[me]!.flags;
const send = (s: SimState, ...evs: SimEvent[]): void => {
  for (const e of evs) {
    clearEvents(s.events);
    s.tick++;
    emit(s.events, e);
    singularsSystem(s);
  }
};
const used = (s: SimState, me: number, id: number, kind: string): void =>
  send(s, { type: 'fixtureUsed', id, who: me, kind });
const bagOf = (s: SimState, me: number) => s.entities.comps.inventory[me]!;
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Frostspine hidden quests', () => {
  it('are five, each with its text, and none says how it starts', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'frostspine');
    // With those that end in a shape (POW-M10-09, tests/sim/forms).
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.howl_stone',
      'singular.snowman',
      'singular.stone_sitter',
      'singular.tenth_bell',
      'singular.the_guest',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
  });

  it('The Tenth Bell: nine rung in one day, not over two, then the tenth after dark', () => {
    const { s, me } = game();
    const id = 'singular.tenth_bell';
    const bells = Array.from({ length: 9 }, (_, i) =>
      spawnFixture(s, FS_LEDGE_BELL, 20 + i * 2, 20),
    );
    const tenth = spawnFixture(s, FS_TENTH_BELL, 20, 40);
    s.worldTick = tickOf(1, 'day');
    for (const b of bells.slice(0, 8)) used(s, me, b, FS_LEDGE_BELL);
    s.worldTick = tickOf(2, 'day');
    used(s, me, bells[8]!, FS_LEDGE_BELL);
    expect(progress(s, me, id)?.step ?? -1, 'yesterday does not count').toBe(-1);
    for (const b of bells) used(s, me, b, FS_LEDGE_BELL);
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    used(s, me, tenth, FS_TENTH_BELL);
    expect(progress(s, me, id)!.done, 'by day').toBe(false);
    s.worldTick = tickOf(2, 'night');
    used(s, me, tenth, FS_TENTH_BELL);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.tenth_bell')).toBe(1);
  });

  it('The Snowman: built up on four snowy days, then found somewhere else three times', () => {
    const { s, me } = game();
    const id = 'singular.snowman';
    const heap = spawnFixture(s, FS_SNOW_HEAP, 20, 20);
    const men = FS_SNOWMEN.map((k, i) => spawnFixture(s, k, 30 + i * 4, 20));
    const there = (): boolean[] => FS_SNOWMEN.map((k) => isPresent(s, me, FIXTURES[k]!));
    s.worldTick = tickOf(1, 'day');
    used(s, me, heap, FS_SNOW_HEAP);
    s.weatherOverride = 'snow';
    for (const day of [2, 2, 3, 5]) {
      s.worldTick = tickOf(day, 'day');
      used(s, me, heap, FS_SNOW_HEAP);
    }
    expect(there()).toEqual([false, false, false]);
    s.worldTick = tickOf(6, 'day');
    used(s, me, heap, FS_SNOW_HEAP);
    expect(there()).toEqual([true, false, false]);
    used(s, me, men[0]!, FS_SNOWMEN[0]);
    expect(there()).toEqual([false, true, false]);
    used(s, me, men[1]!, FS_SNOWMEN[1]);
    expect(there()).toEqual([false, false, true]);
    used(s, me, men[2]!, FS_SNOWMEN[2]);
    expect(there()).toEqual([false, false, false]);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.carrot_hat')).toBe(1);
  });

  it('The Guest: a hot meal at the table five nights running, then a page', () => {
    const { s, me } = game();
    const id = 'singular.the_guest';
    const table = spawnFixture(s, FS_GUEST_TABLE, 20, 20);
    const note = spawnFixture(s, FS_GUEST_NOTE, 18, 20);
    void table;
    const leave = (day: number, phase: string, item: string, near = true): void => {
      s.worldTick = tickOf(day, phase);
      s.entities.comps.pos[me] = near ? feetAt(20, 21) : feetAt(60, 60);
      send(s, { type: 'itemDropped', who: me, item, qty: 1, pickup: 9999 });
    };
    const soup = 'item.hearth_soup';
    leave(1, 'day', soup);
    leave(1, 'night', 'item.pine_carving');
    leave(1, 'night', soup, false);
    for (const day of [2, 3, 4, 6]) leave(day, 'night', soup);
    expect(flags(s, me)).not.toContain(FS_HIDDEN_FLAGS.note);
    for (const day of [7, 8, 9, 10]) leave(day, 'night', soup);
    expect(flags(s, me)).toContain(FS_HIDDEN_FLAGS.note);
    expect(isPresent(s, me, FIXTURES[FS_GUEST_NOTE]!)).toBe(true);
    used(s, me, note, FS_GUEST_NOTE);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.guest_scarf')).toBe(1);
    expect(FROST.cold.worn['item.guest_scarf' as keyof typeof FROST.cold.worn]).toBeGreaterThan(0);
  });

  it('stand on open ground in the baked map, nine bells among them', () => {
    const files = bakeRegion(FROSTSPINE, STAMPS);
    expect(FS_SINGULAR_SITES.filter((x) => x.kind === FS_LEDGE_BELL)).toHaveLength(9);
    for (const site of FS_SINGULAR_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      const c = decodeChunk(
        files.get(
          `frostspine/chunk-${Math.floor(site.x / CHUNK_TILES)}-${Math.floor(site.y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      expect
        .soft(
          c.collision[(site.y % CHUNK_TILES) * CHUNK_TILES + (site.x % CHUNK_TILES)],
          `${site.kind} ${site.x},${site.y}`,
        )
        .toBe(0);
    }
  });
});

describe('what Frostspine gives and keeps', () => {
  it('the Tenth Bell rings once before a blizzard, well before the monastery does', () => {
    const { s, me } = game();
    delete s.weatherOverride;
    let day = 0;
    while (blizzardStart('frostspine', s.seed, day) === null) day++;
    const start = blizzardStart('frostspine', s.seed, day)!;
    expect(FROST.blizzard.charmMinutes).toBeGreaterThan(FROST.blizzard.warnMinutes);
    const count = (): number => {
      let n = 0;
      for (let k = -60; k < 60; k++) {
        s.worldTick =
          day * DAY_TICKS +
          (start - FROST.blizzard.charmMinutes - TIME.startMinute) * TIME.ticksPerMinute +
          k;
        clearEvents(s.events);
        s.tick++;
        coldSystem(s);
        n += s.events.list.filter((e) => e.type === 'charmBell').length;
      }
      return n;
    };
    expect(count(), 'without the bell').toBe(0);
    addItem(bagOf(s, me), 'item.tenth_bell', 1);
    expect(count()).toBe(1);
  });

  it('the Great Hearth remembers a flame it is given', () => {
    const { s, me } = game();
    const bowl = spawnFixture(s, FS_HEARTH_BOWL, 20, 20);
    touchFlame(s, me, bowl);
    expect(flags(s, me)).not.toContain(FS_REQUEST_FLAGS.hearth);
    s.flame = me;
    touchFlame(s, me, bowl);
    touchFlame(s, me, bowl);
    expect(flags(s, me).filter((f) => f === FS_REQUEST_FLAGS.hearth)).toHaveLength(1);
  });

  it('two guilds have their halls here, joined and stood at', () => {
    for (const [guild, hall, kind] of [
      [9, 'bell_court.hall', 'fixture.guild_hall_ninth_bell'],
      [12, 'base_camp.hall', 'fixture.guild_hall_summit'],
    ] as const) {
      expect(GUILDS.find((g) => g.id === guild)!.hall).toBe(hall);
      const s = createDemoState(5, 0, 'slice');
      s.world = { solidAt: () => 0 };
      spawnFixture(s, kind, 10, 10);
      const me = createAvatar(s, px(10 * 16 + 8), px(11 * 16 + 14));
      s.entities.comps.avatar[me]!.facing = 0;
      // Three duels won for the one, an Athletics Trial passed for the other.
      expect(joinGuild(s, me, guild), kind).toBe(false);
      s.mail.duels.wins = 3;
      s.entities.comps.skills[me]!.passed.push(trialKey('skill.athletics', 15));
      expect(joinGuild(s, me, guild), kind).toBe(true);
      expect(atOwnHall(s, me), kind).toBe(true);
    }
  });

  it('their weeks count duels won and sled runs ridden', () => {
    for (const [guild, kind, ev] of [
      [9, 'duel', { type: 'duelEnded', slot: 3, result: 'player' }],
      [12, 'run', { type: 'sledRun', who: 0, run: 'short_drop', ticks: 300, best: false }],
    ] as const) {
      const { s } = game();
      s.guild.id = guild;
      let week = 0;
      while (!goalsFor(s.seed, guild, week).some((g) => g.kind === kind)) week++;
      s.guild.week = week;
      s.guild.progress = Array.from({ length: GUILD.goalsPerWeek }, () => 0);
      s.guild.paid = Array.from({ length: GUILD.goalsPerWeek }, () => 0);
      delete s.clock;
      const i = currentGoals(s).findIndex((g) => g.def.kind === kind);
      clearEvents(s.events);
      emit(s.events, ev as SimEvent);
      if (kind === 'duel') emit(s.events, { type: 'duelEnded', slot: 3, result: 'traveler' });
      guildSystem(s);
      expect(s.guild.progress[i], kind).toBe(1);
      expect(GOALS[guild]!.some((g) => g.kind === kind)).toBe(true);
    }
  });

  it("the Summit Club's wall holds the club's best three a run, and the player's own among them", () => {
    const { s } = game();
    const before = summitWall(s);
    expect(before.map((w) => w.run.id)).toEqual(SLED_RUNS.map((r) => r.id));
    for (const w of before) {
      expect(w.rows.length).toBeGreaterThan(0);
      expect(w.rows.length).toBeLessThanOrEqual(3);
      const t = w.rows.map((r) => r.ticks);
      expect([...t].sort((a, b) => a - b)).toEqual(t);
      expect(t[0]).toBeGreaterThan(runPar(w.run));
    }
    expect(summitWall(s)).toEqual(before);
    s.frost.runs['long_white'] = runPar(SLED_RUNS[0]!);
    const w = summitWall(s)[0]!;
    expect(w.rows[0]).toEqual({ handle: null, ticks: runPar(SLED_RUNS[0]!) });
    expect(w.rows).toHaveLength(before[0]!.rows.length + 1);
  });
});
