/**
 * Fits a save to the open land as this build draws it (POW-M8-35), as `dungeonRepair` does for the
 * rooms below. A coast or a cliff that is drawn again can run through the spot where someone stood,
 * and a way that is gone can still stand in the save as a piece no build knows.
 *
 * The host runs it once on a loaded save, after its chunks are in and before the first tick. It
 * changes nothing in a save that already fits. The saved shape is unchanged.
 */
import { MOVEMENT as M } from '../../content/balance/movement';
import { FIXTURES } from '../../content/world/fixtures';
import { CLOSED_CELLS, FILLED_TILES, RETIRED_PIECES } from '../../content/world/redrawn';
import { roomAt } from '../../content/world/rooms';
import { arriveAt } from '../doorstep';
import { destroy, getComp, query } from '../kernel/entities';
import { px, SUBPX, type Vec } from '../kernel/fixed';
import { currentRegion } from '../region';
import type { SimState } from '../state';
import { blocks, overlapsSolid } from '../systems/collision';
import { CHUNK_TILES } from './chunk';
import { tileOf } from './deltas';
import { blockOf, isRevealed, type Fog } from './fog';

const TILE = 16;
/** How far to look for open ground, in tiles. The loaded window reaches 64. */
const REACH = 60;

const tileAt = (p: Vec): { tx: number; ty: number } => ({
  tx: Math.floor(p.x / SUBPX / TILE),
  ty: Math.floor((p.y / SUBPX - 1) / TILE),
});

/** Feet on the middle of a tile. */
const feetOn = (tx: number, ty: number): Vec => ({ x: px(tx * TILE + 8), y: px(ty * TILE + 14) });

/**
 * Sets whoever and whatever stands in ground that closed on the nearest open ground. `reachable` is
 * the region's reachable blocks from its manifest. Returns how many were moved.
 */
export function fitLand(state: SimState, reachable: Fog | undefined): number {
  const world = state.world;
  if (!world) return 0;
  const region = currentRegion(state);
  const retired = RETIRED_PIECES[region] ?? [];
  for (const id of query(state.entities, 'fixture')) {
    const { kind, home } = getComp(state.entities, id, 'fixture')!;
    const { tx, ty } = tileOf('fixture', home);
    if (!FIXTURES[kind] || retired.some(([k, x, y]) => k === kind && x === tx && y === ty))
      destroy(state.entities, id);
  }
  for (const id of retired.length > 0 ? query(state.entities, 'node', 'pos') : []) {
    const { kind } = getComp(state.entities, id, 'node')!;
    const { tx, ty } = tileOf('node', getComp(state.entities, id, 'pos')!);
    if (retired.some(([k, x, y]) => k === kind && x === tx && y === ty))
      destroy(state.entities, id);
  }
  // Only where the land was drawn again. Elsewhere standing in water can be right: a tide came in.
  const cells = CLOSED_CELLS[region];
  const filled = new Set(FILLED_TILES[region]?.map(([x, y]) => `${x},${y}`));
  if (!cells && filled.size === 0) return 0;
  const closed = new Set(cells?.map(([x, y]) => `${x},${y}`));
  /** Any tile under the feet is under something new. */
  const under = (p: Vec): boolean => {
    const { ty } = tileAt(p);
    const half = M.bodyW / 2;
    return [-half, half - 1].some((dx) =>
      filled.has(`${Math.floor((p.x / SUBPX + dx) / TILE)},${ty}`),
    );
  };
  const loaded = (tx: number, ty: number): boolean =>
    !state.stream ||
    !!state.stream.source.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
  const reached = (tx: number, ty: number): boolean =>
    !reachable || isRevealed(reachable, blockOf(tx), blockOf(ty));
  const body = (p: Vec): boolean =>
    overlapsSolid(world, {
      x: p.x - px(M.bodyW / 2),
      y: p.y - px(M.bodyH),
      w: px(M.bodyW),
      h: px(M.bodyH),
    });
  const lost = (p: Vec, walks: boolean): boolean => {
    const { tx, ty } = tileAt(p);
    const room = roomAt(tx, ty, region);
    const grew = under(p);
    if ((room && !room.outdoors && !grew) || !loaded(tx, ty)) return false;
    if (!cells && !grew) return false;
    if (walks ? body(p) : blocks(world.solidAt(tx, ty))) return true;
    return closed.has(`${Math.floor(tx / 8)},${Math.floor(ty / 8)}`) && !reached(tx, ty);
  };
  /** The nearest open tile, ring by ring, or null if none is loaded. */
  const nearest = (p: Vec): Vec | null => {
    const { tx, ty } = tileAt(p);
    let best: { at: Vec; d: number } | null = null;
    for (let r = 1; r <= REACH && (!best || r * r <= best.d); r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r) {
          const d = dx * dx + dy * dy;
          if (best && d >= best.d) continue;
          const at = feetOn(tx + dx, ty + dy);
          if (blocks(world.solidAt(tx + dx, ty + dy)) || !reached(tx + dx, ty + dy)) continue;
          if (!body(at) && !lost(at, true)) best = { at, d };
        }
    return best?.at ?? null;
  };

  let moved = 0;
  const c = state.entities.comps;
  for (const id of query(state.entities, 'pos')) {
    const avatar = c.avatar[id];
    const companion = c.interactable[id]?.kind.startsWith('companion:') ?? false;
    if (!avatar && !companion && !c.pickup[id] && !c.echo[id]) continue;
    const p = c.pos[id]!;
    if (lost(p, !!avatar)) {
      const to = nearest(p);
      if (to) {
        p.x = to.x;
        p.y = to.y;
        moved++;
        if (avatar) arriveAt(state, id, true);
      }
    }
    if (avatar && lost(avatar.respawn, true)) {
      const to = nearest(avatar.respawn);
      if (to) avatar.respawn = to;
    }
  }
  return moved;
}
