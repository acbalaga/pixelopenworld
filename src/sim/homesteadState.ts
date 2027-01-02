import {
  HOME_KINDS,
  HOMESTEAD as HS,
  OUTPOST as OP,
  type HomeKind,
} from '../content/balance/housing';
import type { ItemStack } from './state';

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

/** An outpost of the Unwritten the player has claimed (POW-M11-06B). Saved. */
export interface FarClaim {
  /** The outpost's id, which says where it is. */
  id: string;
  /** Which set of plots and pens is its own: 0 to 2, never two alike. */
  set: number;
  /** Coin paid for the claim. */
  coin: number;
  /** The kind of land it stands in, whose great foe has to be settled before new work starts here
   * (POW-M11-08). One claimed before there were any has none written down, and is not asked. */
  land?: string;
  built: Built[];
  /** What is in its storehouse: a store of its own, apart from the chest in the towns. */
  store: (ItemStack | null)[];
}

/** A structure the player means to build, and where (POW-M12-35). Nothing is paid or stands until it is built. */
export interface Planned {
  /** The site it is for: `homestead`, or an outpost's id. */
  site: string;
  kind: HomeKind;
  x: number;
  y: number;
  station?: string;
}

/** The homestead as saved. */
export interface HomesteadState {
  /** Edda's deed is granted. */
  deed: boolean;
  /** The next structure id. */
  next: number;
  built: Built[];
  /** Claimed outposts, in the order they were claimed. */
  claims: FarClaim[];
  /** Coin that went into claims since given up, and what stood on them. It is not paid back. */
  gone: number;
  /** What is planned, in the order it was drawn up. Absent while there is no plan. */
  plan?: Planned[];
}

/** More than every land of the player's can hold, so a plan cannot grow a save. */
const PLAN_MAX = 80;

export function newHomestead(): HomesteadState {
  return { deed: false, next: 1, built: [], claims: [], gone: 0 };
}

const normalBuilt = (raw: unknown): Built[] =>
  (Array.isArray(raw) ? (raw as Built[]) : []).filter(
    (b) =>
      (HOME_KINDS as readonly string[]).includes(b.kind) &&
      Number.isInteger(b.id) &&
      Number.isInteger(b.x) &&
      Number.isInteger(b.y) &&
      Number.isInteger(b.tier) &&
      b.tier >= 1 &&
      b.tier <= HS.kinds[b.kind].tiers.length,
  );

function normalClaims(raw: unknown): FarClaim[] {
  if (!Array.isArray(raw)) return [];
  const sets = new Set<number>();
  return (raw as FarClaim[]).flatMap((c) => {
    const ok =
      c &&
      typeof c.id === 'string' &&
      Number.isInteger(c.set) &&
      c.set >= 0 &&
      c.set < OP.claim.length &&
      !sets.has(c.set);
    if (!ok) return [];
    sets.add(c.set);
    const store = Array.isArray(c.store) ? c.store : [];
    const land = typeof c.land === 'string' ? { land: c.land } : {};
    return [{ id: c.id, set: c.set, coin: c.coin, ...land, built: normalBuilt(c.built), store }];
  });
}

const normalPlan = (raw: unknown): Planned[] =>
  (Array.isArray(raw) ? (raw as Planned[]) : [])
    .filter(
      (p) =>
        p &&
        typeof p.site === 'string' &&
        (HOME_KINDS as readonly string[]).includes(p.kind) &&
        Number.isInteger(p.x) &&
        Number.isInteger(p.y) &&
        (p.station === undefined || HS.stations.includes(p.station)),
    )
    .slice(0, PLAN_MAX);

/** Loaded structures, or none if the save has any it cannot read. Unknown kinds are dropped, never invented. */
export function normalHomestead(raw: HomesteadState | undefined): HomesteadState {
  if (!raw || !Array.isArray(raw.built)) return newHomestead();
  const built = normalBuilt(raw.built);
  const claims = normalClaims(raw.claims);
  const ids = [...built, ...claims.flatMap((c) => c.built)].map((b) => b.id + 1);
  const next = Math.max(raw.next ?? 1, ...ids);
  const gone = Number.isInteger(raw.gone) && raw.gone > 0 ? raw.gone : 0;
  const plan = normalPlan(raw.plan);
  return { deed: raw.deed === true, next, built, claims, gone, ...(plan.length > 0 && { plan }) };
}
