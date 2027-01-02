import { ACTIVITIES } from '../../content/automation/activities';
import { AUTOMATION as A, WORKERS as W } from '../../content/balance/automation';
import { ROUTINES_STRINGS as R } from '../../content/strings/routines';
import { ITEMS } from '../../content/items';
import { RECIPES } from '../../content/items/recipes';
import { SKILLS } from '../../content/skills';
import { TAMEABLES } from '../../content/taming';
import { CLAIMS } from '../../content/world/claims';
import { CLAIM_STRINGS } from '../../content/strings/claims';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { proofOf, recOf } from '../../sim/automation/rate';
import { placesUsed, ratePct, whyNotRoutine, type Refusal } from '../../sim/automation/routine';
import { capTicks } from '../../sim/settle';
import { upgradeCost, workerCanDo, workerOf, workerSlots } from '../../sim/automation/workers';
import type { Routine, Worker } from '../../sim/automationState';
import { DAY_TICKS, dayIndex } from '../../sim/time';
import { claimAt, usedAt } from '../../sim/automation/crate';
import { held, storeOf } from '../../sim/automation/places';
import { stationOf } from '../../sim/crafting';
import { getComp } from '../../sim/kernel/entities';
import { pointsOf } from '../../sim/skills';
import { stoneName } from '../../sim/waystoneAt';
import { fill } from '../../shared/text';
import { caravanFix, routeText } from './caravanWords';
import { itemName } from './recipeModel';
import type { SimState } from '../../sim/state';

/** The name of an activity's subject in words: the item a recipe makes, or the kind of node. */
export function activityLabel(key: string): string {
  const makes = key.startsWith('craft:') ? RECIPES[key.slice(6)]?.result : undefined;
  if (makes) return itemName(makes);
  const last = key.split(/[:.]/).pop() ?? key;
  const text = last.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The whole job in words: "Gather: Copper vein". */
export const jobLabel = (key: string): string =>
  fill(R.jobs[key.split(':')[0]!] ?? '{what}', { what: activityLabel(key) });

export interface WorkerCard {
  id: number;
  name: string;
  kind: string;
  level: string;
  clerk: boolean;
  routine: null | {
    id: number;
    what: string;
    where: string;
    /** A caravan's route, in place of what and where. */
    road?: string;
    perHour: string;
    status: string;
    /** How to get it going again, or null. */
    fix: string | null;
    /** What a claim's crate holds, in words, or null. */
    holds: string | null;
    /** What the bag has for it, while the player stands at its crate: the slot it is in. */
    supply: { place: string; slot: number; label: string } | null;
  };
  paid: string;
  /** The wage button: how many days it buys now, or why it buys none. Null for no wages. */
  pay: { days: number; label: string; why: string | null } | null;
  upgrade: { cost: string; can: boolean } | null;
  /** The worker stands idle for want of something the player can do. */
  stuck: boolean;
  /** What sending this one away is called, for a companion or a hand with no work, or null. */
  leave: string | null;
}

/** A place in words: a claim by the name it is sold under, or the part of the homestead. */
const where = (place: string): string => {
  if (place.startsWith('claim:')) return claimName(place.slice(6));
  const at = place.lastIndexOf(':');
  const stone = stoneName(UNWRITTEN, place.slice(0, Math.max(0, at)));
  // A part of an outpost (POW-M11-06B): its plots, its pen or its workshop.
  return stone
    ? fill(R.atOutpost[place.slice(at + 1)] ?? '{name}', { name: stone })
    : (R.places[place] ?? place);
};

/** In-game days as real hours, for wages. */
const dayHours = DAY_TICKS / A.hourTicks;

/** The coin and days a tap on Pay would come to: as far ahead as allowed, or as the purse goes. */
function payOf(state: SimState, who: number, w: Worker): WorkerCard['pay'] {
  if (w.kind !== 'hand' || w.role === 'clerk') return null;
  const wage = W.wage.hand;
  const left = Math.max(0, w.paidDay - dayIndex(state.worldTick) + 1);
  const room = W.wage.daysAhead - left;
  const coin = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  const days = Math.max(0, Math.min(room, Math.floor(coin / wage)));
  const shown = Math.max(1, days);
  const label = fill(shown === 1 ? R.payDay : R.pay, { n: shown, coin: shown * wage });
  const why = room <= 0 ? R.payFull : days < 1 ? fill(R.payShort, { coin: wage }) : null;
  return { days, label, why };
}

/** What gets a stopped worker going again, in words, or null while nothing is wrong. */
export function fixOf(r: Routine): string | null {
  if (r.trip) return r.state === 'unpaid' ? R.fix.pay : caravanFix(r.trip, r.reason);
  const claim = r.place.startsWith('claim:');
  const far = r.place.startsWith('o.');
  const store = far ? R.fix.farStore : R.fix.store;
  const say = (t: string, what = ''): string => fill(t, { what, place: where(r.place) });
  switch (r.state) {
    case 'waitingInputs':
      return say(claim ? R.fix.crate : store, reasonText(r.reason));
    case 'noFuel':
      return say(claim ? R.fix.crate : store, itemName(W.golem.fuelItem));
    case 'storageFull':
      return say(claim ? R.fix.crateFull : far ? R.fix.farFull : R.fix.storeFull);
    case 'unpaid':
      return R.fix.pay;
    default:
      return null;
  }
}

/** What a worker stopped for, if the bag holds it and its crate is at hand. */
function supplyOf(
  state: SimState,
  who: number,
  r: Routine,
): NonNullable<WorkerCard['routine']>['supply'] {
  const want = r.state === 'noFuel' ? W.golem.fuelItem : r.state === 'waitingInputs' && r.reason;
  if (!want || r.place !== `claim:${claimAt(state, who)}`) return null;
  const slots = getComp(state.entities, who, 'inventory')?.slots ?? [];
  const slot = slots.findIndex((s) =>
    want.startsWith('tool:')
      ? ITEMS[s?.item ?? '']?.tool?.kind === want.slice(5)
      : s?.item === want,
  );
  const s = slots[slot];
  return s ? { place: r.place, slot, label: fill(R.supply, { what: stackLabel(s) }) } : null;
}

/** "Pay everyone, 80 coin": what it takes to have every hand paid as far ahead as they go. */
function payAllOf(state: SimState, who: number): string | null {
  const today = dayIndex(state.worldTick);
  const hands = state.automation.workers.filter((w) => w.kind === 'hand' && w.role !== 'clerk');
  const days = hands.map((w) => W.wage.daysAhead - Math.max(0, w.paidDay - today + 1));
  const coin = days.reduce((a, b) => a + b, 0) * W.wage.hand;
  const purse = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  const pays = Math.min(coin, Math.floor(purse / W.wage.hand) * W.wage.hand);
  return hands.length > 1 && pays > 0 ? fill(R.payAll, { coin: pays }) : null;
}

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
  /** Paying every hand ahead at once, with two or more to pay (POW-M12-35). */
  payAll: string | null;
  /** Companions in the stable that could be put to work (POW-M8-29). */
  idle: { id: number; name: string; note: string }[];
}

export interface CrateView {
  /** The place name, `claim:<id>`, the command sends. */
  place: string;
  title: string;
  /** There is something in it that nobody working here uses up. */
  spare: boolean;
  /** Stacks in the crate, each with the crate slot it is taken out of. */
  stored: { slot: number; label: string }[];
  /** Stacks in the bag, each with the bag slot it is put in from. What a worker can use comes first. */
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

/** What a worker can use: a tool, a creature's food, or a golem's fuel. */
const FOODS = new Set(Object.values(TAMEABLES).map((t) => t.food));
const helps = (item: string): boolean =>
  !!ITEMS[item]?.tool || FOODS.has(item) || item === W.golem.fuelItem;

/** The crate of the claim the avatar stands in, with what it and the bag hold. Pure. */
export function crateOf(state: SimState, who: number): CrateView | null {
  const id = claimAt(state, who);
  const inv = getComp(state.entities, who, 'inventory');
  if (!id || !inv) return null;
  const crate = storeOf(state, who, `claim:${id}`) ?? [];
  const list = (slots: readonly ({ item: string; qty: number } | null)[]) =>
    slots.flatMap((st, slot) => (st ? [{ slot, label: stackLabel(st) }] : []));
  const first = (slot: number): number => Number(helps(inv.slots[slot]!.item));
  return {
    place: `claim:${id}`,
    title: fill(R.crateTitle, { claim: claimName(id) }),
    spare: crate.some((st) => st && !usedAt(state, `claim:${id}`, st.item)),
    stored: list(crate),
    bag: list(inv.slots).sort((a, b) => first(b.slot) - first(a.slot)),
  };
}

/** A stop reason in words: a tool kind, an item's name, or nothing. */
function reasonText(reason: string | undefined): string {
  if (!reason) return '';
  if (reason.startsWith('tool:')) {
    const tool = reason.slice(5);
    return fill(/^[aeiou]/.test(tool) ? R.toolWordAn : R.toolWord, { tool });
  }
  if (reason.startsWith('item.')) return itemName(reason);
  return reason.replace(/_/g, ' ');
}

/** Hours in words: whole hours, or one decimal place under ten. */
export const hoursText = (h: number): string =>
  h >= 10 || Number.isInteger(h) ? String(Math.round(h)) : h.toFixed(1);

/** The offline cap bar from the last time away (ms, or null when none this session). Pure. */
export function capBarOf(capHours: number, awayMs: number | null): RoutinesView['capBar'] {
  const label = fill(R.capBar, { h: capHours });
  if (awayMs === null || awayMs <= 0) return { pct: 0, label, text: null };
  const hours = awayMs / 3_600_000;
  const pct = Math.min(100, Math.round((hours / capHours) * 100));
  const text = fill(hours >= capHours ? R.capLastFull : R.capLast, {
    a: hoursText(hours),
    h: capHours,
  });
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
    needs.push(fill(R.golemRank, { n: W.golem.tinkering }));
  if (needs.length > 0) return { why: fill(R.golemNeeds, { what: listText(needs) }) };
  if (stationOf(state, who)?.craft !== 'tinkering') return { why: R.golemBench };
  return { why: null };
}

/** "a", "a and b", "a, b and c". */
export const listText = (xs: readonly string[]): string =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

/** What is in a claim's crate, in a few words, or null for another place or an empty crate. */
function holdsOf(state: SimState, who: number, place: string): string | null {
  if (!place.startsWith('claim:')) return null;
  const sums = new Map<string, number>();
  for (const s of storeOf(state, who, place) ?? [])
    if (s) sums.set(s.item, (sums.get(s.item) ?? 0) + s.qty);
  if (sums.size === 0) return null;
  const list = [...sums].map(([item, qty]) => stackLabel({ item, qty })).join(', ');
  return fill(R.crateHolds, { list });
}

/** Companions that can gather, are not out, and are not at work yet. */
export function idleCompanions(state: SimState): RoutinesView['idle'] {
  return state.taming.owned.flatMap((c) => {
    const def = TAMEABLES[c.kind];
    if (!def?.roles.includes('gather') || state.taming.active === c.id) return [];
    if (state.automation.workers.some((w) => w.companion === c.id)) return [];
    const what = (def.gathers ?? []).map((g) => (SKILLS[`skill.${g}`]?.name ?? g).toLowerCase());
    return [{ id: c.id, name: c.name, note: fill(R.enlistNote, { what: listText(what) }) }];
  });
}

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
      // A craft's rate counts crafts. What the player sees is what comes of them.
      const makes = RECIPES[r.activity.slice('craft:'.length)]?.qty ?? 1;
      const per = Math.floor(
        (recOf(state, r.activity).rate * ratePct(state, who, r) * makes) / 100 / 1000,
      );
      const stat = R.status[r.state];
      routine = {
        id: r.id,
        what: activityLabel(r.activity),
        where: where(r.place),
        ...(r.trip ? { road: routeText(r.trip) } : {}),
        perHour: r.trip ? R.caravanNote : fill(R.perHour, { n: per }),
        status:
          r.trip && r.state === 'waitingInputs'
            ? R.caravanWaits
            : fill(stat, { why: reasonText(r.reason) }),
        fix: fixOf(r),
        holds: holdsOf(state, who, r.place),
        supply: supplyOf(state, who, r),
      };
    }
    const left = w.paidDay - today + 1;
    const cost = upgradeCost(w);
    const pay = payOf(state, who, w);
    return {
      id: w.id,
      name: w.name,
      kind: R.kinds[w.kind],
      level: fill(R.level, { n: w.level }),
      clerk: w.role === 'clerk',
      routine,
      paid:
        pay === null
          ? ''
          : left > 0
            ? fill(R.paidTo, { h: hoursText(left * dayHours) })
            : R.unpaidNow,
      pay,
      upgrade: cost
        ? {
            cost:
              cost.coin !== undefined
                ? `${cost.coin} coin`
                : `${cost.qty} ${itemName(cost.item ?? '')}`,
            can:
              cost.coin !== undefined
                ? (getComp(state.entities, who, 'avatar')?.coin ?? 0) >= cost.coin
                : held(getComp(state.entities, who, 'inventory')?.slots ?? [], cost.item ?? '') >=
                  (cost.qty ?? 0),
          }
        : null,
      stuck: r !== null && fixOf(r) !== null,
      leave: r !== null || w.kind === 'golem' ? null : w.kind === 'hand' ? R.letHandGo : R.letGo,
    };
  });
  // Whoever needs the player comes first, then those at work, then the ones waiting.
  const rank = (c: WorkerCard): number => (c.stuck ? 0 : c.clerk ? 3 : c.routine ? 2 : 1);
  cards.sort((a, b) => rank(a) - rank(b) || a.id - b.id);
  return {
    slots: fill(R.slots, { used: placesUsed(state), total: workerSlots(state, who) }),
    cap: fill(R.capNote, { h: capTicks(state) / A.hourTicks }),
    capBar: capBarOf(capTicks(state) / A.hourTicks, awayMs),
    golem: golemOf(state, who),
    crate: crateOf(state, who),
    cards,
    payAll: payAllOf(state, who),
    idle: idleCompanions(state),
  };
}

export interface Choice {
  activity: string;
  label: string;
  /** The words for what is missing, or null when it can be started. */
  missing: string | null;
  places: { place: string; label: string }[];
}

/** The most jobs the "Not yet" list names: the nearest to being ready. */
const NOT_YET = 12;

const missingText = (state: SimState, why: Refusal, key: string): string => {
  const base: string = R.why[why];
  if (why !== 'proof') return base;
  return fill(base, { n: proofLeft(state, key) });
};
const proofLeft = (state: SimState, key: string): number =>
  Math.max(0, (ACTIVITIES[key]?.proof.count ?? 0) - proofOf(state, key));

/**
 * The work this worker could be given: what is ready first, by name, then what is not, nearest
 * first, with what stops it (POW-M8-29). A job no player has begun by hand is left out: with every
 * recipe in the game listed, the ready ones could not be found.
 */
export function choicesFor(state: SimState, who: number, workerId: number): Choice[] {
  const ready: Choice[] = [];
  const later: { c: Choice; left: number }[] = [];
  for (const def of Object.values(ACTIVITIES)) {
    const places: Choice['places'] = [];
    if (def.place === 'claim')
      for (const id of Object.keys(state.automation.claims))
        places.push({ place: `claim:${id}`, label: where(`claim:${id}`) });
    else
      for (const place of [
        def.place,
        ...(def.place.startsWith('homestead:')
          ? state.homestead.claims.map((c) => def.place.replace('homestead', c.id))
          : []),
      ])
        places.push({ place, label: where(place) });
    const why = (p: string): Refusal | null => whyNotRoutine(state, who, def.key, workerId, p);
    const fits = places.filter((p) => why(p.place) === null);
    const label = jobLabel(def.key);
    if (fits.length > 0) {
      ready.push({ activity: def.key, label, missing: null, places: fits });
      continue;
    }
    // The refusal nearest to a yes speaks: another claim may be the one that does not fit.
    const no = places.map((p) => why(p.place)).find((w) => w && w !== 'place') ?? 'place';
    // A worker that cannot do it at all is not offered it, and a low rank is said by skill.
    if (no === 'worker' || no === 'activity' || no === 'rank') continue;
    if (no === 'proof' && proofOf(state, def.key) === 0) continue;
    const c = { activity: def.key, label, missing: missingText(state, no, def.key), places: [] };
    later.push({ c, left: no === 'proof' ? proofLeft(state, def.key) : 0 });
  }
  ready.sort((a, b) => a.label.localeCompare(b.label));
  later.sort((a, b) => a.left - b.left || a.c.label.localeCompare(b.c.label));
  return [...ready, ...later.slice(0, NOT_YET).map((x) => x.c)];
}

/** Skills begun but not yet at the rank that opens Routines, nearest first, in words. */
export function rankGaps(state: SimState, who: number, workerId: number): string[] {
  const w = workerOf(state, workerId);
  if (!w) return [];
  const need = A.tiers[0]!.from;
  const skills = new Set(
    Object.values(ACTIVITIES)
      .filter((d) => d.key !== 'sell' && workerCanDo(w, d.key))
      .map((d) => d.skill),
  );
  return [...skills]
    .map((id) => ({ id, have: pointsOf(state, who, id) }))
    .filter((s) => s.have > 0 && s.have < need)
    .sort((a, b) => b.have - a.have)
    .map((s) => fill(R.rankOf, { skill: SKILLS[s.id]?.name ?? s.id, have: s.have, need }));
}
