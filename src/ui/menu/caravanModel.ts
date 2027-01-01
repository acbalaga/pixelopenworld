import { CARAVANS as C, CARAVAN_TOWNS } from '../../content/balance/caravans';
import { CARAVAN_STRINGS as S } from '../../content/strings/caravans';
import { itemName } from '../../content/items/name';
import { fill } from '../../shared/text';
import {
  endSlots,
  endsOf,
  payFor,
  roadTicks,
  shortagesOf,
  townEnd,
  townOf,
  wantOf,
  WHATEVER,
  whyNotCaravan,
  whyNotEnd,
  type CaravanLoad,
} from '../../sim/automation/caravan';
import { placesUsed } from '../../sim/automation/routine';
import { workerSlots } from '../../sim/automation/workers';
import type { Routine } from '../../sim/automationState';
import { stackSize } from '../../sim/items';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import { caravanFix, denied, endName, routeText } from './caravanWords';

/** The Caravans page of the Routines tab (POW-M11-09): what is on the road, what each town is short of, and
 * the steps of sending one. Pure. */

/** Sim ticks to whole real minutes, at least one. */
const minutes = (ticks: number): number => Math.max(1, Math.ceil(ticks / 1800));

const listOf = (stacks: readonly { item: string; qty: number }[]): string => {
  const sums = new Map<string, number>();
  for (const s of stacks) sums.set(s.item, (sums.get(s.item) ?? 0) + s.qty);
  return [...sums]
    .map(([item, n]) => (n > 1 ? `${itemName(item)} (${n})` : itemName(item)))
    .join(', ');
};

export interface CaravanRow {
  id: number;
  who: string;
  route: string;
  where: string;
  takes: string;
  cart: string;
  earned: string;
  /** What gets it going again, or null. */
  fix: string | null;
}

const rowOf = (state: SimState, r: Routine): CaravanRow => {
  const t = r.trip!;
  const ends = { from: endName(t.from), to: endName(t.to) };
  const m = minutes(t.left);
  const place =
    t.leg === 'out'
      ? fill(S.out, { ...ends, m })
      : t.leg === 'back'
        ? fill(S.back, { ...ends, m })
        : r.reason === 'load' || r.reason === 'short'
          ? S.waiting[r.reason]
          : fill(r.reason === 'enough' ? S.enough : S.home, ends);
  const any = t.load.some((l) => l.item === WHATEVER);
  return {
    id: r.id,
    who: state.automation.workers.find((w) => w.id === r.worker)?.name ?? '',
    route: routeText(t),
    where: place,
    takes: fill(S.takes, {
      list: any ? S.whatever.toLowerCase() : listOf(t.load.map((l) => ({ ...l, qty: l.qty || 1 }))),
    }),
    cart: t.cart.length > 0 ? fill(S.cart, { list: listOf(t.cart) }) : S.empty,
    earned: fill(townOf(t.to) ? S.earned : S.carried, { trips: t.trips, coin: t.earned }),
    fix: caravanFix(t, r.reason),
  };
};

export interface CaravansView {
  rows: CaravanRow[];
  /** Hands that can be sent. */
  hands: { id: number; name: string }[];
  /** Why no caravan can be sent at all now, in words, or null. */
  why: string | null;
  towns: { name: string; lines: string[]; why: string | null }[];
}

export function caravansView(state: SimState, who: number): CaravansView {
  const a = state.automation;
  const hands = a.workers
    .filter((w) => w.kind === 'hand' && !w.role && !a.routines.some((r) => r.worker === w.id))
    .map((w) => ({ id: w.id, name: w.name }));
  const why =
    pointsOf(state, who, 'skill.bartering') < C.bartering
      ? 'bartering'
      : hands.length === 0
        ? 'worker'
        : placesUsed(state) >= workerSlots(state, who)
          ? 'slots'
          : null;
  return {
    rows: a.routines.filter((r) => r.trip).map((r) => rowOf(state, r)),
    hands,
    why: why && denied(why),
    towns: CARAVAN_TOWNS.map(({ region }) => {
      const no = whyNotEnd(state, who, townEnd(region));
      return {
        name: endName(townEnd(region)),
        // What a town is short of is heard from the people there, once they know you.
        lines: no
          ? []
          : shortagesOf(state, region).map((item) =>
              fill(S.price, {
                item: itemName(item),
                coin: payFor(state, who, item, state.worldTick),
                n: wantOf(state, region, item),
              }),
            ),
        why: no && denied(no),
      };
    }),
  };
}

/** The page is offered once there is a hand to send, or a caravan out. */
export const caravansShown = (state: SimState): boolean =>
  state.automation.workers.some((w) => w.kind === 'hand' && !w.role);

/** A caravan being put together. */
export interface CaravanDraft {
  worker?: number;
  from?: string;
  to?: string;
  load: CaravanLoad;
}

export interface EndChoice {
  end: string;
  label: string;
  why: string | null;
}

export function endChoices(state: SimState, who: number, from?: string): EndChoice[] {
  return endsOf(state)
    .filter((e) => e !== from)
    .map((end) => {
      const no = whyNotEnd(state, who, end);
      return { end, label: endName(end), why: no && denied(no) };
    })
    .sort((a, b) => Number(a.why !== null) - Number(b.why !== null));
}

export interface LoadChoice {
  item: string;
  label: string;
  /** How many are on the list now. */
  on: number;
  /** What one tap adds or takes off: a stack, or everything a town will buy. */
  step: number;
  most: number;
}

/** What can go on the load list for a route: what the town is short of, or what is in the store. */
export function loadChoices(state: SimState, who: number, d: CaravanDraft): LoadChoice[] {
  const on = (item: string): number => d.load.find((l) => l.item === item)?.qty ?? 0;
  const region = townOf(d.to ?? '');
  if (region !== null) {
    const row = (item: string, label: string): LoadChoice => ({
      ...{ item, label },
      ...{ on: on(item), step: 1, most: 1 },
    });
    return [
      row(WHATEVER, S.whatever),
      ...shortagesOf(state, region).map((item) =>
        row(
          item,
          fill(S.price, {
            item: itemName(item),
            coin: payFor(state, who, item, state.worldTick),
            n: wantOf(state, region, item),
          }),
        ),
      ),
    ];
  }
  const held = new Map<string, number>();
  for (const s of endSlots(state, who, d.from ?? '') ?? [])
    if (s) held.set(s.item, (held.get(s.item) ?? 0) + s.qty);
  return [...held]
    .map(([item, n]) => ({
      item,
      label: itemName(item),
      on: on(item),
      step: Math.max(1, stackSize(item)),
      most: n,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** The load list after a tap: a step more or fewer of one thing. */
export function changeLoad(load: CaravanLoad, c: LoadChoice, by: 1 | -1): CaravanLoad {
  const rest = load.filter((l) => l.item !== c.item);
  const whole = Math.ceil(c.on / c.step) * c.step;
  const qty = by > 0 ? Math.min(c.most, c.on + c.step) : Math.max(0, whole - c.step);
  return qty > 0 ? [...rest, { item: c.item, qty }] : rest;
}

/** Why what is put together cannot set out yet, in words, or null. */
export function draftWhy(state: SimState, who: number, d: CaravanDraft): string | null {
  if (d.worker === undefined || !d.from || !d.to) return denied('load');
  const why = whyNotCaravan(state, who, d.worker, d.from, d.to, d.load);
  return why && denied(why);
}

/** A word on the road: what is never sold, and how long it takes. */
export function roadNote(d: CaravanDraft): string {
  const m = minutes(roadTicks(d.from ?? '', d.to ?? ''));
  return fill(townOf(d.to ?? '') ? S.note : S.noteFar, { m });
}
