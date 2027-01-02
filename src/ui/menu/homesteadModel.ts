import type { HomeKind } from '../../content/balance/housing';
import { FARMING } from '../../content/balance/farming';
import { HOMESTEAD_STRINGS as S } from '../../content/strings/homestead';
import { PEN_STRINGS } from '../../content/strings/husbandry';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { fill } from '../../shared/text';
import { structure } from '../../sim/homestead';
import type { SimEvent } from '../../sim/kernel/events';
import { sitesOf } from '../../sim/sites';
import type { SimState } from '../../sim/state';
import { stoneName } from '../../sim/waystoneAt';
import { structureName } from './ownMarks';

/**
 * What the player's own pens and plots are called, and what the screen says of a build (POW-M6-08). The page
 * that plans and builds is `landModel.ts`, which comes in later. Pure.
 */

/** The outpost a pen or a plot of the player's is at, by its Waystone's name, or null. */
const outpostOf = (state: SimState, kind: 'pen' | 'plot', ref: number): string | null => {
  const on = sitesOf(state).find((x) => {
    const { first, n } = kind === 'pen' ? x.pens : x.plots;
    return x.claim && ref >= first && ref < first + n;
  });
  return on ? stoneName(UNWRITTEN, on.id) : null;
};

/** What a pen is called in a sentence: "pen 3", or "the pen at" an outpost. */
export function penName(state: SimState, pen: number): string {
  const name = outpostOf(state, 'pen', pen);
  return name ? fill(S.farPen, { name }) : fill(PEN_STRINGS.pen, { n: pen + 1 });
}
export const penTitle = (state: SimState, pen: number): string =>
  penName(state, pen).replace(/^./, (c) => c.toUpperCase());

/** What a plot the player built is called on its sheet. */
export function plotName(state: SimState, plot: number): string {
  const { homestead, outpost } = FARMING;
  const name = outpostOf(state, 'plot', plot);
  const n = name ? (plot - outpost.first) % outpost.perClaim : plot - homestead.first;
  return name ? fill(S.farPlot, { name, n: n + 1 }) : fill(S.plotTitle, { n: n + 1 });
}

/** The line a homestead event gets on screen, or null. */
export function homesteadToast(state: SimState, e: SimEvent, who: number): string | null {
  if (e.type === 'deedGiven') return e.who === who ? S.line.deed : null;
  if (e.type === 'homeDenied')
    return e.who === who ? (S.denied[e.why] ?? S.denied.blocked ?? '') : null;
  if (e.type === 'homeBuilt' && e.who === who) {
    const b = structure(state, e.id)?.b;
    const name = b ? structureName(b) : S.kinds[e.kind as HomeKind];
    return e.tier === 1 ? fill(S.line.built, { name }) : fill(S.line.raised, { name, n: e.tier });
  }
  if (e.type === 'homeMoved' && e.who === who) {
    const b = structure(state, e.id)?.b;
    return b ? fill(S.line.moved, { name: structureName(b) }) : null;
  }
  if (e.type === 'homeTakenDown' && e.who === who) {
    const kind = e.kind as HomeKind;
    return fill(S.line.takenDown, {
      name: structureName({ kind, ...(e.station ? { station: e.station } : {}) }),
    });
  }
  if ((e.type === 'outpostClaimed' || e.type === 'outpostLeft') && e.who === who) {
    const name = stoneName(UNWRITTEN, e.outpost) ?? '';
    return fill(e.type === 'outpostClaimed' ? S.line.claimed : S.line.left, { name });
  }
  return null;
}
