import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PALETTE } from '../../src/content/sprites/palette';

/** The colors of the interface (D38): text reads on parchment, and on what floats over the world. */
const css = readFileSync('src/style.css', 'utf8');

/** The `--ui-*` roles a rule sets, as palette hex values. */
function roles(selector: string): Record<string, string> {
  const at = css.indexOf(selector);
  if (at < 0) throw new Error(`no rule ${selector}`);
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  return Object.fromEntries(
    [...body.matchAll(/--ui-([\w-]+): var\(--pal-(\d+)\)/g)].map((m) => [
      m[1] as string,
      PALETTE[Number(m[2])] as string,
    ]),
  );
}
const lum = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

describe('interface colors', () => {
  const sheet = roles(':root {\n  --ui-text');
  const over = { ...sheet, ...roles('.pow-notices,\n.pow-banner,\n.pow-chat-lane,') };

  it('keeps every text color at 4.5:1 or better on parchment, shaded parchment and a held row', () => {
    for (const text of ['text', 'accent', 'name', 'bad'])
      for (const paper of ['paper', 'well', 'held'])
        expect(
          contrast(sheet[text] as string, sheet[paper] as string),
          `${text} on ${paper}`,
        ).toBeGreaterThanOrEqual(4.5);
    for (const paper of ['paper', 'well'])
      expect(contrast(sheet.muted as string, sheet[paper] as string)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps text on the wood of a chosen tab, and light text over the world, at 4.5:1', () => {
    expect(contrast(sheet['sel-text'] as string, sheet.sel as string)).toBeGreaterThanOrEqual(4.5);
    for (const text of ['text', 'accent', 'name', 'muted'])
      expect(contrast(over[text] as string, over.paper as string), text).toBeGreaterThanOrEqual(
        4.5,
      );
  });

  it('leaves no dark navy behind: every sheet takes its colors from the roles', () => {
    expect(css).not.toMatch(/background(-color)?: var\(--pal-1[678]\)/);
  });

  it('gives a detail sheet its own ink and touch wherever it opens', () => {
    const at = css.indexOf('\n.pow-part-sheet {');
    const body = css.slice(at, css.indexOf('}', at));
    expect(body).toContain('color: var(--ui-text);');
    expect(body).toContain('pointer-events: auto;');
  });
});
