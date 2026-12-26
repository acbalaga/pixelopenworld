import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * The Undercroft's own things (POW-M9-09): lamps, stairs, roots, rope works, the shoal and its jetties, and
 * the last street's stall. In the `region-9` atlas, but for the two that stand in the lands above, which are in
 * `dungeon` with the other mouths. Light from the top left.
 */
const HERE = 'region-9' as const;
const ABOVE = 'dungeon' as const;
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const GOLD: Tones4 = [44, 45, 46, 47];
const ROPE: Tones4 = [34, 35, 7, 39];
const ROOT: Tones4 = [4, 5, 9, 6];

type Paint = (im: Img) => void;
const many = (
  id: string,
  w: number,
  h: number,
  frames: Readonly<Record<string, Paint>>,
  group: typeof HERE | typeof ABOVE = HERE,
  feet: [number, number] = [Math.floor(w / 2), h - 2],
): SpriteDef =>
  toSprite(
    `prop.uc_${id}`,
    group,
    feet,
    Object.fromEntries(
      Object.entries(frames).map(([k, f]) => {
        const im = new Img(w, h);
        f(im);
        return [k, outlined(im)];
      }),
    ),
  );
const one = (id: string, w: number, h: number, paint: Paint): SpriteDef =>
  many(id, w, h, { base: paint });
const two = (
  id: string,
  w: number,
  h: number,
  paint: (im: Img, on: boolean) => void,
  names: readonly [string, string] = ['up', 'down'],
): SpriteDef =>
  many(id, w, h, { [names[0]]: (im) => paint(im, false), [names[1]]: (im) => paint(im, true) });
const DOOR = ['closed', 'open'] as const;

const seg = (im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    im.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
};
const ring = (im: Img, cx: number, cy: number, r: number, wide: number, t: Tones4): void => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r && d > r - wide) im.set(x, y, x + y < cx + cy ? t[3] : t[1]);
    }
};
const post = (im: Img, cx: number, y0: number, y1: number, t: Tones4): void => {
  im.rect(cx - 1, y0, cx, y1, t[1]);
  im.rect(cx - 1, y0, cx - 1, y1, t[2]);
  im.rect(cx - 3, y1 - 1, cx + 2, y1 + 1, t[1]);
  im.rect(cx - 3, y1 - 1, cx + 2, y1 - 1, t[3]);
};
/** A flame `h` tall on (x, y), its foot. */
const fire = (im: Img, x: number, y: number, h: number): void => {
  for (let i = 0; i < h; i++) {
    const w = Math.max(0, Math.round((1 - Math.abs(i - h * 0.3) / (h * 0.75)) * h * 0.32));
    im.rect(x - w, y - i, x + w, y - i, i < h * 0.3 ? FLAME[1] : FLAME[2]);
    if (w > 0) im.rect(x - w + 1, y - i, x + w - 1, y - i, i < h * 0.55 ? FLAME[3] : FLAME[2]);
  }
};

/** A stair seen from above in a hole in the floor: each step darker than the one before, or the other way up. */
const stair = (im: Img, down: boolean): void => {
  im.rect(1, 1, 22, 20, STONE[1]);
  im.rect(1, 1, 22, 1, STONE[3]);
  im.rect(1, 1, 1, 20, STONE[2]);
  const steps = [STONE[3], STONE[2], STONE[1], STONE[0], SOOT, DARK];
  steps.forEach((c, i) => {
    // Six steps, the near one lit: down goes away from the light, up comes out of it.
    const y = down ? 17 - i * 3 : 2 + i * 3;
    im.rect(4, y, 19, y + 1, down ? c : steps[5 - i]!);
    im.rect(4, y + 2, 19, y + 2, SOOT);
  });
  if (!down) {
    // Light from up there comes down the first few.
    im.rect(8, 3, 15, 4, FLAME[3]);
    im.rect(6, 5, 17, 5, GOLD[3]);
  }
};

const rootArch = (im: Img, open: boolean): void => {
  const r = rng(91);
  for (let i = 0; i < 9; i++) {
    const x = 1 + i * 2;
    // Drawn back, they hang at the sides and along the top.
    const reach = open ? (i < 2 || i > 6 ? 20 : 4 + Math.floor(r() * 3)) : 21;
    const c = i % 3;
    let px = x + 0.5;
    for (let y = 0; y < reach; y++) {
      px += (r() - 0.5) * (open ? 0.6 : 0.9);
      const at = Math.max(1, Math.min(18, Math.round(px)));
      im.set(at, 1 + y, ROOT[c + 1]!);
      im.set(at - 1, 1 + y, ROOT[Math.min(3, c + 2)]!);
    }
  }
  if (!open)
    for (const y of [6, 12, 17]) {
      seg(im, 1, y + 2, 10, y, ROOT[3]);
      seg(im, 10, y, 18, y + 2, ROOT[1]);
    }
};

const wheel = (im: Img, on: boolean, rim: Tones4, size: number): void => {
  const c = size / 2;
  post(im, Math.round(c), Math.round(c + 3), im.h - 3, WOOD);
  ring(im, c, c, c - 1, 2, rim);
  const k = c - 2;
  const d = k * 0.7;
  if (on) {
    seg(im, c - d, c - d, c + d, c + d, rim[2]);
    seg(im, c + d, c - d, c - d, c + d, rim[2]);
  } else {
    seg(im, c, c - k, c, c + k, rim[2]);
    seg(im, c - k, c, c + k, c, rim[2]);
  }
  im.rect(Math.round(c) - 1, Math.round(c) - 1, Math.round(c), Math.round(c), GOLD[2]);
};

const drum = (im: Img, x: number, y: number, w: number, h: number): void => {
  im.rect(x, y, x + w - 1, y + h - 1, ROPE[1]);
  for (let i = 0; i < w; i += 2) im.rect(x + i, y, x + i, y + h - 1, ROPE[i % 4 ? 2 : 0]);
  im.rect(x, y, x + w - 1, y, ROPE[3]);
  im.rect(x, y + h - 1, x + w - 1, y + h - 1, ROPE[0]);
};

const cageDoor = (im: Img, open: boolean): void => {
  im.rect(1, 1, 18, 3, METAL[1]);
  im.rect(1, 1, 18, 1, METAL[3]);
  im.rect(1, 3, 2, 24, METAL[1]);
  im.rect(17, 3, 18, 24, METAL[0]);
  const bars = open ? [3, 4, 5, 14, 15, 16] : [4, 6, 8, 10, 12, 14];
  if (open) im.rect(6, 4, 13, 24, DARK);
  for (const x of bars) im.rect(x, 4, x, 24, x < 9 ? METAL[2] : METAL[1]);
  if (!open) for (const y of [9, 17]) im.rect(3, y, 16, y, METAL[3]);
};
/** A post with an arm out over the drop, and an iron hook on the end of it. */
const hookPost = (im: Img): void => {
  post(im, 10, 3, 26, WOOD);
  im.rect(3, 3, 18, 5, WOOD[2]);
  im.rect(3, 3, 18, 3, WOOD[3]);
  seg(im, 11, 10, 15, 6, WOOD[1]);
  im.rect(17, 6, 17, 9, METAL[3]);
  ring(im, 17, 12, 3, 1, METAL);
  im.rect(18, 9, 20, 11, STONE[0]);
};
const rootWeave = (seed: number): Img => {
  const im = new Img(16, 16);
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    let y = 1 + i * 3 + r();
    for (let x = 0; x < 16; x++) {
      y += (r() - 0.5) * 0.9;
      const at = Math.max(0, Math.min(14, Math.round(y)));
      im.set(x, at, ROOT[i % 2 ? 3 : 2]);
      im.set(x, at + 1, ROOT[i % 2 ? 1 : 0]);
    }
  }
  for (const x of [3, 11]) seg(im, x, 0, x + 1, 15, ROOT[1]);
  im.set(6, 4, LEAF[2]);
  im.set(12, 10, LEAF[3]);
  return im;
};
/** The top of a stone with an inch of water over it. */
const sunk = (cx: number, cy: number, rx: number, ry: number): Img => {
  const im = new Img(16, 16);
  shadedEllipse(im, cx, cy, rx + 1, ry + 1, [WATER[1], WATER[2], WATER[3], WATER[3]]);
  shadedEllipse(im, cx, cy, rx, ry, STONE);
  im.rect(6, 6, 8, 6, PALE);
  im.set(10, 9, LEAF[1]);
  im.set(5, 10, LEAF[2]);
  return im;
};

export const undercroftSprites = (): SpriteDef[] => [
  // ---- What stands in the lands above
  many('stair_down', 24, 22, { base: (im) => stair(im, true) }, ABOVE, [12, 18]),
  many(
    'ledge',
    16,
    30,
    {
      base: (im) => {
        // Three planks out over nothing, and the last one is short.
        for (const [x, y1] of [
          [2, 27],
          [6, 29],
          [10, 22],
        ] as const) {
          im.rect(x, 1, x + 3, y1, WOOD[2]);
          im.rect(x, 1, x, y1, WOOD[3]);
          im.rect(x + 3, 1, x + 3, y1, WOOD[0]);
          im.rect(x + 1, 3, x + 1, 3, METAL[3]);
        }
      },
    },
    ABOVE,
    [8, 14],
  ),
  // ---- The Cellars
  two('lamp', 16, 30, (im, on) => {
    // An iron crook with a glass on it.
    post(im, 5, 5, 27, METAL);
    seg(im, 5, 4, 10, 3, METAL[2]);
    seg(im, 5, 5, 10, 4, METAL[1]);
    im.rect(9, 5, 10, 6, METAL[1]);
    im.rect(7, 7, 12, 7, METAL[3]);
    im.rect(7, 8, 12, 14, on ? FLAME[3] : STONE[0]);
    im.rect(7, 15, 12, 16, METAL[1]);
    im.rect(7, 8, 7, 14, on ? GOLD[2] : STONE[2]);
    im.rect(12, 8, 12, 14, on ? FLAME[2] : SOOT);
    if (on) fire(im, 9, 14, 6);
    else im.set(8, 9, PALE);
  }),
  one('stair_up', 24, 22, (im) => stair(im, false)),
  one('shut_door', 22, 30, (im) => {
    // One slab, one line round it, and no handle, no hinge and no keyhole.
    im.rect(1, 1, 20, 28, STONE[1]);
    im.rect(1, 1, 20, 1, STONE[3]);
    im.rect(1, 1, 1, 28, STONE[2]);
    im.rect(3, 4, 18, 28, STONE[0]);
    im.rect(4, 5, 17, 28, STONE[2]);
    im.rect(4, 5, 17, 5, STONE[3]);
    im.rect(17, 6, 17, 28, STONE[1]);
    im.rect(10, 6, 10, 28, STONE[1]);
  }),
  many('cage_stuck', 20, 26, { base: (im) => cageDoor(im, false) }),
  two('cage_door', 20, 26, cageDoor, DOOR),
  two('lift_wheel', 18, 25, (im, on) => wheel(im, on, METAL, 17)),
  two(
    'strongbox',
    18,
    17,
    (im, open) => {
      im.rect(1, open ? 7 : 5, 16, 15, METAL[1]);
      im.rect(1, open ? 7 : 5, 16, open ? 7 : 6, METAL[3]);
      im.rect(16, 7, 16, 15, METAL[0]);
      for (const x of [4, 12]) im.rect(x, 6, x + 1, 15, METAL[2]);
      if (open) {
        im.rect(1, 1, 16, 4, METAL[2]);
        im.rect(1, 1, 16, 1, METAL[3]);
        im.rect(2, 5, 15, 8, DARK);
        im.rect(5, 7, 12, 8, GOLD[1]);
      } else {
        im.rect(7, 8, 10, 12, GOLD[2]);
        im.rect(8, 9, 9, 11, DARK);
      }
    },
    DOOR,
  ),
  // ---- The Taproots
  two('root_gate', 20, 24, rootArch, DOOR),
  one('spring', 22, 18, (im) => {
    shadedEllipse(im, 10.5, 10, 9.5, 6.5, STONE);
    shadedEllipse(im, 10.5, 9.5, 7, 4.5, [WATER[0], WATER[1], WATER[2], WATER[3]]);
    im.rect(8, 7, 12, 7, WATER[3]);
    im.set(10, 6, PALE);
    seg(im, 3, 4, 7, 6, LEAF[2]);
    seg(im, 18, 5, 15, 7, LEAF[1]);
  }),
  two('bowl', 18, 22, (im, on) => {
    post(im, 9, 12, 19, STONE);
    im.rect(3, 9, 14, 10, STONE[3]);
    im.rect(4, 11, 13, 12, STONE[1]);
    im.rect(4, 8, 13, 8, on ? FLAME[1] : SOOT);
    if (on) fire(im, 9, 8, 8);
  }),
  two('flame', 18, 26, (im, on) => {
    im.rect(4, 18, 14, 23, STONE[1]);
    im.rect(4, 18, 14, 18, STONE[3]);
    im.rect(3, 14, 15, 17, STONE[2]);
    im.rect(3, 14, 15, 14, STONE[3]);
    im.rect(4, 13, 14, 13, on ? FLAME[1] : SOOT);
    if (on) fire(im, 9, 13, 12);
  }),
  two('sluice', 18, 22, (im, on) => {
    im.rect(2, 10, 15, 19, WOOD[1]);
    im.rect(2, 10, 15, 10, WOOD[3]);
    im.rect(8, on ? 1 : 4, 9, 12, METAL[2]);
    im.rect(5, on ? 1 : 4, 12, on ? 2 : 5, METAL[3]);
    im.rect(4, 13, 13, 18, on ? WATER[2] : WOOD[0]);
    if (on) for (const x of [5, 8, 11]) im.rect(x, 13, x, 18, WATER[3]);
  }),
  two('channel', 22, 18, (im, on) => {
    // A run of clay pipe with the last length off, and then on.
    im.rect(0, 8, 9, 13, ROPE[2]);
    im.rect(0, 8, 9, 8, ROPE[3]);
    im.rect(0, 13, 9, 13, ROPE[0]);
    if (on) {
      im.rect(9, 8, 20, 13, ROPE[2]);
      im.rect(9, 8, 20, 8, ROPE[3]);
      im.rect(9, 7, 10, 14, ROPE[1]);
      im.rect(18, 10, 20, 16, WATER[2]);
      im.rect(19, 10, 19, 16, WATER[3]);
    } else {
      seg(im, 11, 15, 20, 10, ROPE[2]);
      seg(im, 11, 14, 20, 9, ROPE[3]);
      seg(im, 11, 16, 20, 11, ROPE[0]);
      im.rect(8, 9, 9, 12, DARK);
    }
  }),
  // Roots woven over a drop, a tile of them at a time.
  toSprite('prop.uc_roots', HERE, [8, 14], {
    a: rootWeave(5),
    b: rootWeave(23),
  }),
  // ---- The Old Diggings
  two('coil', 16, 20, (im) => {
    // Hung on two pegs.
    im.rect(4, 1, 5, 3, WOOD[2]);
    im.rect(10, 1, 11, 3, WOOD[2]);
    ring(im, 7.5, 9, 6.5, 3, ROPE);
    ring(im, 7.5, 9, 4.5, 1, [ROPE[0], ROPE[0], ROPE[1], ROPE[1]]);
    seg(im, 12, 13, 13, 18, ROPE[2]);
  }),
  two('ring', 16, 20, (im, on) => {
    im.rect(5, 2, 10, 6, METAL[1]);
    im.rect(5, 2, 10, 2, METAL[3]);
    ring(im, 7.5, 11, 5.5, 2, METAL);
    if (on) {
      im.rect(5, 14, 10, 17, ROPE[2]);
      im.rect(5, 14, 10, 14, ROPE[3]);
      seg(im, 9, 17, 11, 19, ROPE[1]);
    }
  }),
  many('hook', 22, 30, {
    up: (im) => hookPost(im),
    down: (im) => hookPost(im),
  }),
  two('winch', 22, 22, (im, on) => {
    im.rect(2, 6, 4, 20, WOOD[2]);
    im.rect(16, 6, 18, 20, WOOD[1]);
    im.rect(2, 6, 2, 20, WOOD[3]);
    drum(im, 5, 8, 11, 8);
    im.rect(19, on ? 5 : 11, 20, on ? 11 : 17, METAL[2]);
    im.rect(18, on ? 4 : 17, 21, on ? 5 : 18, WOOD[3]);
  }),
  one('tub', 18, 20, (im) => {
    im.rect(1, 5, 16, 15, METAL[1]);
    im.rect(1, 5, 16, 5, METAL[3]);
    im.rect(16, 6, 16, 15, METAL[0]);
    im.rect(2, 1, 15, 5, STONE[1]);
    for (const [x, y, c] of [
      [3, 2, STONE[3]],
      [7, 1, WATER[2]],
      [11, 2, STONE[2]],
      [9, 3, WATER[1]],
      [5, 4, STONE[2]],
      [13, 3, WATER[2]],
    ] as const)
      im.rect(x, y, x + 1, y + 1, c);
    for (const x of [4, 12]) im.rect(x, 7, x + 1, 14, METAL[2]);
    im.rect(1, 16, 16, 17, WOOD[1]);
    im.rect(0, 16, 17, 16, WOOD[3]);
    ring(im, 8.5, 11, 2.6, 1, GOLD);
  }),
  one('great_winch', 34, 26, (im) => {
    im.rect(2, 6, 6, 24, WOOD[1]);
    im.rect(2, 6, 3, 24, WOOD[3]);
    im.rect(27, 6, 31, 24, WOOD[1]);
    im.rect(27, 6, 28, 24, WOOD[2]);
    im.rect(1, 23, 32, 24, WOOD[0]);
    drum(im, 7, 8, 20, 13);
    im.rect(4, 13, 29, 14, METAL[2]);
  }),
  // ---- The Underlake
  one('shoal', 20, 14, (im) => {
    for (const [x, y, c] of [
      [3, 4, WATER[3]],
      [8, 2, PALE],
      [13, 4, WATER[3]],
      [6, 8, PALE],
      [11, 9, WATER[3]],
      [16, 8, PALE],
      [9, 6, WATER[3]],
    ] as const) {
      im.rect(x, y, x + 2, y, c);
      im.set(x - 1, y, WATER[2]);
    }
  }),
  toSprite('prop.uc_stones', HERE, [8, 14], { a: sunk(8, 8, 6.4, 5), b: sunk(7.5, 8.5, 5.6, 5.4) }),
  one('ripple', 12, 8, (im) => {
    im.rect(3, 2, 8, 2, WATER[2]);
    im.rect(2, 5, 9, 5, WATER[1]);
  }),
  two('crumbs', 16, 22, (im, on) => {
    post(im, 8, 9, 19, WOOD);
    im.rect(3, 3, 12, 9, WOOD[2]);
    im.rect(3, 3, 12, 3, WOOD[3]);
    im.rect(12, 4, 12, 9, WOOD[0]);
    im.rect(4, on ? 2 : 1, 11, 3, on ? WOOD[0] : ROPE[3]);
    im.set(6, 6, WATER[3]);
    im.rect(7, 6, 9, 6, WATER[2]);
  }),
  two('line', 20, 26, (im, on) => {
    // A rod as thick as a wrist, in an iron foot.
    im.rect(3, 19, 11, 23, METAL[1]);
    im.rect(3, 19, 11, 19, METAL[3]);
    seg(im, 6, 19, 15, 2, WOOD[3]);
    seg(im, 7, 19, 16, 2, WOOD[1]);
    seg(im, 16, 2, 17, on ? 22 : 12, PALE);
    im.rect(6, 13, 8, 15, GOLD[2]);
    if (!on) im.rect(16, 13, 18, 14, METAL[3]);
  }),
  // ---- The Halfway Houses
  many(
    'pane',
    14,
    30,
    {
      base: (im) => {
        im.rect(1, 1, 12, 14, WOOD[0]);
        im.rect(2, 2, 11, 13, GOLD[3]);
        im.rect(2, 2, 6, 7, FLAME[3]);
        im.rect(6, 2, 7, 13, WOOD[1]);
        im.rect(2, 7, 11, 8, WOOD[1]);
      },
    },
    HERE,
    [7, 28],
  ),
  // The same window from its other side: what it throws on the paving.
  toSprite('prop.uc_spill', HERE, [8, 12], {
    base: (() => {
      const im = new Img(18, 14);
      for (let y = 0; y < 12; y++)
        for (let x = Math.floor(y / 4); x < 18 - Math.floor(y / 4); x++) {
          const bar = x === 8 || x === 9 || y === 6;
          if (!bar && (x + y) % 2 === 0) im.set(x, 12 - y, y < 5 ? GOLD[3] : FLAME[3]);
        }
      return im;
    })(),
  }),
  one('stall', 34, 30, (im) => {
    for (let i = 0; i < 8; i++) im.rect(1 + i * 4, 1, 4 + i * 4, 8, i % 2 ? PALE : WATER[1]);
    im.rect(1, 1, 32, 1, WATER[3]);
    im.rect(1, 8, 32, 9, WATER[0]);
    im.rect(3, 9, 4, 27, WOOD[2]);
    im.rect(29, 9, 30, 27, WOOD[1]);
    im.rect(2, 17, 31, 26, WOOD[1]);
    im.rect(2, 17, 31, 18, WOOD[3]);
    for (const [x, c] of [
      [6, FLAME[2]],
      [11, METAL[3]],
      [17, LEAF[2]],
      [23, GOLD[2]],
    ] as const)
      im.rect(x, 13, x + 3, 16, c);
    im.rect(15, 10, 17, 12, FLAME[3]);
  }),
];
