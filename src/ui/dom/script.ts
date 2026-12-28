import { inScript, type FragmentDef } from '../../content/lore/fragments';
import { strokesOf } from '../../content/lore/glyphs';
import { LORE_S } from '../../content/strings/lorePage';
import { readScript, type MarkRow } from '../menu/loreModel';
import { el, put } from './parts';

const SVG = 'http://www.w3.org/2000/svg';

/** One mark of the old script. It says nothing of what it stands for, in the page or to a screen reader. */
export function markEl(char: string): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '-1 -1 6 8');
  svg.setAttribute('class', 'pow-mark');
  svg.setAttribute('aria-hidden', 'true');
  for (const run of strokesOf(char) ?? []) {
    const line = document.createElementNS(SVG, 'polyline');
    line.setAttribute('points', run.map(([x, y]) => `${x},${y}`).join(' '));
    svg.appendChild(line);
  }
  return svg;
}

/** The same text for a screen reader: its known letters, with the unread marks named by number. */
export const scriptSay = (text: string, marks: readonly MarkRow[]): string =>
  readScript(text, marks)
    .map((w) =>
      w
        .map((s) =>
          s.is === 'mark' ? ` ${LORE_S.unread.replace('{n}', String(s.n || '?'))} ` : s.c,
        )
        .join(''),
    )
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

/** A text in the old script, as far as this reader can read it. For the eye alone. */
export function scriptEl(text: string, marks: readonly MarkRow[]): HTMLElement {
  const p = el('span', 'pow-script');
  p.setAttribute('aria-hidden', 'true');
  for (const w of readScript(text, marks)) {
    if (w[0]?.is === 'text' && w[0].c === '\n') {
      put(p, el('span', 'pow-script-break'));
      continue;
    }
    const word = el('span', 'pow-script-word');
    let run = '';
    const flush = (): void => {
      if (run) word.appendChild(document.createTextNode(run));
      run = '';
    };
    for (const s of w) {
      if (s.is === 'text') {
        run += s.c;
        continue;
      }
      flush();
      word.appendChild(s.is === 'note' ? el('span', 'pow-script-note', s.c) : markEl(s.char));
    }
    flush();
    put(p, word);
  }
  return p;
}

/** A found piece's own words: in the script where it was carved, plain where it was written. */
export function pieceText(def: FragmentDef, text: string, marks: readonly MarkRow[]): HTMLElement {
  if (!inScript(def)) return el('p', `pow-lore-text pow-lore-${def.on}`, text);
  const p = el('p', `pow-lore-text pow-lore-${def.on}`);
  put(p, el('span', 'pow-sr', scriptSay(text, marks)), scriptEl(text, marks));
  return p;
}
