import { HOMESTEAD_STRINGS as HOME } from '../../content/strings/homestead';
import { OUTPOST_STRINGS as S } from '../../content/strings/unwritten';
import { LATE } from '../../content/strings/late';
import type { FarLand } from '../../content/world/unwritten/lands';
import { OUTPOST } from '../../content/balance/housing';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { fill } from '../../shared/text';
import { farSim } from '../../sim/far/hook';
import type { FarClaim } from '../../sim/homesteadState';
import { totalCoin } from '../../sim/homestead';
import { claimSite } from '../../sim/sites';
import type { SimState } from '../../sim/state';
import { stoneName } from '../../sim/waystoneAt';
import { siteView, type HomesteadView } from './homesteadModel';

/**
 * The outposts on the Unwritten's page (POW-M11-06B): the one the player stands at, to claim or to build on,
 * and the others that are held. Pure.
 */
export interface OutpostRow {
  id: string;
  name: string;
  /** What stands there, in words. */
  built: string;
  /** Whether the player stands on it. */
  here: boolean;
  /** A word on its storehouse. */
  store: string;
  /** What can be built and raised, while the player stands on it. */
  site: HomesteadView | null;
  /** What giving it up means, and why it cannot be given up now. Null while away. */
  leave: { warn: string; why: string | null } | null;
}

export interface OutpostsView {
  held: string;
  /** The unclaimed outpost the player stands at. */
  offer: { name: string; label: string; why: string | null } | null;
  rows: OutpostRow[];
}

/** An outpost's name, as its Waystone gives it. */
export const outpostName = (id: string): string => stoneName(UNWRITTEN, id) ?? id;

const words = (why: string | null | undefined): string | null =>
  why ? (HOME.denied[why] ?? HOME.denied.far ?? '') : null;

/** What is still wanted before anybody works there, or what there is once nothing is. */
function storeLine(state: SimState, c: FarClaim): string {
  if (!c.built.some((b) => b.kind === 'store')) return S.noStore;
  if (c.land === undefined || state.far?.foes?.[c.land]?.n) return S.store;
  return fill(S.noFoe, { land: LATE.far?.foes[c.land as FarLand]?.land ?? '' });
}

export function outpostsView(state: SimState, who: number): OutpostsView {
  const { claims } = state.homestead;
  const sim = farSim(state)?.claims;
  const here = sim?.here(state, who) ?? null;
  const mine = here !== null && claims.some((c) => c.id === here.id);
  const coin = sim?.coin(state) ?? null;
  const count = (c: (typeof claims)[number]): string => {
    const sums = new Map<string, number>();
    for (const b of c.built) {
      const name = b.station ? (HOME.stations[b.station] ?? '') : HOME.kinds[b.kind];
      sums.set(name, (sums.get(name) ?? 0) + 1);
    }
    const list = [...sums].map(([name, n]) => (n > 1 ? `${name} x${n}` : name)).join(', ');
    return list ? fill(S.built, { list }) : S.bare;
  };
  return {
    held: fill(S.held, { have: claims.length, max: OUTPOST.claim.length }),
    offer:
      here && !mine
        ? {
            name: outpostName(here.id),
            label: coin === null ? '' : fill(S.claim, { coin }),
            why: words(sim?.whyNotClaim(state, who)),
          }
        : null,
    rows: claims
      .map((c): OutpostRow => {
        const at = here?.id === c.id;
        const site = at ? claimSite(c) : null;
        const sunk = c.coin + c.built.reduce((n, b) => n + totalCoin(b), 0);
        return {
          id: c.id,
          name: outpostName(c.id),
          built: count(c),
          here: at,
          store: storeLine(state, c),
          site: site && siteView(state, who, site),
          leave: at
            ? { warn: fill(S.warn, { coin: sunk }), why: words(sim?.whyNotGiveUp(state, who)) }
            : null,
        };
      })
      .sort((a, b) => Number(b.here) - Number(a.here)),
  };
}
