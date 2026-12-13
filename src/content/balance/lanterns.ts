/**
 * Hung lanterns (POW-M8-02 part B). A lantern made at the tinker bench hangs on a tree trunk, lights
 * its spot at night, and is gone when the next in-game week begins.
 */
export const LANTERN_BALANCE = {
  /** Most lanterns hung at once, over every region. */
  maxHung: 12,
  /** In-game days in a week: a hung lantern lasts until the week it was hung in is over. */
  weekDays: 7,
  /**
   * Lantern Moths (POW-M8-03). At night each hung lantern in these regions draws up to `mothCap`
   * moths, within `mothRadius` px of its trunk, one every `mothRespawn` ticks while below the cap.
   */
  mothRegions: ['whisperwood'],
  mothCap: 2,
  mothRadius: 32,
  mothRespawn: 600,
} as const;
