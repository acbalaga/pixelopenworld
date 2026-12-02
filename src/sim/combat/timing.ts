import { COMBAT } from '../../content/balance/combat';
import type { AttackDef } from '../../content/combat/attacks';
import { ITEMS } from '../../content/items';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/**
 * Weapon speed (POW-M6-31). A weapon item may carry a `speed` percent (100 when it does not). It
 * scales the windup and the recovery of every attack and technique the wielder starts, and leaves
 * the active frames alone, so a hit lands on the same shape for the same time. Above 100 is
 * quicker. Only an avatar with a bag wields a weapon item: creatures, Travelers and party members
 * swing at 100.
 */

/** The weapon speed percent of a wielder, clamped to the allowed range. */
export function weaponSpeed(state: SimState, who: EntityId): number {
  const inv = getComp(state.entities, who, 'inventory');
  const main = inv?.equipment.main;
  const raw = (main ? ITEMS[main.item]?.equip?.speed : undefined) ?? 100;
  return clampSpeed(raw);
}

export const clampSpeed = (pct: number): number =>
  Math.min(COMBAT.weaponSpeed.max, Math.max(COMBAT.weaponSpeed.min, pct));

/** Windup and recover at `pct` speed, rounded to whole ticks and never below one tick while they were above none. */
export function scaledTiming(
  def: Pick<AttackDef, 'windup' | 'active' | 'recover'>,
  pct: number,
): { windup: number; active: number; recover: number } {
  const p = clampSpeed(pct);
  const scale = (n: number): number => (n <= 0 ? n : Math.max(1, Math.round((n * 100) / p)));
  return { windup: scale(def.windup), active: def.active, recover: scale(def.recover) };
}

/** The timing of `def` for the one who is swinging it. */
export function attackTiming(
  state: SimState,
  who: EntityId,
  def: Pick<AttackDef, 'windup' | 'active' | 'recover'>,
): { windup: number; active: number; recover: number } {
  return scaledTiming(def, weaponSpeed(state, who));
}
