import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import { BELL_ORDER, CLIMB_TOP, WAYS_WEST } from '../../src/content/world/dungeons/west';
import { MINIS } from '../../src/content/world/dungeons/minis';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { roomAt } from '../../src/content/world/rooms';
import {
  THORNWALL_BUILT,
  KEEP_DOOR,
  THORNWALL_MOUTH,
} from '../../src/content/world/dungeons/thornwall';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { Solid, decodeChunk } from '../../src/sim/world/chunk';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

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

describe('ledges (the Fernside climb)', () => {
  it('need Athletics 25 and Stamina, and carry the avatar two tiles on', () => {
    const { s, me } = world();
    spawnFixture(s, 'fixture.ledge', 10, 9);
    const a = getComp(s.entities, me, 'avatar')!;
    a.facing = 0;
    const pools = getComp(s.entities, me, 'pools')!;
    const sk = getComp(s.entities, me, 'skills')!;
    const before = at(s, me);
    interactFixture(s, me);
    expect(at(s, me)).toEqual(before);
    expect(s.events.list.some((e) => e.type === 'denied' && e.reason === 'skill')).toBe(true);
    sk.points['skill.athletics'] = 25;
    pools.sta = 5;
    s.events.list.length = 0;
    interactFixture(s, me);
    expect(at(s, me)).toEqual(before);
    expect(s.events.list.some((e) => e.type === 'denied' && e.reason === 'stamina')).toBe(true);
    pools.sta = pools.staMax;
    const sta0 = pools.sta;
    interactFixture(s, me);
    expect(at(s, me)[1]).toBe(before[1] - 2);
    expect(pools.sta).toBe(sta0 - FIXTURES['fixture.ledge']!.climb!.stamina);
  });

  it('span the whole climb route, so there is no way round', () => {
    const climb = DAWNMEADOW.placements.find((p) => p.stamp === 'fernside_climb')!;
    const objs = STAMPS['fernside_climb']!.objects!.filter((o) => o.kind === 'fixture.ledge');
    expect(objs.length).toBeGreaterThanOrEqual(18);
    for (const y of new Set(objs.map((o) => o.y)))
      expect(
        objs
          .filter((o) => o.y === y)
          .map((o) => o.x)
          .sort(),
      ).toEqual([3, 4, 5]);
    expect(CLIMB_TOP.x).toBeGreaterThanOrEqual(climb.x + 3);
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
  const stand = (s: SimState, me: number, t: { x: number; y: number }): void => {
    s.entities.comps.pos[me] = { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 8) * 256 };
    for (let i = 0; i < 3; i++) stepWorld(s, me, { commands: [] } as never);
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

  it('come up at the arch on top of the Fernside climb', () => {
    const { s, me } = game();
    stand(s, me, CLIMB_TOP);
    expect(s.crossing).toMatchObject({ region: 'whisperwood', x: 346, y: 112 });
  });

  it("reaches the keep's upper room by a door in the Fernside climb, and no other way", () => {
    const { s, me } = game();
    stand(s, me, KEEP_DOOR);
    expect(roomAt(...at(s, me), 'dawnmeadow')?.id).toBe(THORNWALL_BUILT.roomId('t7'));
  });
});
