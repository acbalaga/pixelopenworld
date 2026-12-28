import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * What was left in the streets under the Crown (POW-M9-27): stalls with their awnings still up, stock on
 * the shelves, boats, washing, and the moss that has moved in since. In the `region-8` atlas with the
 * rest of the region's art, and lit from the top left like it.
 */

const GROUP = 'region-8' as const;
const DARK = 0;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const GOLD: Tones4 = [44, 45, 46, 47];

const draw = (id: string, paint: (im: Img) => void, w = 16, h = 16): SpriteDef => {
  const im = new Img(w, h);
  paint(im);
  return toSprite(id, GROUP, w === 16 && h === 16 ? [8, 14] : [w >> 1, h - 3], {
    base: outlined(im),
  });
};
const flat = (id: string, paint: (im: Img) => void): SpriteDef => {
  const im = new Img(16, 16);
  paint(im);
  return toSprite(id, GROUP, [8, 14], { base: im });
};

/** A market stall under a striped awning, with something on the counter that never sold. */
const stall = (v: 0 | 1): SpriteDef =>
  draw(
    `tile.under_stall_${v}`,
    (im) => {
      const cloth = v === 0 ? FLAME : VIOLET;
      for (const x of [4, 41]) im.rect(x, 12, x + 1, 36, WOOD[1]);
      // The counter, and what stands on it.
      im.rect(3, 25, 43, 28, WOOD[3]);
      im.rect(3, 28, 43, 28, WOOD[1]);
      im.rect(5, 29, 41, 36, WOOD[1]);
      for (let x = 9; x < 41; x += 6) im.rect(x, 29, x, 36, WOOD[0]);
      if (v === 0) {
        for (const x of [10, 17, 24]) shadedEllipse(im, x, 23, 3, 2.4, GOLD);
        im.rect(31, 18, 37, 24, WATER[1]);
        im.rect(31, 18, 32, 24, WATER[2]);
        im.rect(33, 16, 35, 17, WATER[2]);
      } else {
        for (const x of [9, 14, 19]) {
          im.rect(x, 17, x + 2, 24, PALE);
          im.rect(x + 1, 15, x + 1, 16, FLAME[3]);
        }
        im.rect(27, 20, 37, 24, WOOD[2]);
        im.rect(27, 20, 37, 20, GOLD[2]);
        im.rect(29, 22, 35, 23, ROSE[2]);
      }
      // The awning, scalloped along its front.
      for (let y = 2; y < 13; y++) {
        const k = Math.round((12 - y) * 0.3);
        for (let x = 1 + k; x < 46 - k; x++) {
          const stripe = Math.floor(x / 6) % 2 === 0;
          im.set(x, y, stripe ? (y < 4 ? cloth[3] : cloth[2]) : y < 4 ? PALE : STONE[3]);
        }
      }
      for (let x = 1; x < 46; x++) {
        const stripe = Math.floor(x / 6) % 2 === 0;
        const drop = x % 6 === 0 || x % 6 === 5 ? 1 : 3;
        im.rect(x, 13, x, 12 + drop, stripe ? cloth[1] : STONE[2]);
      }
    },
    47,
    39,
  );

/** A rowing boat with its oars shipped, drawn up or tied up. */
const boat = (): SpriteDef =>
  draw(
    'tile.under_boat',
    (im) => {
      for (let y = 6; y < 17; y++) {
        const k = Math.round(Math.abs(y - 9) * 0.9);
        im.rect(1 + k, y, 40 - k, y, y < 8 ? WOOD[3] : y < 13 ? WOOD[2] : WOOD[1]);
      }
      im.rect(6, 8, 35, 11, WOOD[0]);
      for (const x of [13, 24]) im.rect(x, 7, x + 3, 11, WOOD[3]);
      for (let k = 0; k < 24; k++) im.set(8 + k, 12 - (k >> 2), GOLD[1]);
      im.rect(30, 4, 35, 7, GOLD[1]);
      im.rect(39, 5, 40, 8, METAL[2]);
    },
    42,
    19,
  );

/** Shelves to the ceiling: jars, folded cloth, and books whose damp has got to them. */
const shelf = (): SpriteDef =>
  draw(
    'tile.stock_shelf',
    (im) => {
      im.rect(0, 1, 15, 27, WOOD[1]);
      im.rect(0, 1, 15, 2, WOOD[3]);
      for (const y of [4, 12, 20]) {
        im.rect(1, y, 14, y + 5, WOOD[0]);
        im.rect(1, y + 6, 14, y + 6, WOOD[2]);
      }
      for (const [x, c] of [
        [2, ROSE[1]],
        [4, WATER[1]],
        [6, GOLD[1]],
        [8, LEAF[1]],
        [10, ROSE[2]],
        [12, WATER[2]],
      ] as const)
        im.rect(x, 5 + (x % 4 === 0 ? 1 : 0), x + 1, 9, c);
      for (const x of [3, 8, 12]) shadedEllipse(im, x, 15, 1.8, 2.4, METAL);
      im.rect(2, 21, 7, 23, FLAME[1]);
      im.rect(2, 24, 7, 25, STONE[3]);
      im.rect(9, 22, 13, 25, VIOLET[1]);
      im.rect(9, 22, 13, 22, VIOLET[2]);
    },
    16,
    30,
  );

/** Washing on a line between two houses, still up. Drawn over whoever walks under it. */
const washing = (): SpriteDef =>
  draw(
    'tile.washing_line',
    (im) => {
      for (let x = 0; x < 46; x++)
        im.set(x, 2 + Math.round(Math.sin((x / 45) * Math.PI) * 3), STONE[2]);
      const hang = (x: number, w: number, h: number, c: Tones4): void => {
        const y = 3 + Math.round(Math.sin(((x + w / 2) / 45) * Math.PI) * 3);
        im.rect(x, y, x + w, y + h, c[2]);
        im.rect(x, y, x, y + h, c[3]);
        im.rect(x + w, y + 1, x + w, y + h, c[1]);
      };
      hang(5, 7, 11, [STONE[1], STONE[3], PALE, PALE]);
      hang(16, 5, 8, WATER);
      hang(24, 8, 12, ROSE);
      hang(36, 5, 7, [STONE[1], STONE[3], PALE, PALE]);
    },
    46,
    22,
  );

/** Everything the streets under the Crown were furnished with. */
export function crownStreetSprites(): SpriteDef[] {
  return [
    stall(0),
    stall(1),
    boat(),
    shelf(),
    washing(),
    draw('tile.rope_coil', (im) => {
      shadedEllipse(im, 8, 10, 6.4, 4, GOLD);
      shadedEllipse(im, 8, 9, 3.4, 1.8, [DARK, DARK, WOOD[0], WOOD[1]]);
      for (const x of [3, 6, 11, 13]) im.set(x, 11, WOOD[2]);
      im.rect(12, 13, 15, 13, GOLD[1]);
    }),
    draw('tile.market_sacks', (im) => {
      for (const [x, y, r] of [
        [5, 10, 4],
        [11, 11, 3.6],
        [8, 5, 3.2],
      ] as const) {
        shadedEllipse(im, x, y, r, r - 0.4, [WOOD[1], WOOD[2], GOLD[2], GOLD[3]]);
        im.rect(
          Math.round(x) - 1,
          Math.round(y - r),
          Math.round(x),
          Math.round(y - r) + 1,
          WOOD[1],
        );
      }
    }),
    ...([0, 1] as const).map((v) =>
      flat(`tile.glow_moss_${v}`, (im) => {
        const spots = v
          ? ([
              [4, 11, 3],
              [9, 7, 2],
              [12, 12, 2],
            ] as const)
          : ([
              [6, 6, 3],
              [11, 10, 3],
              [3, 12, 1],
            ] as const);
        for (const [x, y, r] of spots) {
          shadedEllipse(im, x, y, r + 0.6, r * 0.7, [LEAF[0], LEAF[1], LEAF[2], LEAF[2]]);
          im.set(x - 1, y - 1, WATER[3]);
          if (r > 1) im.set(x + 1, y, LEAF[3]);
          if (r > 2) im.set(x, y - 2, PALE);
        }
      }),
    ),
    flat('tile.street_puddle', (im) => {
      shadedEllipse(im, 8, 9, 6.2, 3, [WATER[0], WATER[1], WATER[1], WATER[2]]);
      im.rect(5, 8, 8, 8, WATER[3]);
      im.set(10, 10, WATER[2]);
    }),
  ];
}
