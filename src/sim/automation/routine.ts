import { AUTOMATION as A } from '../../content/balance/automation';
import { HOMESTEAD } from '../../content/balance/housing';
import { ITEMS } from '../../content/items';
import { ACTIVITIES, type ActivityDef } from '../../content/automation/activities';
import { getComp, type EntityId } from '../kernel/entities';
import { madeItems } from '../ledger';
import type { Routine, RoutineStop } from '../automationState';
import { addXpExact, pointsOf } from '../skills';
import type { SimState } from '../state';
import { IMPLS, workshopMakes } from './impls';
import { CLAIMS, claimKinds, claimRegion } from '../../content/world/claims';
import { RECIPES } from '../../content/items/recipes';
import { workerCanDo, workerGate, workerOf, workerSlots } from './workers';
import { siteOfPlace } from '../sites';
import { held, putAt, roomAt, storeOf, take } from './places';
import { advanceCaravan, callOff } from './caravan';
import { proofOf, rateOf, recOf, typicalQuality } from './rate';
import type { UnitPlan } from './types';

/**
 * Routines (POW-M7-02, design/06). A Routine is a worker repeating an activity at a place. It makes
 * a share of the player's measured manual rate, set by the skill's mastery tier. One function,
 * `advanceRoutine`, moves it over any span: an online step passes a short span at full efficiency,
 * offline settlement (M7-07) passes the whole gap at the offline efficiency. Output is exact
 * integer arithmetic with the fraction carried, so many short steps equal one long step.
 */

export interface Tier {
  index: number;
  rate: number;
  xp: number;
  cap: 1 | 2;
}

/** The tier a skill's points have reached, or null below Apprentice. Read live. */
export function tierOfPoints(points: number): Tier | null {
  let found: Tier | null = null;
  A.tiers.forEach((t, index) => {
    if (points >= t.from) found = { index, rate: t.rate, xp: t.xp, cap: t.cap };
  });
  return found;
}

/** The tier of the skill an activity trains, for this player. */
export function routineTier(state: SimState, who: EntityId, activity: string): Tier | null {
  const def = ACTIVITIES[activity];
  return def ? tierOfPoints(pointsOf(state, who, def.skill)) : null;
}

export { workerOf };

/** The output rate share of a Routine, in percent: the tier's, plus worker upgrades at Expert only. */
export function ratePct(state: SimState, who: EntityId, r: Routine): number {
  const t = routineTier(state, who, r.activity);
  if (!t) return 0;
  const w = workerOf(state, r.worker);
  const up = t.index === A.tiers.length - 1 ? (w?.level ?? 0) * A.upgradeRatePct : 0;
  return Math.min(A.expertMaxRate, t.rate + up);
}

/**
 * Worker places in use. The clerk at the stall does not take one: the Routines tab and the
 * integrity check never counted it, so counting it here refused every job once a clerk was hired
 * (POW-M8-29).
 */
export const placesUsed = (state: SimState): number =>
  state.automation.routines.filter((r) => r.activity !== 'sell').length;

/** Why a worker cannot start this activity at this place, as a short id, or null. */
export type Refusal =
  'activity' | 'rank' | 'proof' | 'rate' | 'worker' | 'slots' | 'place' | 'boss' | 'foe';

export function whyNotRoutine(
  state: SimState,
  who: EntityId,
  activity: string,
  workerId: number,
  place: string,
): Refusal | null {
  const def = ACTIVITIES[activity];
  if (!def) return 'activity';
  if (!routineTier(state, who, activity)) return 'rank';
  if (proofOf(state, activity) < def.proof.count) return 'proof';
  if (rateOf(state, activity) <= 0) return 'rate';
  const w = workerOf(state, workerId);
  if (!w || !workerCanDo(w, activity)) return 'worker';
  if (state.automation.routines.some((r) => r.worker === workerId)) return 'worker';
  if (placesUsed(state) >= workerSlots(state, who)) return 'slots';
  if (!placeFits(state, def, place)) return 'place';
  if (!bossSettled(state, who)) return 'boss';
  if (foeBars(state, place)) return 'foe';
  return null;
}

/** Plots built where a Routine works. */
const plotsBuilt = (state: SimState, place: string): number =>
  siteOfPlace(state, place)?.site.built.filter((b) => b.kind === 'plot').length ?? 0;

/** Does the place name suit the activity, and does it exist? */
export function placeFits(state: SimState, def: ActivityDef, place: string): boolean {
  if (def.place === 'claim') {
    const id = place.slice(6);
    // A claim is for the kind of node it holds (a shaft is not a grove).
    return (
      place.startsWith('claim:') &&
      !!state.automation.claims[id] &&
      // A shaft holds every ore of its levels (POW-M8-08 part C1).
      !!CLAIMS[id] &&
      claimKinds(CLAIMS[id]).includes(def.subject ?? '')
    );
  }
  if (def.place === 'stall') return place === 'stall' && state.shop.license;
  const at = siteOfPlace(state, place);
  const kind = def.place.slice('homestead:'.length);
  if (at?.kind !== kind || !at.site.built.some((b) => b.kind === kind)) return false;
  // At an outpost the work draws on a storehouse of its own (POW-M11-06B).
  if (at.site.claim && !at.site.built.some((b) => b.kind === 'store')) return false;
  // A craft needs the workshop that holds the recipe's station, in a land whose benches can make it.
  const rec = def.key.startsWith('craft:') ? RECIPES[def.key.slice(6)] : undefined;
  return !rec || workshopMakes(at.site, rec);
}

/** An outpost's work starts once the great foe of its kind of land has been settled. What runs goes on. */
export function foeBars(state: SimState, place: string): boolean {
  const land = siteOfPlace(state, place)?.site.claim?.land;
  return land !== undefined && !state.far?.foes?.[land]?.n;
}

/** The region boss is settled (the Hedge Warden, by a fight or any other route). */
export function bossSettled(state: SimState, who: EntityId): boolean {
  return !!getComp(state.entities, who, 'journal')?.flags.includes(HOMESTEAD.bossFlag);
}

/** Starts a Routine. Returns it, or the reason it cannot. */
export function startRoutine(
  state: SimState,
  who: EntityId,
  workerId: number,
  activity: string,
  place: string,
): Routine | Refusal {
  const why = whyNotRoutine(state, who, activity, workerId, place);
  if (why) return why;
  const a = state.automation;
  const r: Routine = {
    id: a.next++,
    worker: workerId,
    activity,
    place,
    at: state.tick,
    since: state.tick,
    banked: 0,
    made: 0,
    xpAcc: 0,
    wearAcc: 0,
    state: 'running',
  };
  a.routines.push(r);
  return r;
}

/** Stops a Routine. The worker is free again, and what was in a caravan's cart comes back. */
export function stopRoutine(state: SimState, who: EntityId, id: number): boolean {
  const a = state.automation;
  const i = a.routines.findIndex((r) => r.id === id);
  if (i < 0) return false;
  const [r] = a.routines.splice(i, 1);
  callOff(state, who, r!);
  return true;
}

/** Stops everything that works at an outpost, or goes there: it is being given up. */
export function stopAt(state: SimState, who: EntityId, site: string): void {
  for (const r of [...state.automation.routines])
    if (r.place.startsWith(`${site}:`) || r.trip?.from === site || r.trip?.to === site)
      stopRoutine(state, who, r.id);
}

/** The units a Routine makes in `span` ticks, with the fraction carried. Exact in integers. */
function dueUnits(r: Routine, rate: number, pct: number, span: number, eff: number): number {
  const den = BigInt(A.hourTicks) * 1000n * 100n * 1000n;
  const num = BigInt(rate) * BigInt(span) * BigInt(pct) * BigInt(eff) + BigInt(r.banked);
  r.banked = Number(num % den);
  return Number(num / den);
}

/** The quality a Routine makes: one tier under the player's typical result, capped by the tier. */
export function routineQuality(state: SimState, activity: string, cap: number): number {
  return Math.min(cap, Math.max(0, typicalQuality(state, activity) - A.qualityDrop));
}

/** A stop that holds the Routine before it makes anything: the hooks later tickets add to. */
export type Gate = (
  state: SimState,
  who: EntityId,
  r: Routine,
  span: number,
) => { stop: RoutineStop; reason?: string; work?: number } | null;
const GATES: Gate[] = [];
export const addGate = (g: Gate): void => void GATES.push(g);

/** The result of advancing a Routine over a span. */
export interface Advance {
  units: number;
  items: Record<string, number>;
  xp: number;
  /** Coin a caravan brought in. */
  coin?: number;
}

/**
 * Moves a Routine from `from` to `to` (sim ticks) at `eff` per mille efficiency (1000 online).
 * Inputs and wear come out of the place's store, output goes in, the ledger gets `routine` entries,
 * XP is paid at the tier's share. Stops with a reason when it cannot go on.
 */
export function advanceRoutine(
  state: SimState,
  who: EntityId,
  r: Routine,
  from: number,
  to: number,
  eff: number = A.onlinePermille,
): Advance {
  const out: Advance = { units: 0, items: {}, xp: 0 };
  const span = to - from;
  r.at = to;
  if (r.trip) return span > 0 ? advanceRoad(state, who, r, from, span) : out;
  const def = ACTIVITIES[r.activity];
  if (!def || span <= 0) return out;
  const stopped = (s: RoutineStop, reason?: string): Advance => {
    if (r.state !== s || r.reason !== reason) r.stoppedAt = from;
    r.state = s;
    if (reason !== undefined) r.reason = reason;
    else delete r.reason;
    return out;
  };
  if (!bossSettled(state, who)) return stopped('refused', 'boss');
  let stopAfter: { stop: RoutineStop; reason?: string } | null = null;
  let worked = span;
  for (const g of [workerGate as Gate, ...GATES]) {
    const s = g(state, who, r, span);
    if (!s) continue;
    if (!s.work) return stopped(s.stop, s.reason);
    worked = Math.min(worked, s.work);
    stopAfter = s;
  }
  // The clerk sells through the shop's own rules (shop.ts), so a `sell` Routine makes no goods.
  if (r.activity === 'sell') return stopped('running');
  const store = storeOf(state, who, r.place);
  if (!store) return stopped('refused', 'place');
  const tier = routineTier(state, who, r.activity);
  if (!tier) return stopped('refused', 'rank');
  const impl = IMPLS[r.activity.split(':')[0] as string];
  if (!impl) return stopped('refused', 'activity');
  const pct = ratePct(state, who, r);
  const rec = recOf(state, r.activity);
  const q = routineQuality(state, r.activity, tier.cap);
  // One hand tends a set number of plots: fewer built plots, a smaller share of the rate.
  const tended =
    r.activity === 'farm' ? Math.min(plotsBuilt(state, r.place), A.farm.plotsPerWorker) : 0;
  const share = r.activity === 'farm' ? Math.floor((eff * tended) / A.farm.plotsPerWorker) : eff;
  let due = dueUnits(r, rec.rate, pct, worked, share);
  // A Routine blocked from the start says why at once, even when no unit is due.
  const probe = impl(state, who, r, r.made, q);
  if ('stop' in probe) return stopped(probe.stop, probe.reason);
  r.state = 'running';
  delete r.reason;
  delete r.stoppedAt;
  state.automation.active += worked;
  while (due > 0) {
    const plan = impl(state, who, r, r.made, q);
    if ('stop' in plan) {
      stopped(plan.stop, plan.reason);
      break;
    }
    const why = commit(state, who, store, plan, r, pct);
    if (why) {
      stopped(why.stop, why.reason);
      break;
    }
    for (const o of plan.outputs) out.items[o.item] = (out.items[o.item] ?? 0) + o.qty;
    r.made++;
    out.units++;
    due--;
  }
  if (stopAfter && r.state === 'running') stopped(stopAfter.stop, stopAfter.reason);
  // The fraction of a unit never carries past a stop: it was not worked.
  if (r.state !== 'running') r.banked = 0;
  if (out.units > 0) out.xp = payXp(state, who, r, out.units, tier.xp, rec.xpPerKilo, def);
  return out;
}

/** A caravan's span (POW-M11-09): as far as its hand is paid for, at the same pace whether anybody plays. */
function advanceRoad(
  state: SimState,
  who: EntityId,
  r: Routine,
  from: number,
  span: number,
): Advance {
  const gate = workerGate(state, who, r, span);
  const { items, coin } = advanceCaravan(
    state,
    who,
    r,
    from,
    from + (gate ? (gate.work ?? 0) : span),
  );
  if (gate) {
    const { stop, reason } = gate;
    if (r.state !== stop) r.stoppedAt = from + (gate.work ?? 0);
    r.state = stop;
    if (reason === undefined) delete r.reason;
    else r.reason = reason;
  }
  const units = Object.values(items).reduce((n, q) => n + q, 0);
  r.made += units;
  return { units, items, xp: 0, coin };
}

/** Takes a unit's inputs and wear, puts its outputs in the store. Null on success, a stop if not. */
function commit(
  state: SimState,
  who: EntityId,
  slots: NonNullable<ReturnType<typeof storeOf>>,
  plan: UnitPlan,
  r: Routine,
  pct: number,
): null | { stop: RoutineStop; reason?: string } {
  for (const i of plan.inputs)
    if (held(slots, i.item) < i.qty) return { stop: 'waitingInputs', reason: i.item };
  for (const o of plan.outputs)
    if (roomAt(state, who, r.place, slots, o.item) < o.qty)
      return { stop: 'storageFull', reason: o.item };
  let tool = -1;
  if (plan.tool) {
    tool = slots.findIndex(
      (s) => !!s && ITEMS[s.item]?.tool?.kind === plan.tool && (s.dur ?? 1) > 0,
    );
    if (tool < 0) return { stop: 'waitingInputs', reason: `tool:${plan.tool}` };
  }
  for (const i of plan.inputs) take(slots, i.item, i.qty);
  if (tool >= 0) {
    // Wear at the tier's share of the manual rule: a use per unit made, `pct` percent of it.
    r.wearAcc += pct * 10;
    const per = 25_000;
    const stack = slots[tool]!;
    while (r.wearAcc >= per) {
      r.wearAcc -= per;
      const max = ITEMS[stack.item]?.durability;
      if (max !== undefined) stack.dur = Math.max(0, (stack.dur ?? max) - 1);
    }
  }
  for (const o of plan.outputs) {
    putAt(state, who, r.place, slots, o.item, o.qty, o.q ?? 0);
    madeItems(state, 'routine', o.item, o.qty);
  }
  noteClaimYield(state, who, r.place, plan.outputs.length);
  return null;
}

const CLAIM_YIELD_REGIONS: ReadonlySet<string> = new Set(['ironvale']);

/**
 * The first goods a Routine puts in a claim's crate set `claimYield:<region>` once (POW-M8-08 part
 * C2): Ironvale's Thread "Your Own Shaft" ends on it. Online and offline alike, as both commit here.
 */
function noteClaimYield(state: SimState, who: EntityId, place: string, outputs: number): void {
  if (outputs === 0 || !place.startsWith('claim:')) return;
  const def = CLAIMS[place.slice(6)];
  const j = getComp(state.entities, who, 'journal');
  if (!def || !j) return;
  // Only a region whose Thread reads it gets the flag: a Routine otherwise sets none.
  if (!CLAIM_YIELD_REGIONS.has(claimRegion(def))) return;
  const flag = `claimYield:${claimRegion(def)}`;
  if (!j.flags.includes(flag)) j.flags.push(flag);
}

/** Pays the tier's share of the manual XP for the units made. It banks at a Trial like any XP. */
function payXp(
  state: SimState,
  who: EntityId,
  r: Routine,
  units: number,
  pct: number,
  perKilo: number,
  def: ActivityDef,
): number {
  r.xpAcc += units * perKilo * pct;
  const whole = Math.floor(r.xpAcc / 100_000);
  r.xpAcc -= whole * 100_000;
  if (whole > 0) addXpExact(state, who, def.skill, whole);
  return whole;
}
