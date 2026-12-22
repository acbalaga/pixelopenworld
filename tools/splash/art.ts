/**
 * The loading splash's picture (POW-M12-07C): the title's stone gate, still, as SVG that lives in
 * `index.html` so it paints before any file arrives. Runs of one color become one path step, which
 * keeps the whole picture a few KB once compressed.
 */
import { LIT } from '../../src/content/sprites/storybook';
import { GATE_H, GATE_W, gatePicture } from '../../src/content/sprites/ui/gate';

/** The two moments the shimmer steps between, in the title's own seconds. */
const FRAMES = [0, 5] as const;

/** One path per color over the pixels `keep` lets through. */
function paths(
  px: readonly (readonly number[])[],
  keep: (x: number, y: number) => boolean,
): string {
  const by = new Map<number, string>();
  px.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x] as number;
      let n = 1;
      while (x + n < row.length && row[x + n] === c && keep(x + n, y) === keep(x, y)) n++;
      if (c >= 0 && keep(x, y)) by.set(c, `${by.get(c) ?? ''}M${x} ${y}h${n}`);
      x += n;
    }
  });
  return [...by].map(([c, d]) => `<path stroke="${LIT[c]}" d="${d}"/>`).join('');
}

/** The `<svg>` that goes in the page. */
export function splashSvg(): string {
  const [a, b] = FRAMES.map((t) => gatePicture(t)) as [number[][], number[][]];
  const moved = (x: number, y: number): boolean => a[y]?.[x] !== b[y]?.[x];
  return (
    `<svg class="boot-mark" viewBox="0 -.5 ${GATE_W} ${GATE_H}" shape-rendering="crispEdges" aria-hidden="true">` +
    paths(a, () => true) +
    `<g class="boot-glint">${paths(b, moved)}</g></svg>`
  );
}

const MARK = /<svg class="boot-mark"[\s\S]*?<\/svg>/;

/** The page with the picture put in place of the one it has. */
export function withSplash(html: string): string {
  if (!MARK.test(html)) throw new Error('index.html has no boot-mark');
  return html.replace(MARK, splashSvg());
}
