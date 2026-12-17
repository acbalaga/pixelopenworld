import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TIDE_CLOCK, TIDE_FISHING } from '../../src/content/balance/tide';
import { NODES } from '../../src/content/items/recipes';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnNode } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { createSpawner, spawnerSystem } from '../../src/sim/systems/spawner';
import { contextTarget } from '../../src/sim/systems/interact';
import { nodeReady } from '../../src/sim/gathering';
import {
  TIDE_HALF_TICKS,
  TIDE_PERIOD_TICKS,
  entityFlooded,
  isFlooded,
  isLowestTide,
  lowestOfWeek,
  nearestDryTile,
  nextTurns,
  tideFishingBitePct,
  tideHeight,
  tideState,
  tideSystem,
} from '../../src/sim/tide';
import { DAY_TICKS, dayIndex, weekOf } from '../../src/sim/time';
import { findPath } from '../../src/sim/travelers/path';
import { Solid, createChunk, decodeChunk, encodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';

const MIN = TIDE_CLOCK.minuteTicks;
const WEEK = 7 * DAY_TICKS;

describe('the tide clock (POW-M8-04 part C)', () => {
  it('is a function of the tick alone, and the same on every call', () => {
    for (const t of [0, 1, 777, 22350, 1_000_003, 5_000_000])
      expect(tideHeight(t)).toBe(tideHeight(t));
    const s = createDemoState(1, 0, 'saltreach');
    s.worldTick = 123_456;
    const a = tideHeight(s.worldTick);
    const resumed = createDemoState(99, 0, 'saltreach');
    resumed.worldTick = 123_456;
    expect(tideHeight(resumed.worldTick)).toBe(a);
  });

  it('has two lows and two highs in every 24 h 50 min', () => {
    const span = 2 * TIDE_PERIOD_TICKS;
    expect(span / MIN).toBe(1490);
    for (const from of [0, 1, 5000, 44_700, 300_001, 777_777]) {
      const turns = nextTurns(from, 8).filter((t) => t.tick <= from + span);
      expect(turns.filter((t) => t.kind === 'low')).toHaveLength(2);
      expect(turns.filter((t) => t.kind === 'high')).toHaveLength(2);
    }
  });

  it('puts each low about 50 in-game minutes later each day', () => {
    for (let k = 0; k < 40; k++) {
      const low = k * TIDE_PERIOD_TICKS;
      const next = low + 2 * TIDE_PERIOD_TICKS;
      const shift = ((next - low) % DAY_TICKS) / MIN;
      expect(shift).toBeGreaterThanOrEqual(40);
      expect(shift).toBeLessThanOrEqual(60);
    }
  });

  it('turns exactly where nextTurns says: a low is a minimum and a high a maximum', () => {
    for (const t of nextTurns(100_000, 6)) {
      const before = tideHeight(t.tick - 600);
      const after = tideHeight(t.tick + 600);
      if (t.kind === 'low') expect(t.height).toBeLessThan(Math.min(before, after) + 1e-9);
      else expect(t.height).toBeGreaterThan(Math.max(before, after) - 1e-9);
    }
  });

  it('has exactly one lowest low a week, and isLowestTide holds for two hours around it', () => {
    for (let week = 0; week < 8; week++) {
      const low = lowestOfWeek(week);
      expect(weekOf(low)).toBe(week);
      expect(low % TIDE_PERIOD_TICKS).toBe(0);
      const start = week * WEEK - 4 * 1800;
      let lower = 0;
      for (let k = Math.ceil(start / TIDE_PERIOD_TICKS); k * TIDE_PERIOD_TICKS < start + WEEK; k++)
        if (tideHeight(k * TIDE_PERIOD_TICKS) < tideHeight(low) - 1e-9) lower++;
      expect(lower).toBe(0);
      const hour = 60 * MIN;
      expect(isLowestTide(low - hour)).toBe(true);
      expect(isLowestTide(low + hour)).toBe(true);
      expect(isLowestTide(low - hour - 1)).toBe(false);
      expect(isLowestTide(low + hour + 1)).toBe(false);
      expect(isLowestTide(low)).toBe(true);
    }
  });

  it('reaches 0 at the spring lows and stays within 25 to 35 at the neap lows', () => {
    for (let week = 0; week < 8; week++) {
      const start = week * WEEK - 4 * 1800;
      const lows: number[] = [];
      const highs: number[] = [];
      for (
        let k = Math.ceil(start / TIDE_PERIOD_TICKS);
        k * TIDE_PERIOD_TICKS < start + WEEK;
        k++
      ) {
        lows.push(tideHeight(k * TIDE_PERIOD_TICKS));
        highs.push(tideHeight(k * TIDE_PERIOD_TICKS + TIDE_HALF_TICKS));
      }
      expect(Math.min(...lows)).toBeLessThan(1);
      expect(Math.max(...highs)).toBeGreaterThan(99);
      // Lows near the neap: the highest low of the week.
      expect(Math.max(...lows)).toBeGreaterThanOrEqual(25);
      expect(Math.max(...lows)).toBeLessThanOrEqual(35);
      expect(Math.min(...highs)).toBeGreaterThanOrEqual(65);
      expect(Math.min(...highs)).toBeLessThanOrEqual(75);
    }
  });

  it('reads a bite change from the tide: none near low, most near high (POW-M8-06)', () => {
    let low = 0;
    while (tideState(low) !== 'low') low += TIDE_HALF_TICKS;
    let high = TIDE_HALF_TICKS;
    while (tideState(high) !== 'high') high += TIDE_HALF_TICKS * 2;
    expect(tideFishingBitePct(low)).toBe(0);
    expect(tideFishingBitePct(high)).toBe(TIDE_FISHING.fishingBitePct.high);
    expect(TIDE_FISHING.fishingBitePct.high).toBeGreaterThan(TIDE_FISHING.fishingBitePct.rising);
  });
});

/** A corridor on row 10: tidal band 6 on x 1 to 9, dry elsewhere. Everything off the row is rock. */
function strip(opts: { water?: number[] } = {}): { s: SimState; me: number; w: TileWorld } {
  const s = createDemoState(7, 0, 'saltreach');
  s.region = 'saltreach';
  const w = new TileWorld();
  const c = createChunk(0, 0);
  c.collision.fill(Solid.Full);
  for (let x = 0; x < 32; x++) c.collision[10 * 32 + x] = Solid.None;
  for (const x of opts.water ?? []) c.collision[10 * 32 + x] = Solid.Water;
  for (let x = 1; x <= 9; x++) c.tide[10 * 32 + x] = 6;
  w.set(c);
  s.world = w;
  const f = feetAt(5, 10);
  const me = createAvatar(s, f.x, f.y);
  return { s, me, w };
}

/** The first tick at which the height reaches `h` going up, from tick 0. */
function risesTo(h: number): number {
  let t = 0;
  while (!(tideHeight(t) >= h && tideHeight(t - 1) < h)) t++;
  return t;
}

describe('flooding', () => {
  it('floods a band 6 tile at h = 60 and dries below it', () => {
    const { s, w } = strip();
    const up = risesTo(60);
    s.worldTick = up - 1;
    tideSystem(s);
    expect(isFlooded(s, 5, 10)).toBe(false);
    expect(w.solidAt(5, 10)).toBe(Solid.None);
    s.worldTick = up;
    tideSystem(s);
    expect(isFlooded(s, 5, 10)).toBe(true);
    expect(w.solidAt(5, 10)).toBe(Solid.Water);
    expect(w.isFloodedAt(5, 10)).toBe(true);
    // A tile that never floods is never flooded.
    expect(isFlooded(s, 12, 10)).toBe(false);
    // Back down below 60.
    let down = up;
    while (tideHeight(down) >= 60) down++;
    s.worldTick = down;
    tideSystem(s);
    expect(isFlooded(s, 5, 10)).toBe(false);
    expect(w.solidAt(5, 10)).toBe(Solid.None);
  });

  it('places no spawn on a flooded tile, and spawns when it dries', () => {
    const { s } = strip();
    // Dawnmeadow's rooms are in the build; the tide does not care which region it floods.
    s.region = 'dawnmeadow';
    const id = createSpawner(s, 'spawner.mossling', 5 * 16 + 8, 10 * 16 + 14);
    const sp = getComp(s.entities, id, 'spawner')!;
    const up = risesTo(60);
    s.worldTick = up;
    tideSystem(s);
    for (let i = 0; i < 2000; i++) spawnerSystem(s);
    expect(sp.members).toHaveLength(0);
    let down = up;
    while (tideHeight(down) >= 60) down++;
    s.worldTick = down;
    tideSystem(s);
    for (let i = 0; i < 4000; i++) spawnerSystem(s);
    expect(sp.members.length).toBeGreaterThan(0);
  });

  it('never routes a Traveler across a tidal tile, flooded or not', () => {
    const { s, w } = strip();
    s.worldTick = 0;
    tideSystem(s);
    expect(isFlooded(s, 5, 10)).toBe(false);
    expect(findPath(w, { x: 0, y: 10 }, { x: 12, y: 10 })).toBeNull();
    expect(findPath(w, { x: 10, y: 10 }, { x: 14, y: 10 })).not.toBeNull();
  });

  it('hides a node on a flooded tile, and brings it back with its state when the tile dries', () => {
    const { s, me } = strip();
    const kind = Object.keys(NODES)[0]!;
    const node = spawnNode(s, kind, 6 * 16 + 8, 10 * 16 + 14);
    s.entities.comps.node[node]!.readyAt = 0;
    const p = feetAt(5, 10);
    s.entities.comps.pos[me]!.x = p.x;
    s.entities.comps.pos[me]!.y = p.y;
    s.entities.comps.avatar[me]!.facing = 1 as never;
    s.worldTick = 0;
    tideSystem(s);
    expect(entityFlooded(s, node)).toBe(false);
    expect(nodeReady(s, node)).toBe(true);
    s.entities.comps.node[node]!.readyAt = 5;
    const up = risesTo(60);
    s.worldTick = up;
    tideSystem(s);
    expect(entityFlooded(s, node)).toBe(true);
    expect(nodeReady(s, node)).toBe(false);
    expect(contextTarget(s, me)).not.toBe(node);
    let down = up;
    while (tideHeight(down) >= 60) down++;
    s.worldTick = down;
    tideSystem(s);
    expect(entityFlooded(s, node)).toBe(false);
    expect(nodeReady(s, node)).toBe(true);
    expect(s.entities.comps.node[node]!.readyAt).toBe(5);
  });
});

describe('stranding', () => {
  const tileOfAvatar = (s: SimState, me: number): { x: number; y: number } => {
    const p = getComp(s.entities, me, 'pos')!;
    return { x: Math.floor(p.x / 256 / 16), y: Math.floor((p.y / 256 - 1) / 16) };
  };

  it('moves the avatar to the nearest dry tile, east on a tie, with stamina 0 and nothing lost', () => {
    const { s, me } = strip();
    const hp = getComp(s.entities, me, 'pools')!.hp;
    const items = JSON.stringify(getComp(s.entities, me, 'inventory'));
    // With stamina in the bar a flooding tile starts a swim (swim.test.ts). With none, it strands.
    getComp(s.entities, me, 'pools')!.sta = 0;
    s.worldTick = risesTo(60);
    clearEvents(s.events);
    tideSystem(s);
    expect(tileOfAvatar(s, me)).toEqual({ x: 10, y: 10 });
    expect(getComp(s.entities, me, 'pools')!.sta).toBe(0);
    expect(getComp(s.entities, me, 'pools')!.hp).toBe(hp);
    expect(JSON.stringify(getComp(s.entities, me, 'inventory'))).toBe(items);
    expect(s.events.list.filter((e) => e.type === 'tideStranded')).toHaveLength(1);
  });

  it('never lands across open sea it could not have walked to', () => {
    const { s, me } = strip({ water: [10, 11, 12] });
    getComp(s.entities, me, 'pools')!.sta = 0;
    s.worldTick = risesTo(60);
    tideSystem(s);
    expect(tileOfAvatar(s, me)).toEqual({ x: 0, y: 10 });
  });

  it('finds the nearest tile from any tidal tile within 64 steps', () => {
    const { s } = strip();
    s.worldTick = risesTo(90);
    tideSystem(s);
    for (let x = 1; x <= 9; x++) {
      const to = nearestDryTile(s, { x, y: 10 });
      expect(to).not.toBeNull();
      expect(to!.steps).toBeLessThanOrEqual(64);
    }
  });

  it('is the same offline as online for a still avatar across a tide turn', () => {
    const run = (online: boolean): { x: number; y: number; sta: number; h: number } => {
      const { s, me, w } = strip();
      getComp(s.entities, me, 'pools')!.sta = 0;
      const t0 = risesTo(60) - 400;
      const t1 = t0 + 2 * TIDE_HALF_TICKS;
      const at = (t: number): void => {
        s.worldTick = t;
        tideSystem(s);
      };
      if (online) for (let t = t0; t <= t1; t++) at(t);
      else at(t1);
      const p = getComp(s.entities, me, 'pos')!;
      return {
        x: p.x,
        y: p.y,
        sta: getComp(s.entities, me, 'pools')!.sta,
        h: w.tideHeight,
      };
    };
    expect(run(false)).toEqual(run(true));
  });
});

describe('the bells', () => {
  it("rings Lampwick's bell exactly 60 in-game minutes before the causeway floods, every turn of a week", () => {
    const { s } = strip();
    const warns: number[] = [];
    const floods: number[] = [];
    const harbor: number[] = [];
    const start = 3 * DAY_TICKS;
    for (let t = start; t < start + WEEK; t++) {
      s.worldTick = t;
      clearEvents(s.events);
      tideSystem(s);
      for (const e of s.events.list)
        if (e.type === 'tideBell') {
          if (e.bell === 'lampwick' && e.kind === 'warn') warns.push(t);
          else if (e.bell === 'lampwick' && e.kind === 'flood') floods.push(t);
          else if (e.bell === 'harbor') harbor.push(t);
        }
    }
    expect(floods.length).toBeGreaterThanOrEqual(13);
    expect(warns).toHaveLength(floods.length);
    // Each flood has a warn exactly one in-game hour before it (the first flood may begin before the window).
    for (const f of floods) expect(warns).toContain(f - 60 * MIN);
    // The harbor bell rings at every turn, and only at a turn.
    for (const t of harbor) expect(t % TIDE_HALF_TICKS).toBe(0);
    expect(harbor).toHaveLength(
      Math.floor((start + WEEK - 1) / TIDE_HALF_TICKS) - Math.ceil(start / TIDE_HALF_TICKS) + 1,
    );
  });

  it('rings nothing outside Saltreach', () => {
    const { s } = strip();
    s.region = 'dawnmeadow';
    for (let t = 0; t < 2 * TIDE_PERIOD_TICKS; t += 7) {
      s.worldTick = t;
      clearEvents(s.events);
      tideSystem(s);
      expect(s.events.list.some((e) => e.type === 'tideBell')).toBe(false);
    }
  });
});

describe('chunk format version 3', () => {
  it('decodes a version 2 chunk with no tidal tiles', () => {
    const bytes = new Uint8Array(readFileSync('baked/world/dawnmeadow/chunk-0-0.bin'));
    expect(bytes[4]).toBe(2);
    const c = decodeChunk(bytes);
    expect(c.tide.every((b) => b === 0)).toBe(true);
  });

  it('round trips a tide layer as version 3, and writes version 2 when there is none', () => {
    const c = createChunk(3, 4);
    expect(encodeChunk(c)[4]).toBe(2);
    c.tide[100] = 6;
    c.tide[101] = 1;
    c.elevation[5] = 3;
    const bytes = encodeChunk(c);
    expect(bytes[4]).toBe(3);
    const back = decodeChunk(bytes);
    expect(back.tide[100]).toBe(6);
    expect(back.tide[101]).toBe(1);
    expect(back.tide[102]).toBe(0);
    expect(back.elevation[5]).toBe(3);
  });

  it('keeps a day count: the week turns at dawn', () => {
    expect(dayIndex(0)).toBe(0);
    expect(weekOf(0)).toBe(0);
  });
});
