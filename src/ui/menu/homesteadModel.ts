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
import { HOMESTEAD_STRINGS as S } from '../../content/strings/homestead';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { tileAhead } from '../../sim/farming';
import { costOf, whyNotBuild, whyNotUpgrade } from '../../sim/homestead';
import type { SimEvent } from '../../sim/kernel/events';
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

const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

const itemName = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? id;
};

export function costText(c: HomeCost): string {
  const items = Object.entries(c.items)
    .map(([i, n]) => `${n} ${itemName(i)}`)
    .join(', ');
  return fill(S.costLine, { coin: c.coin, items: items ? `, ${items}` : '' });
}

export function homesteadView(state: SimState, who: number): HomesteadView {
  const hs = state.homestead;
  if (!hs.deed) return { show: false, onLand: false, ahead: null, options: [], built: [] };
  const t = tileAhead(state, who);
  const s = HS.site;
  const onLand = !!t && t.tx >= s.x && t.ty >= s.y && t.tx < s.x + s.w && t.ty < s.y + s.h;
  const options: BuildOption[] = [];
  for (const kind of HOME_KINDS) {
    const def = HS.kinds[kind];
    const have = hs.built.filter((b) => b.kind === kind).length;
    // A workshop is offered once per station not yet built; the rest once.
    const stations =
      kind === 'workshop'
        ? HS.stations.filter((st) => !hs.built.some((b) => b.station === st))
        : [''];
    if (have >= def.max) continue;
    for (const st of stations) {
      options.push({
        kind,
        label: st ? (S.stations[st] ?? st) : S.kinds[kind],
        have: fill(S.count, { have, max: def.max }),
        cost: costText(def.tiers[0]!),
        station: st,
        why: t ? whyNotBuild(state, who, kind, t.tx, t.ty, st || undefined) : 'site',
      });
    }
  }
  const built: BuiltRow[] = hs.built.map((b) => {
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

/** The line a homestead event gets on screen, or null. */
export function homesteadToast(state: SimState, e: SimEvent, who: number): string | null {
  if (e.type === 'deedGiven') return e.who === who ? S.line.deed : null;
  if (e.type === 'homeDenied')
    return e.who === who ? (S.denied[e.why] ?? S.denied.blocked ?? '') : null;
  if (e.type === 'homeBuilt' && e.who === who) {
    const b = state.homestead.built.find((x) => x.id === e.id);
    const name = b?.station ? (S.stations[b.station] ?? '') : S.kinds[e.kind as HomeKind];
    return e.tier === 1 ? fill(S.line.built, { name }) : fill(S.line.raised, { name, n: e.tier });
  }
  return null;
}
