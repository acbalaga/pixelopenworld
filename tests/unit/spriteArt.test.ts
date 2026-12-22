import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../src/content/sprites';
import { Img, outlined } from '../../src/content/sprites/gen/img';
import type { SpriteDef } from '../../src/content/sprites/types';
import { litOutline } from '../../src/content/sprites/palette';
import { bakeAll } from '../../tools/bake-assets/bake';

const creatures = SPRITES.filter((s) => s.id.startsWith('creature.'));

describe('creature animation', () => {
  it('a walk is four different pictures in every facing', () => {
    for (const s of creatures.filter((c) => c.frames['walk_down_0']))
      for (const view of ['down', 'up', 'right']) {
        const seen = new Set([0, 1, 2, 3].map((n) => s.frames[`walk_${view}_${n}`]!.join('\n')));
        expect(seen.size, `${s.id} walk_${view}`).toBe(4);
      }
  });

  it('winding up, striking and being hurt each change the picture', () => {
    for (const s of creatures.filter((c) => c.id !== 'creature.training_dummy'))
      for (const view of ['down', 'up', 'right']) {
        const names = [`idle_${view}_0`, `attack_${view}_0`, `attack_${view}_1`, `hurt_${view}`];
        const seen = new Set(names.map((n) => s.frames[n]!.join('\n')));
        expect(seen.size, `${s.id} ${view}`).toBe(names.length);
      }
  });
});

describe('the outline', () => {
  it('closes the shape: darkest on the shaded side, the dark of the material on the lit side', () => {
    const im = new Img(5, 5);
    im.rect(1, 1, 3, 3, 10);
    const out = outlined(im);
    for (const [x, y] of [
      [4, 2],
      [2, 4],
    ] as const)
      expect(out.get(x, y)).toBe(0);
    for (const [x, y] of [
      [0, 2],
      [2, 0],
    ] as const)
      expect(out.get(x, y)).toBe(litOutline(10));
    expect(litOutline(10)).toBe(8);
    expect(out.get(2, 2)).toBe(10);
  });
});

describe('the atlas', () => {
  it('stores frames with the same pixels once, and points every name at them', () => {
    const flat = Array<string>(4).fill('aaaa');
    const def = (id: string, frames: Record<string, string[]>): SpriteDef => ({
      id,
      group: 'core',
      size: [4, 4],
      origin: [0, 0],
      key: { a: 10, b: 11 },
      frames,
    });
    const files = bakeAll(
      [def('t.one', { x: flat, y: flat }), def('t.two', { x: Array<string>(4).fill('bbbb') })],
      [],
    );
    const text = files.get('manifest.json');
    const { sprites } = JSON.parse(text as string) as {
      sprites: Record<string, { frames: Record<string, { x: number; y: number }> }>;
    };
    expect(sprites['t.one']!.frames['x']).toEqual(sprites['t.one']!.frames['y']);
    expect(sprites['t.two']!.frames['x']).not.toEqual(sprites['t.one']!.frames['x']);
  });
});
