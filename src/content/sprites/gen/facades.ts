import type { SpriteDef } from '../types';
import { fill, windowIn } from './groundKit';
import { Img, outlined, rng, shadedEllipse, speckle, toSprite, type Tones4 } from './img';

/**
 * House fronts above the ground floor (POW-M12-31). A front was one panel, stone footing and all,
 * laid again on every row. These are what the rows over the door look like: no footing, a band where
 * a floor ends, and shutters. `content/world/facades.ts` says which walls take them.
 */
const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const ROOF: Tones4 = [20, 21, 22, 23];
const ORIGIN_TILE = [8, 14] as const;

interface Front {
  id: string;
  wall: number;
  worn: number;
  shade: number;
  shutter: Tones4;
  /** Dark posts and braces show in the wall. */
  framed: boolean;
}

const FRONTS: readonly Front[] = [
  { id: 'plaster', wall: 39, worn: 3, shade: 38, shutter: LEAF, framed: false },
  { id: 'timber', wall: 7, worn: 3, shade: 6, shutter: [20, 40, 21, 42], framed: true },
  { id: 'lime', wall: 3, worn: 2, shade: 2, shutter: WATER, framed: false },
];

/** A stretch of wall. The row under the roof is in its shade, and the one over the door carries the floor above. */
function plain(f: Front, seed: number, row: 'eave' | 'mid' | 'floor'): Img {
  const im = fill(f.wall);
  speckle(im, rng(seed), f.worn, 0.07);
  if (f.framed) {
    im.rect(0, 0, 0, 15, WOOD[1]);
    im.rect(1, 0, 1, 15, WOOD[0]);
  }
  if (row === 'eave') {
    im.rect(0, 0, 15, 1, f.shade === 6 ? WOOD[1] : f.shade);
    im.rect(0, 0, 15, 0, WOOD[0]);
  } else if (row === 'floor') {
    // Where the upper floor rests: a beam with its ends showing.
    im.rect(0, 12, 15, 14, WOOD[1]);
    im.rect(0, 12, 15, 12, WOOD[2]);
    im.rect(0, 15, 15, 15, f.shade === 6 ? WOOD[1] : f.shade);
    for (const x of [3, 11]) {
      im.rect(x, 12, x + 1, 14, WOOD[3]);
      im.rect(x, 14, x + 1, 14, WOOD[0]);
    }
  }
  return im;
}

/** An upper window with its shutters back, and on some a box of flowers under it. */
function window(f: Front, seed: number, flowers: boolean): Img {
  const im = plain(f, seed, 'eave');
  windowIn(im, 5, 3, 10, 10);
  for (const x of [1, 12]) {
    im.rect(x, 3, x + 2, 11, f.shutter[1]);
    im.rect(x, 3, x, 11, f.shutter[2]);
    im.rect(x, 3, x + 2, 3, f.shutter[2]);
    for (const y of [5, 7, 9]) im.rect(x + 1, y, x + 2, y, f.shutter[0]);
  }
  if (flowers) {
    im.rect(4, 12, 11, 13, WOOD[1]);
    im.rect(4, 13, 11, 13, WOOD[0]);
    im.rect(4, 11, 11, 11, LEAF[2]);
    for (const x of [4, 7, 10]) im.set(x, 10, ROOF[1]);
    for (const x of [5, 9]) im.set(x, 11, 47);
  }
  return im;
}

/** The well in Hearthford's square: a round of dressed stone under a small tiled roof. */
function townWell(): SpriteDef {
  const im = new Img(48, 46);
  const cx = 23.5;
  // The drum, then its rim, then the water a little way down.
  im.rect(7, 31, 40, 38, STONE[1]);
  shadedEllipse(im, cx, 38, 17, 6, [STONE[0], STONE[1], STONE[1], STONE[1]]);
  for (const [y, from] of [
    [35, 3],
    [39, 7],
  ] as const)
    for (let x = 7; x <= 40; x++) {
      const dip = Math.round(Math.sin(((x - 7) / 33) * Math.PI) * 4);
      im.set(x, y + dip, STONE[0]);
      if ((x + from) % 8 === 0) im.rect(x, y + dip - 3, x, y + dip, STONE[0]);
    }
  im.rect(8, 33, 10, 38, STONE[2]);
  shadedEllipse(im, cx, 30, 17, 6, [STONE[1], STONE[2], STONE[2], STONE[3]]);
  shadedEllipse(im, cx, 30, 12, 4, [WATER[0], WATER[0], WATER[0], WATER[1]]);
  im.rect(17, 31, 22, 31, WATER[2]);
  im.rect(26, 32, 28, 32, WATER[2]);
  // Posts, the beam with its rope, and a bucket over the water.
  for (const x of [7, 38]) {
    im.rect(x, 12, x + 2, 31, WOOD[1]);
    im.rect(x, 12, x, 31, WOOD[2]);
  }
  im.rect(8, 15, 39, 16, WOOD[1]);
  im.rect(8, 15, 39, 15, WOOD[3]);
  im.rect(21, 14, 26, 17, WOOD[2]);
  im.rect(23, 17, 23, 23, 45);
  im.rect(21, 23, 26, 27, WOOD[2]);
  im.rect(25, 23, 26, 27, WOOD[1]);
  im.rect(21, 24, 26, 24, STONE[2]);
  // The roof: two courses of red tile, a ridge that catches the light.
  for (let y = 1; y <= 12; y++) {
    const half = 14 + Math.round(y * 0.6);
    for (let x = 24 - half; x < 24 + half; x++) {
      const lap = (x + (y < 7 ? 0 : 2)) % 5;
      im.set(x, y, y === 6 || y === 12 ? ROOF[0] : lap === 0 ? ROOF[0] : lap < 3 ? ROOF[1] : 22);
    }
  }
  im.rect(9, 1, 38, 1, ROOF[3]);
  return toSprite('tile.town_well', 'core', [24, 43], { base: outlined(im) });
}

export function facadeSprites(): SpriteDef[] {
  return [
    ...FRONTS.map((f, i) =>
      toSprite(`tile.front_${f.id}`, 'core', ORIGIN_TILE, {
        eave: plain(f, 900 + i * 10, 'eave'),
        mid: plain(f, 904 + i * 10, 'mid'),
        floor: plain(f, 901 + i * 10, 'floor'),
        window_0: window(f, 902 + i * 10, false),
        window_1: window(f, 903 + i * 10, true),
      }),
    ),
    townWell(),
    // Nothing to see, and nothing walks through it: the sides of what is wider than a tile.
    toSprite('tile.solid', 'core', ORIGIN_TILE, { base: new Img(16, 16) }),
  ];
}
