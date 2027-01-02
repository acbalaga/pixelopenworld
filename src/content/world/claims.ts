import { AUTOMATION as A } from '../balance/automation';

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
  /**
   * Generalized by region and seller (POW-M8-08 part C1). Absent: Dawnmeadow, sold by Edda at the
   * price and Renown of `AUTOMATION.claim`. A shaft names its region, its seller, its own price and
   * Renown, and every ore its levels hold (`kinds`), so a Routine there can mine any of them.
   */
  region?: string;
  seller?: string;
  /**
   * Where the map marks it (POW-M12-35). In Dawnmeadow it is the open tile its crate stands on, and until
   * it is bought a sign. A shaft has a sign of its own at its mouth, and this is that.
   */
  at: readonly [number, number];
  price?: number;
  renown?: number;
  kinds?: readonly string[];
}

/** The node kinds a claim holds: its own, and a shaft's other ores. */
export const claimKinds = (c: ClaimDef): readonly string[] => c.kinds ?? [c.kind];

/** What stands at a claim: its crate, or the sign of one nobody has bought. */
export const claimCrate = (id: string): string => `fixture.home_claim_${id}`;
export const claimOffer = (id: string): string => `fixture.home_offer_${id}`;

/** The claim a crate or a sign belongs to, or null. */
export const claimOfFixture = (kind: string): string | null =>
  /^fixture\.home_(?:claim|offer)_(.+)$/.exec(kind)?.[1] ?? null;

/** The region a claim is in. */
export const claimRegion = (c: ClaimDef): string => c.region ?? 'dawnmeadow';

const VEIN = {
  iron: 'node.iron_vein',
  cobalt: 'node.cobalt_vein',
  deepiron: 'node.deepiron_vein',
  ember: 'node.ember_vent',
} as const;

/**
 * Ironvale's six shafts (POW-M8-08 part C1, regions/04 section 3): each a column of the rock rows
 * under the region (`world/mines/ironvale.ts`: 4 cells of 16 tiles across, from chunk row 12, a
 * level a cell tall), sold once by Greta for Ironvale Renown and a one-time price, by its
 * position in the rock. A test holds the rects and the ores to the mines module.
 */
const shaft = (
  id: string,
  n: number,
  levels: number,
  ores: readonly (keyof typeof VEIN)[],
  /** Its sign at the mouth, in `world/mines/ironvale`. */
  at: readonly [number, number],
): ClaimDef => ({
  id,
  name: `claim.${id}.name`,
  kind: VEIN[ores[0]!],
  kinds: ores.map((o) => VEIN[o]),
  x0: n * 64,
  y0: 12 * 32,
  x1: n * 64 + 63,
  y1: 12 * 32 + levels * 16 - 1,
  at,
  region: 'ironvale',
  seller: 'npc.greta',
  price: A.shaftClaim.priceByLevels[levels]!,
  renown: A.shaftClaim.renown,
});

const IRONVALE_SHAFTS: readonly ClaimDef[] = [
  shaft('copperbottom_1', 0, 2, ['iron', 'cobalt', 'deepiron'], [94, 210]),
  shaft('copperbottom_2', 1, 3, ['iron', 'cobalt', 'deepiron', 'ember'], [109, 209]),
  shaft('mine_head_1', 2, 3, ['iron', 'cobalt', 'deepiron', 'ember'], [56, 206]),
  shaft('mine_head_2', 3, 2, ['iron', 'cobalt', 'deepiron'], [78, 140]),
  shaft('quarry_cut', 4, 2, ['iron', 'cobalt', 'deepiron'], [105, 113]),
  shaft('old_works', 5, 3, ['iron', 'cobalt', 'deepiron', 'ember'], [64, 59]),
];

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
        at: [179, 73],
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
        at: [257, 157],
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
        at: [97, 253],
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
        at: [244, 147],
      },
      ...IRONVALE_SHAFTS,
    ] satisfies ClaimDef[]
  ).map((c) => [c.id, c]),
);
