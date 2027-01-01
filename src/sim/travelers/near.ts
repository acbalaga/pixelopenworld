import { OUTING, TOWN_PULL } from '../../content/balance/travelers';
import { findAvatar } from '../../shared/summary';
import { SUBPX } from '../kernel/fixed';
import { currentRegion } from '../region';
import type { SimState } from '../state';
import { placeIdx } from './lists';
import { crowdPlaces, placeIfLoaded } from './regions';

/**
 * The crowd leans toward the player (POW-M12-16): of the places a Traveler in the player's land could
 * go, the ones near the player draw more, so what they walk through has people in it. It only ever
 * weighs a choice the Traveler was making; nobody is moved or made.
 */

/** Tiles from the player to the middle of a place, or null when they are not in its land. */
function tilesTo(state: SimState, region: string, place: number): number | null {
  const here = currentRegion(state);
  if ((here === 'slice' ? 'dawnmeadow' : here) !== region) return null;
  const who = findAvatar(state);
  const p = who === null ? undefined : state.entities.comps.pos[who];
  const r = placeIfLoaded(place)?.spot?.rect;
  if (!p || !r) return null;
  return Math.hypot(r.x + r.w / 2 - p.x / SUBPX / 16, r.y + r.h / 2 - p.y / SUBPX / 16);
}

/** How many times its odds a place out in the land draws. */
export function outingPull(state: SimState, region: string, place: number): number {
  const d = tilesTo(state, region, place);
  return d !== null && d <= OUTING.nearTiles ? OUTING.near : 1;
}

/** How many times its odds a place in town draws. */
export function townPull(state: SimState, region: string, place: string): number {
  const d = tilesTo(state, region, placeIdx(place));
  return d !== null && d <= TOWN_PULL.tiles ? TOWN_PULL.near : 1;
}

/** True when the player is in the land's town. */
export function playerInTown(state: SimState, region: string): boolean {
  const d = tilesTo(state, region, placeIdx(crowdPlaces(region).square));
  return d !== null && d <= TOWN_PULL.townTiles;
}

/** The odds of an outing against the usual: fewer with the player in town, more with them out of it. */
export function outingShare(state: SimState, region: string): number {
  const d = tilesTo(state, region, placeIdx(crowdPlaces(region).square));
  return d === null ? 1 : d <= TOWN_PULL.townTiles ? OUTING.playerInTown : OUTING.playerOut;
}
