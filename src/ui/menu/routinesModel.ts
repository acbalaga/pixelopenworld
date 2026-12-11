import { ACTIVITIES } from '../../content/automation/activities';
import { AUTOMATION as A, WORKERS as W } from '../../content/balance/automation';
import { ROUTINES_STRINGS as R } from '../../content/strings/routines';
import { CLAIMS } from '../../content/world/claims';
import { CLAIM_STRINGS } from '../../content/strings/claims';
import { proofOf, recOf } from '../../sim/automation/rate';
import { ratePct, whyNotRoutine, type Refusal } from '../../sim/automation/routine';
import { capTicks } from '../../sim/settle';
import { upgradeCost, workerSlots } from '../../sim/automation/workers';
import { dayIndex } from '../../sim/time';
import { claimAt } from '../../sim/automation/crate';
import { held, storeOf } from '../../sim/automation/places';
import { stationOf } from '../../sim/crafting';
import { getComp } from '../../sim/kernel/entities';
import { pointsOf } from '../../sim/skills';
import { itemName } from './recipeModel';
import type { SimState } from '../../sim/state';

/** The name of an activity in words: the last part of its key. */
export function activityLabel(key: string): string {
  const last = key.split(/[:.]/).pop() ?? key;
  const text = last.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface WorkerCard {
  id: number;
  name: string;
  kind: string;
  level: string;
  clerk: boolean;
  routine: null | { id: number; what: string; where: string; perHour: string; status: string };
  paid: string;
  canPay: boolean;
  upgrade: string | null;
}

const where = (place: string): string =>
  place.startsWith('claim:')
    ? (CLAIMS[place.slice(6)]?.id ?? place)
    : place.replace(/^homestead:/, '');

export interface RoutinesView {
  slots: string;
  cap: string;
  /** The offline cap as a bar (POW-M7-20): the last time away against the cap, 0 to 100. */
  capBar: { pct: number; label: string; text: string | null };
  /** Joining a golem: shown while the bag holds a golem part. `why` is null when it can be joined. */
  golem: null | { why: string | null };
  /** The crate of the claim the avatar stands in (POW-M7-20), or null outside every claim. */
  crate: CrateView | null;
  cards: WorkerCard[];
}

export interface CrateView {
  /** The place name, `claim:<id>`, the command sends. */
  place: string;
  title: string;
  /** Stacks in the crate, each with the crate slot it is taken out of. */
  stored: { slot: number; label: string }[];
  /** Stacks in the bag, each with the bag slot it is put in from. */
  bag: { slot: number; label: string }[];
}

/** A claim's own name, as Edda sells it. */
const claimName = (id: string): string => {
  const key = CLAIMS[id]?.name;
  return (key && CLAIM_STRINGS[key]) || id;
};

/** A stack in words: its name, and the count when there is more than one. */
const stackLabel = (st: { item: string; qty: number }): string =>
  st.qty > 1 ? `${itemName(st.item)} (${st.qty})` : itemName(st.item);

/** The crate of the claim the avatar stands in, with what it and the bag hold. Pure. */
export function crateOf(state: SimState, who: number): CrateView | null {
  const id = claimAt(state, who);
  const inv = getComp(state.entities, who, 'inventory');
  if (!id || !inv) return null;
  const crate = storeOf(state, who, `claim:${id}`) ?? [];
  const list = (slots: readonly ({ item: string; qty: number } | null)[]) =>
    slots.flatMap((st, slot) => (st ? [{ slot, label: stackLabel(st) }] : []));
  return {
    place: `claim:${id}`,
    title: R.crateTitle.replace('{claim}', claimName(id)),
    stored: list(crate),
    bag: list(inv.slots),
  };
}

/** A stop reason in words: a tool kind, an item's name, or nothing. */
function reasonText(reason: string | undefined): string {
  if (!reason) return '';
  if (reason.startsWith('tool:')) return R.toolWord.replace('{tool}', reason.slice(5));
  if (reason.startsWith('item.')) return itemName(reason);
  return reason.replace(/_/g, ' ');
}

/** Hours in words: whole hours, or one decimal place under ten. */
const hoursText = (h: number): string =>
  h >= 10 || Number.isInteger(h) ? String(Math.round(h)) : h.toFixed(1);

/** The offline cap bar from the last time away (ms, or null when none this session). Pure. */
export function capBarOf(capHours: number, awayMs: number | null): RoutinesView['capBar'] {
  const label = R.capBar.replace('{h}', String(capHours));
  if (awayMs === null || awayMs <= 0) return { pct: 0, label, text: null };
  const hours = awayMs / 3_600_000;
  const pct = Math.min(100, Math.round((hours / capHours) * 100));
  const text =
    hours >= capHours
      ? R.capLastFull.replace('{a}', hoursText(hours)).replace('{h}', String(capHours))
      : R.capLast.replace('{a}', hoursText(hours)).replace('{h}', String(capHours));
  return { pct, label, text };
}

/** Whether a golem can be joined here, and what is missing in words. Null while no part is held. */
export function golemOf(state: SimState, who: number): RoutinesView['golem'] {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return null;
  const missing = W.golemParts.filter((item) => held(inv.slots, item) < 1);
  if (missing.length === W.golemParts.length) return null;
  const needs: string[] = missing.map(itemName);
  if (pointsOf(state, who, 'skill.tinkering') < W.golem.tinkering)
    needs.push(R.golemRank.replace('{n}', String(W.golem.tinkering)));
  if (needs.length > 0) return { why: R.golemNeeds.replace('{what}', listText(needs)) };
  if (stationOf(state, who)?.craft !== 'tinkering') return { why: R.golemBench };
  return { why: null };
}

/** "a", "a and b", "a, b and c". */
const listText = (xs: readonly string[]): string =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

/** What the tab shows: one card per worker. Pure. `awayMs` is the last time away this session. */
export function routinesView(
  state: SimState,
  who: number,
  awayMs: number | null = null,
): RoutinesView {
  const au = state.automation;
  const today = dayIndex(state.worldTick);
  const cards = au.workers.map((w): WorkerCard => {
    const r = au.routines.find((x) => x.worker === w.id) ?? null;
    let routine: WorkerCard['routine'] = null;
    if (r) {
      const per = Math.floor((recOf(state, r.activity).rate * ratePct(state, who, r)) / 100 / 1000);
      const stat = R.status[r.state];
      routine = {
        id: r.id,
        what: activityLabel(r.activity),
        where: where(r.place),
        perHour: R.perHour.replace('{n}', String(per)),
        status: stat.replace('{why}', reasonText(r.reason)),
      };
    }
    const left = w.paidDay - today + 1;
    const cost = upgradeCost(w);
    return {
      id: w.id,
      name: w.name,
      kind: R.kinds[w.kind],
      level: R.level.replace('{n}', String(w.level)),
      clerk: w.role === 'clerk',
      routine,
      paid: w.kind !== 'hand' ? '' : left > 0 ? R.paidTo.replace('{n}', String(left)) : R.unpaidNow,
      canPay: w.kind === 'hand' && w.role !== 'clerk',
      upgrade: cost
        ? cost.coin !== undefined
          ? `${cost.coin} coin`
          : `${cost.qty} ${cost.item?.replace(/^item\./, '').replace(/_/g, ' ')}`
        : null,
    };
  });
  return {
    slots: R.slots
      .replace('{used}', String(au.routines.filter((r) => r.activity !== 'sell').length))
      .replace('{total}', String(workerSlots(state, who))),
    cap: R.capNote.replace('{h}', String(capTicks(state) / A.hourTicks)),
    capBar: capBarOf(capTicks(state) / A.hourTicks, awayMs),
    golem: golemOf(state, who),
    crate: crateOf(state, who),
    cards,
  };
}

export interface Choice {
  activity: string;
  label: string;
  /** The words for what is missing, or null when it can be started. */
  missing: string | null;
  places: { place: string; label: string }[];
}

const missingText = (state: SimState, why: Refusal, key: string): string => {
  const base: string = R.why[why];
  if (why !== 'proof') return base;
  const need = Math.max(0, (ACTIVITIES[key]?.proof.count ?? 0) - proofOf(state, key));
  return base.replace('{n}', String(need));
};

/** Every activity a worker could be offered, with what stops it. Places are those it could go to. */
export function choicesFor(state: SimState, who: number, workerId: number): Choice[] {
  const out: Choice[] = [];
  for (const def of Object.values(ACTIVITIES)) {
    const places: Choice['places'] = [];
    if (def.place === 'claim')
      for (const id of Object.keys(state.automation.claims))
        places.push({ place: `claim:${id}`, label: where(`claim:${id}`) });
    else places.push({ place: def.place, label: where(def.place) });
    const fits = places.filter(
      (p) => whyNotRoutine(state, who, def.key, workerId, p.place) === null,
    );
    let missing: string | null = null;
    if (fits.length === 0) {
      const first = places[0]?.place ?? '';
      const why = whyNotRoutine(state, who, def.key, workerId, first) ?? 'place';
      // A worker that cannot do it at all is not offered it.
      if (why === 'worker' || why === 'activity' || why === 'rank') continue;
      missing = missingText(state, why, def.key);
    }
    out.push({ activity: def.key, label: activityLabel(def.key), missing, places: fits });
  }
  return out;
}
