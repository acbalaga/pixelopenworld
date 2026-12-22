import { BLOB_MASKS, NB } from '../../../shared/autotile';
import { SHADOW } from '../palette';
import type { SpriteDef } from '../types';
import { blobFrameName, blobMask } from './autotile';
import { Img, rng, toSprite } from './img';

/*
 * What the storybook pass paints on the ground (D38, POW-M12-07A). All of it goes into a chunk's
 * picture once, when the chunk is painted, so it costs a frame nothing.
 */

const GRASS = 9;
const GRASS_LIGHT = 10;
const GRASS_DARK = 8;

/** How far the shade runs in from the water, px: about half a tile. */
const BANK_PX = 6;

/** The shade's inner edge wanders by a px, the same way on both sides of a tile border. */
const WANDER = [0, 1, 1, 0, 0, -1, -1, 0, 1, 1, 0, 0, 0, -1, 0, 0] as const;

/**
 * Banks next to water, so the water sits lower than the ground. A set bit is a neighbor that is not
 * water. The picture is shade along every side, and at every corner, where the bit is clear.
 */
function bankFrame(mask: number): Img {
  const im = new Img(16, 16);
  const open = (b: number): boolean => (mask & b) === 0;
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const along = BANK_PX + (WANDER[x] as number);
      const down = BANK_PX + (WANDER[y] as number);
      const right = 15 - x;
      const below = 15 - y;
      const corner = (b: number, dx: number, dy: number): boolean =>
        open(b) && dx * dx + dy * dy < BANK_PX * BANK_PX;
      if (
        (open(NB.N) && y < along) ||
        (open(NB.S) && below < along) ||
        (open(NB.W) && x < down) ||
        (open(NB.E) && right < down) ||
        corner(NB.NW, x, y) ||
        corner(NB.NE, right, y) ||
        corner(NB.SW, x, below) ||
        corner(NB.SE, right, below)
      )
        im.set(x, y, SHADOW);
    }
  return im;
}

/**
 * Grass growing over the edge of laid stone and bare rock, so a square is not a set of boxes. A set
 * bit is a neighbor that is not grass. The edge is the same profile dirt and water have.
 */
function lipFrame(index: number, r: () => number): Img {
  const im = new Img(16, 16);
  const m = blobMask(index);
  const at = (x: number, y: number): string => m[y]?.[x] ?? '#';
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const c = at(x, y);
      if (c === '.') im.set(x, y, r() < 0.22 ? GRASS_LIGHT : GRASS);
      else if (c === 'e') im.set(x, y, GRASS_DARK);
      // The lip stands a little proud of the stone, so it shades the px below and right of it.
      else if (at(x, y - 1) === 'e' || at(x - 1, y) === 'e') im.set(x, y, SHADOW);
    }
  return im;
}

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

/** How many sun patches there are to pick from. */
export const SUN_PATCHES = 3;

/** The ground pass's sprites: `auto.bank` and `auto.grass_lip` as 47-tile sets, and `fx.sun_*`. */
export function groundShadeSprites(): SpriteDef[] {
  const r = rng(1207);
  const set = (id: string, draw: (index: number, mask: number) => Img): SpriteDef =>
    toSprite(
      id,
      'core',
      [0, 0],
      Object.fromEntries(BLOB_MASKS.map((mask, i) => [blobFrameName(i, 0), draw(i, mask)])),
    );
  return [
    set('auto.bank', (_, mask) => bankFrame(mask)),
    set('auto.grass_lip', (i) => lipFrame(i, r)),
    ...Array.from({ length: SUN_PATCHES }, (_, i) =>
      toSprite(`fx.sun_${i}`, 'core', [SUN_SIZE[0] / 2, SUN_SIZE[1] / 2], { base: sunPatch(r) }),
    ),
  ];
}
