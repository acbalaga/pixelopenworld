/** What happens in the Undercroft, in a line at the foot of the screen (POW-M9-09). */
import { UNDERCROFT_STRINGS as S } from '../../content/strings/undercroft';
import { FIXTURES } from '../../content/world/fixtures';
import type { EntityId } from '../../sim/kernel/entities';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';
import { inUndercroft } from '../../sim/undercroft';

/** The first lamp of a sitting says what lamps do. After that they only light. */
let lampSaid = false;

export function underLine(state: SimState, e: SimEvent, who: EntityId): string | undefined {
  if (!inUndercroft(state)) return undefined;
  const kind = (id: EntityId): string => state.entities.comps.fixture[id]?.kind ?? '';
  switch (e.type) {
    case 'under':
      return e.who === who && e.step !== 'north' && e.step !== 'coat'
        ? S.under[e.step].replace('{n}', String(e.n ?? ''))
        : undefined;
    case 'dialTurned':
      return e.who === who && FIXTURES[kind(e.id)]?.sprite === 'prop.uc_ripple'
        ? S.crumbs
        : undefined;
    case 'channel':
      return e.boss === 'boss.lanternjaw' ? S.lanternjaw[e.step] : undefined;
    case 'switchChanged':
      if (e.on && FIXTURES[kind(e.id)]?.under?.is === 'chime') return S.chime;
      if (!e.on || lampSaid || !FIXTURES[kind(e.id)]?.ring) return undefined;
      lampSaid = true;
      return S.lamp;
    default:
      return undefined;
  }
}
