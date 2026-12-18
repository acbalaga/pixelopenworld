import { BOATS_BALANCE, BOAT_TIERS, type BoatTierId } from '../content/balance/boats';
import { DOCK_BY_ID, HOME_DOCK } from '../content/boats';
import type { ItemStack } from './state';

/** A boat the player owns (POW-M8-05 part B). It is registered, never an inventory item. */
export interface OwnedBoat {
  tier: BoatTierId;
  hull: number;
  /** A hull at 0: it cannot launch until it is repaired at the dry dock. */
  holed: boolean;
  /** The dock it returns to. Port Brine's. */
  home: string;
  /** The dock or landing it lies at, or null while the player sails it. */
  at: string | null;
  /** The hold: storage under the same stack rules, no value created. Sized by the tier. */
  hold: (ItemStack | null)[];
}

export interface BoatState {
  /** At most one boat of each tier. */
  owned: Partial<Record<BoatTierId, OwnedBoat>>;
  /** The tier the player is aboard, or null. */
  aboard: BoatTierId | null;
  /** The dock or landing the player last launched from: where a wreck carries them. */
  launched: string | null;
}

export function newBoats(): BoatState {
  return { owned: {}, aboard: null, launched: null };
}

/** A fresh boat at its home dock with a full hull and an empty hold. */
export function newBoat(tier: BoatTierId): OwnedBoat {
  const b = BOATS_BALANCE[tier];
  return {
    tier,
    hull: b.hull,
    holed: false,
    home: HOME_DOCK,
    at: HOME_DOCK,
    hold: Array.from({ length: b.hold }, () => null),
  };
}

/** True while the player owns any boat. A save with none writes no boat state. */
export function hasBoats(b: BoatState | undefined): boolean {
  return !!b && (BOAT_TIERS.some((t) => b.owned[t]) || b.aboard !== null || b.launched !== null);
}

/**
 * Reads boat state from a save. Anything unknown is dropped: an unknown tier, a dock that does not
 * exist (the boat goes home), a hull out of range, a hold of the wrong size (kept up to the tier's
 * size, padded with empty slots). Held items are checked by the integrity pass, not here.
 */
export function normalBoats(raw: BoatState | undefined): BoatState {
  const out = newBoats();
  if (!raw || typeof raw !== 'object') return out;
  for (const t of BOAT_TIERS) {
    const r = raw.owned?.[t];
    if (!r || typeof r !== 'object') continue;
    const bal = BOATS_BALANCE[t];
    const hull = Number.isInteger(r.hull) ? Math.min(bal.hull, Math.max(0, r.hull)) : bal.hull;
    const hold = Array.isArray(r.hold) ? r.hold.slice(0, bal.hold) : [];
    while (hold.length < bal.hold) hold.push(null);
    out.owned[t] = {
      tier: t,
      hull,
      holed: r.holed === true || hull === 0,
      home: HOME_DOCK,
      at: typeof r.at === 'string' && DOCK_BY_ID[r.at] ? r.at : HOME_DOCK,
      hold,
    };
  }
  out.aboard =
    raw.aboard && BOAT_TIERS.includes(raw.aboard) && out.owned[raw.aboard] ? raw.aboard : null;
  out.launched = typeof raw.launched === 'string' && DOCK_BY_ID[raw.launched] ? raw.launched : null;
  return out;
}
