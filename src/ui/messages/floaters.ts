import { UI_BALANCE } from '../../content/balance/ui';
import { PALETTE } from '../../content/sprites/palette';
import type { Renderer } from '../../render/renderer';
import type { PixelFont } from '../text/pixelFont';
import type { MessageRouter } from './router';

const INK = PALETTE[3] as string;
const DARK = PALETTE[0] as string;

/** Breaks text between words into lines no wider than `w`. A word wider than that has its own line. */
export function wrapText(text: string, w: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && measure(`${last} ${word}`) <= w)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/**
 * Draws the floaters in their column (logical px): pixel text, newest at the bottom, one row
 * every `rowH`. The column is `LaneRects.floaters` divided by the CSS-per-logical scale. Text wider
 * than the column goes on in the next row, and a word that is wider still starts further left, so
 * nothing runs off the screen beside it (POW-M8-38). Older floaters give way once `floaterRows` are full.
 */
export function drawFloaters(
  r: Renderer,
  font: PixelFont,
  router: MessageRouter,
  col: { x: number; y: number; w: number; h: number },
  rowH = 10,
): void {
  const right = col.x + col.w;
  let row = 0;
  for (const f of [...router.floaters()].reverse()) {
    const lines = wrapText(f.text, col.w, (s) => font.measure(s));
    if (row > 0 && row + lines.length > UI_BALANCE.messages.floaterRows) break;
    lines.forEach((line, i) => {
      const x = Math.min(col.x, right - font.measure(line));
      const y = col.y + col.h - rowH * (row + lines.length - i);
      font.draw(r, line, Math.round(x), Math.round(y), INK, { outline: DARK });
    });
    row += lines.length;
  }
}
