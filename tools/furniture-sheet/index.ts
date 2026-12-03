// CLI: `tsx tools/furniture-sheet/index.ts [outDir]`. Every furniture piece as it stands in a room
// (the world sprite, at 2x) with its name under it: the evidence sheet for POW-M6-13.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PIECES } from '../../src/content/furniture/pieces';
import { SPRITES } from '../../src/content/sprites';
import { PALETTE } from '../../src/content/sprites/palette';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { encodePng, fill, hex, newImage } from '../bake-assets/png';
import { renderFrame, text } from '../bake-assets/sheets';

const out = process.argv[2] ?? 'docs/ops/evidence/pow-m6-13';
mkdirSync(out, { recursive: true });
const byId = new Map(SPRITES.map((s) => [s.id, s]));
const SCALE = 2;
const CELL_W = 112;
const CELL_H = 80;
const COLS = 8;
const BG = hex('#2c3a47');
const rows = Math.ceil(PIECES.length / COLS);
const img = newImage(COLS * CELL_W, rows * CELL_H);
fill(img, 0, 0, img.width, img.height, BG);
PIECES.forEach((p, n) => {
  const x0 = (n % COLS) * CELL_W;
  const y0 = Math.floor(n / COLS) * CELL_H;
  const s = byId.get(`furn.${p.id}`);
  if (s) {
    const f = renderFrame(s, 'base');
    const ox = x0 + Math.floor((CELL_W - f.width * SCALE) / 2);
    const oy = y0 + 66 - f.height * SCALE;
    for (let j = 0; j < f.height; j++)
      for (let i = 0; i < f.width; i++) {
        const k = (j * f.width + i) * 4;
        if (f.data[k + 3] === 0) continue;
        fill(img, ox + i * SCALE, oy + j * SCALE, SCALE, SCALE, [
          f.data[k] as number,
          f.data[k + 1] as number,
          f.data[k + 2] as number,
        ]);
      }
  }
  const name = (ITEM_STRINGS[`item.furn_${p.id}.name`] ?? p.id).slice(0, 24);
  text(img, name, x0 + 2, y0 + CELL_H - 12, 1, hex(PALETTE[3] as string));
});
writeFileSync(join(out, 'furniture.png'), encodePng(img));
console.log('furniture-sheet: wrote', PIECES.length, 'pieces to', out);
