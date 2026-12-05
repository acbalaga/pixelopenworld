import { DAY_TICKS } from '../time';
import { WORKERS as W, AUTOMATION as A } from '../../content/balance/automation';
import { ACTIVITIES } from '../../content/automation/activities';
import { HAND_NAMES } from '../../content/automation/hands';
import { NODES } from '../../content/items/recipes';
import { TAMEABLES } from '../../content/taming';
import { getComp, type EntityId } from '../kernel/entities';
import { spendCoin } from '../ledger';
import { builtOf } from '../homestead';
import { renownIn } from '../renown';
import type { Routine, Worker } from '../automationState';
import type { SimState } from '../state';
import { dayIndex } from '../time';
import { hash01 } from '../travelers/dice';
import { held, storeOf, take } from './places';

/** Slots for workers (POW-M7-03): the base, a homestead store at tier 2, Renown 30. At most 8. */
export function workerSlots(state: SimState, who: EntityId): number {
  const store = builtOf(state, 'store')[0];
  return Math.min(
    W.slots.max,
    W.slots.base +
      (store && store.tier >= W.slots.storeTier ? 1 : 0) +
      (renownIn(state, who, W.slots.region) >= W.slots.renown ? 1 : 0),
  );
}

/** Edda hires hands once the player has Renown in Dawnmeadow. */
export const canHire = (state: SimState, who: EntityId): boolean =>
  renownIn(state, who, W.slots.region) >= W.hireRenown;

const today = (state: SimState): number => dayIndex(state.worldTick);

/** The tick a world tick `t` is at, for a span ending now: the world clock runs with the sim. */
export const worldAt = (state: SimState, tick: number): number =>
  state.worldTick - (state.tick - tick);

/** Hires a hand with a name from the table. Returns it, or null. Wages are paid ahead afterwards. */
export function hireHand(
  state: SimState,
  who: EntityId,
  role: 'hand' | 'clerk' = 'hand',
): Worker | null {
  if (role === 'hand' && !canHire(state, who)) return null;
  const a = state.automation;
  const taken = new Set(a.workers.map((w) => w.name));
  const start = Math.floor(hash01(state.seed, a.next, 77, 1) * HAND_NAMES.length);
  let name = role === 'clerk' ? 'Clerk' : '';
  for (let i = 0; !name && i < HAND_NAMES.length; i++) {
    const n = HAND_NAMES[(start + i) % HAND_NAMES.length]!;
    if (!taken.has(n)) name = n;
  }
  if (!name) name = `Hand ${a.next}`;
  const w: Worker = { id: a.next++, kind: 'hand', name, level: 0, paidDay: today(state) - 1 };
  if (role === 'clerk') w.role = 'clerk';
  a.workers.push(w);
  return w;
}

/** The clerk worker, made if there is none. */
export function clerkOf(state: SimState, who: EntityId): Worker {
  return state.automation.workers.find((w) => w.role === 'clerk') ?? hireHand(state, who, 'clerk')!;
}

/** Pays a hand `days` more days ahead. Returns false if it would pass the days ahead or the purse is short. */
export function payHand(
  state: SimState,
  who: EntityId,
  id: number,
  days: number,
  wage: number = W.wage.hand,
): boolean {
  const w = workerOf(state, id);
  const avatar = getComp(state.entities, who, 'avatar');
  if (!w || w.kind !== 'hand' || !avatar || !Number.isInteger(days) || days < 1) return false;
  const d = today(state);
  const from = Math.max(w.paidDay, d - 1);
  const to = from + days;
  if (to - d + 1 > W.wage.daysAhead || avatar.coin < wage * days) return false;
  spendCoin(state, who, wage * days, 'wage');
  w.paidDay = to;
  return true;
}

/** Adds a tamed companion as a worker, if it can gather. */
export function enlistCompanion(state: SimState, companionId: number): Worker | null {
  const c = state.taming.owned.find((x) => x.id === companionId);
  const def = c ? TAMEABLES[c.kind] : undefined;
  if (!c || !def || !def.roles.includes('gather')) return null;
  const a = state.automation;
  const have = a.workers.find((w) => w.companion === companionId);
  if (have) return have;
  const w: Worker = {
    id: a.next++,
    kind: 'companion',
    name: c.name,
    level: 0,
    paidDay: 0,
    companion: companionId,
    species: c.kind,
    fedDay: -1,
  };
  a.workers.push(w);
  return w;
}

/** Adds a golem built at the tinker bench. */
export function addGolem(state: SimState): Worker {
  const a = state.automation;
  const w: Worker = {
    id: a.next++,
    kind: 'golem',
    name: `Golem ${a.next - 1}`,
    level: 0,
    paidDay: 0,
    fuel: 0,
  };
  a.workers.push(w);
  return w;
}

/** The offline efficiency of a worker in per mille, by upgrade level. */
export const efficiencyOf = (w: Worker | undefined): number =>
  W.upgrade.efficiency[Math.min(2, w?.level ?? 0)]!;

/** What an upgrade to the next level costs, as coin or as an item count. */
export function upgradeCost(w: Worker): { coin?: number; item?: string; qty?: number } | null {
  if (w.level >= 2) return null;
  if (w.kind === 'hand') return { coin: W.upgrade.hand[w.level]! };
  if (w.kind === 'golem') return { item: 'item.iron_ingot', qty: W.upgrade.golem[w.level]! };
  const food = w.species ? TAMEABLES[w.species]?.food : undefined;
  return food ? { item: food, qty: W.upgrade.companion[w.level]! } : null;
}

/** Buys the next upgrade level. Coin is a ledger sink; items come from the bag. */
export function upgradeWorker(state: SimState, who: EntityId, id: number): boolean {
  const w = workerOf(state, id);
  const cost = w ? upgradeCost(w) : null;
  const avatar = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  if (!w || !cost || !avatar || !inv) return false;
  if (cost.coin !== undefined) {
    if (avatar.coin < cost.coin) return false;
    spendCoin(state, who, cost.coin, 'wage');
  } else if (cost.item) {
    const slots = inv.slots;
    if (held(slots, cost.item) < (cost.qty ?? 0)) return false;
    take(slots, cost.item, cost.qty ?? 0);
  }
  w.level++;
  return true;
}

/** Can this worker do this activity? A companion by its node kinds, a golem on stone, ore and wood. */
export function workerCanDo(state: SimState, w: Worker, activity: string): boolean {
  const def = ACTIVITIES[activity];
  if (!def || !def.workers.includes(w.kind)) return false;
  if (w.kind === 'companion' && def.subject) {
    const tag = NODES[def.subject]?.tag;
    const tame = w.species ? TAMEABLES[w.species] : undefined;
    return !!tag && !!tame?.gathers?.includes(tag);
  }
  return true;
}

export const workerOf = (state: SimState, id: number): Worker | undefined =>
  state.automation.workers.find((w) => w.id === id);

/**
 * The gate every Routine passes before it makes anything: wages, feed and fuel. It returns a stop
 * and how many ticks of the span were worked before it, or null.
 */
export function workerGate(
  state: SimState,
  who: EntityId,
  r: Routine,
  span: number,
): {
  stop: 'unpaid' | 'noFuel' | 'waitingInputs' | 'refused';
  reason?: string;
  work?: number;
} | null {
  const w = workerOf(state, r.worker);
  if (!w) return { stop: 'refused', reason: 'worker' };
  const from = worldAt(state, r.at - span);
  if (w.kind === 'hand') {
    // A hand is paid through the end of `paidDay`. Past that, it stops.
    const paidTo = (w.paidDay + 1) * DAY_TICKS;
    const work = Math.max(0, Math.min(span, paidTo - from));
    if (work < span) return { stop: 'unpaid', work };
  } else if (w.kind === 'companion') {
    const d = dayIndex(worldAt(state, r.at));
    if ((w.fedDay ?? -1) < d) {
      const food = w.species ? TAMEABLES[w.species]?.food : undefined;
      const slots = storeOf(state, who, r.place);
      if (!food || !slots || held(slots, food) < 1)
        return { stop: 'waitingInputs', reason: food ?? 'food', work: 0 };
      take(slots, food, 1);
      w.fedDay = d;
    }
  } else {
    const slots = storeOf(state, who, r.place);
    const per = W.golem.fuelHours * A.hourTicks;
    let fuel = w.fuel ?? 0;
    let left = span;
    let worked = 0;
    while (left > 0) {
      if (fuel <= 0) {
        if (!slots || held(slots, W.golem.fuelItem) < 1) break;
        take(slots, W.golem.fuelItem, 1);
        fuel += per;
      }
      const use = Math.min(fuel, left);
      fuel -= use;
      left -= use;
      worked += use;
    }
    w.fuel = fuel;
    if (worked < span) return { stop: 'noFuel', work: worked };
  }
  return null;
}
