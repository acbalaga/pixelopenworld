import { MAP_BALANCE } from '../../src/content/balance/map';
import { BLOCKS_PER_CHUNK, type Fog } from '../../src/sim/world/fog';
import { CHUNK_TILES, Solid, tileIndex, type Chunk } from '../../src/sim/world/chunk';
import { chunkKey } from '../../src/sim/world/window';

/** The ground the avatar can stand on, as fog-shaped bits, and how many blocks it touches. */
export interface Reach {
  /** Count of blocks that hold at least one reachable tile. */
  reachableBlocks: number;
  /** One bit per reachable block in the same layout as fog. A chunk with none has no entry. */
  reachable: Fog;
}

/**
 * Flood fill over walkable tiles from the wake points and Waystones (POW-M6-29). Walkable is what
 * movement lets through: collision `None`. Movement blocks both `Full` and `Water`, so lakes and
 * open sea are not reachable and neither is ground only a cliff or the sea would let you reach.
 * Four neighbours only: the avatar's box cannot squeeze through a diagonal gap. Deterministic.
 */
export function reachOf(
  chunks: readonly Chunk[],
  size: { w: number; h: number },
  starts: readonly { x: number; y: number }[],
): Reach {
  const W = size.w * CHUNK_TILES;
  const H = size.h * CHUNK_TILES;
  const open = new Uint8Array(W * H);
  for (const c of chunks)
    for (let ly = 0; ly < CHUNK_TILES; ly++)
      for (let lx = 0; lx < CHUNK_TILES; lx++) {
        const x = c.cx * CHUNK_TILES + lx;
        const y = c.cy * CHUNK_TILES + ly;
        if (x < W && y < H && c.collision[tileIndex(lx, ly)] === Solid.None) open[y * W + x] = 1;
      }
  const seen = new Uint8Array(W * H);
  const stack: number[] = [];
  const push = (x: number, y: number): void => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (open[i] && !seen[i]) {
      seen[i] = 1;
      stack.push(i);
    }
  };
  for (const s of starts) push(s.x, s.y);
  while (stack.length > 0) {
    const i = stack.pop() as number;
    const x = i % W;
    const y = (i - x) / W;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  const bt = MAP_BALANCE.blockTiles;
  const bits = new Map<string, number[]>();
  let reachableBlocks = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!seen[y * W + x]) continue;
      const bx = Math.floor(x / bt);
      const by = Math.floor(y / bt);
      const cx = Math.floor(bx / BLOCKS_PER_CHUNK);
      const cy = Math.floor(by / BLOCKS_PER_CHUNK);
      const key = chunkKey(cx, cy);
      let rows = bits.get(key);
      if (!rows) {
        rows = new Array<number>(BLOCKS_PER_CHUNK).fill(0);
        bits.set(key, rows);
      }
      const lx = bx - cx * BLOCKS_PER_CHUNK;
      const ly = by - cy * BLOCKS_PER_CHUNK;
      if (((rows[ly] as number) >> lx) & 1) continue;
      rows[ly] = (rows[ly] as number) | (1 << lx);
      reachableBlocks++;
    }
  const reachable: Fog = {};
  for (const key of [...bits.keys()].sort())
    reachable[key] = (bits.get(key) as number[])
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('');
  return { reachableBlocks, reachable };
}
