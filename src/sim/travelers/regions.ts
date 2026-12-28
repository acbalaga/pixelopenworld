import { ODD } from '../../content/lore/oddities';
import {
  CROWN_VISIT,
  HOME_REGIONS,
  LOST_CAMPS,
  REGION_CROWD,
  ROAM_CHANCE,
  TOWN_VISIT,
  type RegionCrowd,
} from '../../content/balance/travelers';
import { indexedRegion } from '../../content/regionIndex';
import { findPlace, hasPack } from '../../content/registry';
import type { PlaceDef } from '../../content/people/placeTypes';
import { hash01 } from './dice';
import { PLACE_LIST } from './lists';
import type { TravelerIdentity } from './types';

/**
 * Which region a Traveler plays in (POW-M8-10 part B). Everyone lives in their home region once it
 * is built (design/12, D25), and spends a real day in Dawnmeadow now and then; a few who like to
 * travel go anywhere. Only the region index is read, so the crowd of a region whose pack is not
 * loaded still runs.
 */
const BUILT = Object.keys(REGION_CROWD);

/** The region a Traveler calls home, or Dawnmeadow while theirs is not built. */
export const homeRegion = (t: TravelerIdentity): string => HOME_REGIONS[t.home] ?? 'dawnmeadow';

/** The lost traveler's camp this Traveler keeps, if any. */
export const campKept = (t: TravelerIdentity): string | undefined =>
  Object.values(LOST_CAMPS).find((c) => c.handle === t.handle)?.place;

/** The region a Traveler plays in on real day `day`: home, or by dice the first town, the Crown, or anywhere. */
export function regionOn(seed: number, t: TravelerIdentity, day: number): string {
  const home = homeRegion(t);
  if (!Number.isFinite(day) || campKept(t) || t.slot === ODD.mira.slot) return home;
  if (home !== 'dawnmeadow') {
    const roll = hash01(seed, t.slot, 812, day);
    if (roll < TOWN_VISIT) return 'dawnmeadow';
    if (roll >= 1 - (CROWN_VISIT[home] ?? 0)) return 'crown';
  }
  const odds = ROAM_CHANCE[t.archetype] ?? 0;
  if (odds <= 0) return home;
  if (hash01(seed, t.slot, 807, day) >= odds) return home;
  const others = BUILT.filter((r) => r !== home);
  return others[Math.floor(hash01(seed, t.slot, 808, day) * others.length)] ?? home;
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
