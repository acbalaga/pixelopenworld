import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, type Tones4, toSprite } from './img';
import { fill, scatter, wrap } from './groundKit';

/*
 * The Unwritten's own art (POW-M11-02, design/17): grass taller than whoever walks in it, a wood turned to
 * stone, black rock out of the snow, red pillars, orange mud. The rest of its ground is the Continent's. In
 * the `region-10` atlas. Seeded like the other generators, so the same code is the same art. Light from the
 * top left.
 */

const GROUP = 'region-10' as const;
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const LEAF: Tones4 = [8, 9, 10, 11];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const STRAW: Tones4 = [44, 45, 46, 47];
/** Black rock: near black, with cold light on it. */
const BLACK: Tones4 = [DARK, 16, 28, 17];
/** Canyon rock, dark red to orange. */
const RED: Tones4 = [32, 33, 5, 6];
/** Hot mud: rust to orange. */
const MUD: Tones4 = [33, 5, 6, 22];
/** Grass gone to seed. */
const REED: Tones4 = [9, 10, 45, 46];
const ORIGIN_TILE = [8, 14] as const;

const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
const prop = (id: string, im: Img): SpriteDef => mark(id, outlined(im));
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

/** Orange mud, cracked where it has dried and glossy where it has not. */
function orangeMud(v: number): SpriteDef {
  const r = rng(2400 + v);
  const im = fill(MUD[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.3) {
      const w = 3 + Math.floor(r() * 3);
      for (let i = 0; i < w; i++) wrap(im, x + i, y, MUD[2]);
      for (let i = 1; i < w; i++) wrap(im, x + i, y + 1, MUD[0]);
    } else if (k < 0.5) {
      wrap(im, x, y, MUD[0]);
      wrap(im, x + 1, y + 1, MUD[0]);
      wrap(im, x + 2, y + 1, MUD[0]);
    } else if (k < 0.58) wrap(im, x, y, MUD[3]);
  }
  return ground(`tile.orangemud_${v}`, im);
}

/** A stand of grass half as tall again as a person, seed heads and all. No outline: it is one field. */
function longGrass(v: number): SpriteDef {
  const r = rng(2410 + v);
  const im = new Img(16, 28);
  for (let k = 0; k < 13; k++) {
    const x0 = Math.floor(((k + 0.2 + r() * 0.6) * 16) / 13);
    const top = 2 + Math.floor(r() * 9);
    const lean = (r() - 0.35) * 4;
    const tone = r();
    const base = tone < 0.34 ? LEAF[1] : tone < 0.75 ? LEAF[2] : STRAW[1];
    for (let y = 26; y >= top; y--) {
      const t = (26 - y) / (26 - top);
      const x = Math.round(x0 + lean * t * t);
      im.set(x, y, y > 23 && k % 3 === 0 ? LEAF[0] : y > 16 ? LEAF[1] : base);
    }
    const hx = Math.round(x0 + lean);
    if (tone > 0.45) {
      im.rect(hx, top - 1, hx, top + 2, REED[3]);
      im.set(hx + 1, top + 1, REED[2]);
    }
  }
  return toSprite(`tile.long_grass_${v}`, GROUP, [8, 26], { base: im });
}

/** The trunk of a tree that has been stone for a very long time, broken off or going up out of sight. */
function stoneTrunk(v: number): SpriteDef {
  const r = rng(2420 + v);
  const h = v < 2 ? 34 : 26;
  const im = new Img(20, h);
  for (let y = v < 2 ? 1 : 4; y < h - 1; y++) {
    const flare = y > h - 7 ? y - (h - 7) : 0;
    const x0 = 5 - Math.floor(flare / 2);
    const x1 = 14 + Math.floor(flare / 2);
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      im.set(x, y, t < 0.18 ? STONE[2] : t < 0.34 ? STONE[3] : t < 0.7 ? STONE[1] : STONE[0]);
    }
  }
  // Bark, still to be read in the stone.
  for (const x of [7, 10, 13])
    for (let y = 3; y < h - 3; y++)
      if (r() < 0.62) im.set(x + (r() < 0.2 ? 1 : 0), y, x < 9 ? STONE[1] : STONE[0]);
  if (v === 2) {
    // A clean break, with its rings.
    shadedEllipse(im, 9.5, 5, 5, 2.6, [STONE[1], STONE[2], STONE[3], PALE]);
    im.rect(8, 5, 11, 5, STONE[1]);
    im.set(9, 4, STONE[1]);
  }
  return tall(v === 2 ? 'tile.stone_stump' : `tile.stone_trunk_${v}_trunk`, im);
}

/** A length of trunk lying where it fell. */
function stoneLog(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 7, 13, 13, STONE[1]);
  im.rect(2, 7, 13, 8, STONE[3]);
  im.rect(2, 9, 13, 9, STONE[2]);
  im.rect(2, 12, 13, 13, STONE[0]);
  shadedEllipse(im, 3, 10, 2.4, 3.4, [STONE[1], STONE[2], STONE[3], PALE]);
  im.set(3, 10, STONE[0]);
  im.rect(8, 10, 9, 11, STONE[0]);
  return prop('tile.stone_log', im);
}

/** A crown of stone boughs, bare but for flakes that were leaves. */
function stoneCrown(v: number): SpriteDef {
  const r = rng(2430 + v);
  const im = new Img(52, 56);
  const bough = (x: number, y: number, a: number, len: number, w: number): void => {
    let [px, py, turn] = [x, y, a];
    for (let i = 0; i < len; i++) {
      const at = [Math.round(px), Math.round(py)] as const;
      for (let j = 0; j < w; j++)
        im.set(at[0] + j, at[1], j === 0 ? STONE[3] : j < w - 1 ? STONE[2] : STONE[0]);
      im.set(at[0], at[1] + 1, STONE[1]);
      px += Math.cos(turn);
      py += Math.sin(turn) * 0.75;
      turn += (r() - 0.5) * 0.35;
      if (w > 1 && i > 3 && i % 5 === 0)
        bough(px, py, turn + (r() < 0.5 ? 0.9 : -0.9), Math.floor(len * 0.5), w - 1);
    }
    if (w === 1)
      for (let k = 0; k < 5; k++) {
        const fx = Math.round(px + (r() - 0.5) * 7);
        const fy = Math.round(py + (r() - 0.5) * 5);
        im.rect(fx, fy, fx + 1, fy, r() < 0.5 ? STONE[3] : STONE[2]);
        im.set(fx, fy + 1, STONE[1]);
      }
  };
  for (let k = 0; k < 7; k++)
    bough(25, 26, -Math.PI * (0.02 + (k / 6) * 0.96), 15 + (k % 3) * 2, 3);
  return toSprite(`tile.stone_trunk_${v}_canopy`, GROUP, [26, 54], { base: outlined(im) });
}

/** A tooth of black rock with snow on its lee. */
function blackRock(v: number): SpriteDef {
  const im = new Img(16, 18);
  if (v === 0) {
    for (let y = 2; y < 16; y++) {
      const half = 1.5 + (y - 2) * 0.42;
      for (let x = Math.ceil(7 - half); x <= 7 + half; x++)
        im.set(x, y, x < 7 - half * 0.3 ? BLACK[3] : x < 8 ? BLACK[2] : BLACK[1]);
    }
    im.rect(4, 8, 5, 8, METAL[2]);
    for (let x = 3; x < 13; x++) im.set(x, 15, x % 3 === 0 ? METAL[3] : PALE);
  } else {
    shadedEllipse(im, 7.5, 11, 6.2, 4.4, [DARK, 16, 28, 17]);
    im.rect(4, 7, 9, 7, PALE);
    im.rect(3, 8, 7, 8, METAL[3]);
    im.rect(9, 10, 10, 13, DARK);
  }
  return tall(`tile.black_rock_${v}`, im);
}

/** Rock in courses, and the top of it: black under snow on the fells, plain grey anywhere else. */
function cliff(name: 'black' | 'grey', top: boolean): SpriteDef {
  const r = rng(name === 'black' ? 2440 : 2441);
  const snowed = name === 'black';
  const t: Tones4 = snowed ? BLACK : [16, 17, 17, 18];
  const im = fill(t[1]);
  if (top) {
    for (const [x, y] of scatter(r, 3)) {
      const w = 3 + Math.floor(r() * 4);
      for (let i = 0; i < w; i++) {
        wrap(im, x + i, y, t[3]);
        wrap(im, x + i + 1, y + 1, t[0]);
      }
      if (snowed && r() < 0.5) wrap(im, x + 1, y - 1, METAL[2]);
    }
  } else {
    for (let x = 0; x < 16; x++) {
      const w = Math.round(Math.sin(x * 0.7) * 0.9);
      for (let y = 0; y < 16; y++) {
        const b = (y + w + 16) % 5;
        im.set(x, y, b === 0 ? t[0] : b === 1 ? t[3] : b < 4 ? t[2] : t[1]);
      }
      if (r() < 0.28) im.rect(x, 3 + Math.floor(r() * 5), x, 13, t[0]);
    }
    im.rect(0, 0, 15, 0, snowed ? METAL[3] : STONE[3]);
    for (let x = 0; x < 16; x++) if (snowed && r() < 0.6) im.set(x, 1, METAL[2]);
    im.rect(0, 15, 15, 15, DARK);
  }
  return mark(`tile.${name}_cliff${top ? '_top' : ''}`, im);
}

/** A pillar the wind left standing: bands of red on a thin foot. It throws a long shadow. */
function redPillar(v: number): SpriteDef {
  const h = v === 0 ? 46 : 34;
  const r = rng(2450 + v);
  const im = new Img(22, h);
  const bands = [RED[3], RED[2], RED[2], FLAME[1], RED[1], RED[2], RED[3], RED[1]];
  for (let y = 1; y < h - 1; y++) {
    const t = y / h;
    const half =
      t < 0.24 ? 6.5 + Math.sin(t * 13) * 1.6 : 4.2 + Math.max(0, t - 0.55) * 8 + (v === 1 ? 1 : 0);
    const cx = 10.5 + Math.sin(y * 0.16 + v) * 0.9;
    const band = bands[Math.floor((y + v * 3) / 3) % bands.length] as number;
    for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
      const k = (x - cx) / half;
      im.set(x, y, k > 0.55 ? RED[0] : k > 0.25 ? RED[1] : k < -0.7 ? RED[3] : band);
    }
  }
  for (let k = 0; k < 5; k++) {
    const y = 8 + Math.floor(r() * (h - 14));
    im.rect(9, y, 12, y, RED[0]);
  }
  return tall(`tile.red_pillar_${v}`, im);
}

/** A crust of orange round a hole that goes down, and the same with steam on its way up. */
function vent(): SpriteDef {
  const at = (on: boolean): Img => {
    const im = new Img(16, 16);
    shadedEllipse(im, 8, 10, 7, 4.5, MUD);
    im.rect(5, 9, 10, 11, on ? PALE : DARK);
    im.rect(6, 8, 9, 8, on ? PALE : SOOT);
    if (!on) im.rect(5, 12, 10, 12, MUD[3]);
    return outlined(im);
  };
  return toSprite('prop.far_vent', GROUP, ORIGIN_TILE, { up: at(false), down: at(true) });
}

/** Where the wind has been at the snow: a low scoured ridge, and a tail of it lifting when it blows. */
function windMark(): SpriteDef {
  const at = (on: boolean): Img => {
    const im = new Img(16, 16);
    for (const [y, x0, x1] of [
      [9, 3, 9],
      [11, 5, 13],
      [13, 2, 8],
    ] as const) {
      im.rect(x0, y, x1, y, METAL[3]);
      im.rect(x0 + 1, y + 1, x1 + 1, y + 1, METAL[2]);
    }
    if (on)
      for (const [x, y] of [
        [4, 6],
        [9, 5],
        [13, 7],
        [7, 3],
      ] as const)
        im.rect(x, y, x + 1, y, PALE);
    return im;
  };
  return toSprite('prop.far_wind', GROUP, ORIGIN_TILE, { up: at(false), down: at(true) });
}

/** A pot of mud on the boil: a ring, a pool, and a bubble in it. */
function mudPot(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 9, 6, 4, MUD);
  shadedEllipse(im, 8, 9, 4, 2.4, [SOOT, STONE[1], STONE[2], STONE[2]]);
  im.rect(7, 8, 8, 8, STONE[3]);
  im.set(10, 10, STONE[3]);
  im.set(6, 10, MUD[3]);
  return mark('tile.mud_pot', im);
}

/**
 * A tall stone somebody set leaning toward the nearest place to rest, and a line of three pebbles on the
 * ground before it that says the same (POW-M11-04). `dir` is a facing, north and then round by eighths.
 */
function leaning(dir: number): SpriteDef {
  const im = new Img(26, 30);
  const dx = [0, 5, 7, 5, 0, -5, -7, -5][dir] as number;
  const dy = [-1, -1, 0, 1, 1, 1, 0, -1][dir] as number;
  // Leaning back it stands tall and narrow at the top, and leaning out over its foot it is short and broad.
  const tall = 19 - dy * 4;
  const foot = 24;
  for (let k = 0; k <= tall; k++) {
    const t = k / tall;
    const cx = 12.5 + dx * t;
    const half = 4 + dy * t * 1.4 - (t > 0.86 ? 1.5 : 0);
    for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
      const u = (x - cx) / half;
      const lit = u < -0.35 ? STONE[3] : u < 0.3 ? STONE[2] : u < 0.75 ? STONE[1] : STONE[0];
      im.set(x, foot - k, k < 2 ? STONE[0] : lit);
    }
  }
  // A ring cut round it, two thirds of the way up.
  const r = Math.round(tall * 0.62);
  const rx = Math.round(12.5 + (dx * r) / tall);
  im.rect(rx - 3, foot - r, rx + 2, foot - r, STONE[0]);
  im.rect(rx - 3, foot - r - 1, rx + 1, foot - r - 1, PALE);
  const out = outlined(im);
  const step = [
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
  ][dir] as [number, number];
  for (let k = 0; k < 2; k++) {
    const x = 12 + step[0] * (7 + k * 4);
    const y = 24 + Math.round(step[1] * (3 + k * 2.4));
    if (out.get(x, y) === null) out.rect(x, y, x + 1, y + 1, PALE);
  }
  return toSprite(`tile.lean_${dir}`, GROUP, [13, 26], { base: out });
}

/** A Waystone on its side in two pieces, with nothing in it, and the same one mended and lit (POW-M11-06). */
function brokenStone(): SpriteDef {
  const GLOW: Tones4 = [24, 25, 26, 27];
  const broken = new Img(20, 34);
  shadedEllipse(broken, 9.5, 30, 8, 3, STONE);
  broken.rect(6, 20, 12, 29, STONE[1]);
  broken.rect(6, 20, 8, 29, STONE[2]);
  broken.rect(12, 21, 12, 29, STONE[0]);
  for (let x = 6; x <= 12; x++)
    broken.rect(x, 17 + ((x * 5) % 4), x, 20, x < 9 ? STONE[2] : STONE[1]);
  broken.rect(13, 27, 18, 31, STONE[1]);
  broken.rect(13, 27, 18, 27, STONE[3]);
  broken.rect(8, 23, 10, 25, STONE[0]);
  const lit = new Img(20, 34);
  shadedEllipse(lit, 9.5, 30, 8, 3, STONE);
  for (let y = 5; y < 30; y++) {
    const half = y < 9 ? 2 + (y - 5) * 0.5 : 4;
    for (let x = Math.ceil(9 - half); x <= 9 + half; x++)
      lit.set(x, y, x < 7 ? STONE[3] : x < 10 ? STONE[2] : x < 12 ? STONE[1] : STONE[0]);
  }
  // The seam it was mended along.
  for (let x = 5; x <= 13; x++) lit.set(x, 18 + ((x * 5) % 3), STONE[0]);
  lit.rect(8, 11, 10, 15, GLOW[2]);
  lit.rect(9, 10, 9, 16, GLOW[3]);
  lit.rect(8, 23, 10, 25, GLOW[2]);
  return toSprite('prop.far_stone', GROUP, [10, 31], {
    closed: outlined(broken),
    open: outlined(lit),
  });
}

/** Somebody's pack, set down against nothing and never picked up: strapped, and gone through. */
function lostPack(): SpriteDef {
  const HIDE: Tones4 = [32, 33, 34, 35];
  const draw = (open: boolean): Img => {
    const im = new Img(18, 18);
    // The blanket rolled on top, or beside it once it has been opened.
    const [rx, ry] = open ? [1, 13] : [3, 2];
    im.rect(rx, ry, rx + (open ? 5 : 10), ry + 2, LEAF[1]);
    im.rect(rx, ry, rx + (open ? 5 : 10), ry, LEAF[2]);
    im.rect(rx + 2, ry, rx + 2, ry + 2, HIDE[0]);
    im.rect(4, 5, 13, 15, HIDE[1]);
    im.rect(4, 5, 6, 14, HIDE[2]);
    im.rect(12, 6, 13, 15, HIDE[0]);
    if (open) {
      im.rect(4, 5, 13, 8, DARK);
      im.rect(5, 3, 13, 4, HIDE[2]);
      im.rect(6, 3, 12, 3, HIDE[3]);
    } else {
      im.rect(3, 5, 14, 9, HIDE[2]);
      im.rect(3, 5, 14, 5, HIDE[3]);
      im.rect(3, 9, 14, 9, HIDE[0]);
      im.rect(8, 8, 9, 11, METAL[2]);
      im.set(8, 8, METAL[3]);
    }
    im.rect(6, 12, 11, 14, HIDE[0]);
    im.rect(6, 12, 11, 12, HIDE[2]);
    return im;
  };
  return toSprite('prop.far_pack', GROUP, [9, 15], {
    closed: outlined(draw(false)),
    open: outlined(draw(true)),
  });
}

/** A scrap of paper nailed to a stake, where whoever comes next will see it. */
function trailNote(): SpriteDef {
  const im = new Img(14, 22);
  im.rect(6, 4, 7, 20, STRAW[0]);
  im.rect(6, 4, 6, 20, STRAW[1]);
  im.rect(2, 2, 11, 11, STRAW[3]);
  im.rect(2, 2, 11, 2, PALE);
  im.rect(2, 11, 11, 11, STRAW[2]);
  im.set(11, 2, STRAW[2]);
  im.rect(6, 1, 7, 3, FLAME[1]);
  for (const [y, x] of [
    [5, 9],
    [7, 10],
    [9, 7],
  ] as const)
    im.rect(4, y, x, y, STONE[1]);
  return toSprite('prop.far_note', GROUP, [7, 20], { base: outlined(im) });
}

/** The way each eighth of the compass points, in px of a picture. */
const WAYS = [
  [0, -1],
  [0.7, -0.7],
  [1, 0],
  [0.7, 0.7],
  [0, 1],
  [-0.7, 0.7],
  [-1, 0],
  [-0.7, -0.7],
] as const;

/** Three great prints in the ground, one before the other, the way something went (POW-M11-08). */
function footprints(dir: number): SpriteDef {
  const im = new Img(24, 24);
  const [dx, dy] = WAYS[dir] as readonly [number, number];
  for (const k of [-1, 0, 1]) {
    const side = k === 0 ? 2.4 : -2.4;
    const x = 12 + dx * k * 7.5 - dy * side;
    const y = 12 + dy * k * 7.5 + dx * side;
    im.rect(x - 2, y - 1, x + 1, y + 1, STONE[0]);
    im.rect(x - 1, y - 2, x, y + 2, STONE[0]);
    // Its claws go first.
    for (const t of [-2, 0, 2])
      im.rect(
        x + dx * 4 - dy * t,
        y + dy * 4 + dx * t,
        x + dx * 4 - dy * t,
        y + dy * 4 + dx * t,
        0,
      );
  }
  return toSprite(`prop.far_sign_${dir}`, GROUP, [12, 14], { base: im });
}

export function unwrittenSprites(): SpriteDef[] {
  return [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(footprints),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(leaning),
    brokenStone(),
    lostPack(),
    trailNote(),
    ...[0, 1].flatMap((v) => [orangeMud(v), blackRock(v), redPillar(v)]),
    ...[0, 1, 2].map(longGrass),
    ...[0, 1, 2].map(stoneTrunk),
    ...[0, 1].map(stoneCrown),
    stoneLog(),
    ...(['black', 'grey'] as const).flatMap((n) => [cliff(n, false), cliff(n, true)]),
    mudPot(),
    vent(),
    windMark(),
  ];
}
