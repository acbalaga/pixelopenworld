import { COMBAT as C } from '../../content/balance/combat';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { nudge } from './movement';
import { applyMods, modPct, passiveMods, statusMods, wornMods } from '../mods';
import { isSwimming } from '../swim';
import { heatShare, heatDrain } from '../heat';
import { isChilledThrough } from '../cold';
import { FROST } from '../../content/balance/frost';
import type { RoomDef } from '../../content/world/fixtures';
import { roomsOf } from '../../content/world/rooms';
import { currentRegion } from '../region';

/**
 * Pool regeneration (design/04). Health only after a quiet spell. Stamina fast, after a short
 * delay, and not at all in a hot room. Focus slowly, faster while standing still.
 */
export function poolsSystem(
  state: SimState,
  rooms: readonly RoomDef[] = roomsOf(currentRegion(state)),
): void {
  for (const id of query(state.entities, 'pools', 'fighter')) {
    const p = getComp(state.entities, id, 'pools');
    const f = getComp(state.entities, id, 'fighter');
    if (!p || !f || f.state === 'dead') continue;
    const t = state.tick;
    if (t - p.lastCombat >= C.pools.hpRegenDelay && t % C.pools.hpRegenEvery === 0)
      p.hp = Math.min(p.hpMax, p.hp + 1);
    // A hot room holds Stamina back and drains it (POW-M8-08 part B2a), down to zero.
    const hot = heatShare(state, id, rooms) > 0;
    if (hot) p.sta = Math.max(0, p.sta - heatDrain(state, id, rooms));
    // Chilled through, Stamina comes back at half the pace (POW-M9-04): every other tick's worth.
    const cold =
      isChilledThrough(state) &&
      !!getComp(state.entities, id, 'avatar') &&
      (t * FROST.cold.staPct) % 100 >= FROST.cold.staPct;
    if (!hot && !cold && t - p.lastSpend >= C.pools.staRegenDelay && !isSwimming(state, id))
      p.sta = Math.min(
        p.staMax,
        p.sta + applyMods(C.pools.staRegen, 'staRegen', statusMods(state, id)),
      );
    const v = getComp(state.entities, id, 'vel');
    const still = !v || (v.x === 0 && v.y === 0);
    const every = still ? C.pools.focRegenStillEvery : C.pools.focRegenEvery;
    if (t % every === 0) p.foc = Math.min(p.focMax, p.foc + focRegen(state, id, t / every));
  }
}

/**
 * Focus regained on the `n`th turn, in tenths. A percent is counted in hundredths and the rest
 * carries over the turns, so a small one is never rounded away: the base is only 2 tenths.
 */
function focRegen(state: SimState, id: EntityId, n: number): number {
  const mods = [...statusMods(state, id), ...wornMods(state, id), ...passiveMods(state, id)];
  if (mods.length === 0) return C.pools.focRegenAmount;
  const centi = C.pools.focRegenAmount * (100 + modPct(mods, 'focRegen'));
  return Math.floor(((n + 1) * centi) / 100) - Math.floor((n * centi) / 100);
}

/** Applies pending knockback to anything with a body, with collision. */
export function knockSystem(state: SimState): void {
  for (const id of query(state.entities, 'knock', 'pos', 'body')) {
    const k = getComp(state.entities, id, 'knock');
    if (!k) continue;
    nudge(state, id, k.x, k.y);
    k.ttl--;
    if (k.ttl <= 0) state.entities.comps.knock[id] = null;
  }
}
