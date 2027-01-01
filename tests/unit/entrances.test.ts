import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { FIXTURES } from '../../src/content/world/fixtures';
import { MOSSGATE_ORIGIN } from '../../src/content/world/regions/whisperwood/spec';
import { MOUTH_STAMPS } from '../../src/content/world/stamps/mouths';
import { MOSSGATE_PARTS } from '../../src/content/world/stamps/whisperwood';
import { TILESET, tilesetId } from '../../src/content/world/tileset';
import { Solid } from '../../src/sim/world/chunk';
import { DoorWalker, ground, MAPPED_REGIONS, middle } from '../support/doorWalk';
import '../support/content';

/*
 * The ways in, seen from outside (POW-M9-35, playtest 2027-01-01): an arch at Fernside that led nowhere was
 * drawn as a door, a cellar opened in the gate of an inn yard, and some ways in had no picture at all.
 */
const LAND = MAPPED_REGIONS.filter((r) => r !== 'undercroft');
const surfaceOf = (region: string): number => (region === 'crown' ? 416 : 384);

describe('the ways into the dungeons', () => {
  it('have a picture each', () => {
    const pictures = MOUTH_STAMPS.flatMap((s) =>
      Object.values(s.legend)
        .map((l) => TILESET[(l.object ?? 0) - 1] ?? '')
        .filter((t) => t.startsWith('tile.way_') && t !== 'tile.way_side'),
    );
    expect(pictures).toHaveLength(MOUTH_STAMPS.length);
    expect(new Set(pictures).size).toBe(pictures.length);
  });

  it('can all be seen: a picture on the tile, or something drawn round it', () => {
    const bare: string[] = [];
    for (const d of ALL_BUILT_DUNGEONS) {
      const { region } = d.def;
      if (region === undefined || region === 'undercroft') continue;
      const { grid } = ground(region);
      const ways = [
        d.spec.mouth,
        ...(d.spec.doors ?? []).map((o) => ({ at: o.at, kind: o.outKind })),
      ];
      for (const { at, kind } of ways) {
        // A hoist's foot or a tower's chimney stands behind it. Flat ground and a fence do not count.
        const behind = TILESET[(grid.objectAt(at.x, at.y - 1) || 0) - 1];
        const shown = FIXTURES[kind]?.sprite !== undefined || behind !== undefined;
        if (at.y < surfaceOf(region) && !shown) bare.push(kind);
      }
    }
    expect(bare).toEqual([]);
  });

  it.each(LAND)('are the only dark doorways in the open land of %s', (region) => {
    const { grid, ways } = ground(region);
    const arch = tilesetId('tile.cave_arch');
    const b = grid.bounds()!;
    const shams: string[] = [];
    for (let y = b.y0; y < surfaceOf(region); y++)
      for (let x = b.x0; x < b.x1; x++)
        if (
          grid.objectAt(x, y) === arch &&
          !ways.some((w) => Math.max(Math.abs(w.x - x), Math.abs(w.y - y)) <= 1)
        )
          shams.push(`${x}, ${y}`);
    expect(shams).toEqual([]);
  });

  it('let anybody walk through the broken arch at Fernside', () => {
    const { grid } = ground('dawnmeadow');
    const arch = { x: 92, y: 170 };
    expect(grid.objectAt(arch.x, arch.y)).toBe(tilesetId('tile.arch_broken'));
    const g = new DoorWalker('dawnmeadow', middle({ x: arch.x, y: arch.y + 2 }));
    g.hold(0, 60);
    expect(g.pos.y).toBeLessThan(middle(arch).y);
    expect(g.passed).toEqual([]);
  });
});

describe("the Lantern Hollow's cellar", () => {
  const M = MOSSGATE_ORIGIN;
  const yard = MOSSGATE_PARTS.find((p) => p.id === 'inn_yard')!.rect;
  const door = ground('whisperwood').ways.find((w) => w.kind === 'fixture.wm1_mouth')!;

  it('is out of the inn yard, whose gate leads to the bed and nowhere else', () => {
    const inYard =
      door.x >= M.x + yard.x &&
      door.x < M.x + yard.x + yard.w &&
      door.y >= M.y + yard.y &&
      door.y < M.y + yard.y + yard.h;
    expect(inYard).toBe(false);
    for (const x of [10, 11, 12]) {
      const g = new DoorWalker('whisperwood', middle({ x: M.x + x, y: M.y + 48 }));
      // The lantern post stands before the first of the three.
      if (ground('whisperwood').grid.solidAt(M.x + x, M.y + 48) !== Solid.None) continue;
      g.hold(4, 60);
      expect(g.pos.y).toBeGreaterThan(middle({ x: 0, y: M.y + 50 }).y);
      expect(g.passed).toEqual([]);
    }
  });

  it('is at the end of an alley that is open from the south only', () => {
    const { grid } = ground('whisperwood');
    expect(grid.solidAt(door.x, door.y - 1)).toBe(Solid.Full);
    expect(grid.solidAt(door.x + 1, door.y - 1)).toBe(Solid.Full);
    const g = new DoorWalker('whisperwood', middle({ x: door.x, y: door.y + 7 }));
    expect(g.through(0, 200)).toBe(true);
    expect(g.passed).toEqual(['fixture.wm1_mouth']);
  });
});
