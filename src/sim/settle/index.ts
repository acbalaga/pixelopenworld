import { AUTOMATION as A } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import { findAvatar } from '../../shared/summary';
import { isRipe } from '../farming';
import { advanceRoutine } from '../automation/routine';
import { efficiencyOf, workerOf } from '../automation/workers';
import type { RoutineStop } from '../automationState';
import type { SimState } from '../state';
import { advancePatrol, type PatrolLine } from '../patrol/settle';
import { stopPatrol } from '../patrol/state';

/** One worker's line of the report: what the Routine made while the game was closed. */
export interface WorkerLine {
  worker: number;
  name: string;
  activity: string;
  units: number;
  items: Record<string, number>;
  /** Coin value of the output at its base value. */
  coin: number;
  xp: number;
  stop: RoutineStop;
  reason?: string;
  /** Ms into the gap when it stopped, if it did. */
  stoppedAtMs?: number;
}

/** What settling a gap produced (POW-M7-07). */
export interface SettleReport {
  /** Ms of the gap that counted. */
  awayMs: number;
  /** True if the gap was longer than the cap. */
  capped: boolean;
  workers: WorkerLine[];
  /** Plots with a ripe crop, goods waiting in pens, letters unread. */
  ripe: number;
  penGoods: number;
  mail: number;
  /** Offline Patrol over the gap (POW-M7-06), when it was running. */
  patrol?: PatrolLine;
}

const TPS = 30;
const emptyReport = (): SettleReport => ({
  awayMs: 0,
  capped: false,
  workers: [],
  ripe: 0,
  penGoods: 0,
  mail: 0,
});

/** The offline cap in ticks: a tier 2 homestead store makes it 10 hours, tier 3 makes it 12. */
export function capTicks(state: SimState): number {
  const tier = Math.max(
    0,
    ...state.homestead.built.filter((b) => b.kind === 'store').map((b) => b.tier),
  );
  const hours = A.offline.capHours[Math.min(2, Math.max(0, tier - 1))]!;
  return hours * A.hourTicks;
}

/**
 * Settles the time the game was closed. Pure and idempotent: it is keyed to `automation.settledAt`
 * (trusted ms), so the same gap settles once. A clock that went backwards gives zero and does not
 * move the key. The gap is capped once, whatever the sessions inside it (the clock budgets syncs).
 */
export function settle(state: SimState, fromTrusted: number, toTrusted: number): SettleReport {
  const a = state.automation;
  const start = Math.max(fromTrusted, a.settledAt);
  if (!(toTrusted > start)) return emptyReport();
  // With nothing working there is nothing to key: loading a save with no Routines changes no state.
  if (a.routines.length > 0 || a.patrol.zone !== null) a.settledAt = toTrusted;
  const who = findAvatar(state);
  const report = emptyReport();
  if (who === null) return report;
  const gap = Math.floor(((toTrusted - start) * TPS) / 1000);
  const cap = capTicks(state);
  const worked = Math.min(gap, cap);
  report.awayMs = Math.round((gap * 1000) / TPS);
  report.capped = gap > cap;
  const begin = state.tick - gap;
  for (const r of a.routines) {
    const w = workerOf(state, r.worker);
    const out = advanceRoutine(state, who, r, begin, begin + worked, efficiencyOf(w));
    if (report.capped && r.state === 'running') {
      r.state = 'idleAtCap';
      r.stoppedAt = begin + worked;
    }
    r.at = state.tick;
    const line: WorkerLine = {
      worker: r.worker,
      name: w?.name ?? '',
      activity: r.activity,
      units: out.units,
      items: out.items,
      coin:
        out.coin ??
        Object.entries(out.items).reduce((n, [i, q]) => n + (ITEMS[i]?.value ?? 0) * q, 0),
      xp: out.xp,
      stop: r.state,
    };
    if (r.reason !== undefined) line.reason = r.reason;
    if (r.stoppedAt !== undefined && r.state !== 'running')
      line.stoppedAtMs = Math.round(((r.stoppedAt - begin) * 1000) / TPS);
    report.workers.push(line);
  }
  // Patrol settles after Routines, inside the same cap (POW-M7-06).
  const patrol = advancePatrol(state, who, worked);
  if (patrol) {
    if (report.capped && patrol.stop === null) {
      patrol.stop = 'cap';
      patrol.stoppedAt = worked;
      stopPatrol(state, who, 'cap');
    }
    report.patrol = patrol;
  }
  report.ripe = state.farm.plots.filter((p) => p.crop !== null && isRipe(state, p)).length;
  report.penGoods = state.husbandry.pens.reduce(
    (n, p) => n + p.ready.reduce((m, g) => m + g.n, 0),
    0,
  );
  report.mail = state.mail.letters.filter((l) => !l.read).length;
  return report;
}
