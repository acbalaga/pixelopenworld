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
  const w = spec.wander;
  if (!w) return own;
  const level = (tx: number, ty: number): string =>
    spec.elevation[Math.floor(ty / MASK_CELL)]?.[Math.floor(tx / MASK_CELL)] ?? '';
  const shift = (salt: number): number =>
    Math.round((octave(spec.seed, x, y, 7, salt) - 0.5) * 2 * w);
  const [tx, ty] = [x + shift(51), y + shift(52)];
  const other = cell(tx, ty);
  const wall = (ch: string): boolean => FILL_BIOMES[spec.biomeLegend[ch] ?? '']?.wall === true;
  return other === '' || wall(own) || wall(other) || level(tx, ty) !== level(x, y) ? own : other;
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
                    FILL_BIOMES[spec.biomeLegend[biomeAt(spec, x, y)] as string] ?? biome,
                  );
        }
    }
  }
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
