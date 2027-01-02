import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { MOVEMENT } from '../../src/content/balance/movement';
import { SWIM } from '../../src/content/balance/swim';
import { Terrain } from '../../src/content/world/tileset';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import {
  isSwimming,
  swimDrain,
  swimDrainTicks,
  swimRow,
  swimSpeedPct,
  swimSystem,
} from '../../src/sim/swim';
import { createDemoState, type SimState } from '../../src/sim/state';
import { nudge, movementSystem } from '../../src/sim/systems/movement';
import { poolsSystem } from '../../src/sim/systems/pools';
import { tideHeight, tideSystem } from '../../src/sim/tide';
import { Solid, createChunk, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps/index';
import { TileWorld } from '../../src/sim/world/world';

/**
 * Row y = 10: dry sand at x 0 to 3, shallows at 4 to 9, deep water at 10 to 12, tidal sand (band 6)
 * at 14 to 16 with dry sand either side. Every other row is wall.
 */
function bay(): { s: SimState; me: number; w: TileWorld } {
  const s = createDemoState(7, 0, 'saltreach');
  s.region = 'saltreach';
  const w = new TileWorld();
  const c = createChunk(0, 0);
  c.collision.fill(Solid.Full);
  for (let x = 0; x < 32; x++) {
    c.collision[10 * 32 + x] = Solid.None;
    c.ground[10 * 32 + x] = Terrain.Sand;
  }
  for (let x = 4; x <= 9; x++) c.ground[10 * 32 + x] = Terrain.Shallows;
  for (let x = 10; x <= 12; x++) {
    c.collision[10 * 32 + x] = Solid.Water;
    c.ground[10 * 32 + x] = Terrain.Sea;
  }
  for (let x = 14; x <= 16; x++) c.tide[10 * 32 + x] = 6;
  w.set(c);
  s.world = w;
  const f = feetAt(6, 10);
  const me = createAvatar(s, f.x, f.y);
  return { s, me, w };
}

const setPoints = (s: SimState, me: number, n: number): void => {
  getComp(s.entities, me, 'skills')!.points['skill.athletics'] = n;
};
const place = (s: SimState, me: number, tx: number): void => {
  const p = feetAt(tx, 10);
  const pos = s.entities.comps.pos[me]!;
  pos.x = p.x;
  pos.y = p.y;
};
const tileOf = (s: SimState, me: number): number =>
  Math.floor(getComp(s.entities, me, 'pos')!.x / 256 / 16);

function risesTo(h: number): number {
  let t = 0;
  while (!(tideHeight(t) >= h && tideHeight(t - 1) < h)) t++;
  return t;
}

describe('the swim table (POW-M8-05 part A)', () => {
  it('matches the table at Athletics 0, 25 and 50', () => {
    expect(SWIM.table.map((r) => r.points)).toEqual([0, 25, 50]);
    for (const row of SWIM.table) {
      expect(swimSpeedPct(row.points)).toBe(row.speedPct);
      expect(swimDrainTicks(row.points)).toBe(row.barSeconds * SWIM.ticksPerSecond);
    }
    // Rank 0 is about 40% and 20 s, rank 50 about 70% and 90 s.
    expect(swimRow(0)).toMatchObject({ speedPct: 40, barSeconds: 20 });
    expect(swimRow(50)).toMatchObject({ speedPct: 70, barSeconds: 90 });
    // In between is a straight line, and past the last row holds.
    expect(swimSpeedPct(12.5)).toBeCloseTo(47.5);
    expect(swimSpeedPct(80)).toBe(70);
  });

  it('spreads the drain so a full bar lasts exactly the table time', () => {
    for (const points of [0, 25, 50]) {
      const total = swimDrainTicks(points);
      let sum = 0;
      for (let k = 0; k < total; k++) sum += swimDrain(1000, points, 5000 + k);
      expect(sum).toBe(1000);
    }
  });
});

describe('swimming', () => {
  it('starts on Shallows, ends on land, and never on deep water', () => {
    const { s, me } = bay();
    expect(isSwimming(s, me)).toBe(true);
    place(s, me, 2);
    expect(isSwimming(s, me)).toBe(false);
    place(s, me, 4);
    expect(isSwimming(s, me)).toBe(true);
  });

  it('swims at the table speed at Athletics 0, 25 and 50', () => {
    for (const points of [0, 25, 50]) {
      const { s, me } = bay();
      setPoints(s, me, points);
      const a = s.entities.comps.avatar[me]!;
      a.intent = 2 as never;
      a.full = true;
      for (let i = 0; i < 6; i++) movementSystem(s);
      expect(getComp(s.entities, me, 'vel')!.x).toBe(
        Math.round((MOVEMENT.walkSpeed * swimSpeedPct(points)) / 100),
      );
    }
  });

  it('does not sprint in the water', () => {
    const { s, me } = bay();
    const a = s.entities.comps.avatar[me]!;
    a.intent = 6 as never;
    a.full = true;
    for (let i = 0; i < 40; i++) {
      s.tick++;
      movementSystem(s);
      if (tileOf(s, me) <= 4) place(s, me, 8);
    }
    expect(a.sprinting).toBe(false);
  });

  it('drains the whole bar in the table time and then washes ashore', () => {
    for (const points of [0, 25, 50]) {
      const { s, me } = bay();
      setPoints(s, me, points);
      const pools = getComp(s.entities, me, 'pools')!;
      pools.sta = pools.staMax;
      const total = swimDrainTicks(points);
      let ticks = 0;
      while (pools.sta > 0 && ticks < total + 5) {
        s.tick++;
        swimSystem(s);
        ticks++;
      }
      // The drain is spread by tick phase, so a bar may empty one tick early.
      expect(Math.abs(ticks - total)).toBeLessThanOrEqual(1);
      expect(pools.sta).toBe(0);
    }
  });

  it('does not regenerate stamina in the water, and does on land', () => {
    const { s, me } = bay();
    const pools = getComp(s.entities, me, 'pools')!;
    pools.sta = 100;
    pools.lastSpend = -1000;
    s.tick = 5000;
    poolsSystem(s);
    expect(pools.sta).toBe(100);
    place(s, me, 2);
    poolsSystem(s);
    expect(pools.sta).toBeGreaterThan(100);
  });

  it('pays Athletics for distance swum', () => {
    const { s, me } = bay();
    const before = JSON.stringify(getComp(s.entities, me, 'skills'));
    swimSystem(s);
    for (let tx = 4; tx <= 9; tx++) {
      place(s, me, tx);
      swimSystem(s);
    }
    for (let tx = 9; tx >= 4; tx--) {
      place(s, me, tx);
      swimSystem(s);
    }
    expect(JSON.stringify(getComp(s.entities, me, 'skills'))).not.toBe(before);
  });

  it('washes ashore at stamina 0: nearest dry tile, Health and inventory unchanged', () => {
    const { s, me } = bay();
    const pools = getComp(s.entities, me, 'pools')!;
    const hp = pools.hp;
    const items = JSON.stringify(getComp(s.entities, me, 'inventory'));
    pools.sta = 0;
    place(s, me, 8);
    clearEvents(s.events);
    swimSystem(s);
    expect(isSwimming(s, me)).toBe(false);
    expect(s.world!.terrainAt!(tileOf(s, me), 10, 0)).toBe(Terrain.Sand);
    expect(tileOf(s, me)).toBeLessThanOrEqual(3);
    expect(pools.sta).toBe(0);
    expect(pools.hp).toBe(hp);
    expect(JSON.stringify(getComp(s.entities, me, 'inventory'))).toBe(items);
    const ev = s.events.list.filter((e) => e.type === 'tideStranded');
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ cause: 'swim' });
  });

  it('starts a swim when a tile floods under the avatar, and strands only at stamina 0', () => {
    const { s, me } = bay();
    place(s, me, 15);
    const pools = getComp(s.entities, me, 'pools')!;
    expect(pools.sta).toBeGreaterThan(0);
    s.worldTick = risesTo(60);
    clearEvents(s.events);
    tideSystem(s);
    swimSystem(s);
    expect(tileOf(s, me)).toBe(15);
    expect(isSwimming(s, me)).toBe(true);
    expect(s.events.list.some((e) => e.type === 'tideStranded')).toBe(false);
    pools.sta = 0;
    tideSystem(s);
    expect(isSwimming(s, me)).toBe(false);
    expect(s.events.list.some((e) => e.type === 'tideStranded')).toBe(true);
  });

  it('refuses attack, dodge, technique, gather and mount while swimming', () => {
    const { s, me } = bay();
    const f = getComp(s.entities, me, 'fighter')!;
    const snap = (): string => JSON.stringify([f, getComp(s.entities, me, 'pools')]);
    const idle = snap();
    s.taming.mounted = false;
    applyAvatarCommand(s, me, { type: 'attack' });
    applyAvatarCommand(s, me, { type: 'dodge', dir: 2 as never });
    applyAvatarCommand(s, me, { type: 'technique', slot: 0, phase: 'press', aim: null });
    applyAvatarCommand(s, me, { type: 'interact' });
    applyAvatarCommand(s, me, { type: 'reel', on: true });
    applyAvatarCommand(s, me, { type: 'companion', op: 'mount' });
    expect(snap()).toBe(idle);
    expect(f.state).toBe('idle');
    expect(s.taming.mounted).toBe(false);
    // The same dodge on land is taken.
    place(s, me, 2);
    applyAvatarCommand(s, me, { type: 'dodge', dir: 2 as never });
    expect(snap()).not.toBe(idle);
  });

  it('drops the mount on entering the water', () => {
    const { s } = bay();
    s.taming.mounted = true;
    swimSystem(s);
    expect(s.taming.mounted).toBe(false);
  });

  it('keeps deep Water solid: the swimmer stops at its edge', () => {
    const { s, me, w } = bay();
    expect(w.solidAt(10, 10)).toBe(Solid.Water);
    place(s, me, 9);
    for (let i = 0; i < 40; i++) nudge(s, me, 256 * 4, 0);
    expect(tileOf(s, me)).toBe(9);
  });

  it('keeps a land creature out of the shallows', () => {
    const { s } = bay();
    const id = spawnCreature(s, 'creature.mossling', 3 * 16 + 8, 10 * 16 + 14);
    for (let i = 0; i < 60; i++) nudge(s, id, 256 * 3, 0);
    const p = getComp(s.entities, id, 'pos')!;
    expect(Math.floor(p.x / 256 / 16)).toBeLessThanOrEqual(3);
  });
});

describe('the shallows bake', () => {
  // The hash of every open world chunk of the region, taken before shallows existed (POW-M8-05 part
  // A). The dungeons lie below row 12 and are drawn anew (POW-M8-12), so they are left out.
  // Whisperwood's was taken again when Mossgate's request board was placed (POW-M8-25): one chunk.
  const DUNGEON_ROW = 12;
  const BEFORE: Record<string, string> = {
    // Both taken again when POW-M8-10 part A placed the crossings at the route ends: the chunks
    // that hold them (Dawnmeadow 0-4 and 11-7, Whisperwood 10-3, 11-4 and 11-6) and nothing else.
    // Dawnmeadow's once more when Orla moved to the yard's opening (POW-M8-30): chunk 5-6.
    // Both again when POW-M9-03 part A opened the west yard's gaps, ran the coast road to the edge and
    // laid planks to the Reedwalk: chunks 0-4 and 11-7, and Whisperwood's 0-8.
    // Dawnmeadow's when POW-M8-32 moved the west yard's ways in to its north wall: chunk 0-4.
    // Both when POW-M8-33 laid the wood road: chunks 0-5, 1-4 and 1-5, and Whisperwood's 10-5 and 11-5.
    // Both when POW-M8-35 took the west yard away, straightened the cliffs and drew natural water.
    // Both when POW-M8-38 put Thornwall Keep where the climb was: chunks 1-3 and 1-4, and Whisperwood's 10-3.
    // Both when POW-M9-09 cut the stairs to the Undercroft: chunk 5-5, and Whisperwood's 9-6.
    // Dawnmeadow's when POW-M9-23 took eight trees and patches out of the walls of Hearthford: chunks 5-6, 6-5 and 6-6.
    // Dawnmeadow's when POW-M9-24 took the fence off Reedmouth's jetty: chunk 9-7.
    // Both when POW-M9-30 moved the note off the hedge maze's chest (chunk 4-4), and gave Whisperwood
    // its jetty crayfish, a Mireling and wild honeygrapes (chunks 3-4, 3-8, 4-1, 5-1 and 5-2).
    // Both when POW-M10-04 set the old writing out, and Whisperwood's fallen giant came down off the cliffs.
    // Dawnmeadow's when POW-M12-12 put a sign by the shepherd's hut, and a berry bush and a hare by the
    // Lark bridge: chunks 3-7, 7-5 and 7-6.
    // Both when POW-M9-35 gave every way in its own drawing, broke the arch at Fernside and moved the inn's cellar.
    // Dawnmeadow's when POW-M12-31 built Hearthford a well: chunk 5-6.
    // Dawnmeadow's when POW-M12-32 gave Hearthford a bigger fountain and stalls: chunks 5-6 and 6-6.
    dawnmeadow: '35e09fb81a49d83fed615a4931279190778609e5d3fb541cb4871e2ffc818f7c',
    // Taken again when POW-M8-09 part C placed Whisperwood's fishing spots and the goat ledges, and
    // when POW-M8-10 placed the Singulars' sites (the fairy ring, Mother Agaric's pot and the rest).
    // And when POW-M9-02 opened the three ways to Sunken Mire: chunks 0-8, 4-10 and 5-10.
    whisperwood: '5074dcc6049942d3d3115605e848696b5e230ca2240d8e7dff250fb8d736690f',
  };
  const hashOf = (id: string): string => {
    const files = bakeRegion(REGION_SPECS[id], STAMPS);
    const h = createHash('sha256');
    for (const k of [...files.keys()].sort()) {
      const row = /chunk-\d+-(\d+)\.bin$/.exec(k)?.[1];
      if (row === undefined || Number(row) >= DUNGEON_ROW) continue;
      h.update(k);
      h.update(files.get(k) as Uint8Array | string);
    }
    return h.digest('hex');
  };

  it('bakes Dawnmeadow and Whisperwood byte for byte as before', () => {
    for (const id of Object.keys(BEFORE)) {
      expect(REGION_SPECS[id]?.shallows).toBeUndefined();
      expect(hashOf(id)).toBe(BEFORE[id]);
    }
  });

  it('paints Saltreach shallows only on sea tiles, in a ring beside the land', () => {
    const spec = REGION_SPECS['saltreach']!;
    expect(spec.shallows).toBeDefined();
    const flat = spec.shallows!.join('');
    expect(flat).toContain('1');
    const files = bakeRegion(spec, STAMPS);
    let shallows = 0;
    for (const [name, v] of files) {
      if (!name.endsWith('.bin') || typeof v === 'string') continue;
      const c = decodeChunk(v);
      for (let i = 0; i < c.ground.length; i++) {
        if (c.ground[i] !== Terrain.Shallows) continue;
        shallows++;
        expect(c.collision[i]).toBe(Solid.None);
      }
    }
    expect(shallows).toBeGreaterThan(500);
  });
});
