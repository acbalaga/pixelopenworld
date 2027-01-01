/**
 * What a burn, a bleed or a poison of the player's does each time it bites (POW-M12-20, owner
 * 2027-01-01). It grows with the weapon in hand and the skill behind it, and the target's defense takes
 * from it, as with a blow. Worked out once, when it is put on, in hundredths of a point.
 */
import { COMBAT } from '../content/balance/combat';
import { STATUS_BALANCE as B } from '../content/balance/status';
import { STATUSES, type StatusId } from '../content/combat/statuses';
import { ITEMS } from '../content/items';
import { rankFor } from './combat/magic';
import { skillFactor } from './combat/damage';
import { getComp, type EntityId } from './kernel/entities';
import { activeMods, applyMods, modPct, statusesOf, statusMods } from './mods';
import type { SimState } from './state';

/** The poison on this unit's weapon, percent of the plainest, or 0 with none on it. */
export function coatOf(state: SimState, who: EntityId): number {
  const on = statusesOf(state, who).find((s) => s.id === 'envenomed');
  return on ? (ITEMS[on.item ?? '']?.coat?.pct ?? 100) : 0;
}

/** Hundredths of a point each bite does, or undefined for a status or a source that stays as it is. */
export function dotOf(
  state: SimState,
  dst: EntityId,
  id: StatusId,
  src: number,
): number | undefined {
  const base = STATUSES[id].tickEffect?.damage;
  const cb = src >= 0 ? getComp(state.entities, src, 'combatant') : undefined;
  if (!base || !cb || src === dst || !getComp(state.entities, src, 'avatar')) return undefined;
  const rank = id === 'burning' ? rankFor(state, src, 'ember') : cb.skillRank;
  const defense = Math.max(
    B.defenseFloor,
    applyMods(
      getComp(state.entities, dst, 'combatant')?.defense ?? 0,
      'defense',
      statusMods(state, dst),
    ),
  );
  const def = COMBAT.damage.defenseBase;
  const grown = Math.floor(
    (100 * base * cb.power * skillFactor(rank) * def) / (B.dotBasePower * 1000 * (def + defense)),
  );
  const bite = id === 'poisoned' ? coatOf(state, src) || 100 : 100;
  const more = 100 + modPct(activeMods(state, src), 'dotPct');
  return Math.floor((Math.max(100 * base, grown) * bite * more) / 10_000);
}

/** Whole points out of hundredths, so that over many bites nothing is lost: `bite` counts them. */
export const wholeOf = (centi: number, bite: number): number =>
  Math.floor(((bite + 1) * centi) / 100) - Math.floor((bite * centi) / 100);
