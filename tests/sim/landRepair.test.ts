import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOSED_CELLS } from '../../src/content/world/redrawn';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps';
import { MOVEMENT as M } from '../../src/content/balance/movement';
import { createAvatar } from '../../src/sim/avatar';
import { getComp, query, setComp, spawn } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import type { SimState } from '../../src/sim/state';
import { blocks, overlapsSolid } from '../../src/sim/systems/collision';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { decodeChunk } from '../../src/sim/world/chunk';
import { blockOf, isRevealed, type Fog } from '../../src/sim/world/fog';
import { fitLand } from '../../src/sim/world/landRepair';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

/**
 * Saves made before the land was redrawn (POW-M8-35). The fixture is the open ground of the two
 * regions as it was, one bit a tile, 48 bytes a row, written once from the build before. It never
 * changes: every tile of it is somewhere a player could have stopped.
 */
const BEFORE = JSON.parse(
  readFileSync(new URL('../fixtures/land-before-m8-35.json', import.meta.url), 'utf8'),
) as Record<string, string>;

const land = (region: string): { grid: TileWorld; reach: Fog } => {
  const grid = new TileWorld();
  let reach: Fog = {};
  for (const [name, v] of bakeRegion(REGION_SPECS[region]!, STAMPS)) {
    if (/\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));
    if (name.endsWith('manifest.json')) reach = JSON.parse(v as string).reachableBlocks.fog as Fog;
  }
  return { grid, reach };
};

const feet = (x: number, y: number): { x: number; y: number } => ({
  x: px(x * 16 + 8),
  y: px(y * 16 + 14),
});
const tile = (p: { x: number; y: number }): [number, number] => [
  Math.floor(p.x / 4096),
  Math.floor((p.y / 256 - 1) / 16),
];

describe.each(Object.keys(CLOSED_CELLS))('a save made on the old land of %s', (region) => {
  const { grid, reach } = land(region);
  const old = Buffer.from(BEFORE[region]!, 'base64');
  const wasOpen = (x: number, y: number): boolean =>
    ((old[y * 48 + (x >> 3)]! >> (x & 7)) & 1) === 1;
  const reached = (x: number, y: number): boolean => isRevealed(reach, blockOf(x), blockOf(y));
  const closed = new Set(CLOSED_CELLS[region]!.map(([x, y]) => `${x},${y}`));

  const save = (x: number, y: number): { s: SimState; me: number } => {
    const s = createDemoState(5, 0, region);
    s.region = region;
    s.world = grid;
    s.stream = newStream(grid, false);
    const p = feet(x, y);
    return { s, me: createAvatar(s, p.x, p.y) };
  };

  it('knows every spot that closed', () => {
    const missed: string[] = [];
    for (let y = 0; y < 384; y++)
      for (let x = 0; x < 384; x++) {
        if (!wasOpen(x, y) || blocks(grid.solidAt(x, y)) || reached(x, y)) continue;
        if (!closed.has(`${x >> 3},${y >> 3}`)) missed.push(`${x},${y}`);
      }
    expect(missed).toEqual([]);
  });

  it('wakes on open ground that leads somewhere, from every spot that closed', () => {
    let tried = 0;
    for (let y = 0; y < 384; y++)
      for (let x = 0; x < 384; x++) {
        if (!wasOpen(x, y) || (!blocks(grid.solidAt(x, y)) && reached(x, y))) continue;
        // Every spot on its own takes minutes: one in seven, which still visits every part.
        if ((x + y * 3) % 7 !== 0) continue;
        tried++;
        const { s, me } = save(x, y);
        getComp(s.entities, me, 'avatar')!.respawn = feet(x, y);
        expect(fitLand(s, reach), `${x}, ${y}`).toBe(1);
        const p = getComp(s.entities, me, 'pos')!;
        const [tx, ty] = tile(p);
        expect(reached(tx, ty), `${x}, ${y} to ${tx}, ${ty}`).toBe(true);
        expect(
          overlapsSolid(grid, {
            x: p.x - px(M.bodyW / 2),
            y: p.y - px(M.bodyH),
            w: px(M.bodyW),
            h: px(M.bodyH),
          }),
        ).toBe(false);
        expect(Math.hypot(tx - x, ty - y), `${x}, ${y} to ${tx}, ${ty}`).toBeLessThan(24);
        expect(getComp(s.entities, me, 'avatar')!.respawn).toEqual({ x: p.x, y: p.y });
        // Once is enough.
        expect(fitLand(s, reach)).toBe(0);
      }
    expect(tried).toBeGreaterThan(100);
  }, 60_000);

  it('leaves anyone on open ground where they are', () => {
    for (let y = 5; y < 384; y += 23)
      for (let x = 5; x < 384; x += 23) {
        if (!wasOpen(x, y) || !reached(x, y) || blocks(grid.solidAt(x, y))) continue;
        const { s, me } = save(x, y);
        const p = getComp(s.entities, me, 'pos')!;
        // Beside a trunk the body can touch it. Such a spot was never one to stand on.
        const box = { x: p.x - px(M.bodyW / 2), y: p.y - px(M.bodyH) };
        if (overlapsSolid(grid, { ...box, w: px(M.bodyW), h: px(M.bodyH) })) continue;
        const before = serializeState(s);
        expect(fitLand(s, reach)).toBe(0);
        expect(serializeState(s)).toBe(before);
      }
  });
});

describe('what lies about in a save', () => {
  it('goes to the shore with its owner, and a door no build knows is gone', () => {
    const { grid, reach } = land('dawnmeadow');
    const old = Buffer.from(BEFORE['dawnmeadow']!, 'base64');
    let wet: [number, number] | null = null;
    for (let y = 300; y < 360 && !wet; y++)
      for (let x = 60; x < 300 && !wet; x++)
        if ((old[y * 48 + (x >> 3)]! >> (x & 7)) & 1 && blocks(grid.solidAt(x, y))) wet = [x, y];
    const s = createDemoState(5, 0, 'dawnmeadow');
    s.region = 'dawnmeadow';
    s.world = grid;
    s.stream = newStream(grid, false);
    const p = feet(...wet!);
    createAvatar(s, p.x, p.y);
    const drop = spawn(s.entities);
    setComp(s.entities, drop, 'pos', { ...p });
    setComp(s.entities, drop, 'pickup', { item: 'item.apple', qty: 1 } as never);
    const ghost = spawnFixture(s, 'fixture.sign_gate_w', 10, 147);
    getComp(s.entities, ghost, 'fixture')!.kind = 'fixture.wl_climb';
    const t = deserializeState(serializeState(s), grid);
    t.region = 'dawnmeadow';
    t.stream = newStream(grid, false);
    expect(fitLand(t, reach)).toBe(2);
    expect(grid.solidAt(...tile(getComp(t.entities, drop, 'pos')!))).toBe(0);
    expect(query(t.entities, 'fixture')).toEqual([]);
  });
});
