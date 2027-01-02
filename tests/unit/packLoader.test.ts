import { describe, expect, it } from 'vitest';
import type { RegionPack } from '../../src/content/registry';
import { ChunkSource, type RegionManifest } from '../../src/platform/world/chunkSource';
import { memoryStore } from '../../src/platform/world/chunkStore';
import { directLoader } from '../../src/platform/world/loader';
import {
  PACK_REGIONS,
  createPackLoader,
  settleWhenPacksLoad,
  type PackSources,
} from '../../src/platform/world/packs';
import { isMade } from '../../src/platform/world/makers';
import { ChunkStreamer } from '../../src/platform/world/streamer';
import { createChunk, encodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';

/**
 * Region packs load with their region (POW-M8-00): fetched on first need, registered once, and
 * a chunk never joins the world before its region's pack is in.
 */

const pack = (region: string): RegionPack => ({ region }) as RegionPack;

/** Sources whose fetches wait until released, with a log of what was asked for. */
function sources(regions: string[]) {
  const asked: string[] = [];
  const waiting = new Map<string, { ok: () => void; fail: () => void }>();
  const src: Record<string, () => Promise<{ PACK: RegionPack }>> = {};
  for (const r of regions)
    src[r] = () => {
      asked.push(r);
      return new Promise((ok, fail) =>
        waiting.set(r, { ok: () => ok({ PACK: pack(r) }), fail: () => fail(new Error('net')) }),
      );
    };
  return { src: src as PackSources, asked, waiting };
}

function loaderOver(src: PackSources) {
  const got = new Set<string>();
  const order: string[] = [];
  const loader = createPackLoader(
    src,
    (p) => {
      got.add(p.region);
      order.push(p.region);
    },
    (r) => got.has(r),
  );
  return { loader, order };
}

const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('the pack loader', () => {
  it('fetches a pack once, shares a fetch in flight, and registers it', async () => {
    const { src, asked, waiting } = sources(['a']);
    const { loader, order } = loaderOver(src);
    const one = loader.load('a');
    const two = loader.load('a');
    expect(asked).toEqual(['a']);
    expect(loader.ready('a')).toBe(false);
    waiting.get('a')!.ok();
    await Promise.all([one, two]);
    expect(loader.ready('a')).toBe(true);
    await loader.load('a');
    expect(asked).toEqual(['a']);
    expect(order).toEqual(['a']);
  });

  it('forgets a failed fetch, so the next need tries again', async () => {
    const { src, asked, waiting } = sources(['a']);
    const { loader } = loaderOver(src);
    const first = loader.load('a');
    waiting.get('a')!.fail();
    await expect(first).rejects.toThrow('net');
    const again = loader.load('a');
    expect(asked).toEqual(['a', 'a']);
    waiting.get('a')!.ok();
    await again;
    expect(loader.ready('a')).toBe(true);
  });

  it('refuses a region the build has no pack for', async () => {
    const { loader } = loaderOver({});
    expect(loader.has('nowhere')).toBe(false);
    await expect(loader.load('nowhere')).rejects.toThrow('no pack');
  });

  it('has no region named by a word every object answers to', async () => {
    const { loader } = loaderOver({ a: () => Promise.resolve({ PACK: pack('a') }) });
    for (const word of ['constructor', 'toString', '__proto__']) {
      expect(loader.has(word), word).toBe(false);
      await expect(loader.load(word), word).rejects.toThrow('no pack');
      expect(isMade(word), word).toBe(false);
    }
  });

  it('needs no pack for the baker fixture and the dev regions, which have no content', async () => {
    const { loader, order } = loaderOver({});
    await loader.load('dev_stress');
    await loader.load('sample');
    expect(loader.ready('dev_stress')).toBe(true);
    expect(order).toEqual([]);
  });

  it('refuses a pack that is not the region asked for', async () => {
    const { loader } = loaderOver({ a: () => Promise.resolve({ PACK: pack('b') }) });
    await expect(loader.load('a')).rejects.toThrow('is region "b"');
  });

  it('carries each built region and, outside production, the slice', () => {
    expect([...PACK_REGIONS].sort()).toEqual([
      'crown',
      'dawnmeadow',
      'frostspine',
      'glass_desert',
      'ironvale',
      'saltreach',
      'slice',
      'sunken_mire',
      'undercroft',
      'unwritten',
      'whisperwood',
    ]);
  });
});

describe('settlement and packs', () => {
  it('settles once every pack it reads is in', async () => {
    const { src, waiting } = sources(['home', 'here']);
    const { loader } = loaderOver(src);
    const said: string[][] = [];
    const run = settleWhenPacksLoad(
      loader,
      ['home', 'here'],
      () => 'settled',
      (m) => said.push([...m]),
    );
    await flush();
    waiting.get('home')!.ok();
    waiting.get('here')!.ok();
    expect(await run).toBe('settled');
    expect(said).toEqual([]);
  });

  it('leaves the gap for later, and says so, when a pack cannot be loaded', async () => {
    const { src, waiting } = sources(['home', 'here']);
    const { loader } = loaderOver(src);
    let settled = 0;
    const said: string[][] = [];
    const run = settleWhenPacksLoad(
      loader,
      ['home', 'here'],
      () => ++settled,
      (m) => said.push([...m]),
    );
    await flush();
    waiting.get('home')!.ok();
    waiting.get('here')!.fail();
    expect(await run).toBeNull();
    expect(settled).toBe(0);
    expect(said).toEqual([['here']]);
  });
});

describe('the chunk streamer waits for a region pack', () => {
  const W = 10;
  const manifest = (): { out: Map<string, Uint8Array>; m: RegionManifest } => {
    const out = new Map<string, Uint8Array>();
    const files = [];
    for (let cx = 0; cx < W; cx++) {
      const c = createChunk(cx, 0);
      c.ground.fill(1);
      out.set(`chunk-${cx}-0.bin`, encodeChunk(c));
      files.push({ file: `chunk-${cx}-0.bin`, cx, cy: 0, hash: 'a' });
    }
    return { out, m: { region: 'here', hash: 'm', chunks: { w: W, h: 1 }, files } };
  };
  const fetchFn =
    (out: Map<string, Uint8Array>) =>
    async (url: string): Promise<Response> => {
      const f = out.get((url.split('?')[0] as string).split('/').pop() as string);
      return f ? new Response(f.slice().buffer) : new Response('', { status: 404 });
    };
  const pump = async (s: ChunkStreamer, cx: number): Promise<void> => {
    for (let i = 0; i < 50; i++) {
      s.update(cx, 0);
      await new Promise((r) => setTimeout(r, 1));
    }
  };

  it('puts no chunk in the world before its pack, and starts the pack when the window reaches it', async () => {
    const { out, m } = manifest();
    const { src, asked, waiting } = sources(['here', 'there']);
    const { loader } = loaderOver(src);
    const world = new TileWorld();
    // Columns 6 and east are another region's, as a border would make them.
    const s = new ChunkStreamer(
      directLoader(new ChunkSource(memoryStore(), fetchFn(out))),
      m,
      world,
      {
        packs: loader,
        regionOf: (cx) => (cx >= 6 ? 'there' : 'here'),
      },
    );
    await pump(s, 2);
    // The window (columns 0 to 4) has not reached the other region, and nothing is in yet.
    expect(asked).toEqual(['here']);
    expect(world.size).toBe(0);
    waiting.get('here')!.ok();
    await pump(s, 2);
    expect(world.size).toBe(5);
    // Walking east: the window touches column 6, which starts the other pack's fetch.
    await pump(s, 4);
    expect(asked).toEqual(['here', 'there']);
    expect(world.chunk(5, 0)).toBeDefined();
    expect(world.chunk(6, 0)).toBeUndefined();
    waiting.get('there')!.ok();
    await pump(s, 4);
    expect(world.chunk(6, 0)).toBeDefined();
  });

  it('retries a chunk whose pack failed, so the avatar waits at the edge until it loads', async () => {
    const { out, m } = manifest();
    const { src, asked, waiting } = sources(['here']);
    const { loader } = loaderOver(src);
    const world = new TileWorld();
    const s = new ChunkStreamer(
      directLoader(new ChunkSource(memoryStore(), fetchFn(out))),
      m,
      world,
      {
        packs: loader,
      },
    );
    await pump(s, 2);
    waiting.get('here')!.fail();
    await pump(s, 2);
    expect(world.size).toBe(0);
    // The retry waits a pause of 120 updates, then fetches the pack again.
    for (let i = 0; i < 130; i++) s.update(2, 0);
    await pump(s, 2);
    expect(asked.length).toBeGreaterThan(1);
    waiting.get('here')!.ok();
    await pump(s, 2);
    for (let i = 0; i < 130; i++) s.update(2, 0);
    await pump(s, 2);
    expect(world.size).toBe(5);
  });
});
