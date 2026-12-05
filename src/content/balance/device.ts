/**
 * Device class and layout tunables (design/09, D35). Kept apart from `ui.ts` because the shell
 * reads them before the game code arrives, and the shell has a 20 KB budget.
 */
export const DEVICE_BALANCE = {
  /** A touch-first device whose screen's short side is under this many CSS px is a phone. */
  phoneMaxShortPx: 600,
  /**
   * The UI unit for DOM chrome (Menu, sheets, title, setup): the canvas unit held between these,
   * in CSS px. A phone's canvas unit is about 2, a desktop's 4 to 5.
   */
  uiPx: { min: 2, max: 3 },
} as const;
