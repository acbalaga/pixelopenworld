import type { SpriteDef } from '../types';
import { Img, outlined, toSprite } from './img';
import { ball, tube, Zoom } from './creatureKit';
import { CREAM, FIRE, GOLD, LEAF, ROSE, STONE, WOOD, type Ramp } from './iconKit';

/**
 * Animals in the reeve's pens (POW-M6-03), and the pens' troughs. Each animal is `animal.<name>`,
 * with its feet on the bottom row, in four frames: `r_a` and `r_b` facing right (standing,
 * then mid step or head down), and `l_a`, `l_b`, the same mirrored. The form is drawn from a few
 * numbers per kind: body, head, legs and one mark of its own (comb, bill, ears, wool, horns, spots,
 * snout). `pen.trough` is a feed trough and a water trough, each `empty` or `full`.
 */

const PALE: Ramp = [16, 2, 3, 3];
const DARK: Ramp = [32, 33, 34, 35];

interface Form {
  /** How big it is beside the others, as the side of its square in px. */
  size: number;
  body: Ramp;
  rx: number;
  ry: number;
  /** Body centre height above the feet. */
  lift: number;
  head: Ramp;
  /** The neck, where it differs from the body. */
  neck?: Ramp;
  hr: number;
  legs: Ramp;
  /** Two legs (birds) or four. */
  four: boolean;
  mark: (im: Zoom, hx: number, hy: number, b: boolean) => void;
}

const FORMS: Readonly<Record<string, Form>> = {
  hen: {
    size: 14,
    body: CREAM,
    rx: 3.5,
    ry: 3,
    lift: 4,
    head: CREAM,
    hr: 1.6,
    legs: GOLD,
    four: false,
    mark: (im, hx, hy) => {
      // A cocked tail, a folded wing, then comb, beak and wattle.
      im.rect(hx - 8, hy + 1, hx - 7, hy + 3, CREAM[1]);
      im.set(hx - 8, hy, CREAM[2]);
      im.rect(hx - 5, hy + 4, hx - 3, hy + 4, CREAM[1]);
      im.rect(hx - 5, hy + 3, hx - 3, hy + 3, CREAM[3]);
      im.set(hx, hy - 2, FIRE[2]);
      im.set(hx + 1, hy - 2, FIRE[3]);
      im.set(hx + 2, hy, GOLD[2]);
      im.set(hx + 1, hy + 1, FIRE[2]);
    },
  },
  duck: {
    size: 14,
    body: PALE,
    rx: 4,
    ry: 2.6,
    lift: 3,
    head: LEAF,
    hr: 1.6,
    legs: FIRE,
    four: false,
    mark: (im, hx, hy) => {
      im.rect(hx + 2, hy, hx + 3, hy, FIRE[2]);
      im.rect(hx - 1, hy + 2, hx + 1, hy + 2, PALE[3]);
      im.rect(hx - 6, hy + 4, hx - 3, hy + 4, PALE[1]);
      im.set(hx - 8, hy + 2, PALE[2]);
    },
  },
  rabbit: {
    size: 12,
    body: STONE,
    rx: 3,
    ry: 2.6,
    lift: 3,
    head: STONE,
    hr: 1.8,
    legs: STONE,
    four: false,
    mark: (im, hx, hy, b) => {
      im.line(hx - 1, hy - 2, hx - 1, hy - (b ? 4 : 5), STONE[2]);
      im.line(hx, hy - 2, hx + (b ? 1 : 0), hy - 5, STONE[3]);
      im.set(hx, hy - 3, ROSE[2]);
      im.set(hx - 5, hy + 1, PALE[3]);
    },
  },
  sheep: {
    size: 20,
    body: PALE,
    rx: 5,
    ry: 3.5,
    lift: 5,
    head: DARK,
    hr: 1.6,
    legs: DARK,
    four: true,
    mark: (im, hx, hy) => {
      for (const [x, y] of [
        [-3, -3],
        [0, -4],
        [3, -3],
        [-5, 0],
      ] as const)
        im.set(hx - 5 + x, hy + 3 + y, PALE[1]);
      im.set(hx - 1, hy - 1, DARK[1]);
    },
  },
  goat: {
    size: 18,
    body: WOOD,
    rx: 4.5,
    ry: 2.8,
    lift: 5,
    head: WOOD,
    hr: 1.7,
    legs: WOOD,
    four: true,
    mark: (im, hx, hy) => {
      im.line(hx - 1, hy - 2, hx - 3, hy - 4, STONE[3]);
      im.set(hx + 1, hy + 2, PALE[3]);
      im.set(hx + 1, hy + 3, PALE[2]);
      im.rect(hx - 8, hy + 1, hx - 6, hy + 2, PALE[3]);
    },
  },
  cow: {
    size: 26,
    body: PALE,
    rx: 5.5,
    ry: 3.4,
    lift: 5,
    head: PALE,
    hr: 2,
    legs: PALE,
    four: true,
    mark: (im, hx, hy) => {
      im.rect(hx - 8, hy, hx - 6, hy + 2, DARK[2]);
      im.rect(hx - 4, hy + 3, hx - 3, hy + 4, DARK[2]);
      im.set(hx - 1, hy - 2, STONE[2]);
      im.set(hx + 1, hy - 2, STONE[2]);
      im.rect(hx + 1, hy + 1, hx + 2, hy + 1, ROSE[2]);
    },
  },
  pig: {
    size: 18,
    body: ROSE,
    rx: 4.5,
    ry: 3,
    lift: 4,
    head: ROSE,
    hr: 2,
    legs: ROSE,
    four: true,
    mark: (im, hx, hy) => {
      im.rect(hx + 2, hy, hx + 2, hy + 1, ROSE[1]);
      im.set(hx, hy - 2, ROSE[1]);
      im.set(hx - 9, hy - 1, ROSE[1]);
    },
  },
};

/** One animal, facing right. `b` is the second frame: legs mid step and the head a little lower. */
function animalFrame(f: Form, b: boolean): Img {
  const out = new Img(f.size, f.size);
  const im = new Zoom(out, f.size / 16);
  // The head needs its room in front of a wide body.
  const cx = f.rx > 4.8 ? 6 : 7;
  const cy = 15 - f.lift - f.ry + 1;
  const footY = 14;
  const legX = f.four
    ? [cx - f.rx + 1.5, cx - f.rx + 3, cx + f.rx - 3, cx + f.rx - 1.5]
    : [cx - 1, cx + 1];
  legX.forEach((x, i) => {
    const step = b ? (i % 2 === 0 ? 1 : -1) : 0;
    const top = Math.round(cy + f.ry - 1);
    im.line(Math.round(x), top, Math.round(x) + step, footY, f.legs[i % 2 === 0 ? 1 : 2]);
    // Hooves for the four legged, spread toes for the birds.
    if (f.four) im.set(Math.round(x) + step, footY, f.legs[0]);
    else im.set(Math.round(x) + step + 1, footY, f.legs[1]);
  });
  im.sculpt([ball(cx + 0.5, cy + 0.5, f.rx + 0.4, f.ry + 0.4)], f.body);
  const hx = Math.round(cx + f.rx + f.hr - 1);
  const hy = Math.round(cy - f.ry + (b ? 1 : 0));
  im.sculpt([tube(cx + f.rx * 0.5, cy, f.hr, hx + 0.5, hy + 0.5, f.hr * 0.9)], f.neck ?? f.body);
  im.sculpt([ball(hx + 0.5, hy + 0.5, f.hr + 0.4)], f.head);
  im.set(hx + 1, hy - 1, 0);
  f.mark(im, hx, hy, b);
  return outlined(out);
}

/** A wooden frame with silk moths on it; the second frame has the moths' wings open. */
function mothFrame(b: boolean): Img {
  const im = new Img(16, 16);
  im.rect(2, 3, 13, 14, WOOD[1]);
  im.rect(3, 4, 12, 13, LEAF[1]);
  im.rect(2, 3, 13, 3, WOOD[3]);
  for (const [x, y] of [
    [5, 6],
    [9, 7],
    [6, 10],
    [10, 11],
  ] as const) {
    im.rect(x, y, x + 1, y + 1, PALE[3]);
    if (b) {
      im.set(x - 1, y, PALE[2]);
      im.set(x + 2, y, PALE[2]);
    }
  }
  return outlined(im);
}

function mirror(src: Img): Img {
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) out.set(src.w - 1 - x, y, src.get(x, y));
  return out;
}

function sprite(name: string, a: Img, b: Img): SpriteDef {
  return toSprite(`animal.${name}`, 'core', [a.w / 2, a.h - 1], {
    r_a: a,
    r_b: b,
    l_a: mirror(a),
    l_b: mirror(b),
  });
}

/** A low wooden trough, 16 x 8: feed (hay gold) or water (blue), empty or full. */
function troughs(): SpriteDef {
  const frame = (fill: Ramp | null): Img => {
    const im = new Img(16, 8);
    im.rect(1, 2, 14, 6, WOOD[1]);
    im.rect(2, 2, 13, 2, WOOD[3]);
    im.rect(2, 3, 13, 5, WOOD[0]);
    if (fill) {
      im.rect(2, 3, 13, 4, fill[2]);
      im.rect(3, 3, 6, 3, fill[3]);
    }
    im.rect(2, 7, 3, 7, WOOD[1]);
    im.rect(12, 7, 13, 7, WOOD[1]);
    return outlined(im);
  };
  const WATERY: Ramp = [12, 13, 14, 15];
  return toSprite('pen.trough', 'core', [0, 0], {
    feed_empty: frame(null),
    feed_full: frame(GOLD),
    water_empty: frame(null),
    water_full: frame(WATERY),
  });
}

export function animalSprites(): SpriteDef[] {
  return [
    ...Object.entries(FORMS).map(([name, f]) =>
      sprite(name, animalFrame(f, false), animalFrame(f, true)),
    ),
    sprite('silkmoth', mothFrame(false), mothFrame(true)),
    troughs(),
  ];
}
