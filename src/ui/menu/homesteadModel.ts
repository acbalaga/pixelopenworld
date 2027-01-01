import { itemName } from '../../content/items/name';
import { fill } from '../../shared/text';
/**
 * What the Homestead page shows (POW-M6-08): the kinds that can be built with what each costs and
 * whether the tile ahead would take it, and the structures standing with their upgrades. Pure.
 */
import {
  HOMESTEAD as HS,
  HOME_KINDS,
  type HomeCost,
  type HomeKind,
} from '../../content/balance/housing';
import { FARMING } from '../../content/balance/farming';
import { HOMESTEAD_STRINGS as S } from '../../content/strings/homestead';
import { PEN_STRINGS } from '../../content/strings/husbandry';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { tileAhead } from '../../sim/farming';
import { costOf, structure, whyNotBuild, whyNotUpgrade } from '../../sim/homestead';
import type { SimEvent } from '../../sim/kernel/events';
import { stoneName } from '../../sim/waystoneAt';
import { homeSite, siteAt, sitesOf, type Site } from '../../sim/sites';
import type { SimState } from '../../sim/state';

export interface BuildOption {
  kind: HomeKind;
  label: string;
  have: string;
  cost: string;
  /** The station a workshop would hold, or ''. */
  station: string;
  /** A denial for the tile ahead, or null when it can be built. */
  why: string | null;
}

export interface BuiltRow {
  id: number;
  label: string;
  tier: number;
  /** The next tier's cost line, or '' at the top. */
  raiseCost: string;
  raiseLabel: string;
  why: string | null;
}

export interface HomesteadView {
  show: boolean;
  onLand: boolean;
  ahead: { x: number; y: number } | null;
  options: BuildOption[];
  built: BuiltRow[];
}

export function costText(c: HomeCost): string {
  const items = Object.entries(c.items)
    .map(([i, n]) => `${n} ${itemName(i)}`)
    .join(', ');
  return fill(S.costLine, { coin: c.coin, items: items ? `, ${items}` : '' });
}

export function homesteadView(state: SimState, who: number): HomesteadView {
  if (!state.homestead.deed)
    return { show: false, onLand: false, ahead: null, options: [], built: [] };
  return siteView(state, who, homeSite(state));
}

/** What can be built on a site the player owns, and what stands there. */
export function siteView(state: SimState, who: number, on: Site): HomesteadView {
  const t = tileAhead(state, who);
  const onLand = !!t && siteAt(state, t.tx, t.ty)?.id === on.id;
  const options: BuildOption[] = [];
  for (const kind of HOME_KINDS) {
    const def = HS.kinds[kind];
    const max = on.most[kind];
    const have = on.built.filter((b) => b.kind === kind).length;
    // A workshop is offered once per station not yet built; the rest once.
    const stations =
      kind === 'workshop'
        ? HS.stations.filter((st) => !on.built.some((b) => b.station === st))
        : [''];
    if (have >= max) continue;
    for (const st of stations) {
      options.push({
        kind,
        label: st ? (S.stations[st] ?? st) : S.kinds[kind],
        have: fill(S.count, { have, max }),
        cost: costText(def.tiers[0]!),
        station: st,
        why: t && onLand ? whyNotBuild(state, who, kind, t.tx, t.ty, st || undefined) : 'site',
      });
    }
  }
  const built: BuiltRow[] = on.built.map((b) => {
    const next = costOf(b.kind, b.tier + 1);
    return {
      id: b.id,
      label: b.station ? (S.stations[b.station] ?? S.kinds[b.kind]) : S.kinds[b.kind],
      tier: b.tier,
      raiseCost: next ? costText(next) : '',
      raiseLabel: next ? fill(S.raise, { n: b.tier + 1 }) : S.top,
      why: whyNotUpgrade(state, who, b.id),
    };
  });
  return { show: true, onLand, ahead: t ? { x: t.tx, y: t.ty } : null, options, built };
}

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
    const name = b?.station ? (S.stations[b.station] ?? '') : S.kinds[e.kind as HomeKind];
    return e.tier === 1 ? fill(S.line.built, { name }) : fill(S.line.raised, { name, n: e.tier });
  }
  if ((e.type === 'outpostClaimed' || e.type === 'outpostLeft') && e.who === who) {
    const name = stoneName(UNWRITTEN, e.outpost) ?? '';
    return fill(e.type === 'outpostClaimed' ? S.line.claimed : S.line.left, { name });
  }
  return null;
}
