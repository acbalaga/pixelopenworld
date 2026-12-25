import type { FixtureDef } from '../content/world/fixtures';
import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/** Whether a fixture with a `present` rule is there for this avatar just now (POW-M9-05 part B). */
export function isPresent(state: SimState, who: EntityId, def: FixtureDef): boolean {
  if (!def.present) return true;
  const flags = getComp(state.entities, who, 'journal')?.flags ?? [];
  const { from, until } = def.present;
  return flags.includes(from) && !(until !== undefined && flags.includes(until));
}
