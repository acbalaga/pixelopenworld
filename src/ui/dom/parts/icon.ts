import { ICONS, type IconId } from '../../../content/ui/icons';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** A pixel picture from `#` rows as crisp SVG rects in the text color. Decorative. */
export function pixelSvg(rows: readonly string[], cls: string): HTMLElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0]?.length ?? 16} ${rows.length || 16}`);
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  rows.forEach((row, y) => {
    // One rect per run of lit pixels, so a page full of icons stays light.
    for (const run of row.matchAll(/#+/g)) {
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(run.index));
      r.setAttribute('y', String(y));
      r.setAttribute('width', String(run[0].length));
      r.setAttribute('height', '1');
      svg.appendChild(r);
    }
  });
  return svg as unknown as HTMLElement;
}

/** One of the Menu's icons, 12 x 12, in the text color. Decorative: what it sits in has the name. */
export const uiIcon = (id: IconId): HTMLElement => pixelSvg(ICONS[id], 'pow-ui-icon');

/** Puts an icon before a button's words. */
export function withIcon<T extends HTMLElement>(b: T, id: IconId): T {
  b.classList.add('pow-has-icon');
  b.insertBefore(uiIcon(id), b.firstChild);
  return b;
}

/**
 * A button that is an icon alone, for the few things a picture says by itself (zoom, close, order
 * up and down). The name is there for readers and as a tooltip.
 */
export function iconButton(o: {
  icon: IconId;
  label: string;
  key: string;
  onClick: () => void;
  cls?: string;
}): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `pow-button pow-icon-button ${o.cls ?? ''}`.trim();
  b.dataset.key = o.key;
  b.title = o.label;
  b.setAttribute('aria-label', o.label);
  b.appendChild(uiIcon(o.icon));
  b.addEventListener('click', o.onClick);
  return b;
}
