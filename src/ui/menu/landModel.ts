import { AUTOMATION as A, WORKERS as W } from '../../content/balance/automation';
import {
  HOME_KINDS,
  HOMESTEAD as HS,
  type HomeCost,
  type HomeKind,
} from '../../content/balance/housing';
import { itemName } from '../../content/items/name';
import { HOMESTEAD_STRINGS as H } from '../../content/strings/homestead';
import { LAND_STRINGS as S } from '../../content/strings/land';
import { fill } from '../../shared/text';
import {
  costOf,
  footprint,
  heldFor,
  spotFor,
  stableSlots,
  totalCoin,
  underfoot,
  whyNotBuild,
  whyNotUpgrade,
  type Built,
  type Planned,
} from '../../sim/homestead';
import {
  bestStation,
  canTakeDown,
  standingOn,
  whyNotMove,
  whyNotPlan,
  whyNotTakeDown,
} from '../../sim/homeWorks';
import { getComp } from '../../sim/kernel/entities';
import { workPlace, type Rect, type Site } from '../../sim/sites';
import type { SimState } from '../../sim/state';
import { maxCompanions } from '../../sim/taming';
import { structureName } from './ownMarks';

/**
 * What the page of a piece of the player's land shows (POW-M12-35): the land from above, what stands and
 * what is planned on it, what to do next and why, and what the plan comes to. Pure.
 */

const words = (why: string | null): string | null =>
  why ? (H.denied[why] ?? H.denied.blocked!) : null;

export function costText(c: HomeCost): string {
  const items = Object.entries(c.items).map(([i, n]) => `, ${n} ${itemName(i)}`);
  return fill(S.cost, { coin: c.coin, items: items.join('') });
}

/** What a structure gives at a tier, in a line. */
export function givesText(on: Site, kind: HomeKind, tier: number): string {
  const n = kind === 'store' ? HS.tierStoreSlots[tier - 1] : HS.tierStableSlots[tier - 1];
  if (kind === 'store' && on.claim) return fill(S.givesFarStore, { n: n ?? 0 });
  return fill(S.gives[kind][tier - 1] ?? '', { n: n ?? 0, h: A.offline.capHours[tier - 1] ?? 0 });
}

// ---- What can be placed ----

export interface Placing {
  kind: HomeKind;
  station?: string;
}

export interface KindChip {
  kind: HomeKind;
  label: string;
  /** No more of it fits on this land, built and planned. */
  full: boolean;
}

const plansOn = (state: SimState, on: Site): Planned[] =>
  (state.homestead.plan ?? []).filter((p) => p.site === on.id);

export function kindChips(state: SimState, on: Site): KindChip[] {
  const all = [...on.built, ...plansOn(state, on)];
  return HOME_KINDS.filter((k) => on.most[k] > 0).map((kind) => {
    const have = all.filter((b) => b.kind === kind).length;
    const max = on.most[kind];
    return { kind, label: fill(S.have, { label: H.kinds[kind], have, max }), full: have >= max };
  });
}

/** The stations a workshop can still be built with here. */
export function stationsLeft(state: SimState, on: Site): { id: string; name: string }[] {
  const all = [...on.built, ...plansOn(state, on)];
  return HS.stations
    .filter((id) => !all.some((b) => b.station === id))
    .map((id) => ({ id, name: H.stations[id] ?? id }));
}

export interface Ghost extends Rect {
  /** Why it cannot be planned there, and why not built there now, or null. */
  plan: string | null;
  build: string | null;
  cost: string;
  gives: string;
}

/** Something about to be placed at a tile, and whether it can be. */
export function ghostAt(
  state: SimState,
  who: number,
  on: Site,
  p: Placing,
  x: number,
  y: number,
): Ghost {
  const here = standingOn(state, who)?.id === on.id;
  return {
    ...footprint({ kind: p.kind, ...spotFor(p.kind, x, y) }),
    plan: words(whyNotPlan(state, on, p.kind, x, y, p.station)),
    build: here ? words(whyNotBuild(state, who, p.kind, x, y, p.station)) : H.denied.stand!,
    cost: costText(costOf(p.kind, 1)!),
    gives: givesText(on, p.kind, 1),
  };
}

/** A structure about to be moved to a tile, and why it cannot be, or null. */
export const movedTo = (
  state: SimState,
  who: number,
  b: Built,
  x: number,
  y: number,
): Rect & { why: string | null } => ({
  ...footprint({ kind: b.kind, x, y }),
  why: words(whyNotMove(state, who, b.id, x, y)),
});

/** The spot nearest to a tile where something fits, off the player's feet, or the tile itself if none does. */
export function nearestFit(
  state: SimState,
  who: number,
  on: Site,
  p: Placing,
  from: { x: number; y: number },
): { x: number; y: number } {
  const { area } = on;
  let best = from;
  let d = Infinity;
  for (let y = area.y; y < area.y + area.h; y++)
    for (let x = area.x; x < area.x + area.w; x++) {
      const to = Math.abs(x - from.x) + Math.abs(y - from.y);
      if (to >= d || underfoot(state, who, p.kind, x, y)) continue;
      if (whyNotPlan(state, on, p.kind, x, y, p.station) === null) {
        best = { x, y };
        d = to;
      }
    }
  return best;
}

// ---- What stands ----

export interface BuiltCard {
  id: number;
  name: string;
  tier: string;
  /** What the next tier gives and costs, or null at the top. */
  raise: { label: string; gives: string; cost: string; why: string | null } | null;
  /** Why it cannot be moved now, or null. Undefined for one that never moves. */
  move?: string | null;
  /** Why it cannot be taken down now, or null, and what that loses. Undefined for one that stays. */
  down?: { why: string | null; note: string };
  /** Who works there, in words, or ''. */
  works: string;
}

export function builtCard(state: SimState, who: number, on: Site, b: Built): BuiltCard {
  const next = costOf(b.kind, b.tier + 1);
  const n = b.tier + 1;
  const note = fill(S.takeDownNote, { coin: totalCoin(b) });
  const { workers, routines } = state.automation;
  const names = routines
    .filter((r) => r.place === workPlace(on.id, b.kind))
    .flatMap((r) => workers.find((w) => w.id === r.worker)?.name ?? []);
  return {
    id: b.id,
    name: structureName(b),
    tier: fill(S.tier, { n: b.tier }),
    raise: next && {
      label: fill(S.raise, { n }),
      gives: fill(S.raiseGives, { n, what: givesText(on, b.kind, n) }),
      cost: costText(next),
      why: words(whyNotUpgrade(state, who, b.id)),
    },
    ...(b.kind === 'waystone' ? {} : { move: words(whyNotMove(state, who, b.id, b.x, b.y)) }),
    ...(canTakeDown(b.kind)
      ? {
          down: {
            why: words(whyNotTakeDown(state, who, b.id)),
            note: b.kind === 'pen' ? `${note} ${S.takeDownPen}` : note,
          },
        }
      : {}),
    works: names.length > 0 ? fill(S.worksHere, { names: names.join(', ') }) : '',
  };
}

export interface BuiltRow {
  key: string;
  /** The structure a tap opens: of a group of plots, the first. */
  id: number;
  label: string;
  sub: string;
}

/** What stands on the land, in a line each. Plots of one tier share a line. */
export function builtRows(on: Site): BuiltRow[] {
  const rows: BuiltRow[] = [];
  for (let t = 1; t <= 3; t++) {
    const plots = on.built.filter((b) => b.kind === 'plot' && b.tier === t);
    if (plots.length > 0)
      rows.push({
        key: `plots-${t}`,
        id: plots[0]!.id,
        label: plots.length === 1 ? H.kinds.plot : fill(S.group, { n: plots.length, t }),
        sub: plots.length === 1 ? fill(S.tier, { n: t }) : '',
      });
  }
  for (const b of on.built)
    if (b.kind !== 'plot')
      rows.push({
        key: `b-${b.id}`,
        id: b.id,
        label: structureName(b),
        sub: fill(S.tier, { n: b.tier }),
      });
  return rows;
}

// ---- The plan ----

export interface PlanRow {
  key: string;
  at: Planned;
  label: string;
  cost: string;
  /** Why it cannot be built now, or null. */
  why: string | null;
}

export interface Need {
  text: string;
  met: boolean;
}

export interface PlanView {
  rows: PlanRow[];
  /** What it all takes, against what there is. */
  needs: Need[];
}

export function planView(state: SimState, who: number, on: Site): PlanView {
  const plans = plansOn(state, on);
  const here = standingOn(state, who)?.id === on.id;
  const items = new Map<string, number>();
  let coin = 0;
  const rows = plans.map((p): PlanRow => {
    const cost = costOf(p.kind, 1)!;
    coin += cost.coin;
    for (const [i, n] of Object.entries(cost.items)) items.set(i, (items.get(i) ?? 0) + n);
    return {
      key: `${p.x}-${p.y}`,
      at: p,
      label: structureName(p),
      cost: costText(cost),
      why: here ? words(whyNotBuild(state, who, p.kind, p.x, p.y, p.station)) : H.denied.stand!,
    };
  });
  const purse = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  const need = (what: string, have: number, n: number): Need => ({
    text: fill(S.need, { what, have: Math.min(have, n), need: n }),
    met: have >= n,
  });
  return {
    rows,
    needs:
      plans.length === 0
        ? []
        : [
            need(S.coin, purse, coin),
            ...[...items].map(([i, n]) => need(itemName(i), heldFor(state, who, on, i), n)),
          ],
  };
}

// ---- What to do next ----

export interface NextStep {
  key: string;
  label: string;
  why: string;
  cost: string;
  /** What a tap does: plans something new, or opens what stands to be raised. */
  place?: Placing;
  open?: number;
}

/** At most this many at once: a longer list is not advice. */
const NEXT_MAX = 3;

/** What changes the most for the player here, most first: what they lack, then what is worth raising. */
export function nextSteps(state: SimState, who: number, on: Site): NextStep[] {
  const out: NextStep[] = [];
  const all = [...on.built, ...plansOn(state, on)];
  const count = (kind: HomeKind): number => all.filter((b) => b.kind === kind).length;
  const free = (kind: HomeKind): boolean => on.most[kind] > count(kind);
  const add = (kind: HomeKind, why: string, station?: string): void => {
    out.push({
      key: `place-${kind}`,
      label: structureName({ kind, ...(station ? { station } : {}) }),
      why,
      cost: costText(costOf(kind, 1)!),
      place: { kind, ...(station ? { station } : {}) },
    });
  };
  const store = on.built.find((b) => b.kind === 'store');
  const perHand = A.farm.plotsPerWorker;
  if (free('waystone') && count('waystone') === 0) add('waystone', S.next.waystone);
  if (count('store') === 0)
    add(
      'store',
      on.claim ? givesText(on, 'store', 1) : fill(S.next.store, { n: HS.tierStoreSlots[0]! }),
    );
  if (store && !on.claim && store.tier < HS.kinds.store.tiers.length) {
    const to = store.tier + 1;
    out.push({
      key: 'raise-store',
      label: `${H.kinds.store}, ${fill(S.tier, { n: to }).toLowerCase()}`,
      why: fill(to === W.slots.storeTier ? S.next.storeWorker : S.next.storeHours, {
        h: A.offline.capHours[to - 1]!,
      }),
      cost: costText(costOf('store', to)!),
      open: store.id,
    });
  }
  if (count('plot') < perHand) add('plot', fill(S.next.plots, { n: perHand, have: count('plot') }));
  if (count('pen') === 0) add('pen', S.next.pen);
  if (count('workshop') === 0) {
    const st = bestStation(state, who);
    add('workshop', fill(S.next.workshop, { station: (H.stations[st] ?? '').toLowerCase() }), st);
  }
  if (free('stable') && state.taming.owned.length >= maxCompanions(state))
    add('stable', fill(S.next.stable, { n: HS.tierStableSlots[0]! - stableSlots(state) }));
  return out.slice(0, NEXT_MAX);
}
