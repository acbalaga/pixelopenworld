import type { IconId } from '../../../content/ui/icons';
import { el, put } from './dom';
import { uiIcon } from './icon';

export interface StripOption<T extends string> {
  value: T;
  label: string;
  icon: IconId;
  /** A number by the icon: how many are there. */
  count?: number;
  /** Something on that page waits for the player. Said in words for readers. */
  dot?: string;
}

function cell<T extends string>(key: string, o: StripOption<T>, cls: string): HTMLButtonElement {
  const b = el('button', cls);
  b.type = 'button';
  b.dataset.key = `${key}-${o.value}`;
  const say = [o.label, o.count === undefined ? '' : String(o.count), o.dot ?? ''];
  b.setAttribute('aria-label', say.filter((x) => x !== '').join(', '));
  const pic = put(el('span', 'pow-strip-pic'), uiIcon(o.icon));
  if (o.count !== undefined) put(pic, el('span', 'pow-strip-n', String(o.count)));
  put(b, pic, el('span', 'pow-strip-label', o.label));
  if (o.dot) {
    const dot = el('span', 'pow-part-dot pow-strip-dot');
    dot.setAttribute('aria-hidden', 'true');
    b.appendChild(dot);
  }
  return b;
}

/**
 * The tabs inside a tab (POW-M8-31): an icon over a small word, so nobody has to guess the picture,
 * and the open one is filled in. Arrow keys move along it. On a narrow screen it takes a second row
 * and never scrolls out of sight.
 */
export function iconTabs<T extends string>(o: {
  label: string;
  key: string;
  value: T;
  options: readonly StripOption<T>[];
  onPick: (value: T) => void;
}): HTMLElement {
  const box = el('div', 'pow-strip');
  box.setAttribute('role', 'tablist');
  box.setAttribute('aria-label', o.label);
  const cells = o.options.map((x) => cell(o.key, x, 'pow-strip-btn'));
  cells.forEach((b, i) => {
    const mine = o.options[i]!;
    const on = mine.value === o.value;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    b.addEventListener('click', () => o.onPick(mine.value));
    b.addEventListener('keydown', (e) => {
      const n = cells.length;
      const to =
        e.key === 'ArrowRight'
          ? (i + 1) % n
          : e.key === 'ArrowLeft'
            ? (i - 1 + n) % n
            : e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? n - 1
                : -1;
      if (to < 0) return;
      e.preventDefault();
      // Focus first: the redraw that follows puts it back on the same key.
      cells[to]!.focus();
      o.onPick(o.options[to]!.value);
    });
    box.appendChild(b);
  });
  return box;
}

/** The same look for switches that each stand alone: any number of them may be on. */
export function iconToggles<T extends string>(o: {
  label: string;
  key: string;
  on: (value: T) => boolean;
  options: readonly StripOption<T>[];
  onFlip: (value: T) => void;
}): HTMLElement {
  const box = el('div', 'pow-strip pow-strip-toggles');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', o.label);
  for (const x of o.options) {
    const b = cell(o.key, x, 'pow-strip-btn');
    b.setAttribute('aria-pressed', String(o.on(x.value)));
    b.addEventListener('click', () => o.onFlip(x.value));
    box.appendChild(b);
  }
  return box;
}
