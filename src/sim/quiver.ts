import { COMBAT as C } from '../content/balance/combat';
import { ITEMS } from '../content/items';
import { ARROW_TIERS } from '../content/items/ammo';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { nextU32 } from './kernel/rng';
import { madeItems, type ItemSource } from './ledger';
import { activeMods, modPct } from './mods';
import type { Quiver, SimState } from './state';

/**
 * The quiver (POW-M6-32). A count of arrows per tier on the avatar, not Bag slots. Pure: it takes
 * the state and returns it changed. The one roll is a worn quiver's, for the arrows it keeps.
 */

/** A new, empty quiver. */
export const newQuiver = (): Quiver => ({ n: ARROW_TIERS.map(() => 0), pin: -1 });

/** The avatar's quiver, made on first use. Undefined for a unit that has no avatar. */
export function quiverOf(state: SimState, who: EntityId): Quiver | undefined {
  const a = getComp(state.entities, who, 'avatar');
  if (!a) return undefined;
  return (a.quiver ??= newQuiver());
}

/** Arrows an item puts in the quiver: `qty` of it, `per` each. 0 for anything that is not ammunition. */
export const arrowsIn = (item: string, qty: number): number => {
  const ammo = ITEMS[item]?.ammo;
  return ammo ? ammo.per * qty : 0;
};

/** Room left in a tier. */
export function roomFor(state: SimState, who: EntityId, tier: number): number {
  const q = quiverOf(state, who);
  return q ? Math.max(0, C.quiver.cap - (q.n[tier] ?? 0)) : 0;
}

/** The tier the bow shoots: the pinned one while it has arrows, else the highest with any. -1 if empty. */
export function tierInUse(q: Quiver): number {
  if (q.pin >= 0 && (q.n[q.pin] ?? 0) > 0) return q.pin;
  for (let t = ARROW_TIERS.length - 1; t >= 0; t--) if ((q.n[t] ?? 0) > 0) return t;
  return -1;
}

/** Total arrows held. */
export const arrowsHeld = (q: Quiver): number => q.n.reduce((a, b) => a + b, 0);

/**
 * Puts `qty` of an ammunition item in the quiver, up to the cap, and records them in the ledger.
 * Returns how many arrows went in. What does not fit is not made.
 */
export function giveAmmo(
  state: SimState,
  who: EntityId,
  item: string,
  qty: number,
  source: ItemSource,
): number {
  const ammo = ITEMS[item]?.ammo;
  const q = quiverOf(state, who);
  if (!ammo || !q || qty <= 0) return 0;
  const room = Math.max(0, C.quiver.cap - (q.n[ammo.tier] ?? 0));
  const arrows = Math.min(room, ammo.per * qty);
  if (arrows <= 0) return 0;
  q.n[ammo.tier] = (q.n[ammo.tier] ?? 0) + arrows;
  // The ledger counts items, so a partly taken stack counts the items that went in whole.
  madeItems(state, source, item, Math.ceil(arrows / ammo.per));
  emit(state.events, { type: 'itemGained', who, item, qty });
  return arrows;
}

/** How many of `n` shot arrows a worn quiver keeps (POW-M9-22). Rolls only for whoever wears one. */
function arrowsKept(state: SimState, who: EntityId, n: number): number {
  const pct = modPct(activeMods(state, who), 'arrowSavePct');
  let kept = 0;
  if (pct > 0) for (let i = 0; i < n; i++) if (nextU32(state.rng.combat) % 100 < pct) kept++;
  return kept;
}

/** Spends up to `n` arrows from the tier in use. Returns the tier and how many were loosed. */
export function takeArrows(
  state: SimState,
  who: EntityId,
  n: number,
): { tier: number; taken: number } {
  const q = quiverOf(state, who);
  if (!q) return { tier: -1, taken: 0 };
  const tier = tierInUse(q);
  if (tier < 0) return { tier: -1, taken: 0 };
  const taken = Math.min(n, q.n[tier]!);
  q.n[tier] = q.n[tier]! - taken + arrowsKept(state, who, taken);
  return { tier, taken };
}

/** Pins a tier (0 to 4), or -1 to let the bow use the highest it has. */
export function pinTier(state: SimState, who: EntityId, tier: number): void {
  const q = quiverOf(state, who);
  if (!q) return;
  q.pin = tier >= 0 && tier < ARROW_TIERS.length ? tier : -1;
}

/** Damage multiplier percent for a tier. */
export const tierDamagePct = (tier: number): number => 100 + (C.quiver.tierBonusPct[tier] ?? 0);

/**
 * True if the avatar can shoot, or is not an avatar at all (creatures and Travelers keep no
 * quiver). An avatar with an empty quiver is told once, until arrows come back.
 */
export function hasArrows(state: SimState, who: EntityId): boolean {
  const q = quiverOf(state, who);
  if (!q) return true;
  if (tierInUse(q) >= 0) {
    delete q.told;
    return true;
  }
  if (!q.told) {
    q.told = true;
    emit(state.events, { type: 'denied', id: who, reason: 'ammo' });
  }
  return false;
}

/** True if the bag, worn gear or storage holds a bow. */
function ownsBow(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  const store = getComp(state.entities, who, 'storage');
  const stacks = [...inv.slots, ...Object.values(inv.equipment), ...(store?.slots ?? [])];
  return stacks.some((s) => s && ITEMS[s.item]?.equip?.weapon === 'bow');
}

/**
 * A character's first bow brings `firstBow` plain arrows, once (POW-M6-32). Called whenever a bow
 * is given or bought. The grant is a ledger source of its own, bounded in the integrity rules.
 */
export function noteBow(state: SimState, who: EntityId, item: string): void {
  if (ITEMS[item]?.equip?.weapon !== 'bow') return;
  const q = quiverOf(state, who);
  if (!q || q.granted) return;
  q.granted = true;
  giveAmmo(state, who, 'item.arrow_t0', C.quiver.firstBow, 'grant');
}

/**
 * The migration grant (schema 39 to 40): every character who owns a bow gets `migrationGrant`
 * plain arrows, so no one is locked out of a bow that had no ammunition before.
 */
export function grantQuiverToBowOwners(state: SimState): void {
  for (const who of Object.keys(state.entities.comps.avatar).map(Number)) {
    if (!state.entities.comps.avatar[who]) continue;
    if (!ownsBow(state, who)) continue;
    const q = quiverOf(state, who);
    if (!q || q.granted) continue;
    q.granted = true;
    giveAmmo(state, who, 'item.arrow_t0', C.quiver.migrationGrant, 'grant');
  }
}
