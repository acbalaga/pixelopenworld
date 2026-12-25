import type { RegionSpec } from '../../../src/content/world/regions/types';
import {
  FILL_BIOMES,
  CLIFF_TILES,
  REGION_CLIFFS,
  type FillBiome,
} from '../../../src/content/world/fill';
import { Terrain, tilesetId } from '../../../src/content/world/tileset';
import { BakeError } from '../../../src/sim/world/bakeError';
import { Grid, Protect } from '../grid';
import { roll } from '../rng';

/** Cells are 8 x 8 tiles. */
export const MASK_CELL = 8;

const POOL = { salt: 41, fine: 42, scale: 11 } as const;

/** One octave of smooth noise, 0 to 1: rolls on a lattice `s` tiles apart, eased between. */
function octave(seed: number, x: number, y: number, s: number, salt: number): number {
  const ix = Math.floor(x / s);
  const iy = Math.floor(y / s);
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const fx = ease(x / s - ix);
  const fy = ease(y / s - iy);
  const at = (dx: number, dy: number): number => roll(seed, ix + dx, iy + dy, salt);
  const top = at(0, 0) * (1 - fx) + at(1, 0) * fx;
  const low = at(0, 1) * (1 - fx) + at(1, 1) * fx;
  return top * (1 - fy) + low * fy;
}

/** The field a biome's pools are cut from, 0 to 1: broad pools with a ragged edge. */
export function poolField(seed: number, x: number, y: number): number {
  return (
    octave(seed, x, y, POOL.scale, POOL.salt) * 0.8 +
    octave(seed, x, y, POOL.scale / 3, POOL.fine) * 0.2
  );
}

/** Checks a mask grid has the size the region asks for. Names the first bad row. */
function checkMask(
  spec: RegionSpec,
  name: 'biomes' | 'elevation' | 'tide' | 'shallows',
  rows: readonly string[],
): void {
  const src = `region ${spec.id} spec`;
  const wantW = spec.chunks.w * 4;
  const wantH = spec.chunks.h * 4;
  if (rows.length !== wantH)
    throw new BakeError(src, name, `has ${rows.length} rows, expected ${wantH}`);
  rows.forEach((r, y) => {
    if (r.length !== wantW)
      throw new BakeError(src, name, `row has width ${r.length}, expected ${wantW}`, {
        x: r.length,
        y,
      });
  });
}

/** The mask cell a tile takes its biome from: its own, or a neighbor's where the region's edges wander. */
export function biomeAt(spec: RegionSpec, x: number, y: number): string {
  const cell = (tx: number, ty: number): string =>
    spec.biomes[Math.floor(ty / MASK_CELL)]?.[Math.floor(tx / MASK_CELL)] ?? '';
  const own = cell(x, y);
  const w = spec.wander ?? spec.coast;
  if (!w) return own;
  const level = (tx: number, ty: number): string =>
    spec.elevation[Math.floor(ty / MASK_CELL)]?.[Math.floor(tx / MASK_CELL)] ?? '';
  const shift = (salt: number): number =>
    Math.round((octave(spec.seed, x, y, 7, salt) - 0.5) * 2 * w);
  const [tx, ty] = [x + shift(51), y + shift(52)];
  const other = cell(tx, ty);
  const sea = (ch: string): boolean => (spec.biomeLegend[ch] ?? '').endsWith('sea');
  if (spec.wander === undefined && sea(own) === sea(other)) return own;
  const wall = (ch: string): boolean => FILL_BIOMES[spec.biomeLegend[ch] ?? '']?.wall === true;
  return other === '' || wall(own) || wall(other) || level(tx, ty) !== level(x, y) ? own : other;
}

/** How far from an object, and from a stamp's edge, the line of the water keeps to the mask, in tiles. */
const COAST_KEEPS = { object: 4, stamp: 3 } as const;

/**
 * Finishes a region's coast (POW-M8-35). Near anything placed on its own (a fishing spot, a chest,
 * a sign) the water keeps the line the mask gives it, so nothing loses the bank it stands on. Then
 * every scrap of land that water cuts off, and that holds nothing, goes to the sea.
 */
function finishCoast(spec: RegionSpec, g: Grid): void {
  const rows = (spec.surfaceRows ?? spec.chunks.h) * 32;
  const seaAt = (x: number, y: number): boolean => g.ground[g.at(x, y)] === Terrain.Water;
  const held = new Set<number>();
  for (const p of spec.placements) if (!p.stamp && p.y < rows) held.add(g.at(p.x, p.y));
  for (let i = 0; i < rows * g.w; i++) if (g.has(i, Protect.Stamp)) held.add(i);
  const seen = new Uint8Array(rows * g.w);
  const parts: { tiles: number[]; holds: boolean }[] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || seaAt(start % g.w, Math.floor(start / g.w))) continue;
    const tiles = [start];
    seen[start] = 1;
    let holds = false;
    for (let head = 0; head < tiles.length; head++) {
      const i = tiles[head] as number;
      if (held.has(i)) holds = true;
      const x = i % g.w;
      const y = (i - x) / g.w;
      for (const [nx, ny] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ] as const) {
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= rows) continue;
        const j = g.at(nx, ny);
        if (seen[j] || seaAt(nx, ny)) continue;
        seen[j] = 1;
        tiles.push(j);
      }
    }
    parts.push({ tiles, holds });
  }
  const main = Math.max(...parts.map((p) => p.tiles.length));
  for (const p of parts)
    if (!p.holds && p.tiles.length < main) for (const i of p.tiles) g.ground[i] = Terrain.Water;
}

/** The fewest tiles a hole of open sky, or a scrap of land out in it, has to have to stay. */
const SKY_SCRAP = 40;

/**
 * Finishes the edge of the land over open air (POW-M9-08): the wander leaves a hole here and a crumb
 * there, and a hole you can fall down should be one somebody drew. Scraps on either side are given to
 * the other. Anything a stamp or a placement stands on stays.
 */
function finishSky(spec: RegionSpec, g: Grid): void {
  const rows = (spec.surfaceRows ?? spec.chunks.h) * 32;
  const isSky = (i: number): boolean => g.ground[i] === Terrain.Sky;
  const held = new Set<number>();
  for (const p of spec.placements) if (!p.stamp && p.y < rows) held.add(g.at(p.x, p.y));
  const n = rows * g.w;
  if (!g.ground.some((t) => t === Terrain.Sky)) return;
  const seen = new Uint8Array(n);
  let land = 0;
  for (let i = 0; i < n && !land; i++) if (!isSky(i)) land = g.ground[i] as number;
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    const sky = isSky(start);
    const tiles = [start];
    seen[start] = 1;
    let holds = false;
    let edge = land;
    for (let head = 0; head < tiles.length; head++) {
      const i = tiles[head] as number;
      if (held.has(i) || g.has(i, Protect.Stamp)) holds = true;
      const x = i % g.w;
      const y = (i - x) / g.w;
      for (const [nx, ny] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ] as const) {
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= rows) continue;
        const j = g.at(nx, ny);
        if (isSky(j) !== sky) {
          if (sky) edge = g.ground[j] as number;
          continue;
        }
        if (seen[j]) continue;
        seen[j] = 1;
        tiles.push(j);
      }
    }
    if (holds || tiles.length >= SKY_SCRAP) continue;
    for (const i of tiles) g.ground[i] = sky ? edge : Terrain.Sky;
  }
}

/** Tiles near something placed, where a coast keeps to the mask. */
function coastKeeps(spec: RegionSpec, g: Grid): (x: number, y: number) => boolean {
  const near = new Uint8Array(g.w * g.h);
  const keep = (x: number, y: number, r: number): void => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) if (g.inside(x + dx, y + dy)) near[g.at(x + dx, y + dy)] = 1;
  };
  if (spec.coast !== undefined) {
    for (const p of spec.placements) if (!p.stamp) keep(p.x, p.y, COAST_KEEPS.object);
    for (const p of spec.pois ?? []) keep(p.x, p.y, COAST_KEEPS.object);
    for (let i = 0; i < near.length; i++)
      if (g.has(i, Protect.Stamp)) keep(i % g.w, Math.floor(i / g.w), COAST_KEEPS.stamp);
  }
  return (x, y) => near[g.at(x, y)] === 1;
}

/** The biome's ground at a tile: its own, or the pool the field puts there. */
function wetGround(seed: number, x: number, y: number, biome: FillBiome): number {
  if (!biome.pools) return biome.ground;
  const v = poolField(seed, x, y);
  let ground = biome.ground;
  for (const p of biome.pools) if (v >= p.above) ground = p.ground;
  return ground;
}

/** Ground from the biome mask, and the elevation band of every tile. Cells under a stamp keep the stamp's ground. */
export function fillTerrain(spec: RegionSpec, g: Grid): void {
  checkMask(spec, 'biomes', spec.biomes);
  checkMask(spec, 'elevation', spec.elevation);
  if (spec.tide) checkMask(spec, 'tide', spec.tide);
  if (spec.shallows) checkMask(spec, 'shallows', spec.shallows);
  const src = `region ${spec.id} spec`;
  const keeps = coastKeeps(spec, g);
  for (let cy = 0; cy < spec.biomes.length; cy++) {
    const row = spec.biomes[cy] as string;
    for (let cx = 0; cx < row.length; cx++) {
      const ch = row[cx] as string;
      const id = spec.biomeLegend[ch];
      const biome = id ? FILL_BIOMES[id] : undefined;
      if (!id)
        throw new BakeError(src, 'biomes', `unknown biome character '${ch}'`, { x: cx, y: cy });
      if (!biome)
        throw new BakeError(src, 'biomes', `biome '${id}' has no fill table`, { x: cx, y: cy });
      const e = (spec.elevation[cy] as string)[cx] as string;
      if (!/^[0-9]$/.test(e))
        throw new BakeError(src, 'elevation', `'${e}' is not a digit`, { x: cx, y: cy });
      const t = spec.tide?.[cy]?.[cx];
      if (t !== undefined && !/^[0-9]$/.test(t))
        throw new BakeError(src, 'tide', `'${t}' is not a digit`, { x: cx, y: cy });
      const shallowsCell = spec.shallows?.[cy]?.[cx];
      const tideCell = t === undefined ? undefined : Number(t);
      for (let y = cy * MASK_CELL; y < (cy + 1) * MASK_CELL; y++)
        for (let x = cx * MASK_CELL; x < (cx + 1) * MASK_CELL; x++) {
          const i = g.at(x, y);
          g.elevation[i] = Number(e);
          if (tideCell !== undefined) g.tide[i] = tideCell;
          if (g.ground[i] === 0)
            g.ground[i] =
              biome.ground === Terrain.Sea && shallowsCell === '1'
                ? Terrain.Shallows
                : wetGround(
                    spec.seed,
                    x,
                    y,
                    (keeps(x, y)
                      ? undefined
                      : FILL_BIOMES[spec.biomeLegend[biomeAt(spec, x, y)] as string]) ?? biome,
                  );
        }
    }
  }
  if (spec.coast !== undefined) finishCoast(spec, g);
  finishSky(spec, g);
}

/**
 * Cliffs from elevation. A tile higher than a neighbor becomes the cliff: a face where the lower
 * tile is to the south, a top piece for any other side. Stamps and roads are never touched (a
 * road is how you climb).
 */
export function fillCliffs(g: Grid, region = ''): void {
  const tiles = REGION_CLIFFS[region] ?? CLIFF_TILES;
  const face = tilesetId(tiles.face);
  const top = tilesetId(tiles.top);
  const marks: { x: number; y: number; tile: number }[] = [];
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const e = g.elevation[g.at(x, y)] as number;
      const lower = (dx: number, dy: number): boolean =>
        g.inside(x + dx, y + dy) && (g.elevation[g.at(x + dx, y + dy)] as number) < e;
      if (lower(0, 1)) marks.push({ x, y, tile: face });
      else if (lower(1, 0) || lower(-1, 0) || lower(0, -1)) marks.push({ x, y, tile: top });
    }
  for (const m of marks) {
    const i = g.at(m.x, m.y);
    if (g.has(i, Protect.Stamp | Protect.Road)) continue;
    g.object[i] = m.tile;
    g.detail[i] = 0;
    g.overhead[i] = 0;
    g.mark(i, Protect.Cliff);
  }
}
