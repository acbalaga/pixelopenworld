import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, toSprite } from './img';

/**
 * What can be gathered in the Glass Desert (POW-M9-06), each as it stands and as it is left, 16 x 16
 * with its foot on row 13. In the `region-7` atlas with the region's tiles. The ground is pale, so
 * each carries a dark or a colored mass that reads against it.
 */
const GROUP = 'region-7' as const;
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
    'star_iron_fall',
    // A black lump of fallen iron in the crater it melted, gold-hot in its cracks. Spent: the crater.
    (im, spent) => {
      shadedEllipse(im, 8, 10, 7.5, 4, [29, 30, 31, 3]);
      shadedEllipse(im, 8, 11, 5.5, 2.6, [1, 1, 29, 29]);
      if (spent) return;
      shadedEllipse(im, 8, 7, 5, 5, [0, 0, 16, 17]);
      dot(im, 22, [
        [5, 6],
        [6, 7],
        [7, 7],
        [9, 5],
        [10, 6],
        [8, 10],
      ]);
      dot(im, 47, [
        [6, 6],
        [9, 6],
      ]);
      dot(im, 30, [
        [6, 3],
        [7, 3],
        [5, 4],
      ]);
    },
  ],
  [
    'salt_coal_seam',
    // Coal under salt: a white crust lifted off three black seams. Spent: the empty steps.
    (im, spent) => {
      im.rect(1, 4, 14, 13, 19);
      im.rect(1, 3, 14, 5, 3);
      im.rect(2, 2, 11, 3, 3);
      for (const y of [6, 9, 12]) {
        im.rect(1, y, 14, y + 1, spent ? 18 : 0);
        if (!spent)
          dot(im, 16, [
            [3, y],
            [8, y],
            [12, y],
          ]);
        im.rect(1, y + 2, 14, y + 2, 31);
      }
      if (!spent)
        dot(im, 22, [
          [5, 7],
          [10, 10],
        ]);
    },
  ],
  [
    'ironpalm',
    // A squat young palm, its crown a fist of blades. Spent: a ringed stump.
    (im, spent) => {
      im.rect(4, 13, 12, 13, 35);
      if (spent) {
        im.rect(5, 9, 10, 13, 17);
        im.rect(5, 9, 10, 9, 19);
        im.rect(7, 9, 8, 9, 16);
        return;
      }
      for (let y = 7; y < 14; y++) im.rect(6, y, 9, y, y % 2 ? 17 : 16);
      for (const [dx, dy] of [
        [-7, 1],
        [-6, -3],
        [-3, -6],
        [1, -7],
        [4, -5],
        [6, -2],
        [7, 2],
      ] as const)
        for (let i = 0; i <= 7; i++) {
          const x = Math.round(8 + (dx * i) / 7);
          const y = Math.round(7 + (dy * i) / 7 + (i * i) / 22);
          im.set(x, y, i < 3 ? 8 : 9);
          im.set(x, y - 1, dy < 0 ? 10 : 9);
        }
    },
  ],
  [
    'lapis_vein',
    // Deep blue flecked with gold, in a slab of red rock. Spent: the slab.
    (im, spent) => {
      im.rect(2, 6, 13, 13, 33);
      im.rect(3, 4, 11, 6, 5);
      im.rect(3, 4, 9, 4, 6);
      im.rect(2, 12, 13, 13, 32);
      if (spent) {
        im.rect(5, 7, 9, 10, 32);
        return;
      }
      for (const [x, y, w, h] of [
        [4, 5, 5, 3],
        [7, 7, 5, 4],
        [3, 9, 4, 3],
      ] as const) {
        im.rect(x, y, x + w - 1, y + h - 1, 13);
        im.rect(x, y, x + w - 2, y, 14);
        im.set(x + w - 1, y + h - 1, 12);
      }
      dot(im, 46, [
        [5, 6],
        [9, 8],
        [10, 9],
        [4, 10],
      ]);
    },
  ],
  [
    'resin_beads',
    // Amber beads of glass sweated up through a crack. Spent: the crack.
    (im, spent) => {
      for (let x = 2; x < 14; x++) im.set(x, 11 + ((x >> 1) % 2), 29);
      if (spent) return;
      for (const [x, y, r] of [
        [4, 9, 2.4],
        [9, 7, 3.2],
        [12, 11, 2],
        [7, 12, 1.8],
      ] as const) {
        shadedEllipse(im, x, y, r, r, [44, 45, 22, 47]);
        im.set(x - 1, y - 1, 3);
      }
    },
  ],
  [
    'silk_grass',
    // Tall grass with silver floss at every tip. Spent: cut stems.
    (im, spent) => {
      for (const [x, l] of [
        [4, -2],
        [6, -1],
        [8, 0],
        [10, 1],
        [12, 2],
      ] as const) {
        blade(im, x, spent ? 10 : 4, 13, 44, spent ? 0 : l);
        blade(im, x + 1, spent ? 11 : 6, 13, 45, spent ? 0 : l);
        if (spent) continue;
        im.rect(x + l - 1, 1, x + l + 1, 3, 3);
        im.set(x + l, 0, 3);
        im.set(x + l + 1, 4, 31);
      }
    },
  ],
  [
    'date_palm',
    // A low date palm with heavy brown clusters. Spent: the leaves alone.
    (im, spent) => {
      for (let y = 6; y < 14; y++) im.rect(7, y, 9, y, y % 2 ? 33 : 34);
      for (const [dx, dy] of [
        [-7, 0],
        [-5, -4],
        [0, -6],
        [5, -4],
        [7, 0],
      ] as const)
        for (let i = 0; i <= 7; i++) {
          const x = Math.round(8 + (dx * i) / 7);
          const y = Math.round(6 + (dy * i) / 7 + (i * i) / 18);
          im.set(x, y, 9);
          im.set(x, y - 1, 10);
          if (i % 2) im.set(x, y + 1, 8);
        }
      if (spent) return;
      for (const [x, y] of [
        [4, 8],
        [10, 8],
        [7, 9],
      ] as const) {
        im.rect(x, y, x + 2, y + 3, 5);
        dot(im, 6, [
          [x, y],
          [x + 1, y + 2],
        ]);
        im.set(x + 2, y + 3, 32);
      }
    },
  ],
  [
    'cactus_fig',
    // Flat green pads, rose fruit along their rims. Spent: the pads.
    (im, spent) => {
      for (const [x, y, rx, ry] of [
        [8, 10, 3.4, 4],
        [4, 6, 2.8, 3.4],
        [12, 5, 2.8, 3.6],
      ] as const) {
        shadedEllipse(im, x, y, rx, ry, [8, 9, 10, 11]);
        im.set(Math.round(x), Math.round(y), 11);
      }
      if (spent) return;
      for (const [x, y] of [
        [3, 1],
        [6, 3],
        [11, 0],
        [14, 2],
        [9, 5],
      ] as const) {
        im.rect(x, y, x + 1, y + 1, 41);
        im.set(x, y, 42);
      }
    },
  ],
  [
    'night_bloom',
    // A grey stem that lies about all day and opens one white wheel after dark. Spent: a shut bud.
    (im, spent) => {
      blade(im, 3, 9, 13, 8, 2);
      blade(im, 8, 7, 13, 9);
      blade(im, 12, 10, 13, 8, -1);
      im.rect(5, 12, 11, 13, 8);
      if (spent) {
        im.rect(7, 5, 9, 7, 25);
        return;
      }
      shadedEllipse(im, 8, 5, 5.4, 4.6, [27, 43, 3, 3]);
      for (const [x, y] of [
        [8, 0],
        [3, 3],
        [13, 3],
        [4, 8],
        [12, 8],
      ] as const)
        im.set(x, y, 3);
      im.rect(7, 4, 9, 6, 46);
      im.set(8, 5, 22);
    },
  ],
];

export function glassDesertNodeSprites(): SpriteDef[] {
  const nodes = ART.flatMap(([name, draw]) =>
    [false, true].map((spent) => {
      const im = new Img(16, 16);
      draw(im, spent);
      return toSprite(`node.${name}${spent ? '_spent' : ''}`, GROUP, [0, 0], {
        base: outlined(im),
      });
    }),
  );
  // A hole sawn in the salt, to the black lake under it.
  const hole = new Img(16, 16);
  shadedEllipse(hole, 8, 9, 7, 5, [19, 31, 3, 3]);
  shadedEllipse(hole, 8, 9, 5, 3.4, [0, 0, 12, 12]);
  hole.rect(5, 8, 7, 8, 14);
  return [...nodes, toSprite('prop.salt_hole', GROUP, [8, 10], { base: hole })];
}
