import { describe, expect, it } from 'vitest';
import { LANTERN_BALANCE as L } from '../../src/content/balance/lanterns';
import { query } from '../../src/sim/kernel/entities';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { weekOf } from '../../src/sim/lanterns';
import { createDemoState, type SimState } from '../../src/sim/state';
import { WORLD_SYSTEMS } from '../../src/sim/step';
import { LANTERN_MOTH_SPAWNER, lanternMothSystem } from '../../src/sim/systems/lanternMoths';
import { spawnerSystem } from '../../src/sim/systems/spawner';
import { DAY_TICKS } from '../../src/sim/time';

/** A tick at night (minute 40 of 48) and one in the day (minute 20) of day `d`. */
const night = (d = 3): number => d * DAY_TICKS + Math.floor((DAY_TICKS * 40) / 48);
const noon = (d = 3): number => d * DAY_TICKS + Math.floor((DAY_TICKS * 20) / 48);

function state(region = 'whisperwood', tick = night()): SimState {
  const s = createDemoState(7, 0, region);
  s.region = region;
  s.world = { solidAt: () => 0 };
  s.worldTick = tick - (tick % 30);
  return s;
}

const hangAt = (s: SimState, x: number, y: number): void => {
  s.lanterns.push({ region: s.region!, x, y, week: weekOf(s.worldTick) });
};

/** Runs the two systems for `n` ticks. */
function run(s: SimState, n: number): void {
  for (let i = 0; i < n; i++) {
    lanternMothSystem(s);
    spawnerSystem(s);
    s.worldTick++;
  }
}

const mothSpawners = (s: SimState): number[] =>
  query(s.entities, 'spawner').filter(
    (id) => s.entities.comps.spawner[id]?.kind === LANTERN_MOTH_SPAWNER,
  );

describe('Lantern Moths (POW-M8-03)', () => {
  it('runs before the spawners each tick', () => {
    expect(WORLD_SYSTEMS.indexOf(lanternMothSystem)).toBeGreaterThanOrEqual(0);
    expect(WORLD_SYSTEMS.indexOf(lanternMothSystem)).toBeLessThan(
      WORLD_SYSTEMS.indexOf(spawnerSystem),
    );
  });

  it('never come to the Moth Lantern (POW-M8-10)', () => {
    const s = state();
    s.lanterns.push({ region: 'whisperwood', x: 20, y: 30, week: weekOf(s.worldTick), moth: true });
    run(s, L.mothRespawn * 2);
    expect(mothSpawners(s)).toHaveLength(0);
    // The same spot with a plain lantern has them.
    delete s.lanterns[0]!.moth;
    run(s, 31);
    expect(mothSpawners(s)).toHaveLength(1);
  });

  it('come to a hung lantern at night, up to the cap, near its trunk', () => {
    const s = state();
    hangAt(s, 20, 30);
    run(s, L.mothRespawn * (L.mothCap + 2));
    expect(mothSpawners(s)).toHaveLength(1);
    const sp = s.entities.comps.spawner[mothSpawners(s)[0]!]!;
    expect(sp.members).toHaveLength(L.mothCap);
    for (const m of sp.members) {
      const p = s.entities.comps.pos[m]!;
      expect(Math.abs(p.x / SUBPX - (20 * 16 + 8))).toBeLessThanOrEqual(L.mothRadius + 8);
      expect(Math.abs(p.y / SUBPX - (30 * 16 + 8))).toBeLessThanOrEqual(L.mothRadius + 8);
    }
  });

  it('keep one spawner for each lantern, and none come by day', () => {
    const s = state('whisperwood', noon());
    hangAt(s, 20, 30);
    hangAt(s, 40, 30);
    run(s, L.mothRespawn * 3);
    expect(mothSpawners(s)).toHaveLength(2);
    for (const id of mothSpawners(s)) expect(s.entities.comps.spawner[id]!.members).toEqual([]);
  });

  it('go with the lantern when it is taken down', () => {
    const s = state();
    hangAt(s, 20, 30);
    run(s, L.mothRespawn * 2);
    const members = [...s.entities.comps.spawner[mothSpawners(s)[0]!]!.members];
    expect(members.length).toBeGreaterThan(0);
    s.lanterns = [];
    run(s, 31);
    expect(mothSpawners(s)).toEqual([]);
    for (const m of members) expect(s.entities.alive[m]).not.toBe(true);
  });

  it('go when the week ends and the lantern with it', () => {
    const s = state();
    hangAt(s, 20, 30);
    run(s, 60);
    expect(mothSpawners(s)).toHaveLength(1);
    s.worldTick = night(3 + L.weekDays * 2);
    run(s, 31);
    expect(mothSpawners(s)).toEqual([]);
  });

  it('come only in their regions', () => {
    expect(L.mothRegions).toContain('whisperwood');
    const s = state('dawnmeadow');
    hangAt(s, 20, 30);
    run(s, 120);
    expect(mothSpawners(s)).toEqual([]);
  });
});
