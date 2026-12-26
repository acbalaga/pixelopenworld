import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { SPRITES } from '../../src/content/sprites';
import { TECHNIQUE_STRINGS } from '../../src/content/strings/techniques';
import { TECHNIQUE_75_STRINGS } from '../../src/content/strings/techniques75';
import { encodePng, fill, hex, newImage, type Rgba } from '../bake-assets/png';
import { renderFrame, text } from '../bake-assets/sheets';
import { film, type Shot } from './draw';

/**
 * One picture of every spell and skill at work (POW-M9-21), for a look at them all together:
 *
 *   npm run skill-sheet -- out.png                       every active technique, at its fullest moment
 *   npm run skill-sheet -- out.png ember_flame_ring,...  only these, each as a strip in time
 *   --still                                              as reduced motion shows them
 */
const [out = 'skill-sheet.png', only] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const still = process.argv.includes('--still');
const NAMES: Readonly<Record<string, string>> = { ...TECHNIQUE_STRINGS, ...TECHNIQUE_75_STRINGS };
const TIMES = [80, 160, 240, 330, 430, 540, 680, 850, 1050, 1300];
const [W, H, S, HEAD] = [150, 120, 2, 34];
const COLS = 4;
const CELL = { w: W * S + 6, h: H * S + HEAD };
const INK = hex('#f1ebdf');
const icons = new Map(SPRITES.map((s) => [s.id, s]));

function paste(dst: Rgba, src: Rgba, x0: number, y0: number, k: number): void {
  for (let y = 0; y < src.height; y++)
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      if (src.data[i + 3])
        fill(dst, x0 + x * k, y0 + y * k, k, k, [
          src.data[i] as number,
          src.data[i + 1] as number,
          src.data[i + 2] as number,
        ]);
    }
}
/** How much the drawings show in a picture: the pixels they change plainly, a faint light not counted. */
const changed = (a: Shot, b: Shot): number => {
  let n = 0;
  for (let i = 0; i < a.image.data.length; i += 4) {
    const d = [0, 1, 2].reduce(
      (sum, c) => sum + Math.abs((a.image.data[i + c] as number) - (b.image.data[i + c] as number)),
      0,
    );
    if (d > 150) n += d;
  }
  return n;
};

const FIRST = 'technique.ember_flame_ring';
const ids = only
  ? only.split(',').map((i) => (i.startsWith('technique.') ? i : `technique.${i}`))
  : [
      FIRST,
      ...Object.values(TECHNIQUES)
        .filter((t) => t.kind === 'active' && t.id !== FIRST)
        .map((t) => t.id),
    ];

interface Cell {
  label: string;
  icon?: string;
  shot: Shot;
}
const cells: Cell[] = [];
for (const id of ids) {
  const shots = film(id, TIMES, { size: [W, H], still });
  const cell = (shot: Shot, label = NAMES[`${id}.name`] ?? id): Cell => ({
    label,
    icon: TECHNIQUES[id]?.icon as string,
    shot,
  });
  if (only || id === FIRST) {
    const strip = [240, 330, 430, 680].map((t) => shots[TIMES.indexOf(t)] as Shot);
    cells.push(...strip.map((s, i) => (i === 0 ? cell(s) : { label: `${s.at} ms`, shot: s })));
    continue;
  }
  const bare = film(id, TIMES, { size: [W, H], bare: true });
  const size = shots.map((s, i) => changed(s, bare[i] as Shot));
  cells.push(cell(shots[size.indexOf(Math.max(...size))] as Shot));
}
const img = newImage(COLS * CELL.w + 6, Math.ceil(cells.length / COLS) * CELL.h + 6);
fill(img, 0, 0, img.width, img.height, hex('#20242e'));
cells.forEach(({ label, icon, shot }, i) => {
  const x = 6 + (i % COLS) * CELL.w;
  const y = Math.floor(i / COLS) * CELL.h;
  const art = icon ? icons.get(icon) : undefined;
  if (art) paste(img, renderFrame(art, 'base'), x, y + 5, 2);
  text(img, label.toUpperCase(), x + (art ? 30 : 0), y + 13, 2, INK);
  paste(img, shot.image, x, y + HEAD, S);
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, encodePng(img));
process.stdout.write(
  `${out}: ${cells.length} pictures, at most ${Math.max(...cells.map((c) => c.shot.drawn))} drawn in one\n`,
);
