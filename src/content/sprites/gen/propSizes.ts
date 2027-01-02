import type { SpriteDef } from '../types';
import { ball, sculpt } from './creatureKit';
import { Img, type Tones4 } from './img';

/**
 * Things that stand as tall as they are (POW-M12-32). A lamp lights the street from over a head, and a
 * board is read standing up. Each is drawn in a 16 px square, and one row of its post, `row`, is
 * laid `by` times more, so the picture grows upward and its feet stay on their tile.
 */
export const TALLER: Readonly<Record<string, { row: number; by: number }>> = {
  'tile.sign_post': { row: 11, by: 6 },
  'prop.sign': { row: 11, by: 6 },
  'tile.board': { row: 13, by: 8 },
  'prop.board': { row: 13, by: 8 },
  'prop.party_board': { row: 13, by: 8 },
  'prop.pit_board': { row: 13, by: 8 },
  'prop.market_terminal': { row: 14, by: 10 },
  'prop.lamp_post': { row: 9, by: 16 },
  'prop.fair_bunting': { row: 10, by: 16 },
  'prop.scarecrow': { row: 15, by: 9 },
  'prop.target': { row: 13, by: 4 },
  'tile.lantern_post': { row: 11, by: 14 },
  'tile.night_lamp': { row: 10, by: 15 },
  'tile.under_lamp': { row: 11, by: 15 },
  'tile.street_sign': { row: 10, by: 12 },
  'tile.lamp_row': { row: 11, by: 12 },
};

/** The sprite as tall as `TALLER` says, or as it was. */
export function taller(s: SpriteDef): SpriteDef {
  const t = TALLER[s.id];
  if (!t) return s;
  const grow = (rows: readonly string[]): string[] =>
    rows.flatMap((r, y) => (y === t.row ? Array<string>(t.by + 1).fill(r) : [r]));
  return {
    ...s,
    size: [s.size[0], s.size[1] + t.by],
    origin: [s.origin[0], s.origin[1] + t.by],
    frames: Object.fromEntries(Object.entries(s.frames).map(([k, rows]) => [k, grow(rows)])),
  };
}

/** What lies on a stall's table: a color, and how wide and high the heap is. */
export interface Goods {
  c: Tones4;
  w: number;
  h: number;
}

/** A market stall as wide as two people: a striped awning on four posts over a table of goods. */
export function stall(
  stripe: readonly [Tones4, Tones4],
  wood: Tones4,
  dark: number,
  goods: readonly Goods[],
): Img {
  const im = new Img(32, 34);
  for (const x of [2, 28]) {
    im.rect(x, 9, x + 1, 32, wood[1]);
    im.rect(x, 9, x, 32, wood[2]);
  }
  // The shade under the awning, the goods in a row, then the table and its front.
  im.rect(4, 12, 27, 20, dark);
  let x = 4;
  for (const g of goods) {
    sculpt(im, [ball(x + g.w / 2, 21, g.w / 2, g.h)], g.c);
    x += g.w + 1;
  }
  im.rect(1, 21, 30, 22, wood[3]);
  im.rect(2, 23, 29, 32, wood[1]);
  for (let x = 3; x < 29; x += 4) im.rect(x, 24, x + 2, 31, wood[2]);
  im.rect(2, 32, 29, 32, wood[0]);
  // The awning: a slope of stripes with a scalloped edge.
  for (let y = 1; y <= 12; y++) {
    const out = y < 8 ? Math.floor((8 - y) / 3) : 0;
    for (let px = 1 + out; px <= 30 - out; px++) {
      const k = Math.floor((px - 1) / 5);
      if (y === 12 && ((px - 1) % 5) % 4 === 0) continue;
      const t = stripe[k % 2 === 0 ? 0 : 1];
      im.set(px, y, t[y === 1 ? 3 : y < 8 ? 2 : 1]);
    }
  }
  return im;
}
