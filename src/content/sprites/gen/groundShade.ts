import { SUN_PATCHES } from '../storybook';
import type { SpriteDef } from '../types';
import { Img, rng, toSprite } from './img';

/*
 * Sun patches on open grass (D38, POW-M12-07A). They go into a chunk's picture once, when the chunk
 * is painted, so they cost a frame nothing. Banks and edges are worked out by `render/groundPaint.ts`.
 */

const GRASS_LIGHT = 10;

const SUN_SIZE = [20, 12] as const;

/** A pale patch where the sun comes through, as dither: every other px, thinner at its rim. */
function sunPatch(r: () => number): Img {
  const [w, h] = SUN_SIZE;
  const im = new Img(w, h);
  const rx = 5.5 + r() * 3.5;
  const ry = rx * (0.48 + r() * 0.1);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x + 0.5 - w / 2) / rx, (y + 0.5 - h / 2) / ry);
      if (d < 0.72 ? (x + y) % 2 === 0 : d < 1 && x % 2 === 0 && (y + x / 2) % 2 === 0)
        im.set(x, y, GRASS_LIGHT);
    }
  return im;
}

export function sunSprites(): SpriteDef[] {
  const r = rng(1207);
  return Array.from({ length: SUN_PATCHES }, (_, i) =>
    toSprite(`fx.sun_${i}`, 'core', [SUN_SIZE[0] / 2, SUN_SIZE[1] / 2], { base: sunPatch(r) }),
  );
}
