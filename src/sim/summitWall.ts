import { SUMMIT_WALL as W } from '../content/balance/frost';
import { RUN_FOOT_ROWS, SLED_RUNS, type SledRun } from '../content/world/sledRuns';
import type { SimState } from './state';
import { hash01 } from './travelers/dice';
import { identitiesOf } from './travelers/generate';

/**
 * The Summit Club's wall of best times (POW-M9-05 part B): the player's best on each sled run beside
 * the club's own. A member's time is a hash of the world seed, who they are and the run, so it never
 * changes and nothing is saved.
 */
export const SUMMIT_CLUB = 12;

export interface WallRow {
  /** Null for the player. */
  handle: string | null;
  ticks: number;
}

/** What a clean ride down a run takes, about, in ticks. */
export const runPar = (r: SledRun): number =>
  Math.round((r.h - RUN_FOOT_ROWS) * W.ticksPerRow + W.pushOff);

/** The best three on each run, the player among them or below them. */
export function summitWall(state: SimState): { run: SledRun; rows: WallRow[] }[] {
  const ids = identitiesOf(state.seed);
  return SLED_RUNS.map((run, k) => {
    const rows: WallRow[] = [];
    state.travelers.forEach((l, slot) => {
      if (l.guild !== SUMMIT_CLUB) return;
      const slow = W.best + hash01(state.seed, slot, 640 + k, 0) * W.spread;
      rows.push({ handle: ids[slot]?.handle ?? '', ticks: Math.round(runPar(run) * slow) });
    });
    rows.sort((a, b) => a.ticks - b.ticks);
    const top = rows.slice(0, 3);
    const mine = state.frost.runs[run.id];
    if (mine === undefined) return { run, rows: top };
    const me: WallRow = { handle: null, ticks: mine };
    return { run, rows: [...top, me].sort((a, b) => a.ticks - b.ticks) };
  });
}
