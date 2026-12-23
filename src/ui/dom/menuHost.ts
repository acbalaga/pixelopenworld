import type { detailSheet } from './parts';
import type { MenuDeps } from './menu';

/** What a detail sheet is about. One sheet at a time, one level below a tab (design/09). */
export type SheetKind =
  'skill' | 'item' | 'request' | 'trial' | 'gear' | 'button' | 'ask' | 'recipe';

/** A sheet as a tab builds it: what it shows, and a string that changes when that does. */
export interface SheetSpec {
  sig: string;
  parts: Omit<Parameters<typeof detailSheet>[0], 'onClose'>;
}

/** What a tab's own module may ask of the Menu it is drawn in (POW-M8-29). */
export interface MenuHost {
  readonly deps: MenuDeps;
  /** A 12 px icon from the atlas. */
  icon: (id: string | null, cls?: string) => HTMLElement;
  /** A collapsible section, open at first, whose state is remembered. */
  sec: (
    id: string,
    title: string,
    count: number | undefined,
    ...kids: (HTMLElement | null)[]
  ) => HTMLElement;
  /** Draws the tab again now, where it was scrolled to, or from the top. */
  redraw: (top?: boolean) => void;
  /** `opener` is the `data-key` of what was tapped: focus goes back there. */
  openSheet: (kind: SheetKind, id: string, opener: string) => void;
  closeSheet: () => void;
  /** The open sheet's kind and id, or null. */
  sheet: () => { kind: SheetKind; id: string } | null;
  /** The marked place a request under way names, by the request's title, or null. */
  placeOf: (title: string) => string | null;
  /** Opens the Map tab on a named place. */
  showOnMap: (place: string) => void;
}

/** A plain button with a key, for tests and for keeping focus over a redraw. */
export function button(
  label: string,
  key: string,
  on: () => void,
  cls = 'pow-button',
): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = cls;
  b.type = 'button';
  b.textContent = label;
  b.dataset.key = key;
  b.addEventListener('click', on);
  return b;
}

/** A choice of a few, all in sight: one is pressed. Each may carry a count. */
export function chips<T extends string>(o: {
  label: string;
  key: string;
  value: T;
  options: readonly { value: T; label: string; count?: number; hot?: boolean }[];
  onPick: (value: T) => void;
}): HTMLElement {
  const box = document.createElement('div');
  box.className = 'pow-chipbar';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', o.label);
  for (const c of o.options) {
    const b = button(
      c.count === undefined ? c.label : `${c.label} ${c.count}`,
      `${o.key}-${c.value}`,
      () => o.onPick(c.value),
      c.hot ? 'pow-chipbtn is-hot' : 'pow-chipbtn',
    );
    b.setAttribute('aria-pressed', String(c.value === o.value));
    box.appendChild(b);
  }
  return box;
}
