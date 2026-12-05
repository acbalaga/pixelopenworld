/**
 * Claimable gathering sites in Dawnmeadow (POW-M7-04, design/06 "A place"). Each is a rectangle of
 * region tiles (inclusive) around existing nodes. Edda sells each once. A claim has a crate that is
 * its store; the nodes in it still work by hand. The rectangles were picked from the node
 * placements in `regions/dawnmeadow/spec.ts`: each holds at least 3 nodes of its kind and no point
 * of interest (`tests/unit/claims.test.ts` checks both).
 */
export interface ClaimDef {
  /** The id a save keeps, and the place name `claim:<id>`. */
  id: string;
  /** String key of its name. */
  name: string;
  /** The node kind that is gathered here. */
  kind: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const CLAIMS: Readonly<Record<string, ClaimDef>> = Object.fromEntries(
  (
    [
      // The Stonecrop quarry: four copper veins, clear of the altar and the crane top.
      {
        id: 'quarry',
        name: 'claim.quarry.name',
        kind: 'node.copper_vein',
        x0: 160,
        y0: 56,
        x1: 199,
        y1: 90,
      },
      // The oak grove east of the Lark: four oaks.
      {
        id: 'grove',
        name: 'claim.grove.name',
        kind: 'node.oak_tree',
        x0: 246,
        y0: 132,
        x1: 270,
        y1: 174,
      },
      // The herb meadow in the south west: six patches.
      {
        id: 'meadow',
        name: 'claim.meadow.name',
        kind: 'node.herb_patch',
        x0: 85,
        y0: 245,
        x1: 110,
        y1: 265,
      },
      // The Lark bank: three fishing spots in a line down the river. Reedmouth's own water has
      // only one estuary spot and two of marsh, too few for one kind, so the jetty is not claimed.
      {
        id: 'lark',
        name: 'claim.lark.name',
        kind: 'node.fishing_spot',
        x0: 240,
        y0: 110,
        x1: 266,
        y1: 180,
      },
    ] satisfies ClaimDef[]
  ).map((c) => [c.id, c]),
);
