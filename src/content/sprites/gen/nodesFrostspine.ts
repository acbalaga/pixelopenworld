import type { SpriteDef } from '../types';
import { Img, outlined, toSprite } from './img';

/**
 * What can be gathered in Frostspine (POW-M9-04), each as it stands and as it is left, 16 x 16 with
 * its foot on row 13. In the `region-6` atlas with the region's tiles. The ground is white, so each
 * carries a dark or a colored mass that reads against it.
 */
const GROUP = 'region-6' as const;
type Draw = (im: Img, spent: boolean) => void;

const dot = (im: Img, c: number, at: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of at) im.set(x, y, c);
};
const blade = (im: Img, x: number, top: number, foot: number, c: number, lean = 0): void => {
  for (let y = foot; y >= top; y--)
    im.set(x + Math.round(((foot - y) / Math.max(1, foot - top)) * lean), y, c);
};
/** A spike of ice or stone, lit from the left: `w` wide at the foot, coming to a point. */
const spike = (
  im: Img,
  x: number,
  top: number,
  w: number,
  lit: number,
  mid: number,
  dk: number,
) => {
  for (let y = top; y <= 12; y++) {
    const half = Math.round(((y - top) / (12 - top)) * w);
    for (let i = 0; i <= half; i++)
      im.set(x - Math.floor(half / 2) + i, y, i === 0 ? lit : i >= half * 0.6 ? dk : mid);
  }
};

const ART: readonly (readonly [string, Draw])[] = [
  [
    'rime_vein',
    // A cleft black rock with a seam of blue ice metal standing out of it in teeth. Spent: the cleft.
    (im, spent) => {
      im.rect(2, 7, 13, 13, 16);
      im.rect(3, 6, 11, 7, 17);
      im.rect(2, 8, 3, 11, 17);
      im.rect(4, 13, 12, 13, 1);
      if (spent) {
        im.rect(6, 8, 9, 12, 1);
        im.set(7, 7, 1);
        im.set(10, 9, 14);
        return;
      }
      spike(im, 5, 3, 3, 15, 14, 13);
      spike(im, 9, 1, 4, 31, 14, 13);
      dot(im, 31, [
        [5, 4],
        [12, 9],
        [3, 9],
      ]);
      im.set(12, 10, 14);
    },
  ],
  [
    'blue_coal_seam',
    // Black blocks stacked in a bank of snow, each with a cold blue fire in the cracks. Spent: the bank.
    (im, spent) => {
      im.rect(0, 10, 15, 13, 31);
      im.rect(0, 13, 15, 13, 30);
      if (spent) {
        im.rect(4, 9, 11, 11, 30);
        dot(im, 1, [
          [5, 10],
          [8, 11],
          [10, 9],
        ]);
        return;
      }
      for (const [x, y] of [
        [1, 7],
        [6, 7],
        [11, 7],
        [3, 3],
        [8, 3],
      ] as const) {
        im.rect(x, y, x + 3, y + 3, 0);
        im.rect(x, y, x + 2, y, 16);
        im.set(x + 1, y + 2, 13);
        im.set(x + 2, y + 1, 15);
      }
    },
  ],
  [
    'cloud_pine',
    // A small stooped pine, black green, a shelf of snow on every bough. Spent: a stump in a white ring.
    (im, spent) => {
      if (spent) {
        im.rect(2, 11, 13, 13, 31);
        im.rect(5, 8, 10, 12, 33);
        im.rect(5, 8, 10, 9, 46);
        im.rect(7, 8, 8, 8, 6);
        return;
      }
      im.rect(7, 9, 8, 13, 32);
      for (const [y, w] of [
        [9, 6],
        [6, 5],
        [3, 3],
      ] as const) {
        im.rect(8 - w, y, 7 + w, y + 2, 8);
        im.rect(8 - w + 1, y + 2, 7 + w - 2, y + 2, 9);
        im.rect(8 - w + 1, y - 1, 6 + w, y, 31);
        im.set(7 + w, y, 30);
      }
      im.rect(7, 0, 8, 2, 31);
    },
  ],
  [
    'moonstone_drift',
    // Round pale stones lit from inside, half out of a drift. Spent: the holes they left.
    (im, spent) => {
      im.rect(1, 9, 14, 13, 31);
      im.rect(3, 8, 11, 9, 31);
      im.rect(1, 13, 14, 13, 30);
      for (const [x, y] of [
        [2, 8],
        [8, 9],
        [6, 4],
      ] as const) {
        if (spent) {
          im.rect(x + 1, y + 2, x + 3, y + 3, 29);
          continue;
        }
        im.rect(x, y + 1, x + 4, y + 3, 26);
        im.rect(x + 1, y, x + 3, y + 4, 26);
        im.rect(x + 1, y + 1, x + 2, y + 2, 3);
        im.set(x + 3, y + 3, 25);
      }
    },
  ],
  [
    'snow_wool_tufts',
    // A bare thorn hung with fleece where the herd pushed through. Spent: the thorn.
    (im, spent) => {
      blade(im, 7, 4, 13, 32);
      blade(im, 8, 6, 13, 33, 3);
      blade(im, 6, 5, 11, 33, -3);
      blade(im, 9, 2, 9, 32, 3);
      blade(im, 5, 3, 7, 32, -2);
      if (spent) return;
      for (const [x, y] of [
        [1, 3],
        [10, 1],
        [9, 6],
        [3, 7],
      ] as const) {
        im.rect(x, y, x + 3, y + 2, 47);
        im.rect(x + 1, y, x + 2, y, 3);
        im.set(x + 3, y + 2, 46);
      }
    },
  ],
  [
    'frostberry_bush',
    // Low and dark with fat blue berries in fours. Spent: the leaves.
    (im, spent) => {
      im.rect(2, 6, 13, 12, 8);
      im.rect(4, 4, 11, 6, 8);
      im.rect(3, 6, 8, 8, 9);
      im.rect(5, 4, 8, 5, 9);
      im.rect(5, 3, 9, 3, 31);
      if (spent) return;
      for (const [x, y] of [
        [3, 9],
        [7, 6],
        [10, 9],
        [6, 11],
        [11, 6],
      ] as const) {
        im.rect(x, y, x + 1, y + 1, 26);
        im.set(x, y, 27);
        im.set(x + 1, y + 1, 24);
      }
    },
  ],
  [
    'snowcap_patch',
    // Three white caps on short tan stalks, a brown ring where they pushed the snow up. Spent: stalks.
    (im, spent) => {
      im.rect(1, 12, 14, 13, 33);
      for (const [x, y, w] of [
        [4, 5, 3],
        [10, 7, 2],
        [7, 9, 2],
      ] as const) {
        im.rect(x - 1, spent ? 11 : y + 2, x, 12, 46);
        if (spent) continue;
        im.rect(x - w, y, x + w - 1, y + 2, 31);
        im.rect(x - w + 1, y - 1, x + w - 2, y - 1, 31);
        im.rect(x - w, y + 2, x + w - 1, y + 2, 45);
        im.set(x + w - 1, y + 1, 30);
      }
    },
  ],
  [
    'edelweiss',
    // Felt stars with a gold heart on a stony ledge. Spent: the grey leaves.
    (im, spent) => {
      im.rect(2, 11, 13, 13, 17);
      im.rect(3, 11, 10, 11, 18);
      for (const [x, y] of [
        [4, 6],
        [10, 4],
        [9, 9],
      ] as const) {
        blade(im, x, y + 1, 12, 10);
        im.set(x - 1, y + 3, 11);
        im.set(x + 1, y + 4, 10);
        if (spent) continue;
        im.rect(x - 2, y, x + 2, y, 3);
        im.rect(x, y - 2, x, y + 2, 3);
        dot(im, 47, [
          [x - 1, y - 1],
          [x + 1, y - 1],
          [x - 1, y + 1],
          [x + 1, y + 1],
        ]);
        im.set(x, y, 22);
      }
    },
  ],
];

export function frostspineNodeSprites(): SpriteDef[] {
  return ART.flatMap(([name, draw]) =>
    [false, true].map((spent) => {
      const im = new Img(16, 16);
      draw(im, spent);
      return toSprite(`node.${name}${spent ? '_spent' : ''}`, GROUP, [0, 0], {
        base: outlined(im),
      });
    }),
  );
}
