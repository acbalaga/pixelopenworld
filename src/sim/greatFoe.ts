/** Minibosses and bosses, and how soon their marks show. A leaf: the AI and the boss patterns both read it. */
import { roleOf } from '../content/creatures/roles';
import type { CreatureDef } from '../content/creatures/types';
import { findCreature } from '../content/registry';
import { getComp, query, type EntityId } from './kernel/entities';
import { activeMods, modAdd } from './mods';
import type { SimState } from './state';

/** A miniboss or a boss. They keep the patterns they were tuned with (POW-M8-22). */
export const isGreat = (def: CreatureDef): boolean => {
  const role = roleOf(def.id);
  return role === 'miniboss' || role === 'boss';
};

/** True for a miniboss or a boss. */
export function isGreatFoe(state: SimState, id: EntityId): boolean {
  const def = findCreature(getComp(state.entities, id, 'combatant')?.kind ?? '');
  return def !== undefined && isGreat(def);
}

/**
 * A blow of a boss or a miniboss just begun waits a little longer for whoever reads them well, so its
 * mark shows that much sooner before it lands (the `telegraphLeadTicks` gift, POW-M12-20).
 */
export function warnEarly(state: SimState, id: EntityId): void {
  const f = getComp(state.entities, id, 'fighter');
  const me = query(state.entities, 'avatar', 'fighter')[0];
  if (!f || me === undefined || f.team !== 1 || !isGreatFoe(state, id)) return;
  f.t -= modAdd(activeMods(state, me), 'telegraphLeadTicks');
}
