import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { NODES } from '../../src/content/items/recipes';
import { FIXTURES } from '../../src/content/world/fixtures';
import { TILESET } from '../../src/content/world/tileset';
import { PACK } from '../../src/content/regions/dawnmeadow/pack';
import { ART_FAR, ART_FIRST, ART_LATER, artFor } from '../../src/render/artGroups';
import { atlasLoader, type Manifest } from '../../src/render/atlas';
import { decodeChunk } from '../../src/sim/world/chunk';

const manifest = JSON.parse(readFileSync('baked/manifest.json', 'utf8')) as Manifest & {
  tiles: Record<string, { sprite: string }>;
};
const groupOf = (sprite: string): string | undefined => manifest.sprites[sprite]?.group;

/** Every string anywhere in some content. */
function strings(v: unknown, out: Set<string>, seen = new Set<unknown>()): Set<string> {
  if (typeof v === 'string') out.add(v);
  else if (v && typeof v === 'object' && !seen.has(v)) {
    seen.add(v);
    const kids = v instanceof Map ? [...v.entries()] : v instanceof Set ? [...v] : Object.values(v);
    for (const k of kids) strings(k, out, seen);
  }
  return out;
}

describe('which art a start waits for (POW-M12-11)', () => {
  it('names every atlas once', () => {
    expect([...ART_FIRST, ...ART_LATER, ...ART_FAR].sort()).toEqual(
      Object.keys(manifest.atlases).sort(),
    );
  });

  it('is the first land alone for a character who never left it, and all of it for anyone else', () => {
    const all = [...ART_FIRST, ...ART_LATER];
    expect(artFor('dawnmeadow', false)).toEqual(['core', 'ui', 'dungeon']);
    expect(artFor('dawnmeadow', true)).toEqual(all);
    expect(artFor('whisperwood', false)).toEqual(all);
    expect(artFor('slice', false)).toEqual(all);
    expect(artFor('unwritten', true)).toEqual([...all, ...ART_FAR]);
  });

  it("Dawnmeadow's ground, creatures, people and places are all drawn from what it waits for", () => {
    const home = new Set(artFor('dawnmeadow', false));
    const wrong = new Set<string>();
    const dir = join('baked', 'world', 'dawnmeadow');
    const used = new Set<number>();
    const kinds = new Set<string>();
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.bin'))) {
      const c = decodeChunk(new Uint8Array(readFileSync(join(dir, f))));
      for (const layer of [c.ground, c.detail, c.object, c.overhead])
        for (const t of layer) used.add(t);
      for (const o of c.objects) kinds.add(o.kind);
    }
    expect(used.size).toBeGreaterThan(50);
    // A tile's number is one more than its place in the list: 0 is no tile.
    const names = [...used].filter((t) => t > 0).map((t) => TILESET[t - 1] as string);
    for (const n of names) {
      const g = groupOf(manifest.tiles[n]?.sprite ?? '');
      if (g && !home.has(g)) wrong.add(`tile ${n}: ${g}`);
    }
    // What stands on it: doors, chests, veins and the rest, by their definitions.
    const things = [...kinds].flatMap((k) => [k, FIXTURES[k], NODES[k]]);
    expect(kinds.size).toBeGreaterThan(300);
    for (const s of strings([PACK, things], new Set())) {
      const g = groupOf(s);
      if (g && !home.has(g)) wrong.add(`${s}: ${g}`);
    }
    expect([...wrong]).toEqual([]);
  });
});

describe('an atlas whose images arrive later', () => {
  const m: Manifest = {
    version: 1,
    atlases: {
      core: { image: 'c', width: 8, height: 8 },
      far: { image: 'f', width: 8, height: 8 },
      other: { image: 'o', width: 8, height: 8 },
    },
    sprites: Object.fromEntries(
      ['core', 'far', 'other'].map((group) => [
        `prop.${group}`,
        {
          group,
          size: [4, 6],
          origin: [2, 6],
          frames: { base: { x: 0, y: 0, w: 4, h: 6 } },
          anims: {},
        },
      ]),
    ),
  };
  const img = (id: string): CanvasImageSource => ({ id }) as unknown as CanvasImageSource;

  it('knows every frame at once, draws clear until the image is in, and fetches a group once', async () => {
    const open = vi.fn((u: string) => Promise.resolve(img(u)));
    const { atlas, bring } = atlasLoader(m, { core: 'core.png', far: 'far.png' }, open, () =>
      img('clear'),
    );
    const far = atlas.frame('prop.far', 'base');
    expect(atlas.height(far)).toBe(6);
    expect(atlas.image(far)).toEqual(img('clear'));
    await bring(['core']);
    expect(atlas.image(atlas.frame('prop.core', 'base'))).toEqual(img('core.png'));
    expect(atlas.image(far)).toEqual(img('clear'));
    await Promise.all([bring(['far', 'core']), bring(['far'])]);
    expect(atlas.image(far)).toEqual(img('far.png'));
    expect(open).toHaveBeenCalledTimes(2);
    // A group with no url is not part of this atlas, and asking for it is not an error.
    await bring(['other']);
    expect(atlas.has('prop.other', 'base')).toBe(false);
  });

  it('a failed image rejects, and the next call tries again', async () => {
    let up = false;
    const open = (u: string): Promise<CanvasImageSource> =>
      up ? Promise.resolve(img(u)) : Promise.reject(new Error('offline'));
    const { atlas, bring } = atlasLoader(m, { core: 'core.png' }, open, () => img('clear'));
    await expect(bring(['core'])).rejects.toThrow('offline');
    up = true;
    await bring(['core']);
    expect(atlas.image(atlas.frame('prop.core', 'base'))).toEqual(img('core.png'));
  });
});
