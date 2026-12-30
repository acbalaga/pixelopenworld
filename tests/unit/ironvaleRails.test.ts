import { beforeAll, describe, expect, it } from 'vitest';
import { RAILS_BALANCE as B } from '../../src/content/balance/rails';
import { TAMING } from '../../src/content/balance/taming';
import { RAIL_STRINGS } from '../../src/content/strings/rails';
import { IRONVALE_RAILS, railLever } from '../../src/content/world/rails/ironvale';
import { railRoute, railsOf, railTiles } from '../../src/content/world/rails/network';
import type { RailSpec } from '../../src/content/world/rails/types';
import type { RegionSpec } from '../../src/content/world/regions/types';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { applyAvatarCommand, createAvatar } from '../../src/sim/avatar';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { feetOn, TILE_SUB } from '../../src/sim/railRide';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { railSystem } from '../../src/sim/systems/rails';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { quiverOf } from '../../src/sim/quiver';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { applyDelta, captureDelta, chunkKeyOfTile, objectKey } from '../../src/sim/world/deltas';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { mineSheet } from '../../src/ui/menu/mineSheet';
import { railChoices } from '../../src/ui/dom/railSheet';
import { mineRoomsOf } from '../../src/content/world/mines/registry';
import type { Fog } from '../../src/sim/world/fog';
import { bakeRegion } from '../../tools/bake-world/bake';

const net = railsOf('ironvale')!;
const node = (id: string) => net.nodes[id]!;
const grid = new TileWorld();
const objects: { kind: string; x: number; y: number }[] = [];
beforeAll(() => {
  for (const [name, v] of bakeRegion(IRONVALE, STAMPS))
    if (/^ironvale\/chunk-\d+-\d+\.bin$/.test(name)) {
      const c = decodeChunk(v as Uint8Array);
      grid.set(c);
      for (const o of c.objects)
        objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
    }
});

interface Game {
  s: SimState;
  me: number;
  seen: SimEvent[];
}
function game(at: { x: number; y: number }): Game {
  const s = createDemoState(7, 0, 'ironvale');
  s.region = 'ironvale';
  s.world = grid;
  const f = feetOn(at);
  const me = createAvatar(s, f.x, f.y);
  for (const o of objects)
    if (o.kind.startsWith('fixture.rail_')) spawnFixture(s, o.kind, o.x, o.y);
  return { s, me, seen: [] };
}
function run(g: Game, ticks: number, commands: Command[] = []): void {
  for (let i = 0; i < ticks; i++) {
    stepWorld(g.s, g.me, { commands: i === 0 ? commands : [] } as never);
    g.seen.push(...drain(g.s));
  }
}
const drain = (s: SimState): SimEvent[] => s.events.list.splice(0);
const has = (g: Game, type: SimEvent['type']): boolean => g.seen.some((e) => e.type === type);
const tile = (g: Game) => {
  const p = getComp(g.s.entities, g.me, 'pos')!;
  return { x: Math.floor(p.x / TILE_SUB), y: Math.floor((p.y - 256) / TILE_SUB) };
};
const fixture = (g: Game, kind: string) => {
  const id = query(g.s.entities, 'fixture').find(
    (i) => getComp(g.s.entities, i, 'fixture')!.kind === kind,
  )!;
  return { id, f: getComp(g.s.entities, id, 'fixture')! };
};
/** Stands by a fixture's tile, faces it and presses the button. */
function press(g: Game, t: { x: number; y: number }, from: 'south' | 'north' = 'south'): void {
  const p = getComp(g.s.entities, g.me, 'pos')!;
  const a = getComp(g.s.entities, g.me, 'avatar')!;
  Object.assign(p, feetOn({ x: t.x, y: t.y + (from === 'south' ? 1 : -1) }));
  a.facing = from === 'south' ? 0 : 4;
  run(g, 1, [{ type: 'interact' }]);
}
const N = 0;
const S = 4;
const go = (g: Game, dir: number): void => run(g, 1, [{ type: 'move', dir } as Command]);
const until = (g: Game, done: () => boolean, most = 6000): number => {
  let n = 0;
  while (!done() && n < most) {
    run(g, 1);
    n++;
  }
  expect(done(), `after ${n} ticks at ${JSON.stringify(tile(g))}`).toBe(true);
  return n;
};
const levers = (g: Game): boolean[] =>
  Object.values(net.nodes)
    .filter((n) => n.lever)
    .map((n) => fixture(g, railLever(n.id)).f.open);
const aboardAt = (id: string): Game => {
  const g = game(node(id).stand!);
  press(g, node(id).cart!);
  expect(g.s.rail?.rider).toBe(g.me);
  return g;
};

describe('the network', () => {
  it('links the yards, the mine heads, Copperbottom, the Quarry Cut and Cinderwell', () => {
    const stations = Object.values(net.nodes).filter((n) => n.kind === 'station');
    expect(stations.map((n) => n.id).sort()).toEqual([
      'cinderwell',
      'copperbottom',
      'mine_heads',
      'quarry_cut',
      'yards_north',
      'yards_south',
    ]);
    for (const a of stations)
      for (const b of stations) expect(railRoute(net, a.id, b.id), `${a.id} ${b.id}`).toBeTruthy();
    for (const n of stations) {
      expect(RAIL_STRINGS.stations[n.id]).toBeTruthy();
      expect(railChoices(net, n.id)).toHaveLength(stations.length - 1);
    }
  });

  it('runs down to the cart levels of three shafts', () => {
    for (const id of ['copper_level', 'heads_level', 'quarry_level']) {
      const n = node(id);
      expect(mineRoomsOf('ironvale').some((r) => n.x >= r.x0 && n.x < r.x1 && n.y >= r.y0)).toBe(
        true,
      );
      expect(railRoute(net, 'junction_halt', id), id).toBeTruthy();
    }
  });

  it('ends its west line at the sealed iron door', () => {
    expect(node('iron_door').kind).toBe('buffer');
    expect(net.at['iron_door']).toHaveLength(1);
  });

  it('never goes faster than a mount may, so the streaming lead holds', () => {
    expect(B.topSpeed).toBeLessThanOrEqual(TAMING.mountMaxSpeed);
  });

  it('has every rail on open ground', () => {
    for (const t of railTiles(net).values())
      expect(grid.solidAt(t.x, t.y), `${t.x},${t.y}`).toBe(Solid.None);
  });
});

describe('the bake check', () => {
  const bad = (change: (r: RailSpec) => RailSpec, more: Partial<RegionSpec> = {}): (() => void) => {
    const spec = { ...IRONVALE, rails: change(IRONVALE_RAILS), ...more };
    return () => void bakeRegion(spec, STAMPS);
  };
  it('refuses a station no line reaches', () => {
    expect(bad((r) => ({ ...r, tracks: r.tracks.filter((t) => t.b !== 'cinderwell') }))).toThrow(
      /does not reach cinderwell/,
    );
  });
  it('refuses a line that ends at a junction', () => {
    expect(bad((r) => ({ ...r, tracks: r.tracks.filter((t) => t.b !== 'quarry_cut') }))).toThrow(
      /junction quarry_junction/,
    );
    const nodes = IRONVALE_RAILS.nodes.map((n) =>
      n.id === 'iron_door' ? { ...n, kind: 'tunnel' as const } : n,
    );
    expect(bad((r) => ({ ...r, nodes }))).toThrow(/ends at iron_door, which is a tunnel/);
  });
  it('refuses a spawner within two tiles of a rail', () => {
    const placements = [
      ...IRONVALE.placements,
      { kind: 'spawner.mossling', x: 118, y: 160 },
    ] as RegionSpec['placements'];
    expect(bad((r) => r, { placements })).toThrow(/within 2 tiles of the track/);
  });
});

describe('a free ride', () => {
  const past = (g: Game, x: number, y: number) => () => tile(g).x === x && tile(g).y === y;

  it('follows a lever straight on, and the branch when it is thrown', () => {
    const straight = aboardAt('junction_halt');
    go(straight, N);
    until(straight, past(straight, 116, 170));

    const thrown = aboardAt('junction_halt');
    fixture(thrown, railLever('main_junction')).f.open = true;
    go(thrown, N);
    until(thrown, past(thrown, 110, 186));
  });

  it('is told by the lever itself, thrown with the button, both ways', () => {
    const g = game({ x: 118, y: 188 });
    const { f, id } = fixture(g, railLever('main_junction'));
    press(g, node('main_junction').lever!);
    expect(f.open).toBe(true);
    press(g, node('main_junction').lever!);
    expect(f.open).toBe(false);
    expect(g.seen.filter((e) => e.type === 'railLever')).toHaveLength(2);
    // It is kept as the fixture's own delta: no new saved state.
    f.open = true;
    const l = node('main_junction').lever!;
    const delta = captureDelta(g.s, id, 'fixture', f.kind, l.x, l.y)!;
    expect(Object.keys(delta)).toEqual(['fixture']);
    const again = spawnFixture(g.s, f.kind, l.x, l.y);
    applyDelta(g.s, again, delta);
    expect(getComp(g.s.entities, again, 'fixture')!.open).toBe(true);
  });

  it('reads a lever whose ground is out from its saved delta', () => {
    const g = aboardAt('junction_halt');
    const kind = railLever('main_junction');
    const l = node('main_junction').lever!;
    const { id, f } = fixture(g, kind);
    f.open = true;
    const delta = captureDelta(g.s, id, 'fixture', kind, l.x, l.y)!;
    g.s.entities.comps.fixture[id] = null as never;
    g.s.deltas[chunkKeyOfTile(l.x, l.y)] = { objects: { [objectKey(kind, l.x, l.y)]: delta } };
    go(g, N);
    until(g, past(g, 110, 186));
  });

  // Every way out of every stop, with every setting of the four levers.
  it('stops at every dead end, on the rails all the way', () => {
    const rails = railTiles(net);
    const ends = new Set<string>();
    // The Switchyard's lines (POW-M8-08 part B1) are a network of their own, ridden in its rooms.
    const junctions = Object.values(net.nodes).filter((n) => n.lever && !n.id.startsWith('sy_'));
    for (const start of ['junction_halt', 'copper_level', 'heads_level', 'quarry_level'])
      for (let bits = 0; bits < 16; bits++)
        for (const dir of [0, 2, 4, 6]) {
          const g = aboardAt(start);
          junctions.forEach((n, i) => (fixture(g, railLever(n.id)).f.open = !!((bits >> i) & 1)));
          go(g, dir);
          if (g.s.rail!.v === 0) continue;
          for (let n = 0; n < 9000 && g.s.rail!.v > 0; n++) {
            run(g, 1);
            const p = getComp(g.s.entities, g.me, 'pos')!;
            const k = `${Math.floor(p.x / TILE_SUB)},${Math.floor(p.y / TILE_SUB)}`;
            expect(rails.has(k), k).toBe(true);
            expect(g.s.rail!.v).toBeLessThanOrEqual(B.topSpeed);
          }
          expect(g.s.rail!.v).toBe(0);
          expect(has(g, 'railStopped')).toBe(true);
          const r = g.s.rail!;
          const t = net.tracks[r.track]!;
          const at = r.s === 0 ? t.a : t.b;
          expect(net.at[at], at).toHaveLength(1);
          ends.add(at);
        }
    expect([...ends].sort()).toEqual(
      Object.keys(net.at)
        .filter((k) => net.at[k]!.length === 1 && !k.startsWith('sy_'))
        .sort(),
    );
  }, 60_000);

  it('stops where it is braked, and lets its rider off beside the track', () => {
    const g = aboardAt('junction_halt');
    go(g, S);
    run(g, 80);
    const v = g.s.rail!.v;
    expect(v).toBe(B.topSpeed);
    run(g, 1, [{ type: 'interact' }]);
    expect(has(g, 'railBrake')).toBe(true);
    until(g, () => g.s.rail!.v === 0, 60);
    const at = tile(g);
    expect(net.nodes['yards_south']!.y).not.toBe(at.y);
    run(g, 5);
    expect(tile(g)).toEqual(at);
    run(g, 1, [{ type: 'interact' }]);
    expect(g.s.rail!.rider).toBeNull();
    const off = tile(g);
    expect(Math.max(Math.abs(off.x - at.x), Math.abs(off.y - at.y))).toBe(1);
    expect(grid.solidAt(off.x, off.y)).toBe(Solid.None);
    expect(railTiles(net).has(`${off.x},${off.y}`)).toBe(false);
    // The cart is still there, and a press climbs back in.
    getComp(g.s.entities, g.me, 'avatar')!.facing = 2;
    run(g, 1, [{ type: 'interact' }]);
    expect(g.s.rail!.rider).toBe(g.me);
    go(g, N);
    expect(g.s.rail!.v).toBeGreaterThan(0);
  });

  it('keeps its rider where nothing beside the track can be stood on', () => {
    const g = aboardAt('junction_halt');
    const r = tile(g);
    const walled = Object.create(grid) as TileWorld;
    walled.solidAt = (x, y) => (x === r.x ? grid.solidAt(x, y) : Solid.Full);
    g.s.world = walled;
    run(g, 1, [{ type: 'interact' }]);
    expect(g.s.rail!.rider).toBe(g.me);
    expect(g.seen.find((e) => e.type === 'railRefused')).toMatchObject({ reason: 'noRoom' });
  });

  it('goes home when its rider leaves the network', () => {
    const g = aboardAt('junction_halt');
    run(g, 1, [{ type: 'interact' }]);
    expect(g.s.rail?.rider).toBeNull();
    run(g, 40);
    expect(g.s.rail).toBeDefined();
    Object.assign(getComp(g.s.entities, g.me, 'pos')!, feetOn({ x: 200, y: 210 }));
    run(g, 20);
    expect(g.s.rail).toBeUndefined();
  });
});

describe('a station ride', () => {
  const all = Object.values(net.nodes).filter((n) => n.kind === 'station');
  it('reaches every station from every other and leaves the levers as they were', () => {
    for (const from of all)
      for (const to of all) {
        if (from === to) continue;
        const g = game(from.stand!);
        // Levers set against it half the time.
        for (const n of Object.values(net.nodes))
          if (n.lever) fixture(g, railLever(n.id)).f.open = to.x % 2 === 0;
        const was = levers(g);
        run(g, 1, [{ type: 'rail', to: to.id }]);
        expect(g.s.rail?.rider).toBe(g.me);
        const before = tile(g);
        run(g, 1);
        expect(Math.abs(tile(g).x - before.x) + Math.abs(tile(g).y - before.y)).toBeLessThan(2);
        until(g, () => has(g, 'railArrived'), 9000);
        expect(tile(g)).toEqual(to.stand);
        expect(levers(g)).toEqual(was);
        expect(g.s.rail?.rider).toBeNull();
      }
  }, 60_000);

  it('opens its board and its cart on the picker, and is refused away from a station', () => {
    const y = node('yards_south');
    const g = game(y.stand!);
    press(g, y.board!);
    press(g, y.cart!);
    expect(g.seen.filter((e) => e.type === 'railSheet')).toHaveLength(2);
    const far = game({ x: 200, y: 210 });
    run(far, 1, [{ type: 'rail', to: 'cinderwell' }]);
    expect(far.s.rail).toBeUndefined();
    expect(far.seen.find((e) => e.type === 'railRefused')).toMatchObject({ reason: 'far' });
    run(g, 1, [{ type: 'rail', to: 'copper_level' }]);
    expect(g.seen.find((e) => e.type === 'railRefused')).toMatchObject({ reason: 'noRoute' });
  });

  it('waits at ground that is not loaded, and goes on when it is', () => {
    const g = game(node('yards_south').stand!);
    let shut = true;
    const missing = { chunk: (_cx: number, cy: number) => (shut && cy < 6 ? undefined : {}) };
    run(g, 1, [{ type: 'rail', to: 'yards_north' }]);
    g.s.stream = { source: missing, live: new Set(), adopted: true, pending: false } as never;
    const only = (n: number): void => {
      for (let i = 0; i < n; i++) railSystem(g.s);
    };
    only(600);
    expect(g.s.rail!.rider).toBe(g.me);
    expect(g.s.rail!.v).toBe(0);
    expect(tile(g).y).toBeGreaterThanOrEqual(6 * CHUNK_TILES);
    shut = false;
    only(600);
    expect(tile(g).y).toBeLessThan(6 * CHUNK_TILES);
  });

  it('takes a decoded command and refuses a malformed one', () => {
    expect(validateCommand({ type: 'rail', to: 'cinderwell' })).toMatchObject({ ok: true });
    for (const to of [undefined, 3, '', 'A b', 'x'.repeat(40)])
      expect(validateCommand({ type: 'rail', to })).toMatchObject({ ok: false });
  });
});

describe('aboard', () => {
  const riding = (weapon: string): Game => {
    const g = aboardAt('junction_halt');
    getComp(g.s.entities, g.me, 'combatant')!.weapon = weapon;
    getComp(g.s.entities, g.me, 'fighter')!.scheme = 'classic';
    if (weapon === 'bow') {
      quiverOf(g.s, g.me)!.n[0] = 20;
    }
    go(g, S);
    run(g, 40);
    return g;
  };
  it('refuses melee, dodging and gathering, and lets a bow and magic work', () => {
    const sword = riding('sword');
    const f = getComp(sword.s.entities, sword.me, 'fighter')!;
    applyAvatarCommand(sword.s, sword.me, { type: 'attack' });
    applyAvatarCommand(sword.s, sword.me, { type: 'dodge', dir: 2 } as never);
    expect(f.state).toBe('idle');
    f.slots[0] = 'technique.blades_lunge';
    applyAvatarCommand(sword.s, sword.me, { type: 'technique', slot: 0, phase: 'press' } as never);
    expect(f.state).toBe('idle');

    const bow = riding('bow');
    applyAvatarCommand(bow.s, bow.me, { type: 'attack' });
    expect(getComp(bow.s.entities, bow.me, 'fighter')!.state).toBe('attack');
    run(bow, 5);
    expect(bow.s.rail!.rider).toBe(bow.me);
  });

  it("holds Flow's own swing too, at a foe in reach", () => {
    const swings = (aboard: boolean): boolean => {
      const g = aboardAt('junction_halt');
      if (!aboard) run(g, 1, [{ type: 'interact' }]);
      getComp(g.s.entities, g.me, 'combatant')!.weapon = 'sword';
      getComp(g.s.entities, g.me, 'fighter')!.scheme = 'flow';
      const p = getComp(g.s.entities, g.me, 'pos')!;
      getComp(g.s.entities, g.me, 'avatar')!.facing = 2;
      const foe = spawnCreature(g.s, 'creature.bramble_boar', p.x / 256 + 14, p.y / 256);
      g.s.rail!.dir = 1;
      for (let i = 0; i < 30; i++) {
        getComp(g.s.entities, g.me, 'fighter')!.lock = foe;
        run(g, 1);
      }
      return g.seen.some((e) => e.type === 'attackStarted' && e.id === g.me);
    };
    expect(swings(false)).toBe(true);
    expect(swings(true)).toBe(false);
  });

  it('does not sprint: the stick held full costs no stamina', () => {
    const g = riding('sword');
    const pools = getComp(g.s.entities, g.me, 'pools')!;
    const was = pools.sta;
    for (let i = 0; i < 60; i++) run(g, 1, [{ type: 'move', dir: S, full: true } as Command]);
    expect(pools.sta).toBe(was);
    expect(getComp(g.s.entities, g.me, 'avatar')!.sprinting).toBe(false);
  });

  it('saves on foot at the last station or stop, and the ride itself goes on', () => {
    const g = aboardAt('junction_halt');
    go(g, N);
    until(g, () => tile(g).y < 150);
    const here = { ...getComp(g.s.entities, g.me, 'pos')! };
    const early = deserializeState(serializeState(g.s));
    expect(getComp(early.entities, g.me, 'pos')).toEqual(feetOn(node('junction_halt').stand!));
    expect(early.rail).toBeUndefined();
    expect(getComp(g.s.entities, g.me, 'pos')).toEqual(here);

    // Past Copperbottom on the way to the mine heads, it is Copperbottom.
    const w = game(node('quarry_cut').stand!);
    run(w, 1, [{ type: 'rail', to: 'mine_heads' }]);
    until(w, () => tile(w).x < 80);
    const late = deserializeState(serializeState(w.s));
    expect(getComp(late.entities, w.me, 'pos')).toEqual(feetOn(node('copperbottom').stand!));
    const stand = node('copperbottom').stand!;
    expect(grid.solidAt(stand.x, stand.y)).toBe(Solid.None);
  });

  it('ends when something else carries the rider off', () => {
    const g = riding('sword');
    Object.assign(getComp(g.s.entities, g.me, 'pos')!, feetOn({ x: 200, y: 210 }));
    run(g, 1);
    expect(g.s.rail?.rider ?? null).toBeNull();
    expect(tile(g)).toEqual({ x: 200, y: 210 });
  });
});

describe('the mine map', () => {
  it("shows the rails of a shaft's cart level in the rooms entered", () => {
    const t = node('copper_level').stand!;
    const fog: Fog = {};
    expect(mineSheet('ironvale', fog, t.x, t.y)!.rails).toHaveLength(1);
  });
});

describe('the Switchyard (POW-M8-08 part B1)', () => {
  /** Rides from the fan's cart east, with the second switch as given, to where the cart stops. */
  function fanRide(thrown: boolean): string {
    const g = aboardAt('sy_fan');
    fixture(g, railLever('sy_fan_2')).f.open = thrown;
    go(g, 2);
    until(g, () => g.s.rail === undefined || (g.s.rail.v === 0 && has(g, 'railStopped')), 9000);
    const r = g.s.rail!;
    const t = net.tracks[r.track]!;
    return r.s === 0 ? t.a : t.b;
  }

  it('runs to the buffers with the fan set straight, and down the lost line when it is thrown', () => {
    expect(fanRide(false)).toBe('sy_fan_east');
    expect(fanRide(true)).toBe('sy_terminus');
  });

  it('keeps its own lines apart from the rest of the network', () => {
    for (const st of ['yards_south', 'copperbottom', 'cinderwell'])
      for (const sy of ['sy_platform', 'sy_fan', 'sy_terminus'])
        expect(railRoute(net, st, sy), `${st} to ${sy}`).toBeNull();
  });
});
