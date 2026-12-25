/**
 * Landmarks above a canopy (POW-M8-02 part B), and the one marker at the screen's edge: the smoke of
 * the Glass Desert's moving camp (POW-M9-06). Whisperwood's landmarks had markers too; Fred turned
 * them off on Dec 25, 2026 (POW-M8-37).
 */
export const LANDMARK_BALANCE = {
  /** The bake checks that every land chunk has a landmark this near, in chunks (32 tiles). */
  nearChunks: 6,
  /** Gap between a marker and the screen edge, in px. */
  markerInsetPx: 6,
  /** Markers keep clear of the bottom buttons, in px. At the top they start below the HUD's bars. */
  markerBottomPx: 56,
  /** The Glimmerpool shine is light, not a thing: drawn see-through. */
  shineAlpha: 0.7,
  /** A landmark the avatar stands under fades to this, as crowns do. */
  underAlpha: 0.35,
} as const;

/**
 * The journal flag set when the Veiled Stag is resolved, by fight or by the Warden's Lanterns: the
 * boss's own `cleared:` flag (POW-M8-03B), which the dungeon system sets either way. Until then the
 * Causeway beacon stands unlit.
 */
export const BEACON_LIT_FLAG = 'cleared:boss.veiled_stag';
