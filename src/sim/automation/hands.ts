import { WORKERS as W } from '../../content/balance/automation';
import { HAND_NAMES } from '../../content/automation/hands';
import { getComp, type EntityId } from '../kernel/entities';
import { spendCoin } from '../ledger';
import { renownIn } from '../renown';
import type { Worker } from '../automationState';
import type { SimState } from '../state';
import { dayIndex } from '../time';
import { hash01 } from '../travelers/dice';

/** Hired hands and their wages (POW-M7-03). A leaf module: talk effects reach it directly. */

/** Edda hires hands once the player has Renown in Dawnmeadow. */
export const canHire = (state: SimState, who: EntityId): boolean =>
  renownIn(state, who, W.slots.region) >= W.hireRenown;

export const today = (state: SimState): number => dayIndex(state.worldTick);

/** Hires a hand with a name from the table. Returns it, or null. Wages are paid ahead afterwards. */
export function hireHand(
  state: SimState,
  who: EntityId,
  role: 'hand' | 'clerk' = 'hand',
): Worker | null {
  if (role === 'hand' && !canHire(state, who)) return null;
  // No more hands than the most slots there can ever be: wages are not a way to stockpile.
  if (role === 'hand' && state.automation.workers.length >= W.slots.max + 1) return null;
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
  const w = state.automation.workers.find((x) => x.id === id);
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

/** Pays every hand ahead, a day at a time and whoever is paid for the least first, as far as the purse goes. */
export function payHands(state: SimState, who: EntityId): void {
  const hands = state.automation.workers.filter((w) => w.kind === 'hand' && w.role !== 'clerk');
  const next = (): Worker | undefined => [...hands].sort((a, b) => a.paidDay - b.paidDay)[0];
  for (let w = next(); w && payHand(state, who, w.id, 1); w = next());
}
