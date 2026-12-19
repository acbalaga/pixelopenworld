import { describe, expect, it } from 'vitest';
import { nodeSprites } from '../../src/content/sprites/gen/nodes';

/** Feedback after POW-M8-06C2a: plants must stand on their node, not left of it. */
describe('plant node sprites', () => {
  for (const s of nodeSprites()) {
    it(`${s.id} sits within a pixel of the node's center line`, () => {
      const rows = s.frames['base'] as readonly string[];
      let lo = 99;
      let hi = -1;
      rows.forEach((r) =>
        [...r].forEach((c, x) => {
          if (c === '.') return;
          lo = Math.min(lo, x);
          hi = Math.max(hi, x);
        }),
      );
      // A shape of odd width is half a pixel off a 16 px canvas at best.
      expect(Math.abs((lo + hi + 1) / 2 - s.size[0] / 2)).toBeLessThanOrEqual(0.5);
    });
  }
  it('has no origin of its own: the world draw already offsets by width and height', () => {
    // drawSprite subtracts the origin too. A [8, 14] origin drew every plant 8 px left and 14 px
    // high of its node (owner feedback: shrubs and hay stood left of the avatar).
    for (const s of nodeSprites()) expect(s.origin).toEqual([0, 0]);
  });
});
