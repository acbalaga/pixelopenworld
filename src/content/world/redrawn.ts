/**
 * Ground that a redraw of the land closed (POW-M8-35), as 8 x 8 tile cells: notches in a cliff that
 * are the top of the cliff now, and scraps of shore that nothing leads to. Made once by comparing the
 * bakes before and after, and kept as data, so a save that stands in one can be set back on the
 * land (`sim/world/landRepair`). Ground that became rock or water needs no entry.
 */
export const CLOSED_CELLS: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  dawnmeadow: [
    [2, 3],
    [4, 3],
    [9, 3],
    [30, 3],
    [27, 4],
    [2, 35],
  ],
  whisperwood: [
    [14, 3],
    [5, 4],
    [8, 4],
    [10, 4],
    [12, 4],
    [28, 4],
    [30, 4],
    [40, 5],
    [4, 7],
    [3, 10],
    [3, 12],
    [11, 26],
    [5, 31],
    [22, 42],
  ],
};
