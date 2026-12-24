import { describe, expect, it } from 'vitest';
import { MINES_BALANCE } from '../../src/content/balance/mines';
import { MAX_REVEAL_BLOCKS } from '../../src/content/balance/map';
import type { DungeonDef, DungeonEdge } from '../../src/content/world/dungeons/types';
import { FIXTURES } from '../../src/content/world/fixtures';
import { claimSign, IRONVALE_MINES, SHAFT_MOUTHS } from '../../src/content/world/mines/ironvale';
import { mineRoomsOf, mineWays } from '../../src/content/world/mines/registry';
import { IRONVALE, IRONVALE_ARRIVALS } from '../../src/content/world/regions/ironvale/spec';
import { roomAt } from '../../src/content/world/rooms';
import { STAMPS } from '../../src/content/world/stamps';
import { TILESET } from '../../src/content/world/tileset';
import { createAvatar } from '../../src/sim/avatar';
import { getComp, query, setComp, spawn } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { emberLightSystem as emberLight, litFor } from '../../src/sim/systems/dungeon';
import { interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { applyDelta, captureDelta } from '../../src/sim/world/deltas';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { blockOf, isRevealed } from '../../src/sim/world/fog';
import { TileWorld } from '../../src/sim/world/world';
import { mapMask } from '../../src/ui/menu/mapGround';
import { mineSheet } from '../../src/ui/menu/mineSheet';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateMine } from '../../tools/bake-world/validateMine';

const grid = new TileWorld();
const objects: { kind: string; x: number; y: number }[] = [];
for (const [name, v] of bakeRegion(IRONVALE, STAMPS))
  if (/^ironvale\/chunk-\d+-\d+\.bin$/.test(name)) {
    const c = decodeChunk(v as Uint8Array);
    grid.set(c);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }

/** A state in Ironvale with every fixture of the mines placed, and the avatar at a tile. */
function game(tx: number, ty: number): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'ironvale');
  s.region = 'ironvale';
  s.world = grid;
  const me = createAvatar(s, px(tx * 16 + 8), px(ty * 16 + 8));
  for (const o of objects)
    if (/^fixture\.(mn\d_|mine_lamp|torch|claim_sign)/.test(o.kind))
      spawnFixture(s, o.kind, o.x, o.y);
  return { s, me };
}
const run = (s: SimState, me: number, ticks: number): void => {
  for (let i = 0; i < ticks; i++) stepWorld(s, me, { commands: [] } as never);
};
const put = (s: SimState, me: number, t: { x: number; y: number }, dy = 8): void => {
  const p = getComp(s.entities, me, 'pos')!;
  p.x = px(t.x * 16 + 8);
  p.y = px(t.y * 16 + dy);
  // Put down away from where it last arrived, so no door is still shut behind it (POW-M8-32).
  s.doorsteps = undefined;
};
const where = (s: SimState, me: number): string | undefined => {
  const p = getComp(s.entities, me, 'pos')!;
  return roomAt(Math.floor(p.x / 4096), Math.floor((p.y / 256 - 1) / 16), 'ironvale')?.id;
};
const fixture = (s: SimState, kind: string) => {
  const id = query(s.entities, 'fixture').find(
    (i) => getComp(s.entities, i, 'fixture')!.kind === kind,
  )!;
  return { id, f: getComp(s.entities, id, 'fixture')!, body: getComp(s.entities, id, 'body') };
};
const ride = MINES_BALANCE.lift.rideTicks + 3;
const joins = (via: 'ladder' | 'lift') =>
  IRONVALE_MINES.flatMap((m) =>
    m.def.edges.flatMap((e, i) =>
      e.via === via
        ? [{ m, e, a: `fixture.${m.spec.prefix}_e${i}a`, b: `fixture.${m.spec.prefix}_e${i}b` }]
        : [],
    ),
  );

describe('the mine bake check (POW-M8-07 part C)', () => {
  it('passes every shaft: two to three levels, each left upward from every room', () => {
    expect(IRONVALE_MINES.map((m) => m.mine)).toEqual(Object.keys(SHAFT_MOUTHS));
    for (const m of IRONVALE_MINES) {
      expect(validateMine(m.def), m.mine).toEqual([]);
      const levels = new Set(m.def.rooms.map((r) => r.level));
      expect(levels.size, m.mine).toBeGreaterThanOrEqual(2);
      expect(levels.size, m.mine).toBeLessThanOrEqual(3);
    }
    expect(IRONVALE.mines).toHaveLength(6);
  });

  const good = IRONVALE_MINES[1]!.def;
  const withEdges = (f: (e: DungeonEdge) => DungeonEdge | null): DungeonDef => ({
    ...good,
    edges: good.edges.flatMap((e) => f(e) ?? []),
  });
  it('fails a level with no way up, a one-way ladder, and a door between levels', () => {
    // The third level's two ways up are taken off.
    const cut = withEdges((e) => (e.to.startsWith('l3') && e.via ? null : e));
    expect(validateMine(cut).join()).toMatch(/no ladder or lift up from room l3a of level 3/);
    const drop = withEdges((e) => (e.via === 'ladder' ? { ...e, kind: 'oneWay' } : e));
    expect(validateMine(drop).join()).toMatch(/is not open both ways/);
    const door = withEdges(({ via, ...e }) =>
      via === 'ladder' ? e : { ...e, ...(via && { via }) },
    );
    expect(validateMine(door).join()).toMatch(/by neither a ladder nor a lift/);
  });

  it('fails a level whose far room reaches its way up only by leaving the level', () => {
    // Level 3 loses the door between its rooms and the far room's own ladder.
    const split = withEdges((e) => (e.to === 'l3b' ? null : e));
    expect(validateMine(split).join()).toMatch(/no ladder or lift up from room l3b/);
  });
});

describe('the shafts in the ground', () => {
  it('has a ladder at the foot of a headframe, a claim sign, and a walk to it from the road', () => {
    const seen = new Set<string>();
    const todo = [IRONVALE_ARRIVALS.wyrmstair_top as { x: number; y: number }];
    for (let t = todo.pop(); t; t = todo.pop())
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const n = { x: t.x + dx, y: t.y + dy };
        const k = `${n.x},${n.y}`;
        if (n.y >= 384 || seen.has(k) || grid.solidAt(n.x, n.y) !== Solid.None) continue;
        seen.add(k);
        todo.push(n);
      }
    for (const [id, m] of Object.entries(SHAFT_MOUTHS)) {
      const c = grid.chunk(Math.floor(m.x / 32), Math.floor((m.y - 1) / 32))!;
      const above = TILESET[c.object[((m.y - 1) % 32) * 32 + (m.x % 32)]! - 1];
      expect(above, id).toMatch(/^tile\.headframe/);
      expect(seen.has(`${m.x},${m.y}`), id).toBe(true);
      expect(seen.has(`${m.x},${m.y + 2}`), id).toBe(true);
      const sign = objects.find((o) => o.kind === claimSign(id))!;
      expect([sign.x, sign.y], id).toEqual([m.sign.x, m.sign.y]);
      expect(seen.has(`${sign.x},${sign.y + 1}`), id).toBe(true);
    }
  });

  it('has ore on every level, and deeper levels hold higher tiers', () => {
    const tier: Record<string, number> = {
      'node.iron_vein': 2,
      'node.cobalt_vein': 3,
      'node.deepiron_vein': 4,
      'node.ember_vent': 4,
    };
    for (const m of IRONVALE_MINES) {
      const best: number[] = [];
      for (const r of m.def.rooms)
        for (const o of r.stamp.objects ?? [])
          if (o.kind.startsWith('node.'))
            best[r.level!] = Math.max(best[r.level!] ?? 0, tier[o.kind]!);
      const levels = best.slice(1);
      expect(levels[0], m.mine).toBe(2);
      for (let i = 1; i < levels.length; i++)
        expect(levels[i]!, `${m.mine} level ${i + 1}`).toBeGreaterThan(levels[i - 1]!);
    }
  });

  it('lands every way on open floor in the room it leads to', () => {
    for (const m of IRONVALE_MINES)
      for (const f of m.fixtures()) {
        if (f.type !== 'portal' && f.type !== 'lift') continue;
        const at = f.at!;
        const [dx, dy] = f.arrive!;
        const tx = Math.floor((at.x * 16 + 8 + dx) / 16);
        const ty = Math.floor((at.y * 16 + 8 + dy - 1) / 16);
        expect(grid.solidAt(tx, ty), f.kind).toBe(Solid.None);
        expect(roomAt(tx, ty, 'ironvale')?.id, f.kind).toBe(roomAt(at.x, at.y, 'ironvale')?.id);
      }
  });
});

describe('ladders and lifts', () => {
  it('climbs every ladder down and up again', () => {
    expect(joins('ladder').length).toBeGreaterThanOrEqual(6);
    for (const { m, e, a, b } of joins('ladder')) {
      const { s, me } = game(0, 0);
      put(s, me, FIXTURES[a]!.at!);
      run(s, me, 2);
      expect(where(s, me), a).toBe(m.roomId(e.to));
      put(s, me, FIXTURES[b]!.at!);
      run(s, me, 2);
      expect(where(s, me), b).toBe(m.roomId(e.from));
    }
  });

  it('rides every lift down and up again, holding the rider for the ride', () => {
    expect(joins('lift')).toHaveLength(6);
    for (const { m, e, a, b } of joins('lift')) {
      const { s, me } = game(0, 0);
      put(s, me, FIXTURES[a]!.at!);
      run(s, me, 10);
      expect(where(s, me), `${a} still riding`).toBe(m.roomId(e.from));
      run(s, me, ride);
      expect(where(s, me), a).toBe(m.roomId(e.to));
      expect(fixture(s, a).f.open).toBe(false);
      expect(fixture(s, a).body!.solid).toBe(true);
      expect(fixture(s, b).f.open).toBe(true);
      // Set down a step out of the cage, so it does not take the rider straight back.
      run(s, me, ride);
      expect(where(s, me)).toBe(m.roomId(e.to));
      put(s, me, FIXTURES[b]!.at!);
      run(s, me, ride);
      expect(where(s, me), b).toBe(m.roomId(e.from));
    }
  });

  it('calls the cage from either end with its lever, so no one waits below for good', () => {
    const { m, e, a, b } = joins('lift')[0]!;
    const { s, me } = game(0, 0);
    const pull = (end: string, tile: { x: number; y: number }, room: string): void => {
      const t = m.regionTile(room, tile);
      put(s, me, { x: t.x, y: t.y + 1 }, 12);
      getComp(s.entities, me, 'avatar')!.facing = 0;
      interactFixture(s, me);
      run(s, me, MINES_BALANCE.lift.callTicks + 2);
      expect(fixture(s, end).f.open, end).toBe(true);
    };
    // The cage starts at the top. Called from below, then from above.
    pull(b, e.levers!.arrive, e.to);
    expect(fixture(s, a).f.open).toBe(false);
    pull(a, e.levers!.at, e.from);
    expect(fixture(s, b).f.open).toBe(false);
    expect(fixture(s, b).body!.solid).toBe(true);
  });

  it('keeps where the cage stands in the chunk delta', () => {
    const { a, m, e } = joins('lift')[0]!;
    const { s, me } = game(0, 0);
    put(s, me, FIXTURES[a]!.at!);
    run(s, me, ride);
    const at = m.regionTile(e.from, e.at);
    const d = captureDelta(s, fixture(s, a).id, 'fixture', a, at.x, at.y)!;
    const again = createDemoState(7, 0, 'ironvale');
    const id = spawnFixture(again, a, at.x, at.y);
    expect(getComp(again.entities, id, 'fixture')!.open).toBe(true);
    applyDelta(again, id, d);
    expect(getComp(again.entities, id, 'fixture')!.open).toBe(false);
    expect(getComp(again.entities, id, 'body')!.solid).toBe(true);
  });
});

/** The middle of a room, in region tiles. */
const middle = (id: string): { x: number; y: number } => {
  const r = mineRoomsOf('ironvale').find((x) => x.id === id)!;
  return { x: r.x0 + 11, y: r.y0 + 5 };
};
const DARK = 'mine.copperbottom_1.l2c';

describe('light below', () => {
  it('an Ember technique lights a dark room for its time, and then it is dark again', () => {
    const { s, me } = game(middle(DARK).x, middle(DARK).y);
    run(s, me, 1);
    expect(where(s, me)).toBe(DARK);
    expect(litFor(s, me)).toBe(false);
    // Another school lights nothing.
    const cast = (technique: string): void => {
      s.tick++;
      s.events.list.length = 0;
      emit(s.events, { type: 'techniqueUsed', who: me, technique });
      emberLight(s);
    };
    cast('technique.tide_mend');
    expect(litFor(s, me)).toBe(false);
    cast('technique.ember_bolt');
    expect(litFor(s, me)).toBe(true);
    // Only the caster's room.
    put(s, me, middle('mine.copperbottom_2.l2b'));
    expect(litFor(s, me)).toBe(false);
    put(s, me, middle(DARK));
    run(s, me, MINES_BALANCE.emberLightTicks - 1);
    expect(litFor(s, me)).toBe(true);
    run(s, me, 2);
    expect(litFor(s, me)).toBe(false);
    expect(s.emberLight).toEqual({});
  });

  it('a real cast does it, through the whole step', () => {
    const { s, me } = game(middle(DARK).x, middle(DARK).y);
    getComp(s.entities, me, 'fighter')!.slots[1] = 'technique.ember_bolt';
    for (const phase of ['press', 'release'] as const) {
      const command = { type: 'technique', slot: 1, phase, aim: null };
      stepWorld(s, me, { commands: [command] } as never);
    }
    run(s, me, 30);
    expect(s.emberLight?.[DARK]).toBeGreaterThan(s.tick);
    expect(litFor(s, me)).toBe(true);
  });

  it('a lantern in the off hand lights it, and so does burning ground underfoot', () => {
    const { s, me } = game(middle(DARK).x, middle(DARK).y);
    const inv = getComp(s.entities, me, 'inventory')!;
    inv.equipment.off = { item: 'item.lantern', qty: 1 };
    expect(litFor(s, me)).toBe(true);
    inv.equipment.off = null;
    expect(litFor(s, me)).toBe(false);
    const fire = spawn(s.entities);
    setComp(s.entities, fire, 'pos', { ...getComp(s.entities, me, 'pos')! });
    setComp(s.entities, fire, 'cloud', { kind: 'fire', radius: 24 } as never);
    expect(litFor(s, me)).toBe(true);
  });

  it('the first level is lit, a room one comes down into has a lamp, and each shaft has a dark one', () => {
    for (const m of IRONVALE_MINES) {
      const lamp = (id: string): boolean =>
        m.def.rooms
          .find((r) => r.id === id)!
          .stamp.objects!.some((o) => o.kind === 'fixture.mine_lamp');
      for (const e of m.def.edges) if (e.via) expect(lamp(e.to), `${m.mine} ${e.to}`).toBe(true);
      expect(
        m.def.rooms.some((r) => r.dark && !lamp(r.id)),
        m.mine,
      ).toBe(true);
    }
    for (const m of IRONVALE_MINES)
      for (const r of m.rooms()) {
        const { s, me } = game(r.x0 + 11, r.y0 + 5);
        const lamp = m.def.rooms
          .find((x) => m.roomId(x.id) === r.id)!
          .stamp.objects!.some((o) => o.kind === 'fixture.mine_lamp');
        expect(litFor(s, me), r.id).toBe(r.level === 1 || lamp);
      }
  });
});

describe('a save underground', () => {
  it('resumes in the same room at the same spot, and mid-ride in the cage it left by', () => {
    const { s, me } = game(middle(DARK).x, middle(DARK).y);
    run(s, me, 3);
    const back = deserializeState(serializeState(s), grid);
    back.region = 'ironvale';
    expect(where(back, me)).toBe(DARK);
    expect(getComp(back.entities, me, 'pos')).toEqual(getComp(s.entities, me, 'pos'));

    const { m, e, a } = joins('lift')[0]!;
    put(s, me, FIXTURES[a]!.at!);
    run(s, me, 10);
    const mid = deserializeState(serializeState(s), grid);
    mid.region = 'ironvale';
    expect(mid.lift).toBeUndefined();
    expect(where(mid, me)).toBe(m.roomId(e.from));
    run(mid, me, ride);
    expect(where(mid, me)).toBe(m.roomId(e.to));
  });
});

describe('the mine map', () => {
  const sheetAt = (s: SimState, me: number) => {
    const p = getComp(s.entities, me, 'pos')!;
    return mineSheet(
      'ironvale',
      s.map.fog['ironvale'] ?? {},
      Math.floor(p.x / 4096),
      Math.floor((p.y / 256 - 1) / 16),
    );
  };

  it('shows only the entered rooms of the level, and turns the sheet on a ladder and a lift', () => {
    const one = 'mine.copperbottom_1.';
    const { s, me } = game(middle(`${one}l1a`).x, middle(`${one}l1a`).y);
    // At Cartography 100 the reveal reaches several rooms away: still one room at a time.
    expect(MAX_REVEAL_BLOCKS).toBeGreaterThan(4);
    getComp(s.entities, me, 'skills')!.points['skill.cartography'] = 100;
    run(s, me, 1);
    const ids = () => sheetAt(s, me)!.rooms.map((r) => r.id);
    expect(ids()).toEqual([`${one}l1a`]);
    expect(sheetAt(s, me)!.label).toBe('Copperbottom shaft 1, level 1');
    // Only the ways of rooms entered: the lift stands in a room not seen yet.
    expect(sheetAt(s, me)!.ways.map((w) => w.text)).toEqual([
      'Ladder to level 2',
      'Ladder to the surface',
    ]);
    put(s, me, middle(`${one}l1b`));
    run(s, me, 1);
    expect(ids()).toEqual([`${one}l1a`, `${one}l1b`]);
    expect(sheetAt(s, me)!.ways.map((w) => w.kind)).toContain('lift');

    const ladder = joins('ladder')[0]!;
    put(s, me, FIXTURES[ladder.a]!.at!);
    run(s, me, 2);
    expect(sheetAt(s, me)!.label).toBe('Copperbottom shaft 1, level 2');
    expect(ids()).toEqual([`${one}l2a`]);
    put(s, me, FIXTURES[ladder.b]!.at!);
    run(s, me, 2);
    expect(sheetAt(s, me)!.level).toBe(1);

    const lift = joins('lift')[0]!;
    put(s, me, FIXTURES[lift.a]!.at!);
    run(s, me, ride);
    expect(sheetAt(s, me)!.level).toBe(2);
    expect(ids()).toEqual([`${one}l2a`, `${one}l2b`]);
  });

  it('has no sheet above ground, where the mines never show or get uncovered', () => {
    const { s, me } = game(208, 368);
    getComp(s.entities, me, 'skills')!.points['skill.cartography'] = 100;
    run(s, me, 1);
    expect(sheetAt(s, me)).toBeNull();
    const fog = s.map.fog['ironvale']!;
    for (const r of mineRoomsOf('ironvale'))
      expect(isRevealed(fog, blockOf(r.x0), blockOf(r.y0)), r.id).toBe(false);
    const mask = mapMask('ironvale', null)!;
    const r = mineRoomsOf('ironvale')[0]!;
    expect(mask(r.x0 / 2, r.y0 / 2)).toBe(false);
    expect(mask(20, 20)).toBe(true);
  });

  it('keeps every mine room on whole map cells and off its neighbors fog blocks', () => {
    const owner = new Map<string, string>();
    for (const r of mineRoomsOf('ironvale')) {
      expect([r.x0 % 2, r.y0 % 2], r.id).toEqual([0, 0]);
      for (let y = blockOf(r.y0); y <= blockOf(r.y1 - 1); y++)
        for (let x = blockOf(r.x0); x <= blockOf(r.x1 - 1); x++) {
          expect(owner.get(`${x},${y}`), r.id).toBeUndefined();
          owner.set(`${x},${y}`, r.id);
        }
    }
    expect(mineWays('ironvale', 'old_works', 3).map((w) => w.to)).toEqual([2, 2]);
  });
});
