import type { SimState } from '../../sim/state';
import type { CaravanPageDeps } from './caravanPage';
import type { MenuHost, SheetSpec } from './menuHost';

/**
 * Pages of the Menu that come in just after the game has started, with the late text (POW-M10-10):
 * `platform/lateText.ts` fetches them. Until then the Menu does not offer them.
 */
export const LATE_PAGES: {
  tally: {
    page: (h: MenuHost, body: HTMLElement) => void;
    sheet: (h: MenuHost, id: string) => SheetSpec | null;
  } | null;
  /** The page of the Unwritten (POW-M11-04). */
  far: {
    page: (h: MenuHost, body: HTMLElement) => void;
    /** What its outposts show, for the Menu's redraw check (POW-M11-06B). */
    signature: (state: SimState, who: number) => unknown;
  } | null;
  /** The Caravans page of the Routines tab (POW-M11-09). */
  caravans: {
    page: (d: CaravanPageDeps, body: HTMLElement) => void;
    signature: (state: SimState, who: number) => unknown;
    shown: (state: SimState) => boolean;
    reset: () => void;
  } | null;
} = { tally: null, far: null, caravans: null };
