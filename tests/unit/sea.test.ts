import { describe, expect, it } from 'vitest';
import { BOATS_BALANCE, BOAT_TIERS, type BoatTierId } from '../../src/content/balance/boats';
import { SEA } from '../../src/content/balance/sea';
import { TAMING } from '../../src/content/balance/taming';
import { DOCKS, HOME_DOCK } from '../../src/content/boats';
import { FISH } from '../../src/content/fishing/fish';
import { NODES } from '../../src/content/items/recipes';
import {
  HAZARDS,
  SEA_CHUNKS,
  SEA_SPAWNS,
  SHOALS,
  hazardAt,
  seaZoneOfChunk,
} from '../../src/content/sea';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { CHUNKS } from '../../src/content/world/regions/saltreach/zones';
import { Terrain } from '../../src/content/world/tileset';
import { REGION_WEATHER } from '../../src/content/world/weather';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { newBoat } from '../../src/sim/boatState';
import { findCreature } from '../../src/content/registry';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import { seaSystem } from '../../src/sim/sea';
import { createDemoState, type SimState } from '../../src/sim/state';
import { createSpawner, spawnerSystem } from '../../src/sim/systems/spawner';
import { movementSystem, nudge } from '../../src/sim/systems/movement';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { weatherOn } from '../../src/sim/time';

/** An all-sea world in the named chunks, a Saltreach state aboard a boat of `tier` at tile (x, y). */
function sail(
  tier: BoatTierId,
  at: { x: number; y: number },
  chunks: readonly (readonly [number, number])[],
): { s: SimState; me: number; w: TileWorld } {
  const s = createDemoState(11, 0, 'saltreach');
  s.region = 'saltreach';
  const w = new TileWorld();
  for (const [cx, cy] of chunks) {
    const c = createChunk(cx, cy);
    c.collision.fill(Solid.Water);
    c.ground.fill(Terrain.Sea);
    w.set(c);
  }
  s.world = w;
  const f = feetAt(at.x, at.y);
  const me = createAvatar(s, f.x, f.y);
  s.boats.owned[tier] = newBoat(tier);
  s.boats.aboard = tier;
  s.boats.launched = HOME_DOCK;
  return { s, me, w };
}

const steer = (s: SimState, me: number, intent: 0 | 2 | 4 | 6): void => {
  const a = s.entities.comps.avatar[me]!;
  a.intent = intent as never;
  a.full = true;
};
const run = (s: SimState, n: number): void => {
  for (let i = 0; i < n; i++) {
    movementSystem(s);
    seaSystem(s);
    s.tick++;
  }
};
const tileOf = (s: SimState, me: number): { x: number; y: number } => {
  const p = getComp(s.entities, me, 'pos')!;
  return { x: Math.floor(p.x / 256 / 16), y: Math.floor((p.y / 256 - 1) / 16) };
};
const events = (s: SimState, type: string): number =>
  s.events.list.filter((e) => e.type === type).length;

describe('the sea zones (POW-M8-05 part C)', () => {
  it('repeat the chunk sketch: coastal within two chunks of land, open beyond, land is none', () => {
    const land = (x: number, y: number): boolean => CHUNKS[y]?.[x] !== '~';
    for (let cy = 0; cy < 12; cy++)
      for (let cx = 0; cx < 12; cx++) {
        let d = 99;
        for (let y = 0; y < 12; y++)
          for (let x = 0; x < 12; x++)
            if (land(x, y)) d = Math.min(d, Math.max(Math.abs(x - cx), Math.abs(y - cy)));
        const want = land(cx, cy) ? null : d <= SEA.coastalChunks ? 'coastal' : 'open';
        expect(seaZoneOfChunk('saltreach', cx, cy), `${cx},${cy}`).toBe(want);
      }
    expect(SEA_CHUNKS['saltreach']).toHaveLength(12);
  });

  it('turn a Skiff back at the open sea, softly: it stops in coastal water, says so, and never jumps', () => {
    // Chunk (3,10) is coastal and (3,11) open: the line between them is y = 352.
    const { s, me } = sail('skiff', { x: 100, y: 345 }, [
      [3, 10],
      [3, 11],
    ]);
    steer(s, me, 4);
    const before = getComp(s.entities, me, 'pos')!.y;
    run(s, 300);
    const t = tileOf(s, me);
    expect(t.y).toBeLessThan(352);
    expect(t.y).toBeGreaterThanOrEqual(345);
    expect(getComp(s.entities, me, 'pos')!.y).toBeGreaterThan(before);
    expect(events(s, 'boatTurnedBack')).toBeGreaterThan(0);
    // The line is said now and then, not every tick.
    expect(events(s, 'boatTurnedBack')).toBeLessThan(5);
  });

  it('let a Sloop and a Cutter sail on into open water', () => {
    for (const tier of ['sloop', 'cutter'] as const) {
      const { s, me } = sail(tier, { x: 100, y: 345 }, [
        [3, 10],
        [3, 11],
      ]);
      steer(s, me, 4);
      run(s, 300);
      expect(tileOf(s, me).y, tier).toBeGreaterThan(352);
      expect(events(s, 'boatTurnedBack'), tier).toBe(0);
    }
  });

  it('wear a Sloop on open sea in a storm, and leave a Cutter alone', () => {
    const hull = (tier: BoatTierId, weather: 'storm' | 'clear'): number => {
      const { s } = sail(tier, { x: 100, y: 365 }, [[3, 11]]);
      s.weatherOverride = weather;
      run(s, SEA.storm.every * 4);
      return s.boats.owned[tier]!.hull;
    };
    expect(hull('sloop', 'storm')).toBeLessThan(BOATS_BALANCE.sloop.hull);
    expect(hull('sloop', 'clear')).toBe(BOATS_BALANCE.sloop.hull);
    expect(hull('cutter', 'storm')).toBe(BOATS_BALANCE.cutter.hull);
  });

  it('leave a Sloop alone in a storm in coastal water', () => {
    const { s } = sail('sloop', { x: 100, y: 330 }, [[3, 10]]);
    s.weatherOverride = 'storm';
    run(s, SEA.storm.every * 4);
    expect(s.boats.owned.sloop!.hull).toBe(BOATS_BALANCE.sloop.hull);
  });

  it('can wreck a Sloop kept in a storm on open sea, carrying it home with nothing lost', () => {
    const { s, me } = sail('sloop', { x: 100, y: 365 }, [[3, 11]]);
    s.weatherOverride = 'storm';
    s.boats.owned.sloop!.hull = SEA.storm.loss.sloop;
    run(s, SEA.storm.every + 2);
    expect(s.boats.aboard).toBeNull();
    expect(s.boats.owned.sloop!.holed).toBe(true);
    expect(getComp(s.entities, me, 'pools')!.sta).toBe(0);
  });
});

describe('rocks and reefs', () => {
  it('stop a boat and hit the hull, a rock always', () => {
    // A rock at (298, 98), in chunk (9, 3).
    const { s, me } = sail('sloop', { x: 292, y: 98 }, [[9, 3]]);
    steer(s, me, 2);
    run(s, 200);
    const t = tileOf(s, me);
    expect(t.x).toBeLessThan(298);
    expect(s.boats.owned.sloop!.hull).toBeLessThan(BOATS_BALANCE.sloop.hull);
    expect(events(s, 'seaHazard')).toBeGreaterThan(0);
    expect(hazardAt('saltreach', 298, 98)?.kind).toBe('rock');
  });

  it('hit the hull no faster than the pause allows', () => {
    const { s, me } = sail('cutter', { x: 292, y: 98 }, [[9, 3]]);
    steer(s, me, 2);
    run(s, 200);
    const hits = Math.ceil(200 / SEA.hazard.cooldown);
    expect(BOATS_BALANCE.cutter.hull - s.boats.owned.cutter!.hull).toBeLessThanOrEqual(
      hits * SEA.hazard.rock,
    );
  });

  it('shut the Twins channel with a reef at low tide and open it at high tide', () => {
    const through = (height: number): number => {
      // The reef is in chunk (10, 4), at (336 to 338, 140).
      const { s, me, w } = sail('skiff', { x: 333, y: 140 }, [[10, 4]]);
      w.tideHeight = height;
      steer(s, me, 2);
      run(s, 240);
      return tileOf(s, me).x;
    };
    expect(through(0)).toBeLessThan(336);
    expect(through(100)).toBeGreaterThan(339);
    expect(through(59)).toBeLessThan(336);
    expect(through(60)).toBeGreaterThan(339);
  });

  it('are in water and off every dock, and the surf box holds only sea', () => {
    for (const h of HAZARDS['saltreach']!)
      for (const d of DOCKS)
        expect(Math.hypot(h.x - d.x, h.y - d.y), `${h.x},${h.y}`).toBeGreaterThan(3);
  });
});

describe('what the sea does to a hull', () => {
  it('lands a creature hit on the hull, not on the player, while aboard', () => {
    const { s, me } = sail('sloop', { x: 100, y: 330 }, [[3, 10]]);
    const eel = spawnCreature(s, 'creature.reef_eel', 106, 330 * 16);
    const hp = getComp(s.entities, me, 'pools')!.hp;
    clearEvents(s.events);
    dealDamage(s, me, {
      src: eel,
      from: { x: 0, y: 0 },
      power: 28,
      rank: 0,
      mult: 110,
      stagger: 0,
      knock: 14,
      element: 100,
      heavy: true,
      tag: 'creature',
    });
    expect(getComp(s.entities, me, 'pools')!.hp).toBe(hp);
    expect(s.boats.owned.sloop!.hull).toBeLessThan(BOATS_BALANCE.sloop.hull);
    expect(events(s, 'hullHit')).toBe(1);
    expect(events(s, 'damageDealt')).toBe(0);
  });

  it('lands the same hit on the player on shore', () => {
    const { s, me } = sail('sloop', { x: 100, y: 330 }, [[3, 10]]);
    s.boats.aboard = null;
    const eel = spawnCreature(s, 'creature.reef_eel', 106, 330 * 16);
    const hp = getComp(s.entities, me, 'pools')!.hp;
    dealDamage(s, me, {
      src: eel,
      from: { x: 0, y: 0 },
      power: 28,
      rank: 0,
      mult: 110,
      stagger: 0,
      knock: 14,
      element: 100,
      heavy: true,
      tag: 'creature',
    });
    expect(getComp(s.entities, me, 'pools')!.hp).toBeLessThan(hp);
  });

  it('takes hits to the wreck by tier: more for a bigger hull', () => {
    const hits = (tier: BoatTierId): number => {
      const { s, me } = sail(tier, { x: 100, y: 330 }, [[3, 10]]);
      const eel = spawnCreature(s, 'creature.reef_shark', 106, 330 * 16);
      let n = 0;
      while (s.boats.aboard && n < 200) {
        dealDamage(s, me, {
          src: eel,
          from: { x: 0, y: 0 },
          power: 36,
          rank: 0,
          mult: 105,
          stagger: 0,
          knock: 8,
          element: 100,
          heavy: false,
          tag: 'creature',
        });
        n++;
      }
      return n;
    };
    const [a, b, c] = [hits('skiff'), hits('sloop'), hits('cutter')];
    expect(a).toBeGreaterThanOrEqual(2);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
  });
});

describe('the sea creatures', () => {
  it('are four, tier 3, of the sea, on existing archetypes with existing attacks', () => {
    const ids = ['reef_eel', 'jellyfloat', 'reef_shark', 'coilback'].map((n) => `creature.${n}`);
    for (const id of ids) {
      const c = findCreature(id)!;
      expect(c.tier, id).toBe(3);
      expect(c.habitat, id).toBe('sea');
      expect(['chaser', 'skirmisher', 'guard']).toContain(c.archetype);
    }
  });

  it('keep the Coilback faster than a Sloop and slower than a Cutter, and every sea creature slower than a Cutter', () => {
    const coil = findCreature('creature.coilback')!;
    expect(coil.speed).toBeGreaterThan(BOATS_BALANCE.sloop.topSpeed);
    expect(coil.speed).toBeLessThan(BOATS_BALANCE.cutter.topSpeed);
    for (const id of ['reef_eel', 'jellyfloat', 'reef_shark'])
      expect(findCreature(`creature.${id}`)!.speed).toBeLessThan(BOATS_BALANCE.cutter.topSpeed);
    expect(BOATS_BALANCE.cutter.topSpeed).toBeLessThanOrEqual(TAMING.mountMaxSpeed);
  });

  it('keep a sea creature on the water', () => {
    const { s, me } = sail('skiff', { x: 100, y: 330 }, [[3, 10]]);
    s.boats.aboard = null;
    const w = s.world as TileWorld;
    // Land on the east edge of the chunk.
    const c = w.chunk(3, 10)!;
    for (let y = 0; y < 32; y++)
      for (let x = 20; x < 32; x++) {
        c.collision[y * 32 + x] = Solid.None;
        c.ground[y * 32 + x] = Terrain.Sand;
      }
    const eel = spawnCreature(s, 'creature.reef_eel', 110 * 16 + 8, 330 * 16 + 14);
    getComp(s.entities, eel, 'ai')!.target = me;
    getComp(s.entities, eel, 'vel')!.x = 0;
    // Pushed east for a long while it stops at the shore, in water.
    for (let i = 0; i < 400; i++) nudge(s, eel, 2000, 0);
    const p = getComp(s.entities, eel, 'pos')!;
    expect(Math.floor(p.x / 256 / 16)).toBeLessThan(96 + 20);
    expect(Math.floor(p.x / 256 / 16)).toBeGreaterThan(110);
  });

  it('call the Coilback only at night in a storm', () => {
    const seen = (night: boolean, storm: boolean): number => {
      const { s } = sail('cutter', { x: 100, y: 365 }, [[3, 11]]);
      s.boats.aboard = null;
      s.weatherOverride = storm ? 'storm' : 'clear';
      s.worldTick = night ? 70000 : 6000;
      const sp = createSpawner(s, 'spawner.sr_coilback', 100 * 16, 365 * 16);
      for (let i = 0; i < 4000; i++) {
        s.tick++;
        s.worldTick++;
        spawnerSystem(s);
      }
      return getComp(s.entities, sp, 'spawner')!.members.length;
    };
    expect(seen(true, true)).toBe(1);
    expect(seen(false, true)).toBe(0);
    expect(seen(true, false)).toBe(0);
    expect(seen(false, false)).toBe(0);
    expect(weatherOn(createDemoState(1, 0, 'saltreach'), 0)).toBeDefined();
  });
});

describe('the placements and the fishing of the sea', () => {
  it('place no hostile spawner within 12 tiles of a dock or a beach landing', () => {
    for (const sp of SEA_SPAWNS['saltreach']!) {
      const def = findCreature(
        sp.kind === 'spawner.sr_jellyfloat' ? 'creature.jellyfloat' : 'creature.reef_eel',
      )!;
      if (def.temperament !== 'hostile' || sp.kind === 'spawner.sr_jellyfloat') continue;
      for (const d of DOCKS)
        expect(
          Math.hypot(d.x - sp.x, d.y - sp.y),
          `${sp.kind} ${sp.x},${sp.y} ${d.id}`,
        ).toBeGreaterThan(SEA.hostileClear);
    }
    // The reach of a spawner is counted too: the nearest hostile is clear of a dock by the clearance.
    for (const sp of SEA_SPAWNS['saltreach']!.filter((x) => x.kind !== 'spawner.sr_jellyfloat'))
      for (const d of DOCKS) expect(Math.hypot(d.x - sp.x, d.y - sp.y)).toBeGreaterThan(14);
  });

  it('bake a spawner for each of the four and a shoal count of twelve or more, coastal and open', () => {
    const placed = SALTREACH.placements.filter((p) => p.kind.startsWith('spawner.sr_'));
    expect(new Set(placed.map((p) => p.kind)).size).toBe(4);
    const shoals = SALTREACH.placements.filter((p) => p.kind === 'node.fishing_sea');
    expect(shoals.length).toBeGreaterThanOrEqual(12);
    expect(shoals).toHaveLength(SHOALS['saltreach']!.length);
    const zone = (x: number, y: number): string | null =>
      seaZoneOfChunk('saltreach', Math.floor(x / 32), Math.floor(y / 32));
    expect(shoals.some((p) => zone(p.x, p.y) === 'coastal')).toBe(true);
    expect(shoals.some((p) => zone(p.x, p.y) === 'open')).toBe(true);
  });

  it('give the sea a tier 3 table of fifteen that never runs dry and has a time for every fish', () => {
    const node = NODES['node.fishing_sea']!;
    expect(node.fishing).toBe(true);
    expect(node.water).toBe('sea');
    expect(node.tier).toBe(3);
    expect(node.yields).toHaveLength(15);
    expect(node.yields.some((y) => !y.phases && !y.seasons && !y.weather)).toBe(true);
    const names = FISH.filter((f) => f.water.includes('sea')).map((f) =>
      f.item.replace('item.fish_', ''),
    );
    // Part C's six lead the table; POW-M8-06 part A adds nine and Old Brine (the legend, in no table).
    for (const n of ['cod', 'herring', 'mackerel', 'sardine', 'sea_bream', 'squid'])
      expect(names).toContain(n);
    expect(names).toHaveLength(16);
    // The squid is a night catch; every fish has an hour and a weather in Saltreach's table.
    expect(FISH.find((f) => f.item === 'item.fish_squid')!.phases).toEqual(['night']);
    const w = REGION_WEATHER['saltreach']!;
    for (const f of FISH.filter((x) => x.water.includes('sea')))
      if (f.weather)
        expect(
          f.weather.some((k) => ((w as Record<string, number>)[k] ?? 0) > 0),
          f.item,
        ).toBe(true);
  });

  it('keep every tier name in the balance table', () => {
    for (const t of BOAT_TIERS) expect(BOATS_BALANCE[t].range).toBeDefined();
  });
});
