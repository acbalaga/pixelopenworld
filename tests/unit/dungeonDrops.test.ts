import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { TILESET } from '../../src/content/world/tileset';
import { migrate } from '../../src/save/migrations';
import { validateSave } from '../../src/save/integrity';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { feetAt } from '../../src/sim/avatar';
import { useGadget } from '../../src/sim/gadgets';
import { give, spawnPickup } from '../../src/sim/items';
import { getComp, query, setComp, spawn } from '../../src/sim/kernel/entities';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { nudge } from '../../src/sim/systems/movement';
import { Solid, decodeChunk } from '../../src/sim/world/chunk';
import { offTheDrops } from '../../src/sim/world/dungeonRepair';
import { footTile } from '../../src/sim/world/foot';
import { TileWorld } from '../../src/sim/world/world';
import { DungeonBot, dungeonWorld, regionOf } from '../support/dungeonBot';

/** A drop stops whoever walks, and the way over it is its stairs (POW-M12-36). */

type Built = (typeof ALL_BUILT_DUNGEONS)[number];
const dungeon = (id: string): Built => ALL_BUILT_DUNGEONS.find((d) => d.def.id === id)!;
const LOOKOUT = dungeon('dungeon.wm12');

/** The baked chunks the game loads, by region. */
const baked = new Map<string, TileWorld>();
function bakedWorld(region: string): TileWorld {
  const known = baked.get(region);
  if (known) return known;
  const dir = `baked/world/${region}`;
  const { files } = JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8')) as {
    files: { file: string }[];
  };
  const w = new TileWorld();
  for (const { file } of files) w.set(decodeChunk(new Uint8Array(readFileSync(`${dir}/${file}`))));
  baked.set(region, w);
  return w;
}
describe('the rooms the game loads', () => {
  it.each(
    Object.keys(REGION_SPECS).filter((r) => ALL_BUILT_DUNGEONS.some((d) => regionOf(d) === r)),
  )('%s: every drop is shut, and every tile is as the dungeon walks have it', (region) => {
    const world = bakedWorld(region);
    const wrong: string[] = [];
    for (const d of ALL_BUILT_DUNGEONS.filter((x) => regionOf(x) === region)) {
      const { grid } = dungeonWorld(d);
      for (const r of d.spec.rooms) {
        const o = d.roomOrigin(r.id);
        for (let y = o.y; y < o.y + r.h; y++)
          for (let x = o.x; x < o.x + r.w; x++) {
            // The rails are laid after the rooms are cut, with a stop at each end.
            if (TILESET[world.objectAt(x, y) - 1] === 'tile.buffer_stop') continue;
            if (world.lowSolidAt(x, y) !== grid.lowSolidAt(x, y))
              wrong.push(`${d.def.id}.${r.id} (${x - o.x}, ${y - o.y})`);
          }
      }
    }
    expect(wrong).toEqual([]);
  });
});

/** Lookout Pine's second room, where a player stood in the drop beside the stairs. */
const pine = (x: number, y: number): DungeonBot =>
  new DungeonBot(LOOKOUT, { room: 'l2', at: { x, y } });
const local = (b: DungeonBot): [number, number] => {
  const o = LOOKOUT.roomOrigin('l2');
  return [b.tile.x - o.x, b.tile.y - o.y];
};

describe('the drop beside the stairs', () => {
  it('stops a walk, a dodge and a shove', () => {
    const b = pine(4, 7);
    for (let i = 0; i < 60; i++) b.tick({ type: 'move', dir: 4 });
    expect(local(b)).toEqual([4, 7]);
    b.tick({ type: 'dodge' });
    b.wait(30);
    expect(local(b)).toEqual([4, 7]);
    nudge(b.s, b.me, 0, 40 * 4096);
    expect(local(b)).toEqual([4, 7]);
  });

  it('a climb ends in the middle of the tile past the stairs, however far to one side it began', () => {
    for (const [from, dir, to] of [
      [[8, 3], 4, [8, 5]],
      [[8, 5], 0, [8, 3]],
    ] as const)
      for (const side of [-5, 0, 5]) {
        const b = pine(from[0], from[1]);
        getComp(b.s.entities, b.me, 'skills')!.points['skill.athletics'] = 15;
        nudge(b.s, b.me, side * 256, 0);
        for (let i = 0; i < 12; i++) b.tick({ type: 'move', dir });
        b.tick({ type: 'move', dir: null });
        b.tick({ type: 'interact' });
        expect(local(b), `${from} ${side}`).toEqual(to);
        expect((getComp(b.s.entities, b.me, 'pos')!.x / 256) % 16).toBe(8);
      }
  });

  it('the Long Rope takes nobody to where there is no floor', () => {
    // Beside the stairs and square on to them from the side, past them is only the drop.
    const b = pine(5, 3);
    give(b.s, b.me, 'item.long_rope', 1, 'seed');
    const slot = getComp(b.s.entities, b.me, 'inventory')!.slots.findIndex(
      (s) => s?.item === 'item.long_rope',
    );
    getComp(b.s.entities, b.me, 'avatar')!.facing = 2;
    useGadget(b.s, b.me, slot);
    expect(b.s.world!.solidAt(b.tile.x, b.tile.y)).toBe(Solid.None);
  });

  it('what falls over it lands on the side of whoever is there', () => {
    const b = pine(3, 7);
    const o = LOOKOUT.roomOrigin('l2');
    const lies = (x: number, y: number): [number, number] => {
      const f = feetAt(o.x + x, o.y + y);
      const id = spawnPickup(b.s, 'item.coin', 1, f.x, f.y);
      const { tx, ty } = footTile(getComp(b.s.entities, id, 'pos')!);
      return [tx - o.x, ty - o.y];
    };
    expect(lies(3, 8)).toEqual([3, 7]);
    expect(lies(4, 9)[1]).toBe(7);
    expect(lies(5, 4)[1]).toBe(6);
    // On the floor it stays where it fell.
    expect(lies(8, 3)).toEqual([8, 3]);
  });
});

describe('a save from when the drops could be walked over', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(readFileSync('tests/fixtures/saves/schema-81.json', 'utf8')) as {
        plain: SavePlain;
      }
    ).plain;
  const load = (text: string, region: string): SimState => {
    const s = deserializeState(text);
    s.region = region;
    s.world = bakedWorld(region);
    offTheDrops(s);
    return s;
  };
  const feet = (s: SimState, id: number): [number, number] => {
    const { tx, ty } = footTile(getComp(s.entities, id, 'pos')!);
    return [tx, ty];
  };
  const way = (d: Built): [number, number] => {
    const exit = d.fixtures().find((f) => f.kind === d.spec.mouth.exitKind)!;
    return [exit.at!.x, exit.at!.y];
  };

  it('wakes whoever stood in one at the way in, once, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(81);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(up).reasons).toEqual([]);
    const was = deserializeState(up.sim);
    const me = query(was.entities, 'avatar')[0]!;
    expect(bakedWorld('whisperwood').solidAt(...feet(was, me))).toBe(Solid.Chasm);

    const s = load(up.sim, 'whisperwood');
    const [x, y] = feet(s, me);
    const [ex, ey] = way(LOOKOUT);
    expect(Math.abs(x - ex) + Math.abs(y - ey)).toBeLessThanOrEqual(2);
    expect(s.world!.solidAt(x, y)).toBe(Solid.None);
    expect(getComp(s.entities, me, 'inventory')).toEqual(getComp(was.entities, me, 'inventory'));
    expect(s.deltas).toEqual(was.deltas);

    // From then on a save wakes where it was made.
    const far = LOOKOUT.regionTile('l3', { x: 5, y: 3 });
    Object.assign(getComp(s.entities, me, 'pos')!, feetAt(far.x, far.y));
    expect(feet(load(serializeState(s), 'whisperwood'), me)).toEqual([far.x, far.y]);
  });

  /** An avatar in a room, as an older save has them, with a companion, a coin and a creature on a drop. */
  const inside = (d: Built, room: string, x: number, y: number) => {
    const s = createDemoState(5, 0, regionOf(d));
    const t = d.regionTile(room, { x, y });
    const put = (kind: 'avatar' | 'companion' | 'coin' | 'owl'): number => {
      const id = spawn(s.entities);
      setComp(s.entities, id, 'pos', feetAt(t.x, t.y));
      if (kind === 'companion') setComp(s.entities, id, 'interactable', { kind: 'companion:1' });
      return id;
    };
    const me = put('avatar');
    // They rested in there as well.
    setComp(s.entities, me, 'avatar', { intent: null, respawn: feetAt(t.x, t.y) } as never);
    const friend = put('companion');
    const coin = spawnPickup(s, 'item.coin', 3, feetAt(t.x, t.y).x, feetAt(t.x, t.y).y);
    const beast = put('owl');
    const home = feetAt(t.x + 1, t.y + 2);
    setComp(s.entities, beast, 'ai', { home } as never);
    s.overDrops = true;
    s.region = regionOf(d);
    return { s, me, friend, coin, beast, home };
  };

  it('whoever had walked past one wakes at the way in too, with a friend and what lay there', () => {
    const { s, me, friend, coin, beast, home } = inside(LOOKOUT, 'l3', 5, 3);
    offTheDrops(s);
    const at = feet(s, me);
    expect(Math.abs(at[0] - way(LOOKOUT)[0]) + Math.abs(at[1] - way(LOOKOUT)[1])).toBeLessThan(3);
    expect(feet(s, friend)).toEqual(at);
    expect(feet(s, coin)).toEqual(at);
    expect(getComp(s.entities, beast, 'pos')).toEqual(home);
    expect(getComp(s.entities, me, 'avatar')!.respawn).toEqual(getComp(s.entities, me, 'pos'));
    expect(s.overDrops).toBeUndefined();
  });

  it('a rest taken past one is left at the way in, wherever they are now', () => {
    const { s, me } = inside(LOOKOUT, 'l3', 5, 3);
    Object.assign(getComp(s.entities, me, 'pos')!, feetAt(200, 200));
    offTheDrops(s);
    expect(feet(s, me)).toEqual([200, 200]);
    const r = footTile(getComp(s.entities, me, 'avatar')!.respawn);
    expect(Math.abs(r.tx - way(LOOKOUT)[0]) + Math.abs(r.ty - way(LOOKOUT)[1])).toBeLessThan(3);
  });

  it('a dungeon with no drop, and the open, are left as they were', () => {
    const dry = inside(dungeon('dungeon.wm1'), 'c2', 5, 4);
    const was = feet(dry.s, dry.me);
    offTheDrops(dry.s);
    expect(feet(dry.s, dry.me)).toEqual(was);
    expect(dry.s.overDrops).toBeUndefined();
  });

  it('every dungeon with a drop has a way in to wake at', () => {
    for (const d of ALL_BUILT_DUNGEONS) {
      const drops = d.spec.rooms.some((r) =>
        r.map?.some((row) =>
          [...row].some((c) => c === '_' || (r.keys?.[c] ?? d.spec.keys?.[c])?.startsWith('_')),
        ),
      );
      const room = d.spec.rooms.at(-1)!;
      const { s, me } = inside(d, room.id, 2, 2);
      const was = feet(s, me);
      offTheDrops(s);
      const now = feet(s, me);
      if (!drops) expect(now, d.def.id).toEqual(was);
      else expect(bakedWorld(regionOf(d)).solidAt(...now), d.def.id).toBe(Solid.None);
    }
  });
});
