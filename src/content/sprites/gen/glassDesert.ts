import type { SpriteDef } from '../types';
import { Img, layCourses, outlined, rng, shadedEllipse, type Tones4, toSprite } from './img';
import { fill, rippleTile, scatter, windowIn, wrap } from './groundKit';

/*
 * The Glass Desert's own art (POW-M9-06, regions/07-glass-desert): wind-rippled dunes, a packed drove
 * road, sheets of glass, a salt pan and red canyon rock, the caravan city's wagons and silk tents,
 * ironpalms, the buried city's pale stone, and what the sun and the storms do. In the `region-7`
 * atlas. Seeded like the other generators, so the same code is the same art. Light from the top left.
 */

const GROUP = 'region-7' as const;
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
const BARK: Tones4 = [32, 33, 34, 35];
const ROSE: Tones4 = [40, 41, 42, 43];
const STRAW: Tones4 = [44, 45, 46, 47];
/** Sand: shade, body, light, and the pale crest of a dune. */
const SAND: Tones4 = [34, 35, 7, 39];
/** Canyon rock, dark red to orange. */
const RED: Tones4 = [32, 33, 5, 6];
/** The buried city's stone: the color of bone. */
const BONE: Tones4 = [1, 2, 19, PALE];
const ORIGIN_TILE = [8, 14] as const;

const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, ORIGIN_TILE, { base: outlined(im) });
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

// ---- Ground

/** Soft dune sand: long low ripples with a pale crest here and there. */
function dune(v: number): SpriteDef {
  const r = rng(2000 + v);
  const im = rippleTile(r, SAND[2], SAND[1], SAND[3]);
  const y = 4 + v * 5;
  const x0 = Math.floor(r() * 8);
  for (let i = 0; i < 6; i++) wrap(im, x0 + i, y - (i > 1 && i < 5 ? 1 : 0), SAND[3]);
  return ground(`tile.dune_${v}`, im);
}

/** The Drover's Line: sand packed hard by hooves and wheels, two ruts and some prints. */
function drove(v: number): SpriteDef {
  const r = rng(2010 + v);
  const im = fill(SAND[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.26) {
      wrap(im, x, y, SAND[2]);
      wrap(im, x + 1, y, SAND[2]);
    } else if (k < 0.42) {
      wrap(im, x, y, SAND[0]);
      wrap(im, x + 1, y, SAND[0]);
      wrap(im, x, y + 1, SAND[0]);
    }
  }
  return ground(`tile.drove_${v}`, im);
}

/** A sheet of glass where lightning or worse once ran the sand together: grey blue, scratched, bright. */
function glass(v: number): SpriteDef {
  const r = rng(2020 + v);
  const im = fill(METAL[2]);
  for (const [x, y] of scatter(r, 3)) {
    const w = 3 + Math.floor(r() * 5);
    const c = r() < 0.5 ? METAL[3] : r() < 0.5 ? VIOLET[3] : WATER[3];
    for (let i = 0; i < w; i++) wrap(im, x + i, y - i, c);
  }
  // A long crack, and one bright point where the sun catches it.
  let x = 2 + v * 7;
  for (let y = 0; y < 16; y++) {
    im.set(x, y, METAL[1]);
    if (y % 4 === v + 1) x = (x + (r() < 0.5 ? 1 : 15)) % 16;
  }
  const [gx, gy] = v === 0 ? [11, 4] : [4, 10];
  im.rect(gx - 1, gy, gx + 1, gy, PALE);
  im.rect(gx, gy - 1, gx, gy + 1, PALE);
  return ground(`tile.glass_${v}`, im);
}

/** The salt pan: white crust cracked into plates. */
function saltPan(v: number): SpriteDef {
  const im = fill(PALE);
  const line = (pts: readonly (readonly [number, number])[]): void => {
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1]!, pts[k]!];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n);
        const y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
        wrap(im, x, y, STONE[3]);
        if (i % 3 === 0) wrap(im, x, y + 1, METAL[3]);
      }
    }
  };
  const net = [
    [
      [0, 5],
      [5, 3],
      [9, 7],
      [16, 5],
    ],
    [
      [5, 3],
      [7, -2],
    ],
    [
      [9, 7],
      [7, 13],
      [7, 14],
    ],
    [
      [0, 12],
      [7, 13],
      [12, 11],
      [16, 12],
    ],
  ] as const;
  for (const l of net) line(v === 0 ? l : l.map(([x, y]) => [x + 6, y + 5] as const));
  return ground(`tile.saltpan_${v}`, im);
}

/** A canyon's floor: red grit and flat stones. */
function redFloor(v: number): SpriteDef {
  const r = rng(2030 + v);
  const im = fill(RED[2]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.24) {
      for (let i = 0; i < 3; i++) wrap(im, x + i, y, RED[3]);
      wrap(im, x + 1, y + 1, RED[1]);
      wrap(im, x + 2, y + 1, RED[1]);
    } else if (k < 0.5) {
      wrap(im, x, y, RED[1]);
      wrap(im, x + 1, y, RED[1]);
    } else if (k < 0.56) wrap(im, x, y, SAND[2]);
  }
  return ground(`tile.redfloor_${v}`, im);
}

/** The buried city's paving, with the sand still in its joints. */
function paving(v: number): SpriteDef {
  const r = rng(2040 + v);
  const im = fill(BONE[1]);
  const seam = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) im.set(x, y, r() < 0.7 ? SAND[2] : SAND[1]);
  };
  seam(0, 7, 15, 7);
  seam(0, 15, 15, 15);
  seam(v === 0 ? 4 : 10, 0, v === 0 ? 4 : 10, 7);
  seam(v === 0 ? 11 : 2, 8, v === 0 ? 11 : 2, 15);
  for (const y of [0, 8]) for (let x = 0; x < 16; x++) if (r() < 0.5) im.set(x, y, BONE[2]);
  for (const [x, y] of scatter(r, 3)) if (r() < 0.35) wrap(im, x, y, SAND[2]);
  return ground(`tile.oldpaving_${v}`, im);
}

/** Mirage's ground: sand under woven mats. */
function mats(v: number): SpriteDef {
  const im = fill(STRAW[1]);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const k = ((x >> 1) + (y >> 1) + v) % 4;
      if (k === 0) im.set(x, y, STRAW[2]);
      if (k === 2 && (x + y) % 2 === 0) im.set(x, y, SAND[2]);
    }
  for (let x = 0; x < 16; x++) im.set(x, 15, x % 3 === 0 ? FLAME[1] : STRAW[0]);
  return ground(`tile.mats_${v}`, im);
}

// ---- Rock, plants and marks

/** Canyon rock: bands of red, brown and cream laid down one on another, and the top of a mesa. */
function redCliff(top: boolean): SpriteDef {
  const r = rng(2050);
  const im = fill(RED[1]);
  if (top) {
    // Darker than the canyon's floor, so what is up there and what is down here never look alike.
    for (const [x, y] of scatter(r, 3)) {
      const w = 3 + Math.floor(r() * 4);
      for (let i = 0; i < w; i++) {
        wrap(im, x + i, y, RED[2]);
        wrap(im, x + i + 1, y + 1, RED[0]);
      }
    }
  } else {
    const bands = [RED[3], RED[2], RED[2], FLAME[1], RED[1], RED[2], SAND[1], RED[1], RED[0]];
    for (let x = 0; x < 16; x++) {
      const wave = Math.round(Math.sin(x * 0.4) * 0.8);
      for (let y = 0; y < 16; y++) {
        const b = Math.max(0, Math.min(bands.length - 1, Math.floor((y + wave) / 1.8)));
        im.set(x, y, bands[b] as number);
      }
      if (r() < 0.22) im.rect(x, 4 + Math.floor(r() * 4), x, 14, RED[0]);
    }
    im.rect(0, 15, 15, 15, DARK);
  }
  return mark(top ? 'tile.red_cliff_top' : 'tile.red_cliff', im);
}

/** The caravan's mark for the edge of the screen: a wagon under a line of smoke, on a dark chip. */
function campMark(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 8, 7.5, 7.5, [DARK, DARK, 1, 1]);
  im.rect(4, 7, 11, 9, FLAME[1]);
  im.rect(5, 6, 10, 6, FLAME[2]);
  im.rect(4, 10, 11, 10, WOOD[2]);
  im.set(5, 11, STRAW[2]);
  im.set(10, 11, STRAW[2]);
  im.rect(11, 3, 11, 4, PALE);
  im.rect(10, 1, 10, 2, PALE);
  im.set(11, 5, STONE[3]);
  return toSprite('mark.mirage', GROUP, ORIGIN_TILE, { base: im });
}

function hatch(open: boolean): Img {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 9, 7.5, 5.5, SAND);
  if (open) {
    im.rect(3, 7, 12, 12, DARK);
    im.rect(4, 11, 11, 12, WOOD[0]);
    im.rect(3, 2, 12, 6, WOOD[1]);
    im.rect(3, 2, 12, 2, WOOD[3]);
  } else {
    im.rect(3, 5, 12, 12, WOOD[1]);
    for (const x of [5, 8, 11]) im.rect(x, 5, x, 12, WOOD[0]);
    im.rect(3, 5, 12, 5, WOOD[3]);
    im.rect(7, 8, 9, 10, METAL[2]);
  }
  return outlined(im);
}

/** Nothing to look at: the solid sides of a picture drawn wider than its tile. */
const solidSide = (): SpriteDef => mark('tile.gd_solid', new Img(16, 16));

/** A red boulder with sand blown up its lee side. */
function redRock(v: number): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 7.5 + v, 9, 6.4 - v, 5, RED);
  im.rect(4, 6 + v, 9, 6 + v, RED[3]);
  im.rect(5, 10, 12, 10, RED[0]);
  for (let x = 8; x < 15; x++) im.rect(x, 13 - ((x - 8) >> 2), x, 14, SAND[2]);
  return prop(`tile.red_rock_${v}`, im);
}

/** An ironpalm: a grey ringed trunk like a stack of cups, and a crown of blades that throws real shade. */
function ironpalm(v: number): SpriteDef[] {
  const trunk = new Img(16, 16);
  for (let y = 0; y < 15; y++) {
    const x = 6 + v + Math.round(Math.sin(y * 0.22 + v) * 1.2);
    trunk.rect(x, y, x + 3, y, y % 3 === 0 ? STONE[0] : STONE[1]);
    trunk.set(x, y, STONE[2]);
  }
  trunk.rect(4, 14, 12, 14, SAND[1]);
  const crown = new Img(48, 36);
  const cx = 24;
  const cy = 18;
  const n = 11;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + v * 0.3;
    const len = 17 + ((k * 7) % 5);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const x = cx + Math.cos(a) * i * 1.15;
      const y = cy + Math.sin(a) * i * 0.62 - Math.sin(t * Math.PI) * 5 + t * t * 7;
      const w = Math.max(1, Math.round((1 - Math.abs(t - 0.45) * 1.6) * 3));
      const lit = Math.sin(a) < 0.2 && Math.cos(a) < 0.6;
      for (let j = 0; j < w; j++)
        crown.set(
          Math.round(x),
          Math.round(y) + j,
          j === 0 ? (lit ? LEAF[2] : LEAF[1]) : j === w - 1 ? LEAF[0] : LEAF[1],
        );
      if (i % 3 === 0 && w > 1) crown.set(Math.round(x), Math.round(y) + w, LEAF[0]);
      if (lit && i % 4 === 1) crown.set(Math.round(x), Math.round(y), LEAF[3]);
    }
  }
  for (const [x, y] of [
    [cx - 2, cy + 1],
    [cx + 2, cy + 2],
  ] as const) {
    crown.rect(x - 1, y, x + 1, y + 2, STRAW[1]);
    crown.set(x - 1, y, STRAW[2]);
  }
  return [
    toSprite(`tile.ironpalm_${v}_trunk`, GROUP, ORIGIN_TILE, { base: outlined(trunk) }),
    toSprite(`tile.ironpalm_${v}_canopy`, GROUP, [24, 31], { base: outlined(crown) }),
  ];
}

/** A ribbed cactus: a tall one with arms, or a low round one in flower. */
function cactus(v: number): SpriteDef {
  if (v === 0) {
    const im = new Img(16, 24);
    const rib = (x0: number, y0: number, x1: number, y1: number): void => {
      im.rect(x0, y0, x1, y1, LEAF[1]);
      im.rect(x0, y0, x0, y1, LEAF[2]);
      im.rect(x1, y0, x1, y1, LEAF[0]);
      for (let y = y0 + 1; y < y1; y += 3) im.set(x0 + 1, y, LEAF[3]);
    };
    rib(6, 2, 10, 22);
    rib(1, 8, 3, 14);
    rib(3, 12, 6, 14);
    rib(12, 5, 14, 11);
    rib(10, 9, 13, 11);
    im.rect(7, 1, 9, 1, ROSE[2]);
    return toSprite('tile.cactus_0', GROUP, [8, 22], { base: outlined(im) });
  }
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 10, 5, 4.4, LEAF);
  for (const x of [5, 8, 11]) im.rect(x, 7, x, 13, LEAF[0]);
  im.rect(7, 4, 9, 5, ROSE[2]);
  im.set(8, 4, ROSE[3]);
  im.rect(5, 14, 12, 14, SAND[1]);
  return prop('tile.cactus_1', im);
}

/** A tooth of glass standing out of the flats. */
function glassSpire(v: number): SpriteDef {
  const im = new Img(16, 32);
  const spike = (cx: number, top: number, half: number, lean: number): void => {
    for (let y = top; y < 31; y++) {
      const t = (y - top) / (31 - top);
      const w = Math.max(0, Math.round(t * half));
      const x = cx + Math.round((1 - t) * lean);
      im.rect(x - w, y, x + w, y, METAL[2]);
      im.rect(x - w, y, x - Math.floor(w / 3), y, METAL[3]);
      im.set(x - w, y, PALE);
      if (w > 1) im.set(x + w, y, VIOLET[2]);
      if (w > 2) im.set(x + w - 1, y, VIOLET[3]);
    }
  };
  if (v === 0) {
    spike(11, 16, 3, 2);
    spike(6, 5, 4, -2);
  } else {
    spike(4, 14, 2, -1);
    spike(9, 9, 5, 3);
  }
  return toSprite(`tile.glass_spire_${v}`, GROUP, [8, 30], { base: outlined(im) });
}

/** Marks on the sand: silver grass, a line of prints, ribs, and wind-laid pebbles. */
function sandMarks(): SpriteDef[] {
  const grass = new Img(16, 16);
  for (const [x, h, l] of [
    [4, 6, -1],
    [6, 9, 0],
    [8, 7, 1],
    [10, 8, 2],
    [12, 5, 2],
  ] as const)
    for (let k = 0; k < h; k++)
      grass.set(
        x + Math.round((k / h) * l),
        14 - k,
        k > h - 3 ? PALE : k > 2 ? STRAW[1] : STRAW[0],
      );
  const prints = new Img(16, 16);
  for (const [x, y] of [
    [2, 12],
    [5, 9],
    [8, 10],
    [11, 6],
    [14, 6],
  ] as const) {
    prints.set(x, y, SAND[1]);
    prints.set(x + 1, y, SAND[0]);
  }
  const bones = new Img(16, 16);
  bones.rect(2, 9, 13, 9, PALE);
  for (const x of [4, 7, 10]) {
    bones.rect(x, 5, x, 9, PALE);
    bones.set(x + 1, 4, PALE);
    bones.rect(x, 10, x, 12, STONE[3]);
  }
  bones.rect(12, 7, 14, 10, STONE[3]);
  bones.set(13, 8, DARK);
  const pebbles = new Img(16, 16);
  for (const [x, y] of [
    [3, 5],
    [9, 8],
    [6, 12],
    [12, 4],
  ] as const) {
    pebbles.rect(x, y, x + 1, y, RED[2]);
    pebbles.rect(x, y + 1, x + 2, y + 1, RED[1]);
  }
  return [
    mark('tile.silk_grass_wild', grass),
    mark('tile.sand_tracks', prints),
    prop('tile.old_bones', bones),
    mark('tile.red_pebbles', pebbles),
  ];
}

/** Sand banked against the side of something wide: blocks the tiles its picture covers. */
function sandBank(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 12, 7, 2.6, SAND);
  return mark('tile.sand_bank', im);
}

// ---- The Drover's Line

/** A tall pole by the drove road, with a flag and a brass hoop that catches the light. */
function droverPole(): SpriteDef {
  const im = new Img(16, 48);
  im.rect(7, 3, 8, 45, WOOD[1]);
  im.rect(7, 3, 7, 45, WOOD[2]);
  for (let x = 9; x < 16; x++) {
    const y = 5 + Math.round(Math.sin(x * 0.8));
    const h = 7 - Math.floor((x - 9) / 2);
    im.rect(x, y, x, y + h, x % 3 === 0 ? FLAME[0] : FLAME[1]);
    im.set(x, y, FLAME[2]);
  }
  im.rect(5, 16, 10, 17, STRAW[2]);
  im.rect(4, 45, 12, 46, SAND[1]);
  return toSprite('tile.drover_pole', GROUP, [8, 46], { base: outlined(im) });
}

/** A sail stretched over four posts: shade by the road, three tiles by two. Its posts are tiles. */
function sail(v: number): SpriteDef[] {
  const cloth: Tones4 = v === 0 ? [21, 22, 23, 47] : [13, 14, 15, 31];
  const im = new Img(56, 40);
  for (let x = 0; x < 56; x++) {
    const sag = Math.round(Math.sin((x / 55) * Math.PI) * 6);
    for (let y = 2 + sag; y < 26 + Math.round(sag * 0.6); y++) {
      const stripe = Math.floor(x / 7) % 2;
      im.set(x, y, stripe ? cloth[2] : cloth[1]);
      if (y < 5 + sag) im.set(x, y, stripe ? cloth[3] : cloth[2]);
    }
    const foot = 26 + Math.round(sag * 0.6);
    im.set(x, foot, cloth[0]);
    if (x % 4 < 2) im.set(x, foot + 1, cloth[0]);
  }
  const post = new Img(16, 32);
  post.rect(7, 2, 8, 29, WOOD[1]);
  post.rect(7, 2, 7, 29, WOOD[2]);
  post.rect(5, 29, 10, 30, SAND[1]);
  return [
    toSprite(`tile.sail_${v}`, GROUP, [28, 36], { base: outlined(im) }),
    ...(v === 0 ? [tall('tile.sail_post', post)] : []),
  ];
}

// ---- Mirage, the city on wheels

/** A caravan wagon three tiles wide: a painted box under a round canvas, big wheels, a step and a lamp. */
function wagon(id: string, cloth: Tones4, box: Tones4, sign: number): SpriteDef {
  const im = new Img(52, 48);
  // The canvas, hooped.
  for (let x = 3; x < 49; x++) {
    const k = (x - 26) / 23;
    const top = 5 + Math.round((1 - Math.sqrt(Math.max(0, 1 - k * k))) * 12);
    for (let y = top; y < 24; y++) im.set(x, y, cloth[1]);
    im.rect(x, top, x, top + 3, cloth[2]);
    im.rect(x, 20, x, 23, cloth[0]);
    if ((x - 3) % 9 === 0) im.rect(x, top, x, 23, cloth[3]);
  }
  // The box with its rail and a shuttered window.
  im.rect(3, 24, 48, 37, box[1]);
  im.rect(3, 24, 48, 25, box[3]);
  im.rect(3, 36, 48, 37, box[0]);
  for (let x = 9; x < 48; x += 8) im.rect(x, 26, x, 35, box[0]);
  im.rect(19, 27, 32, 35, DARK);
  im.rect(20, 28, 31, 34, STRAW[1]);
  im.rect(20, 28, 25, 31, STRAW[3]);
  im.rect(25, 28, 26, 34, box[0]);
  // The trade's sign over the window.
  im.rect(22, 15, 29, 21, PALE);
  im.rect(23, 16, 28, 20, sign);
  im.rect(24, 17, 26, 18, PALE);
  // Wheels.
  for (const cx of [11, 41]) {
    shadedEllipse(im, cx, 39, 7, 7, WOOD);
    shadedEllipse(im, cx, 39, 5, 5, [DARK, DARK, SOOT, SOOT]);
    im.rect(cx - 5, 39, cx + 5, 39, WOOD[2]);
    im.rect(cx, 34, cx, 44, WOOD[2]);
    im.rect(cx - 1, 38, cx + 1, 40, STRAW[2]);
  }
  im.rect(46, 18, 48, 22, STRAW[2]);
  im.set(47, 20, PALE);
  return toSprite(id, GROUP, [26, 45], { base: outlined(im) });
}

const WAGONS: readonly (readonly [string, Tones4, Tones4, number])[] = [
  ['smith', [16, 17, 18, 19], RED, FLAME[1]],
  ['wright', [44, 45, 46, 47], WOOD, WOOD[1]],
  ['weaver', [40, 41, 42, 43], WOOD, ROSE[1]],
  ['tinker', [12, 13, 14, 15], BARK, STRAW[1]],
  ['still', [8, 9, 10, 11], WOOD, LEAF[1]],
  ['rune', [24, 25, 26, 27], [0, 12, 13, 14], VIOLET[1]],
  ['store', [34, 35, 7, 39], WOOD, WATER[1]],
  ['home', [2, 19, 3, 3], BARK, FLAME[2]],
];

/** A silk tent, three tiles wide, striped, its flap tied back on a dark inside. */
function silkTent(v: number): SpriteDef {
  const cloth: Tones4 = v === 0 ? [20, 21, 22, 23] : [12, 13, 14, 15];
  const im = new Img(52, 52);
  for (let y = 4; y < 49; y++) {
    const t = y < 24 ? (y - 4) / 20 : 1;
    const w = y < 24 ? Math.round(2 + t * t * 22) : 22;
    for (let x = 26 - w; x < 26 + w; x++) {
      const s = Math.floor(((x - 26) / Math.max(4, w)) * 4 + 8) % 2;
      im.set(x, y, s ? PALE : cloth[1]);
      if (x < 26 - w * 0.6) im.set(x, y, s ? PALE : cloth[2]);
      if (x > 26 + w * 0.6) im.set(x, y, s ? STONE[3] : cloth[0]);
    }
  }
  for (let x = 4; x < 48; x++) im.rect(x, 24, x, 25 + (x % 6 < 3 ? 2 : 1), cloth[0]);
  for (let y = 28; y < 49; y++) {
    const w = 3 + Math.round((y - 28) * 0.22);
    im.rect(26 - w, y, 25 + w, y, DARK);
    im.set(26 - w, y, STRAW[2]);
    im.set(25 + w, y, STRAW[2]);
  }
  im.rect(25, 1, 26, 5, STRAW[2]);
  return toSprite(`tile.silk_tent_${v}`, GROUP, [26, 49], { base: outlined(im) });
}

/** The inn tent: five tiles of canvas on three poles, lamps strung along its front. */
function innTent(): SpriteDef {
  const im = new Img(84, 60);
  for (let x = 2; x < 82; x++) {
    const p = Math.abs((((x - 2) % 26.6) - 13.3) / 13.3);
    const top = 6 + Math.round((1 - Math.abs(p - 1)) * 0 + (1 - (1 - p) ** 1.6) * 9);
    for (let y = top; y < 34; y++) im.set(x, y, VIOLET[1]);
    im.rect(x, top, x, top + 2, VIOLET[2]);
    if (Math.floor(x / 5) % 3 === 0) im.rect(x, top, x, 33, VIOLET[2]);
    im.rect(x, 31, x, 33, VIOLET[0]);
    im.set(x, 34 + (x % 5 < 2 ? 1 : 0), STRAW[2]);
  }
  im.rect(4, 35, 79, 56, SAND[0]);
  for (let x = 4; x < 80; x += 3) im.rect(x, 35, x, 56, BARK[1]);
  im.rect(32, 38, 51, 56, DARK);
  im.rect(33, 40, 34, 56, STRAW[1]);
  im.rect(49, 40, 50, 56, STRAW[1]);
  im.rect(37, 44, 46, 56, FLAME[0]);
  for (const x of [10, 22, 60, 72]) {
    im.rect(x, 37, x + 3, 41, STRAW[2]);
    im.rect(x + 1, 38, x + 2, 40, PALE);
  }
  return toSprite('tile.inn_tent', GROUP, [42, 57], { base: outlined(im) });
}

/** The square's fire: a wide ring of stones, a pot arm, and flames as high as a rider. */
function squareFire(): SpriteDef {
  const im = new Img(48, 48);
  shadedEllipse(im, 24, 37, 20, 9, [SAND[0], SAND[0], SAND[1], SAND[1]]);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const x = Math.round(24 + Math.cos(a) * 17);
    const y = Math.round(37 + Math.sin(a) * 7);
    im.rect(x - 2, y - 2, x + 1, y + 1, RED[2]);
    im.rect(x - 2, y - 2, x, y - 2, RED[3]);
    im.rect(x - 2, y + 1, x + 1, y + 1, RED[0]);
  }
  im.rect(14, 34, 34, 37, SOOT);
  const flame = (cx: number, top: number, half: number, c: number): void => {
    for (let y = top; y < 37; y++) {
      const k = (y - top) / (37 - top);
      const w = Math.round(Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * half);
      const sway = Math.round(Math.sin(y * 0.5 + cx) * (1 - k) * 2);
      im.rect(cx - w + sway, y, cx + w + sway, y, c);
    }
  };
  flame(24, 8, 9, FLAME[1]);
  flame(17, 18, 4, FLAME[1]);
  flame(31, 16, 4, FLAME[1]);
  flame(24, 15, 6, FLAME[2]);
  flame(24, 23, 4, FLAME[3]);
  flame(24, 30, 2, PALE);
  return toSprite('tile.square_fire', GROUP, [24, 40], { base: outlined(im) });
}

/** The city's gate as it stands at a well: two painted posts, a beam of bells and a hanging cloth. */
function cityGate(): SpriteDef {
  const im = new Img(48, 56);
  for (const x of [3, 40]) {
    im.rect(x, 8, x + 4, 53, WOOD[1]);
    im.rect(x, 8, x + 1, 53, WOOD[2]);
    for (let y = 12; y < 52; y += 8) im.rect(x, y, x + 4, y + 2, FLAME[(y >> 3) % 2 ? 1 : 2]);
    im.rect(x - 1, 4, x + 5, 8, STRAW[2]);
    im.rect(x, 2, x + 4, 4, STRAW[3]);
  }
  im.rect(2, 10, 45, 13, WOOD[0]);
  im.rect(2, 10, 45, 10, WOOD[2]);
  for (let x = 9; x < 39; x += 6) {
    im.rect(x, 14, x + 2, 16, STRAW[2]);
    im.set(x + 1, 17, STRAW[1]);
  }
  for (let x = 10; x < 38; x++) {
    const h = 5 + Math.round(Math.abs(x - 24) * 0.5);
    im.rect(x, 18, x, 18 + h, x % 6 < 3 ? VIOLET[1] : VIOLET[2]);
    im.set(x, 18 + h, STRAW[2]);
  }
  return toSprite('prop.mirage_gate', GROUP, [24, 53], { base: outlined(im) });
}

/** Smoke going straight up in still air, seen a long way off: a column in three pieces that sway. */
function smoke(v: number): SpriteDef {
  const im = new Img(32, 128);
  const r = rng(2090);
  for (let y = 0; y < 128; y++) {
    const k = 1 - y / 128;
    const w = 2 + Math.round(k * 9);
    const cx = 16 + Math.round(Math.sin(y * 0.09 + v * 2.1) * k * 4);
    for (let x = cx - w; x <= cx + w; x++) {
      const edge = Math.abs(x - cx) / w;
      if (r() < 0.95 - edge * 0.55 - k * 0.35) im.set(x, y, edge < 0.4 ? STONE[3] : STONE[2]);
    }
  }
  return toSprite(`fx.camp_smoke_${v}`, GROUP, [16, 126], { base: im });
}

/** A stone well with a windlass, two tiles wide. What a mirage shows is the same picture. */
function well(id: string): SpriteDef {
  const im = new Img(32, 36);
  shadedEllipse(im, 16, 26, 13, 7, BONE);
  shadedEllipse(im, 16, 24, 9, 4, [WATER[0], WATER[0], WATER[1], WATER[2]]);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI;
    const x = Math.round(16 + Math.cos(a) * 12);
    im.rect(x, 27 + Math.round(Math.sin(a) * 5), x, 30 + Math.round(Math.sin(a) * 3), BONE[0]);
  }
  for (const x of [4, 26]) {
    im.rect(x, 4, x + 1, 25, WOOD[1]);
    im.set(x, 4, WOOD[2]);
  }
  im.rect(3, 6, 28, 8, WOOD[1]);
  im.rect(3, 6, 28, 6, WOOD[2]);
  im.rect(12, 5, 19, 9, WOOD[0]);
  im.rect(15, 9, 15, 17, STRAW[1]);
  im.rect(13, 17, 17, 20, WOOD[2]);
  im.rect(13, 17, 17, 17, METAL[2]);
  return toSprite(id, GROUP, [16, 32], { base: outlined(im) });
}

/**
 * What isn't there: a well, a chest, somebody walking and a stand of palms by water. The bake gives
 * none of them a shadow, which is how to tell.
 */
function mirages(): SpriteDef[] {
  const chest = new Img(16, 16);
  chest.rect(1, 5, 14, 13, WOOD[1]);
  chest.rect(1, 4, 14, 7, WOOD[2]);
  chest.rect(2, 3, 13, 4, WOOD[2]);
  for (const x of [1, 7, 8, 14]) chest.rect(x, 4, x, 13, STRAW[1]);
  chest.rect(1, 8, 14, 8, WOOD[0]);
  chest.rect(7, 8, 8, 10, STRAW[2]);
  const walker = new Img(16, 26);
  for (let y = 9; y < 25; y++) {
    const w = 3 + Math.round((y - 9) * 0.2);
    walker.rect(8 - w, y, 7 + w, y, WATER[1]);
    walker.rect(8 - w, y, 9 - w, y, WATER[2]);
  }
  walker.rect(4, 2, 11, 9, WATER[1]);
  walker.rect(5, 1, 10, 2, WATER[2]);
  walker.rect(6, 5, 9, 8, SAND[1]);
  walker.set(6, 6, DARK);
  walker.set(9, 6, DARK);
  walker.rect(13, 4, 13, 24, WOOD[1]);
  const palms = new Img(48, 40);
  shadedEllipse(palms, 24, 33, 19, 5, [WATER[1], WATER[2], WATER[2], WATER[3]]);
  for (const [px, top, lean] of [
    [14, 12, -1],
    [31, 8, 1],
  ] as const) {
    for (let y = top; y < 32; y++) {
      const x = px + Math.round((lean * (32 - y)) / 8);
      palms.rect(x, y, x + 1, y, y % 3 === 0 ? WOOD[0] : WOOD[1]);
    }
    const hx = px + Math.round((lean * (32 - top)) / 8);
    for (const [dx, dy] of [
      [-9, 3],
      [9, 3],
      [-7, -3],
      [7, -3],
      [-4, 7],
      [5, 7],
    ] as const)
      for (let i = 0; i <= 9; i++) {
        const x = Math.round(hx + (dx * i) / 9);
        const y = Math.round(top + (dy * i) / 9 + Math.sin((i / 9) * Math.PI) * -2);
        palms.rect(x, y, x + 1, y + (i > 5 ? 2 : 1), i % 3 === 0 ? LEAF[2] : LEAF[1]);
      }
  }
  return [
    well('prop.mirage_well'),
    toSprite('prop.mirage_chest', GROUP, [8, 14], { base: outlined(chest) }),
    toSprite('prop.mirage_traveler', GROUP, [8, 24], { base: outlined(walker) }),
    toSprite('prop.mirage_palms', GROUP, [24, 36], { base: outlined(palms) }),
  ];
}

// ---- The other settlements

/** A wall of cut salt blocks, plain, with a window or a door, and its flat top. */
function saltWall(kind: 'plain' | 'window' | 'door' | 'top'): SpriteDef {
  const tones: Tones4 = [18, 19, 31, PALE];
  const im = fill(tones[2]);
  layCourses(im, rng(2100), tones, [5, 5, 6], 0, 0.3);
  if (kind === 'window') windowIn(im, 5, 3, 10, 10, WATER, WOOD);
  if (kind === 'door') {
    im.rect(3, 2, 12, 15, WOOD[0]);
    im.rect(4, 3, 11, 15, FLAME[1]);
    for (const x of [6, 9]) im.rect(x, 3, x, 15, FLAME[0]);
    im.rect(4, 3, 11, 3, FLAME[2]);
  }
  if (kind === 'top') {
    im.rect(0, 0, 15, 10, STRAW[1]);
    for (let x = 0; x < 16; x += 2) im.rect(x, 0, x, 10, STRAW[2]);
    im.rect(0, 11, 15, 12, WOOD[0]);
  }
  return mark(`tile.wall_salt${kind === 'plain' ? '' : `_${kind}`}`, im);
}

/** A front cut into the shade cliff: rock with a carved door, or a lamp-lit window. */
function cliffFront(kind: 'door' | 'window'): SpriteDef {
  const r = rng(2110);
  const im = fill(RED[1]);
  for (let y = 0; y < 16; y += 4)
    for (let x = 0; x < 16; x++) if (r() < 0.4) im.set(x, y, RED[r() < 0.5 ? 0 : 2]);
  if (kind === 'door') {
    im.rect(2, 1, 13, 15, SAND[1]);
    im.rect(3, 2, 12, 15, SAND[0]);
    im.rect(4, 3, 11, 15, DARK);
    for (const x of [4, 7, 10]) im.rect(x, 3, x + 1, 12, WATER[x === 7 ? 2 : 1]);
    im.rect(4, 13, 11, 13, STRAW[2]);
  } else {
    im.rect(4, 4, 11, 12, SAND[0]);
    im.rect(5, 5, 10, 11, STRAW[1]);
    im.rect(6, 5, 9, 9, STRAW[3]);
    im.rect(7, 5, 8, 11, SAND[0]);
    im.rect(5, 8, 10, 8, SAND[0]);
    im.rect(3, 13, 12, 13, SAND[2]);
  }
  return mark(`tile.cliff_${kind}`, im);
}

/** The Folded Map's hall: a round tower of red stone under a brass dome with a slot for the sky. */
function mapDome(): SpriteDef {
  const im = new Img(80, 96);
  im.rect(8, 46, 71, 92, RED[2]);
  im.rect(8, 46, 26, 92, RED[3]);
  im.rect(58, 46, 71, 92, RED[1]);
  for (let y = 52; y < 92; y += 7) im.rect(8, y, 71, y, RED[1]);
  shadedEllipse(im, 40, 44, 35, 34, STRAW);
  im.rect(0, 47, 79, 60, RED[2]);
  im.rect(4, 46, 75, 49, SAND[2]);
  im.rect(4, 49, 75, 50, RED[0]);
  for (let y = 50; y < 61; y++) {
    im.rect(0, y, 7, y, RED[2]);
    im.rect(72, y, 79, y, RED[1]);
  }
  // The slot, open, and the glass that looks out of it.
  for (let y = 10; y < 45; y++) {
    const w = 4;
    im.rect(44 - w, y, 44 + w, y, WATER[0]);
  }
  im.rect(38, 22, 55, 28, STRAW[0]);
  im.rect(38, 22, 55, 23, STRAW[3]);
  im.rect(54, 20, 58, 30, METAL[3]);
  // A door with a folded sheet over it.
  im.rect(32, 68, 47, 92, SAND[0]);
  im.rect(34, 70, 45, 92, DARK);
  for (let k = 0; k < 4; k++) im.rect(31 + k * 4, 61 + (k % 2), 34 + k * 4, 66 + (k % 2), PALE);
  for (const x of [16, 60]) {
    im.rect(x, 70, x + 5, 80, DARK);
    im.rect(x + 1, 71, x + 4, 79, STRAW[2]);
  }
  return toSprite('tile.map_dome', GROUP, [40, 93], { base: outlined(im) });
}

// ---- The buried city

/** Its walls, half in the sand: dressed bone-colored blocks, a carved course, and a broken top. */
function oldWall(kind: 'plain' | 'carved' | 'top'): SpriteDef {
  const im = fill(BONE[1]);
  const r = rng(2120 + (kind === 'carved' ? 1 : 0));
  layCourses(im, r, [SOOT, 2, 19, PALE], [5, 5, 6], 0, 0.25);
  if (kind === 'carved') {
    im.rect(0, 4, 15, 11, BONE[2]);
    im.rect(0, 4, 15, 4, PALE);
    im.rect(0, 11, 15, 11, SOOT);
    for (const [x, h] of [
      [1, 4],
      [4, 2],
      [7, 5],
      [10, 3],
      [13, 4],
    ] as const)
      im.rect(x, 6, x, 5 + h, SOOT);
    im.rect(4, 9, 5, 9, SOOT);
    im.rect(10, 6, 11, 6, SOOT);
  }
  if (kind === 'top') {
    for (let x = 0; x < 16; x++) {
      const d = 3 + Math.floor(r() * 5);
      im.rect(x, 0, x, d, SAND[2]);
      im.set(x, d + 1, SAND[1]);
    }
  }
  return mark(`tile.old_wall${kind === 'plain' ? '' : `_${kind}`}`, im);
}

/** A column of the city, standing, or snapped off with its drum beside it. */
function column(broken: boolean): SpriteDef {
  const im = new Img(16, broken ? 24 : 48);
  const foot = im.h - 3;
  const top = broken ? 8 : 3;
  for (let y = top; y <= foot; y++) {
    im.rect(4, y, 11, y, BONE[2]);
    im.rect(4, y, 5, y, PALE);
    im.rect(10, y, 11, y, BONE[1]);
    im.set(7, y, BONE[1]);
    im.set(9, y, BONE[1]);
  }
  if (broken) {
    im.rect(4, 8, 7, 9, SAND[2]);
    im.set(8, 8, null);
  } else {
    im.rect(2, 1, 13, 3, PALE);
    im.rect(2, 4, 13, 5, BONE[1]);
  }
  im.rect(2, foot - 2, 13, foot, BONE[1]);
  im.rect(1, foot, 14, foot + 1, SAND[1]);
  return toSprite(broken ? 'tile.old_column_broken' : 'tile.old_column', GROUP, [8, im.h - 2], {
    base: outlined(im),
  });
}

/** Tall jars, sealed, and one on its side. */
function jars(): SpriteDef[] {
  const jar = (im: Img, x: number, y: number, w: number, h: number, t: Tones4): void => {
    shadedEllipse(im, x, y + h / 2, w, h / 2, t);
    im.rect(x - 2, y - 2, x + 1, y, t[1]);
    im.rect(x - 3, y - 3, x + 2, y - 2, t[3]);
  };
  const a = new Img(16, 16);
  jar(a, 5, 5, 4, 9, RED);
  jar(a, 11, 7, 3.4, 7, SAND);
  const b = new Img(16, 16);
  shadedEllipse(b, 7, 11, 6, 3.4, RED);
  b.rect(13, 9, 14, 13, RED[0]);
  b.rect(1, 13, 14, 14, SAND[1]);
  return [prop('tile.old_jars', a), prop('tile.jar_fallen', b)];
}

/** The top of a tower with the rest of it under the sand: arches, a cornice and a cracked cap. */
function buriedTower(): SpriteDef {
  const im = new Img(64, 112);
  for (let y = 26; y < 108; y++) {
    im.rect(10, y, 53, y, BONE[1]);
    im.rect(10, y, 22, y, BONE[2]);
    im.rect(10, y, 12, y, PALE);
    im.rect(46, y, 53, y, SOOT);
    if (y % 9 === 0) im.rect(10, y, 53, y, SOOT);
  }
  im.rect(6, 22, 57, 27, BONE[2]);
  im.rect(6, 22, 57, 23, PALE);
  im.rect(6, 27, 57, 28, SOOT);
  shadedEllipse(im, 32, 21, 22, 17, [SOOT, BONE[1], BONE[2], PALE]);
  im.rect(8, 22, 55, 24, BONE[2]);
  im.rect(31, 1, 33, 8, STRAW[2]);
  for (const [x, y] of [
    [16, 38],
    [28, 38],
    [40, 38],
    [16, 66],
    [28, 66],
    [40, 66],
  ] as const) {
    im.rect(x, y + 3, x + 7, y + 18, DARK);
    im.rect(x + 1, y + 1, x + 6, y + 3, DARK);
    im.rect(x, y + 19, x + 7, y + 19, PALE);
  }
  for (let x = 6; x < 58; x++) {
    const h = 8 + Math.round(Math.sin(x * 0.16) * 4 + (x / 58) * 6);
    im.rect(x, 109 - h, x, 109, SAND[2]);
    im.set(x, 109 - h, SAND[3]);
  }
  return toSprite('tile.buried_tower', GROUP, [32, 108], { base: outlined(im) });
}

// ---- The dungeons' fronts

/** The Burning Glass: an iron tower of rings, each holding a lens, the sun caught in the top one. */
function burningGlass(): SpriteDef {
  const im = new Img(64, 160);
  for (let y = 34; y < 156; y++) {
    const w = 9 + Math.round(((y - 34) / 122) * 16);
    im.rect(32 - w, y, 32 - w + 2, y, METAL[1]);
    im.rect(32 + w - 2, y, 32 + w, y, METAL[0]);
    if (y % 22 < 2) im.rect(32 - w, y, 32 + w, y, METAL[1]);
    // The lattice.
    const k = y % 22;
    const x = Math.round((k / 22) * w * 2);
    im.rect(32 - w + x, y, 32 - w + x + 1, y, SOOT);
    im.rect(32 + w - x - 1, y, 32 + w - x, y, SOOT);
  }
  for (const [y, r] of [
    [62, 9],
    [92, 12],
    [124, 15],
  ] as const) {
    shadedEllipse(im, 32, y, r, r * 0.6, [METAL[1], METAL[2], METAL[3], PALE]);
    shadedEllipse(im, 32, y, r - 3, r * 0.6 - 2, [VIOLET[2], VIOLET[3], WATER[3], PALE]);
  }
  shadedEllipse(im, 32, 20, 19, 17, [STRAW[0], STRAW[1], STRAW[1], STRAW[2]]);
  shadedEllipse(im, 32, 20, 15, 13, [FLAME[2], FLAME[3], STRAW[3], PALE]);
  im.rect(24, 14, 30, 16, PALE);
  im.rect(24, 138, 39, 156, DARK);
  im.rect(24, 137, 39, 138, METAL[2]);
  return toSprite('tile.burning_glass', GROUP, [32, 157], { base: outlined(im) });
}

/** The House of Rules: a low hall front with a sign over its one door, and more signs than that. */
function rulesHall(): SpriteDef {
  const im = new Img(96, 64);
  layCourses(im, rng(2130), [SOOT, 2, 19, PALE], [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 4], 0, 0.25);
  for (let x = 0; x < 96; x++) {
    const rise = Math.round(14 * (1 - Math.abs(x - 47.5) / 48));
    for (let y = 0; y < 16 - rise; y++) im.set(x, y, null);
    im.rect(x, 16 - rise, x, 18 - rise, PALE);
  }
  im.rect(0, 18, 95, 20, BONE[2]);
  im.rect(0, 21, 95, 21, SOOT);
  for (const x of [6, 22, 68, 84]) {
    im.rect(x, 22, x + 6, 61, BONE[2]);
    im.rect(x, 22, x + 1, 61, PALE);
    im.rect(x + 6, 22, x + 6, 61, SOOT);
  }
  im.rect(38, 30, 57, 63, SOOT);
  im.rect(40, 32, 55, 63, DARK);
  im.rect(36, 23, 59, 29, WOOD[1]);
  im.rect(36, 23, 59, 23, WOOD[3]);
  for (const [x, w] of [
    [39, 5],
    [46, 3],
    [51, 6],
  ] as const)
    im.rect(x, 26, x + w - 1, 26, PALE);
  for (const [x, y] of [
    [31, 36],
    [61, 42],
    [15, 46],
  ] as const) {
    im.rect(x, y, x + 5, y + 5, WOOD[2]);
    im.rect(x + 1, y + 2, x + 4, y + 2, DARK);
  }
  return toSprite('tile.rules_hall', GROUP, [48, 61], { base: outlined(im) });
}

/** The Hourglass: two great bulbs in a brass frame, the lower one half full. */
function hourglass(): SpriteDef {
  const im = new Img(64, 88);
  for (const x of [6, 53]) {
    im.rect(x, 6, x + 4, 82, STRAW[1]);
    im.rect(x, 6, x + 1, 82, STRAW[3]);
    im.rect(x + 4, 6, x + 4, 82, STRAW[0]);
  }
  for (const y of [2, 80]) {
    im.rect(3, y, 60, y + 5, STRAW[1]);
    im.rect(3, y, 60, y + 1, STRAW[3]);
    im.rect(3, y + 5, 60, y + 5, STRAW[0]);
  }
  for (let y = 8; y < 80; y++) {
    const d = Math.abs(y - 44) / 36;
    const w = Math.round(3 + Math.sin(Math.min(1, d * 1.2) * Math.PI * 0.5) * 16);
    im.rect(32 - w, y, 31 + w, y, METAL[2]);
    im.rect(32 - w, y, 32 - w + 2, y, METAL[3]);
    im.rect(31 + w - 1, y, 31 + w, y, METAL[1]);
    const sand = y > 58 || (y > 24 && y < 44);
    if (sand && w > 3)
      im.rect(32 - w + 3, y, 31 + w - 2, y, y === 59 || y === 25 ? SAND[3] : SAND[2]);
    if (y >= 40 && y < 60) im.rect(31, y, 32, y, SAND[3]);
  }
  im.rect(24, 66, 39, 85, DARK);
  im.rect(24, 65, 39, 66, STRAW[2]);
  return toSprite('tile.hourglass_front', GROUP, [32, 85], { base: outlined(im) });
}

/** The Mirror Stair's door: an arch with a glass wall down its middle, and a stair on either side. */
function mirrorGate(): SpriteDef {
  const im = new Img(64, 64);
  layCourses(im, rng(2140), RED, [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 4], 0, 0.35);
  for (let y = 12; y < 64; y++) {
    const w = y < 28 ? Math.round(Math.sqrt(1 - ((28 - y) / 16) ** 2) * 22) : 22;
    im.rect(32 - w, y, 31 + w, y, DARK);
  }
  im.rect(8, 28, 9, 63, SAND[2]);
  im.rect(54, 28, 55, 63, SAND[2]);
  for (let k = 0; k < 6; k++) {
    im.rect(12, 60 - k * 6, 29 - k, 62 - k * 6, RED[k < 3 ? 2 : 1]);
    im.rect(34 + k, 60 - k * 6, 51, 62 - k * 6, STONE[k < 3 ? 2 : 1]);
  }
  im.rect(30, 14, 33, 63, METAL[3]);
  im.rect(30, 14, 30, 63, PALE);
  im.rect(33, 14, 33, 63, VIOLET[3]);
  im.rect(22, 2, 41, 9, SAND[2]);
  im.rect(24, 4, 30, 7, STRAW[2]);
  im.rect(33, 4, 39, 7, METAL[3]);
  return toSprite('tile.mirror_gate', GROUP, [32, 61], { base: outlined(im) });
}

/** A gate with no handle, covered in small writing. */
function readGate(): SpriteDef {
  const im = new Img(32, 40);
  im.rect(0, 0, 31, 39, RED[1]);
  im.rect(3, 3, 28, 39, BONE[1]);
  im.rect(3, 3, 28, 4, PALE);
  im.rect(15, 5, 16, 39, SOOT);
  for (let y = 8; y < 36; y += 4)
    for (const x of [6, 19]) im.rect(x, y, x + 3 + ((y * 7 + x) % 5), y, SOOT);
  return toSprite('tile.read_gate', GROUP, [16, 37], { base: outlined(im) });
}

// ---- Small things

function smallProps(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return prop(id, im);
  };
  const sheet = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return mark(id, im);
  };
  return [
    draw('tile.salt_stack', (im) => {
      for (const [x, y] of [
        [1, 9],
        [8, 9],
        [4, 4],
      ] as const) {
        im.rect(x, y, x + 6, y + 5, METAL[3]);
        im.rect(x, y, x + 6, y, PALE);
        im.rect(x + 6, y, x + 6, y + 5, STONE[2]);
        im.rect(x, y + 5, x + 6, y + 5, STONE[3]);
      }
    }),
    draw('tile.salt_saw', (im) => {
      im.rect(1, 9, 14, 13, METAL[3]);
      im.rect(1, 9, 14, 9, PALE);
      im.rect(7, 3, 8, 12, METAL[1]);
      im.rect(4, 2, 11, 3, WOOD[2]);
    }),
    draw('tile.camel_saddle', (im) => {
      im.rect(2, 9, 13, 10, WOOD[1]);
      for (const x of [3, 12]) im.rect(x, 10, x, 14, WOOD[0]);
      shadedEllipse(im, 8, 6, 5, 3, FLAME);
      im.rect(4, 8, 11, 8, STRAW[2]);
    }),
    draw('tile.water_jars', (im) => {
      for (const [x, y] of [
        [4, 8],
        [11, 8],
        [8, 5],
      ] as const) {
        shadedEllipse(im, x, y + 3, 3, 3.4, SAND);
        im.rect(x - 1, y - 1, x + 1, y, RED[1]);
        im.set(x, y - 1, WATER[2]);
      }
    }),
    draw('tile.lamp_row', (im) => {
      im.rect(0, 2, 15, 2, WOOD[0]);
      im.rect(1, 2, 1, 14, WOOD[1]);
      im.rect(14, 2, 14, 14, WOOD[1]);
      for (const [x, c] of [
        [4, FLAME[2]],
        [7, WATER[2]],
        [10, STRAW[2]],
      ] as const) {
        im.rect(x, 3, x + 1, 3, SOOT);
        im.rect(x - 1, 4, x + 2, 7, c);
        im.rect(x, 5, x + 1, 6, PALE);
      }
    }),
    draw('tile.night_lamp', (im) => {
      im.rect(7, 6, 8, 14, METAL[0]);
      im.rect(5, 1, 10, 6, STRAW[1]);
      im.rect(6, 2, 9, 5, STRAW[3]);
      im.rect(7, 3, 8, 4, PALE);
      im.rect(5, 14, 10, 14, METAL[1]);
    }),
    draw('tile.map_table', (im) => {
      im.rect(1, 5, 14, 10, WOOD[2]);
      im.rect(2, 4, 13, 9, PALE);
      im.rect(4, 5, 8, 6, SAND[1]);
      im.rect(9, 6, 11, 8, WATER[2]);
      im.rect(4, 8, 7, 8, FLAME[1]);
      im.rect(1, 10, 14, 10, WOOD[0]);
      for (const x of [2, 13]) im.rect(x, 11, x, 14, WOOD[1]);
    }),
    draw('tile.spice_stall', (im) => {
      im.rect(0, 1, 15, 4, FLAME[2]);
      for (let x = 0; x < 16; x += 4) im.rect(x, 1, x + 1, 4, PALE);
      im.rect(1, 8, 14, 12, WOOD[1]);
      for (const [x, c] of [
        [2, FLAME[1]],
        [6, STRAW[2]],
        [10, LEAF[1]],
      ] as const) {
        im.rect(x, 7, x + 3, 9, c);
        im.set(x + 1, 6, c);
      }
      for (const x of [1, 14]) im.rect(x, 4, x, 14, WOOD[0]);
    }),
    draw('tile.cushions', (im) => {
      shadedEllipse(im, 5, 11, 4, 2.6, ROSE);
      shadedEllipse(im, 11, 10, 4, 2.6, WATER);
      shadedEllipse(im, 8, 13, 4, 2.2, STRAW);
    }),
    sheet('tile.rug_red', (im) => {
      im.rect(0, 0, 15, 15, FLAME[0]);
      im.rect(1, 1, 14, 14, FLAME[1]);
      im.rect(3, 3, 12, 12, STRAW[1]);
      im.rect(4, 4, 11, 11, FLAME[0]);
      im.rect(6, 6, 9, 9, STRAW[2]);
    }),
    sheet('tile.rug_blue', (im) => {
      im.rect(0, 0, 15, 15, WATER[0]);
      im.rect(1, 1, 14, 14, WATER[1]);
      for (let k = 0; k < 16; k += 4) {
        im.rect(k, 7, k + 1, 8, PALE);
        im.rect(7, k, 8, k + 1, STRAW[2]);
      }
    }),
    draw('tile.star_board', (im) => {
      im.rect(1, 1, 14, 11, WATER[0]);
      for (const [x, y] of [
        [3, 3],
        [6, 5],
        [9, 3],
        [12, 7],
        [5, 9],
      ] as const)
        im.set(x, y, PALE);
      im.rect(0, 0, 15, 0, STRAW[2]);
      im.rect(3, 12, 4, 14, WOOD[0]);
      im.rect(11, 12, 12, 14, WOOD[0]);
    }),
    draw('tile.half_wheel', (im) => {
      shadedEllipse(im, 8, 10, 7, 7, WOOD);
      shadedEllipse(im, 8, 10, 4.6, 4.6, [SAND[1], SAND[1], SAND[2], SAND[2]]);
      im.rect(7, 4, 8, 14, WOOD[1]);
      im.rect(2, 10, 14, 10, WOOD[1]);
      im.rect(0, 12, 15, 15, SAND[2]);
      im.rect(1, 11, 14, 11, SAND[3]);
    }),
    // What a storm leaves: a hatch with its ring, swept clean, and the dark under it.
    toSprite('prop.sand_hatch', GROUP, ORIGIN_TILE, { closed: hatch(false), open: hatch(true) }),
    // A fennec's idea of a door.
    draw('tile.burrow', (im) => {
      shadedEllipse(im, 8, 9, 7, 5, SAND);
      shadedEllipse(im, 8, 10, 4, 3, [DARK, DARK, DARK, SOOT]);
    }),
    // An antlion's pit, seen from above: rings running down to a dark middle.
    toSprite('tile.sand_pit', GROUP, [16, 20], {
      base: (() => {
        const im = new Img(32, 28);
        shadedEllipse(im, 16, 14, 15, 12, [SAND[1], SAND[1], SAND[2], SAND[3]]);
        shadedEllipse(im, 16, 15, 11, 8.6, [SAND[0], SAND[0], SAND[1], SAND[1]]);
        shadedEllipse(im, 16, 16, 7, 5, [BARK[0], BARK[0], SAND[0], SAND[0]]);
        shadedEllipse(im, 16, 17, 3, 2, [DARK, DARK, DARK, DARK]);
        return im;
      })(),
    }),
  ];
}

/**
 * What its requests, quest lines and hidden quests stand on the land (POW-M9-07 part B): a pole with no
 * flag, a wheel sunk to the hub, a carved wall, prints, a peg's hole, a gauge stone, damp sand, a stone
 * of names, a wagon under a dune, a map mark, a spring, half a table, a chair, a full jar and a bell.
 */
function storyProps(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return prop(id, im);
  };
  const flat = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return mark(id, im);
  };
  return [
    draw('prop.gd_bare_pole', (im) => {
      im.rect(7, 1, 8, 13, WOOD[1]);
      im.rect(7, 1, 7, 13, WOOD[2]);
      im.rect(6, 2, 9, 2, STRAW[1]);
      im.rect(9, 3, 9, 5, STRAW[2]);
      im.rect(5, 13, 10, 14, SAND[2]);
    }),
    draw('prop.gd_stuck_wheel', (im) => {
      shadedEllipse(im, 8, 9, 6, 6, WOOD);
      shadedEllipse(im, 8, 9, 4, 4, SAND);
      im.rect(7, 3, 8, 14, WOOD[1]);
      im.rect(2, 8, 13, 9, WOOD[1]);
      im.rect(7, 8, 8, 9, METAL[2]);
      im.rect(1, 11, 14, 14, SAND[1]);
      im.rect(1, 11, 14, 11, SAND[2]);
    }),
    draw('prop.gd_carved_wall', (im) => {
      im.rect(1, 2, 14, 13, BONE[2]);
      im.rect(1, 2, 14, 3, BONE[3]);
      im.rect(1, 13, 14, 13, BONE[1]);
      for (const [x, y] of [
        [3, 5],
        [7, 5],
        [11, 5],
        [3, 9],
        [7, 9],
        [11, 9],
      ] as const) {
        im.rect(x, y, x + 2, y, BONE[1]);
        im.rect(x + ((x + y) & 1), y + 1, x + ((x + y) & 1), y + 2, BONE[1]);
      }
    }),
    flat('prop.gd_prints', (im) => {
      for (const [x, y] of [
        [3, 12],
        [7, 9],
        [5, 5],
        [10, 3],
      ] as const) {
        im.rect(x, y, x + 1, y + 1, SAND[0]);
        im.set(x - 1, y - 1, SAND[0]);
        im.set(x + 2, y - 1, SAND[0]);
      }
    }),
    draw('prop.gd_peg_hole', (im) => {
      for (const [x, y] of [
        [3, 11],
        [11, 11],
        [4, 7],
        [10, 7],
      ] as const)
        im.rect(x, y, x + 1, y + 1, STONE[2]);
      im.rect(6, 9, 9, 11, STONE[3]);
      im.rect(7, 10, 8, 10, DARK);
    }),
    draw('prop.gd_gauge', (im) => {
      im.rect(5, 2, 10, 14, BONE[2]);
      im.rect(5, 2, 10, 2, BONE[3]);
      im.rect(5, 3, 5, 14, BONE[3]);
      for (let y = 4; y < 14; y += 2) im.rect(7, y, y % 4 ? 8 : 9, y, WATER[0]);
      im.rect(6, 11, 10, 11, WATER[2]);
    }),
    flat('prop.gd_damp_sand', (im) => {
      shadedEllipse(im, 8, 9, 6, 4, BARK);
      im.rect(6, 8, 9, 9, BARK[1]);
      im.set(5, 7, WATER[2]);
      im.set(10, 10, WATER[2]);
    }),
    draw('prop.gd_name_stone', (im) => {
      im.rect(4, 3, 11, 14, BONE[2]);
      im.rect(5, 2, 10, 2, BONE[3]);
      im.rect(4, 3, 4, 14, BONE[3]);
      for (let y = 5; y < 13; y += 2) im.rect(6, y, y === 7 ? 8 : 9, y, BONE[1]);
      im.rect(3, 13, 12, 14, SAND[1]);
    }),
    draw('prop.gd_wagon_tip', (im) => {
      shadedEllipse(im, 8, 11, 7, 3, SAND);
      im.rect(6, 4, 10, 9, WOOD[1]);
      im.rect(6, 4, 10, 4, WOOD[3]);
      im.rect(7, 2, 7, 4, FLAME[2]);
      im.rect(5, 9, 11, 10, SAND[2]);
    }),
    draw('prop.gd_wagon_side', (im) => {
      im.rect(1, 3, 14, 11, FLAME[1]);
      im.rect(1, 3, 14, 3, FLAME[3]);
      im.rect(5, 5, 9, 8, WOOD[0]);
      im.rect(6, 6, 6, 7, STRAW[3]);
      im.rect(1, 10, 14, 11, WOOD[1]);
      im.rect(0, 12, 15, 14, SAND[1]);
      im.rect(0, 12, 15, 12, SAND[2]);
    }),
    draw('prop.gd_wagon_board', (im) => {
      im.rect(2, 4, 13, 11, WOOD[2]);
      im.rect(2, 4, 13, 4, WOOD[3]);
      for (let y = 6; y < 11; y += 2) im.rect(4, y, y === 8 ? 9 : 11, y, STRAW[3]);
      im.rect(1, 11, 14, 14, SAND[1]);
    }),
    draw('prop.gd_map_mark', (im) => {
      im.rect(6, 6, 10, 13, STONE[2]);
      im.rect(5, 9, 11, 13, STONE[1]);
      im.rect(6, 6, 10, 6, STONE[3]);
      im.rect(4, 13, 12, 14, STONE[0]);
      im.rect(7, 1, 7, 6, METAL[2]);
      im.rect(8, 1, 11, 3, WATER[2]);
    }),
    draw('prop.gd_spring', (im) => {
      shadedEllipse(im, 8, 9, 6, 4, STONE);
      shadedEllipse(im, 8, 9, 4, 2, WATER);
      im.set(6, 8, PALE);
      im.set(9, 9, PALE);
      im.rect(2, 5, 3, 8, LEAF[2]);
      im.rect(12, 4, 13, 7, LEAF[1]);
    }),
    draw('prop.gd_low_table', (im) => {
      im.rect(1, 6, 14, 10, WOOD[2]);
      im.rect(1, 6, 14, 6, WOOD[3]);
      im.rect(2, 11, 3, 13, WOOD[0]);
      im.rect(12, 11, 13, 13, WOOD[0]);
      im.rect(5, 6, 10, 10, ROSE[1]);
      im.rect(7, 4, 8, 7, STRAW[3]);
    }),
    draw('prop.gd_chair', (im) => {
      im.rect(4, 1, 5, 9, WOOD[2]);
      im.rect(4, 1, 11, 2, WOOD[3]);
      im.rect(6, 3, 10, 7, WATER[1]);
      im.rect(4, 8, 12, 9, WOOD[2]);
      im.rect(4, 8, 12, 8, WOOD[3]);
      im.rect(4, 10, 5, 14, WOOD[1]);
      im.rect(11, 10, 12, 14, WOOD[1]);
    }),
    draw('prop.gd_full_jar', (im) => {
      shadedEllipse(im, 8, 10, 4, 4, RED);
      im.rect(6, 4, 9, 6, RED[2]);
      im.rect(5, 3, 10, 4, RED[3]);
      im.rect(6, 3, 9, 3, WATER[3]);
    }),
    draw('prop.gd_camel_bell', (im) => {
      im.rect(3, 1, 4, 14, WOOD[1]);
      im.rect(3, 1, 10, 2, WOOD[2]);
      im.rect(8, 3, 9, 3, STRAW[0]);
      im.rect(6, 4, 11, 9, STRAW[1]);
      im.rect(6, 4, 7, 9, STRAW[2]);
      im.rect(5, 9, 12, 9, STRAW[2]);
      im.rect(8, 10, 9, 11, METAL[1]);
    }),
  ];
}

/** What stands on the sky line and what the rules draw: a sun glint, ripples of a ring, a mirage's shimmer. */
function fx(): SpriteDef[] {
  const glint = (v: number): SpriteDef => {
    const im = new Img(9, 9);
    const n = v === 0 ? 4 : 2;
    im.rect(4 - n, 4, 4 + n, 4, PALE);
    im.rect(4, 4 - n, 4, 4 + n, PALE);
    im.rect(3, 3, 5, 5, STRAW[3]);
    im.set(4, 4, PALE);
    return toSprite(`fx.sun_glint_${v}`, GROUP, [4, 4], { base: im });
  };
  return [glint(0), glint(1)];
}

/** Every sprite of the Glass Desert's own art. */
export function glassDesertSprites(): SpriteDef[] {
  const two = (f: (v: number) => SpriteDef): SpriteDef[] => [f(0), f(1)];
  return [
    ...two(dune),
    ...two(drove),
    ...two(glass),
    ...two(saltPan),
    ...two(redFloor),
    ...two(paving),
    ...two(mats),
    redCliff(false),
    redCliff(true),
    campMark(),
    solidSide(),
    ...two(redRock),
    ...ironpalm(0),
    ...ironpalm(1),
    ...two(cactus),
    ...two(glassSpire),
    ...sandMarks(),
    sandBank(),
    droverPole(),
    ...sail(0),
    ...sail(1),
    ...WAGONS.map(([id, cloth, box, sign]) => wagon(`tile.wagon_${id}`, cloth, box, sign)),
    // The wagons that stand round the gate at a well, drawn as fixtures: they come and go with the city.
    wagon('prop.mirage_wagon_0', [20, 21, 22, 23], WOOD, FLAME[1]),
    wagon('prop.mirage_wagon_1', [12, 13, 14, 15], BARK, WATER[1]),
    silkTent(0),
    silkTent(1),
    innTent(),
    squareFire(),
    cityGate(),
    smoke(0),
    smoke(1),
    smoke(2),
    well('prop.gd_well'),
    ...mirages(),
    saltWall('plain'),
    saltWall('window'),
    saltWall('door'),
    saltWall('top'),
    cliffFront('door'),
    cliffFront('window'),
    mapDome(),
    oldWall('plain'),
    oldWall('carved'),
    oldWall('top'),
    column(false),
    column(true),
    ...jars(),
    buriedTower(),
    burningGlass(),
    rulesHall(),
    hourglass(),
    mirrorGate(),
    readGate(),
    ...smallProps(),
    ...storyProps(),
    ...fx(),
  ];
}
