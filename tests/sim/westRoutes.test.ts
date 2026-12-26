import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import { BELL_ORDER, WAYS_WEST } from '../../src/content/world/dungeons/west';
import { MINIS } from '../../src/content/world/dungeons/minis';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { roomAt } from '../../src/content/world/rooms';
import {
  THORNWALL_BUILT,
  KEEP_DOOR,
  THORNWALL_KEEP,
  THORNWALL_MOUTH,
} from '../../src/content/world/dungeons/thornwall';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem } from '../../src/sim/items';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { Direction } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { Solid, decodeChunk } from '../../src/sim/world/chunk';
import { fitDungeons } from '../../src/sim/world/dungeonRepair';
import { blockOf, isRevealed, type Fog } from '../../src/sim/world/fog';
import { fitLand } from '../../src/sim/world/landRepair';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { lineTiles } from '../../tools/bake-world/carve';
import '../support/content';
import { DoorWalker, middle } from '../support/doorWalk';

const OPEN = { solidAt: (): number => 0 };
function world(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = OPEN;
  const f = feetAt(10, 10);
  const me = createAvatar(s, f.x, f.y);
  return { s, me };
}
const at = (s: SimState, me: number): [number, number] => {
  const p = getComp(s.entities, me, 'pos')!;
  return [Math.floor(p.x / 256 / 16), Math.floor((p.y / 256 - 1) / 16)];
};

describe('ledges (the bell wall of Thornwall Pass)', () => {
  it('need Athletics 20 and Stamina, and carry the avatar two tiles on', () => {
    const { s, me } = world();
    spawnFixture(s, 'fixture.tw_ledge', 10, 9);
    const a = getComp(s.entities, me, 'avatar')!;
    a.facing = 0;
    const pools = getComp(s.entities, me, 'pools')!;
    const sk = getComp(s.entities, me, 'skills')!;
    const before = at(s, me);
    interactFixture(s, me);
    expect(at(s, me)).toEqual(before);
    expect(s.events.list.some((e) => e.type === 'denied' && e.reason === 'skill')).toBe(true);
    sk.points['skill.athletics'] = 20;
    pools.sta = 5;
    s.events.list.length = 0;
    interactFixture(s, me);
    expect(at(s, me)).toEqual(before);
    expect(s.events.list.some((e) => e.type === 'denied' && e.reason === 'stamina')).toBe(true);
    pools.sta = pools.staMax;
    const sta0 = pools.sta;
    interactFixture(s, me);
    expect(at(s, me)[1]).toBe(before[1] - 2);
    expect(pools.sta).toBe(sta0 - FIXTURES['fixture.tw_ledge']!.climb!.stamina);
  });
});

describe('bells', () => {
  const bells = (): { s: SimState; me: number; ids: number[] } => {
    const { s, me } = world();
    const ids = [1, 2, 3].map((n) => spawnFixture(s, `fixture.tw_bell_${n}`, 10 + n * 2, 9));
    return { s, me, ids };
  };
  const ring = (s: SimState, me: number, id: number): void => {
    const p = getComp(s.entities, id, 'pos')!;
    s.entities.comps.pos[me] = { x: p.x, y: p.y + 16 * 256 };
    getComp(s.entities, me, 'avatar')!.facing = 0;
    interactFixture(s, me);
  };
  const state = (s: SimState, ids: number[]): boolean[] =>
    ids.map((i) => getComp(s.entities, i, 'fixture')!.open);

  it('stay rung when rung in order', () => {
    const { s, me, ids } = bells();
    for (const n of BELL_ORDER) ring(s, me, ids[n - 1]!);
    expect(state(s, ids)).toEqual([true, true, true]);
  });

  it('are all silenced by a bell rung out of turn', () => {
    const { s, me, ids } = bells();
    // The first of the order, then the last: out of turn.
    ring(s, me, ids[BELL_ORDER[0]! - 1]!);
    expect(state(s, ids).filter(Boolean)).toHaveLength(1);
    ring(s, me, ids[BELL_ORDER[2]! - 1]!);
    expect(state(s, ids)).toEqual([false, false, false]);
  });
});

const stand = (s: SimState, me: number, t: { x: number; y: number }): void => {
  s.entities.comps.pos[me] = { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 8) * 256 };
  for (let i = 0; i < 3; i++) stepWorld(s, me, { commands: [] } as never);
};

describe('the older ways west', () => {
  const files = bakeRegion(DAWNMEADOW, STAMPS);
  const grid = new TileWorld();
  for (const [name, v] of files)
    if (/^dawnmeadow\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));

  const game = (): { s: SimState; me: number } => {
    const s = createDemoState(5, 0, 'slice');
    s.region = 'dawnmeadow';
    s.tick = 10_000;
    s.world = grid;
    s.stream = newStream(grid, false);
    const f = feetAt(2, 2);
    return { s, me: createAvatar(s, f.x, f.y) };
  };
  it('start where their rooms draw them, and come home inside the same room', () => {
    const m2 = MINIS.find((m) => m.def.id === 'dungeon.m2')!;
    for (const [dungeon, room, way, tile] of [
      [THORNWALL_BUILT, 't6', WAYS_WEST.thornwall, { x: 5, y: 1 }],
      [m2, 's3', WAYS_WEST.sett, { x: 1, y: 2 }],
    ] as const) {
      const [out, home] = way.fixtures;
      const at = dungeon.regionTile(room, tile);
      const { s, me } = game();
      stand(s, me, at);
      expect(s.crossing).toMatchObject({ region: 'whisperwood', ...way.wood.land });
      expect(out!.cross).toEqual({ region: 'whisperwood', ...way.wood.land });
      const back = home!.cross!;
      expect(roomAt(back.x, back.y, 'dawnmeadow')?.id).toBe(dungeon.roomId(room));
      expect(grid.solidAt(back.x, back.y)).toBe(Solid.None);
      expect(Math.max(Math.abs(back.x - at.x), Math.abs(back.y - at.y))).toBe(2);
    }
  });

  it('leave no yard behind: its ground is open wood, and none of its doors is known', () => {
    for (const kind of ['fixture.wl_climb', 'fixture.wl_pass', 'fixture.m2_back_out'])
      expect(FIXTURES[kind]).toBeUndefined();
    let open = 0;
    for (let y = 146; y < 160; y++) for (let x = 2; x < 18; x++) if (!grid.solidAt(x, y)) open++;
    expect(open).toBeGreaterThan(180);
  });

  it('Thornwall Pass can be walked end to end, past a Warden still standing', () => {
    const m = THORNWALL_BUILT;
    const { s, me } = game();
    stand(s, me, { x: THORNWALL_MOUTH.x + 1, y: THORNWALL_MOUTH.y + 1 });
    expect(roomAt(...at(s, me), 'dawnmeadow')?.id).toBe(m.roomId('t1'));
    for (const e of m.def.edges) {
      stand(s, me, m.regionTile(e.from, e.at));
      expect(roomAt(...at(s, me), 'dawnmeadow')?.id, `${e.from} to ${e.to}`).toBe(m.roomId(e.to));
    }
    stand(s, me, m.regionTile('t6', { x: 5, y: 1 }));
    expect(s.crossing?.region).toBe('whisperwood');
  });
});

describe('Thornwall Keep (POW-M8-38)', () => {
  const files = bakeRegion(DAWNMEADOW, STAMPS);
  const grid = new TileWorld();
  let reach: Fog = {};
  for (const [name, v] of files) {
    if (/^dawnmeadow\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));
    if (name.endsWith('manifest.json')) reach = JSON.parse(v as string).reachableBlocks.fog as Fog;
  }
  const { nodes } = DAWNMEADOW.roads;
  const m = THORNWALL_BUILT;
  const chestTile = m.regionTile('t7', { x: 6, y: 4 });

  it('is walked into from the road by a new character, and its chest opens with no skill', () => {
    const g = new DoorWalker('dawnmeadow', middle(nodes['wood_fork']!));
    const to = (x: number, y: number): void => {
      const t = middle({ x, y });
      let n = 0;
      while (Math.hypot(t.x - g.pos.x, t.y - g.pos.y) > 6 * 256 && g.passed.length === 0) {
        const turn = Math.round(Math.atan2(t.x - g.pos.x, t.y - g.pos.y) / (Math.PI / 4));
        g.tick(((12 - turn) % 8) as Direction);
        if (++n > 6000) throw new Error(`stuck at ${g.pos.x / 4096}, ${g.pos.y / 4096}`);
      }
    };
    const road = [nodes['wood_fork']!, nodes['keep_track']!, nodes['keep_gate']!];
    for (let i = 1; i < road.length; i++)
      lineTiles(road[i - 1]!, road[i]!)
        .filter((_t, n) => n % 3 === 0)
        .forEach((t) => to(t.x, t.y));
    // Through the gate, round the statue, and up to the door.
    const { x, y } = THORNWALL_KEEP;
    to(x + 7, y + 13);
    to(x + 6, y + 9);
    to(KEEP_DOOR.x, KEEP_DOOR.y + 3);
    to(KEEP_DOOR.x, KEEP_DOOR.y);
    expect(g.passed).toEqual(['fixture.fc_keep']);
    expect(roomAt(...at(g.s, g.me), 'dawnmeadow')?.id).toBe(m.roomId('t7'));

    g.hold(null, 10);
    const chest = query(g.s.entities, 'fixture').find(
      (id) => getComp(g.s.entities, id, 'fixture')!.kind === 'fixture.tw_chest_captain',
    )!;
    expect(chest).toBeDefined();
    const foot = middle({ x: chestTile.x, y: chestTile.y + 1 });
    Object.assign(g.pos, foot);
    getComp(g.s.entities, g.me, 'avatar')!.facing = 0;
    const coin = getComp(g.s.entities, g.me, 'avatar')!.coin;
    interactFixture(g.s, g.me);
    expect(getComp(g.s.entities, chest, 'fixture')!.open).toBe(true);
    const inv = getComp(g.s.entities, g.me, 'inventory')!;
    expect(countItem(inv, 'item.ring_silver')).toBe(1);
    expect(getComp(g.s.entities, g.me, 'avatar')!.coin).toBe(coin + 80);
  });

  it('can be walked into from the side that fell as well', () => {
    const { x, y } = THORNWALL_KEEP;
    for (const [tx, ty] of [
      [13, 11],
      [14, 11],
      [15, 11],
      [16, 11],
    ] as const)
      expect(grid.solidAt(x + tx, y + ty), `${tx}, ${ty}`).toBe(Solid.None);
  });

  it('leaves nothing of the climb: no ledge, no pillar, no way up', () => {
    for (const kind of ['fixture.ledge', 'fixture.cross_fernside_dawnmeadow'])
      expect(FIXTURES[kind]).toBeUndefined();
    expect(FIXTURES['fixture.cross_fernside_whisperwood']).toBeUndefined();
    expect(STAMPS['fernside_climb']).toBeUndefined();
  });

  /** A save made on the climb: its pieces stand round the player, and the old chest was opened. */
  const old = (tx: number, ty: number): { s: SimState; me: number } => {
    const s = createDemoState(5, 0, 'dawnmeadow');
    s.region = 'dawnmeadow';
    s.world = grid;
    s.stream = newStream(grid, false);
    const f = feetAt(tx, ty);
    const me = createAvatar(s, f.x, f.y);
    s.entities.comps.avatar[me]!.respawn = { ...s.entities.comps.pos[me]! };
    const block = spawnFixture(s, 'fixture.rest_point', 50, 109);
    const was = getComp(s.entities, block, 'fixture')!;
    spawnFixture(s, 'fixture.rest_point', 50, 117);
    // A ledge as the save holds one: a kind no build knows now.
    const ledge = spawnFixture(s, 'fixture.goat_ledge', 50, 111);
    getComp(s.entities, ledge, 'fixture')!.kind = 'fixture.ledge';
    const room = m.regionTile('t7', { x: 6, y: 3 });
    const key = `${Math.floor(room.x / 32)},${Math.floor(room.y / 32)}`;
    s.deltas[key] = {
      objects: {
        [`fixture.tw_chest_keep@${room.x % 32},${room.y % 32}`]: {
          fixture: { ...was, kind: 'fixture.tw_chest_keep', open: true },
        },
      },
    } as never;
    return { s, me };
  };
  const kinds = (s: SimState): string[] =>
    query(s.entities, 'fixture').map((id) => {
      const f = getComp(s.entities, id, 'fixture')!;
      return `${f.kind}@${Math.floor(f.home.x / 4096)},${Math.floor((f.home.y - 1) / 4096)}`;
    });

  it('wakes a save made anywhere on the climb on open ground, with none of its pieces left', () => {
    for (let ty = 100; ty < 126; ty++)
      for (const tx of [49, 50, 51]) {
        const { s, me } = old(tx, ty);
        fitDungeons(s);
        fitLand(s, reach);
        const [nx, ny] = at(s, me);
        const id = `${tx}, ${ty} to ${nx}, ${ny}`;
        expect(grid.solidAt(nx, ny), id).toBe(Solid.None);
        expect(isRevealed(reach, blockOf(nx), blockOf(ny)), id).toBe(true);
        expect(Math.hypot(nx - tx, ny - ty), id).toBeLessThan(4);
        expect(kinds(s)).toEqual([]);
      }
  });

  it('stands whole for such a save, with one bedroll and a chest that is shut', () => {
    const { s, me } = old(50, 113);
    fitDungeons(s);
    fitLand(s, reach);
    stepWorld(s, me, { commands: [] } as never);
    const here = kinds(s).filter((k) => {
      const [, x, y] = /@(\d+),(\d+)$/.exec(k)!.map(Number) as [number, number, number];
      return x >= 40 && x < 60 && y >= 98 && y < 124;
    });
    expect(here.sort()).toEqual([
      `fixture.fc_keep@${KEEP_DOOR.x},${KEEP_DOOR.y}`,
      `fixture.rest_point@${THORNWALL_KEEP.x + 3},${THORNWALL_KEEP.y + 5}`,
      `fixture.sign_keep_orders@${THORNWALL_KEEP.x + 10},${THORNWALL_KEEP.y + 7}`,
    ]);
    stand(s, me, KEEP_DOOR);
    expect(roomAt(...at(s, me), 'dawnmeadow')?.id).toBe(m.roomId('t7'));
    const chest = query(s.entities, 'fixture').find(
      (id) => getComp(s.entities, id, 'fixture')!.kind === 'fixture.tw_chest_captain',
    )!;
    expect(getComp(s.entities, chest, 'fixture')!.open).toBe(false);
  });

  it('leaves Cragfoot to be earned: Dawnmeadow still has ledges, at Athletics 20', () => {
    const ledges = m.stamps
      .flatMap((r) => r.objects ?? [])
      .filter((o) => o.kind.endsWith('_ledge'));
    expect(ledges.length).toBeGreaterThan(0);
    expect(FIXTURES['fixture.tw_ledge']!.climb).toEqual({
      skill: 'skill.athletics',
      points: 20,
      stamina: 30,
    });
  });
});
