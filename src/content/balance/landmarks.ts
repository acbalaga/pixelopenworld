/**
 * Landmark edge markers (POW-M8-02 part B, Fred's pick on Dec 13, 2026). Under Whisperwood's canopy
 * a landmark is rarely in view, so when one is off screen but within range, a small silhouette of
 * it sits at the edge of the screen on its side. The bake checks that every land chunk has a
 * landmark within range.
 */
export const LANDMARK_BALANCE = {
  /** How far a landmark's marker shows, in chunks (32 tiles), from the avatar. */
  markerRangeChunks: 6,
  /** Most markers on screen at once: the nearest ones. */
  markersShown: 2,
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
