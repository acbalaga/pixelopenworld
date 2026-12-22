import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { builtDungeonsOf } from '../../src/content/world/dungeons/registry';
import { FIXTURES } from '../../src/content/world/fixtures';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give } from '../../src/sim/items';
import { query, setComp, spawn } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { blocks } from '../../src/sim/systems/collision';
import { Solid, decodeChunk } from '../../src/sim/world/chunk';
import { chunkKeyOfTile, objectKey } from '../../src/sim/world/deltas';
import { fitDungeons } from '../../src/sim/world/dungeonRepair';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

/**
 * Where every fixture of every dungeon stood before the redraw (POW-M8-12), region tiles from the
 * room's corner `o`. Written once from the build before it. Never changes.
 */
type Before = Record<
  string,
  Record<
    string,
    Record<
      string,
      { o: [number, number]; size: [number, number]; objects: [string, number, number][] }
    >
  >
>;
const BEFORE = JSON.parse(
  readFileSync('tests/fixtures/dungeons-before-redraw.json', 'utf8'),
) as Before;

const worlds = Object.fromEntries(
  [DAWNMEADOW, WHISPERWOOD, SALTREACH].map((spec) => {
    const grid = new TileWorld();
    for (const [name, v] of bakeRegion(spec, STAMPS))
      if (/\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));
    return [spec.id, grid];
  }),
);

const LASTS = new Set(['chest', 'door', 'breakable']);
const lasts = (kind: string): boolean => {
  const def = FIXTURES[kind];
  return !!def && (LASTS.has(def.type) || (def.type === 'switch' && !!def.latch && !def.bell));
};

/** A save from the old build, made in the middle of a room, with every lasting piece used. */
function oldSave(region: string, dungeon: string, room: string): string {
  const s = createDemoState(5, 0, region);
  const rooms = BEFORE[region]![dungeon]!;
  const at = rooms[room]!;
  const mid = {
    x: at.o[0] + Math.floor(at.size[0] / 2),
    y: at.o[1] + Math.floor(at.size[1] / 2),
  };
  for (const r of Object.values(rooms))
    for (const [name, x, y] of r.objects) {
      const kind = `fixture.${name}`;
      const [tx, ty] = [r.o[0] + x, r.o[1] + y];
      const home = { x: px(tx * 16 + 8), y: px(ty * 16 + 16) };
      const f = { kind, open: lasts(kind), home };
      if (r === at) {
        const id = spawn(s.entities);
        setComp(s.entities, id, 'pos', { ...home });
        setComp(s.entities, id, 'fixture', f);
      } else if (f.open)
        (s.deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects[objectKey(kind, tx, ty)] = {
          fixture: f,
        };
    }
  const feet = feetAt(mid.x, mid.y);
  const me = createAvatar(s, feet.x, feet.y);
  // Something dropped on the old floor.
  give(s, me, 'item.dish_bread', 1, 'seed');
  return serializeState(s);
}

function load(text: string, region: string): { s: SimState; me: number } {
  const s = deserializeState(text);
  s.region = region;
  s.world = worlds[region]!;
  s.stream = newStream(worlds[region]!, true);
  fitDungeons(s);
  const me = query(s.entities, 'avatar')[0]!;
  for (let i = 0; i < 2; i++)
    stepWorld(s, me, { commands: [], worldTick: s.worldTick + 1 } as never);
  return { s, me };
}

/** Kinds that are open anywhere in a save, live or put away. */
function openKinds(s: SimState): Set<string> {
  const out = new Set<string>();
  for (const f of s.entities.comps.fixture) if (f?.open) out.add(f.kind);
  for (const c of Object.values(s.deltas))
    for (const o of Object.values(c.objects)) {
      const f = o.fixture as { kind: string; open: boolean } | undefined;
      if (f?.open) out.add(f.kind);
    }
  return out;
}

describe('a save made in a dungeon before it was redrawn', () => {
  for (const [region, dungeons] of Object.entries(BEFORE))
    for (const [dungeon, rooms] of Object.entries(dungeons))
      it(`${dungeon}: wakes on open floor with a way out, and what was opened stays open`, () => {
        const d = builtDungeonsOf(region).find((x) => x.def.id === dungeon)!;
        const grid = worlds[region]!;
        const portals = new Set(
          d.fixtures().flatMap((f) => (f.type === 'portal' && f.at ? [`${f.at.x},${f.at.y}`] : [])),
        );
        for (const room of Object.keys(rooms)) {
          const { s, me } = load(oldSave(region, dungeon, room), region);
          const p = s.entities.comps.pos[me]!;
          const at = { x: Math.floor(p.x / 4096), y: Math.floor((p.y / 256 - 1) / 16) };
          expect(grid.solidAt(at.x, at.y), `${room} floor`).not.toBe(Solid.Full);

          // The pieces are the ones the map has now, each once.
          const live = new Map<string, number>();
          for (const f of s.entities.comps.fixture)
            if (f && !f.temp) {
              const key = `${f.kind}@${f.home.x},${f.home.y}`;
              live.set(key, (live.get(key) ?? 0) + 1);
            }
          for (const c of s.stream!.live) {
            const [cx, cy] = c.split(',').map(Number) as [number, number];
            for (const o of grid.chunk(cx, cy)?.objects ?? []) {
              if (!o.kind.startsWith('fixture.')) continue;
              const key = `${o.kind}@${px((cx * 32 + o.x) * 16 + 8)},${px((cy * 32 + o.y) * 16 + 16)}`;
              expect(live.get(key), `${room} ${key}`).toBe(1);
              live.delete(key);
            }
          }
          expect([...live.keys()], `${room} ghosts`).toEqual([]);

          // What was opened is open.
          const open = openKinds(s);
          for (const r of Object.values(rooms))
            for (const [name] of r.objects)
              if (lasts(`fixture.${name}`))
                expect(open.has(`fixture.${name}`), `${room}: ${name}`).toBe(true);

          // A door can be walked to.
          const shut = new Set<string>();
          for (const id of query(s.entities, 'fixture', 'body', 'pos')) {
            const b = s.entities.comps.body[id]!;
            if (!b.solid) continue;
            const q = s.entities.comps.pos[id]!;
            for (let y = Math.floor((q.y - b.h + 256) / 4096); y * 4096 < q.y - 256; y++)
              for (
                let x = Math.floor((q.x - b.w / 2 + 256) / 4096);
                x * 4096 < q.x + b.w / 2 - 256;
                x++
              )
                shut.add(`${x},${y}`);
          }
          const seen = new Set([`${at.x},${at.y}`]);
          const queue = [at];
          let out = false;
          for (let c = queue.pop(); c && !out; c = queue.pop()) {
            out = portals.has(`${c.x},${c.y}`);
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ] as const) {
              const n = { x: c.x + dx, y: c.y + dy };
              const k = `${n.x},${n.y}`;
              if (seen.has(k) || shut.has(k) || blocks(grid.solidAt(n.x, n.y))) continue;
              seen.add(k);
              queue.push(n);
            }
          }
          expect(out, `${room}: a way out`).toBe(true);

          // Saved and loaded again, it already fits.
          const again = deserializeState(serializeState(s));
          again.region = region;
          again.world = grid;
          expect(fitDungeons(again), `${room} settles`).toBe(false);
        }
      });

  it('opens a door whose key was used up in the old room', () => {
    // The Undermill's key door is new. The key came from a chest that is empty now.
    const { s } = load(oldSave('dawnmeadow', 'dungeon.undermill', 'u4'), 'dawnmeadow');
    expect(openKinds(s).has('fixture.um_door')).toBe(true);
  });

  it('leaves that door shut for someone who still holds the key', () => {
    const old = deserializeState(oldSave('dawnmeadow', 'dungeon.undermill', 'u4'));
    old.region = 'dawnmeadow';
    give(old, query(old.entities, 'avatar')[0]!, 'item.mill_key', 1, 'seed');
    const { s } = load(serializeState(old), 'dawnmeadow');
    expect(openKinds(s).has('fixture.um_door')).toBe(false);
  });

  it('keeps a mined vein growing back where the new room has it', () => {
    const old = deserializeState(oldSave('dawnmeadow', 'dungeon.rootway', 'r2'));
    const [ox, oy] = BEFORE.dawnmeadow!['dungeon.rootway']!.r7!.o;
    const kind = 'node.copper_vein';
    // Where the vein stood in the old r7, mined a moment ago.
    (old.deltas[chunkKeyOfTile(ox + 5, oy + 2)] ??= { objects: {} }).objects[
      objectKey(kind, ox + 5, oy + 2)
    ] = { node: { kind, readyAt: 9000 } };
    old.region = 'dawnmeadow';
    fitDungeons(old);
    const veins = (): unknown[] =>
      Object.values(old.deltas)
        .flatMap((c) => Object.entries(c.objects))
        .filter(([k]) => k.startsWith(kind));
    const d = builtDungeonsOf('dawnmeadow').find((x) => x.def.id === 'dungeon.rootway')!;
    const o = d.roomOrigin('r7');
    const at = d.stamps[d.spec.rooms.findIndex((r) => r.id === 'r7')]!.objects!.find(
      (q) => q.kind === kind,
    )!;
    const want = [[objectKey(kind, o.x + at.x, o.y + at.y), { node: { kind, readyAt: 9000 } }]];
    expect(veins()).toEqual(want);
    fitDungeons(old);
    expect(veins()).toEqual(want);
  });

  it('touches nothing in a save made in the dungeon as it is now', () => {
    const d = builtDungeonsOf('dawnmeadow').find((x) => x.def.id === 'dungeon.deeps')!;
    const s = createDemoState(5, 0, 'dawnmeadow');
    const t = d.regionTile('d2', d.spec.edges[0]!.arrive);
    const f = feetAt(t.x, t.y - 1);
    createAvatar(s, f.x, f.y);
    const { s: played, me } = load(serializeState(s), 'dawnmeadow');
    // A cart pushed a tile, as a player leaves it.
    const cart = query(played.entities, 'fixture').find(
      (id) => played.entities.comps.fixture[id]!.kind === 'fixture.sd_cart_a',
    )!;
    played.entities.comps.pos[cart]!.x += px(16);
    const text = serializeState(played);
    const again = load(text, 'dawnmeadow');
    expect(again.s.entities.comps.pos[again.me]).toEqual(played.entities.comps.pos[me]);
    expect(again.s.entities.comps.pos[cart]!.x).toBe(played.entities.comps.pos[cart]!.x);
  });
});
