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

/** A needle on a dial, pointing one of the eight ways, its red end first. */
const needle = (im: Img, cx: number, cy: number, r: number, dx: number, dy: number): void => {
  seg(im, cx, cy, cx - dx * r, cy - dy * r, STONE[3]);
  seg(im, cx, cy, cx + dx * r, cy + dy * r, FLAME[1]);
  im.set(cx + dx * r, cy + dy * r, FLAME[3]);
  im.set(cx, cy, GOLD[3]);
};
/** A stand with a round face of iron on it. */
const face = (im: Img, cx: number, cy: number, r: number): void => {
  shadedEllipse(im, cx, cy, r, r, METAL);
  shadedEllipse(im, cx, cy, r - 2, r - 2, [SOOT, STONE[0], STONE[0], STONE[1]]);
};
const WAYS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] } as const;

/** Two courses of pale stone over a drop. */
const slab = (seed: number): Img => {
  const im = new Img(16, 16);
  im.rect(0, 1, 15, 13, STONE[2]);
  im.rect(0, 1, 15, 2, PALE);
  im.rect(0, 12, 15, 14, STONE[0]);
  im.rect(seed, 3, seed, 11, STONE[1]);
  im.rect(0, 7, 15, 7, STONE[1]);
  im.rect(2, 4, 4, 4, STONE[3]);
  return im;
};

/** A plain door in a plain frame, with a number, a lamp, a mat and a bell pull. `odd` changes one of them. */
const sameDoor = (im: Img, odd = 0): void => {
  const wood: Tones4 = odd === 1 ? [40, 41, 42, 43] : WOOD;
  im.rect(2, 1, 19, 29, WOOD[0]);
  im.rect(2, 1, 19, 1, WOOD[3]);
  im.rect(4, 4, 17, 28, wood[1]);
  im.rect(4, 4, 17, 4, wood[3]);
  im.rect(4, 4, 4, 28, wood[2]);
  // Four panels, or three, and one long one.
  for (const [x, y, h] of [
    [6, 13, 5],
    [12, 13, 5],
    [6, 20, 5],
    [12, 20, 5],
  ] as const) {
    if (odd === 2 && x === 12 && y === 20) continue;
    im.rect(x, y, x + 3, y + h, wood[0]);
    im.rect(x, y, x + 3, y, wood[2]);
  }
  // The number: two strokes, or three.
  im.rect(8, 7, 13, 10, PALE);
  for (const x of odd === 3 ? [9, 11, 13] : [9, 11]) im.rect(x, 8, x, 9, DARK);
  // The handle, on the right.
  const hx = odd === 4 ? 5 : 16;
  im.rect(hx, 18, hx, 19, GOLD[3]);
  // The lamp over it.
  im.rect(9, 0, 12, 2, METAL[1]);
  im.rect(10, 2, 11, 4, odd === 5 ? WATER[3] : FLAME[3]);
  // The mat.
  const mx = odd === 6 ? 3 : 0;
  im.rect(5 + mx, 30, 16 + mx, 32, odd === 7 ? LEAF[1] : ROPE[1]);
  im.rect(5 + mx, 30, 16 + mx, 30, odd === 7 ? LEAF[3] : ROPE[3]);
  // The bell pull, on the left of the frame.
  if (odd !== 8) {
    im.rect(1, 9, 1, 16, GOLD[1]);
    im.rect(0, 16, 2, 18, GOLD[3]);
  }
};

/** A pan on three chains with so many stones in it. */
const panOf = (im: Img, n: number): void => {
  im.rect(9, 0, 10, 2, METAL[3]);
  seg(im, 9, 3, 2, 15, METAL[2]);
  seg(im, 10, 3, 17, 15, METAL[1]);
  seg(im, 9, 3, 9, 14, METAL[0]);
  for (let i = 0; i < n; i++) {
    const x = 5 + (i % 3) * 3 + (i > 2 ? 1 : 0);
    const y = 14 - Math.floor(i / 3) * 3;
    im.rect(x, y - 1, x + 3, y + 1, STONE[1]);
    im.rect(x, y - 1, x + 2, y - 1, PALE);
  }
  im.rect(1, 16, 18, 17, GOLD[2]);
  im.rect(1, 16, 18, 16, GOLD[3]);
  im.rect(4, 18, 15, 19, GOLD[1]);
};

/** A lamp of the way down: a hook over a hood, with as many rings on its chain as its place in the round. */
const wick = (im: Img, on: boolean, n: number): void => {
  post(im, 5, 5, 31, METAL);
  seg(im, 5, 4, 11, 3, METAL[2]);
  for (let i = 0; i < n; i++) im.rect(2 + i * 2, 1 + (i % 2), 2 + i * 2, 2 + (i % 2), GOLD[3]);
  im.rect(8, 8, 14, 8, METAL[3]);
  im.rect(8, 9, 14, 16, on ? FLAME[3] : STONE[0]);
  im.rect(8, 9, 8, 16, on ? GOLD[2] : STONE[2]);
  im.rect(14, 9, 14, 16, on ? FLAME[2] : SOOT);
  im.rect(8, 17, 14, 18, METAL[1]);
  if (on) fire(im, 11, 16, 7);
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
  // ---- The Lodestone Halls
  many('lodestone', 22, 28, {
    base: (im) => {
      shadedEllipse(im, 10.5, 11, 8.5, 10, [SOOT, STONE[0], STONE[1], STONE[2]]);
      im.rect(4, 19, 17, 25, METAL[1]);
      im.rect(4, 19, 17, 19, METAL[3]);
      seg(im, 6, 8, 13, 15, STONE[0]);
      seg(im, 14, 5, 9, 11, SOOT);
    },
    on: (im) => {
      shadedEllipse(im, 10.5, 11, 8.5, 10, [SOOT, STONE[0], STONE[1], STONE[2]]);
      im.rect(4, 19, 17, 25, METAL[1]);
      im.rect(4, 19, 17, 19, METAL[3]);
      seg(im, 6, 8, 13, 15, FLAME[1]);
      seg(im, 14, 5, 9, 11, FLAME[2]);
      im.set(10, 11, FLAME[3]);
      // Everything loose has gone to it and stands on end.
      for (const [x, y] of [
        [1, 7],
        [19, 9],
        [4, 1],
        [16, 2],
        [2, 14],
        [18, 15],
      ] as const)
        im.rect(x, y, x + 1, y + 1, METAL[3]);
    },
  }),
  one('iron_block', 18, 20, (im) => {
    im.rect(1, 2, 16, 17, METAL[1]);
    im.rect(1, 2, 16, 4, METAL[2]);
    im.rect(1, 2, 16, 2, METAL[3]);
    im.rect(16, 4, 16, 17, METAL[0]);
    im.rect(4, 7, 13, 14, SOOT);
    im.rect(5, 8, 12, 13, METAL[0]);
    for (const [x, y] of [
      [2, 4],
      [14, 4],
      [2, 15],
      [14, 15],
    ] as const)
      im.rect(x, y, x + 1, y + 1, METAL[3]);
  }),
  ...(['n', 'e', 's', 'w'] as const).map((n) =>
    two(`wake_${n}`, 16, 22, (im) => {
      post(im, 8, 12, 19, WOOD);
      face(im, 7.5, 7, 6.5);
      needle(im, 8, 7, 4, WAYS[n][0], WAYS[n][1]);
    }),
  ),
  two('wake_none', 16, 22, (im) => {
    post(im, 8, 12, 19, WOOD);
    face(im, 7.5, 7, 6.5);
    im.rect(4, 7, 11, 7, STONE[3]);
  }),
  many(
    'needle_floor',
    30,
    22,
    {
      base: (im) => {
        // A rose set in the floor, let in with brass.
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          im.set(Math.round(14.5 + Math.cos(a) * 13), Math.round(10 + Math.sin(a) * 8.5), GOLD[1]);
        }
        seg(im, 14, 3, 14, 17, GOLD[2]);
        seg(im, 4, 10, 25, 10, GOLD[2]);
        seg(im, 8, 6, 21, 14, GOLD[0]);
        seg(im, 21, 6, 8, 14, GOLD[0]);
        im.rect(13, 3, 15, 5, FLAME[1]);
        im.rect(13, 9, 15, 11, GOLD[3]);
      },
    },
    HERE,
    [15, 14],
  ),
  two('chain', 14, 28, (im, on) => {
    im.rect(1, 1, 12, 3, METAL[1]);
    im.rect(1, 1, 12, 1, METAL[3]);
    const to = on ? 24 : 18;
    for (let y = 4; y < to; y += 3) {
      im.rect(6, y, 7, y + 1, METAL[3]);
      im.rect(5, y + 2, 8, y + 2, METAL[1]);
    }
    ring(im, 6.5, to + 1, 3, 1, GOLD);
  }),
  // Four rivets as big as a fist, each with a needle that points at the one after it.
  ...(
    [
      [1, 1, 0],
      [2, 0, 1],
      [3, -1, 0],
      [4, 0, -1],
    ] as const
  ).map(([n, dx, dy]) =>
    two(`rivet_${n}`, 18, 22, (im, on) => {
      im.rect(4, 14, 13, 19, METAL[1]);
      im.rect(4, 14, 13, 14, METAL[2]);
      face(im, 8.5, 8, 7);
      needle(im, 8, 8, 5, dx, dy);
      if (on)
        for (const [x, y] of [
          [2, 2],
          [14, 2],
          [2, 13],
          [14, 13],
        ] as const)
          im.set(x, y, FLAME[3]);
    }),
  ),
  // ---- The Listening Dark
  two('chime', 18, 28, (im, on) => {
    im.rect(1, 1, 16, 3, WOOD[2]);
    im.rect(1, 1, 16, 1, WOOD[3]);
    im.rect(2, 3, 3, 25, WOOD[1]);
    im.rect(14, 3, 15, 25, WOOD[0]);
    const s = on ? 1 : 0;
    for (const [x, h] of [
      [6, 14],
      [9, 17],
      [12, 12],
    ] as const) {
      im.rect(x + s, 5, x + s, 5 + h, METAL[3]);
      im.rect(x + 1 + s, 5, x + 1 + s, 5 + h, METAL[1]);
    }
  }),
  two('great_chime', 26, 38, (im, on) => {
    im.rect(1, 1, 24, 4, WOOD[2]);
    im.rect(1, 1, 24, 1, WOOD[3]);
    im.rect(2, 4, 4, 35, WOOD[1]);
    im.rect(21, 4, 23, 35, WOOD[0]);
    const s = on ? 1 : 0;
    im.rect(9 + s, 6, 16 + s, 30, METAL[2]);
    im.rect(9 + s, 6, 10 + s, 30, METAL[3]);
    im.rect(15 + s, 6, 16 + s, 30, METAL[0]);
    im.rect(9 + s, 27, 16 + s, 30, SOOT);
    im.rect(11 + s, 4, 14 + s, 6, METAL[1]);
    for (const y of [11, 18]) im.rect(9 + s, y, 16 + s, y, GOLD[2]);
  }),
  // ---- The Weighing Rooms
  two('pile', 22, 18, (im) => {
    for (const [x, y] of [
      [2, 10],
      [8, 11],
      [14, 10],
      [5, 6],
      [11, 6],
      [8, 2],
    ] as const) {
      im.rect(x, y, x + 5, y + 4, STONE[1]);
      im.rect(x, y, x + 5, y, PALE);
      im.rect(x, y, x, y + 4, STONE[3]);
      im.rect(x + 5, y + 1, x + 5, y + 4, STONE[0]);
    }
  }),
  many(
    'pan',
    20,
    24,
    Object.fromEntries([
      ...[0, 1, 2, 3, 4, 5].map((n) => [`n${n}`, (im: Img) => panOf(im, n)] as const),
      ['up', (im: Img) => panOf(im, 0)] as const,
      ['down', (im: Img) => panOf(im, 3)] as const,
    ]),
  ),
  toSprite('prop.uc_slabs', HERE, [8, 14], { a: slab(5), b: slab(11) }),
  two('scale', 18, 14, (im, on) => {
    const y = on ? 4 : 2;
    im.rect(1, y, 16, y + 8, STONE[2]);
    im.rect(1, y, 16, y, PALE);
    im.rect(1, y + 7, 16, y + 8, STONE[0]);
    im.rect(4, y + 2, 13, y + 5, on ? GOLD[3] : GOLD[1]);
    im.rect(8, y + 2, 9, y + 5, on ? FLAME[1] : SOOT);
  }),
  one('draft', 18, 28, (im) => {
    im.rect(1, 1, 16, 25, STONE[1]);
    im.rect(1, 1, 16, 2, STONE[3]);
    im.rect(3, 4, 14, 22, DARK);
    for (let y = 5; y < 22; y += 4) {
      im.rect(3, y, 14, y, METAL[2]);
      im.rect(3, y + 1, 14, y + 1, METAL[0]);
    }
    im.rect(2, 8, 5, 9, PALE);
  }),
  one('thin', 14, 14, (im) => {
    // A little cast plate let into the floor: six dots.
    im.rect(1, 1, 12, 11, METAL[1]);
    im.rect(1, 1, 12, 1, METAL[3]);
    for (const x of [3, 9]) for (const y of [3, 6, 9]) im.rect(x, y, x + 1, y, GOLD[3]);
  }),
  // ---- The Long Straight
  many(
    'same_door',
    22,
    35,
    Object.fromEntries([
      ['up', (im: Img) => sameDoor(im)] as const,
      ['down', (im: Img) => sameDoor(im)] as const,
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`odd_${n}`, (im: Img) => sameDoor(im, n)] as const),
    ]),
  ),
  two(
    'shy_stair',
    20,
    30,
    (im, open) => {
      if (!open) {
        // Paper, like the rest of the wall, with a seam in it if you know.
        im.rect(1, 1, 18, 27, LEAF[0]);
        for (let x = 3; x < 18; x += 4) im.rect(x, 1, x, 27, LEAF[1]);
        im.rect(1, 22, 18, 23, WOOD[2]);
        im.rect(1, 24, 18, 27, WOOD[1]);
        return;
      }
      im.rect(1, 1, 18, 27, DARK);
      im.rect(1, 1, 2, 27, WOOD[2]);
      im.rect(17, 1, 18, 27, WOOD[1]);
      for (let i = 0; i < 6; i++) {
        im.rect(3 + i, 24 - i * 4, 16 - i, 25 - i * 4, STONE[Math.max(0, 3 - (i >> 1))]!);
        im.rect(3 + i, 26 - i * 4, 16 - i, 26 - i * 4, SOOT);
      }
    },
    DOOR,
  ),
  // ---- The Bottom
  ...[1, 2, 3, 4, 5].map((n) => two(`wick_${n}`, 18, 34, (im, on) => wick(im, on, n))),
  two('bedside', 24, 24, (im, on) => {
    // A small chair, pulled up close, and a book left open on it.
    im.rect(4, 2, 5, 21, WOOD[2]);
    im.rect(17, 2, 18, 21, WOOD[1]);
    im.rect(4, 2, 18, 4, WOOD[3]);
    im.rect(4, 7, 18, 8, WOOD[2]);
    im.rect(3, 13, 19, 16, WOOD[2]);
    im.rect(3, 13, 19, 13, WOOD[3]);
    im.rect(7, 11, 11, 13, PALE);
    im.rect(12, 11, 16, 13, STONE[3]);
    if (on) im.rect(8, 9, 15, 10, [24, 25, 26, 27][2]!);
  }),
];
