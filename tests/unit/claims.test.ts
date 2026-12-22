import { describe, expect, it } from 'vitest';
import { CLAIMS, claimRegion } from '../../src/content/world/claims';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';

const inside = (c: (typeof CLAIMS)[string], p: { x: number; y: number }): boolean =>
  p.x >= c.x0 && p.x <= c.x1 && p.y >= c.y0 && p.y <= c.y1;

describe('gathering claims', () => {
  // Dawnmeadow's claims. Ironvale's shafts have their own test (`tests/sim/ironvaleClaims.test.ts`).
  for (const c of Object.values(CLAIMS).filter((x) => claimRegion(x) === 'dawnmeadow')) {
    it(`${c.id} holds at least 3 nodes of its kind, no point of interest, and has a name`, () => {
      const nodes = DAWNMEADOW.placements.filter((p) => p.kind === c.kind && inside(c, p));
      expect(nodes.length).toBeGreaterThanOrEqual(3);
      expect((DAWNMEADOW.pois ?? []).filter((p) => inside(c, p))).toEqual([]);
      expect(DIALOGUE_STRINGS[c.name]).toBeTruthy();
      expect(DIALOGUE_STRINGS[c.name]).not.toContain('—');
    });
  }
});
