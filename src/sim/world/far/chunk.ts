import { FAR } from '../../../content/balance/unwritten';
import type { FillBiome } from '../../../content/world/fill';
import { FAR_OPEN_OBJECTS, type FarWall } from '../../../content/world/unwritten/fill';
import { FAR_LANDS, type FarLandDef } from '../../../content/world/unwritten/lands';
import { Terrain, tilesetId } from '../../../content/world/tileset';
import { CHUNK_TILES as T, createChunk, Solid, tileIndex, type Chunk } from '../chunk';
import { cliffPart, wetGround } from '../fill/ground';
import { h32 } from '../fill/roll';
import { scatterAt } from '../fill/scatter';
import { noise } from './noise';
import { ashore, landAt, nearLanding, trackAt, wallAt } from './place';

/**
 * Makes a chunk of the Unwritten (POW-M11-02). It reads nothing but the chunk's own place, so the same
 * chunk comes out the same on every device, in any order, in the worker or in Node. A made chunk is
 * never written to a file: its place can be further out than a file has room for.
 */

const { seed } = FAR;
const SALT = {
  patch: 121,
  patchFine: 122,
  rise: 123,
  riseFine: 124,
  gap: 125,
  paths: 126,
  laid: 127,
} as const;
/** Heights: raised ground, and the wall round the Continent. */
const RAISED = 1;
const WALL = 2;

const OPEN = new Set(FAR_OPEN_OBJECTS.map(tilesetId));
/** What a made tile is to a walker (the bake asks the sprites; `farChunk.test` holds this to them). */
export function farSolid(ground: number, object: number): number {
  if (ground === Terrain.Sea || ground === Terrain.BlackWater || ground === Terrain.Spring)
    return Solid.Water;
  return object !== 0 && !OPEN.has(object) ? Solid.Full : Solid.None;
}

/** Two octaves, the broad one worth three of the fine one. */
const broad = (x: number, y: number, s: number, fine: number, a: number, b: number): number =>
  (noise(seed, x, y, s, a) * 3 + noise(seed, x, y, fine, b)) >> 2;

const patchOf = (land: FarLandDef, x: number, y: number): FillBiome =>
  land.ground[
    broad(x, y, FAR.patch.scale, FAR.patch.fine, SALT.patch, SALT.patchFine) >= land.second ? 1 : 0
  ];

const raised = (land: FarLandDef, x: number, y: number): boolean =>
  land.rise !== undefined &&
  broad(x, y, FAR.rise.scale, FAR.rise.fine, SALT.rise, SALT.riseFine) >= land.rise.above;

/** A path trodden through what grows here: where a noise crosses its middle. */
const onPath = (land: FarLandDef, x: number, y: number): boolean =>
  land.paths !== undefined &&
  Math.abs(noise(seed, x, y, land.paths.scale, SALT.paths) - 32768) <= land.paths.half;

/** Whether an old track still has its laid ground at a tile. */
function laidAt(x: number, y: number, along: number): boolean {
  const { laid, length } = FAR.track;
  const pct = laid.from - Math.floor(((laid.from - laid.to) * along) / length);
  return h32(seed, x, y, SALT.laid) % 100 < pct;
}

/** What one tile is, before anything that depends on its neighbors. */
interface Spot {
  wall: FarWall | null;
  land: FarLandDef;
  height: number;
}

/** The land of a chunk: its layers, with nothing alive in it yet (`farChunk` in `./index` adds that). */
export function farGround(cx: number, cy: number): Chunk {
  const c = createChunk(cx, cy);
  const S = T + 2;
  const spots: Spot[] = [];
  for (let y = -1; y <= T; y++)
    for (let x = -1; x <= T; x++) {
      const wx = cx * T + x;
      const wy = cy * T + y;
      const wall = wallAt(wx, wy);
      const land = FAR_LANDS[landAt(wx, wy)];
      spots.push({ wall, land, height: wall ? WALL : raised(land, wx, wy) ? RAISED : 0 });
    }
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const i = tileIndex(x, y);
      const k = (y + 1) * S + x + 1;
      const s = spots[k] as Spot;
      c.elevation[i] = s.height;
      const beside = (d: number): Spot => spots[k + d] as Spot;
      if (s.wall) layWall(c, i, cx * T + x, cy * T + y, s.wall, beside(S).wall === null);
      else layLand(c, i, cx * T + x, cy * T + y, s, beside);
      c.collision[i] = farSolid(c.ground[i] as number, c.object[i] as number);
    }
  return c;
}

function layWall(c: Chunk, i: number, x: number, y: number, w: FarWall, face: boolean): void {
  c.ground[i] = w.biome.ground;
  c.object[i] =
    face && w.face ? tilesetId(w.face) : scatterAt(seed, x, y, w.biome, w.biome.ground).object;
}

function layLand(
  c: Chunk,
  i: number,
  x: number,
  y: number,
  s: Spot,
  beside: (d: number) => Spot,
): void {
  const S = T + 2;
  const dry = ashore(x, y);
  if (dry < FAR.sea.sand) {
    c.ground[i] = dry < 0 ? Terrain.Sea : Terrain.Sand;
    return;
  }
  const biome = patchOf(s.land, x, y);
  const track = trackAt(x, y);
  if (track || nearLanding(x, y, FAR.landing)) {
    // An old track, and the ground right beside it, which nothing has closed in on yet.
    const on = track !== null && track.off <= FAR.track.half && laidAt(x, y, track.along);
    c.ground[i] = on ? track.way.track : biome.ground;
    if (!on) c.detail[i] = scatterAt(seed, x, y, biome, biome.ground).detail;
    return;
  }
  c.ground[i] = wetGround(seed, x, y, biome);
  const rise = s.land.rise;
  if (rise && s.height === RAISED) {
    const h = (d: number): number => {
      const b = beside(d);
      return b.wall ? RAISED : b.height;
    };
    const part = cliffPart(RAISED, h(-S), h(1), h(S), h(-1));
    if (part && noise(seed, x, y, FAR.rise.gap, SALT.gap) < FAR.rise.gapAbove) {
      c.object[i] = tilesetId(part === 'face' ? rise.face : rise.top);
      c.ground[i] = biome.ground;
      return;
    }
  }
  if (!onPath(s.land, x, y)) {
    const g = scatterAt(seed, x, y, biome, c.ground[i] as number);
    c.object[i] = g.object;
    c.overhead[i] = g.overhead;
    c.detail[i] = g.detail;
  }
}
