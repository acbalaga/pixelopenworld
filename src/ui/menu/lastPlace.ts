import { roomAt } from '../../content/world/rooms';
import { inSettlement } from '../../content/world/settlements';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { stoneKey, WAYSTONES } from '../../content/world/waystones';
import { stoneName, stoneNear } from '../../sim/waystoneAt';
import { findAvatar } from '../../shared/summary';
import { SUBPX } from '../../sim/kernel/fixed';
import type { SimState } from '../../sim/state';
import type { SceneryId } from '../dom/scenery';

const TILE = 16;
/** Tiles from a Waystone that still count as being at the place it is named for. */
const NEAR = 26;

/** What the title calls each region's open ground. */
const GROUND: Readonly<Record<string, SceneryId>> = {
  dawnmeadow: 'meadow',
  whisperwood: 'forest',
  saltreach: 'shore',
  ironvale: 'hills',
  sunken_mire: 'fog',
  frostspine: 'hills',
  glass_desert: 'shore',
  crown: 'hills',
  undercroft: 'fog',
  unwritten: 'hills',
};

export interface LastPlace {
  /** What the player calls it: "Millbrook, Dawnmeadow", or the region alone out in the wild. */
  name: string;
  /** The ground they stand on there, for the title's picture. */
  scenery: SceneryId;
}

/**
 * Where a saved character was when the player last left. The region is the one the game is about to
 * open, with the name players know it by: a loaded state learns its own only when it starts.
 */
export function lastPlace(state: SimState, region: string, name: string): LastPlace {
  const who = findAvatar(state);
  const pos = who === null ? undefined : state.entities.comps.pos[who];
  const open = GROUND[region] ?? 'meadow';
  if (!pos) return { name, scenery: open };
  const tx = Math.floor(pos.x / SUBPX / TILE);
  const ty = Math.floor((pos.y / SUBPX - 1) / TILE);
  const room = roomAt(tx, ty, region);
  if (room && !room.outdoors) return { name, scenery: 'indoors' };
  let best: { id: string; d: number } | null = null;
  for (const w of WAYSTONES[region] ?? []) {
    // The homestead's stone is named for the player's own land, which has its own words.
    if (w.built) continue;
    const d = Math.hypot(w.x - tx, w.y - ty);
    if (d <= NEAR && (!best || d < best.d)) best = { id: w.id, d };
  }
  if (region === UNWRITTEN) {
    // Out there a place has a name only where the player has mended its stone.
    const o = stoneNear(region, tx, ty);
    if (
      o &&
      Math.hypot(o.x - tx, o.y - ty) <= NEAR &&
      state.map.waystones.includes(stoneKey(region, o.id))
    )
      best = { id: o.id, d: NEAR };
  }
  const stone = best && stoneName(region, best.id);
  const town = inSettlement(region, tx, ty) || (region !== 'dawnmeadow' && best && best.d < 12);
  return {
    name: stone ? `${stone.replace(/ Waystone$/, '')}, ${name}` : name,
    scenery: town ? 'town' : open,
  };
}
