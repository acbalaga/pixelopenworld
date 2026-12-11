/**
 * Fight simulator, Patrol rates (POW-M7-06, `npm run fight-sim -- --patrol`). For each Dawnmeadow
 * zone: the default Tactics set at par for the zone's tier against each critter and common of its
 * roster (every build, `seeds` each), and online Patrol on the baked map (one in-game day for each
 * of `DAYS` seeds). Kills an hour = 3600 / (roster-weighted median time to kill + walk seconds),
 * where the walk is what a kill costs online beyond the duel: the seconds Patrol ran per kill less
 * the time to kill, and never less than the mean walk from a kill to the next blow. So the offline
 * formula matches what online Patrol does, threats and stops included.
 * Writes `reports/patrol-rates.json`, which settlement and the integrity check read.
 */
import { writeFileSync } from 'node:fs';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { PATROL_ZONES, rosterShares } from '../../src/content/automation/patrol';
import { BUILDS } from './builds';
import { fight, MAX_SECONDS, TPS } from './harness';
import { patrolGame, runOnline } from './patrolWorld';
import { defaultSet } from './tactics';
import { STEP_OF } from './targets';

/** One in-game day of online Patrol per zone, for the walk. */
const DAY_TICKS = 86400;
const DAYS = 2;

const median = (xs: number[]): number => {
  const a = [...xs].sort((x, y) => x - y);
  return a.length === 0 ? MAX_SECONDS : (a[Math.floor(a.length / 2)] as number);
};
const r1 = (n: number): number => Math.round(n * 10) / 10;

export interface PatrolRates {
  note: string;
  seeds: number;
  walkSeconds: Record<string, number>;
  zones: Record<
    string,
    {
      killsPerHour: number;
      ttkSeconds: number;
      ttk: Record<string, number>;
      /** What online Patrol killed, as shares: what settlement rolls each kill from. */
      mix: Record<string, number>;
      /** Online: kills, hours Patrol ran, and the mean seconds from a kill to the next blow. */
      online: { kills: number; hours: number; toBlowSeconds: number };
    }
  >;
}

/** Median Tactics time to kill each creature, over every build at par for `tier`. */
function ttkOf(creature: string, tier: 1 | 2, seeds: number): number {
  const rank = SKILLS_BALANCE.challenge.parRank[tier] as number;
  const won: number[] = [];
  for (const b of BUILDS)
    for (let i = 1; i <= seeds; i++) {
      const r = fight(b, tier, rank, creature, i, 1, 'engaged', STEP_OF[creature], defaultSet(b));
      won.push(r.ttk ?? MAX_SECONDS);
    }
  return median(won);
}

export function runPatrol(seeds: number, out: string, write: boolean): PatrolRates {
  const rates: PatrolRates = {
    note: 'Written by npm run fight-sim -- --patrol. Do not edit by hand.',
    seeds,
    walkSeconds: {},
    zones: {},
  };
  const ttkCache: Record<string, number> = {};
  for (const [id, zone] of Object.entries(PATROL_ZONES)) {
    const tier = (zone.tier >= 2 ? 2 : 1) as 1 | 2;
    const shares = rosterShares(id);
    const ttk: Record<string, number> = {};
    let weighted = 0;
    for (const [c, w] of Object.entries(shares)) {
      ttk[c] = r1((ttkCache[`${c}:${tier}`] ??= ttkOf(c, tier, seeds)));
      weighted += w * (ttk[c] as number);
    }
    let kills = 0;
    let ticks = 0;
    const walks: number[] = [];
    const stops: Record<string, number> = {};
    const mix: Record<string, number> = {};
    for (let d = 1; d <= DAYS; d++) {
      const { s, me } = patrolGame(id, d);
      const run = runOnline(s, me, id, DAY_TICKS);
      kills += run.kills;
      ticks += run.ticks;
      walks.push(...run.walks);
      for (const [c, n] of Object.entries(run.mix)) mix[c] = (mix[c] ?? 0) + n;
      for (const [k, n] of Object.entries(run.stops)) stops[k] = (stops[k] ?? 0) + n;
    }
    const toBlow = walks.length === 0 ? 0 : walks.reduce((a, b) => a + b, 0) / walks.length / TPS;
    const perKill = kills === 0 ? MAX_SECONDS : ticks / TPS / kills;
    const walk = Math.max(toBlow, perKill - weighted);
    rates.walkSeconds[id] = r1(walk);
    rates.zones[id] = {
      killsPerHour: r1(3600 / (weighted + walk)),
      ttkSeconds: r1(weighted),
      ttk,
      mix: Object.fromEntries(
        Object.entries(mix)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([c, n]) => [c, Math.round((n / Math.max(1, kills)) * 1000) / 1000]),
      ),
      online: { kills, hours: r1(ticks / TPS / 3600), toBlowSeconds: r1(toBlow) },
    };
    console.log(
      `${id}: ttk ${weighted.toFixed(1)} s, walk ${walk.toFixed(1)} s, ${rates.zones[id].killsPerHour} kills an hour (online ${kills} kills, ${perKill.toFixed(1)} s each, to blow ${toBlow.toFixed(1)} s, stops ${JSON.stringify(stops)})`,
    );
  }
  if (write) writeFileSync(out, `${JSON.stringify(rates, null, 2)}\n`);
  return rates;
}
