import { blocks } from '../../src/sim/systems/collision';
import { CHUNK_TILES, tileIndex, type Chunk } from '../../src/sim/world/chunk';
import { blockOf, countRevealed, revealBlock, type Fog } from '../../src/sim/world/fog';

/** The blocks of a region an avatar can stand in, as the manifest keeps them (POW-M6-29). */
export interface ReachableBlocks {
  /** How many blocks are set in `fog`. The map percent divides by this. */
  count: number;
  /** One bit per block, in the same layout as a saved fog, so the two can be compared directly. */
  fog: Fog;
}

/**
 * Flood fills from the wake points and Waystones over every tile the movement code lets an
 * avatar stand on (`blocks` in `sim/systems/collision`: open ground and bridges, not walls, cliffs
 * or water), four ways. A block is reachable when any of its tiles is. Returns null when nothing
 * can be reached, so a region without seeds keeps counting every block.
 */
export function reachableBlocks(
  chunks: readonly Chunk[],
  chunksW: number,
  chunksH: number,
  seeds: readonly { x: number; y: number }[],
  /** Ground that can be walked and is not to be explored. */
  apart: (x: number, y: number) => boolean = () => false,
): ReachableBlocks | null {
  const w = chunksW * CHUNK_TILES;
  const h = chunksH * CHUNK_TILES;
  const byPos = new Map<number, Chunk>();
  for (const c of chunks) byPos.set(c.cy * chunksW + c.cx, c);
  const open = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= w || y >= h || apart(x, y)) return false;
    const c = byPos.get(Math.floor(y / CHUNK_TILES) * chunksW + Math.floor(x / CHUNK_TILES));
    return !!c && !blocks(c.collision[tileIndex(x % CHUNK_TILES, y % CHUNK_TILES)] as number);
  };
  const seen = new Uint8Array(w * h);
  const queue: number[] = [];
  const push = (x: number, y: number): void => {
    if (!open(x, y) || seen[y * w + x]) return;
    seen[y * w + x] = 1;
    queue.push(y * w + x);
  };
  for (const s of seeds) {
    // A Waystone stands on a solid tile, so its neighbours are seeds too.
    push(s.x, s.y);
    push(s.x + 1, s.y);
    push(s.x - 1, s.y);
    push(s.x, s.y + 1);
    push(s.x, s.y - 1);
  }
  const fog: Fog = {};
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head] as number;
    const x = i % w;
    const y = (i - x) / w;
    revealBlock(fog, blockOf(x), blockOf(y));
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  const count = countRevealed(fog);
  return count === 0 ? null : { count, fog };
}
