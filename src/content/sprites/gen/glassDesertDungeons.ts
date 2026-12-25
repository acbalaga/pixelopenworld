import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * The working parts of the Glass Desert's dungeons (POW-M9-07 part A): lenses, wax, brass signs and the
 * hooks they hang on, great sand glasses, the glass with another you in it, and what the small ones
 * run on. In the `region-7` atlas, with light from the top left (tech/03).
 */

const GROUP = 'region-7' as const;
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const BARK: Tones4 = [32, 33, 34, 35];
const ROSE: Tones4 = [40, 41, 42, 43];
const GOLD: Tones4 = [44, 45, 46, 47];
const SAND: Tones4 = [34, 35, 7, 39];
const CLAY: Tones4 = [32, 33, 5, 37];
const BONE: Tones4 = [SOOT, 2, 19, PALE];
const GLASS: Tones4 = [29, 30, 31, PALE];

type Paint = (im: Img) => void;
const feet = (im: Img): [number, number] => [Math.floor(im.w / 2), im.h - 2];
const drawn = (w: number, h: number, paint: Paint): Img => {
  const im = new Img(w, h);
  paint(im);
  return im;
};
const one = (id: string, w: number, h: number, paint: Paint): SpriteDef => {
  const im = drawn(w, h, paint);
  return toSprite(id, GROUP, feet(im), { base: outlined(im) });
};
/** Something with two states: how it looks off, and how it looks on. */
const two = (
  id: string,
  w: number,
  h: number,
  paint: (im: Img, on: boolean) => void,
  names: readonly [string, string] = ['up', 'down'],
): SpriteDef => {
  const a = drawn(w, h, (im) => paint(im, false));
  const b = drawn(w, h, (im) => paint(im, true));
  return toSprite(id, GROUP, feet(a), { [names[0]]: outlined(a), [names[1]]: outlined(b) });
};
const seg = (im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    im.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
};
/** A box seen from a little above: a lit top `d` deep, a front and a shaded side. */
const box = (im: Img, x: number, y: number, w: number, h: number, d: number, t: Tones4): void => {
  im.rect(x, y, x + w - 1, y + d - 1, t[2]);
  im.rect(x, y, x + w - 1, y, t[3]);
  im.rect(x, y + d, x + w - 1, y + h - 1, t[1]);
  im.rect(x + w - 1, y + d, x + w - 1, y + h - 1, t[0]);
  im.rect(x, y + h - 1, x + w - 1, y + h - 1, t[0]);
};
const disc = (im: Img, cx: number, cy: number, r: number, c: number): void => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if (Math.hypot(x - cx, y - cy) <= r) im.set(x, y, c);
};

// ---- The Burning Glass

const burningGlass = (): SpriteDef[] => [
  // Wax and thread hung across a way, and what is left of it.
  two(
    'prop.bg_veil',
    18,
    28,
    (im, on) => {
      im.rect(0, 1, 17, 2, METAL[1]);
      im.rect(0, 1, 17, 1, METAL[2]);
      for (let x = 1; x < 17; x++) {
        const fold = (x * 3) % 5;
        const end = on ? 5 + ((x * 7) % 5) : 25 - ((x * 5) % 3);
        im.rect(x, 3, x, end, fold === 0 ? GOLD[1] : fold < 3 ? GOLD[2] : GOLD[3]);
        if (on) im.set(x, end, x % 2 ? FLAME[1] : SOOT);
        else im.set(x, end, GOLD[0]);
      }
    },
    ['closed', 'open'],
  ),
  // A mirror on wheels, set the one way it was ever set.
  one('prop.bg_wheels', 18, 24, (im) => {
    box(im, 2, 14, 14, 7, 2, METAL);
    for (const x of [4, 12]) disc(im, x, 21, 1.6, DARK);
    seg(im, 3, 13, 14, 2, GLASS[1]);
    seg(im, 4, 13, 15, 2, GLASS[3]);
    seg(im, 5, 13, 16, 2, GLASS[2]);
    seg(im, 2, 13, 13, 2, GOLD[1]);
  }),
  // A standing mirror on a swivel: its back, and its face.
  two('prop.bg_turn', 20, 30, (im, on) => {
    im.rect(9, 22, 10, 27, METAL[0]);
    im.rect(4, 26, 15, 28, METAL[1]);
    im.rect(4, 26, 15, 26, METAL[2]);
    if (on) {
      shadedEllipse(im, 9.5, 12, 8.5, 10.5, GOLD);
      shadedEllipse(im, 9.5, 12, 6.8, 8.8, [METAL[2], METAL[3], PALE, PALE]);
      seg(im, 6, 15, 12, 6, WATER[3]);
      seg(im, 8, 17, 14, 8, WATER[3]);
    } else {
      im.rect(7, 2, 12, 22, GOLD[1]);
      im.rect(7, 2, 7, 22, GOLD[2]);
      im.rect(12, 2, 12, 22, GOLD[0]);
      for (const y of [6, 12, 18]) im.rect(8, y, 11, y, GOLD[0]);
    }
  }),
  // The prism over the old lamp: shut, or split into its colors.
  two('prop.bg_prism', 22, 26, (im, on) => {
    box(im, 5, 17, 12, 7, 2, STONE);
    for (let k = 0; k < 13; k++) {
      const w = Math.floor(k / 2);
      im.rect(10 - w, 4 + k, 11 + w, 4 + k, k < 3 ? PALE : METAL[3]);
      im.rect(11, 4 + k, 11 + w, 4 + k, METAL[2]);
    }
    if (on)
      for (const [i, c] of [
        FLAME[1],
        FLAME[2],
        GOLD[3],
        10,
        WATER[2],
        WATER[1],
        VIOLET[2],
      ].entries())
        seg(im, 12, 10, 21, 3 + i * 2, c);
  }),
];

// ---- The House of Rules

/** What each of the four signs says, in a mark. */
const SIGN_MARKS: Readonly<Record<string, Paint>> = {
  fall: (im) => {
    seg(im, 7, 5, 7, 9, DARK);
    seg(im, 5, 8, 7, 10, DARK);
    seg(im, 9, 8, 7, 10, DARK);
    im.rect(4, 11, 10, 11, DARK);
  },
  small: (im) => {
    im.rect(6, 8, 8, 11, DARK);
    im.rect(6, 6, 8, 7, SOOT);
    im.rect(2, 5, 3, 11, SOOT);
    im.rect(11, 5, 12, 11, SOOT);
  },
  speak: (im) => {
    im.rect(3, 7, 6, 10, DARK);
    seg(im, 8, 6, 8, 11, DARK);
    seg(im, 10, 5, 10, 12, DARK);
    seg(im, 12, 4, 12, 12, DARK);
  },
  quiet: (im) => {
    im.rect(3, 8, 11, 9, DARK);
    im.rect(7, 5, 7, 12, SOOT);
  },
};

const hookPost = (paint: Paint): SpriteDef => {
  const im = drawn(14, 24, paint);
  return toSprite('prop.hr_hook', GROUP, feet(im), { closed: outlined(im), open: outlined(im) });
};

/** What each sign is made of, as its icon in the bag is. */
const SIGN_STUFF: Readonly<Record<string, readonly number[]>> = {
  fall: GOLD,
  small: WOOD,
  speak: METAL,
  quiet: STONE,
};

const houseOfRules = (): SpriteDef[] => [
  // The same with a sign on it as without: the sign is drawn over it.
  hookPost((im) => {
    im.rect(4, 2, 9, 9, WOOD[1]);
    im.rect(4, 2, 9, 2, WOOD[3]);
    im.rect(4, 9, 9, 9, WOOD[0]);
    im.rect(6, 4, 7, 12, GOLD[2]);
    im.rect(6, 12, 9, 13, GOLD[1]);
    im.rect(9, 10, 9, 12, GOLD[3]);
    im.rect(6, 14, 7, 22, BARK[1]);
    im.rect(3, 21, 10, 22, BARK[2]);
  }),
  // The signs as they hang.
  ...Object.entries(SIGN_MARKS).map(([n, mark]) => {
    const stuff = SIGN_STUFF[n] ?? GOLD;
    const im = drawn(15, 15, (g) => {
      seg(g, 3, 3, 7, 0, METAL[2]);
      seg(g, 11, 3, 7, 0, METAL[2]);
      g.rect(1, 3, 13, 13, stuff[2]!);
      g.rect(1, 3, 13, 3, stuff[3]!);
      g.rect(1, 13, 13, 13, stuff[0]!);
      g.rect(13, 4, 13, 13, stuff[1]!);
      mark(g);
    });
    return toSprite(`prop.hr_sign_${n}`, GROUP, [7, 13], { base: outlined(im) });
  }),
  // Somebody large. On a rule, they step into the wall.
  ((): SpriteDef => {
    const body = (sink: number): Img =>
      drawn(20, 34, (im) => {
        if (sink > 2) {
          im.rect(2, 30, 17, 32, STONE[0]);
          im.rect(2, 30, 17, 30, STONE[1]);
          return;
        }
        const y = sink * 8;
        shadedEllipse(im, 9.5, 9 + y, 6.5, 7, STONE);
        im.rect(2, 14 + y, 17, 32, STONE[2]);
        im.rect(2, 14 + y, 3, 32, STONE[3]);
        im.rect(15, 14 + y, 17, 32, STONE[1]);
        im.rect(6, 8 + y, 7, 9 + y, DARK);
        im.rect(12, 8 + y, 13, 9 + y, DARK);
        im.rect(7, 12 + y, 12, 12 + y, STONE[0]);
        im.rect(5, 20 + y, 14, 20 + y, STONE[0]);
        for (const x of [5, 8, 11, 14]) if (y < 10) im.rect(x, 21 + y, x, 25 + y, STONE[0]);
        im.rect(2, 31, 17, 32, STONE[0]);
      });
    const f = [0, 1, 2, 3].map((k) => outlined(body(k)));
    return toSprite('prop.hr_idol', GROUP, [10, 32], {
      closed: f[0]!,
      opening_0: f[1]!,
      opening_1: f[1]!,
      opening_2: f[2]!,
      open: f[3]!,
    });
  })(),
  // A brass ear on a pipe.
  two('prop.hr_ear', 18, 26, (im, on) => {
    im.rect(8, 12, 9, 24, GOLD[1]);
    im.rect(8, 12, 8, 24, GOLD[2]);
    im.rect(4, 23, 13, 24, GOLD[0]);
    shadedEllipse(im, 8.5, 7, 7.5, 6.5, GOLD);
    shadedEllipse(im, 8.5, 7, 4.8, 4, [DARK, DARK, SOOT, SOOT]);
    if (on) {
      im.rect(7, 6, 10, 8, FLAME[3]);
      im.set(8, 7, PALE);
    }
  }),
  // The Recorder's boards: wiped, or written on.
  two('prop.hr_decree', 24, 30, (im, on) => {
    for (const x of [4, 18]) im.rect(x, 18, x + 1, 28, WOOD[1]);
    im.rect(1, 3, 22, 19, WOOD[1]);
    im.rect(1, 3, 22, 3, WOOD[3]);
    im.rect(3, 5, 20, 17, on ? PALE : STONE[0]);
    im.rect(3, 5, 20, 5, on ? BONE[2] : DARK);
    if (on) {
      for (const [y, w] of [
        [8, 14],
        [11, 10],
        [14, 12],
      ] as const)
        im.rect(6, y, 5 + w, y, FLAME[0]);
      disc(im, 18, 15, 1.8, FLAME[1]);
    } else for (const y of [9, 13]) seg(im, 6, y, 16, y - 2, STONE[1]);
  }),
  // Five books, each its own color: in the shelf, or pulled out and open.
  ...(
    [
      ['1', ROSE],
      ['2', WATER],
      ['3', GOLD],
      ['4', CLAY],
      ['5', VIOLET],
    ] as const
  ).map(([n, t]) =>
    two(`prop.hr_book_${n}`, 16, 28, (im, on) => {
      box(im, 1, 12, 14, 14, 3, WOOD);
      if (on) {
        im.rect(1, 6, 7, 12, PALE);
        im.rect(8, 6, 14, 12, BONE[2]);
        im.rect(7, 6, 8, 12, t[1]);
        for (const y of [8, 10]) {
          im.rect(2, y, 5, y, SOOT);
          im.rect(10, y, 13, y, SOOT);
        }
        im.rect(1, 13, 14, 13, t[1]);
      } else {
        im.rect(5, 1, 10, 12, t[2]);
        im.rect(5, 1, 6, 12, t[3]);
        im.rect(10, 1, 10, 12, t[0]);
        im.rect(5, 3, 10, 3, GOLD[2]);
        im.rect(5, 9, 10, 9, GOLD[2]);
      }
    }),
  ),
  two('prop.hr_index', 22, 24, (im, on) => {
    im.rect(9, 13, 12, 21, WOOD[1]);
    im.rect(5, 20, 16, 22, WOOD[0]);
    im.rect(2, 9, 19, 13, WOOD[2]);
    im.rect(2, 5, 10, 10, PALE);
    im.rect(11, 5, 19, 10, BONE[2]);
    im.rect(10, 5, 11, 11, CLAY[1]);
    for (const y of [6, 8]) {
      im.rect(4, y, 8, y, on ? GOLD[1] : SOOT);
      im.rect(13, y, 17, y, on ? GOLD[1] : SOOT);
    }
  }),
];

// ---- The Hourglass

const hourglass = (): SpriteDef[] => [
  // A glass taller than you on a pin: the sand below, or running.
  two('prop.gd_glass', 24, 38, (im, on) => {
    for (const y of [2, 33]) {
      im.rect(2, y, 21, y + 2, GOLD[1]);
      im.rect(2, y, 21, y, GOLD[3]);
    }
    for (const x of [3, 20]) im.rect(x, 5, x, 32, GOLD[0]);
    for (let k = 0; k < 14; k++) {
      const w = Math.max(1, 7 - Math.floor(k / 2));
      const top = on ? k > 3 : false;
      const low = on ? k < 2 : k < 9;
      im.rect(12 - w, 5 + k, 11 + w, 5 + k, top ? SAND[2] : METAL[3]);
      im.rect(12 - w, 32 - k, 11 + w, 32 - k, low ? SAND[2] : METAL[3]);
      im.set(12 - w, 5 + k, METAL[1]);
      im.set(11 + w, 5 + k, METAL[1]);
      im.set(12 - w, 32 - k, METAL[1]);
      im.set(11 + w, 32 - k, METAL[1]);
      if (top) im.set(13 - w, 5 + k, SAND[3]);
      if (low) im.set(13 - w, 32 - k, SAND[3]);
    }
    if (on) im.rect(11, 18, 12, 31, SAND[2]);
    im.rect(8, 7, 8, 11, PALE);
  }),
  // A spout in the wall: dripping, and in full flow.
  two('prop.gd_spout', 18, 26, (im, on) => {
    im.rect(2, 2, 15, 10, STONE[1]);
    im.rect(2, 2, 15, 3, STONE[3]);
    im.rect(4, 5, 13, 11, STONE[0]);
    im.rect(5, 6, 12, 10, DARK);
    if (on) {
      im.rect(5, 8, 12, 23, SAND[1]);
      for (const x of [6, 9, 11]) im.rect(x, 9, x, 23, SAND[3]);
      im.rect(3, 22, 14, 24, SAND[2]);
    } else {
      im.rect(8, 10, 9, 13, SAND[1]);
      im.rect(5, 23, 12, 24, SAND[1]);
    }
  }),
  // The mark on the floor where a fall comes down.
  toSprite('prop.gd_grate', GROUP, [16, 22], {
    base: drawn(32, 28, (im) => {
      for (let y = 0; y < 28; y++)
        for (let x = 0; x < 32; x++) {
          const d = Math.hypot((x - 15.5) / 15, (y - 13.5) / 13);
          if (d > 1) continue;
          if (d > 0.86) im.set(x, y, x + y < 28 ? GOLD[2] : GOLD[0]);
          else if (x % 5 === 0 || y % 5 === 0) im.set(x, y, METAL[1]);
          else im.set(x, y, (x * 7 + y * 3) % 6 ? SAND[1] : SAND[2]);
        }
    }),
  }),
];

// ---- The Mirror Stair

const noteMark: Readonly<Record<string, Paint>> = {
  ...Object.fromEntries(
    [1, 2, 3, 4].map((n) => [
      String(n),
      (im: Img): void => {
        for (let i = 0; i < n; i++) {
          const x = 8 - n + i * 2;
          im.rect(x, 6, x, 11, DARK);
        }
      },
    ]),
  ),
  snake: (im) => {
    for (const [x, y] of [
      [4, 6],
      [5, 5],
      [6, 5],
      [7, 6],
      [8, 7],
      [7, 8],
      [6, 9],
      [6, 10],
      [7, 11],
      [8, 11],
      [9, 11],
      [10, 10],
      [11, 9],
    ] as const)
      im.rect(x, y, x + 1, y, 9);
    im.set(4, 6, FLAME[1]);
  },
  jar: (im) => {
    im.rect(6, 4, 9, 5, CLAY[1]);
    im.rect(4, 6, 11, 10, CLAY[2]);
    im.rect(5, 11, 10, 12, CLAY[1]);
    im.rect(5, 6, 5, 9, CLAY[3]);
  },
  sun: (im) => {
    disc(im, 7.5, 8, 2.6, FLAME[2]);
    for (const [x, y] of [
      [7, 3],
      [7, 12],
      [3, 8],
      [12, 8],
      [4, 4],
      [11, 4],
      [4, 11],
      [11, 11],
    ] as const)
      im.rect(x, y, x + 1, y, FLAME[1]);
  },
  eye: (im) => {
    for (let x = 3; x <= 12; x++) {
      const h = Math.round(Math.sin(((x - 2) / 11) * Math.PI) * 3);
      im.set(x, 8 - h, DARK);
      im.set(x, 8 + h, DARK);
    }
    disc(im, 7.5, 8, 1.6, WATER[1]);
  },
  moon: (im) => {
    disc(im, 8, 8, 4, WATER[0]);
    disc(im, 10, 7, 3.4, STONE[3]);
  },
};

const mirrorStair = (): SpriteDef[] => [
  // The pane between here and there: a thin bright edge, as tall as a person.
  ((): SpriteDef => {
    const im = drawn(16, 32, (g) => {
      g.rect(0, 0, 15, 31, METAL[2]);
      for (let k = 0; k < 30; k++) {
        const x = 15 - Math.floor(k / 2);
        g.set(x, k, METAL[3]);
        if (x > 2) g.set(x - 3, k, PALE);
      }
      g.rect(0, 0, 15, 1, GOLD[1]);
      g.rect(0, 0, 15, 0, GOLD[3]);
      g.rect(0, 30, 15, 31, GOLD[0]);
    });
    return toSprite('tile.mirror_pane', GROUP, [8, 30], { base: im });
  })(),
  // Plates to step on, with a picture or a count on each. Down, it is lit.
  ...Object.entries(noteMark).map(([n, mark]) =>
    toSprite(`prop.gd_note_${n}`, GROUP, [8, 14], {
      up: drawn(16, 16, (im) => {
        im.rect(1, 2, 14, 14, STONE[1]);
        im.rect(1, 1, 14, 13, STONE[3]);
        im.rect(1, 1, 14, 1, PALE);
        mark(im);
      }),
      down: drawn(16, 16, (im) => {
        im.rect(1, 2, 14, 14, GOLD[1]);
        im.rect(1, 3, 14, 14, GOLD[3]);
        mark(im);
      }),
    }),
  ),
  // The lens over the lion's floor: whole and blazing, or cracked across.
  two('prop.ms_lens', 22, 34, (im, on) => {
    im.rect(10, 18, 11, 31, METAL[1]);
    im.rect(5, 30, 16, 32, METAL[0]);
    im.rect(5, 30, 16, 30, METAL[2]);
    shadedEllipse(im, 10.5, 10, 9.5, 9, GOLD);
    if (on) {
      shadedEllipse(im, 10.5, 10, 7.6, 7.2, METAL);
      seg(im, 5, 5, 11, 11, DARK);
      seg(im, 11, 11, 9, 16, DARK);
      seg(im, 11, 10, 16, 8, DARK);
    } else {
      shadedEllipse(im, 10.5, 10, 7.6, 7.2, [FLAME[2], FLAME[3], GOLD[3], PALE]);
      im.rect(7, 6, 10, 8, PALE);
    }
  }),
  // Three sails in a heap, torn; then folded, mended.
  two('prop.ms_sails', 26, 22, (im, on) => {
    if (on) {
      for (const [k, t] of [ROSE, GOLD, WATER].entries()) box(im, 2, 13 - k * 5, 22, 7, 2, t);
      im.rect(12, 3, 13, 19, BONE[2]);
    } else {
      shadedEllipse(im, 12, 15, 11, 5, ROSE);
      shadedEllipse(im, 8, 11, 6.5, 4, GOLD);
      shadedEllipse(im, 17, 12, 6, 4, WATER);
      seg(im, 5, 14, 10, 17, DARK);
      seg(im, 14, 10, 19, 14, DARK);
      seg(im, 7, 9, 9, 12, DARK);
    }
  }),
  // The winches' marks: cut in the wall, and picked out once they are read.
  two('prop.ms_marks', 24, 26, (im, on) => {
    im.rect(1, 2, 22, 23, STONE[2]);
    im.rect(1, 2, 22, 3, STONE[3]);
    im.rect(21, 3, 22, 23, STONE[1]);
    const c = on ? GOLD[2] : STONE[0];
    for (const [k, x] of [4, 10, 16].entries()) {
      im.rect(x, 7, x + 3, 7, c);
      im.rect(x + 1 + (k % 2), 7, x + 1 + (k % 2), 15, c);
      for (let i = 0; i <= k; i++) im.rect(x, 18 + i * 2 - k, x + 3, 18 + i * 2 - k, c);
    }
  }),
  // The winch: slack, or wound with the ropes up out of sight.
  two('prop.ms_winch', 24, 28, (im, on) => {
    for (const x of [2, 19]) {
      im.rect(x, 10, x + 2, 25, WOOD[1]);
      im.rect(x, 10, x, 25, WOOD[3]);
    }
    im.rect(4, 13, 19, 19, WOOD[2]);
    im.rect(4, 13, 19, 14, WOOD[3]);
    im.rect(4, 19, 19, 19, WOOD[0]);
    for (const x of [6, 10, 14, 17]) im.rect(x, 13, x + 1, 19, on ? BONE[3] : BARK[2]);
    if (on) for (const x of [7, 12, 17]) im.rect(x, 0, x, 13, BONE[2]);
    else seg(im, 7, 19, 4, 25, BONE[1]);
    im.rect(21, 15, 23, 16, METAL[2]);
  }),
];

// ---- The small ones

const ribbon = (im: Img, y: number, c: number): void => im.rect(5, y, 10, y, c);

const small = (): SpriteDef[] => [
  // A bell on a stand, and the stand.
  two('prop.gd_bell_stand', 16, 24, (im, on) => {
    im.rect(3, 5, 4, 21, WOOD[1]);
    im.rect(11, 5, 12, 21, WOOD[0]);
    im.rect(2, 3, 13, 5, WOOD[2]);
    im.rect(2, 3, 13, 3, WOOD[3]);
    im.rect(2, 21, 13, 22, WOOD[0]);
    if (on) return;
    im.rect(7, 6, 8, 7, METAL[1]);
    for (let k = 0; k < 7; k++) {
      const w = 1 + Math.floor(k / 2);
      im.rect(8 - w, 8 + k, 7 + w, 8 + k, GOLD[2]);
      im.set(8 - w, 8 + k, GOLD[3]);
      im.set(7 + w, 8 + k, GOLD[0]);
    }
    im.rect(7, 15, 8, 16, SOOT);
  }),
  // A gap to put a plank over, and the plank.
  ((): SpriteDef => {
    const gap = (plank: boolean): Img =>
      drawn(16, 16, (im) => {
        im.rect(0, 0, 15, 15, DARK);
        im.rect(0, 0, 15, 2, SAND[0]);
        im.rect(0, 0, 15, 0, SAND[2]);
        im.rect(0, 3, 15, 4, SOOT);
        if (!plank) return;
        im.rect(3, 0, 12, 15, WOOD[2]);
        im.rect(3, 0, 4, 15, WOOD[3]);
        im.rect(12, 0, 12, 15, WOOD[0]);
        im.rect(8, 0, 8, 15, WOOD[1]);
        for (const y of [2, 13]) {
          im.set(5, y, METAL[2]);
          im.set(10, y, METAL[2]);
        }
      });
    return toSprite('prop.gd_gap', GROUP, [8, 15], { closed: gap(false), open: gap(true) });
  })(),
  one('prop.gd_planks', 24, 20, (im) => {
    for (let k = 0; k < 3; k++) box(im, 1 + k, 12 - k * 4, 21, 6, 2, WOOD);
  }),
  // A jar with its lid on, and with it off. One of them moves.
  ...(['prop.gd_jar', 'prop.gd_jar_breathing'] as const).map((id) => {
    const jar = (lid: boolean, wide = 0): Img =>
      drawn(16, 20, (im) => {
        shadedEllipse(im, 7.5, 12, 6 + wide, 6.5, CLAY);
        im.rect(4, 4, 11, 6, CLAY[1]);
        im.rect(4, 4, 11, 4, CLAY[3]);
        ribbon(im, 10, SAND[2]);
        if (lid) {
          im.rect(3, 2, 12, 3, CLAY[2]);
          im.rect(3, 2, 12, 2, CLAY[3]);
          im.rect(7, 1, 8, 1, CLAY[0]);
        } else im.rect(5, 4, 10, 5, DARK);
      });
    const shut = outlined(jar(true));
    const open = outlined(jar(false));
    return toSprite(id, GROUP, [8, 18], { closed: shut, opening_0: open, open });
  }),
  // The jar a moment later, drawn in turn with the other.
  toSprite('fx.gd_jar_breath', GROUP, [8, 18], {
    base: outlined(
      drawn(16, 20, (im) => {
        shadedEllipse(im, 7.5, 12, 7, 6.8, CLAY);
        im.rect(4, 3, 11, 5, CLAY[1]);
        im.rect(4, 3, 11, 3, CLAY[3]);
        ribbon(im, 10, SAND[2]);
        im.rect(3, 0, 12, 1, CLAY[2]);
        im.rect(3, 0, 12, 0, CLAY[3]);
      }),
    ),
  }),
  // The Queue's eye, shut and looking.
  two('prop.gd_queue_eye', 24, 18, (im, on) => {
    im.rect(1, 1, 22, 15, GOLD[1]);
    im.rect(1, 1, 22, 1, GOLD[3]);
    im.rect(1, 15, 22, 15, GOLD[0]);
    im.rect(3, 3, 20, 13, on ? PALE : STONE[1]);
    if (on) {
      disc(im, 11.5, 8, 4.4, FLAME[1]);
      disc(im, 11.5, 8, 2, DARK);
      im.set(10, 6, PALE);
    } else im.rect(4, 8, 19, 9, DARK);
  }),
  // A clerk who has been waiting longer than you.
  one('prop.gd_queue_clerk', 16, 28, (im) => {
    im.rect(4, 11, 11, 25, STONE[1]);
    im.rect(4, 11, 5, 25, STONE[2]);
    im.rect(10, 12, 11, 25, STONE[0]);
    shadedEllipse(im, 7.5, 7, 4, 4.4, BONE);
    im.rect(4, 2, 11, 3, SOOT);
    im.rect(5, 0, 10, 2, SOOT);
    im.set(6, 7, DARK);
    im.set(9, 7, DARK);
    im.rect(3, 15, 12, 17, PALE);
    im.rect(4, 16, 10, 16, SOOT);
  }),
  two('prop.gd_stamp', 18, 22, (im, on) => {
    box(im, 1, 12, 15, 8, 3, WOOD);
    im.rect(4, 12, 12, 13, PALE);
    if (on) im.rect(6, 12, 10, 13, FLAME[1]);
    const y = on ? 5 : 2;
    im.rect(7, y, 9, y + 4, WOOD[3]);
    im.rect(5, y + 5, 11, y + 6, METAL[1]);
  }),
  // A small bell on a cord down a crack in the rock.
  two('prop.gd_slot_bell', 14, 26, (im, on) => {
    const x = on ? 5 : 6;
    seg(im, 6, 0, x, 12, BARK[2]);
    for (let k = 0; k < 6; k++) {
      const w = 1 + Math.floor(k / 2);
      im.rect(x + 1 - w, 12 + k, x + w, 12 + k, GOLD[2]);
      im.set(x + 1 - w, 12 + k, GOLD[3]);
    }
    im.rect(x, 18, x + 1, 19, GOLD[0]);
    im.rect(4, 23, 9, 24, STONE[1]);
  }),
  // The shadow of a bird a long way up.
  toSprite('prop.gd_shade', GROUP, [8, 14], {
    base: drawn(48, 48, (im) => {
      for (let y = 0; y < 48; y++)
        for (let x = 0; x < 48; x++) {
          const wing = Math.abs(x - 24) / 23;
          const body = Math.hypot((x - 24) / 7, (y - 25) / 18) < 1;
          const lift = 12 * wing * wing;
          if (body || (wing < 1 && Math.abs(y - 25 + lift) < 11 * (1 - wing * 0.7)))
            if ((x + y) % 2 === 0) im.set(x, y, WATER[0]);
        }
    }),
  }),
  // A wall of salt, and what a wet arm leaves of it.
  two(
    'prop.gd_salt_wall',
    18,
    28,
    (im, on) => {
      if (on) {
        shadedEllipse(im, 3, 25, 3, 2, [STONE[3], METAL[3], PALE, PALE]);
        shadedEllipse(im, 14, 25, 3, 2, [STONE[3], METAL[3], PALE, PALE]);
        return;
      }
      box(im, 0, 2, 18, 24, 6, [STONE[2], STONE[3], METAL[3], PALE]);
      seg(im, 3, 10, 7, 17, STONE[2]);
      seg(im, 7, 17, 5, 24, STONE[2]);
      seg(im, 12, 9, 11, 14, STONE[2]);
      for (const [x, y] of [
        [4, 13],
        [13, 19],
        [9, 22],
      ] as const)
        im.rect(x, y, x + 1, y, PALE);
    },
    ['closed', 'open'],
  ),
  one('prop.gd_trough', 26, 18, (im) => {
    box(im, 1, 5, 23, 11, 5, STONE);
    im.rect(3, 6, 21, 9, WATER[1]);
    im.rect(4, 6, 12, 6, WATER[3]);
    im.rect(14, 8, 19, 8, WATER[2]);
  }),
  // The glassblower's furnace: banked, or roaring.
  two('prop.gd_furnace', 26, 36, (im, on) => {
    im.rect(10, 0, 16, 10, CLAY[1]);
    im.rect(10, 0, 11, 10, CLAY[2]);
    shadedEllipse(im, 13, 20, 12, 12, CLAY);
    im.rect(1, 22, 24, 33, CLAY[1]);
    im.rect(1, 22, 3, 33, CLAY[2]);
    for (const y of [25, 29]) im.rect(1, y, 24, y, CLAY[0]);
    im.rect(8, 21, 17, 31, DARK);
    im.rect(8, 28, 17, 31, on ? FLAME[2] : FLAME[0]);
    if (on) {
      for (const [x, h] of [
        [9, 5],
        [11, 8],
        [13, 6],
        [15, 9],
      ] as const)
        im.rect(x, 30 - h, x + 1, 30, FLAME[3]);
      im.rect(11, 28, 14, 30, PALE);
    }
  }),
  // Three benches, and the thing made at each.
  ...(['bead', 'bowl', 'eye'] as const).map((n) =>
    two(`prop.gd_bench_${n}`, 22, 24, (im, on) => {
      box(im, 1, 12, 20, 10, 4, WOOD);
      for (const x of [3, 17]) im.rect(x, 20, x + 1, 22, WOOD[0]);
      im.rect(2, 13, 6, 13, METAL[2]);
      if (!on) {
        im.rect(9, 10, 13, 12, METAL[0]);
        im.rect(9, 10, 13, 10, METAL[1]);
      } else if (n === 'bead') {
        for (const [x, c] of [
          [7, ROSE[2]],
          [11, WATER[2]],
          [15, GOLD[2]],
        ] as const) {
          disc(im, x, 11, 1.6, c);
          im.set(x - 1, 10, PALE);
        }
      } else if (n === 'bowl') {
        shadedEllipse(im, 11, 9, 6, 3.6, GLASS);
        im.rect(5, 6, 17, 7, METAL[3]);
        im.rect(7, 7, 15, 7, WATER[3]);
      } else {
        disc(im, 11, 8, 4, PALE);
        disc(im, 11, 8, 2.2, WATER[2]);
        disc(im, 11, 8, 0.8, DARK);
      }
    }),
  ),
  // A wagon with the desert in it, and one wheel still up.
  one('prop.gd_wagon_buried', 44, 34, (im) => {
    shadedEllipse(im, 22, 28, 21, 5, SAND);
    im.rect(8, 12, 35, 26, WOOD[1]);
    im.rect(8, 12, 35, 13, WOOD[3]);
    for (const x of [14, 21, 28]) im.rect(x, 14, x, 26, WOOD[0]);
    shadedEllipse(im, 21.5, 9, 14, 7, ROSE);
    im.rect(18, 16, 25, 27, DARK);
    im.rect(18, 15, 25, 15, WOOD[3]);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      im.set(Math.round(37 + Math.cos(a) * 5), Math.round(21 + Math.sin(a) * 5), WOOD[2]);
    }
    seg(im, 32, 21, 42, 21, WOOD[2]);
    seg(im, 37, 16, 37, 26, WOOD[2]);
    shadedEllipse(im, 8, 27, 8, 4, SAND);
    shadedEllipse(im, 34, 29, 9, 3.4, SAND);
  }),
  // The teacher: a coat, a hat and dust.
  one('prop.gd_teacher', 20, 34, (im) => {
    im.rect(4, 14, 15, 31, STONE[0]);
    im.rect(4, 14, 5, 31, STONE[1]);
    im.rect(9, 15, 10, 31, DARK);
    im.rect(2, 16, 4, 25, STONE[0]);
    im.rect(15, 16, 17, 23, STONE[0]);
    im.rect(17, 12, 17, 23, BONE[2]);
    shadedEllipse(im, 9.5, 10, 3.6, 3.6, SAND);
    im.set(8, 10, FLAME[3]);
    im.set(11, 10, FLAME[3]);
    im.rect(3, 6, 16, 7, SOOT);
    im.rect(6, 1, 13, 6, SOOT);
    im.rect(6, 5, 13, 5, GOLD[1]);
  }),
];

/** Every working part of the Glass Desert's dungeons. */
export const glassDesertDungeonSprites = (): SpriteDef[] => [
  ...burningGlass(),
  ...houseOfRules(),
  ...hourglass(),
  ...mirrorStair(),
  ...small(),
];
