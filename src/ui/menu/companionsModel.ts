import { fill } from '../../shared/text';
import { findCreature } from '../../content/registry';
/**
 * What the Companions page shows (POW-M6-06): every companion with its hearts, its role, what the
 * buttons can do now, and the Bag that a carrier adds. Pure: it reads the state and nothing else.
 */

import { TAMEABLES, type CompanionRole } from '../../content/taming';
import { TAMING_STRINGS as S } from '../../content/strings/taming';
import { mastered } from '../../sim/combat/knowledge';
import { bondHearts } from '../../sim/tamingState';
import type { SimState } from '../../sim/state';

export interface CompanionRow {
  id: number;
  name: string;
  kind: string;
  /** The creature's name, "Downs Ram". */
  species: string;
  hearts: number;
  label: string;
  out: boolean;
  role: CompanionRole;
  /** "Carries you". */
  roleLine: string;
  /** Roles it can take, with whether each is the current one. */
  roles: { role: CompanionRole; label: string; on: boolean }[];
  canRide: boolean;
  mounted: boolean;
  /** Walks beside the first one (Two at Heel). */
  second: boolean;
  /** Could walk beside the first one now. */
  canSecond: boolean;
}

export interface CompanionsView {
  rows: CompanionRow[];
}

export function companionsView(state: SimState): CompanionsView {
  const tm = state.taming;
  const two = Object.keys(state.entities.comps.avatar).some((id) =>
    mastered(state, Number(id), 'skill.taming'),
  );
  const works = (id: number): boolean => state.automation.workers.some((w) => w.companion === id);
  const rows: CompanionRow[] = tm.owned.map((c) => {
    const def = TAMEABLES[c.kind];
    const hearts = bondHearts(c.goodDays);
    const out = tm.active === c.id;
    const second = two && tm.second === c.id;
    return {
      id: c.id,
      name: c.name,
      kind: c.kind,
      species: findCreature(c.kind)?.name ?? c.kind,
      hearts,
      label: fill(S.bond, { n: hearts }),
      out,
      role: c.role,
      roleLine: S.roles[c.role],
      roles: (def?.roles ?? []).map((r) => ({ role: r, label: S.just[r], on: r === c.role })),
      canRide: out && c.role === 'ride',
      mounted: out && tm.mounted,
      second,
      canSecond: two && !out && !second && !works(c.id),
    };
  });
  // The one that is out comes first.
  const at = (r: CompanionRow): number => (r.out ? 0 : r.second ? 1 : 2);
  rows.sort((a, b) => at(a) - at(b) || a.id - b.id);
  return { rows };
}
