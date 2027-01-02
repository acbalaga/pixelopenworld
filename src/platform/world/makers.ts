import type { Chunk } from '../../sim/world/chunk';
import type { RegionManifest } from './chunkSource';

/**
 * Regions that are made and not baked (POW-M11-02): there are no files to fetch, and a chunk comes out of a
 * maker instead, the same bytes every time. The maker is loaded where it runs, in the chunk worker, so the
 * game thread carries none of it.
 */

export type ChunkMaker = (cx: number, cy: number) => Chunk;

const MAKERS: Readonly<Record<string, () => Promise<ChunkMaker>>> = {
  unwritten: () => import('../../sim/world/far').then((m) => m.farChunk),
};

export const isMade = (region: string): boolean => Object.hasOwn(MAKERS, region);

/** The manifest of a made region. It has no edge, and nothing to keep for later. */
export const madeManifest = (region: string): RegionManifest => ({
  region,
  hash: 'made',
  chunks: { w: 0, h: 0 },
  files: [],
  made: true,
});

const loaded = new Map<string, Promise<ChunkMaker>>();

/** Makes a chunk, loading the maker the first time. A maker that did not arrive is asked for again. */
export async function makeChunk(region: string, cx: number, cy: number): Promise<Chunk> {
  let maker = loaded.get(region);
  if (!maker) {
    const source = MAKERS[region];
    if (!source) throw new Error(`no maker for region "${region}"`);
    maker = source();
    loaded.set(region, maker);
    maker.catch(() => loaded.delete(region));
  }
  return (await maker)(cx, cy);
}
