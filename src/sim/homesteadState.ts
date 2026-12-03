import { HOME_KINDS, HOMESTEAD as HS, type HomeKind } from '../content/balance/housing';

/**
 * The saved shape of the homestead (POW-M6-08). Kept apart from `homestead.ts` so the state module
 * can build and load it without pulling in the rules. The fixtures that stand on the land are made
 * from these records whenever their chunk is live and never saved on their own.
 */

/** One structure on the land. Saved. */
export interface Built {
  /** Stable id within this save, never reused. */
  id: number;
  kind: HomeKind;
  /** Top left tile of its footprint, in region tiles. */
  x: number;
  y: number;
  /** 1 to 3. */
  tier: number;
  /** A plot's index in `state.farm.plots`, a pen's in `state.husbandry.pens`, else 0. */
  ref: number;
  /** A workshop's station fixture kind. */
  station?: string;
}

/** The homestead as saved. */
export interface HomesteadState {
  /** Edda's deed is granted. */
  deed: boolean;
  /** The next structure id. */
  next: number;
  built: Built[];
}

export function newHomestead(): HomesteadState {
  return { deed: false, next: 1, built: [] };
}

/** Loaded structures, or none if the save has any it cannot read. Unknown kinds are dropped, never invented. */
export function normalHomestead(raw: HomesteadState | undefined): HomesteadState {
  if (!raw || !Array.isArray(raw.built)) return newHomestead();
  const built = raw.built.filter(
    (b) =>
      (HOME_KINDS as readonly string[]).includes(b.kind) &&
      Number.isInteger(b.id) &&
      Number.isInteger(b.x) &&
      Number.isInteger(b.y) &&
      Number.isInteger(b.tier) &&
      b.tier >= 1 &&
      b.tier <= HS.kinds[b.kind].tiers.length,
  );
  const next = Math.max(raw.next ?? 1, ...built.map((b) => b.id + 1));
  return { deed: raw.deed === true, next, built };
}
