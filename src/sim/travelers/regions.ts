import { ODD } from '../../content/lore/oddities';
import {
  HOME_REGIONS,
  LOST_CAMPS,
  REGION_CROWD,
  VISIT,
  type RegionCrowd,
} from '../../content/balance/travelers';
import { indexedRegion } from '../../content/regionIndex';
import { findPlace, hasPack } from '../../content/registry';
import type { PlaceDef } from '../../content/people/placeTypes';
import { hash01 } from './dice';
import { PLACE_LIST } from './lists';
import type { TravelerIdentity } from './types';

/**
 * Which region a Traveler plays in (POW-M8-10 part B, POW-M12-16). Everyone lives in their home region
 * (design/12, D25) and now and then spends a real day in another, whichever it is. Only the region
 * index is read, so the crowd of a region whose pack is not loaded still runs.
 */
const BUILT = Object.keys(REGION_CROWD);

/** The region a Traveler calls home, or Dawnmeadow while theirs is not built. */
export const homeRegion = (t: TravelerIdentity): string => HOME_REGIONS[t.home] ?? 'dawnmeadow';

/** The lost traveler's camp this Traveler keeps, if any. */
export const campKept = (t: TravelerIdentity): string | undefined =>
  Object.values(LOST_CAMPS).find((c) => c.handle === t.handle)?.place;

/** The region a Traveler plays in on real day `day`: home, or by dice another they are at ease in. */
export function regionOn(seed: number, t: TravelerIdentity, day: number): string {
  const home = homeRegion(t);
  if (!Number.isFinite(day) || campKept(t) || t.slot === ODD.mira.slot) return home;
  const reach = VISIT.reach[t.archetype] ?? Infinity;
  const fits = (r: string): boolean => crowdPlaces(r).tier <= reach;
  if (fits(home) && hash01(seed, t.slot, 812, day) >= VISIT.away[t.archetype]) return home;
  const others = BUILT.filter((r) => r !== home && fits(r));
  const odds = others.map((r) => VISIT.to[r] ?? 0);
  let x = hash01(seed, t.slot, 808, day) * odds.reduce((a, b) => a + b, 0);
  for (const [i, r] of others.entries()) if ((x -= odds[i]!) < 0) return r;
  return home;
}

/** The places a region's crowd uses. */
export const crowdPlaces = (region: string): RegionCrowd =>
  REGION_CROWD[region] ?? (REGION_CROWD.dawnmeadow as RegionCrowd);

/** The region of a place index, from the region index. */
export const placeRegion = (place: number): string | undefined =>
  indexedRegion('place', PLACE_LIST[place] ?? '');

/**
 * A place's definition when its region's pack is registered, else undefined: the crowd of a
 * region the player is not in walks by default minutes and stands nowhere on screen, and never
 * reads that region's pack.
 */
export function placeIfLoaded(place: number): PlaceDef | undefined {
  const id = PLACE_LIST[place] ?? '';
  const region = indexedRegion('place', id);
  if (region !== undefined && !hasPack(region)) return undefined;
  return findPlace(id);
}
