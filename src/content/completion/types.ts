/**
 * What the Chronicle's tally counts in each land (POW-M10-10, design/10 "What 100% means"). The lists are
 * written by `tools/audit-100 --write` into `content/late/lands.ts` from the region packs and the baked
 * maps, so the page can count every land whichever packs are loaded, and a test holds them to both.
 */
export interface LandTally {
  region: string;
  /** The chunks with ground a player can stand on, a row of hex to each row of chunks, west first. */
  chunks: readonly string[];
  /** Requests that belong to no Thread, without `request.`. */
  requests: readonly string[];
  /** Threads, each as its stages, without `request.`. */
  threads: readonly (readonly string[])[];
  /** Dungeons of every size: who has to be brought down, and where the chests stand ({@link spotOf}). */
  dungeons: readonly { boss?: string; chests: readonly number[] }[];
  /** Named people who can be befriended, without `npc.`. */
  people: readonly string[];
  /** Guild halls, as the map block their door stands in. */
  halls: readonly (readonly [bx: number, by: number])[];
  /** Pieces of old writing. */
  lore: readonly string[];
}

export interface Tallies {
  lands: readonly LandTally[];
  /** Items the tally leaves out, without `item.`: they come once, from a choice, or from beyond it. */
  apart: readonly string[];
}

/** Points that count as Master, and hearts that count as knowing somebody. */
export const TALLY = { master: 75, grandmaster: 100, hearts: 3 } as const;

/** Kept once the whole of it has been acknowledged. */
export const WHOLE_FLAG = 'chronicle.whole';

/** A tile of a land as one number, and back. */
export const spotOf = (tx: number, ty: number): number => ty * 1024 + tx;
export const tileOfSpot = (spot: number): readonly [tx: number, ty: number] => [
  spot % 1024,
  Math.floor(spot / 1024),
];
