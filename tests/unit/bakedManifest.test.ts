import { describe, expect, it } from 'vitest';
import { loadBakedManifest } from '../../src/render/bakedManifest';

// POW-M6-37: the atlas manifest is fetched, not bundled, and a failed read is tried again.
describe('loadBakedManifest', () => {
  it('reads the manifest once, shares it, and tries again after a failure', async () => {
    let calls = 0;
    const bad = (async () => {
      calls++;
      return new Response('no', { status: 503 });
    }) as typeof fetch;
    await expect(loadBakedManifest(bad)).rejects.toThrow('HTTP 503');
    const good = (async () => {
      calls++;
      return new Response(JSON.stringify({ version: 1, atlases: {}, sprites: {} }));
    }) as typeof fetch;
    const a = await loadBakedManifest<{ version: number }>(good);
    const b = await loadBakedManifest<{ version: number }>(bad);
    expect(a.version).toBe(1);
    expect(b).toBe(a);
    expect(calls).toBe(2);
  });
});
