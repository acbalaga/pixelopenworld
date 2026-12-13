import { findCreature } from '../registry';
import RATES from '../../../reports/patrol-rates.json';
import { AUTOMATION } from '../balance/automation';
import type { DropDef } from '../creatures/types';
import { roleOf } from '../creatures/roles';
import { ROSTERS } from '../world/rosters';
import { ZONE_ROSTERS } from '../world/regions/dawnmeadow/zones';

/**
 * Patrol zones (POW-M7-06, design/06 Patrol). A zone is a spawn zone of the region; its creatures
 * are its roster's day and night lists, and its tier is the region's. Patrol fights only the
 * critters and commons among them. Data and pure lookups only.
 */
export interface PatrolZone {
  id: string;
  region: string;
  tier: number;
  /** Every creature on the roster, day and night. */
  all: readonly string[];
  /** The critters and commons Patrol fights, by day and by night. Null night: the day list all hours. */
  day: readonly string[];
  night: readonly string[] | null;
}

/** Dawnmeadow is the tier 1 region (regions/01). Each M8 region adds its zones here. */
const REGION_TIER: Readonly<Record<string, number>> = { dawnmeadow: 1 };

const prey = (ids: readonly string[]): string[] =>
  ids.filter((c) => {
    const r = roleOf(c);
    return r === 'critter' || r === 'common';
  });

export const PATROL_ZONES: Readonly<Record<string, PatrolZone>> = Object.fromEntries(
  Object.entries(ZONE_ROSTERS).map(([id, roster]) => {
    const r = ROSTERS[roster];
    const all = [...new Set([...(r?.creatures ?? []), ...(r?.night ?? [])])];
    const zone: PatrolZone = {
      id,
      region: 'dawnmeadow',
      tier: REGION_TIER['dawnmeadow'] ?? 1,
      all,
      day: prey(r?.creatures ?? []),
      night: r?.night ? prey(r.night) : null,
    };
    return [id, zone];
  }),
);

/** The drops a Patrol kill may roll: those with at least `commonChancePct` chance. */
export function commonDrops(creature: string): DropDef[] {
  return (findCreature(creature)?.drops ?? []).filter(
    (d) => d.chance >= AUTOMATION.patrol.commonChancePct,
  );
}

/**
 * How often each creature is met on Patrol in a zone: day and night half each, every creature of a
 * list sharing its half alike. A zone with no night list meets its day list at all hours.
 */
export function rosterShares(zone: string): Record<string, number> {
  const z = PATROL_ZONES[zone];
  const out: Record<string, number> = {};
  if (!z) return out;
  const halves: [readonly string[], number][] = z.night
    ? [
        [z.day, 0.5],
        [z.night, 0.5],
      ]
    : [[z.day, 1]];
  for (const [list, w] of halves)
    for (const c of list) out[c] = (out[c] ?? 0) + w / Math.max(1, list.length);
  return out;
}

interface RatesFile {
  walkSeconds: Record<string, number>;
  zones: Record<string, { killsPerHour: number; mix?: Record<string, number> }>;
}

/**
 * The creatures a Patrol kill in `zone` is, as shares: what online Patrol killed in the rates run
 * (reports/patrol-rates.json), or the roster's shares for a zone with no measurement. Only the
 * zone's own critters and commons count.
 */
export function killMix(zone: string): Record<string, number> {
  const roster = rosterShares(zone);
  const measured = (RATES as RatesFile).zones[zone]?.mix;
  if (!measured) return roster;
  const out = Object.fromEntries(Object.entries(measured).filter(([c, w]) => c in roster && w > 0));
  return Object.keys(out).length > 0 ? out : roster;
}

/** Patrol kills a real hour in a zone, from `reports/patrol-rates.json`. 0 for an unmeasured zone. */
export function killsPerHour(zone: string): number {
  return (RATES as RatesFile).zones[zone]?.killsPerHour ?? 0;
}

/** The fastest zone's rate: what the integrity check holds Patrol time to. */
export const MAX_KILLS_PER_HOUR = Math.max(
  0,
  ...Object.keys(PATROL_ZONES).map((z) => killsPerHour(z)),
);

/**
 * Goods a Patrol kill of `creature` drops on average: each common drop's chance times its mean
 * quantity. Coin is not a good. What the integrity check holds Patrol loot to.
 */
export function goodsPerKill(creature: string): number {
  return commonDrops(creature)
    .filter((d) => d.item !== 'item.coin')
    .reduce((n, d) => n + (d.chance / 100) * ((d.min + d.max) / 2), 0);
}
