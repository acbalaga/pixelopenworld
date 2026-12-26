import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, toSprite } from './img';

/**
 * What can be gathered in the Crown (POW-M9-08), each as it stands and as it is left, 16 x 16 with its
 * foot on row 13. In the `region-8` atlas with the region's tiles.
 */
const GROUP = 'region-8' as const;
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
    'skystone_vein',
    // Pale blue stone that has pulled itself half out of the ground. Spent: the socket it left.
    (im, spent) => {
      shadedEllipse(im, 8, 11, 7, 3, [16, 16, 17, 18]);
      if (spent) {
        shadedEllipse(im, 8, 11, 4.4, 1.6, [0, 0, 16, 16]);
        return;
      }
      shadedEllipse(im, 8, 6, 5.4, 4.6, [13, 14, 15, 3]);
      im.rect(5, 10, 10, 10, 12);
      dot(im, 3, [
        [5, 4],
        [6, 3],
        [9, 6],
      ]);
      dot(im, 47, [
        [7, 7],
        [11, 5],
        [4, 7],
      ]);
      dot(im, 13, [
        [3, 1],
        [12, 1],
        [13, 12],
      ]);
    },
  ],
  [
    'sky_geode',
    // A black ball of storm rock broken open on violet. Spent: the shell.
    (im, spent) => {
      shadedEllipse(im, 8, 8, 7, 6, [0, 16, 17, 18]);
      shadedEllipse(im, 9, 8, 4.6, 4, spent ? [0, 0, 16, 16] : [24, 25, 26, 27]);
      if (spent) return;
      dot(im, 3, [
        [7, 6],
        [10, 7],
        [8, 9],
        [11, 10],
      ]);
      dot(im, 15, [
        [9, 5],
        [12, 8],
        [7, 10],
      ]);
      im.rect(9, 7, 9, 8, 3);
    },
  ],
  [
    'white_coal_store',
    // An iron basket of coal gone white. Spent: the basket.
    (im, spent) => {
      im.rect(2, 6, 13, 13, 0);
      for (const x of [2, 5, 10, 13]) im.rect(x, 5, x, 13, 29);
      for (const y of [6, 10, 13]) im.rect(2, y, 13, y, 30);
      if (spent) return;
      for (const [x, y, r] of [
        [5, 5, 2.6],
        [10, 5, 2.8],
        [8, 3, 2.6],
        [6, 8, 2],
        [11, 9, 2],
      ] as const)
        shadedEllipse(im, x, y, r, r, [18, 19, 3, 3]);
      dot(im, 15, [
        [7, 2],
        [11, 4],
      ]);
    },
  ],
  [
    'crownwood',
    // A young crownwood: white bark under a ball of gold. Spent: a white stump, gold at the heart.
    (im, spent) => {
      if (spent) {
        im.rect(5, 9, 10, 13, 2);
        im.rect(5, 9, 10, 10, 3);
        im.rect(7, 9, 8, 10, 46);
        im.rect(10, 11, 10, 13, 19);
        return;
      }
      im.rect(7, 8, 9, 13, 3);
      im.rect(9, 8, 9, 13, 19);
      im.set(7, 11, 1);
      shadedEllipse(im, 8, 5, 7, 5, [44, 45, 46, 47]);
      dot(im, 44, [
        [5, 7],
        [10, 6],
        [12, 4],
        [7, 4],
      ]);
      dot(im, 47, [
        [4, 3],
        [6, 1],
      ]);
    },
  ],
  [
    'silver_sap',
    // A white trunk with a tap in it and a cup under the tap. Spent: the cup is gone.
    (im, spent) => {
      im.rect(3, 0, 9, 13, 3);
      im.rect(8, 0, 9, 13, 19);
      dot(im, 1, [
        [4, 2],
        [5, 2],
        [6, 9],
        [4, 11],
      ]);
      im.rect(9, 5, 12, 6, 5);
      if (spent) return;
      im.rect(12, 7, 12, 8, 31);
      im.rect(10, 9, 14, 13, 45);
      im.rect(10, 9, 14, 9, 31);
      im.rect(11, 9, 13, 9, 3);
      im.rect(10, 13, 14, 13, 44);
    },
  ],
  [
    'cloudflax',
    // Blue flowers on long stems, and mist caught between them. Spent: stubble.
    (im, spent) => {
      for (const [x, l] of [
        [3, -1],
        [6, 0],
        [8, 1],
        [11, 0],
        [13, 1],
      ] as const) {
        blade(im, x, spent ? 11 : 4, 13, 9, spent ? 0 : l);
        if (spent) continue;
        im.rect(x + l - 1, 2, x + l + 1, 3, 14);
        im.set(x + l, 1, 15);
        im.set(x + l, 2, 47);
      }
      if (!spent)
        for (const [x, y] of [
          [1, 9],
          [6, 10],
          [10, 8],
        ] as const)
          im.rect(x, y, x + 4, y + 1, 3);
    },
  ],
  [
    'gilt_panel',
    // A panel off a ceiling, leaning where it fell, its gold wire still in it. Spent: bare wood.
    (im, spent) => {
      im.rect(1, 2, 14, 13, 4);
      im.rect(2, 3, 13, 12, spent ? 5 : 40);
      if (spent) {
        dot(im, 6, [
          [4, 5],
          [9, 7],
          [6, 10],
        ]);
        return;
      }
      for (const [x0, y0, x1, y1] of [
        [2, 3, 13, 3],
        [2, 12, 13, 12],
        [2, 3, 2, 12],
        [13, 3, 13, 12],
      ] as const)
        im.rect(x0, y0, x1, y1, 46);
      im.rect(5, 5, 10, 5, 47);
      im.rect(5, 10, 10, 10, 45);
      im.rect(4, 6, 4, 9, 47);
      im.rect(11, 6, 11, 9, 45);
      im.rect(7, 7, 8, 8, 47);
      im.set(6, 6, 46);
      im.set(9, 9, 46);
    },
  ],
  [
    'sky_pear',
    // A bush whose pears pull upward at their stalks. Spent: the bush.
    (im, spent) => {
      shadedEllipse(im, 8, 10, 6.6, 3.8, [8, 9, 10, 11]);
      im.rect(7, 12, 8, 13, 5);
      if (spent) return;
      for (const [x, y] of [
        [3, 3],
        [8, 0],
        [12, 4],
      ] as const) {
        im.rect(x, y + 3, x, y + 6, 9);
        im.rect(x - 1, y, x + 1, y + 3, 15);
        im.set(x - 1, y, 3);
        im.set(x + 1, y + 3, 47);
      }
    },
  ],
  [
    'crown_truffle',
    // A white lump heaving up the turf between two roots. Spent: the hole.
    (im, spent) => {
      shadedEllipse(im, 8, 11, 6.6, 2.8, [4, 4, 5, 6]);
      if (spent) {
        im.rect(6, 10, 10, 11, 0);
        return;
      }
      shadedEllipse(im, 8, 8, 4.4, 3.8, [19, 2, 3, 3]);
      dot(im, 33, [
        [6, 8],
        [9, 6],
        [10, 9],
        [7, 10],
      ]);
      im.rect(1, 9, 3, 10, 5);
      im.rect(13, 9, 14, 11, 5);
      dot(im, 46, [
        [3, 6],
        [13, 6],
      ]);
    },
  ],
  [
    'cloudcress',
    // Round leaves in a pool of mist. Spent: a few stalks.
    (im, spent) => {
      for (const x of [4, 8, 12]) blade(im, x, spent ? 10 : 7, 13, 8);
      if (spent) return;
      shadedEllipse(im, 8, 12, 7, 2, [31, 31, 3, 3]);
      for (const [x, y] of [
        [4, 6],
        [8, 4],
        [12, 7],
        [6, 9],
        [10, 10],
      ] as const) {
        shadedEllipse(im, x, y, 2.4, 2, [8, 10, 11, 11]);
        im.set(x, y, 15);
      }
    },
  ],
];

export function crownNodeSprites(): SpriteDef[] {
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
