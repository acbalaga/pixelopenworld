import type { SimState } from '../state';

/**
 * Schema 48 to 49 (POW-M7-03): the clerk becomes a hand assigned to `sell` at the stall, with the
 * days already paid carried over. A save with no clerk hired gains nothing.
 */
export function clerkToWorker(s: SimState): void {
  const a = s.automation;
  if (s.shop.clerk < 0 || a.workers.some((w) => w.role === 'clerk')) return;
  a.workers.push({
    id: a.next++,
    kind: 'hand',
    name: 'Clerk',
    level: 0,
    paidDay: s.shop.clerk,
    role: 'clerk',
  });
  startClerk(s);
}

/** Puts the clerk on `sell` at the stall. Not a requirement check: the clerk was always allowed. */
export function startClerk(s: SimState): void {
  const a = s.automation;
  const clerk = a.workers.find((w) => w.role === 'clerk');
  if (!clerk || a.routines.some((r) => r.activity === 'sell')) return;
  a.routines.push({
    id: a.next++,
    worker: clerk.id,
    activity: 'sell',
    place: 'stall',
    at: s.tick,
    since: s.tick,
    banked: 0,
    made: 0,
    xpAcc: 0,
    wearAcc: 0,
    state: 'running',
  });
}

/** Records the days the clerk is paid to, creating the clerk worker if none exists yet. */
export function setClerkPaid(s: SimState, paidDay: number): void {
  const a = s.automation;
  let clerk = a.workers.find((w) => w.role === 'clerk');
  if (!clerk) {
    clerk = { id: a.next++, kind: 'hand', name: 'Clerk', level: 0, paidDay, role: 'clerk' };
    a.workers.push(clerk);
  }
  clerk.paidDay = paidDay;
}
