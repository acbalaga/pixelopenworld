import type { SpriteDef } from '../types';
import { Img, outlined, toSprite } from './img';

/**
 * What can be gathered in Sunken Mire (POW-M9-02), each as it stands and as it is left, 16 x 16 with
 * its foot on row 13. In the `region-5` atlas with the region's tiles.
 */
const GROUP = 'region-5' as const;
type Draw = (im: Img, spent: boolean) => void;

const dot = (im: Img, c: number, at: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of at) im.set(x, y, c);
};
const blade = (im: Img, x: number, top: number, foot: number, c: number, lean = 0): void => {
  for (let y = foot; y >= top; y--)
    im.set(x + Math.round(((foot - y) / Math.max(1, foot - top)) * lean), y, c);
};

const ART: readonly (readonly [string, Draw])[] = [
  [
    'bog_iron_bed',
    // A low cake of rust in a black hollow, wet on top. Spent: the hollow and a few crumbs.
    (im, spent) => {
      im.rect(1, 9, 14, 13, 4);
      im.rect(2, 8, 13, 9, 5);
      if (spent) {
        im.rect(3, 10, 12, 12, 1);
        dot(im, 21, [
          [4, 11],
          [9, 12],
          [11, 10],
        ]);
        return;
      }
      im.rect(3, 6, 12, 11, 20);
      im.rect(4, 5, 10, 7, 21);
      im.rect(4, 5, 7, 5, 22);
      im.rect(8, 8, 12, 10, 21);
      dot(im, 23, [
        [5, 6],
        [9, 7],
        [11, 9],
      ]);
      dot(im, 1, [
        [6, 9],
        [4, 10],
        [10, 11],
      ]);
    },
  ],
  [
    'peat_cutting',
    // Bricks standing against each other to dry on the lip of a cut. Spent: the bare step.
    (im, spent) => {
      im.rect(0, 11, 15, 13, 4);
      im.rect(0, 11, 15, 11, 9);
      if (spent) {
        im.rect(2, 9, 13, 11, 1);
        im.rect(2, 9, 13, 9, 4);
        return;
      }
      for (const [x, y] of [
        [1, 7],
        [6, 7],
        [11, 7],
        [3, 3],
        [8, 3],
      ] as const) {
        im.rect(x, y, x + 3, y + 3, 5);
        im.rect(x, y, x + 3, y, 6);
        im.rect(x + 3, y + 1, x + 3, y + 3, 4);
      }
      dot(im, 22, [
        [4, 5],
        [12, 9],
      ]);
    },
  ],
  [
    'bog_oak',
    // A black trunk half out of the peat, roots up. Spent: the groove it lay in.
    (im, spent) => {
      if (spent) {
        im.rect(1, 10, 14, 13, 4);
        im.rect(2, 11, 13, 12, 1);
        im.rect(2, 9, 4, 10, 5);
        return;
      }
      im.rect(1, 7, 13, 12, 1);
      im.rect(2, 7, 13, 8, 17);
      im.rect(2, 9, 12, 9, 16);
      im.rect(0, 8, 1, 11, 16);
      im.rect(12, 8, 14, 12, 5);
      im.rect(13, 9, 13, 11, 6);
      blade(im, 2, 3, 7, 1, -1);
      blade(im, 4, 2, 7, 16, 1);
      blade(im, 7, 4, 7, 1, 2);
      im.rect(1, 13, 14, 13, 4);
    },
  ],
  [
    'bog_cotton',
    // White tufts nodding on thin stalks. Spent: stalks.
    (im, spent) => {
      for (const [x, t, l] of [
        [3, 5, -1],
        [6, 3, 0],
        [9, 4, 1],
        [12, 6, 1],
      ] as const) {
        blade(im, x, t, 13, 9, l);
        if (spent) continue;
        im.rect(x + l - 1, t - 2, x + l + 1, t, 3);
        im.set(x + l + 1, t, 2);
        im.set(x + l, t + 1, 2);
      }
      dot(im, 10, [
        [4, 12],
        [7, 12],
        [10, 12],
      ]);
    },
  ],
  [
    'tar_pool',
    // A black eye of tar with a skin of light on it and a slow bubble. Spent: drained and dull.
    (im, spent) => {
      im.rect(3, 7, 12, 13, 1);
      im.rect(1, 8, 14, 12, 1);
      im.rect(3, 8, 12, 12, spent ? 4 : 0);
      if (spent) {
        im.rect(5, 10, 9, 11, 1);
        return;
      }
      im.rect(4, 9, 8, 9, 17);
      im.rect(3, 10, 4, 10, 17);
      im.rect(9, 10, 11, 11, 16);
      im.set(10, 10, 18);
      im.set(5, 9, 25);
      im.set(7, 9, 14);
    },
  ],
  [
    'reed_bed',
    // Tall reeds with brown heads. Spent: cut to the water.
    (im, spent) => {
      if (spent) {
        for (const x of [2, 4, 6, 8, 10, 12]) blade(im, x, 10, 13, x % 4 === 0 ? 45 : 9);
        return;
      }
      for (const [x, t, l] of [
        [2, 3, -1],
        [4, 1, 0],
        [7, 0, 0],
        [9, 2, 1],
        [12, 1, 1],
        [13, 5, 1],
      ] as const) {
        blade(im, x, t, 13, x % 3 === 0 ? 10 : 45, l);
        im.rect(x + l, t, x + l, t + 3, 5);
        im.set(x + l, t + 1, 6);
      }
      for (const x of [3, 6, 10]) blade(im, x, 6, 13, 9, 1);
    },
  ],
  [
    'cloudberry_patch',
    // Flat crinkled leaves close to the ground, one gold berry to each stalk.
    (im, spent) => {
      im.rect(1, 10, 14, 13, 9);
      im.rect(2, 9, 6, 11, 10);
      im.rect(9, 9, 13, 11, 10);
      im.rect(5, 11, 10, 13, 10);
      dot(im, 8, [
        [4, 11],
        [8, 12],
        [11, 11],
      ]);
      dot(im, 11, [
        [3, 9],
        [10, 9],
        [6, 11],
      ]);
      for (const [x, y] of [
        [3, 6],
        [7, 7],
        [11, 5],
      ] as const) {
        im.rect(x + 1, y + 2, x + 1, 10, 8);
        if (spent) continue;
        im.rect(x, y, x + 1, y + 1, 22);
        im.set(x, y, 23);
        im.set(x + 2, y + 1, 21);
      }
    },
  ],
  [
    'moonwort',
    // One pale fern, its fronds in half moons up the stalk. Spent: a stump in the moss.
    (im, spent) => {
      im.rect(4, 12, 11, 13, 9);
      dot(im, 10, [
        [5, 12],
        [9, 12],
      ]);
      if (spent) {
        blade(im, 7, 10, 12, 18);
        return;
      }
      blade(im, 7, 1, 12, 27);
      for (const y of [3, 6, 9]) {
        im.rect(4, y, 6, y, 15);
        im.rect(8, y, 10, y, 27);
        dot(im, 3, [
          [4, y - 1],
          [10, y - 1],
        ]);
        dot(im, 26, [
          [5, y + 1],
          [9, y + 1],
        ]);
      }
      im.set(7, 0, 3);
    },
  ],
];

export function sunkenMireNodeSprites(): SpriteDef[] {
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
