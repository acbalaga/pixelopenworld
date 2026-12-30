import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SPRITES, TILES } from '../../src/content/sprites';
import { gridFromDef } from '../../src/content/sprites/grid';
import { PALETTE, ALL_RAMPS } from '../../src/content/sprites/palette';
import type { SpriteDef } from '../../src/content/sprites/types';
import { bakeAll } from '../../tools/bake-assets/bake';
import { validateDefs } from '../../tools/bake-assets/validate';
import { Atlas, type Manifest } from '../../src/render/atlas';

const good: SpriteDef = {
  id: 'test.thing',
  group: 'core',
  size: [4, 2],
  origin: [2, 2],
  key: { '.': null, a: 3 },
  frames: { f0: ['.aa.', 'a..a'] },
};
const with_ = (patch: Partial<SpriteDef>): SpriteDef => ({ ...good, ...patch });

describe('palette', () => {
  it('has 64 colors, all valid hex, no duplicates: 12 ramps of 4, then the 16 of the shading pass (D38)', () => {
    expect(PALETTE).toHaveLength(64);
    expect(new Set(PALETTE).size).toBe(64);
    expect(ALL_RAMPS).toHaveLength(12);
    for (const c of PALETTE) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    expect(ALL_RAMPS.flatMap((r) => r.indices).sort((a, b) => a - b)).toEqual([
      ...Array(48).keys(),
    ]);
  });

  it('ramps get lighter step by step', () => {
    const lum = (c: string): number => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [
        number,
        number,
        number,
      ];
      return 0.3 * r + 0.59 * g + 0.11 * b;
    };
    for (const r of ALL_RAMPS) {
      const l = r.indices.map((i) => lum(PALETTE[i] as string));
      expect([...l].sort((a, b) => a - b)).toEqual(l);
    }
  });
});

describe('validation', () => {
  it('accepts the shipped content', () => {
    expect(validateDefs(SPRITES, TILES)).toEqual([]);
  });

  it('wrong row width names sprite, frame and row', () => {
    const e = validateDefs([with_({ frames: { f0: ['.aa.', 'a..'] } })], []);
    expect(e).toEqual(['sprite test.thing frame f0 row 1: width 3, expected 4']);
  });

  it('unknown key character names sprite, frame and row', () => {
    const e = validateDefs([with_({ frames: { f0: ['.aa.', 'a.z.'] } })], []);
    expect(e).toEqual(["sprite test.thing frame f0 row 1: unknown key character 'z'"]);
  });

  it('out-of-palette index names sprite, frame and row', () => {
    const e = validateDefs([with_({ key: { '.': null, a: 70 } })], []);
    expect(
      e.some((m) =>
        m.startsWith("sprite test.thing frame f0 row 0: character 'a' maps to palette index 70"),
      ),
    ).toBe(true);
  });

  it('wrong row count, bad anim frame, bad origin, bad tile refs', () => {
    expect(validateDefs([with_({ frames: { f0: ['.aa.'] } })], [])[0]).toContain(
      '1 rows, expected 2',
    );
    expect(validateDefs([with_({ anims: { go: { frames: ['nope'], fps: 4 } } })], [])[0]).toContain(
      "unknown frame 'nope'",
    );
    expect(validateDefs([with_({ origin: [9, 0] })], [])[0]).toContain('origin');
    const tile = {
      id: 'tile.t',
      sprite: 'test.nope',
      frame: 'f0',
      layer: 'ground',
      collision: 'none',
      tags: [],
    } as const;
    expect(validateDefs([good], [tile])[0]).toContain("unknown sprite 'test.nope'");
    expect(validateDefs([good], [{ ...tile, sprite: 'test.thing', frame: 'zz' }])[0]).toContain(
      "no frame 'zz'",
    );
  });

  it('bake refuses invalid content with every error listed', () => {
    expect(() => bakeAll([with_({ frames: { f0: ['.aa.', 'a..'] } })], [])).toThrow(
      /row 1: width 3/,
    );
  });
});

// A full bake takes 25 s or more on a slow runner, so each test gets room for two.
// The first one is kept for every test that only reads it.
let firstBake: ReturnType<typeof bakeAll> | undefined;
const baked = (): ReturnType<typeof bakeAll> => (firstBake ??= bakeAll(SPRITES, TILES));

describe('bake', { timeout: 120_000 }, () => {
  it('running twice gives byte-identical output', () => {
    const a = baked();
    const b = bakeAll(SPRITES, TILES);
    expect([...a.keys()]).toEqual([...b.keys()]);
    for (const [k, v] of a)
      expect(Buffer.from(v)).toEqual(Buffer.from(b.get(k) as Uint8Array | string));
  });

  it('committed baked/ matches the definitions (the CI drift check, run here too)', () => {
    const out = baked();
    const dir = join(__dirname, '..', '..', 'baked');
    const on = readdirSync(dir)
      .filter((n) => n !== '.gitkeep' && n !== 'world')
      .sort();
    expect(on).toEqual([...out.keys()].sort());
    expect(readFileSync(join(dir, 'manifest.json'), 'utf8')).toBe(out.get('manifest.json'));
  });

  it('frames do not overlap in the atlas and stay inside it', () => {
    const m = JSON.parse(baked().get('manifest.json') as string) as Manifest;
    for (const [group, a] of Object.entries(m.atlases)) {
      // Frames share a place only when their pixels are the same. All other places are apart.
      const places = new Map<string, { x: number; y: number; w: number; h: number }>();
      const pixels = new Map<string, string>();
      for (const s of SPRITES) {
        if (s.group !== group) continue;
        for (const [f, rect] of Object.entries(m.sprites[s.id]!.frames)) {
          const at = JSON.stringify(rect);
          const drawn = gridFromDef(s, f).join();
          if ((pixels.get(at) ?? drawn) !== drawn) throw new Error(`${s.id}#${f} shares ${at}`);
          pixels.set(at, drawn);
          places.set(at, rect);
        }
      }
      const rects = [...places.values()];
      expect(rects.length, group).toBeGreaterThan(0);
      for (const r of rects) {
        expect(r.x + r.w).toBeLessThanOrEqual(a.width);
        expect(r.y + r.h).toBeLessThanOrEqual(a.height);
      }
      // One assertion per atlas, on the pairs that overlap: one per pair is millions of them.
      const overlaps: string[] = [];
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const p = rects[i] as (typeof rects)[number];
          const q = rects[j] as (typeof rects)[number];
          if (p.x + p.w > q.x && q.x + q.w > p.x && p.y + p.h > q.y && q.y + q.h > p.y)
            overlaps.push(`${JSON.stringify(p)} and ${JSON.stringify(q)}`);
        }
      }
      expect(overlaps, group).toEqual([]);
    }
  });
});

describe('runtime atlas', () => {
  const m = JSON.parse(baked().get('manifest.json') as string) as Manifest;
  const atlas = new Atlas(m, {
    core: {} as CanvasImageSource,
    ui: {} as CanvasImageSource,
    'region-2': {} as CanvasImageSource,
    'region-3': {} as CanvasImageSource,
    'region-4': {} as CanvasImageSource,
    'region-5': {} as CanvasImageSource,
    'region-6': {} as CanvasImageSource,
    'region-7': {} as CanvasImageSource,
    'region-8': {} as CanvasImageSource,
    'region-9': {} as CanvasImageSource,
    'region-10': {} as CanvasImageSource,
    dungeon: {} as CanvasImageSource,
  });

  it('resolves handles and rejects unknown names', () => {
    const h = atlas.frame('doll.body_a', 'walk_down_0');
    expect(atlas.width(h)).toBe(24);
    expect(atlas.height(h)).toBe(32);
    expect(atlas.originX(h)).toBe(12);
    expect(() => atlas.frame('nope', 'x')).toThrow();
    expect(() => atlas.anim('tile.water', 'nope')).toThrow();
  });

  it('plays animations by time and loops', () => {
    const walk = atlas.anim('doll.body_a', 'walk_down');
    const f = (ms: number): number => atlas.animFrame(walk, ms);
    expect(f(0)).toBe(atlas.frame('doll.body_a', 'walk_down_0'));
    expect(f(125)).toBe(atlas.frame('doll.body_a', 'walk_down_1'));
    expect(f(375)).toBe(atlas.frame('doll.body_a', 'walk_down_3'));
    expect(f(500)).toBe(f(0));
    expect(atlas.animFlip(walk)).toBe(false);
    expect(atlas.animFlip(atlas.anim('doll.body_a', 'walk_left'))).toBe(true);
  });
});

describe('palette extension keeps the approved colors', () => {
  it('indices 0 to 31 are the colors approved first', () => {
    const approved = [
      '#1a1614',
      '#4a423e',
      '#a89f94',
      '#f1ebdf',
      '#4a2a2c',
      '#8a5a3b',
      '#c68a58',
      '#efc08c',
      '#1f3d3a',
      '#2f6b3a',
      '#5c9a3f',
      '#a6c75a',
      '#1f2f6b',
      '#2f5fa8',
      '#4f95d0',
      '#9fd4ea',
      '#34374a',
      '#5b5f73',
      '#8c8d96',
      '#c4c0b6',
      '#6e1f2a',
      '#c2402a',
      '#ef8a2e',
      '#ffd96a',
      '#3b1f5e',
      '#6d3fa8',
      '#a56bdb',
      '#dcb4f5',
      '#2c3a47',
      '#5f7a8a',
      '#9db8c4',
      '#e4f0f2',
    ];
    expect(PALETTE.slice(0, 32)).toEqual(approved);
  });
});
