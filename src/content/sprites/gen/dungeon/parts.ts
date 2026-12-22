import type { AnimDef, SpriteDef } from '../../types';
import { ball, sculpt } from '../creatureKit';
import { Img, outlined, shadedEllipse, toSprite, type Tones4 } from '../img';

/**
 * The working parts of a dungeon (POW-M8-12): gates, plates, blocks, levers, bells, vents, mirrors
 * and lenses, each in the looks the themes ask for. A part that does the same thing keeps the same
 * silhouette in every look, so what is learned in one dungeon reads in the next: gates fill the
 * doorway, plates lie flat with a rim, levers stand on a foot, blocks are waist high.
 */
const GROUP = 'dungeon' as const;
const FEET = [8, 15] as const;
const STONE: Tones4 = [16, 17, 18, 19];
const WOOD: Tones4 = [4, 5, 6, 7];
const DEEP: Tones4 = [32, 33, 34, 35];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const PALE: Tones4 = [36, 37, 38, 39];
const ROSE: Tones4 = [40, 41, 42, 43];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [1, 2, 19, 3];

/** A front face `h` tall under a lit top of `d` rows: the block shape. */
function crate(
  im: Img,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  d: number,
  t: Tones4,
): void {
  im.rect(x0, y0, x1, y0 + d - 1, t[2]);
  im.rect(x0, y0, x1, y0, t[3]);
  im.rect(x0, y0 + d, x1, y1, t[1]);
  im.rect(x0, y0 + d, x1, y0 + d, t[2]);
  im.rect(x1, y0 + d, x1, y1, t[0]);
  im.rect(x0, y1, x1, y1, t[0]);
}

const curve = (im: Img, pts: readonly (readonly [number, number])[], c: number): void => {
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, ay] = pts[k]!;
    const [bx, by] = pts[k + 1]!;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++)
      im.set(Math.round(ax + ((bx - ax) * i) / n), Math.round(ay + ((by - ay) * i) / n), c);
  }
};

/* ------------------------------------------------------------------- gates */

/** Draws the shut leaf. `openable` parts slide up out of the way frame by frame. */
type Leaf = (im: Img) => void;

const LEAVES: Readonly<Record<string, { leaf: Leaf; jamb: Tones4; soft?: true }>> = {
  iron: {
    jamb: METAL,
    leaf(im) {
      for (const x of [2, 5, 8, 11]) {
        im.rect(x, 1, x + 1, 15, METAL[1]);
        im.rect(x, 1, x, 14, METAL[3]);
        im.set(x, 15, METAL[2]);
      }
      im.rect(1, 4, 14, 5, METAL[2]);
      im.rect(1, 11, 14, 12, METAL[2]);
      im.rect(1, 5, 14, 5, METAL[0]);
      im.rect(1, 12, 14, 12, METAL[0]);
    },
  },
  root: {
    jamb: WOOD,
    leaf(im) {
      for (const [x, k] of [
        [2, 0],
        [5, 2],
        [8, 1],
        [11, 3],
      ] as const)
        for (let y = 0; y < 16; y++) {
          const w = x + Math.round(Math.sin(y / 2.6 + k) * 1.3);
          im.rect(w, y, w + 2, y, WOOD[1]);
          im.set(w, y, WOOD[3]);
          im.set(w + 2, y, WOOD[0]);
        }
      curve(
        im,
        [
          [1, 6],
          [7, 9],
          [14, 5],
        ],
        WOOD[2],
      );
      for (const [x, y] of [
        [4, 5],
        [10, 11],
        [12, 3],
      ] as const)
        im.set(x, y, LEAF[2]);
    },
  },
  sluice: {
    jamb: METAL,
    leaf(im) {
      im.rect(1, 1, 14, 15, WOOD[1]);
      for (const y of [1, 5, 9, 13]) {
        im.rect(1, y, 14, y, WOOD[3]);
        im.rect(1, y + 3, 14, y + 3, WOOD[0]);
      }
      im.rect(6, 0, 9, 15, METAL[1]);
      im.rect(6, 0, 6, 15, METAL[3]);
      for (const y of [2, 5, 8, 11, 14]) im.rect(7, y, 8, y, METAL[0]);
      im.rect(1, 13, 14, 15, WATER[1]);
      im.rect(1, 13, 14, 13, WATER[3]);
    },
  },
  thorn: {
    jamb: STONE,
    soft: true,
    leaf(im) {
      im.rect(1, 3, 14, 15, LEAF[0]);
      for (const y of [2, 6, 10, 13])
        curve(
          im,
          [
            [0, y + 2],
            [5, y - 1],
            [10, y + 2],
            [15, y],
          ],
          LEAF[1],
        );
      for (const y of [4, 8, 12])
        curve(
          im,
          [
            [0, y],
            [4, y + 2],
            [11, y - 2],
            [15, y + 1],
          ],
          LEAF[2],
        );
      for (const [x, y] of [
        [2, 1],
        [7, 1],
        [13, 2],
        [4, 6],
        [9, 4],
        [12, 9],
        [3, 11],
      ] as const)
        im.set(x, y, LEAF[3]);
      for (const [x, y] of [
        [5, 5],
        [11, 11],
      ] as const) {
        im.rect(x, y, x + 1, y + 1, ROSE[2]);
        im.set(x, y, ROSE[3]);
      }
    },
  },
  web: {
    jamb: BONE,
    soft: true,
    leaf(im) {
      for (const [x, y] of [
        [0, 0],
        [7, 0],
        [15, 0],
        [15, 7],
        [15, 15],
        [7, 15],
        [0, 15],
        [0, 7],
      ] as const)
        curve(
          im,
          [
            [8, 8],
            [x, y],
          ],
          BONE[2],
        );
      for (const k of [2, 4, 6]) {
        curve(
          im,
          [
            [8, 8 - k],
            [8 + k, 8 - k + 1],
            [8 + k, 8],
            [8 + k - 1, 8 + k],
            [8, 8 + k],
            [8 - k, 8 + k - 1],
            [8 - k, 8],
            [8 - k + 1, 8 - k],
            [8, 8 - k],
          ],
          k === 4 ? BONE[3] : BONE[1],
        );
      }
      im.rect(7, 7, 9, 9, BONE[3]);
    },
  },
  plank: {
    jamb: WOOD,
    leaf(im) {
      for (const x of [1, 5, 9, 12]) {
        im.rect(x, 0, x + (x === 12 ? 2 : 3), 15, WOOD[2]);
        im.rect(x, 0, x, 15, WOOD[3]);
        im.rect(x + (x === 12 ? 2 : 3), 0, x + (x === 12 ? 2 : 3), 15, WOOD[0]);
      }
      curve(
        im,
        [
          [1, 12],
          [14, 3],
        ],
        WOOD[1],
      );
      curve(
        im,
        [
          [1, 13],
          [14, 4],
        ],
        WOOD[1],
      );
      im.rect(1, 2, 14, 3, METAL[1]);
      im.rect(1, 12, 14, 13, METAL[1]);
      for (const x of [2, 7, 12]) {
        im.set(x, 2, METAL[3]);
        im.set(x, 12, METAL[3]);
      }
    },
  },
  slab: {
    jamb: STONE,
    leaf(im) {
      im.rect(1, 0, 14, 15, STONE[2]);
      im.rect(1, 0, 14, 0, STONE[3]);
      im.rect(1, 0, 1, 15, STONE[3]);
      im.rect(14, 1, 14, 15, STONE[0]);
      im.rect(1, 14, 14, 15, STONE[1]);
      // A carved ring says it moves.
      for (const [x, y] of [
        [6, 4],
        [7, 3],
        [8, 3],
        [9, 4],
        [10, 5],
        [10, 6],
        [9, 8],
        [8, 9],
        [7, 9],
        [6, 8],
        [5, 7],
        [5, 5],
        [5, 6],
        [10, 7],
      ] as const)
        im.set(x, y, STONE[0]);
      im.rect(7, 5, 8, 6, STONE[3]);
    },
  },
  bone: {
    jamb: BONE,
    leaf(im) {
      for (const x of [2, 5, 8, 11]) {
        im.rect(x, 1, x + 1, 14, BONE[2]);
        im.rect(x, 1, x, 14, BONE[3]);
        im.rect(x - 1, 0, x + 2, 1, BONE[3]);
        im.rect(x - 1, 14, x + 2, 15, BONE[2]);
      }
      im.rect(1, 6, 14, 7, WOOD[1]);
      sculpt(im, [ball(8, 7, 3, 2.8)], BONE);
      im.set(7, 7, 0);
      im.set(9, 7, 0);
    },
  },
  copper: {
    jamb: OCHRE,
    leaf(im) {
      im.rect(1, 0, 14, 15, 30);
      im.rect(1, 0, 14, 0, 31);
      im.rect(1, 15, 14, 15, 28);
      for (let y = 3; y < 13; y++)
        for (let x = 3; x < 13; x++) {
          const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8);
          if (d < 5) im.set(x, y, d > 3.6 ? OCHRE[2] : x + y < 15 ? WATER[3] : WATER[2]);
        }
      im.rect(8, 3, 8, 12, OCHRE[1]);
      im.rect(3, 8, 12, 8, OCHRE[1]);
    },
  },
  net: {
    jamb: WOOD,
    soft: true,
    leaf(im) {
      for (let k = -14; k < 16; k += 4) {
        curve(
          im,
          [
            [k, 0],
            [k + 15, 15],
          ],
          DEEP[3],
        );
        curve(
          im,
          [
            [k + 15, 0],
            [k, 15],
          ],
          DEEP[2],
        );
      }
      im.rect(0, 0, 15, 1, WOOD[1]);
      for (const x of [2, 7, 12]) {
        im.rect(x, 1, x + 1, 2, FIRE[2]);
        im.set(x, 1, FIRE[3]);
      }
      curve(
        im,
        [
          [0, 15],
          [15, 15],
        ],
        METAL[1],
      );
    },
  },
  wax: {
    jamb: OCHRE,
    leaf(im) {
      im.rect(1, 0, 14, 15, OCHRE[2]);
      for (const [x, y] of [
        [2, 1],
        [8, 1],
        [5, 5],
        [11, 5],
        [2, 9],
        [8, 9],
        [5, 13],
      ] as const) {
        im.rect(x + 1, y, x + 3, y, OCHRE[3]);
        im.rect(x, y + 1, x + 4, y + 2, OCHRE[1]);
        im.rect(x + 1, y + 3, x + 3, y + 3, OCHRE[0]);
      }
      im.rect(14, 0, 14, 15, OCHRE[0]);
      im.rect(1, 0, 1, 15, OCHRE[3]);
    },
  },
  scale: {
    jamb: OCHRE,
    leaf(im) {
      im.rect(1, 0, 14, 15, WATER[0]);
      for (let row = 0; row < 4; row++)
        for (let k = 0; k < 4; k++) {
          const x = k * 4 + (row % 2) * 2 - 1;
          const y = row * 4;
          for (let i = 0; i < 3; i++)
            if (x + i > 0 && x + i < 15) {
              im.set(x + i, y, WATER[3]);
              im.set(x + i, y + 1, WATER[2]);
              im.set(x + i, y + 2, WATER[1]);
            }
        }
      im.rect(7, 0, 8, 15, OCHRE[2]);
      im.rect(7, 0, 7, 15, OCHRE[3]);
    },
  },
  fog: {
    jamb: METAL,
    soft: true,
    leaf(im) {
      for (const [x, y, r] of [
        [4, 12, 4],
        [11, 12, 4],
        [7, 8, 5],
        [3, 5, 3],
        [12, 5, 4],
        [8, 3, 3],
      ] as const)
        shadedEllipse(im, x, y, r + 0.6, r, [29, 30, 30, 31]);
      for (const y of [4, 9, 13]) im.rect(2 + (y % 5), y, 8 + (y % 5), y, 31);
    },
  },
};

function gateSprite(look: string): SpriteDef {
  const { leaf, jamb, soft } = LEAVES[look]!;
  const shut = new Img(16, 16);
  leaf(shut);
  const posts = (im: Img): Img => {
    im.rect(0, 0, 0, 15, jamb[2]);
    im.rect(1, 0, 1, 15, jamb[1]);
    im.rect(15, 0, 15, 15, jamb[1]);
    im.rect(14, 0, 14, 15, jamb[2]);
    im.rect(0, 0, 1, 1, jamb[3]);
    im.rect(14, 0, 15, 1, jamb[3]);
    return im;
  };
  const lifted = (by: number): Img => {
    const im = new Img(16, 16);
    if (soft) {
      // Soft gates part in the middle and thin away.
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++)
          if (Math.abs(x - 7.5) > by * 0.62) im.set(x, y, shut.get(x, y));
    } else
      for (let y = 0; y < 16 - by; y++)
        for (let x = 0; x < 16; x++) im.set(x, y, shut.get(x, y + by));
    return posts(im);
  };
  const open = posts(new Img(16, 16));
  // The way is clear and says so: a lit sill.
  open.rect(2, 15, 13, 15, jamb[3]);
  const closed = look === 'fog' ? shut : posts(shut);
  return toSprite(`prop.dg_gate_${look}`, GROUP, FEET, {
    closed: look === 'fog' || look === 'web' ? closed : outlined(closed),
    opening_0: lifted(4),
    opening_1: lifted(8),
    opening_2: lifted(11),
    open: look === 'fog' ? new Img(16, 16) : open,
  });
}

/* ------------------------------------------------------------------ plates */

const PLATES: Readonly<Record<string, { t: Tones4; mark: number }>> = {
  stone: { t: STONE, mark: 14 },
  wood: { t: WOOD, mark: 46 },
  iron: { t: METAL, mark: 22 },
  shell: { t: PALE, mark: 14 },
  root: { t: DEEP, mark: 10 },
  gold: { t: OCHRE, mark: 21 },
};

function plateSprite(look: string): SpriteDef {
  const { t, mark } = PLATES[look]!;
  const draw = (down: boolean): Img => {
    const im = new Img(16, 16);
    const y = down ? 1 : 0;
    // A dark well, and the plate standing out of it or sunk in it.
    im.rect(1, 2, 14, 15, 0);
    im.rect(1, 2, 14, 2, t[0]);
    im.rect(2, 3 + y, 13, 12 + y * 2, down ? t[1] : t[2]);
    if (!down) {
      im.rect(2, 3, 13, 3, t[3]);
      im.rect(2, 3, 2, 12, t[3]);
      im.rect(2, 13, 13, 14, t[1]);
    }
    // The ring in the middle lights when it is held.
    const c = down ? mark : t[1];
    for (const [x, q] of [
      [6, 5],
      [7, 5],
      [8, 5],
      [9, 5],
      [5, 6],
      [10, 6],
      [5, 7],
      [10, 7],
      [5, 8],
      [10, 8],
      [5, 9],
      [10, 9],
      [6, 10],
      [7, 10],
      [8, 10],
      [9, 10],
    ] as const)
      im.set(x, q + y, c);
    if (down) im.rect(7, 7 + y, 8, 8 + y, 3);
    return im;
  };
  return toSprite(`prop.dg_plate_${look}`, GROUP, FEET, { up: draw(false), down: draw(true) });
}

/* ------------------------------------------------------------------ blocks */

const BLOCKS: Readonly<Record<string, Leaf>> = {
  stump(im) {
    im.rect(2, 5, 13, 14, WOOD[1]);
    for (const x of [3, 6, 10]) im.rect(x, 7, x, 14, WOOD[2]);
    for (const x of [5, 9, 12]) im.rect(x, 7, x, 14, WOOD[0]);
    im.rect(1, 13, 2, 14, WOOD[1]);
    im.rect(13, 13, 14, 14, WOOD[0]);
    shadedEllipse(im, 8, 4.5, 6, 3.4, [WOOD[2], WOOD[2], WOOD[3], WOOD[3]]);
    curve(
      im,
      [
        [5, 4],
        [7, 3],
        [10, 3],
        [11, 5],
        [8, 6],
        [6, 5],
      ],
      WOOD[1],
    );
    im.rect(7, 4, 9, 4, WOOD[1]);
  },
  crate(im) {
    crate(im, 1, 1, 14, 14, 4, WOOD);
    im.rect(1, 6, 14, 6, WOOD[3]);
    im.rect(1, 13, 14, 13, WOOD[2]);
    curve(
      im,
      [
        [2, 12],
        [12, 7],
      ],
      WOOD[3],
    );
    im.rect(1, 6, 2, 13, WOOD[2]);
    im.rect(12, 6, 13, 13, WOOD[2]);
  },
  stone(im) {
    crate(im, 1, 1, 14, 14, 5, STONE);
    im.rect(4, 8, 11, 12, STONE[2]);
    im.rect(4, 8, 11, 8, STONE[0]);
    im.rect(4, 8, 4, 12, STONE[0]);
    im.rect(6, 10, 9, 10, STONE[0]);
  },
  ice(im) {
    crate(im, 1, 1, 14, 14, 5, [13, 14, 15, 3]);
    curve(
      im,
      [
        [3, 12],
        [7, 8],
      ],
      3,
    );
    curve(
      im,
      [
        [9, 12],
        [11, 10],
      ],
      15,
    );
    im.rect(3, 3, 6, 3, 3);
    // A fish, frozen in.
    im.rect(8, 10, 11, 11, 13);
    im.set(12, 9, 13);
    im.set(12, 12, 13);
  },
  barrel(im) {
    shadedEllipse(im, 8, 9, 6.4, 6.4, WOOD);
    im.rect(2, 6, 13, 12, WOOD[2]);
    for (const x of [4, 7, 10]) im.rect(x, 5, x, 14, WOOD[1]);
    im.rect(13, 6, 13, 12, WOOD[0]);
    im.rect(2, 6, 13, 7, METAL[1]);
    im.rect(2, 12, 13, 13, METAL[1]);
    im.rect(3, 6, 5, 6, METAL[3]);
    im.rect(3, 12, 5, 12, METAL[3]);
    shadedEllipse(im, 8, 3.6, 5.4, 2.6, [WOOD[1], WOOD[2], WOOD[3], WOOD[3]]);
  },
  millstone(im) {
    im.rect(1, 6, 14, 13, STONE[1]);
    shadedEllipse(im, 8, 11, 7, 4, [STONE[0], STONE[1], STONE[1], STONE[1]]);
    shadedEllipse(im, 8, 6, 7, 4.4, [STONE[2], STONE[2], STONE[2], STONE[3]]);
    for (const [x, y] of [
      [3, 4],
      [13, 4],
      [3, 8],
      [13, 8],
      [8, 2],
      [8, 10],
    ] as const)
      curve(
        im,
        [
          [8, 6],
          [x, y],
        ],
        STONE[1],
      );
    im.rect(6, 5, 9, 7, 0);
    im.rect(6, 5, 9, 5, METAL[2]);
  },
  log(im) {
    im.rect(1, 6, 14, 13, WOOD[1]);
    im.rect(1, 5, 14, 6, WOOD[3]);
    im.rect(1, 7, 14, 9, WOOD[2]);
    im.rect(1, 13, 14, 14, WOOD[0]);
    im.rect(4, 8, 8, 8, WOOD[1]);
    im.rect(7, 11, 11, 11, WOOD[0]);
    shadedEllipse(im, 12, 9.5, 2.8, 4.6, [WOOD[2], WOOD[2], WOOD[3], WOOD[3]]);
    im.rect(12, 8, 12, 11, WOOD[1]);
    im.rect(3, 4, 5, 5, LEAF[1]);
    im.rect(3, 4, 4, 4, LEAF[2]);
  },
  coffin(im) {
    crate(im, 2, 0, 13, 14, 9, STONE);
    im.rect(4, 2, 11, 7, STONE[1]);
    im.rect(7, 2, 8, 7, STONE[3]);
    im.rect(5, 4, 10, 4, STONE[3]);
  },
  cargo(im) {
    crate(im, 1, 2, 14, 14, 4, DEEP);
    im.rect(4, 2, 5, 14, OCHRE[2]);
    im.rect(10, 2, 11, 14, OCHRE[2]);
    im.rect(5, 6, 5, 14, OCHRE[1]);
    im.rect(11, 6, 11, 14, OCHRE[1]);
    im.rect(7, 9, 8, 11, 0);
  },
  salt(im) {
    crate(im, 1, 2, 14, 14, 5, [42, 38, 39, 3]);
    im.rect(3, 4, 7, 4, 3);
    curve(
      im,
      [
        [4, 9],
        [6, 13],
      ],
      43,
    );
    curve(
      im,
      [
        [10, 8],
        [9, 12],
      ],
      3,
    );
  },
  pot(im) {
    sculpt(im, [ball(8, 9.5, 6, 5.4)], [20, 33, 5, 37]);
    im.rect(4, 2, 11, 4, 5);
    im.rect(4, 2, 11, 2, 37);
    im.rect(5, 3, 10, 3, 0);
    im.rect(3, 9, 12, 9, OCHRE[2]);
    for (const x of [4, 7, 10]) im.set(x, 10, OCHRE[1]);
  },
  wax(im) {
    crate(im, 1, 2, 14, 14, 5, OCHRE);
    for (const [x, y] of [
      [3, 9],
      [7, 9],
      [11, 9],
      [5, 12],
      [9, 12],
    ] as const) {
      im.rect(x, y, x + 1, y + 1, OCHRE[0]);
      im.set(x, y - 1, OCHRE[3]);
    }
    im.rect(12, 5, 13, 11, OCHRE[3]);
  },
  sack(im) {
    sculpt(im, [ball(8, 9.5, 6.4, 5.4)], BONE);
    im.rect(6, 3, 9, 5, BONE[2]);
    im.rect(6, 5, 9, 5, WOOD[1]);
    im.rect(7, 2, 8, 2, BONE[3]);
    curve(
      im,
      [
        [4, 8],
        [7, 12],
      ],
      BONE[1],
    );
    curve(
      im,
      [
        [11, 7],
        [10, 12],
      ],
      BONE[1],
    );
  },
  idol(im) {
    crate(im, 2, 3, 13, 14, 3, [8, 29, 30, 31]);
    im.rect(4, 7, 6, 8, OCHRE[3]);
    im.rect(9, 7, 11, 8, OCHRE[3]);
    im.set(5, 8, 0);
    im.set(10, 8, 0);
    im.rect(5, 11, 10, 12, 0);
    for (const x of [5, 7, 9]) im.set(x, 11, 3);
    im.rect(4, 1, 5, 3, OCHRE[2]);
    im.rect(10, 1, 11, 3, OCHRE[2]);
  },
  brazier(im) {
    // A fire basket on runners: a block that carries its flame with it.
    im.rect(3, 9, 12, 12, METAL[1]);
    im.rect(3, 9, 12, 9, METAL[3]);
    im.rect(2, 13, 13, 14, METAL[0]);
    im.rect(2, 13, 13, 13, METAL[2]);
    sculpt(im, [ball(8, 6.5, 4.4, 4)], FIRE);
    im.rect(7, 1, 8, 4, FIRE[2]);
    im.set(7, 0, FIRE[1]);
    im.rect(6, 5, 9, 8, FIRE[3]);
    im.rect(7, 6, 8, 8, 3);
    im.set(4, 3, FIRE[2]);
    im.set(12, 4, FIRE[2]);
  },
  cart(im) {
    // An ore cart: a tub on wheels.
    im.rect(1, 3, 14, 11, METAL[1]);
    im.rect(1, 3, 14, 3, METAL[3]);
    im.rect(14, 4, 14, 11, METAL[0]);
    im.rect(2, 4, 13, 6, 0);
    sculpt(im, [ball(5, 4.5, 3, 2.4), ball(10, 4, 3.4, 2.6)], STONE);
    im.set(5, 3, OCHRE[3]);
    im.set(10, 3, OCHRE[2]);
    im.rect(2, 9, 13, 9, METAL[2]);
    for (const x of [3, 10]) {
      im.rect(x, 11, x + 2, 14, 0);
      im.set(x + 1, 12, METAL[3]);
    }
  },
  float(im) {
    // A sealed cask in a cork collar.
    sculpt(im, [ball(8, 10, 6.6, 4.6)], [44, 34, 35, 7]);
    sculpt(im, [ball(8, 7, 4.4, 4.4)], WOOD);
    im.rect(4, 6, 12, 6, METAL[2]);
    im.rect(7, 2, 8, 3, FIRE[1]);
  },
};

const blockSprite = (look: string): SpriteDef => {
  const im = new Img(16, 16);
  (BLOCKS[look] as Leaf)(im);
  return toSprite(`prop.dg_block_${look}`, GROUP, FEET, { base: outlined(im) });
};

/* ------------------------------------------------------- levers and the rest */

const twoState = (
  id: string,
  draw: (im: Img, on: boolean) => void,
  names: readonly [string, string] = ['up', 'down'],
): SpriteDef => {
  const off = new Img(16, 16);
  const on = new Img(16, 16);
  draw(off, false);
  draw(on, true);
  return toSprite(`prop.dg_${id}`, GROUP, FEET, {
    [names[0]]: outlined(off),
    [names[1]]: outlined(on),
  });
};

const foot = (im: Img, t: Tones4): void => {
  im.rect(3, 11, 12, 14, t[1]);
  im.rect(3, 11, 12, 11, t[3]);
  im.rect(3, 14, 12, 14, t[0]);
};
/** A lamp that is dark or lit, on everything that has an on and an off. */
const lamp = (im: Img, x: number, y: number, on: boolean): void => {
  im.rect(x, y, x + 1, y + 1, on ? 23 : 1);
  if (on) im.set(x, y, 3);
};

const OTHERS = (): SpriteDef[] => [
  twoState('lever_arm', (im, on) => {
    foot(im, STONE);
    curve(
      im,
      on
        ? [
            [8, 11],
            [12, 4],
          ]
        : [
            [7, 11],
            [3, 4],
          ],
      WOOD[2],
    );
    curve(
      im,
      on
        ? [
            [7, 11],
            [11, 4],
          ]
        : [
            [8, 11],
            [4, 4],
          ],
      WOOD[1],
    );
    im.rect(on ? 11 : 2, 2, on ? 13 : 4, 4, FIRE[1]);
    im.set(on ? 11 : 2, 2, FIRE[2]);
    lamp(im, 7, 12, on);
  }),
  twoState('lever_wheel', (im, on) => {
    foot(im, METAL);
    for (let y = 0; y < 12; y++)
      for (let x = 2; x < 14; x++) {
        const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 6);
        if (d < 5.6 && d > 3.7) im.set(x, y, x + y < 13 ? FIRE[2] : FIRE[1]);
      }
    if (on) {
      curve(
        im,
        [
          [4, 2],
          [11, 9],
        ],
        METAL[2],
      );
      curve(
        im,
        [
          [11, 2],
          [4, 9],
        ],
        METAL[2],
      );
    } else {
      im.rect(7, 1, 8, 10, METAL[2]);
      im.rect(3, 5, 12, 6, METAL[2]);
    }
    im.rect(7, 5, 8, 6, METAL[3]);
    lamp(im, 7, 12, on);
  }),
  twoState('lever_chain', (im, on) => {
    im.rect(2, 0, 13, 2, STONE[1]);
    im.rect(2, 0, 13, 0, STONE[3]);
    const n = on ? 12 : 8;
    for (let y = 3; y < n; y++)
      im.rect(y % 2 ? 7 : 8, y, y % 2 ? 8 : 8, y, y % 2 ? METAL[3] : METAL[1]);
    for (let y = n - 1; y < n + 3; y++) im.rect(6, y, 9, y, OCHRE[1]);
    im.rect(6, n - 1, 9, n - 1, OCHRE[3]);
    im.rect(7, n, 8, n + 1, 0);
    lamp(im, 11, 1, on);
  }),
  twoState('lever_knot', (im, on) => {
    im.rect(6, 6, 9, 14, WOOD[1]);
    im.rect(6, 6, 6, 14, WOOD[3]);
    sculpt(im, [ball(8, 5.5, 5, 4)], on ? [8, 9, 10, 11] : WOOD);
    curve(
      im,
      [
        [4, 5],
        [8, 7],
        [11, 4],
      ],
      on ? LEAF[0] : WOOD[0],
    );
    curve(
      im,
      [
        [6, 3],
        [8, 5],
        [10, 7],
      ],
      on ? LEAF[0] : WOOD[0],
    );
    im.rect(4, 13, 11, 14, WOOD[1]);
    lamp(im, 7, 4, on);
  }),
  // A bell in a frame. Rung, it leans and shines.
  twoState('bell', (im, on) => {
    im.rect(1, 1, 2, 14, WOOD[1]);
    im.rect(13, 1, 14, 14, WOOD[0]);
    im.rect(1, 0, 14, 1, WOOD[2]);
    const dx = on ? 1 : 0;
    im.rect(6 + dx, 2, 9 + dx, 4, OCHRE[2]);
    im.rect(5 + dx, 5, 10 + dx, 8, OCHRE[2]);
    im.rect(4 + dx, 9, 11 + dx, 10, OCHRE[1]);
    im.rect(5 + dx, 3, 6 + dx, 8, OCHRE[3]);
    im.rect(10 + dx, 5, 10 + dx, 8, OCHRE[0]);
    im.rect(7 + dx * 2, 11, 8 + dx * 2, 12, METAL[1]);
    if (on) {
      im.set(3, 4, 3);
      im.set(3, 8, 3);
      im.set(12, 3, 3);
    }
  }),
  // A grating that breathes: glowing seams while it gathers, a plume when it bursts.
  twoState('vent', (im, on) => {
    im.rect(1, 6, 14, 14, METAL[0]);
    im.rect(1, 6, 14, 6, METAL[2]);
    for (const x of [3, 6, 9, 12]) im.rect(x, 8, x, 13, on ? FIRE[3] : FIRE[0]);
    if (on) {
      sculpt(im, [ball(5, 5, 3, 4), ball(11, 6, 3, 3.6), ball(8, 3, 3.6, 3)], [21, 22, 23, 3]);
    } else for (const x of [3, 9]) im.set(x, 10, FIRE[1]);
  }),
  twoState('vent_spore', (im, on) => {
    sculpt(im, [ball(8, 11, 6.4, 3.8)], ROSE);
    im.rect(6, 9, 9, 11, on ? 27 : ROSE[0]);
    if (on)
      for (const [x, y] of [
        [4, 5],
        [8, 2],
        [12, 4],
        [6, 7],
        [10, 6],
        [2, 8],
        [14, 7],
      ] as const)
        im.rect(x, y, x + 1, y + 1, 27);
  }),
  twoState('vent_steam', (im, on) => {
    im.rect(2, 8, 13, 14, STONE[1]);
    im.rect(2, 8, 13, 8, STONE[3]);
    im.rect(4, 10, 11, 12, 0);
    if (on) sculpt(im, [ball(6, 6, 4, 4), ball(11, 4, 3.4, 3.4)], [30, 31, 3, 3]);
  }),
  twoState('vent_bolt', (im, on) => {
    im.rect(2, 3, 13, 14, STONE[1]);
    im.rect(2, 3, 13, 3, STONE[3]);
    im.rect(4, 6, 11, 11, 0);
    im.rect(5, 8, 10, 9, on ? METAL[3] : METAL[1]);
    if (on) for (const x of [3, 12]) im.rect(x, 7, x, 10, FIRE[2]);
  }),
  // A strand of web across a gap, ready to carry a flame, and what is left of it.
  (() => {
    const im = new Img(16, 16);
    for (const [a, b] of [
      [2, 13],
      [7, 8],
      [13, 2],
    ] as const) {
      curve(
        im,
        [
          [0, a],
          [15, b],
        ],
        BONE[2],
      );
    }
    curve(
      im,
      [
        [8, 0],
        [7, 15],
      ],
      BONE[1],
    );
    for (const [x, y] of [
      [8, 7],
      [4, 9],
      [11, 5],
    ] as const) {
      im.set(x, y, BONE[3]);
      im.set(x, y + 1, 22);
    }
    const open = new Img(16, 16);
    for (const [x, y] of [
      [3, 9],
      [4, 10],
      [10, 5],
      [11, 5],
      [7, 12],
    ] as const)
      open.set(x, y, 1);
    return toSprite('prop.dg_strand', GROUP, FEET, { closed: im, open });
  })(),
  // The reset post: an arrow turning back on itself.
  toSprite('prop.dg_reset', GROUP, FEET, {
    up: (() => {
      const im = new Img(16, 16);
      im.rect(6, 9, 9, 14, STONE[1]);
      im.rect(6, 9, 6, 14, STONE[3]);
      im.rect(4, 14, 11, 14, STONE[0]);
      sculpt(im, [ball(8, 5, 6, 5)], [16, 17, 18, 19]);
      curve(
        im,
        [
          [5, 5],
          [6, 3],
          [9, 3],
          [11, 5],
          [9, 7],
          [7, 7],
        ],
        23,
      );
      for (const [x, y] of [
        [4, 4],
        [5, 6],
        [6, 5],
        [4, 6],
      ] as const)
        im.set(x, y, 23);
      return outlined(im);
    })(),
  }),
  // A cracked wall that something can break, and the rubble it leaves.
  ...(
    [
      ['crack', STONE],
      ['crack_earth', DEEP],
      ['crack_ice', [13, 14, 15, 3]],
      ['crack_coral', PALE],
    ] as const
  ).map(([id, t]) => {
    const im = new Img(16, 16);
    sculpt(
      im,
      [ball(5, 4, 5, 4.6), ball(12, 5, 4.6, 5), ball(4, 11, 5, 5), ball(11, 12, 5.4, 4.6)],
      t as Tones4,
    );
    curve(
      im,
      [
        [8, 0],
        [6, 4],
        [9, 7],
        [6, 10],
        [8, 15],
      ],
      0,
    );
    curve(
      im,
      [
        [9, 7],
        [13, 9],
      ],
      0,
    );
    curve(
      im,
      [
        [6, 4],
        [2, 6],
      ],
      0,
    );
    curve(
      im,
      [
        [7, 0],
        [5, 4],
      ],
      (t as Tones4)[3],
    );
    const open = new Img(16, 16);
    for (const [x, y, s] of [
      [3, 13, 2.2],
      [13, 13, 2],
      [1, 9, 1.6],
    ] as const)
      sculpt(open, [ball(x, y, s, s * 0.8)], t as Tones4);
    return toSprite(`prop.dg_${id}`, GROUP, FEET, { closed: outlined(im), open: outlined(open) });
  }),
  // A straw target on a post. Hit, it swings round and shows its lit back.
  twoState(
    'target',
    (im, on) => {
      im.rect(7, 10, 8, 14, WOOD[1]);
      if (on) {
        im.rect(6, 1, 9, 11, OCHRE[1]);
        im.rect(6, 1, 6, 11, OCHRE[3]);
        lamp(im, 7, 5, true);
        return;
      }
      for (let y = 0; y < 12; y++)
        for (let x = 1; x < 15; x++) {
          const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 6);
          if (d < 6) im.set(x, y, d > 4.4 ? OCHRE[3] : d > 2.8 ? FIRE[1] : d > 1.4 ? 3 : FIRE[1]);
        }
    },
    ['closed', 'open'],
  ),
  // A launcher: pull it and a bolt flies the way it faces.
  twoState('launcher', (im, on) => {
    im.rect(3, 9, 12, 14, WOOD[1]);
    im.rect(3, 9, 12, 9, WOOD[3]);
    im.rect(6, 1, 9, 12, WOOD[2]);
    im.rect(6, 1, 6, 12, WOOD[3]);
    curve(
      im,
      on
        ? [
            [1, 3],
            [7, 2],
            [14, 3],
          ]
        : [
            [1, 6],
            [4, 3],
            [11, 3],
            [14, 6],
          ],
      METAL[2],
    );
    curve(
      im,
      on
        ? [
            [1, 4],
            [14, 4],
          ]
        : [
            [1, 7],
            [7, 11],
            [14, 7],
          ],
      BONE[3],
    );
    if (!on) im.rect(7, 0, 8, 10, METAL[3]);
    lamp(im, 7, 12, on);
  }),
  // The mirror and lens set: a lamp that throws a beam, a glass that turns, and an eye it wakes.
  toSprite('prop.dg_beam', GROUP, FEET, {
    base: (() => {
      const im = new Img(16, 16);
      foot(im, METAL);
      sculpt(im, [ball(8, 6, 5.6, 5.4)], METAL);
      im.rect(6, 4, 9, 8, FIRE[3]);
      im.rect(7, 5, 8, 7, 3);
      return outlined(im);
    })(),
  }),
  twoState('prism', (im, on) => {
    foot(im, OCHRE);
    const a = on
      ? ([
          [3, 1],
          [12, 10],
        ] as const)
      : ([
          [12, 1],
          [3, 10],
        ] as const);
    for (let k = -1; k <= 1; k++)
      curve(
        im,
        [
          [a[0][0] + k, a[0][1]],
          [a[1][0] + k, a[1][1]],
        ],
        k === 0 ? 3 : k < 0 ? 15 : 14,
      );
    for (const [x, y] of a) im.rect(x - 1, y, x + 1, y + 1, OCHRE[2]);
  }),
  twoState('lens', (im, on) => {
    foot(im, STONE);
    sculpt(im, [ball(8, 6, 6, 5.6)], OCHRE);
    for (let y = 2; y < 11; y++)
      for (let x = 3; x < 13; x++)
        if (Math.hypot((x + 0.5 - 8) / 4.4, (y + 0.5 - 6) / 3.8) < 1)
          im.set(x, y, on ? (x + y < 14 ? 3 : 23) : x + y < 11 ? 14 : 12);
    if (!on) im.rect(7, 5, 8, 7, 0);
  }),
  // Things that answer to elements.
  twoState(
    'basin',
    (im, on) => {
      im.rect(2, 7, 13, 13, STONE[1]);
      im.rect(4, 13, 11, 14, STONE[0]);
      shadedEllipse(im, 8, 6.5, 7, 3.8, STONE);
      shadedEllipse(im, 8, 6.5, 5.2, 2.4, on ? [13, 14, 14, 15] : [0, 16, 16, 16]);
      if (on) im.rect(5, 6, 8, 6, 3);
    },
    ['closed', 'open'],
  ),
  // A gauge post for the water: low or high, read at a glance.
  twoState('gauge', (im, on) => {
    im.rect(5, 0, 10, 14, WOOD[1]);
    im.rect(5, 0, 5, 14, WOOD[3]);
    im.rect(6, 1, 9, 13, 3);
    for (const y of [3, 6, 9, 12]) im.rect(8, y, 9, y, 0);
    im.rect(6, on ? 10 : 4, 7, 13, 13);
    im.rect(6, on ? 10 : 4, 7, on ? 10 : 4, 15);
  }),
  // Climbs: cut steps in the rock.
  toSprite('prop.dg_ledge', GROUP, FEET, {
    base: (() => {
      const im = new Img(16, 16);
      im.rect(0, 0, 15, 15, STONE[1]);
      for (const y of [1, 5, 9, 13]) {
        im.rect(3, y, 12, y, STONE[3]);
        im.rect(3, y + 1, 12, y + 1, STONE[2]);
        im.rect(3, y + 2, 12, y + 2, STONE[0]);
      }
      im.rect(0, 0, 1, 15, STONE[2]);
      im.rect(14, 0, 15, 15, STONE[0]);
      return im;
    })(),
  }),
  // A standing brazier: cold iron, or alight.
  twoState(
    'fire',
    (im, on) => {
      im.rect(7, 9, 8, 14, METAL[1]);
      im.rect(5, 14, 10, 14, METAL[1]);
      im.rect(3, 6, 12, 8, METAL[1]);
      im.rect(3, 6, 12, 6, METAL[3]);
      im.rect(4, 9, 11, 9, METAL[0]);
      if (on) {
        sculpt(im, [ball(8, 4, 3.8, 3.4)], FIRE);
        im.rect(7, 0, 8, 5, FIRE[3]);
        im.rect(7, 3, 8, 5, 3);
      } else im.rect(5, 5, 10, 5, 0);
    },
    ['base', 'lit'],
  ),
  twoState(
    'lantern',
    (im, on) => {
      im.rect(7, 8, 8, 14, WOOD[1]);
      im.rect(5, 14, 10, 14, WOOD[0]);
      im.rect(4, 1, 11, 9, METAL[1]);
      im.rect(4, 1, 11, 1, METAL[3]);
      im.rect(6, 0, 9, 0, METAL[2]);
      im.rect(5, 3, 10, 7, on ? FIRE[3] : 16);
      if (on) im.rect(7, 4, 8, 6, 3);
      im.rect(7, 2, 7, 3, METAL[0]);
    },
    ['up', 'down'],
  ),
  // A great cap: folded and dull, or open and shining under its brim.
  twoState(
    'greatcap',
    (im, on) => {
      im.rect(7, 7, 9, 14, BONE[on ? 2 : 1]);
      im.rect(7, 7, 7, 14, BONE[on ? 3 : 2]);
      im.rect(6, 14, 10, 14, BONE[0]);
      sculpt(
        im,
        [ball(8, 5, on ? 7.4 : 5, on ? 4.4 : 4.8)],
        on ? [41, 14, 15, 3] : [40, 41, 42, 42],
      );
      im.rect(on ? 2 : 4, 8, on ? 14 : 12, 8, on ? 15 : 40);
      for (const [x, y] of [
        [5, 4],
        [9, 2],
        [11, 5],
      ] as const)
        im.set(x, y, on ? 3 : 43);
    },
    ['up', 'down'],
  ),
  // What can be read: a cut stone, a nailed board, an open ledger, a painted wall.
  ...(['stone', 'board', 'ledger', 'mural'] as const).map((look) => {
    const im = new Img(16, 16);
    if (look === 'stone') {
      im.rect(2, 1, 13, 14, STONE[2]);
      im.rect(3, 0, 12, 0, STONE[3]);
      im.rect(2, 1, 2, 13, STONE[3]);
      im.rect(13, 2, 13, 14, STONE[0]);
      for (const y of [4, 7, 10]) im.rect(4, y, y === 10 ? 8 : 11, y, 14);
    } else if (look === 'board') {
      im.rect(1, 1, 14, 9, WOOD[2]);
      im.rect(1, 1, 14, 1, WOOD[3]);
      im.rect(1, 9, 14, 9, WOOD[0]);
      im.rect(3, 3, 9, 7, 3);
      im.rect(4, 4, 8, 4, 1);
      im.rect(4, 6, 7, 6, 1);
      im.rect(11, 3, 12, 6, 46);
      im.rect(3, 10, 4, 14, WOOD[1]);
      im.rect(11, 10, 12, 14, WOOD[1]);
    } else if (look === 'ledger') {
      im.rect(3, 8, 12, 14, WOOD[1]);
      im.rect(1, 6, 14, 8, WOOD[2]);
      im.rect(2, 2, 7, 6, 3);
      im.rect(8, 2, 13, 6, BONE[2]);
      for (const y of [3, 5]) {
        im.rect(3, y, 6, y, 13);
        im.rect(9, y, 12, y, 21);
      }
      im.rect(7, 1, 8, 6, WOOD[0]);
    } else {
      im.rect(0, 1, 15, 14, 35);
      im.rect(0, 1, 15, 1, 7);
      shadedEllipse(im, 5, 6, 3, 3, [21, 21, 22, 23]);
      curve(
        im,
        [
          [1, 12],
          [5, 10],
          [9, 12],
          [14, 9],
        ],
        13,
      );
      im.rect(10, 4, 12, 8, 9);
      im.rect(9, 3, 13, 4, 10);
    }
    return toSprite(`prop.dg_read_${look}`, GROUP, FEET, { base: outlined(im) });
  }),
];

/** The pips that join a plate to its gate, dark and lit. */
function pips(): SpriteDef {
  const draw = (on: boolean): Img => {
    const im = new Img(4, 4);
    im.rect(0, 0, 3, 3, on ? 22 : 0);
    im.rect(1, 1, 2, 2, on ? 3 : 1);
    if (on) im.set(2, 2, 23);
    return im;
  };
  return toSprite('fx.dg_pip', GROUP, [2, 2], { off: draw(false), on: draw(true) });
}

/** Still water and drops between walls: the surface, and the row under a lip. */
function pools(): SpriteDef[] {
  const out: SpriteDef[] = [];
  const kinds: readonly (readonly [string, Tones4])[] = [
    ['water', [12, 13, 14, 15]],
    ['fen', [8, 28, 29, 30]],
    ['brine', [40, 41, 42, 43]],
    ['mud', [32, 33, 34, 35]],
    ['honey', [44, 45, 46, 47]],
  ];
  const anim: Record<string, AnimDef> = { flow: { frames: ['a', 'b'], fps: 1.6 } };
  for (const [name, t] of kinds)
    for (const lip of [false, true]) {
      const draw = (ph: number): Img => {
        const im = new Img(16, 16);
        im.rect(0, 0, 15, 15, t[1]);
        for (const [x, y, w] of [
          [1, 5, 5],
          [9, 9, 6],
          [3, 13, 4],
        ] as const) {
          im.rect((x + ph * 2) % 16, y, Math.min(15, ((x + ph * 2) % 16) + w), y, t[2]);
          im.set((x + 2 + ph * 3) % 16, y, t[3]);
        }
        if (lip) {
          im.rect(0, 0, 15, 2, t[0]);
          im.rect(0, 3, 15, 3, t[ph ? 3 : 2]);
        }
        return im;
      };
      out.push(
        toSprite(
          `tile.dg_${name}${lip ? '_lip' : ''}`,
          GROUP,
          [8, 14],
          { a: draw(0), b: draw(1) },
          anim,
        ),
      );
    }
  for (const lip of [false, true]) {
    const im = new Img(16, 16);
    im.rect(0, 0, 15, 15, 0);
    if (lip) {
      im.rect(0, 0, 15, 6, 16);
      im.rect(0, 0, 15, 0, 18);
      im.rect(0, 1, 15, 2, 17);
      for (const x of [2, 7, 12]) im.rect(x, 3, x + 1, 8 + (x % 3), 16);
    } else
      for (const [x, y] of [
        [4, 6],
        [11, 12],
      ] as const)
        im.set(x, y, 16);
    out.push(toSprite(`tile.dg_chasm${lip ? '_lip' : ''}`, GROUP, [8, 14], { base: im }));
  }
  return out;
}

export const POOL_KINDS = ['water', 'fen', 'brine', 'mud', 'honey'] as const;

export function partSprites(): SpriteDef[] {
  return [
    ...Object.keys(LEAVES).map(gateSprite),
    ...Object.keys(PLATES).map(plateSprite),
    ...Object.keys(BLOCKS).map(blockSprite),
    ...OTHERS(),
    pips(),
    ...pools(),
  ];
}
