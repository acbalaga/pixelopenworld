import { describe, expect, it } from 'vitest';
import { BOAT_RULES, BOAT_TIERS } from '../../src/content/balance/boats';
import { MOVEMENT } from '../../src/content/balance/movement';
import { SWIM } from '../../src/content/balance/swim';
import { TIDE_CLOCK } from '../../src/content/balance/tide';
import { DOCKS, HOME_DOCK, SEA_CROSSING, DOCK_BY_ID } from '../../src/content/boats';
import { CROSSINGS } from '../../src/content/world/crossings';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { boatGrid } from '../../src/sim/boatMoor';
import { berthTile, board, leave } from '../../src/sim/boats';
import { newBoat } from '../../src/sim/boatState';
import { getComp } from '../../src/sim/kernel/entities';
import { createEventQueue } from '../../src/sim/kernel/events';
import type { Direction } from '../../src/sim/kernel/fixed';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { swimDrainTicks, swimSpeedPct, swimSystem } from '../../src/sim/swim';
import { movementSystem } from '../../src/sim/systems/movement';
import { poolsSystem } from '../../src/sim/systems/pools';
import {
  TIDE_PERIOD_TICKS,
  feetTile,
  lowestOfWeek,
  nearestDryTile,
  swimmableAt,
  tideHeight,
  tideSystem,
} from '../../src/sim/tide';
import { ground } from '../support/doorWalk';
import '../support/content';

/**
 * Nobody the sea sets down is stuck there (POW-M9-28, owner's tester 2026-12-28: "Going in and out of
 * the sea makes them stuck somewhere and they don't know where they came back"). Every coast that can
 * be swum is walked here, at every height of the tide. A region that paints shallows or a tide is in
 * here as soon as it is one.
 */

type Tile = { x: number; y: number };
const N4 = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
const SEAS = Object.values(REGION_SPECS)
  .filter((r) => r.shallows || r.tide)
  .map((r) => r.id);
/** The week's lowest low, then a tick for each step of the tide on the way up from it, to the top. */
const TICKS = [0, 15, 25, 35, 45, 55, 65, 75, 95].map((h) => {
  let t = lowestOfWeek(1);
  while (tideHeight(t) < h && t < lowestOfWeek(1) + TIDE_PERIOD_TICKS) t += 30;
  return t;
});

/** The open ground of a region: its dungeons are drawn below it. */
const sizeOf = (region: string): { w: number; h: number } => {
  const s = REGION_SPECS[region]!.chunks;
  return { w: s.w * 32, h: Math.min(s.h, 12) * 32 };
};

function sea(region: string, tick: number, at: Tile): { s: SimState; me: number } {
  const s = createDemoState(7, 0, region);
  s.region = region;
  s.place = region;
  s.world = ground(region).grid;
  s.worldTick = tick;
  const f = feetAt(at.x, at.y);
  const me = createAvatar(s, f.x, f.y);
  tideSystem(s);
  return { s, me };
}

function step(s: SimState, me: number, dir: Direction | null): void {
  s.tick++;
  s.worldTick++;
  s.events = createEventQueue();
  const a = getComp(s.entities, me, 'avatar')!;
  a.intent = dir;
  a.full = false;
  tideSystem(s);
  movementSystem(s);
  swimSystem(s);
  poolsSystem(s);
}
const tileOf = (s: SimState, me: number): Tile => feetTile(getComp(s.entities, me, 'pos')!);

/**
 * How far every tile is from `from` over `ok` tiles, -1 where there is no way. Tiles that `free` names
 * cost nothing: dry ground, when it is the swim that is measured.
 */
function reach(
  size: { w: number; h: number },
  from: readonly Tile[],
  ok: (x: number, y: number) => boolean,
  free: (x: number, y: number) => boolean = () => false,
): Int32Array {
  const out = new Int32Array(size.w * size.h).fill(-1);
  let now = from.map((t) => t.y * size.w + t.x);
  for (let d = 0; now.length > 0; d++) {
    const next: number[] = [];
    for (const k of now) {
      if (out[k] !== -1) continue;
      out[k] = d;
      for (const [dx, dy] of N4) {
        const x = (k % size.w) + dx;
        const y = Math.floor(k / size.w) + dy;
        const j = y * size.w + x;
        if (x < 0 || y < 0 || x >= size.w || y >= size.h || out[j] !== -1 || !ok(x, y)) continue;
        (free(x, y) ? now : next).push(j);
      }
    }
    now = next;
  }
  return out;
}

it('there is a sea to swim', () => {
  expect(SEAS).toContain('saltreach');
});

describe.each(SEAS)('the shores of %s', (region) => {
  const size = sizeOf(region);
  const grid = ground(region).grid;
  /** Where the land's roads come in. */
  const arrival = CROSSINGS.find((c) => c.to.region === region)!.to;
  const lowOpen = (x: number, y: number): boolean => grid.lowSolidAt(x, y) === 0;
  const isles = DOCKS.filter((d) => d.region === region);
  /**
   * Tiles to swim from every tile to the land the roads run on, or to an isle's landing, where nobody
   * comes but by boat. -1 where the deep is between.
   */
  const swimHome = (s: SimState): Int32Array => {
    const dry = (x: number, y: number): boolean => lowOpen(x, y) && !swimmableAt(s, x, y);
    const from = [arrival, ...isles].filter((t) => dry(t.x, t.y));
    const land = reach(size, from, dry, dry);
    const shore: Tile[] = [];
    land.forEach((d, k) => {
      if (d >= 0) shore.push({ x: k % size.w, y: Math.floor(k / size.w) });
    });
    return reach(size, shore, lowOpen, dry);
  };

  it.each(TICKS)('set a tired swimmer on ground with room, with a way home (tick %i)', (tick) => {
    const { s } = sea(region, tick, arrival);
    const dry = (x: number, y: number): boolean => lowOpen(x, y) && !swimmableAt(s, x, y);
    // Water that a swimmer or a sailor put ashore can get to. The rest has the deep all round it.
    const known = reach(size, [arrival, ...isles], lowOpen);
    const home = swimHome(s);
    const room = new Map<number, number>();
    let swum = 0;
    for (let y = 1; y < size.h; y += 5)
      for (let x = 1; x < size.w; x += 5) {
        if (known[y * size.w + x]! < 0 || !swimmableAt(s, x, y)) continue;
        const to = nearestDryTile(s, { x, y })!;
        swum++;
        const id = `${x}, ${y} to ${to?.x}, ${to?.y}`;
        expect(to, id).not.toBeNull();
        const k = to.y * size.w + to.x;
        expect(dry(to.x, to.y), id).toBe(true);
        if (!room.has(k)) {
          const seen = new Set([k]);
          for (const j of seen) {
            if (seen.size >= TIDE_CLOCK.shoreTiles) break;
            for (const [dx, dy] of N4) {
              const [u, v] = [(j % size.w) + dx, Math.floor(j / size.w) + dy];
              if (dry(u, v)) seen.add(v * size.w + u);
            }
          }
          room.set(k, seen.size);
        }
        expect(room.get(k), id).toBeGreaterThanOrEqual(TIDE_CLOCK.shoreTiles);
        // How far a swim, the next test says.
        expect(home[k], id).toBeGreaterThanOrEqual(0);
      }
    expect(swum).toBeGreaterThan(100);
  });

  it('leave no dry spot that a beginner cannot swim ashore from in one breath', () => {
    const range = Math.floor(
      (swimDrainTicks(0) * MOVEMENT.walkSpeed * swimSpeedPct(0)) / 100 / (16 * 256),
    );
    for (const tick of TICKS) {
      const { s } = sea(region, tick, arrival);
      swimHome(s).forEach((d, k) => {
        const t = { x: k % size.w, y: Math.floor(k / size.w) };
        if (d <= range || swimmableAt(s, t.x, t.y)) return;
        expect.unreachable(`${t.x}, ${t.y} at tick ${tick} is ${d} tiles from the shore`);
      });
    }
  });

  it('let a swimmer go on over ground the tide has covered, every way there is', () => {
    const { s, me } = sea(region, TICKS.at(-1)!, arrival);
    const wet = (x: number, y: number): boolean => lowOpen(x, y) && grid.isFloodedAt(x, y);
    let tried = 0;
    for (let y = 8; y < size.h - 8; y += 9)
      for (let x = 8; x < size.w - 8; x += 9) {
        let open = true;
        for (let v = -3; v <= 3 && open; v++)
          for (let u = -3; u <= 3 && open; u++) open = wet(x + u, y + v);
        if (!open) continue;
        tried++;
        for (const [dir, dx, dy] of [
          [0, 0, -1],
          [2, 1, 0],
          [4, 0, 1],
          [6, -1, 0],
        ] as const) {
          Object.assign(getComp(s.entities, me, 'pos')!, feetAt(x, y));
          Object.assign(getComp(s.entities, me, 'vel')!, { x: 0, y: 0 });
          getComp(s.entities, me, 'pools')!.sta = getComp(s.entities, me, 'pools')!.staMax;
          for (let i = 0; i < 50; i++) step(s, me, dir);
          const t = tileOf(s, me);
          expect((t.x - x) * dx + (t.y - y) * dy, `${x}, ${y} heading ${dir}`).toBeGreaterThan(1);
        }
      }
    if (REGION_SPECS[region]!.tide) expect(tried).toBeGreaterThan(5);
  });
});

describe('the flats of Saltreach', () => {
  /** A rock on the flats: dry, and one step wide at high water. */
  const ROCK = { x: 144, y: 233 };
  const high = TICKS.at(-1)!;

  it('let go of a save made on a rock with the tide in', () => {
    const { s, me } = sea('saltreach', high, ROCK);
    expect(swimmableAt(s, ROCK.x + 1, ROCK.y)).toBe(true);
    const back = deserializeState(serializeState(s), s.world);
    back.region = 'saltreach';
    back.worldTick = high;
    for (let i = 0; i < 100; i++) step(back, me, 0);
    expect(tileOf(back, me).y).toBeLessThan(ROCK.y - 2);
  });

  it('never set anybody down on that rock', () => {
    const { s, me } = sea('saltreach', high, { x: ROCK.x + 1, y: ROCK.y });
    getComp(s.entities, me, 'pools')!.sta = 0;
    step(s, me, null);
    expect(s.events.list.filter((e) => e.type === 'tideStranded')).toHaveLength(1);
    const t = tileOf(s, me);
    expect(Math.hypot(t.x - ROCK.x, t.y - ROCK.y)).toBeGreaterThan(2);
    expect(swimmableAt(s, t.x, t.y)).toBe(false);
  });

  it('set somebody down once, however long the stick is held toward the sea', () => {
    const { s, me } = sea('saltreach', high, { x: 176, y: 221 });
    getComp(s.entities, me, 'pools')!.sta = 0;
    step(s, me, null);
    const shore = tileOf(s, me);
    let again = 0;
    // Two seconds. After it they have the breath for a short swim.
    for (let i = 0; i < 60; i++) {
      for (const dir of [0, 2, 4, 6] as const) if (i % 4 === dir / 2) step(s, me, dir);
      again += s.events.list.filter((e) => e.type === 'tideStranded').length;
      expect(swimmableAt(s, tileOf(s, me).x, tileOf(s, me).y)).toBe(false);
    }
    expect(again).toBe(0);
    expect(Math.hypot(tileOf(s, me).x - shore.x, tileOf(s, me).y - shore.y)).toBeLessThan(8);
    // And once they have it, the sea is open to them again.
    for (let i = 0; i < 300; i++) step(s, me, null);
    expect(getComp(s.entities, me, 'avatar')!.winded).toBe(false);
  });

  it('take a beginner about twenty seconds to tire on, as before', () => {
    expect(SWIM.table[0]).toMatchObject({ points: 0, barSeconds: 20 });
  });
});

describe('the docks of Saltreach at every tide', () => {
  const docks = DOCKS.filter((d) => d.region === 'saltreach');

  it.each(docks.map((d) => d.id))('%s: a boat floats in the sea there, and can land', (id) => {
    const dock = DOCK_BY_ID[id]!;
    const size = sizeOf('saltreach');
    for (const tick of TICKS)
      for (const tier of BOAT_TIERS) {
        const { s, me } = sea('saltreach', tick, dock);
        const b = berthTile(s, dock)!;
        const g = boatGrid(s.world!, 'saltreach', tier);
        const water = reach(size, [b], (x, y) => g.solidAt(x, y) === 0);
        const where = `${tier} at tick ${tick}`;
        expect(
          water.reduce((n, d) => n + (d >= 0 ? 1 : 0), 0),
          where,
        ).toBeGreaterThanOrEqual(BOAT_RULES.openWater);
        // The water off another landing is in reach, so there is always somewhere to put in.
        const home = berthTile(s, DOCK_BY_ID[HOME_DOCK]!)!;
        expect(water[home.y * size.w + home.x], where).toBeGreaterThanOrEqual(0);
        if (swimmableAt(s, dock.x, dock.y)) continue;
        s.boats.owned[tier] = newBoat(tier);
        s.boats.owned[tier]!.at = id;
        expect(board(s, me, tier), where).toBe(true);
        expect(tileOf(s, me), where).toEqual(b);
        expect(leave(s, me), where).toBe(true);
        expect(tileOf(s, me), where).toEqual({ x: dock.x, y: dock.y });
      }
  });

  it('a boat sailed home from the cove at high water puts the player where they can swim', () => {
    const back = DOCK_BY_ID[SEA_CROSSING.back]!;
    const { s, me } = sea('saltreach', TICKS.at(-1)!, back);
    expect(swimmableAt(s, back.x, back.y)).toBe(true);
    for (let i = 0; i < 100; i++) step(s, me, 0);
    expect(tileOf(s, me).y).toBeLessThan(back.y - 2);
  });

  it('a player saved aboard is told that the boat came in, once, and the save does not hold it', () => {
    const { s, me } = sea('saltreach', 0, DOCK_BY_ID[HOME_DOCK]!);
    s.boats.owned.skiff = newBoat('skiff');
    expect(board(s, me, 'skiff')).toBe(true);
    const back = deserializeState(serializeState(s), s.world);
    expect(back.boats.aboard).toBeNull();
    expect(back.cameIn).toBe(true);
    const again = deserializeState(serializeState(back), s.world);
    expect(again.cameIn).toBeUndefined();
  });
});
