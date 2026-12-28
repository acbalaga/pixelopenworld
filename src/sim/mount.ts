import { MOVEMENT } from '../content/balance/movement';
import { TAMING as T } from '../content/balance/taming';
import { TAMEABLES } from '../content/taming';
import { Terrain } from '../content/world/tileset';
import { zoneIdAtTile } from '../content/world/regions/dawnmeadow/zones';
import { getComp, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import { modPct, pathMods } from './mods';
import type { SimState } from './state';

/**
 * Riding (POW-M6-06). A rider's speed is a share of walk speed set by the ground under the mount
 * (`TAMING.mount`), and never more than `mountMaxSpeed`. That cap is what keeps the 5 x 5 loaded
 * window ahead of the rider (see `streamLead`). Kept apart from `taming.ts` so movement can read it.
 */

export type Ground = 'meadow' | 'road' | 'woods' | 'moor' | 'other';

const TILE = 16;

/** The ground at a position in sub-pixel units: what the mount's speed is read by. */
export function groundAt(state: SimState, x: number, y: number): Ground {
  const w = state.world;
  if (!w) return 'other';
  const tx = Math.floor(x / SUBPX / TILE);
  const ty = Math.floor((y / SUBPX - 1) / TILE);
  const t = w.terrainAt?.(tx, ty, 0) ?? 0;
  if (t === Terrain.Dirt || t === Terrain.Cobble || t === Terrain.Planks || t === Terrain.Deck)
    return 'road';
  if (t !== Terrain.Grass) return 'other';
  let blocked = 0;
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) if (w.solidAt(tx + dx, ty + dy) !== 0) blocked++;
  if (blocked >= T.woodsBlocked) return 'woods';
  return state.region === 'dawnmeadow' && zoneIdAtTile(tx, ty) === 'cairnmoor' ? 'moor' : 'meadow';
}

/** The speed of `who` riding, in sub-pixels a tick, or null when not riding. */
export function mountSpeed(state: SimState, who: EntityId): number | null {
  const tm = state.taming;
  if (!tm?.mounted || tm.active < 0) return null;
  const c = tm.owned.find((o) => o.id === tm.active);
  const table = c ? T.mount[c.kind] : undefined;
  const pos = getComp(state.entities, who, 'pos');
  if (!table || !pos) return null;
  const g = groundAt(state, pos.x, pos.y);
  const pct = table[g] ?? table.other ?? 100;
  // Wayfinder rides faster, never past what the streaming can feed.
  const ride = 100 + modPct(pathMods(state, who), 'ridePct');
  return Math.min(T.mountMaxSpeed, Math.round((MOVEMENT.walkSpeed * pct * ride) / 10_000));
}

/** True while the player rides a mount that climbs (the Cliff Goat on the goat path's ledges). */
export function ridingClimber(state: SimState): boolean {
  const tm = state.taming;
  if (!tm?.mounted || tm.active < 0) return false;
  const c = tm.owned.find((o) => o.id === tm.active);
  return c !== undefined && TAMEABLES[c.kind]?.climbs === true;
}

/**
 * The streaming lead at the mount's top speed, in ticks: how long the rider takes to cross the one
 * chunk of margin between the active window and the edge of the loaded window. A chunk ring has to
 * be fetched in less time than this, `ceil(5 / inFlight)` fetches of `chunkMs` each.
 */
export function streamLead(chunkPx: number): { crossMs: number; loadMs: number } {
  const pxPerMs = (T.mountMaxSpeed / SUBPX) * (30 / 1000);
  return {
    crossMs: chunkPx / pxPerMs,
    loadMs: Math.ceil(5 / T.stream.inFlight) * T.stream.chunkMs,
  };
}
