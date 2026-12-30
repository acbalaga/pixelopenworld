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
  far: ((h: MenuHost, body: HTMLElement) => void) | null;
} = { tally: null, far: null };
