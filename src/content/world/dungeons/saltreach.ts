/**
 * Saltreach's first two dungeons (POW-M8-06 part B1, regions/03-saltreach section 8), on the M4-08
 * framework and built with `defineDungeon`. Their rooms sit in the rock under the region, in chunk
 * rows 12 to 15, on 32 tile cells, as Whisperwood's do.
 *
 * - The Tidewell: the tide clock. Its rooms flood and drain with the tide (the tide mask below
 *   gives each wet room a band, and the swim rules of POW-M8-05 do the rest). Some ways are shut
 *   while the water is up, one is open only while it is up, and the deepest grotto is open only
 *   while `isLowestTide` holds. The old keeper's sluice holds the water where it stands for one
 *   turn, once a visit. Boss: the Sea Hag's Crab, faster in water.
 * - The Wreck of the Merrow: weight and tilt. Decks are `tilt` fixtures: they tip toward the
 *   heavier side, and loose barrels and creatures slide to the low side. Boss: the Drowned Captain,
 *   who slides and is open at each tip. The captain's sea chest is reached by tilting the flagship
 *   with two barrels brought from Port Brine.
 *
 * Ideas the framework has no rule for yet (a deck drawn at an angle, the avatar sliding with the
 * loose cargo) are built as far as the rules reach. The PR lists them as follow-ups.
 */
import { merrowAt } from './merrow';
import { stacksAt } from './stacks';
import { tidewellAt } from './tidewell';
import { WYRMSTAIR_BUILT } from './wyrmstair';

export { MERROW_ORIGIN } from './merrow';
export { STACKS_ORIGIN } from './stacks';
export { TIDEWELL_BANDS, TIDEWELL_ORIGIN } from './tidewell';

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const SR_DUNGEON_MOUTHS = {
  // Lampwick's hatch (stamps/saltreach `LAMPWICK_HATCH`, lampwick at 200, 232).
  tidewell: { x: 206, y: 249 },
  // The planked hatch on Wreck Isle's flagship (wreck isle at 292, 196).
  merrow: { x: 304, y: 206 },
  // The planked landing on the largest stack (stamps/saltreach `STACKS_HATCH`, stacks at 260, 100).
  stacks: { x: 271, y: 112 },
} as const;

export const TIDEWELL_BUILT = tidewellAt(SR_DUNGEON_MOUTHS.tidewell);
export const MERROW_BUILT = merrowAt(SR_DUNGEON_MOUTHS.merrow);
export const STACKS_BUILT = stacksAt(SR_DUNGEON_MOUTHS.stacks);

/** Saltreach's four dungeons. */
export const SALTREACH_MAIN_DUNGEONS = [
  TIDEWELL_BUILT,
  MERROW_BUILT,
  STACKS_BUILT,
  WYRMSTAIR_BUILT,
] as const;
