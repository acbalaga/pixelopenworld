// CLI: `tsx tools/animal-sheet/index.ts [out.png]`. Every animal in its four frames on grass, the
// troughs empty and full, and the new item icons, at 4x. The evidence sheet for POW-M6-03.
import { writeFileSync } from 'node:fs';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { HUSBANDRY_ITEMS } from '../../src/content/items/husbandry';
import { SPRITES } from '../../src/content/sprites';
import { PALETTE } from '../../src/content/sprites/palette';
import type { SpriteDef } from '../../src/content/sprites/types';
import { encodePng, fill, hex, newImage } from '../bake-assets/png';
import { text } from '../bake-assets/sheets';
import { blit } from '../sheet';

const SCALE = 4;
const byId = new Map(SPRITES.map((s) => [s.id, s]));

const LABEL = 110;
const CELL = 20 * SCALE;
const ROW = 20 * SCALE;
const FRAMES = ['r_a', 'r_b', 'l_a', 'l_b'];
const icons = HUSBANDRY_ITEMS.map((i) => byId.get(i.icon)).filter((s): s is SpriteDef => !!s);
const W = Math.max(LABEL + FRAMES.length * CELL + 16, 16 + icons.length * 14 * SCALE);
const H = ANIMALS.length * ROW + 14 * SCALE + 16 * SCALE + 40;
const img = newImage(W, H);
fill(img, 0, 0, W, H, hex('#3f5a2c'));
const white = hex(PALETTE[3] as string);

ANIMALS.forEach((a, n) => {
  const y0 = n * ROW + 8;
  text(img, a.id.replace('animal.', ''), 4, y0 + 28, 2, white);
  const s = byId.get(a.id);
  if (!s) return;
  FRAMES.forEach((f, k) => blit(img, s, f, LABEL + k * CELL, y0, SCALE));
});
let y = ANIMALS.length * ROW + 16;
const trough = byId.get('pen.trough');
if (trough)
  ['feed_empty', 'feed_full', 'water_empty', 'water_full'].forEach((f, k) =>
    blit(img, trough, f, 8 + k * 18 * SCALE, y, SCALE),
  );
y += 12 * SCALE;
icons.forEach((s, i) => blit(img, s, 'base', 8 + i * 14 * SCALE, y, SCALE));
writeFileSync(process.argv[2] ?? 'docs/ops/evidence/pow-m6-03/animals.png', encodePng(img));
console.log('animal-sheet: wrote', ANIMALS.length, 'animals and', icons.length, 'icons');
