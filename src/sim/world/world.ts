import { NB } from '../../shared/autotile';
import { TIDE_CLOCK } from '../../content/balance/tide';
import { Terrain } from '../../content/world/tileset';
import { CHUNK_TILES, Solid, tileIndex, type Chunk } from './chunk';

const TIDE_FLOOD_STEP = TIDE_CLOCK.floodStep;

/** Floor division that rounds toward negative infinity, for negative tile coordinates. */
export function floorDiv(a: number, b: number): number {
  return Math.floor(a / b);
}

/** Chunk coordinates run this far either side of zero. Two of them still make a whole number a key can hold. */
const SPAN = 2 ** 25;

/** Numeric chunk key, so lookups in the hot path allocate nothing. */
function chunkKey(cx: number, cy: number): number {
  return (cy + SPAN) * (SPAN * 2) + (cx + SPAN);
}

/** A set of loaded chunks with tile-level queries. */
export class TileWorld {
  private chunks = new Map<number, Chunk>();
  /**
   * The tide height now (0 to 100), set once a tick by the tide system from the world tick. A tile
   * of tide band b is flooded while this is at least b * 10, and then reads as water. Below 0 means
   * no tide is set, so no tile is flooded (tools and tests that never run the sim).
   */
  tideHeight = -1;
  /**
   * Rows of tiles (`y0` up to, not including, `y1`) where the water is held at `height` instead of
   * following the tide: the Tidewell's sluice (POW-M8-06 part B1). Null when nothing is held.
   */
  hold: { y0: number; y1: number; height: number } | null = null;

  constructor(chunks: Iterable<Chunk> = []) {
    for (const c of chunks) this.set(c);
  }

  set(c: Chunk): void {
    this.chunks.set(chunkKey(c.cx, c.cy), c);
  }

  /** Drops a chunk from the loaded set. */
  remove(cx: number, cy: number): void {
    this.chunks.delete(chunkKey(cx, cy));
  }

  /** Number of loaded chunks. */
  get size(): number {
    return this.chunks.size;
  }

  chunk(cx: number, cy: number): Chunk | undefined {
    return this.chunks.get(chunkKey(cx, cy));
  }

  /** Bounds of loaded chunks in tiles, or null if empty. */
  bounds(): { x0: number; y0: number; x1: number; y1: number } | null {
    let b: { x0: number; y0: number; x1: number; y1: number } | null = null;
    for (const c of this.chunks.values()) {
      const x0 = c.cx * CHUNK_TILES;
      const y0 = c.cy * CHUNK_TILES;
      b = b
        ? {
            x0: Math.min(b.x0, x0),
            y0: Math.min(b.y0, y0),
            x1: Math.max(b.x1, x0 + CHUNK_TILES),
            y1: Math.max(b.y1, y0 + CHUNK_TILES),
          }
        : { x0, y0, x1: x0 + CHUNK_TILES, y1: y0 + CHUNK_TILES };
    }
    return b;
  }

  private at(tx: number, ty: number): { c: Chunk; i: number } | null {
    const c = this.chunk(floorDiv(tx, CHUNK_TILES), floorDiv(ty, CHUNK_TILES));
    if (!c) return null;
    return { c, i: tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES) };
  }

  /** Terrain id at a tile, or `fallback` outside the loaded world. */
  terrainAt(tx: number, ty: number, fallback = 0): number {
    const t = this.at(tx, ty);
    return t ? (t.c.ground[t.i] as number) : fallback;
  }

  /**
   * Collision value at a tile. Outside the loaded world counts as solid so nothing walks off the
   * map. A flooded tidal tile reads as water, so walking, spawning and aiming all see it shut.
   */
  solidAt(tx: number, ty: number): number {
    const t = this.at(tx, ty);
    if (!t) return Solid.Full;
    const v = t.c.collision[t.i] as number;
    if (v === Solid.None) {
      const band = t.c.tide[t.i] as number;
      if (band !== 0 && this.heightAt(ty) >= band * TIDE_FLOOD_STEP) return Solid.Water;
    }
    return v;
  }

  /** Tileset id of what stands on a tile, 0 for nothing or outside the loaded world (shade reads it). */
  objectAt(tx: number, ty: number): number {
    const t = this.at(tx, ty);
    return t ? (t.c.object[t.i] as number) : 0;
  }

  /** The water height that governs a row of tiles: the held height inside the sluice's rows. */
  heightAt(ty: number): number {
    const h = this.hold;
    return h && ty >= h.y0 && ty < h.y1 ? h.height : this.tideHeight;
  }

  /** Collision value ignoring the tide: what a tile is at low water. */
  lowSolidAt(tx: number, ty: number): number {
    const t = this.at(tx, ty);
    return t ? (t.c.collision[t.i] as number) : Solid.Full;
  }

  /** Tide band of a tile (0 when it never floods, or outside the loaded world). */
  tideBandAt(tx: number, ty: number): number {
    const t = this.at(tx, ty);
    return t ? (t.c.tide[t.i] as number) : 0;
  }

  /** True while a tidal tile is under water at the tide height last set. */
  isFloodedAt(tx: number, ty: number): boolean {
    const band = this.tideBandAt(tx, ty);
    return band !== 0 && this.heightAt(ty) >= band * TIDE_FLOOD_STEP;
  }

  /**
   * Autotile neighbor mask for a tile of `terrain`: a bit is set where that neighbor has the same
   * terrain. Neighbors outside the loaded world count as set, so the map border draws no edge.
   */
  neighborMask(tx: number, ty: number, terrain: number): number {
    const same = (dx: number, dy: number): boolean => {
      const t = this.terrainAt(tx + dx, ty + dy, terrain);
      // The sea and its shallows are one body of water, so neither foams where it meets the other.
      if (t === Terrain.Shallows && terrain === Terrain.Sea) return true;
      if (t === Terrain.Sea && terrain === Terrain.Shallows) return true;
      return t === 0 || t === terrain;
    };
    return (
      (same(0, -1) ? NB.N : 0) |
      (same(1, -1) ? NB.NE : 0) |
      (same(1, 0) ? NB.E : 0) |
      (same(1, 1) ? NB.SE : 0) |
      (same(0, 1) ? NB.S : 0) |
      (same(-1, 1) ? NB.SW : 0) |
      (same(-1, 0) ? NB.W : 0) |
      (same(-1, -1) ? NB.NW : 0)
    );
  }
}
