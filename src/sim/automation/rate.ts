import { AUTOMATION as A } from '../../content/balance/automation';
import { ACTIVITIES } from '../../content/automation/activities';
import type { EntityId } from '../kernel/entities';
import { newRateRec, type RateRec, type RateWindow } from '../automationState';
import type { SimState } from '../state';

/**
 * Manual play, recorded (POW-M7-02, design/06 Yields). Every manual result of an automatable
 * activity lands here: it counts toward proof, fills the current 5 minute window, and adds to the
 * typical quality. A Routine's rate is a share of the rate measured here, so getting better by
 * hand makes the Routines better. Routine output never calls this.
 */

const windowOf = (tick: number): number => Math.floor(tick / A.rate.windowTicks);

/** Units per 1000 hours of a window that held `u` units. */
export const perKilohour = (u: number): number =>
  Math.round((u * A.hourTicks * 1000) / A.rate.windowTicks);

/**
 * Closes the window `rec` was filling and offers it to the kept ones. A window that holds fewer
 * than `minUnits` is dropped. A full list takes a new window only in place of one that is more than
 * `keep` windows old, or one that is worse. So a slow session never lowers the rate.
 */
function close(rec: RateRec, now: number): void {
  if (rec.cw < 0 || rec.cu < A.rate.minUnits) return;
  const win: RateWindow = { u: rec.cu, x: rec.cx, w: rec.cw };
  const ws = rec.windows;
  if (ws.length < A.rate.keep) ws.push(win);
  else {
    let old = -1;
    for (let i = 0; i < ws.length; i++)
      if (now - ws[i]!.w > A.rate.keep && (old < 0 || ws[i]!.w < ws[old]!.w)) old = i;
    if (old >= 0) ws[old] = win;
    else {
      let worst = 0;
      for (let i = 1; i < ws.length; i++) if (ws[i]!.u < ws[worst]!.u) worst = i;
      if (win.u > ws[worst]!.u) ws[worst] = win;
    }
  }
  refresh(rec);
}

/** Recomputes the rate and XP per unit from the best windows. */
function refresh(rec: RateRec): void {
  const best = [...rec.windows].sort((a, b) => b.u - a.u || b.w - a.w).slice(0, A.rate.best);
  if (best.length === 0) return;
  const units = best.reduce((n, w) => n + w.u, 0);
  const xp = best.reduce((n, w) => n + w.x, 0);
  rec.rate = perKilohour(units / best.length);
  rec.xpPerKilo = Math.round((xp * 1000) / units);
}

/** The record for an activity, made on first use. */
export function recOf(state: SimState, key: string): RateRec {
  return (state.automation.rates[key] ??= newRateRec());
}

/**
 * A manual result: `units` made in `events` acts, at quality `q`. Counts toward proof unless
 * `proof` is false (a craft is proved from the ledger's own count). Returns nothing.
 */
export function recordManual(
  state: SimState,
  _who: EntityId,
  key: string,
  o: { units: number; events?: number; q?: number; proof?: boolean },
): void {
  const def = ACTIVITIES[key];
  if (!def || o.units <= 0) return;
  const a = state.automation;
  if (o.proof !== false)
    a.proof[key] = (a.proof[key] ?? 0) + (def.proof.per === 'unit' ? o.units : (o.events ?? 1));
  const rec = recOf(state, key);
  const now = windowOf(state.tick);
  if (now !== rec.cw) {
    close(rec, now);
    rec.cw = now;
    rec.cu = 0;
    rec.cx = 0;
  }
  const xp = state.ledger.xpEarned[def.skill] ?? 0;
  rec.cx += rec.xpMark > 0 ? Math.max(0, xp - rec.xpMark) : 0;
  rec.xpMark = xp;
  rec.cu += o.units;
  rec.q.push(o.q ?? 0);
  if (rec.q.length > A.qualityKeep) rec.q.shift();
  // A window still being filled counts once it holds enough, so a short first session has a rate.
  if (rec.windows.length === 0 && rec.cu >= A.rate.minUnits) {
    rec.rate = perKilohour(rec.cu);
    rec.xpPerKilo = rec.cu > 0 ? Math.round((rec.cx * 1000) / rec.cu) : rec.xpPerKilo;
  }
}

/** How many times (or units) the player has done the activity by hand. */
export function proofOf(state: SimState, key: string): number {
  const def = ACTIVITIES[key];
  if (!def) return 0;
  if (key.startsWith('craft:') && def.subject) return state.ledger.crafts[def.subject] ?? 0;
  return state.automation.proof[key] ?? 0;
}

/** The measured manual rate of an activity, in units per 1000 hours. 0 if never measured. */
export const rateOf = (state: SimState, key: string): number =>
  state.automation.rates[key]?.rate ?? 0;

/** The median quality of the last manual results, or 0. */
export function typicalQuality(state: SimState, key: string): number {
  const q = [...(state.automation.rates[key]?.q ?? [])].sort((a, b) => a - b);
  return q.length === 0 ? 0 : (q[Math.floor((q.length - 1) / 2)] ?? 0);
}
