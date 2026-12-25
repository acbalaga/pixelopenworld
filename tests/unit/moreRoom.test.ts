import { describe, expect, it } from 'vitest';
import { PIECES } from '../../src/content/furniture/pieces';
import { HOUSING } from '../../src/content/balance/housing';
import { HOUSES, INN_ROOM, INTERIORS, INTERIOR_CELL } from '../../src/content/world/interiors';
import { MIN_LOGICAL } from '../../src/render/viewport';
import { doorTiles, whyNot } from '../../src/sim/home';
import type { Interior } from '../../src/content/world/interiors';

/**
 * More room at home (POW-M7-19, G7a: "The home feels cramped"). The inn room grew from 4 by 4 to
 * 6 by 5 and the houses from 8 by 6 to 9 by 7. Floors grow right and down from their top left, so
 * a piece placed at the old size is still valid at the same tile: these tests hold that.
 */

const TILE = 16;
const OLD: Record<string, { w: number; h: number }> = {
  'interior.inn_room': { w: 4, h: 4 },
  'interior.house_1': { w: 8, h: 6 },
  'interior.house_2': { w: 8, h: 6 },
};

describe('more room at home', () => {
  it('has the new floor sizes', () => {
    expect([INN_ROOM.w, INN_ROOM.h]).toEqual([6, 5]);
    for (const h of HOUSES) expect([h.w, h.h]).toEqual([HOUSING.interior.w, HOUSING.interior.h]);
    expect(HOUSING.interior).toEqual({ w: 9, h: 7 });
  });

  it('fits every room, walls included, in its cell and across a portrait phone view', () => {
    const across = Math.floor(MIN_LOGICAL / TILE);
    for (const r of INTERIORS) {
      expect(r.w + 2, r.id).toBeLessThanOrEqual(INTERIOR_CELL);
      expect(r.h + 2, r.id).toBeLessThanOrEqual(INTERIOR_CELL);
      expect(r.w + 2, r.id).toBeLessThanOrEqual(across);
    }
  });

  it('keeps the door lane on the bottom two floor rows', () => {
    for (const r of INTERIORS) {
      const [door, front] = doorTiles(r);
      expect(door.y, r.id).toBe(r.h - 1);
      expect(front.y, r.id).toBe(r.h - 2);
    }
  });

  it('keeps valid every spot a piece could take at the old size, at the same tile', () => {
    // The wagon came later, at the size it is (POW-M9-07 part B).
    for (const r of INTERIORS.filter((x) => x.id in OLD)) {
      const old = OLD[r.id]!;
      const before: Interior = { ...r, w: old.w, h: old.h };
      let checked = 0;
      for (const p of PIECES)
        for (let rot = 0; rot < 4; rot++)
          for (let y = -1; y < old.h; y++)
            for (let x = 0; x < old.w; x++) {
              if (whyNot(before, p, x, y, rot, []) !== null) continue;
              checked++;
              expect(whyNot(r, p, x, y, rot, []), `${r.id} ${p.id} ${x},${y} r${rot}`).toBeNull();
            }
      expect(checked, r.id).toBeGreaterThan(0);
    }
  });
});
