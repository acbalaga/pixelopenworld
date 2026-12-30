import { describe, expect, it } from 'vitest';
import { FROST } from '../../src/content/balance/frost';
import { MOVEMENT } from '../../src/content/balance/movement';
import { TIME } from '../../src/content/balance/time';
import { Terrain } from '../../src/content/world/tileset';
import { SLED_RUNS, onChute, runFoot, runMid, runRocks } from '../../src/content/world/sledRuns';
import { blizzardStart } from '../../src/content/world/weather';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import { climbRow, climbSystem, isClimbing } from '../../src/sim/climb';
import { coldKept, exposureOf, warmAt } from '../../src/sim/cold';
import { equip, give, spawnNode } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { coldSystem } from '../../src/sim/systems/cold';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { movementSystem } from '../../src/sim/systems/movement';
import { leaveSled, useSled } from '../../src/sim/sled';
import { currentWeather, minuteOfDay } from '../../src/sim/time';
import { Solid } from '../../src/sim/world/chunk';

/** Frostspine's rules (POW-M9-04, regions/06 section 3): the cold, climbing, sleds and blizzards. */

const C = FROST.cold;
/** Open pasture, middle ground and the heights, by tile (`regions/frostspine/zones`). */
const PASTURE = { x: 240, y: 300 };
const VALLEY = { x: 310, y: 240 };
const WHITE = { x: 240, y: 50 };

/** A world tick at a minute of the day. */
const at = (minute: number): number => {
  let t = 0;
  while (minuteOfDay(t) !== minute) t += TIME.ticksPerMinute / 2;
  return t;
};
const NOON = at(20);
const NIGHT = at(42);

function rig(
  spot = PASTURE,
  ground: (x: number, y: number) => number = () => Terrain.Snow,
  region = 'frostspine',
): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  s.region = region;
  s.world = { solidAt: () => Solid.None, terrainAt: (x: number, y: number) => ground(x, y) };
  s.weatherOverride = 'clear';
  s.worldTick = NOON;
  const f = feetAt(spot.x, spot.y);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const step = (s: SimState, n = 1): string[] => {
  const seen: string[] = [];
  for (let i = 0; i < n; i++) {
    clearEvents(s.events);
    s.tick++;
    movementSystem(s);
    climbSystem(s);
    coldSystem(s);
    for (const e of s.events.list) seen.push('step' in e ? `${e.type}.${e.step}` : e.type);
  }
  return seen;
};
const minutesTo = (s: SimState, full: number): number => {
  let n = 0;
  while (s.frost.cold < full && n < 30 * 60 * 20) {
    step(s);
    n++;
  }
  return n / 30 / 60;
};

describe('the cold', () => {
  it('fills in two minutes on the pasture, and faster higher up, at night, in snow and when wet', () => {
    expect(minutesTo(rig().s, C.full)).toBeCloseTo(2, 1);
    const by = (spot: { x: number; y: number }, change?: (s: SimState) => void): number => {
      const { s, me } = rig(spot);
      change?.(s);
      return exposureOf(s, me);
    };
    expect(by(PASTURE)).toBe(C.exposure.a);
    expect(by(VALLEY)).toBe(C.exposure.b);
    expect(by(WHITE)).toBe(C.exposure.c);
    expect(by(PASTURE, (s) => (s.worldTick = NIGHT))).toBe(C.exposure.a + C.night);
    expect(by(PASTURE, (s) => (s.weatherOverride = 'snow'))).toBe(C.exposure.a + C.snow);
    expect(by(PASTURE, (s) => (s.weatherOverride = 'blizzard'))).toBe(
      ((C.exposure.a + C.snow) * C.blizzardPct) / 100,
    );
  });

  it('is Frostspine’s alone', () => {
    const { s, me } = rig(PASTURE, undefined, 'ironvale');
    expect(exposureOf(s, me)).toBe(0);
    step(s, 300);
    expect(s.frost.cold).toBe(0);
  });

  it('slows Stamina from half and drains Health when full, slowly enough to walk to a fire', () => {
    const { s, me } = rig();
    const events: string[] = [];
    while (s.frost.cold < C.full) events.push(...step(s));
    expect(events).toContain('cold.half');
    expect(events).toContain('cold.full');
    const pools = getComp(s.entities, me, 'pools')!;
    const hp = pools.hp;
    step(s, 30 * 20);
    expect(pools.hp).toBeLessThan(hp);
    expect(pools.hp).toBeGreaterThan(hp / 2);
  });

  it('goes at a fire, a bed or a Waystone, and each says so', () => {
    for (const kind of ['fixture.brazier', 'fixture.rest_point', 'fixture.ledge_fire']) {
      const { s, me } = rig();
      s.frost.cold = C.full;
      const p = getComp(s.entities, me, 'pos')!;
      expect(warmAt(s, p.x, p.y)).toBe(false);
      spawnFixture(s, kind, PASTURE.x + 1, PASTURE.y);
      expect(warmAt(s, p.x, p.y), kind).toBe(true);
      expect(step(s, 30 * 9), kind).toContain('cold.eased');
      expect(s.frost.cold, kind).toBe(0);
    }
  });

  it('is kept off by snowfelt: a full set covers the lower slopes on a clear day', () => {
    const { s, me } = rig();
    for (const id of ['item.hood_snowfelt', 'item.robe_snowfelt', 'item.skirt_snowfelt']) {
      give(s, me, id, 1, 'start');
      const inv = getComp(s.entities, me, 'inventory')!;
      equip(
        s,
        me,
        inv.slots.findIndex((x) => x?.item === id),
      );
    }
    expect(coldKept(s, me)).toBeGreaterThanOrEqual(C.exposure.a);
    step(s, 600);
    expect(s.frost.cold).toBe(0);
  });

  it('fills half as fast with Gentle cold on', () => {
    const { s, me } = rig();
    applyAvatarCommand(s, me, { type: 'gentleCold', on: true });
    expect(minutesTo(s, C.full)).toBeCloseTo(4, 1);
  });

  it('comes back from a save as it was, and an untouched one saves nothing', () => {
    const { s } = rig();
    expect(serializeState(s)).not.toContain('"frost"');
    step(s, 300);
    const cold = s.frost.cold;
    expect(cold).toBeGreaterThan(0);
    expect(deserializeState(serializeState(s)).frost.cold).toBe(cold);
  });
});

/** A wall of holds 10 tiles high over x 4 to 6, a ledge at the foot from row 20 down. */
const wall = (kind: number) => (_x: number, y: number) => (y >= 10 && y < 20 ? kind : Terrain.Snow);

describe('climbing', () => {
  const climb = (points: number, rows = 200): { s: SimState; me: number; seen: string[] } => {
    const { s, me } = rig({ x: 5, y: 21 }, wall(Terrain.Holds));
    s.region = 'ironvale';
    getComp(s.entities, me, 'skills')!.points['skill.athletics'] = points;
    applyAvatarCommand(s, me, { type: 'move', dir: 0, full: true });
    const seen: string[] = [];
    const p = getComp(s.entities, me, 'pos')!;
    for (let i = 0; i < 30 * rows && p.y / 256 / 16 > 9; i++) seen.push(...step(s));
    return { s, me, seen };
  };

  it('is slower than a walk and spends Stamina, less of both at higher Athletics', () => {
    expect(climbRow(0).speedPct).toBeLessThan(climbRow(100).speedPct);
    expect(climbRow(0).barSeconds).toBeLessThan(climbRow(100).barSeconds);
    expect(climbRow(100).speedPct).toBeLessThan(100);
  });

  it('takes a new climber up the longest stretch on one bar', () => {
    const { seen } = climb(0);
    expect(seen).not.toContain('slipped');
  });

  it('slides back to the last ledge, unhurt, when the bar runs out', () => {
    const { s, me } = rig({ x: 5, y: 21 }, wall(Terrain.Holds));
    applyAvatarCommand(s, me, { type: 'move', dir: 0, full: true });
    const p = getComp(s.entities, me, 'pos')!;
    while (!isClimbing(s, me)) step(s);
    const foot = p.y;
    step(s, 20);
    applyAvatarCommand(s, me, { type: 'move', dir: null });
    const hp = getComp(s.entities, me, 'pools')!.hp;
    getComp(s.entities, me, 'pools')!.sta = 1;
    let seen: string[] = [];
    for (let i = 0; i < 60 && !seen.includes('slipped'); i++) seen = step(s);
    expect(seen).toContain('slipped');
    expect(isClimbing(s, me)).toBe(false);
    expect(Math.abs(p.y - foot)).toBeLessThan(256 * 20);
    expect(getComp(s.entities, me, 'pools')!.hp).toBe(hp);
  });

  it('asks for ice spikes on an ice wall', () => {
    const go = (spikes: boolean): boolean => {
      const { s, me } = rig({ x: 5, y: 21 }, wall(Terrain.IceHolds));
      if (spikes) give(s, me, 'item.ice_spikes', 1, 'start');
      applyAvatarCommand(s, me, { type: 'move', dir: 0, full: true });
      step(s, 60);
      return isClimbing(s, me);
    };
    expect(go(false)).toBe(false);
    expect(go(true)).toBe(true);
  });
});

describe('sleds', () => {
  const RUN = SLED_RUNS.find((r) => r.id === 'short_drop')!;
  const run = (x: number, y: number): number =>
    onChute(RUN, x - RUN.x, y - RUN.y) ? Terrain.SledRun : Terrain.DeepSnow;
  const top = { x: RUN.x + runMid(RUN, 1), y: RUN.y + 1 };

  it('goes only on packed snow', () => {
    const { s, me } = rig();
    give(s, me, 'item.sled', 1, 'start');
    clearEvents(s.events);
    expect(useSled(s, me)).toBe(false);
    expect(s.events.list).toContainEqual({ type: 'sled', who: me, step: 'noSnow' });
  });

  it('runs downhill by itself, is steered down, and times the ride once at the foot', () => {
    const { s, me } = rig(top, run);
    expect(useSled(s, me)).toBe(true);
    const p = getComp(s.entities, me, 'pos')!;
    const seen: string[] = [];
    for (let i = 0; i < 30 * 40 && s.sled; i++) {
      // The bot steers for the middle of the chute a few rows on.
      const row = Math.floor(p.y / 256 / 16) - RUN.y;
      const want = RUN.x + runMid(RUN, Math.min(RUN.h - 1, row + 3));
      const x = p.x / 256 / 16 - 0.5;
      const dir = x < want - 0.6 ? 2 : x > want + 0.6 ? 6 : null;
      applyAvatarCommand(s, me, { type: 'move', dir, full: true });
      seen.push(...step(s));
    }
    expect(s.sled).toBeUndefined();
    expect(p.y / 256 / 16).toBeGreaterThanOrEqual(runFoot(RUN));
    expect(seen.filter((e) => e === 'sledRun')).toHaveLength(1);
    const best = s.frost.runs[RUN.id]!;
    expect(best / 30).toBeGreaterThan(3);
    expect(best / 30).toBeLessThan(25);
    expect(deserializeState(serializeState(s)).frost.runs[RUN.id]).toBe(best);
  });

  it('is far faster than a walk, and nobody walks up a run at full speed', () => {
    const { s, me } = rig({ x: 5, y: 30 }, () => Terrain.SledRun);
    const p = getComp(s.entities, me, 'pos')!;
    const go = (dir: 0 | 4): number => {
      applyAvatarCommand(s, me, { type: 'move', dir, full: false });
      step(s, 5);
      const y0 = p.y;
      step(s, 20);
      return Math.abs(p.y - y0);
    };
    expect(go(0) / go(4)).toBeCloseTo(FROST.walk.uphill / 100, 1);
    expect(FROST.sled.top).toBeGreaterThan(MOVEMENT.walkSpeed * 1.5);
  });

  it('spills on a rock and can be left at any time', () => {
    const { s, me } = rig(top, run);
    const rock = { x: top.x, y: top.y + 6 };
    s.world = {
      ...s.world!,
      solidAt: (_x: number, y: number) => (y === rock.y ? Solid.Full : Solid.None),
    };
    useSled(s, me);
    expect(step(s, 60)).toContain('sled.spill');
    leaveSled(s, me);
    expect(s.sled).toBeUndefined();
  });

  it('ends when its rider falls', () => {
    const { s, me } = rig(top, run);
    useSled(s, me);
    step(s, 20);
    getComp(s.entities, me, 'fighter')!.state = 'dead';
    step(s, 2);
    expect(s.sled).toBeUndefined();
    expect(getComp(s.entities, me, 'vel')).toMatchObject({ x: 0, y: 0 });
  });

  it('has rocks on every run, never two in a row with no way between', () => {
    for (const r of SLED_RUNS) {
      const rocks = runRocks(r);
      expect(rocks.length, r.id).toBeGreaterThan(1);
      for (const k of rocks) {
        expect(onChute(r, k.x, k.y), r.id).toBe(true);
        // At least two tiles free on one side of it.
        const free = [-2, -1, 1, 2].filter((d) => onChute(r, k.x + d, k.y));
        expect(free.length, `${r.id} ${k.x},${k.y}`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('blizzards', () => {
  /** The first day of this seed with a blizzard, and its minute. */
  const find = (seed: number): { day: number; start: number } => {
    for (let day = 0; day < 200; day++) {
      const start = blizzardStart('frostspine', seed, day);
      if (start !== null) return { day, start };
    }
    throw new Error('no blizzard in 200 days');
  };

  it('blow for five minutes on some snow days, in Frostspine only, and the bell rings before', () => {
    const { s } = rig();
    delete s.weatherOverride;
    const b = find(s.seed);
    const day = TIME.ticksPerMinute * 48;
    const t = (minute: number): number =>
      b.day * day + (minute - TIME.startMinute) * TIME.ticksPerMinute;
    s.worldTick = t(b.start + 1);
    expect(currentWeather(s)).toBe('blizzard');
    s.worldTick = t(b.start + FROST.blizzard.minutes + 0.1);
    expect(currentWeather(s)).not.toBe('blizzard');
    s.region = 'ironvale';
    s.worldTick = t(b.start + 1);
    expect(currentWeather(s)).not.toBe('blizzard');
    s.region = 'frostspine';
    let rang = 0;
    for (let k = -60; k < 60; k++) {
      s.worldTick = t(b.start - FROST.blizzard.warnMinutes) + k;
      clearEvents(s.events);
      s.tick++;
      coldSystem(s);
      rang += s.events.list.filter((e) => e.type === 'blizzardBell').length;
    }
    expect(rang).toBe(1);
  });
});

describe('ice fishing', () => {
  it('stands a hole on the ice like any other fishing spot', () => {
    const { s } = rig(PASTURE, () => Terrain.Ice);
    const id = spawnNode(s, 'node.fishing_ice_hole', 100, 100);
    expect(getComp(s.entities, id, 'node')).toBeDefined();
  });
});
