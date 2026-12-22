import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { charFor } from '../../src/content/sprites/gen/img';
import { TRANSPARENT } from '../../src/content/sprites/grid';
import { PALETTE, SHADOW, shadedOutline } from '../../src/content/sprites/palette';
import { castOval, colorOutlines, LIT } from '../../src/content/sprites/storybook';
import type { SpriteDef } from '../../src/content/sprites/types';
import { shadeSprite } from '../../tools/bake-assets/shade';

const T = TRANSPARENT;

describe('storybook outlines', () => {
  it('turns a dark line into the deep shade of the color it borders', () => {
    // A 5 x 5 blob of foliage (9) in a ring of the darkest neutral.
    const px = new Uint8Array(25).fill(0);
    for (const i of [6, 7, 8, 11, 12, 13, 16, 17, 18]) px[i] = 9;
    const out = colorOutlines(px, 5, 5);
    expect(out[2]).toBe(shadedOutline(9));
    expect(out[2]).not.toBe(0);
    expect(out[12]).toBe(9);
  });

  it('leaves empty ground empty', () => {
    expect([...colorOutlines(new Uint8Array(9).fill(T), 3, 3)].every((v) => v === T)).toBe(true);
  });
});

describe('storybook light', () => {
  it('keeps every color apart, so nothing merges', () => {
    expect(LIT).toHaveLength(PALETTE.length);
    expect(new Set(LIT).size).toBe(LIT.length);
    expect(LIT.every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
  });
});

describe('cast shadows', () => {
  const box: SpriteDef = {
    id: 'prop.test_box',
    group: 'core',
    size: [8, 8],
    origin: [4, 8],
    key: { '.': null, a: 5 },
    frames: { base: Array.from({ length: 8 }, (_, y) => (y < 2 ? '........' : '.aaaaaa.')) },
  };

  it('goes under the body and never over it', () => {
    const px = new Uint8Array(100).fill(T);
    px[55] = 5;
    castOval(px, 10, 10, { cx: 5, cy: 5, rx: 4, ry: 3 });
    expect(px[55]).toBe(5);
    expect(px.filter((v) => v === SHADOW).length).toBeGreaterThan(20);
  });

  it('pads the picture for the shadow and leaves the body where it was', () => {
    const { def, pad } = shadeSprite(box, false);
    const [l, t, r, b] = pad;
    expect(t).toBe(0);
    expect(r).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(0);
    const rows = def.frames.base as readonly string[];
    expect(rows).toHaveLength(8 + b);
    expect(rows.every((row) => row.length === 8 + l + r)).toBe(true);
    expect(rows.slice(2, 8).every((row) => row.slice(l + 1, l + 7) === charFor(5).repeat(6))).toBe(
      true,
    );
    expect(rows.join('')).toContain(charFor(SHADOW));
  });

  it('gives none to what lies flat, floats, or is an icon', () => {
    for (const id of ['ui.x', 'fx.x', 'boat.x', 'furn.rug_x', 'tile.roof_x', 'icon.sword'])
      expect(shadeSprite({ ...box, id }, false).pad, id).toEqual([0, 0, 0, 0]);
  });

  it('ships shadows on what stands in the world', () => {
    const m = JSON.parse(readFileSync('baked/manifest.json', 'utf8')) as {
      sprites: Record<string, { pad?: readonly number[] }>;
    };
    const pads = Object.entries(m.sprites).filter(([, s]) => s.pad);
    for (const kind of ['creature.', 'prop.', 'furn.', 'prop.tree_'])
      expect(
        pads.some(([id]) => id.startsWith(kind)),
        kind,
      ).toBe(true);
    expect(pads.some(([id]) => /^(ui|font|doll)\./.test(id))).toBe(false);
  });
});
