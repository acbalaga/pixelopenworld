import { indexedRegion } from '../../content/regionIndex';
import { creatureTable, findCreature } from '../../content/registry';
/**
 * What the player sees of the Bestiary (POW-M4-05). An entry opens on a first kill (the ledger
 * counts them) or a first friend. It names the temperaments the avatar has actually seen the kind
 * act on, and nothing the avatar has not witnessed.
 */

import { fill } from '../../content/strings/skills';
import { UI_STRINGS } from '../../content/strings/ui';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';

export interface BestiaryRowView {
  id: string;
  /** The sprite id, to draw its picture. */
  sprite: string;
  name: string;
  kills: string;
  befriended: boolean;
  /** "Seen to be: Territorial", or that it has not been seen yet. */
  temperament: string;
}

export interface BestiaryView {
  rows: BestiaryRowView[];
  /** Those of the land no tally counts (POW-M11-03). */
  beyond: BestiaryRowView[];
  /** "5 of 21 creatures known". */
  count: string;
}

const S = UI_STRINGS.bestiary;

/** The entries the avatar has opened, in the order the content lists the creatures. */
export function bestiaryView(state: SimState, who: EntityId): BestiaryView {
  const j = getComp(state.entities, who, 'journal');
  const ids = Object.keys(creatureTable()).filter((id) => findCreature(id)?.archetype !== 'dummy');
  const known = (id: string): boolean =>
    (state.ledger.kills[id] ?? 0) > 0 || j?.bestiary?.[id]?.befriended === true;
  const row = (id: string): BestiaryRowView => {
    const def = findCreature(id)!;
    const entry = j?.bestiary?.[id];
    const seen = (entry?.temperaments ?? [])
      .map((t) => (S.temperament as Record<string, string | undefined>)[t])
      .filter((t): t is string => t !== undefined);
    return {
      id,
      sprite: def.sprite,
      name: def.name,
      kills: fill(S.kills, { n: state.ledger.kills[id] ?? 0 }),
      befriended: entry?.befriended === true,
      temperament: seen.length > 0 ? fill(S.seen, { list: seen.join(', ') }) : S.notSeen,
    };
  };
  const counted = ids.filter((id) => indexedRegion('creature', id) !== UNWRITTEN);
  const rows = counted.filter(known).map(row);
  return {
    rows,
    beyond: ids.filter((id) => !counted.includes(id) && known(id)).map(row),
    count: fill(S.count, { n: rows.length, total: counted.length }),
  };
}
