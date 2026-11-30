import { COMBAT as C } from '../../content/balance/combat';
import type { AttackDef } from '../../content/combat/attacks';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';

/**
 * Weapon speed (POW-M6-31). A weapon's `speed`, a percent, scales the windup and recover of the
 * attacks and techniques swung with it. The active frames stay, so a hit reads the same. Pure.
 */

/** A speed held to `COMBAT.weaponSpeed`. Absent is 100. */
export function clampSpeed(speed: number | undefined): number {
  const s = speed ?? 100;
  return Math.min(C.weaponSpeed.max, Math.max(C.weaponSpeed.min, Math.round(s)));
}

/** A frame count at `speed` percent: faster is shorter. Rounded, and never below 1 if it was above 0. */
export function scaleFrames(frames: number, speed: number): number {
  if (frames <= 0) return frames;
  return Math.max(1, Math.round((frames * 100) / clampSpeed(speed)));
}

/** The timings of `def` as `who` swings it. Creatures and fists have no speed and keep `def`. */
export function swingTimes(
  state: SimState,
  who: EntityId,
  def: Pick<AttackDef, 'windup' | 'active' | 'recover'>,
): { windup: number; active: number; recover: number } {
  const speed = getComp(state.entities, who, 'combatant')?.speed;
  if (speed === undefined || speed === 100) return def;
  return {
    windup: scaleFrames(def.windup, speed),
    active: def.active,
    recover: scaleFrames(def.recover, speed),
  };
}
