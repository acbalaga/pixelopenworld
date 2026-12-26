import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * The working parts of the Crown's dungeons (POW-M9-08 part B): floors on chains and the winches that move
 * them, soldiers of stone and their order boards, the house where it is always the same evening, the seals
 * of the eight halls, and what the small ones run on. In the `region-8` atlas, light from the top left.
 */

const GROUP = 'region-8' as const;
const DARK = 0;
const SOOT = 1;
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
const MARBLE: Tones4 = [17, 18, 19, PALE];
const COAL: Tones4 = [DARK, SOOT, 2, 16];
const SAND: Tones4 = [34, 35, 7, 39];
const ICE: Tones4 = [30, 31, 15, PALE];

type Paint = (im: Img) => void;
type Frames = Readonly<Record<string, Paint>>;
const feet = (w: number, h: number): [number, number] => [Math.floor(w / 2), h - 2];
const drawn = (w: number, h: number, paint: Paint): Img => {
  const im = new Img(w, h);
  paint(im);
  return im;
};
/** A thing with as many looks as it has frames. */
const many = (id: string, w: number, h: number, frames: Frames): SpriteDef =>
  toSprite(
    id,
    GROUP,
    feet(w, h),
    Object.fromEntries(Object.entries(frames).map(([k, f]) => [k, outlined(drawn(w, h, f))])),
  );
const one = (id: string, w: number, h: number, paint: Paint): SpriteDef =>
  many(id, w, h, { base: paint });
/** How it looks off, and how it looks on. */
const two = (
  id: string,
  w: number,
  h: number,
  paint: (im: Img, on: boolean) => void,
  names: readonly [string, string] = ['up', 'down'],
): SpriteDef =>
  many(id, w, h, {
    [names[0]]: (im) => paint(im, false),
    [names[1]]: (im) => paint(im, true),
  });
const DOOR = ['closed', 'open'] as const;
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
const ring = (im: Img, cx: number, cy: number, r: number, wide: number, t: Tones4): void => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r && d > r - wide) im.set(x, y, x + y < cx + cy ? t[3] : t[1]);
    }
};
/** A post with a foot, for what stands on a floor. */
const post = (im: Img, cx: number, y0: number, y1: number, t: Tones4): void => {
  im.rect(cx - 1, y0, cx, y1, t[1]);
  im.rect(cx - 1, y0, cx - 1, y1, t[2]);
  im.rect(cx - 4, y1 - 1, cx + 3, y1 + 1, t[1]);
  im.rect(cx - 4, y1 - 1, cx + 3, y1 - 1, t[3]);
};

// ---- The Keep in Pieces

/** Chain links down a line, light on the left. */
const chain = (im: Img, x: number, y0: number, y1: number): void => {
  for (let y = y0; y <= y1; y++) {
    const link = (y - y0) % 4;
    if (link === 0 || link === 3) im.rect(x, y, x + 1, y, METAL[1]);
    else {
      im.set(x, y, METAL[3]);
      im.set(x + 1, y, METAL[0]);
    }
  }
};

/** A piece of castle floor in the air: flags, a broken edge below, and a ring for a chain at each corner. */
const floor = (w: number, h: number): SpriteDef => {
  const under = 9;
  const r = rng(w * 31 + h * 7);
  const im = drawn(w * 16, h * 16 + under, (g) => {
    const W = w * 16;
    const H = h * 16;
    for (let x = 0; x < W; x++) {
      const deep = 3 + Math.floor(r() * 3) + (x > 3 && x < W - 4 ? 2 : 0);
      g.rect(x, H, x, H + Math.min(under - 1, deep), x % 7 === 0 ? STONE[0] : STONE[1]);
      g.set(x, H + Math.min(under - 1, deep), DARK);
    }
    for (let ty = 0; ty < h * 2; ty++)
      for (let tx = 0; tx < w; tx++) {
        const off = ty % 2 ? 8 : 0;
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 16; x++) {
            const at = (tx * 16 + x + off) % W;
            const edge = x === 15 || y === 7;
            g.set(at, ty * 8 + y, edge ? STONE[1] : y === 0 || x === 0 ? PALE : MARBLE[2]);
          }
      }
    for (let n = 0; n < w * h; n++) {
      const x = 2 + Math.floor(r() * (W - 5));
      const y = 2 + Math.floor(r() * (H - 5));
      seg(g, x, y, x + 2, y + Math.floor(r() * 2), STONE[2]);
    }
    g.rect(0, 0, W - 1, 0, PALE);
    g.rect(0, 0, 0, H - 1, PALE);
    g.rect(W - 1, 0, W - 1, H - 1, STONE[0]);
    g.rect(0, H - 1, W - 1, H - 1, STONE[0]);
    for (const x of [3, W - 6])
      for (const y of [3, H - 7]) {
        disc(g, x + 1, y + 1, 2.2, METAL[1]);
        g.rect(x, y, x + 1, y, METAL[3]);
        g.set(x + 1, y + 1, DARK);
      }
  });
  return toSprite(`prop.kp_floor_${w}x${h}`, GROUP, [8, 16], { base: im });
};

/** A wheel with a handle on a stand: turned one way, and a quarter on. */
const wheel =
  (rim: Tones4, stand: Tones4) =>
  (im: Img, on: boolean): void => {
    post(im, 9, 12, 21, stand);
    ring(im, 8.5, 8.5, 7, 2, rim);
    const spokes = on
      ? [
          [3, 3, 14, 14],
          [14, 3, 3, 14],
        ]
      : [
          [8, 2, 8, 15],
          [2, 8, 15, 8],
        ];
    for (const [a, b, c, d] of spokes) seg(im, a!, b!, c!, d!, rim[2]);
    disc(im, 8.5, 8.5, 1.8, rim[0]);
    const [hx, hy] = on ? [13, 2] : [14, 7];
    im.rect(hx, hy, hx + 2, hy + 1, GOLD[2]);
  };

const keep = (): SpriteDef[] => [
  floor(3, 3),
  floor(2, 2),
  floor(3, 4),
  two('prop.kp_winch', 18, 24, wheel(METAL, WOOD)),
  // Four chains down a wall, told apart by the plate each hangs from.
  ...[1, 2, 3, 4].map((n) =>
    two(`prop.kp_chain_${n}`, 16, 28, (im, on) => {
      box(im, 2, 1, 12, 7, 2, GOLD);
      for (let i = 0; i < n; i++) im.rect(8 - n + i * 2, 4, 8 - n + i * 2, 6, DARK);
      const y = on ? 24 : 17;
      chain(im, 7, 8, y - 3);
      ring(im, 7.5, y, 3, 1.4, METAL);
    }),
  ),
  // A piece of the court's floor that lifts out: a seam with a ring in it.
  toSprite('prop.kp_slab', GROUP, [24, 32], {
    base: drawn(48, 48, (im) => {
      for (let i = 0; i < 48; i++) {
        for (const e of [0, 47]) {
          im.set(i, e, e ? STONE[0] : STONE[1]);
          im.set(e, i, e ? STONE[0] : STONE[1]);
        }
        if (i > 1 && i < 46) {
          im.set(i, 1, PALE);
          im.set(1, i, PALE);
        }
      }
      for (const x of [6, 38])
        for (const y of [6, 38]) {
          ring(im, x + 1.5, y + 1.5, 3, 1.4, METAL);
          im.rect(x + 1, y + 1, x + 2, y + 2, DARK);
        }
    }),
  }),
  // The top of the arch: a gap the shape of a wedge, and what belongs in it.
  two('prop.kp_keystone', 30, 34, (im, on) => {
    for (let y = 0; y < 32; y++)
      for (let x = 1; x < 29; x++) {
        const d = Math.hypot(x - 14.5, (y - 30) * 0.92);
        if (y < 30 && d < 27 && d > 17)
          im.set(x, y, d > 25 ? MARBLE[3] : x > 20 ? MARBLE[1] : MARBLE[2]);
        if ((x < 6 || x > 23) && y >= 14) im.set(x, y, x === 1 || x === 24 ? MARBLE[3] : MARBLE[1]);
      }
    for (const [a, b, c, d] of [
      [2, 20, 5, 20],
      [24, 20, 27, 20],
    ] as const)
      seg(im, a, b, c, d, STONE[0]);
    for (let y = 2; y < 14; y++) {
      const w = 5 - Math.floor(y / 5);
      im.rect(15 - w, y, 14 + w, y, on ? GOLD[2] : DARK);
      if (on) {
        im.set(15 - w, y, GOLD[3]);
        im.set(14 + w, y, GOLD[0]);
      }
    }
  }),
];

// ---- The Empty Garrison

/** What each of the three wears, on their back and on their board. */
const COLORS = { first: ROSE, second: WATER, third: GOLD } as const;
const NUMBER = { first: 1, second: 2, third: 3 } as const;

/** The mark of an order: at ease, forward, hold; and the Drillmaster's own. */
const orderMark = (im: Img, x: number, y: number, n: number, c: number): void => {
  if (n === 0) im.rect(x + 1, y + 3, x + 7, y + 4, c);
  else if (n === 1)
    for (let i = 0; i < 4; i++) {
      im.rect(x + 4 - i, y + i, x + 4 - i, y + i + 1, c);
      im.rect(x + 4 + i, y + i, x + 4 + i, y + i + 1, c);
      im.rect(x + 4 - i, y + i + 3, x + 4 - i, y + i + 4, c);
      im.rect(x + 4 + i, y + i + 3, x + 4 + i, y + i + 4, c);
    }
  else if (n === 2) {
    im.rect(x + 1, y, x + 2, y + 7, c);
    im.rect(x + 6, y, x + 7, y + 7, c);
  } else {
    seg(im, x, y, x + 8, y + 7, c);
    seg(im, x, y + 1, x + 7, y + 7, c);
    seg(im, x + 8, y, x, y + 7, c);
    seg(im, x + 8, y + 1, x + 1, y + 7, c);
  }
};

const board =
  (t: Tones4, n: number, taken = false) =>
  (im: Img): void => {
    post(im, 10, 14, 22, WOOD);
    im.rect(2, 1, 17, 15, WOOD[1]);
    im.rect(2, 1, 17, 1, WOOD[3]);
    im.rect(3, 2, 16, 14, taken ? COAL[1] : COAL[3]);
    im.rect(3, 2, 16, 3, t[2]);
    im.rect(3, 2, 16, 2, t[3]);
    orderMark(im, 6, 6, n, taken ? FLAME[2] : PALE);
  };

const garrison = (): SpriteDef[] => [
  ...(['first', 'second', 'third'] as const).flatMap((who) => {
    const t = COLORS[who];
    return [
      many(`prop.eg_board_${who}`, 20, 26, {
        up: board(t, 0),
        down: board(t, 1),
        at_2: board(t, 2),
        theirs: board(t, 3, true),
      }),
      // A soldier of stone with a halberd, a cloak in its color, and its number on the shield.
      one(`prop.eg_soldier_${who}`, 24, 36, (im) => {
        im.rect(5, 31, 17, 34, STONE[1]);
        im.rect(5, 31, 17, 31, STONE[3]);
        im.rect(8, 24, 10, 31, MARBLE[1]);
        im.rect(12, 24, 14, 31, MARBLE[0]);
        shadedEllipse(im, 11, 19, 5.5, 7, MARBLE);
        for (const x of [5, 6]) im.rect(x, 15, x, 28, t[x - 4]!);
        for (const x of [15, 16]) im.rect(x, 15, x, 28, t[17 - x]!);
        shadedEllipse(im, 11, 9, 4, 4.4, MARBLE);
        im.rect(8, 9, 14, 9, DARK);
        im.rect(10, 1, 12, 5, t[2]);
        im.rect(10, 1, 10, 4, t[3]);
        im.rect(19, 3, 19, 32, WOOD[2]);
        im.rect(17, 5, 21, 9, METAL[2]);
        im.rect(17, 5, 17, 8, METAL[3]);
        im.rect(19, 1, 19, 5, METAL[3]);
        shadedEllipse(im, 6, 20, 4, 5, [t[0], t[1], t[2], t[3]]);
        for (let i = 0; i < NUMBER[who]; i++)
          im.rect(7 - NUMBER[who] + i * 2, 18, 7 - NUMBER[who] + i * 2, 21, PALE);
      }),
    ];
  }),
  // The company's roll on a stand: shut, and open at the names.
  two('prop.eg_roll', 24, 26, (im, on) => {
    post(im, 12, 13, 22, WOOD);
    if (on) {
      im.rect(2, 4, 21, 13, SAND[3]);
      im.rect(2, 4, 21, 4, PALE);
      im.rect(1, 3, 3, 14, WOOD[2]);
      im.rect(20, 3, 22, 14, WOOD[1]);
      for (const y of [6, 8, 10, 12]) im.rect(6, y, 17 - ((y * 3) % 5), y, SOOT);
    } else {
      box(im, 4, 6, 16, 7, 2, SAND);
      im.rect(11, 6, 12, 12, ROSE[2]);
      disc(im, 11.5, 9.5, 2, ROSE[1]);
    }
  }),
  // The four calls: a bugle for each, with its notes on the banner under it.
  ...[1, 2, 3, 4].map((n) =>
    two(`prop.eg_call_${n}`, 20, 28, (im, on) => {
      const t = [ROSE, WATER, GOLD, LEAF][n - 1]!;
      im.rect(3, 9, 16, 24, t[1]);
      im.rect(3, 9, 16, 10, t[2]);
      im.rect(3, 9, 3, 24, t[2]);
      for (let x = 3; x < 17; x++) im.rect(x, 25, x, 25 + (x % 4 < 2 ? 1 : 0), t[0]);
      const notes = [[15], [19, 13], [13, 16, 19], [19, 13, 16, 19]][n - 1]!;
      for (const [i, y] of notes.entries()) {
        const x = 10 - notes.length * 2 + i * 4;
        im.rect(x, y, x + 1, y + 1, on ? PALE : DARK);
        im.rect(x + 1, y - 3, x + 1, y, on ? PALE : DARK);
      }
      const g = on ? GOLD : ([GOLD[0], GOLD[0], GOLD[1], GOLD[2]] as const);
      im.rect(3, 4, 12, 5, g[2]);
      im.rect(3, 4, 12, 4, g[3]);
      for (let k = 0; k < 4; k++) im.rect(13 + k, 4 - k, 13 + k, 5 + k, k === 3 ? g[0] : g[2]);
      im.rect(1, 3, 2, 6, g[1]);
    }),
  ),
];

// ---- The Long Evening

/** Somebody at the party, seen from the front: a coat or a gown, a mask, and nobody in it. */
const guest =
  (t: Tones4, look: 'coat' | 'gown', tray = false) =>
  (im: Img): void => {
    if (look === 'gown')
      for (let y = 14; y < 31; y++) {
        const w = 3 + Math.floor((y - 14) / 2.6);
        im.rect(10 - w, y, 9 + w, y, t[2]);
        im.rect(10 - w, y, 11 - w, y, t[3]);
        im.rect(8 + w, y, 9 + w, y, t[1]);
        if (y > 20 && y % 4 === 0) im.rect(12 - w, y, 7 + w, y, t[1]);
      }
    else {
      im.rect(7, 24, 8, 30, COAL[2]);
      im.rect(11, 24, 12, 30, COAL[1]);
      for (let y = 13; y < 26; y++) {
        const w = y < 18 ? 4 : 5;
        im.rect(10 - w, y, 9 + w, y, t[2]);
        im.rect(10 - w, y, 10 - w, y, t[3]);
        im.rect(8 + w, y, 9 + w, y, t[1]);
      }
      im.rect(9, 13, 10, 22, PALE);
      for (const y of [16, 19]) im.set(8, y, GOLD[3]);
    }
    im.rect(7, 13, 12, 14, PALE);
    shadedEllipse(im, 9.5, 8, 4, 4.6, MARBLE);
    im.rect(6, 7, 13, 8, GOLD[2]);
    im.set(8, 8, DARK);
    im.set(11, 8, DARK);
    im.rect(6, 2, 13, 4, look === 'gown' ? t[1] : WOOD[1]);
    im.rect(6, 2, 11, 2, look === 'gown' ? t[3] : WOOD[2]);
    if (tray) {
      im.rect(12, 15, 18, 16, METAL[2]);
      im.rect(12, 15, 18, 15, METAL[3]);
      for (const x of [13, 16]) im.rect(x, 11, x + 1, 14, WATER[3]);
    }
  };

const HAND: readonly (readonly [number, number])[] = [
  [0, -6],
  [6, 0],
  [0, 6],
  [-6, 0],
];

const evening = (): SpriteDef[] => [
  // A tall pair of house doors, white and gilt.
  two(
    'prop.le_door',
    16,
    32,
    (im, on) => {
      if (on) {
        for (const x of [0, 13]) {
          im.rect(x, 0, x + 2, 30, MARBLE[1]);
          im.rect(x, 0, x, 30, MARBLE[3]);
          im.rect(x + 1, 6, x + 1, 24, GOLD[2]);
        }
        im.rect(0, 0, 15, 2, GOLD[2]);
        im.rect(0, 0, 15, 0, GOLD[3]);
        return;
      }
      im.rect(0, 0, 15, 30, MARBLE[2]);
      im.rect(0, 0, 15, 2, GOLD[2]);
      im.rect(0, 0, 15, 0, GOLD[3]);
      im.rect(7, 3, 8, 30, STONE[0]);
      for (const x of [2, 10])
        for (const y of [5, 18]) {
          im.rect(x, y, x + 3, y + 9, MARBLE[1]);
          im.rect(x, y, x + 3, y, GOLD[1]);
          im.rect(x, y, x, y + 9, GOLD[1]);
        }
      im.rect(6, 16, 6, 17, GOLD[3]);
      im.rect(9, 16, 9, 17, GOLD[3]);
    },
    DOOR,
  ),
  // The clock that says which part of the evening it is.
  many(
    'prop.le_clock',
    24,
    40,
    Object.fromEntries(
      ['base', 'part_1', 'part_2', 'part_3'].map((name, part) => [
        name,
        (im: Img): void => {
          box(im, 4, 20, 16, 18, 2, WOOD);
          im.rect(8, 24, 15, 34, DARK);
          im.rect(11, 24, 12, 29, GOLD[1]);
          disc(im, 11.5, 31, 2, GOLD[2]);
          disc(im, 11.5, 11, 10, WOOD[1]);
          disc(im, 11.5, 11, 8.5, PALE);
          // Four quarters, and the one it is, filled in.
          const cs = [FLAME[2], ROSE[2], GOLD[2], VIOLET[1]];
          for (let y = 3; y < 20; y++)
            for (let x = 3; x < 21; x++) {
              const [dx, dy] = [x - 11.5, y - 11];
              const d = Math.hypot(dx, dy);
              if (d > 8 || d < 5.5) continue;
              const q = Math.floor(((Math.atan2(dx, -dy) + Math.PI * 2.25) / (Math.PI / 2)) % 4);
              im.set(x, y, q === part ? cs[q]! : STONE[3]);
            }
          const [hx, hy] = HAND[part]!;
          seg(im, 11, 11, 11 + hx, 11 + hy, DARK);
          seg(im, 12, 11, 12 + hx, 11 + hy, DARK);
          disc(im, 11.5, 11, 1.4, GOLD[1]);
        },
      ]),
    ),
  ),
  one('prop.le_guest_footman', 20, 34, guest(WATER, 'coat', true)),
  one('prop.le_guest_red', 20, 34, guest(ROSE, 'gown')),
  one('prop.le_guest_blue', 20, 34, guest(VIOLET, 'coat')),
  one('prop.le_guest_gold', 20, 34, guest(GOLD, 'gown')),
  // A bell on a rope by the door.
  two('prop.le_bell', 16, 28, (im, on) => {
    im.rect(3, 1, 12, 3, WOOD[1]);
    im.rect(3, 1, 12, 1, WOOD[3]);
    const s = on ? 2 : 0;
    im.rect(7, 4, 8, 5, METAL[1]);
    for (let k = 0; k < 8; k++) {
      const w = 1 + Math.floor(k / 2);
      const x = 8 + Math.round((s * k) / 6);
      im.rect(x - w, 6 + k, x + w - 1, 6 + k, GOLD[2]);
      im.set(x - w, 6 + k, GOLD[3]);
      im.set(x + w - 1, 6 + k, GOLD[0]);
    }
    im.rect(7 + s, 14, 8 + s, 15, SOOT);
    seg(im, 8 + s, 16, 8, 25, ROSE[2]);
    im.rect(7, 24, 9, 26, ROSE[1]);
  }),
  // A small clock on a stand: right, and stopped with its hands off the hour.
  two('prop.le_late', 18, 32, (im, on) => {
    post(im, 9, 16, 28, GOLD);
    disc(im, 8.5, 9, 8, GOLD[1]);
    disc(im, 8.5, 9, 6.5, on ? STONE[2] : PALE);
    im.rect(4, 3, 6, 4, GOLD[3]);
    for (const [x, y] of [
      [8, 3],
      [14, 9],
      [8, 14],
      [3, 9],
    ] as const)
      im.set(x, y, DARK);
    if (on) {
      seg(im, 8, 9, 5, 13, DARK);
      seg(im, 8, 9, 12, 12, FLAME[1]);
    } else {
      seg(im, 8, 9, 8, 4, DARK);
      seg(im, 8, 9, 12, 9, FLAME[1]);
    }
  }),
  // The range: cold with an empty pan, and lit with the last course on it.
  two('prop.le_range', 28, 30, (im, on) => {
    box(im, 2, 12, 24, 16, 4, METAL);
    im.rect(6, 19, 21, 25, DARK);
    for (const x of [9, 13, 17]) im.rect(x, 19, x, 25, METAL[1]);
    if (on) {
      for (const [x, c] of [
        [7, FLAME[1]],
        [10, FLAME[2]],
        [12, FLAME[1]],
        [15, FLAME[3]],
        [19, FLAME[1]],
      ] as const)
        im.rect(x, 22 - (x % 3), x + 1, 25, c);
    }
    im.rect(8, 9, 19, 13, METAL[0]);
    im.rect(8, 9, 19, 9, METAL[2]);
    im.rect(20, 10, 24, 11, WOOD[2]);
    if (on) {
      im.rect(10, 7, 17, 9, FLAME[2]);
      im.rect(11, 6, 16, 6, GOLD[3]);
      for (const x of [10, 14, 18]) im.rect(x, 1 + (x % 3), x, 4, PALE);
    }
  }),
  // A place laid at the table: bare, and served.
  two('prop.le_serve', 24, 26, (im, on) => {
    box(im, 1, 9, 22, 15, 7, WOOD);
    im.rect(1, 9, 22, 13, PALE);
    im.rect(1, 14, 22, 17, MARBLE[2]);
    for (let x = 1; x < 23; x += 3) im.set(x, 18, MARBLE[2]);
    shadedEllipse(im, 11.5, 11, 6, 2.6, [METAL[1], METAL[2], METAL[3], PALE]);
    im.rect(3, 10, 3, 13, METAL[1]);
    im.rect(20, 10, 20, 13, METAL[1]);
    if (on) {
      shadedEllipse(im, 11.5, 8.5, 4, 3, [FLAME[1], FLAME[2], GOLD[2], GOLD[3]]);
      for (const x of [9, 13]) im.rect(x, 1, x, 4, PALE);
    } else {
      shadedEllipse(im, 11.5, 7.5, 5, 4, METAL);
      im.rect(11, 2, 12, 3, GOLD[2]);
    }
  }),
];

// ---- The High Seat

/** What stands for each of the eight lands on its seal. */
const LAND_MARK: Readonly<Record<string, { t: Tones4; mark: Paint }>> = {
  dawn: {
    t: LEAF,
    mark: (im) => {
      seg(im, 10, 6, 10, 15, GOLD[2]);
      for (const y of [6, 8, 10]) {
        im.rect(8, y, 9, y + 1, GOLD[3]);
        im.rect(11, y, 12, y + 1, GOLD[1]);
      }
    },
  },
  wood: {
    t: [8, 9, 10, 10],
    mark: (im) => {
      disc(im, 10, 8.5, 3.6, LEAF[3]);
      im.rect(9, 12, 10, 15, WOOD[2]);
    },
  },
  tide: {
    t: WATER,
    mark: (im) => {
      for (const y of [7, 10, 13]) {
        seg(im, 6, y + 1, 8, y - 1, PALE);
        seg(im, 8, y - 1, 11, y + 1, PALE);
        seg(im, 11, y + 1, 13, y - 1, PALE);
      }
    },
  },
  iron: {
    t: METAL,
    mark: (im) => {
      seg(im, 6, 14, 13, 7, WOOD[1]);
      im.rect(9, 5, 14, 8, COAL[1]);
      im.rect(9, 5, 14, 5, METAL[3]);
    },
  },
  mire: {
    t: [4, 9, 45, 46],
    mark: (im) => {
      disc(im, 10, 8, 2, VIOLET[2]);
      for (const [x, y] of [
        [7, 8],
        [13, 8],
        [10, 5],
      ] as const)
        disc(im, x, y, 1.5, ROSE[2]);
      seg(im, 10, 11, 10, 15, LEAF[1]);
    },
  },
  frost: {
    t: ICE,
    mark: (im) => {
      seg(im, 10, 5, 10, 15, WATER[1]);
      seg(im, 6, 7, 14, 13, WATER[1]);
      seg(im, 14, 7, 6, 13, WATER[1]);
    },
  },
  glass: {
    t: SAND,
    mark: (im) => {
      disc(im, 10, 10, 3, FLAME[2]);
      for (const [x, y] of [
        [10, 5],
        [10, 15],
        [5, 10],
        [15, 10],
      ] as const)
        im.rect(x - 1, y, x, y, FLAME[1]);
    },
  },
  crown: {
    t: ROSE,
    mark: (im) => {
      im.rect(6, 11, 14, 14, GOLD[2]);
      for (const x of [6, 10, 14]) im.rect(x, 7, x, 11, GOLD[3]);
      im.rect(6, 14, 14, 14, GOLD[0]);
    },
  },
};

const seat = (): SpriteDef[] => [
  ...Object.entries(LAND_MARK).map(([land, { t, mark }]) =>
    two(`prop.hs_seal_${land}`, 20, 28, (im, on) => {
      box(im, 2, 18, 16, 8, 2, MARBLE);
      disc(im, 9.5, 10, 9, on ? GOLD[2] : STONE[1]);
      disc(im, 9, 9.5, 8, on ? GOLD[3] : STONE[2]);
      disc(im, 9.5, 10, 7.2, on ? t[2] : t[0]);
      mark(im);
      if (!on)
        for (let y = 3; y < 17; y += 2)
          for (let x = 3 + (y % 4); x < 17; x += 4) im.set(x, y, t[0]);
    }),
  ),
  // The doors of the throne room: eight studs, and a bar of light once they stand open.
  two(
    'prop.hs_door',
    16,
    34,
    (im, on) => {
      im.rect(0, 0, 15, 32, on ? DARK : GOLD[1]);
      im.rect(0, 0, 15, 1, GOLD[3]);
      if (on) {
        for (const x of [0, 13]) {
          im.rect(x, 0, x + 2, 32, GOLD[1]);
          im.rect(x, 0, x, 32, GOLD[3]);
        }
        im.rect(3, 4, 12, 32, ROSE[1]);
        im.rect(5, 6, 10, 32, ROSE[2]);
        return;
      }
      im.rect(7, 2, 8, 32, GOLD[0]);
      im.rect(0, 2, 0, 32, GOLD[3]);
      im.rect(15, 2, 15, 32, GOLD[0]);
      for (const y of [5, 12, 19, 26])
        for (const x of [3, 11]) {
          im.rect(x, y, x + 1, y + 1, PALE);
          im.set(x + 2, y + 2, GOLD[0]);
        }
    },
    DOOR,
  ),
  two('prop.hs_wheel', 18, 24, wheel(WATER, METAL)),
  two('prop.hs_damper', 18, 26, (im, on) => {
    box(im, 1, 12, 16, 12, 2, METAL);
    for (const x of [4, 7, 10, 13]) im.rect(x, 16, x, 21, on ? METAL[2] : DARK);
    seg(im, 8, 12, on ? 14 : 3, 3, WOOD[2]);
    disc(im, on ? 14 : 3, 3, 2, on ? LEAF[2] : FLAME[2]);
  }),
  // The seat itself, too big for anybody.
  one('prop.hs_seat', 40, 52, (im) => {
    box(im, 3, 38, 34, 12, 4, MARBLE);
    im.rect(8, 8, 31, 40, GOLD[1]);
    im.rect(8, 8, 9, 40, GOLD[3]);
    im.rect(30, 8, 31, 40, GOLD[0]);
    im.rect(11, 12, 28, 34, ROSE[1]);
    im.rect(11, 12, 28, 13, ROSE[0]);
    for (const [x, y] of [
      [15, 18],
      [24, 18],
      [15, 27],
      [24, 27],
    ] as const)
      im.rect(x, y, x + 1, y + 1, GOLD[3]);
    im.rect(10, 33, 29, 38, ROSE[2]);
    im.rect(10, 33, 29, 33, ROSE[3]);
    for (const x of [5, 30]) box(im, x, 28, 5, 14, 2, GOLD);
    // Eight points along the top, one for each land.
    for (let i = 0; i < 8; i++) {
      const h = [2, 4, 5, 6, 6, 5, 4, 2][i]!;
      im.rect(8 + i * 3, 8 - h, 9 + i * 3, 8, GOLD[2]);
      im.set(8 + i * 3, 8 - h, PALE);
    }
  }),
  // A shutter as tall as the light is high: edge on, and turned to throw it back.
  two('prop.hs_shutter', 22, 34, (im, on) => {
    im.rect(4, 29, 17, 32, METAL[1]);
    im.rect(4, 29, 17, 29, METAL[3]);
    if (on) {
      im.rect(2, 2, 19, 28, GOLD[1]);
      im.rect(2, 2, 19, 2, GOLD[3]);
      for (let y = 4; y < 27; y++) im.rect(4, y, 17, y, y % 4 === 3 ? METAL[1] : METAL[3]);
      seg(im, 5, 14, 13, 5, PALE);
      seg(im, 6, 15, 14, 6, PALE);
    } else {
      im.rect(9, 2, 12, 28, GOLD[1]);
      im.rect(9, 2, 9, 28, GOLD[3]);
      for (let y = 5; y < 27; y += 4) im.rect(10, y, 14, y + 1, METAL[2]);
    }
  }),
  // The words of the watch, on a tall stone: worn, and picked out once they are read.
  two('prop.hs_words', 22, 34, (im, on) => {
    im.rect(3, 3, 18, 32, MARBLE[1]);
    im.rect(4, 1, 17, 3, MARBLE[2]);
    im.rect(3, 3, 4, 32, MARBLE[3]);
    im.rect(18, 4, 18, 32, STONE[0]);
    const c = on ? GOLD[2] : STONE[0];
    for (const [i, y] of [6, 10, 14, 18, 22, 26].entries()) {
      im.rect(6, y, 9 + ((i * 5) % 3), y, c);
      im.rect(12 + (i % 2), y, 15, y, c);
      im.rect(6 + ((i * 3) % 7), y + 1, 7 + ((i * 3) % 7), y + 2, c);
    }
  }),
  // The post: a mark on the floor, a lamp and a halberd nobody has picked up.
  two('prop.hs_post', 24, 34, (im, on) => {
    im.rect(3, 29, 20, 32, MARBLE[1]);
    im.rect(3, 29, 20, 29, GOLD[2]);
    im.rect(5, 4, 5, 29, WOOD[2]);
    im.rect(3, 6, 7, 10, METAL[2]);
    im.rect(3, 6, 3, 10, METAL[3]);
    im.rect(5, 1, 5, 5, METAL[3]);
    im.rect(16, 10, 17, 29, METAL[1]);
    im.rect(13, 3, 20, 5, METAL[1]);
    im.rect(13, 5, 20, 13, on ? FLAME[3] : COAL[2]);
    im.rect(15, 7, 18, 12, on ? PALE : COAL[1]);
    im.rect(13, 13, 20, 14, METAL[1]);
    for (const x of [13, 20]) im.rect(x, 5, x, 13, METAL[0]);
  }),
];

// ---- The small ones

/** A round place on the clock's face for a hand, with or without it. */
const socket =
  (long: boolean) =>
  (im: Img, on: boolean): void => {
    disc(im, 11.5, 13, 11, WOOD[1]);
    disc(im, 11, 12.5, 10, MARBLE[3]);
    disc(im, 11.5, 13, 9, PALE);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      im.set(Math.round(11.5 + Math.sin(a) * 8), Math.round(13 - Math.cos(a) * 8), SOOT);
    }
    disc(im, 11.5, 13, 2, on ? GOLD[2] : DARK);
    if (!on) return;
    const [x, y] = long ? [15, 5] : [7, 10];
    seg(im, 11, 13, x, y, DARK);
    seg(im, 12, 13, x + 1, y, DARK);
  };

const plant =
  (s: 'root' | 'vine' | 'bloom') =>
  (im: Img, on: boolean): void => {
    if (s === 'root')
      for (const [i, x] of [1, 5, 9, 13].entries()) {
        const h = on ? 25 - (i % 2) * 2 : 4;
        im.rect(x, h, x + 1, 29, WOOD[2]);
        im.rect(x, h, x, 29, WOOD[3]);
        if (!on) seg(im, x, 10 + i * 3, Math.min(15, x + 5), 14 + i * 3, WOOD[1]);
      }
    if (s === 'vine')
      for (let y = on ? 24 : 1; y < 30; y++)
        for (let x = 0; x < 16; x++) {
          const v = Math.sin((x + y * 0.6) * 1.1) + Math.sin((x - y * 0.8) * 0.9);
          if (v > 0.4) im.set(x, y, v > 1.3 ? LEAF[3] : LEAF[2]);
          else if (v > -0.2) im.set(x, y, LEAF[0]);
        }
    if (s === 'bloom') {
      for (const [x, y, t] of [
        [4, 6, ROSE],
        [11, 10, VIOLET],
        [5, 17, GOLD],
        [11, 23, ROSE],
      ] as const) {
        if (on && y < 20) continue;
        disc(im, x, y, 4, t[1]);
        disc(im, x - 0.5, y - 0.5, 3, t[2]);
        disc(im, x, y, 1.2, GOLD[3]);
      }
      if (!on) im.rect(7, 2, 8, 29, LEAF[1]);
    }
  };

const small = (): SpriteDef[] => [
  two('prop.cm_socket_long', 24, 28, socket(true), DOOR),
  two('prop.cm_socket_short', 24, 28, socket(false), DOOR),
  // Where a hand fell: the dent it made, and the hand.
  two(
    'prop.cm_fallen',
    20,
    14,
    (im, on) => {
      shadedEllipse(im, 9.5, 9, 8, 3, [STONE[0], STONE[0], STONE[1], STONE[2]]);
      if (!on) return;
      seg(im, 2, 9, 17, 4, GOLD[1]);
      seg(im, 2, 8, 17, 3, GOLD[3]);
      disc(im, 4, 8, 2, GOLD[2]);
    },
    DOOR,
  ),
  // The weight's mark on the floor, and the weight down on it.
  two('prop.cm_weight', 32, 34, (im, on) => {
    shadedEllipse(im, 15.5, 27, 13, 5, [STONE[0], STONE[1], STONE[1], STONE[2]]);
    if (!on) {
      ring(im, 15.5, 27, 4, 1.2, GOLD);
      return;
    }
    chain(im, 15, 0, 8);
    box(im, 6, 8, 20, 20, 4, METAL);
    im.rect(9, 15, 22, 16, GOLD[2]);
    im.rect(9, 22, 22, 23, GOLD[1]);
  }),
  two('prop.cm_dish', 18, 14, (im, on) => {
    shadedEllipse(im, 8.5, 8, 7.5, 4, METAL);
    shadedEllipse(im, 8.5, 7, 5.5, 2.4, on ? [WOOD[0], WOOD[1], ROSE[1], ROSE[2]] : COAL);
    if (on) im.rect(6, 5, 7, 5, ROSE[3]);
  }),
  // The last hound, waiting for somebody to say so.
  one('prop.cm_hound', 28, 26, (im) => {
    for (const x of [8, 11, 18, 21]) {
      im.rect(x, 17, x + 1, 23, MARBLE[1]);
      im.set(x, 23, MARBLE[2]);
    }
    shadedEllipse(im, 14, 14, 9, 4.6, MARBLE);
    shadedEllipse(im, 21, 9, 4, 4, MARBLE);
    im.rect(23, 10, 26, 12, MARBLE[2]);
    im.set(26, 10, DARK);
    im.rect(21, 8, 22, 8, DARK);
    im.rect(18, 7, 19, 12, MARBLE[0]);
    seg(im, 5, 13, 1, 7, MARBLE[2]);
    seg(im, 5, 12, 1, 6, MARBLE[3]);
    im.rect(18, 13, 23, 13, GOLD[2]);
  }),
  // A block of clipped hedge, and the stubs of one.
  two(
    'prop.cm_hedge',
    16,
    26,
    (im, on) => {
      if (on) {
        for (const x of [2, 6, 10, 13]) {
          im.rect(x, 20 - (x % 3), x + 1, 24, WOOD[1]);
          im.set(x, 20 - (x % 3), LEAF[3]);
        }
        im.rect(1, 23, 14, 24, LEAF[1]);
        return;
      }
      const r = rng(77);
      for (let y = 1; y < 25; y++)
        for (let x = 0; x < 16; x++) {
          const v = r();
          const lit = y < 8;
          im.set(x, y, v > 0.86 ? LEAF[3] : v < 0.2 ? LEAF[0] : lit ? LEAF[2] : LEAF[1]);
        }
      im.rect(0, 1, 15, 1, LEAF[3]);
      im.rect(0, 8, 15, 8, LEAF[0]);
    },
    DOOR,
  ),
  two(
    'prop.cm_tray',
    18,
    16,
    (im, on) => {
      box(im, 1, 5, 16, 9, 5, WOOD);
      im.rect(3, 6, 14, 9, WOOD[0]);
      if (on) {
        shadedEllipse(im, 8.5, 6.5, 4, 3, SAND);
        im.rect(8, 2, 9, 4, LEAF[2]);
      }
    },
    DOOR,
  ),
  ...(['root', 'vine', 'bloom'] as const).map((s) =>
    two(`prop.cm_plant_${s}`, 16, 32, plant(s), DOOR),
  ),
  two(
    'prop.cm_pot',
    26,
    28,
    (im, on) => {
      for (let y = 12; y < 27; y++) {
        const w = 11 - Math.floor((y - 12) / 3);
        im.rect(13 - w, y, 12 + w, y, SAND[1]);
        im.rect(13 - w, y, 14 - w, y, SAND[3]);
        im.rect(11 + w, y, 12 + w, y, SAND[0]);
      }
      im.rect(1, 10, 24, 13, SAND[2]);
      im.rect(1, 10, 24, 10, SAND[3]);
      im.rect(3, 11, 22, 12, WOOD[0]);
      if (!on) return;
      im.rect(12, 3, 13, 11, LEAF[1]);
      for (const [x, y] of [
        [8, 5],
        [15, 3],
        [16, 8],
        [7, 9],
      ] as const)
        shadedEllipse(im, x + 1, y, 3, 1.8, LEAF);
    },
    DOOR,
  ),
  // A heap of turf with a slow fire in it.
  two('prop.cm_heap', 28, 24, (im, on) => {
    shadedEllipse(im, 13.5, 15, 12, 8, [COAL[1], WOOD[0], WOOD[1], LEAF[1]]);
    im.rect(11, 6, 16, 8, DARK);
    if (on) {
      im.rect(12, 6, 15, 8, FLAME[2]);
      im.rect(13, 5, 14, 6, FLAME[3]);
      for (const [x, y] of [
        [6, 14],
        [19, 13],
        [12, 18],
        [21, 17],
      ] as const)
        im.rect(x, y, x + 1, y, FLAME[1]);
      seg(im, 13, 3, 15, 0, STONE[3]);
    }
  }),
  // The kite's reel on a stake, with its line going up out of sight.
  one('prop.cm_kite', 20, 32, (im) => {
    post(im, 10, 18, 28, WOOD);
    box(im, 4, 12, 12, 7, 2, WOOD);
    for (const x of [6, 9, 12]) im.rect(x, 12, x, 18, GOLD[3]);
    seg(im, 9, 12, 12, 1, PALE);
    im.rect(1, 14, 3, 15, METAL[2]);
  }),
  two('prop.cm_rod', 18, 34, (im, on) => {
    im.rect(4, 28, 13, 32, STONE[1]);
    im.rect(4, 28, 13, 28, STONE[3]);
    im.rect(8, 8, 9, 28, METAL[1]);
    im.rect(8, 8, 8, 28, METAL[3]);
    disc(im, 8.5, 6, 3, GOLD[2]);
    im.rect(7, 4, 8, 5, GOLD[3]);
    // The arm that hands it on, one way or the other.
    seg(im, on ? 2 : 15, 14, on ? 15 : 2, 20, GOLD[1]);
    seg(im, on ? 2 : 15, 13, on ? 15 : 2, 19, GOLD[3]);
  }),
  two('prop.cm_jar', 20, 30, (im, on) => {
    im.rect(4, 25, 15, 28, WOOD[1]);
    im.rect(4, 25, 15, 25, WOOD[3]);
    im.rect(4, 10, 15, 25, on ? WATER[3] : METAL[2]);
    im.rect(4, 10, 5, 25, PALE);
    im.rect(15, 10, 15, 25, METAL[0]);
    im.rect(4, 18, 15, 24, on ? GOLD[3] : METAL[1]);
    im.rect(6, 7, 13, 10, WOOD[2]);
    im.rect(9, 1, 10, 7, METAL[2]);
    disc(im, 9.5, 2, 2, GOLD[2]);
    if (on) {
      seg(im, 7, 13, 12, 16, PALE);
      seg(im, 12, 16, 8, 19, PALE);
      seg(im, 8, 19, 12, 23, PALE);
    }
  }),
  // The punt, three tiles by two, from above.
  toSprite('prop.cm_punt', GROUP, [8, 16], {
    base: drawn(48, 32, (im) => {
      im.rect(2, 2, 45, 29, WOOD[1]);
      im.rect(0, 5, 47, 26, WOOD[1]);
      im.rect(3, 4, 44, 27, WOOD[2]);
      for (const y of [9, 15, 21]) im.rect(3, y, 44, y, WOOD[1]);
      im.rect(2, 2, 45, 3, WOOD[3]);
      im.rect(2, 28, 45, 29, WOOD[0]);
      for (const x of [12, 34]) {
        im.rect(x, 4, x + 2, 27, WOOD[3]);
        im.rect(x + 3, 4, x + 3, 27, WOOD[0]);
      }
      im.rect(0, 5, 0, 26, DARK);
      im.rect(47, 5, 47, 26, DARK);
    }),
  }),
  two('prop.cm_pole', 14, 34, (im, on) => {
    seg(im, on ? 10 : 3, 1, on ? 4 : 9, 30, WOOD[2]);
    seg(im, on ? 11 : 4, 1, on ? 5 : 10, 30, WOOD[0]);
    im.rect(3, 28, 10, 31, METAL[1]);
    im.rect(3, 28, 10, 28, METAL[3]);
  }),
  // A hatch in the counter, and a bar on it.
  two(
    'prop.cm_hatch',
    16,
    26,
    (im, on) => {
      im.rect(0, 0, 15, 24, STONE[2]);
      im.rect(0, 0, 15, 1, STONE[3]);
      im.rect(2, 4, 13, 14, DARK);
      for (const x of [4, 7, 10, 13]) im.rect(x, 4, x, 9, METAL[1]);
      box(im, 0, 14, 16, 6, 2, WOOD);
      if (on) box(im, 4, 10, 8, 5, 2, GOLD);
    },
    DOOR,
  ),
  two(
    'prop.cm_press',
    24,
    32,
    (im, on) => {
      for (const x of [2, 19]) {
        im.rect(x, 4, x + 2, 28, METAL[1]);
        im.rect(x, 4, x, 28, METAL[3]);
      }
      box(im, 1, 1, 22, 6, 2, METAL);
      im.rect(10, 7, 13, 13, METAL[2]);
      im.rect(6, 13, 17, 16, METAL[0]);
      box(im, 2, 22, 20, 8, 3, WOOD);
      if (on) box(im, 7, 18, 10, 6, 2, GOLD);
    },
    DOOR,
  ),
  two(
    'prop.cm_scale',
    26,
    30,
    (im, on) => {
      post(im, 13, 5, 26, GOLD);
      const d = on ? 4 : 0;
      seg(im, 3, 6 + d, 22, 6 + (on ? -2 : 4), GOLD[3]);
      const [l, r] = [6 + d, on ? 4 : 10];
      for (const [x, y] of [
        [4, l],
        [21, r],
      ] as const) {
        seg(im, x, y, x - 3, y + 8, METAL[2]);
        seg(im, x, y, x + 3, y + 8, METAL[2]);
        im.rect(x - 4, y + 8, x + 4, y + 9, GOLD[2]);
      }
      if (on) box(im, 1, l + 3, 7, 5, 2, GOLD);
      else box(im, 19, r + 4, 5, 4, 1, METAL);
    },
    DOOR,
  ),
  // The Mint's door: an open hand cut over it.
  two(
    'prop.cm_counting_door',
    16,
    32,
    (im, on) => {
      if (on) {
        im.rect(0, 0, 15, 5, METAL[1]);
        im.rect(0, 0, 15, 0, METAL[3]);
        for (let x = 1; x < 16; x += 4) im.rect(x, 5, x + 1, 8, METAL[2]);
        return;
      }
      im.rect(0, 0, 15, 30, METAL[1]);
      im.rect(0, 0, 15, 1, METAL[3]);
      im.rect(0, 0, 0, 30, METAL[2]);
      im.rect(15, 0, 15, 30, METAL[0]);
      im.rect(5, 11, 10, 16, GOLD[2]);
      for (const x of [5, 7, 9]) im.rect(x, 6, x, 11, GOLD[3]);
      im.rect(11, 11, 12, 12, GOLD[2]);
      for (const y of [3, 21, 27]) for (const x of [2, 13]) im.set(x, y, METAL[3]);
    },
    DOOR,
  ),
];

export const crownDungeonSprites = (): SpriteDef[] => [
  ...keep(),
  ...garrison(),
  ...evening(),
  ...seat(),
  ...small(),
];
