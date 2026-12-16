/**
 * The Whisperwood homestead site (POW-M8-03C3). Land marked out for a second homestead, the twin of
 * `HOMESTEAD` in `balance/housing.ts`. Nothing builds here yet: the save holds one homestead with no
 * region, so a second one waits on a design decision (see the POW-M8-03C3B PR). A test keeps the
 * land clear so the site is still free when that lands.
 */
export const WHISPERWOOD_HOMESTEAD_SITE = {
  region: 'whisperwood',
  /** 2 x 2 chunks in the north-east, past the fog ring, clear of every place of interest and node. */
  site: { x: 320, y: 0, w: 64, h: 64 },
  /** The Veiled Stag settled, by any route, the way the Hedge Warden opens the Dawnmeadow land. */
  bossFlag: 'cleared:boss.veiled_stag',
  /** Where its Waystone would stand: two tiles in from the corner, as in Dawnmeadow. */
  waystoneAt: { x: 322, y: 2 },
} as const;
