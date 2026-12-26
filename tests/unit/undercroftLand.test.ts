import { describe, expect, it } from 'vitest';
import { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { FIXTURES } from '../../src/content/world/fixtures';
import { UNDERCROFT_SPEC } from '../../src/content/world/regions/undercroft/spec';
import { BELOW } from '../../src/content/world/requestSpots';
import { roomAt } from '../../src/content/world/rooms';
import { STAMPS } from '../../src/content/world/stamps';
import {
  ROAD_FLAG,
  SHAFT,
  SHAFT_FLAG,
  STREET_FLAG,
  UNDERCROFT,
  UNDERCROFT_STAIRS,
} from '../../src/content/world/undercroftStairs';
import { WAYSTONES } from '../../src/content/world/waystones';
import { decodeChunk } from '../../src/sim/world/chunk';
import { blockOf, revealBlock, type Fog } from '../../src/sim/world/fog';
import { TileWorld } from '../../src/sim/world/world';
import { withLamps } from '../../src/ui/menu/depthSheet';
import { groundSheet } from '../../src/ui/menu/mapGround';
import { bakeRegion } from '../../tools/bake-world/bake';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/** The Undercroft's own ground (POW-M9-09 part A): its stairs, its lamps, its map, and where a quest points. */
const grid = new TileWorld();
for (const [name, v] of bakeRegion(UNDERCROFT_SPEC, STAMPS))
  if (/\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));

/** Where whatever sets a flag stands. */
function where(flag: string): { x: number; y: number } | undefined {
  for (const d of UNDERCROFT_BUILT)
    for (const r of d.spec.rooms) {
      const keys = { ...d.spec.keys, ...r.keys };
      for (const [y, row] of (r.map ?? []).entries())
        for (const [x, c] of [...row].entries())
          if (FIXTURES[keys[c] ?? '']?.setsFlag === flag) return d.regionTile(r.id, { x, y });
    }
  return undefined;
}

describe('the ground of the Undercroft', () => {
  it('has a stair from every land, each into a room of the ring road, and room to stand at its foot', () => {
    expect(new Set(UNDERCROFT_STAIRS.map((s) => s.region)).size).toBe(8);
    expect(new Set(UNDERCROFT_STAIRS.map((s) => s.room)).size).toBe(8);
    for (const s of UNDERCROFT_STAIRS) {
      expect(roomAt(s.down.x, s.down.y, UNDERCROFT)?.id, s.region).toBe(
        `dungeon.uc_cellars.${s.room}`,
      );
      expect(grid.solidAt(s.down.x, s.down.y), s.region).toBe(0);
    }
  });

  it('has a lamp in every room of every depth', () => {
    const dark: string[] = [];
    for (const d of UNDERCROFT_BUILT)
      for (const r of d.spec.rooms) {
        const keys = { ...d.spec.keys, ...r.keys };
        const lamps = (r.map ?? []).join('').split('');
        // In the Listening Dark nothing will light but the last (part B).
        if (r.extra?.deaf) continue;
        // A boss has bowls and posts of its own.
        if (Object.values(r.keys ?? {}).some((k) => /spawner\.uc_/.test(k))) continue;
        if (!lamps.some((c) => FIXTURES[keys[c] ?? '']?.ring)) dark.push(`${d.def.id}.${r.id}`);
      }
    expect(dark).toEqual([]);
  });

  it('a Waystone at every depth, on open floor', () => {
    const stones = WAYSTONES[UNDERCROFT]!;
    expect(stones.length).toBeGreaterThanOrEqual(5);
    for (const s of stones) expect(roomAt(s.x, s.y, UNDERCROFT), s.id).toBeDefined();
  });

  it('a quest points at the very thing it wants', () => {
    for (const [flag, at] of Object.entries(BELOW)) {
      expect(grid.solidAt(at.x, at.y), flag).toBe(0);
      expect(roomAt(at.x, at.y, UNDERCROFT), flag).toBeDefined();
      if ([ROAD_FLAG, STREET_FLAG, SHAFT_FLAG].includes(flag) || flag.startsWith('cleared:'))
        continue;
      const p = where(flag);
      expect(p, flag).toBeDefined();
      expect(Math.abs(p!.x - at.x) + Math.abs(p!.y - at.y), flag).toBeLessThanOrEqual(2);
    }
  });
});

describe('a depth on the map', () => {
  const at = { x: 83, y: 133 };
  const seen = (): Fog => {
    const fog: Fog = {};
    const r = roomAt(at.x, at.y, UNDERCROFT)!;
    revealBlock(fog, blockOf(r.x0), blockOf(r.y0));
    return fog;
  };
  const bot = (): DungeonBot =>
    new DungeonBot(UNDERCROFT_BUILT[0], { room: 'u11', at: { x: 13, y: 4 } });

  it('says which it is and how many of its lamps are lit, with the stairs you have come to', () => {
    const b = bot();
    const sheet = withLamps(b.s, b.me, groundSheet(UNDERCROFT, seen(), at.x, at.y))!;
    expect(sheet.label).toMatch(/^.+\. 1 of 19 lamps lit$/);
    expect(sheet.lamps).toHaveLength(1);
    expect(sheet.lamps![0]!.lit).toBe(true);
    expect(sheet.ways.map((w) => w.text)).toEqual(['The stair up to Dawnmeadow']);
  });

  it('a Cellar Cat knows where the dark ones are, in the rooms you have been in', () => {
    const b = bot();
    const fog = seen();
    const next = UNDERCROFT_BUILT[0].rooms().find((r) => r.id.endsWith('.u10'))!;
    revealBlock(fog, blockOf(next.x0), blockOf(next.y0));
    const sheet = () => withLamps(b.s, b.me, groundSheet(UNDERCROFT, fog, at.x, at.y))!.lamps!;
    expect(sheet().every((l) => l.lit)).toBe(true);
    b.s.taming.owned.push({ id: 7, kind: 'creature.cellar_cat' } as never);
    b.s.taming.active = 7;
    expect(sheet().filter((l) => !l.lit)).toHaveLength(1);
  });

  it('the hall the lifts come to has a sheet of its own', () => {
    const b = bot();
    const sheet = withLamps(b.s, b.me, groundSheet(UNDERCROFT, seen(), SHAFT.x + 10, SHAFT.y + 12));
    expect(sheet?.label).toBe('The shaft hall');
  });
});
