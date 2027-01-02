import { describe, expect, it } from 'vitest';
import { GROUND_LOOK } from '../../src/content/world/groundLook';
import { TERRAINS, Terrain } from '../../src/content/world/tileset';
import {
  GroundEdge,
  GroundTone,
  GroundWindow,
  LIGHT,
  SHADE,
  SPAN,
} from '../../src/render/groundEdge';
import { blocks, runs } from '../../src/render/groundPaint';

const { Grass, Dirt, Sand, Water, Planks, Cobble } = Terrain;
const SIZE = 12;

/** A patch of land from rows of letters, edged with more of the same. */
function land(rows: readonly string[]): GroundWindow {
  const of: Record<string, number> = { g: Grass, d: Dirt, s: Sand, w: Water, p: Planks, c: Cobble };
  return new GroundWindow(0, 0, rows.length, (x, y) => of[rows[y]?.[x] ?? ''] ?? 0);
}
/** Ground by px of a whole patch, each tile worked out by itself. */
function px(ground: GroundWindow, x: number, y: number): number[] | null {
  const edge = new GroundEdge();
  return edge.solve(ground, x, y, x, y) ? [...edge.owner] : null;
}
const fill = (at: (x: number, y: number) => string): string[] =>
  Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) => at(x, y)).join(''));

describe('ground edges', () => {
  it('leaves a tile alone when it and all round it are one ground', () => {
    expect(px(land(fill(() => 'g')), 5, 5)).toBeNull();
    // The edge of the world is more of the same.
    expect(px(land(fill(() => 'g')), 0, 0)).toBeNull();
  });

  it('keeps the picture close to the tile that stops a walker', () => {
    const ground = land(fill((x) => (x < 6 ? 'g' : 'w')));
    for (let y = 2; y < 10; y++) {
      const shore = px(ground, 5, y)!;
      const sea = px(ground, 6, y)!;
      for (let j = 1; j <= 16; j++) {
        // A straight shore wanders, but never more than five px to either side.
        for (let i = 1; i <= 11; i++) expect(shore[j * SPAN + i]).toBe(Grass);
        for (let i = 6; i <= 16; i++) expect(sea[j * SPAN + i]).toBe(Water);
      }
    }
  });

  it('cuts the corner of a square', () => {
    const ground = land(fill((x, y) => (x >= 4 && x < 8 && y >= 4 && y < 8 ? 'd' : 'g')));
    const corner = px(ground, 4, 4)!;
    expect(corner[1 * SPAN + 1]).toBe(Grass);
    expect(corner[15 * SPAN + 15]).toBe(Dirt);
  });

  it('agrees with the tile beside it about the px they share', () => {
    const kinds = 'ggdswc';
    let seed = 7;
    const roll = (): number => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16;
    const ground = land(fill(() => kinds[roll() % kinds.length]!));
    for (let y = 1; y < SIZE - 2; y++)
      for (let x = 1; x < SIZE - 2; x++) {
        const here = px(ground, x, y);
        const right = px(ground, x + 1, y);
        const below = px(ground, x, y + 1);
        for (let k = 1; k <= 16; k++) {
          if (here && right) expect(here[k * SPAN + 17]).toBe(right[k * SPAN + 1]);
          if (here && below) expect(here[17 * SPAN + k]).toBe(below[1 * SPAN + k]);
        }
      }
  });

  it('keeps laid boards square', () => {
    const ground = land(fill((x) => (x < 6 ? 'p' : 'g')));
    for (let y = 2; y < 10; y++) {
      const grass = px(ground, 6, y)!;
      for (let j = 1; j <= 16; j++) expect(grass[j * SPAN + 1]).toBe(Grass);
      for (let j = 1; j <= 16; j++) expect(grass[j * SPAN]).toBe(Planks);
    }
  });

  it('names only ground there is, with a rank that tells water from land', () => {
    const ids = new Set(TERRAINS.map((t) => t.id));
    for (const [id, g] of GROUND_LOOK) {
      expect(ids.has(id), `terrain ${id}`).toBe(true);
      expect(g.rank < 3, `terrain ${id}`).toBe(g.water === true);
    }
  });
});

describe('ground tone', () => {
  it('is the same for a place whenever it is asked, and mostly plain', () => {
    const tone = new GroundTone();
    const again = new GroundTone();
    const seen = { plain: 0, [LIGHT]: 0, [SHADE]: 0 };
    for (let ty = -40; ty < 40; ty++)
      for (let tx = -40; tx < 40; tx++) {
        const whole = tone.solve(tx, ty);
        expect(again.solve(tx, ty)).toBe(whole);
        const at = whole ?? tone.at[9 * SPAN + 9]!;
        if (whole === null) expect(again.at[9 * SPAN + 9]).toBe(at);
        seen[at === 0 ? 'plain' : (at as 1 | 2)]++;
      }
    expect(seen.plain / 6400).toBeGreaterThan(0.4);
    expect(seen[LIGHT] / 6400).toBeGreaterThan(0.1);
    expect(seen[SHADE] / 6400).toBeGreaterThan(0.1);
  });
});

describe('blocks', () => {
  it('covers every px of a value once and nothing else', () => {
    const plane = new Uint8Array(SPAN * SPAN);
    let seed = 3;
    for (let i = 0; i < plane.length; i++) {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      plane[i] = (seed >>> 16) % 3 === 0 ? 1 : 0;
    }
    for (let y = 5; y < 12; y++) plane.fill(1, y * SPAN + 4, y * SPAN + 12);
    const hit = new Uint8Array(SPAN * SPAN);
    let calls = 0;
    blocks(plane, 1, (x, y, w, h) => {
      calls++;
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) hit[(j + 1) * SPAN + i + 1]!++;
    });
    for (let y = 1; y <= 16; y++)
      for (let x = 1; x <= 16; x++) expect(hit[y * SPAN + x]).toBe(plane[y * SPAN + x]);
    expect(calls).toBeLessThan(hit.reduce((a, b) => a + b, 0));
  });

  it('follows a patch over many tiles, every value in one go', () => {
    // Three tiles side by side, a patch of 2 over all of them and a 5 in a corner.
    const plane = new Uint8Array(48 * 16).fill(2, 0, 48 * 10);
    for (let y = 3; y < 7; y++) plane.fill(5, y * 48 + 44, y * 48 + 48);
    const got: number[][] = [];
    runs(plane, 48, 0, 48, 0, (...block) => got.push(block));
    expect(got).toEqual([
      [0, 0, 48, 3, 2],
      [0, 3, 44, 4, 2],
      [44, 3, 4, 4, 5],
      [0, 7, 48, 3, 2],
    ]);
  });
});
