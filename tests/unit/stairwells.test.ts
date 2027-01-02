import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../src/content/sprites';
import { gridFromDef } from '../../src/content/sprites/grid';
import type { SpriteDef } from '../../src/content/sprites/types';
import { FIXTURES } from '../../src/content/world/fixtures';
import { GRASS_VARIANTS, TERRAINS } from '../../src/content/world/tileset';
import { shadeSprite } from '../../tools/bake-assets/shade';
import { ground, MAPPED_REGIONS } from '../support/doorWalk';
import '../support/content';

/*
 * The stairs in the ground (POW-M12-37). They were one grey box with a pale rim and a shadow under it, in the
 * middle of a square, a beach or a cellar alike. Each is now cut into what it lies in, and can still be seen.
 */
const STAIR = /^prop\.(uc_stair_|cr_stair_|way_steps|way_vault)/;
const UP = /_up$/;
const byId = new Map(SPRITES.map((s) => [s.id, s]));
const stairs = SPRITES.filter((s) => STAIR.test(s.id));
const wells = stairs.filter((s) => !UP.test(s.id));

const colorsOf = (s: SpriteDef, frame: string): number[] => [...gridFromDef(s, frame)];

/** Every stair of the world that stands on the map, with the ground under it. */
const placed = MAPPED_REGIONS.flatMap((region) => {
  const { grid, ways } = ground(region);
  return ways
    .map((w) => ({ ...w, sprite: FIXTURES[w.kind]?.sprite ?? '' }))
    .filter((w) => STAIR.test(w.sprite))
    .map((w) => ({ ...w, terrain: grid.terrainAt(w.x, w.y) }));
});

describe('the stairs that go down through the ground', () => {
  it('lie in it: nothing stands up, and nothing throws a shadow', () => {
    for (const s of wells) expect(shadeSprite(s, false).pad, s.id).toEqual([0, 0, 0, 0]);
    for (const f of Object.values(FIXTURES))
      if (f.sprite && STAIR.test(f.sprite))
        expect(f.flat === true, f.kind).toBe(!UP.test(f.sprite));
  });

  it('are the color of their own ground where it meets them', () => {
    const odd: string[] = [];
    for (const p of placed.filter((w) => !UP.test(w.sprite))) {
      const t = TERRAINS.find((x) => x.id === p.terrain);
      const under = new Set(
        [...(t?.bases ?? GRASS_VARIANTS)].flatMap((id) => colorsOf(byId.get(id)!, 'base')),
      );
      const s = byId.get(p.sprite)!;
      const [w, h] = s.size;
      const px = colorsOf(s, 'base');
      // The outermost pixel of each column and row: what the ground touches.
      const edge: number[] = [];
      const first = (at: readonly number[]): void => {
        const c = at.find((v) => v !== undefined && v < 64);
        if (c !== undefined) edge.push(c);
      };
      for (let x = 0; x < w; x++) {
        const col = Array.from({ length: h }, (_, y) => px[y * w + x]!);
        first(col);
        first(col.reverse());
      }
      const same = edge.filter((c) => under.has(c)).length / edge.length;
      if (same < 0.4) odd.push(`${p.kind} on ${t?.key ?? p.terrain}: ${same.toFixed(2)}`);
    }
    expect(odd).toEqual([]);
  });

  it('can still be seen: dark at the far end, and steps of four tones or more', () => {
    for (const s of wells) {
      const px = colorsOf(s, 'base').filter((v) => v < 64);
      expect(px.filter((v) => v === 0).length, s.id).toBeGreaterThan(40);
      expect(new Set(px).size, s.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('are each in use somewhere', () => {
    const used = new Set(Object.values(FIXTURES).map((f) => f.sprite));
    expect(stairs.filter((s) => !used.has(s.id)).map((s) => s.id)).toEqual([]);
  });
});

describe('the stairs that go up', () => {
  it('stand as high as a doorway, over the tile they are on', () => {
    for (const s of stairs.filter((x) => UP.test(x.id))) {
      expect(s.size[1], s.id).toBeGreaterThan(32);
      expect(s.size[0], s.id).toBeGreaterThan(16);
    }
  });
  it('have a way down to match in every place they are in', () => {
    expect(placed.filter((w) => UP.test(w.sprite)).length).toBe(17);
    expect(placed.filter((w) => !UP.test(w.sprite)).length).toBe(34);
  });
});
