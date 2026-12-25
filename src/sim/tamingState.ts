import { TAMING as T } from '../content/balance/taming';
import { TAMEABLES, type CompanionRole } from '../content/taming';

/**
 * The saved shape of taming (POW-M6-06). Kept apart from `taming.ts` so the state module can build
 * and load it without pulling in the rules. The companion's body in the world is session only: it
 * is made from this record whenever the companion is out, and never written to the save.
 */

/** One tamed creature. Saved. */
export interface Companion {
  /** Stable id within this save, never reused. */
  id: number;
  /** The creature kind it was tamed as. */
  kind: string;
  name: string;
  /** In-game days it was out with the player: the hearts come from it (`bondDays`). */
  goodDays: number;
  /** The job it does while out. One of the species' roles. */
  role: CompanionRole;
  /** The in-game day it was last counted as out, so a day counts once (-1 for never). */
  countedDay: number;
}

/** Taming as saved. */
export interface TamingState {
  /** The next companion id. */
  next: number;
  /** Every companion: the one out, the stable's, and the homestead's. */
  owned: Companion[];
  /** The id of the companion that is out, or -1. */
  active: number;
  /** Whether the player is riding the active companion. */
  mounted: boolean;
  /** The in-game day the player last hurt a creature of each kind. */
  hurt: Record<string, number>;
  /** The in-game day each area last had a find pointed out, by area key. */
  sniffed: Record<string, number>;
  /** Two at Heel (POW-M9-10B): the id of the companion that comes along too. Absent for none. */
  second?: number;
  /** Bag slots added by a carrying companion that is out. They are shed only when empty. */
  pack: number;
}

export function newTaming(): TamingState {
  return { next: 1, owned: [], active: -1, mounted: false, hurt: {}, sniffed: {}, pack: 0 };
}

/** Loaded taming, or a new one if the save has none. Anything unknown is dropped, never invented. */
export function normalTaming(raw: TamingState | undefined): TamingState {
  if (!raw || !Array.isArray(raw.owned)) return newTaming();
  const owned = raw.owned.filter((c) => TAMEABLES[c.kind] && Number.isInteger(c.id));
  const next = Math.max(raw.next ?? 1, ...owned.map((c) => c.id + 1));
  const active = owned.some((c) => c.id === raw.active) ? raw.active : -1;
  const second =
    owned.some((c) => c.id === raw.second) && raw.second !== active ? raw.second : undefined;
  return {
    next,
    owned,
    active,
    mounted: raw.mounted === true && active >= 0,
    hurt: raw.hurt ?? {},
    sniffed: raw.sniffed ?? {},
    ...(second === undefined ? {} : { second }),
    pack: Number.isInteger(raw.pack) && raw.pack >= 0 ? Math.min(raw.pack, T.carrySlots) : 0,
  };
}

/** Hearts of a companion, 0 to 5, from its good days. */
export function bondHearts(goodDays: number): number {
  let h = 0;
  for (const d of T.bondDays) if (goodDays >= d) h++;
  return h;
}

/** A name a player may give a companion: letters, spaces, hyphens and apostrophes, starting with a letter. */
export function validCompanionName(name: string): boolean {
  return name.length >= 1 && name.length <= T.nameMax && /^[A-Za-z][A-Za-z' -]*$/.test(name);
}
