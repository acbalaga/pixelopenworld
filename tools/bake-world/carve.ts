import type { RegionSpec, RoadSurface, TilePoint } from '../../src/content/world/regions/types';
import { MIRE_WATER, Terrain, tilesetId } from '../../src/content/world/tileset';
import { BakeError } from '../../src/sim/world/bakeError';
import { onWayOut } from '../../src/content/world/unwritten/ways';
import { CHUNK_TILES } from '../../src/sim/world/chunk';
import { Grid, Protect } from './grid';

const SURFACE: Record<RoadSurface, number> = {
  dirt: Terrain.Dirt,
  cobble: Terrain.Cobble,
  planks: Terrain.Planks,
  boards: Terrain.Deck,
  packed: Terrain.Drove,
  king: Terrain.KingRoad,
};

/** Tiles on the straight line between two points, in order (integer Bresenham). */
export function lineTiles(a: TilePoint, b: TilePoint): TilePoint[] {
  const out: TilePoint[] = [];
  let x = a.x;
  let y = a.y;
  const dx = Math.abs(b.x - a.x);
  const dy = -Math.abs(b.y - a.y);
  const sx = a.x < b.x ? 1 : -1;
  const sy = a.y < b.y ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    out.push({ x, y });
    if (x === b.x && y === b.y) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return out;
}

/** The tiles a brush of `width` covers around (x, y). Width 1 is the tile itself. */
function brush(x: number, y: number, width: number): TilePoint[] {
  const lo = -Math.floor((width - 1) / 2);
  const hi = Math.floor(width / 2);
  const out: TilePoint[] = [];
  for (let dy = lo; dy <= hi; dy++)
    for (let dx = lo; dx <= hi; dx++) out.push({ x: x + dx, y: y + dy });
  return out;
}

function checkPoint(g: Grid, src: string, layer: string, p: TilePoint, what: string): void {
  if (!g.inside(p.x, p.y))
    throw new BakeError(src, layer, `${what} is outside the region (${g.w}x${g.h})`, p);
}

/**
 * Rivers: water along each polyline. Stamps keep their cells. The tiles around the water are
 * banks: scatter stays off them so the edge reads clean.
 */
export function carveRivers(spec: RegionSpec, g: Grid): void {
  const src = `region ${spec.id} spec`;
  for (const r of spec.rivers) {
    for (const p of r.points) checkPoint(g, src, `rivers ${r.id}`, p, 'a river point');
    for (let s = 1; s < r.points.length; s++) {
      for (const t of lineTiles(r.points[s - 1] as TilePoint, r.points[s] as TilePoint)) {
        for (const c of brush(t.x, t.y, r.width)) {
          if (!g.inside(c.x, c.y)) continue;
          const i = g.at(c.x, c.y);
          if (g.has(i, Protect.Stamp)) continue;
          g.ground[i] = Terrain.Water;
          g.clearAbove(c.x, c.y);
          g.mark(i, Protect.River);
        }
      }
    }
  }
  // Banks: the ring one tile out from the water.
  const water: number[] = [];
  for (let i = 0; i < g.ground.length; i++) if (g.has(i, Protect.River)) water.push(i);
  for (const i of water) {
    const x = i % g.w;
    const y = Math.floor(i / g.w);
    for (const c of brush(x, y, 3)) {
      if (!g.inside(c.x, c.y)) continue;
      const j = g.at(c.x, c.y);
      if (!g.has(j, Protect.Stamp | Protect.River)) g.mark(j, Protect.Bank);
    }
  }
}

/** Roads along each edge of the graph. Where one crosses water it becomes a bridge of planks. */
export function carveRoads(spec: RegionSpec, g: Grid): { bridgeTiles: number } {
  const src = `region ${spec.id} spec`;
  let bridgeTiles = 0;
  for (const [id, n] of Object.entries(spec.roads.nodes))
    checkPoint(g, src, `roads node ${id}`, n, 'node');
  // A road out into the Unwritten ends at the land's last row: what is under that is another map.
  const floor = (spec.surfaceRows ?? spec.chunks.h) * CHUNK_TILES;
  for (const e of spec.roads.edges) {
    const a = spec.roads.nodes[e.a];
    const b = spec.roads.nodes[e.b];
    if (!a) throw new BakeError(src, 'roads', `edge ${e.a} to ${e.b}: no node '${e.a}'`);
    if (!b) throw new BakeError(src, 'roads', `edge ${e.a} to ${e.b}: no node '${e.b}'`);
    for (const t of lineTiles(a, b)) {
      for (const c of brush(t.x, t.y, e.width)) {
        if (!g.inside(c.x, c.y) || (c.y >= floor && onWayOut(spec.id, t.x, t.y))) continue;
        const i = g.at(c.x, c.y);
        if (g.has(i, Protect.Stamp)) continue;
        if (g.has(i, Protect.River)) {
          if (g.ground[i] === Terrain.Water) bridgeTiles++;
          g.ground[i] = Terrain.Planks;
        } else g.ground[i] = SURFACE[e.surface];
        g.clearAbove(c.x, c.y);
        g.protect[i] = ((g.protect[i] ?? 0) & ~Protect.Cliff & ~Protect.Bank) | Protect.Road;
      }
    }
  }
  return { bridgeTiles };
}

/**
 * Boards over the Mire's water (POW-M9-02): the tile south of a deck or plank road, where it is
 * water, shows the boards' ends and the posts they stand on.
 */
export function carveDeckFeet(g: Grid): void {
  const foot = tilesetId('tile.deck_foot');
  for (let y = 1; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const i = g.at(x, y);
      if (!MIRE_WATER.has(g.ground[i] as number) || g.ground[i - g.w] !== Terrain.Deck) continue;
      g.clearAbove(x, y);
      g.detail[i] = foot;
      g.mark(i, Protect.Bank);
    }
}

/**
 * The underside of the land where it breaks off over open air (POW-M9-08): the tile of sky south of a
 * ground tile hangs with rock, and here and there one more under it.
 */
export function carveSkyEdges(g: Grid): void {
  const under = [tilesetId('tile.sky_under_0'), tilesetId('tile.sky_under_1')];
  const tip = [tilesetId('tile.sky_under_tip_0'), tilesetId('tile.sky_under_tip_1')];
  const sky = (i: number): boolean => g.ground[i] === Terrain.Sky;
  for (let y = 1; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const i = g.at(x, y);
      if (!sky(i) || g.ground[i - g.w] === 0) continue;
      const v = (Math.imul(x, 7919) ^ Math.imul(y, 104729)) & 1;
      if (!sky(i - g.w)) g.detail[i] = under[v] as number;
      else if (y > 1 && !sky(i - 2 * g.w) && g.ground[i - 2 * g.w] !== 0)
        g.detail[i] = tip[v] as number;
    }
}

/**
 * Rail corridors (POW-M8-07 part A): the ground part D lays its rails on. Clears what the fills
 * put there, cuts through cliffs and planks over rivers. Roads cross it and stamps keep their cells.
 */
export function carveRailCorridors(spec: RegionSpec, g: Grid): void {
  const src = `region ${spec.id} spec`;
  for (const r of spec.railCorridors ?? []) {
    const layer = `railCorridors ${r.id}`;
    for (const p of r.points) checkPoint(g, src, layer, p, 'a corridor point');
    for (let s = 1; s < r.points.length; s++) {
      const a = r.points[s - 1] as TilePoint;
      const b = r.points[s] as TilePoint;
      if (a.x !== b.x && a.y !== b.y)
        throw new BakeError(src, layer, 'a corridor runs along one axis at a time', b);
      for (const t of lineTiles(a, b))
        for (const c of brush(t.x, t.y, r.width)) {
          if (!g.inside(c.x, c.y)) continue;
          const i = g.at(c.x, c.y);
          if (g.has(i, Protect.Stamp)) continue;
          g.mark(i, Protect.Rail);
          if (g.has(i, Protect.Road)) continue;
          if (g.has(i, Protect.River)) g.ground[i] = Terrain.Planks;
          g.clearAbove(c.x, c.y);
          g.protect[i] = (g.protect[i] ?? 0) & ~Protect.Cliff & ~Protect.Bank;
        }
    }
  }
}
