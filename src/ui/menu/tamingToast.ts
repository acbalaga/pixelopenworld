import { findCreature } from '../../content/registry';
import { TAMING_STRINGS as S } from '../../content/strings/taming';
import { fill } from '../../shared/text';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';

/** The line a taming event gets on screen, or null for one that says nothing (POW-M6-06). */
export function tamingToast(state: SimState, e: SimEvent, who: number): string | null {
  const name = (id: number): string => state.taming.owned.find((c) => c.id === id)?.name ?? '';
  switch (e.type) {
    case 'tameStarted':
      return e.who === who ? S.line.started : null;
    case 'tameDenied':
      return e.who === who ? (S.denied[e.why as keyof typeof S.denied] ?? S.denied.notCalm) : null;
    case 'tameFed':
      return e.who === who
        ? fill(S.line.fed, { name: findCreature(e.kind)?.name ?? '', n: e.fed, need: e.need })
        : null;
    case 'tameFailed':
      return e.who === who ? (e.fled ? S.line.failed : S.line.softFailed) : null;
    case 'tamed':
      return e.who === who ? fill(S.line.tamed, { name: name(e.companion) }) : null;
    case 'companionOut':
      return e.who === who
        ? fill(e.out ? S.line.out : S.line.stabled, { name: name(e.companion) })
        : null;
    case 'mounted':
      return e.who === who
        ? e.on
          ? fill(S.line.mounted, { name: name(e.companion) })
          : S.line.dismounted
        : null;
    case 'companionDown':
      return fill(S.line.down, { name: name(e.companion) });
    case 'companionUp':
      return fill(S.line.up, { name: name(e.companion) });
    case 'companionBond':
      return e.who === who ? fill(S.line.bond, { name: name(e.companion), n: e.hearts }) : null;
    case 'sniffed':
      return e.who === who ? fill(S.line.sniff, { name: name(e.companion) }) : null;
    default:
      return null;
  }
}
