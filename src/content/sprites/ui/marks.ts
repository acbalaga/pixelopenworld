import type { SpriteDef } from '../types';
import { Img, outlined, toSprite } from '../gen/img';

/**
 * Giver marks (POW-M4-22D): a 9 x 11 speech bubble over a person who has work for you. `offer` is
 * a light bubble with a "?", `ready` a gold one with a tick, `rest` a light one with a "z" over a rest point. Drawn with the darkest neutral
 * outline so both read at 1x on a phone. The origin is the bottom middle, where the tail ends.
 */
const OUTLINE = 0;
const GLYPH = 16;
const GLYPH_READY = 8;
const LIGHT = 3;
const GOLD = 23;

function bubble(fill: number, glyph: number, rows: readonly string[]): Img {
  const im = new Img(9, 11);
  // The body: a 9 x 9 rounded box.
  im.rect(1, 0, 7, 8, OUTLINE);
  im.rect(0, 1, 8, 7, OUTLINE);
  im.rect(1, 1, 7, 7, fill);
  // The tail.
  im.rect(3, 8, 5, 9, OUTLINE);
  im.rect(4, 8, 4, 9, fill);
  im.set(4, 10, OUTLINE);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '#') im.set(x + 2, y + 1, glyph);
    }),
  );
  return im;
}

const QUESTION = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'] as const;
const TICK = ['.....', '....#', '...##', '#.##.', '###..', '.#...', '.....'] as const;
/** A "z": a rest point, a place to bed down (POW-M5-25). */
const ZZZ = ['.....', '#####', '...#.', '..#..', '.#...', '#####', '.....'] as const;

/** A small floating "z" over a Traveler who is asleep (POW-M5-31): 3 x 5 ink, outlined. */
const SNORE_Z = [
  [1, 1],
  [2, 1],
  [3, 1],
  [3, 2],
  [2, 3],
  [1, 4],
  [1, 5],
  [2, 5],
  [3, 5],
] as const;
function snore(): Img {
  const im = new Img(5, 7);
  for (const [x, y] of SNORE_Z) im.set(x, y, LIGHT);
  return outlined(im);
}

export const MARK_SPRITES: readonly SpriteDef[] = [
  toSprite('ui.mark_snore', 'ui', [2, 7], { base: snore() }),
  toSprite('ui.mark_offer', 'ui', [4, 11], { base: bubble(LIGHT, GLYPH, QUESTION) }),
  toSprite('ui.mark_rest', 'ui', [4, 11], { base: bubble(LIGHT, GLYPH, ZZZ) }),
  toSprite('ui.mark_ready', 'ui', [4, 11], { base: bubble(GOLD, GLYPH_READY, TICK) }),
];
