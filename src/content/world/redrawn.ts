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

/**
 * Pieces a redraw took off the open land, by kind and tile. A save made beside one still holds it, and
 * its kind stands elsewhere, so it can't be told by its kind alone.
 */
export const RETIRED_PIECES: Readonly<
  Record<string, readonly (readonly [string, number, number])[]>
> = {
  // The Fernside climb's two bedrolls (POW-M8-38).
  dawnmeadow: [
    ['fixture.rest_point', 50, 109],
    ['fixture.rest_point', 50, 117],
    // Hearthford's fountain, before it was the size of one (POW-M12-32).
    ['fixture.fountain', 189, 196],
    // Trees and patches from before the town's houses were built, left standing in their walls: both
    // houses for sale, the inn and home 8 (POW-M9-23).
    ['node.herb_patch', 206, 187],
    ['node.oak_tree', 208, 188],
    ['node.berry_bush', 205, 189],
    ['node.berry_bush', 214, 203],
    ['node.herb_patch', 216, 204],
    ['node.oak_tree', 213, 205],
    ['node.oak_tree', 170, 205],
    ['node.oak_tree', 215, 215],
  ],
};

/**
 * Tiles that something bigger stands on now, in lands that were not drawn again: the basin of a fountain
 * and the table of a stall (POW-M12-32). Whoever stood there is set beside it.
 */
export const FILLED_TILES: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  saltreach: [
    [193, 148],
    [194, 148],
    [195, 148],
    [193, 149],
    [195, 149],
  ],
  ironvale: [
    [183, 182],
    [184, 182],
    [185, 182],
    [183, 183],
    [185, 183],
    [196, 191],
    [198, 191],
    [201, 191],
    [203, 191],
  ],
  // The quiet town, where the well moved a tile.
  undercroft: [
    [120, 324],
    [120, 325],
  ],
  glass_desert: [
    [17, 447],
    [19, 447],
    [21, 447],
    [23, 447],
    [25, 447],
    [27, 447],
  ],
};
