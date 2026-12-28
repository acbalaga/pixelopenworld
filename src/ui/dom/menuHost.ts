import { MAP_STRINGS } from '../../content/strings/map';
import { UI_STRINGS } from '../../content/strings/ui';
import type { SettingsStore } from '../../platform/settings';
import { iconTabs, put, type detailSheet, type SheetAction, type StripOption } from './parts';
import type { MenuDeps } from './menu';
import type { MapContext } from '../menu/mapModel';
import type { Found, Goal } from '../menu/questMarks';
import { setView, viewOf } from './views';

/** What a detail sheet is about. One sheet at a time, one level below a tab (design/09). */
export type SheetKind =
  | 'skill'
  | 'item'
  | 'request'
  | 'trial'
  | 'gear'
  | 'button'
  | 'ask'
  | 'recipe'
  | 'person'
  | 'writing'
  | 'mark'
  | 'pile'
  | 'tally';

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
  /** Where something is: on this region's map, in another region, or null when it has no place. */
  where: (find: (at: MapContext) => Found | null) => Found | null;
  /** Opens the Map tab on a place. */
  showOnMap: (goal: Goal) => void;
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
  options: readonly { value: T; label: string; count?: number }[];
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
      'pow-chipbtn',
    );
    b.setAttribute('aria-pressed', String(c.value === o.value));
    box.appendChild(b);
  }
  return box;
}

/**
 * The pages of a tab (POW-M8-31): draws their icon tabs into `body` and says which one is open. The
 * choice is remembered by `view`. One page alone needs no tabs. A
 * remembered page that is not there falls back to the first.
 */
export function pageTabs<T extends string>(
  h: { settings: SettingsStore; redraw: (top?: boolean) => void },
  body: HTMLElement,
  view: string,
  label: string,
  pages: readonly StripOption<T>[],
): T {
  const value = viewOf<T>(
    h.settings,
    view,
    pages.map((p) => p.value),
  );
  if (pages.length > 1)
    put(
      body,
      iconTabs<T>({
        label,
        key: 'page',
        value,
        options: pages,
        onPick: (p) => {
          setView(h.settings, view, p);
          h.redraw(true);
        },
      }),
    );
  return value;
}

/** "Show on map" for a thing with a place, or the line that names its region, or neither. */
export function whereParts(
  h: MenuHost,
  found: Found | null,
  key: string,
): { action: SheetAction[]; line: string } {
  if (!found) return { action: [], line: '' };
  if ('anywhere' in found) return { action: [], line: MAP_STRINGS.anywhere[found.anywhere] };
  if ('region' in found)
    return { action: [], line: MAP_STRINGS.inRegion.replace('{region}', found.region) };
  const goal = found.goals[0];
  if (!goal) return { action: [], line: '' };
  return {
    action: [
      { label: UI_STRINGS.journal.showOnMap, key, icon: 'find', onClick: () => h.showOnMap(goal) },
    ],
    line: '',
  };
}
