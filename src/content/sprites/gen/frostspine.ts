import type { SpriteDef } from '../types';
import {
  crownPuffs,
  Img,
  layCourses,
  leafMass,
  outlined,
  rng,
  shadedEllipse,
  speckle,
  type Tones4,
  toSprite,
} from './img';
import { fill, scatter, windowIn, wrap } from './groundKit';

/*
 * Frostspine's own art (POW-M9-04, regions/06-frostspine): snow in three depths, glacier ice, walls to
 * climb and runs to sled, Highhearth's pale courts under snowed roofs, braziers, felt tents, cloud
 * pines, and the far sights. In the `region-6` atlas. Seeded like the other generators, so the same
 * code is the same art. Light from the top left (tech/03).
 */

const GROUP = 'region-6' as const;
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
const STRAW: Tones4 = [44, 45, 46, 47];
const SNOW: Tones4 = [METAL[2], WATER[3], METAL[3], PALE];
const ORIGIN_TILE = [8, 14] as const;

const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, ORIGIN_TILE, { base: outlined(im) });
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

// ---- Ground

/** Wind-packed snow: near white, with short blue ripples and the odd stem coming through. */
function snow(v: number): SpriteDef {
  const r = rng(1800 + v);
  const im = fill(METAL[3]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.3) {
      wrap(im, x, y, METAL[2]);
      wrap(im, x + 1, y, METAL[2]);
      if (k < 0.16) wrap(im, x + 2, y + 1, METAL[2]);
    } else if (k < 0.5) {
      wrap(im, x, y, PALE);
      wrap(im, x + 1, y, PALE);
    } else if (k < 0.54) wrap(im, x, y, STRAW[0]);
  }
  return ground(`tile.snow_${v}`, im);
}

/** Deep snow: soft drifts, each with a lit back and a long blue shadow. */
function deepSnow(v: number): SpriteDef {
  const r = rng(1810 + v);
  const im = fill(METAL[3]);
  for (const [x, y] of scatter(r, 3)) {
    const w = 4 + Math.floor(r() * 4);
    for (let i = 0; i < w; i++) {
      wrap(im, x + i, y, PALE);
      wrap(im, x + i, y + 1, i > 0 && i < w - 1 ? PALE : METAL[3]);
      wrap(im, x + i + 1, y + 2, WATER[3]);
    }
    wrap(im, x + w, y + 1, WATER[3]);
    wrap(im, x + 2, y + 3, METAL[2]);
  }
  return ground(`tile.deepsnow_${v}`, im);
}

/** Glacier ice: flat blue, with long pale scratches and a crack. */
function ice(v: number): SpriteDef {
  const r = rng(1820 + v);
  const im = fill(WATER[3]);
  for (const [x, y] of scatter(r, 3)) {
    const w = 3 + Math.floor(r() * 4);
    const c = r() < 0.6 ? METAL[3] : METAL[2];
    for (let i = 0; i < w; i++) wrap(im, x + i, y - (i >> 1), c);
  }
  let x = 3 + v * 6;
  for (let y = 2; y < 13; y++) {
    im.set(x, y, WATER[2]);
    if (y % 3 === v) x += y % 2 ? 1 : -1;
  }
  return ground(`tile.ice_${v}`, im);
}

/** The floor under the cloud pines: needles over thin snow. */
function needles(v: number): SpriteDef {
  const r = rng(1830 + v);
  const im = fill(METAL[2]);
  speckle(im, r, METAL[3], 0.35);
  for (const [x, y] of scatter(r, 5)) {
    const k = r();
    const c = k < 0.4 ? BARK[1] : k < 0.6 ? METAL[1] : null;
    if (c === null) continue;
    wrap(im, x, y, c);
    wrap(im, x + 1, y + (k < 0.2 ? 1 : 0), c);
  }
  return ground(`tile.needles_${v}`, im);
}

/** A wall to climb: ribs of rock with cut holds, a chalk mark on some. */
function holds(v: number): SpriteDef {
  const r = rng(1840 + v);
  const im = fill(STONE[1]);
  for (let y = 0; y < 16; y += 4)
    for (let x = 0; x < 16; x++)
      if (r() < 0.55) wrap(im, x, y + ((x >> 2) & 1), r() < 0.5 ? STONE[0] : STONE[2]);
  for (const [x, y] of v === 0
    ? ([
        [3, 3],
        [10, 7],
        [5, 12],
      ] as const)
    : ([
        [9, 2],
        [3, 8],
        [11, 12],
      ] as const)) {
    im.rect(x, y, x + 3, y, PALE);
    im.rect(x, y + 1, x + 3, y + 1, STONE[3]);
    im.rect(x, y + 2, x + 3, y + 2, DARK);
  }
  return ground(`tile.holds_${v}`, im);
}

/** A wall of blue ice: too smooth for bare hands, with bites taken out by spikes. */
function iceHolds(v: number): SpriteDef {
  const r = rng(1850 + v);
  const im = fill(WATER[2]);
  for (let x = 0; x < 16; x += 3) {
    const h = Math.floor(r() * 9);
    im.rect(x, h, x, Math.min(15, h + 6), WATER[3]);
    if (r() < 0.5) im.rect(x + 1, h + 2, x + 1, Math.min(15, h + 9), WATER[1]);
  }
  for (const [x, y] of [
    [4 + v * 4, 4],
    [10 - v * 5, 11],
  ] as const) {
    im.rect(x, y, x + 1, y, METAL[3]);
    im.set(x, y + 1, WATER[0]);
    im.set(x + 1, y + 1, WATER[1]);
  }
  return ground(`tile.iceholds_${v}`, im);
}

/** Packed snow of a sled run: bare white, cut by the blue lines of the runners before you. */
function sledRun(v: number): SpriteDef {
  const im = fill(METAL[3]);
  for (const x of [2, 3, 10, 11]) im.rect(x, 0, x, 15, x % 8 === 2 ? WATER[3] : METAL[2]);
  // Where a runner lifted, the line breaks.
  for (const [x, y] of v === 0
    ? ([
        [2, 5],
        [10, 12],
      ] as const)
    : ([
        [2, 11],
        [10, 3],
      ] as const))
    im.rect(x, y, x + 1, y + 1, METAL[3]);
  const [a, b] = v === 0 ? [6, 14] : [14, 6];
  im.rect(a, 2, a, 6, WATER[3]);
  im.rect(b, 9, b, 12, METAL[2]);
  return ground(`tile.sledrun_${v}`, im);
}

/** Highhearth's courts: large pale flags, swept, with snow left in the seams. */
function court(v: number): SpriteDef {
  const r = rng(1860 + v);
  const im = fill(STONE[2]);
  const seam = (x0: number, y0: number, x1: number, y1: number): void =>
    im.rect(x0, y0, x1, y1, STONE[1]);
  seam(0, 7, 15, 7);
  seam(0, 15, 15, 15);
  seam(v === 0 ? 5 : 9, 0, v === 0 ? 5 : 9, 7);
  seam(v === 0 ? 12 : 3, 8, v === 0 ? 12 : 3, 15);
  for (const y of [0, 8]) for (let x = 0; x < 16; x++) if (r() < 0.4) im.set(x, y, STONE[3]);
  for (const y of [7, 15]) for (let x = 0; x < 16; x++) if (r() < 0.3) im.set(x, y, METAL[3]);
  return ground(`tile.court_${v}`, im);
}

// ---- Plants, rocks and marks

/** A cloud pine: a red-brown trunk, and a flat-topped crown with snow lying on every shelf. */
function cloudPine(v: number): SpriteDef[] {
  const trunk = new Img(16, 16);
  for (let y = 0; y < 15; y++) {
    const x = 6 + v + Math.round(Math.sin(y * 0.4 + v));
    trunk.rect(x, y, x + 3, y, BARK[1]);
    trunk.set(x, y, BARK[2]);
    trunk.set(x + 3, y, BARK[0]);
  }
  trunk.rect(3, 14, 12, 14, METAL[3]);
  const crown = new Img(32, 32);
  const r = rng(1870 + v);
  leafMass(crown, r, crownPuffs(r, 16, 14, 13, 9, 6), [8, 8, 8, 9, 9], 0.04);
  // Snow on the shelves: every leaf with open air or a darker leaf over it, near the top.
  for (let x = 0; x < 32; x++)
    for (let y = 1; y < 24; y++)
      if (crown.get(x, y) !== null && crown.get(x, y - 1) === null) {
        const deep = 2 + Math.floor(r() * 3);
        for (let k = 0; k < deep && y + k < 32 && crown.get(x, y + k) !== null; k++)
          crown.set(x, y + k, k === deep - 1 ? METAL[2] : METAL[3]);
      }
  for (let k = 0; k < 9; k++) {
    const x = 6 + Math.floor(r() * 18);
    const y = 11 + Math.floor(r() * 9);
    if (crown.get(x, y) === null || crown.get(x + 4, y) === null) continue;
    crown.rect(x, y, x + 3, y, METAL[3]);
    crown.rect(x + 1, y + 1, x + 4, y + 1, METAL[2]);
  }
  return [
    toSprite(`tile.cloudpine_${v}_trunk`, GROUP, ORIGIN_TILE, { base: outlined(trunk) }),
    toSprite(`tile.cloudpine_${v}_canopy`, GROUP, [16, 28], { base: outlined(crown) }),
  ];
}

/** A boulder with a snow cap. */
function snowRock(v: number): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 7.5 + v, 9.5, 6.5 - v, 4.8, STONE);
  const r = rng(1880 + v);
  for (let x = 2; x < 14; x++) {
    let y = 0;
    while (y < 15 && im.get(x, y) === null) y++;
    const d = 2 + Math.floor(r() * 2);
    for (let k = 0; k < d; k++) if (im.get(x, y + k) !== null) im.set(x, y + k, METAL[3]);
    if (im.get(x, y + d) !== null) im.set(x, y + d, METAL[2]);
  }
  return prop(`tile.snow_rock_${v}`, im);
}

/** A tooth of blue ice standing out of the glacier. */
function iceSpire(v: number): SpriteDef {
  const im = new Img(16, 32);
  const spike = (cx: number, top: number, half: number): void => {
    for (let y = top; y < 31; y++) {
      const w = Math.max(0, Math.round(((y - top) / (31 - top)) * half));
      im.rect(cx - w, y, cx + w, y, WATER[2]);
      im.rect(cx - w, y, cx - Math.floor(w / 3), y, WATER[3]);
      im.set(cx - w, y, METAL[3]);
      if (w > 1) im.set(cx + w, y, WATER[1]);
    }
  };
  if (v === 0) {
    spike(11, 14, 3);
    spike(6, 4, 5);
  } else {
    spike(4, 16, 3);
    spike(10, 8, 4);
  }
  return toSprite(`tile.ice_spire_${v}`, GROUP, [8, 30], { base: outlined(im) });
}

/** Frostspine's cliffs: a face of dark rock with ice in its ribs, and the snowed top of one. */
function snowCliff(top: boolean): SpriteDef {
  const r = rng(1890);
  const im = fill(STONE[1]);
  if (top) {
    im.rect(0, 0, 15, 15, METAL[2]);
    for (const [x, y] of scatter(r, 3)) {
      const w = 3 + Math.floor(r() * 4);
      for (let i = 0; i < w; i++) {
        wrap(im, x + i, y, METAL[3]);
        wrap(im, x + i, y + 1, METAL[3]);
        wrap(im, x + i + 1, y + 2, STONE[2]);
      }
      if (r() < 0.6) {
        wrap(im, x + 1, y + 3, STONE[1]);
        wrap(im, x + 2, y + 3, STONE[1]);
        wrap(im, x + 2, y + 4, STONE[0]);
      }
    }
  } else {
    for (let x = 0; x < 16; x++) {
      const k = r();
      im.rect(x, 3, x, 15, k < 0.35 ? STONE[0] : k < 0.7 ? STONE[1] : STONE[2]);
      if (k > 0.82) im.rect(x, 5, x, 9 + Math.floor(r() * 6), WATER[3]);
      im.rect(x, 0, x, 2 + Math.floor(r() * 3), METAL[3]);
    }
    for (const y of [8, 13]) for (let x = 0; x < 16; x++) if (r() < 0.45) im.set(x, y, DARK);
    im.rect(0, 15, 15, 15, STONE[0]);
  }
  return mark(top ? 'tile.snow_cliff_top' : 'tile.snow_cliff', im);
}

/** Snow banked against the side of a tent or a wreck: what blocks the tiles its picture covers. */
function snowBank(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 11, 7, 3.4, SNOW);
  return mark('tile.tent_side', im);
}

/** A low thorn bush, more snow than leaf. */
function snowBush(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, y] of [
    [4, 12],
    [7, 9],
    [10, 11],
    [12, 8],
  ] as const) {
    im.rect(x, y, x, 14, BARK[1]);
    im.rect(x - 1, y - 2, x + 2, y, METAL[3]);
    im.rect(x, y + 1, x + 2, y + 1, METAL[2]);
  }
  im.set(6, 12, FLAME[1]);
  im.set(11, 13, FLAME[1]);
  return prop('tile.snow_bush', im);
}

/** Tracks: a line of small hollows across the snow. */
function tracks(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, y] of [
    [2, 12],
    [5, 9],
    [8, 10],
    [11, 6],
    [14, 6],
  ] as const) {
    im.set(x, y, METAL[2]);
    im.set(x + 1, y, METAL[1]);
  }
  return mark('tile.tracks', im);
}

// ---- Fire

/** An iron brazier on three legs, a fire in it: the Lantern Road's, and every court's. */
function brazier(lit: boolean): SpriteDef {
  const im = new Img(16, 32);
  im.rect(3, 17, 12, 18, SOOT);
  im.rect(3, 17, 8, 17, STONE[2]);
  im.rect(4, 19, 11, 21, SOOT);
  im.rect(5, 19, 7, 20, STONE[1]);
  im.rect(5, 22, 10, 22, DARK);
  for (const x of [3, 7, 12]) im.rect(x, 22, x, 29, x === 7 ? STONE[1] : SOOT);
  im.rect(4, 26, 11, 26, STONE[0]);
  im.rect(2, 30, 13, 30, METAL[3]);
  if (lit) {
    im.rect(4, 13, 11, 16, FLAME[1]);
    im.rect(5, 9, 10, 15, FLAME[2]);
    im.rect(6, 5, 7, 10, FLAME[1]);
    im.rect(9, 7, 10, 10, FLAME[1]);
    im.rect(6, 11, 9, 15, FLAME[3]);
    im.rect(7, 13, 8, 15, PALE);
    im.set(12, 6, FLAME[2]);
    im.set(4, 3, FLAME[1]);
  } else {
    im.rect(4, 15, 11, 16, METAL[3]);
    im.rect(6, 14, 9, 14, METAL[3]);
  }
  return tall(lit ? 'tile.brazier' : 'tile.brazier_out', im);
}

/** The Great Hearth: a round stone pit three tiles wide, and a fire no one has seen go out. */
function greatHearth(): SpriteDef {
  const im = new Img(48, 48);
  shadedEllipse(im, 24, 35, 22, 11, STONE);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    const x = Math.round(24 + Math.cos(a) * 19);
    const y = Math.round(35 + Math.sin(a) * 9);
    im.rect(x - 1, y - 1, x + 1, y, STONE[3]);
    im.rect(x - 1, y + 1, x + 1, y + 1, STONE[0]);
  }
  shadedEllipse(im, 24, 33, 15, 7, [DARK, DARK, FLAME[0], FLAME[1]]);
  const flame = (cx: number, top: number, half: number, c: number): void => {
    for (let y = top; y < 34; y++) {
      const k = (y - top) / (34 - top);
      const w = Math.round(Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * half);
      const sway = Math.round(Math.sin(y * 0.45 + cx) * (1 - k) * 2);
      im.rect(cx - w + sway, y, cx + w + sway, y, c);
    }
  };
  flame(24, 4, 11, FLAME[1]);
  flame(16, 14, 5, FLAME[1]);
  flame(33, 12, 5, FLAME[1]);
  flame(24, 11, 8, FLAME[2]);
  flame(24, 19, 5, FLAME[3]);
  flame(24, 26, 3, PALE);
  return toSprite('tile.great_hearth', GROUP, [24, 40], { base: outlined(im) });
}

/** A block of the Great Hearth's rim, under the fire's picture on either side of it. */
function hearthRim(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 9, 7, 5, STONE);
  return mark('tile.hearth_rim', im);
}

// ---- Highhearth

/** The monastery's walls: big pale blocks, a string of snow along each course. */
function abbeyWall(kind: 'plain' | 'window' | 'door' | 'counter' | 'top'): SpriteDef {
  const r = rng(1900);
  const im = fill(STONE[1]);
  layCourses(im, r, STONE, [5, 5, 6], 0, 0.3);
  if (kind === 'window') windowIn(im, 5, 2, 10, 11, STRAW, STONE);
  if (kind === 'door') {
    im.rect(3, 2, 12, 15, STONE[0]);
    im.rect(4, 3, 11, 15, WOOD[1]);
    im.rect(4, 3, 11, 3, WOOD[2]);
    for (const x of [6, 9]) im.rect(x, 4, x, 15, WOOD[0]);
    im.rect(4, 7, 11, 7, SOOT);
    im.rect(4, 12, 11, 12, SOOT);
    im.set(10, 10, STRAW[2]);
  }
  if (kind === 'counter') {
    im.rect(1, 3, 14, 9, DARK);
    im.rect(2, 4, 13, 8, BARK[1]);
    for (const x of [3, 7, 11]) im.rect(x, 5, x + 1, 8, [FLAME[1], STRAW[2], 14][x % 3] as number);
    im.rect(0, 10, 15, 11, WOOD[2]);
    im.rect(0, 12, 15, 12, WOOD[0]);
  }
  if (kind === 'top') {
    im.rect(0, 0, 15, 4, METAL[3]);
    im.rect(0, 5, 15, 5, METAL[2]);
    for (const x of [2, 9]) im.rect(x, 5, x + 2, 7, METAL[3]);
  }
  return mark(`tile.wall_abbey${kind === 'plain' ? '' : `_${kind}`}`, im);
}

/** Slate under a foot of snow, slate showing at the eaves with icicles off them. */
function snowRoof(row: 0 | 1, col: 'l' | 'm' | 'r'): SpriteDef {
  const r = rng(1910 + row * 3 + (col === 'l' ? 0 : col === 'm' ? 1 : 2));
  const im = fill(METAL[3]);
  speckle(im, r, PALE, 0.3);
  if (row === 0) {
    im.rect(0, 0, 15, 1, PALE);
    im.rect(0, 3, 15, 3, METAL[2]);
    for (let x = 0; x < 16; x++) if (r() < 0.25) im.set(x, 9, METAL[2]);
  } else {
    im.rect(0, 9, 15, 13, STONE[0]);
    for (let x = (r() * 4) | 0; x < 16; x += 4) im.rect(x, 9, x, 13, STONE[1]);
    for (let x = 0; x < 16; x++) {
      const d = Math.floor(r() * 3);
      im.rect(x, 8, x, 8 + d, METAL[3]);
      im.set(x, 9 + d, METAL[2]);
    }
    im.rect(0, 13, 15, 13, DARK);
    for (const x of [2, 6, 11, 14]) im.rect(x, 14, x, 14 + (x % 2), WATER[3]);
  }
  if (col === 'l') im.rect(0, 0, 0, 13, METAL[1]);
  if (col === 'r') im.rect(15, 0, 15, 13, METAL[1]);
  return mark(`tile.roof_snow_${row}${col}`, im);
}

/** The bell tower, three tiles wide in rows: a foot with a door, a shaft, a belfry and a cap. */
function bellTower(): SpriteDef[] {
  const shaft = (id: string, side: 'l' | 'm' | 'r', draw?: (im: Img) => void): SpriteDef => {
    const im = fill(STONE[1]);
    layCourses(im, rng(1920), STONE, [5, 5, 6], 0, 0.3);
    if (side === 'l') im.rect(0, 0, 1, 15, STONE[3]);
    if (side === 'r') im.rect(14, 0, 15, 15, STONE[0]);
    draw?.(im);
    return mark(id, im);
  };
  const arch = (im: Img): void => {
    im.rect(2, 2, 13, 15, DARK);
    im.rect(3, 1, 12, 1, DARK);
    im.rect(6, 4, 9, 6, STRAW[1]);
    im.rect(5, 7, 10, 10, STRAW[2]);
    im.rect(4, 11, 11, 12, STRAW[1]);
    im.rect(5, 7, 5, 11, STRAW[3]);
    im.rect(7, 13, 8, 14, STRAW[0]);
    im.rect(7, 1, 8, 3, WOOD[1]);
  };
  const cap = new Img(48, 24);
  for (let y = 0; y < 24; y++) {
    const w = Math.round(3 + (y / 23) * 21);
    cap.rect(24 - w, y, 23 + w, y, METAL[3]);
    cap.rect(24, y, 23 + w, y, METAL[2]);
    cap.rect(24 - w, y, 24 - Math.round(w * 0.6), y, PALE);
  }
  cap.rect(0, 21, 47, 23, STONE[0]);
  cap.rect(23, 0, 24, 3, STRAW[2]);
  return [
    shaft('tile.abbey_shaft_l', 'l'),
    shaft('tile.abbey_shaft_m', 'm', (im) => {
      im.rect(6, 4, 9, 11, DARK);
      im.rect(7, 5, 8, 10, STRAW[2]);
    }),
    shaft('tile.abbey_shaft_r', 'r'),
    shaft('tile.abbey_belfry', 'm', arch),
    toSprite('tile.abbey_cap', GROUP, [24, 22], { base: outlined(cap) }),
  ];
}

// ---- Camps

/** A herder's felt tent, two tiles wide: a grey dome with a red band and a dark door. */
function feltTent(): SpriteDef {
  const im = new Img(32, 32);
  for (let y = 6; y < 30; y++) {
    const k = (y - 6) / 24;
    const w = Math.round(Math.sqrt(1 - (1 - Math.min(1, k * 1.5)) ** 2) * 14);
    im.rect(16 - w, y, 15 + w, y, STONE[2]);
    im.rect(16 - w, y, 16 - Math.round(w * 0.5), y, STONE[3]);
    im.rect(16 + Math.round(w * 0.55), y, 15 + w, y, STONE[1]);
  }
  for (let x = 2; x < 30; x++)
    if (im.get(x, 16) !== null) im.rect(x, 16, x, 18, FLAME[x % 4 === 0 ? 0 : 1]);
  for (let x = 6; x < 26; x++) {
    let y = 0;
    while (y < 14 && im.get(x, y) === null) y++;
    if (y < 14) im.rect(x, y, x, y + 2, METAL[3]);
  }
  im.rect(12, 20, 19, 29, DARK);
  im.rect(12, 20, 13, 29, WOOD[1]);
  im.rect(18, 20, 19, 29, WOOD[1]);
  im.rect(15, 23, 16, 29, FLAME[2]);
  im.rect(14, 3, 17, 7, SOOT);
  return toSprite('tile.felt_tent', GROUP, [16, 30], { base: outlined(im) });
}

/** The Summit Club's flagpole: a long red pennant blown out flat. */
function summitFlag(): SpriteDef {
  const im = new Img(32, 48);
  im.rect(8, 2, 9, 45, WOOD[1]);
  im.rect(8, 2, 8, 45, WOOD[2]);
  for (let x = 10; x < 30; x++) {
    const y = 4 + Math.round(Math.sin(x * 0.45) * 1.6);
    const h = Math.max(1, Math.round(9 * (1 - (x - 10) / 24)));
    im.rect(x, y, x, y + h, FLAME[x % 7 < 3 ? 1 : 0]);
    im.set(x, y, FLAME[2]);
  }
  im.rect(5, 45, 12, 46, METAL[3]);
  return toSprite('tile.summit_flag', GROUP, [9, 46], { base: outlined(im) });
}

function smallProps(): SpriteDef[] {
  // A string of small flags between two cairns.
  const flags = new Img(16, 16);
  for (let x = 0; x < 16; x++) {
    const y = 3 + Math.round(Math.sin((x / 15) * Math.PI) * 3);
    flags.set(x, y, BARK[1]);
    if (x % 4 !== 3)
      flags.rect(x, y + 1, x, y + 4, [FLAME[1], STRAW[2], WATER[2], PALE][x >> 2] as number);
  }
  // A sled leaning, runners up.
  const sled = new Img(16, 16);
  sled.rect(2, 6, 13, 7, WOOD[2]);
  sled.rect(2, 9, 13, 10, WOOD[1]);
  for (const x of [4, 8, 12]) sled.rect(x, 5, x, 12, WOOD[0]);
  sled.rect(1, 12, 14, 12, METAL[2]);
  sled.rect(13, 10, 14, 11, METAL[2]);
  // The board of finishing times.
  const times = new Img(16, 16);
  times.rect(1, 1, 14, 11, WOOD[1]);
  times.rect(2, 2, 13, 10, STRAW[3]);
  for (const y of [3, 5, 7, 9]) times.rect(3, y, 7 + ((y * 5) % 6), y, SOOT);
  times.rect(3, 12, 4, 14, WOOD[0]);
  times.rect(11, 12, 12, 14, WOOD[0]);
  // A rack of bells, small to large.
  const bells = new Img(16, 16);
  bells.rect(0, 1, 15, 2, WOOD[1]);
  bells.rect(1, 2, 1, 14, WOOD[0]);
  bells.rect(14, 2, 14, 14, WOOD[0]);
  for (const [x, h] of [
    [3, 3],
    [6, 4],
    [10, 5],
  ] as const) {
    bells.rect(x, 4, x + 2, 3 + h, STRAW[1]);
    bells.rect(x, 4, x, 3 + h, STRAW[3]);
    bells.rect(x - 1 < 2 ? 2 : x - 1, 4 + h, x + 3, 4 + h, STRAW[2]);
  }
  // Stacked cloud pine logs, snow on top.
  const logs = new Img(16, 16);
  for (const [x, y] of [
    [1, 9],
    [6, 9],
    [11, 9],
    [3, 5],
    [8, 5],
  ] as const) {
    logs.rect(x, y, x + 4, y + 4, BARK[2]);
    logs.rect(x + 1, y + 1, x + 3, y + 3, BARK[3]);
    logs.set(x + 2, y + 2, BARK[1]);
  }
  logs.rect(3, 4, 12, 5, METAL[3]);
  // A pen's hurdle of poles.
  const hay = new Img(16, 16);
  shadedEllipse(hay, 8, 10, 7, 5, STRAW);
  hay.rect(4, 5, 11, 6, METAL[3]);
  // Snow drifted over a broken roof beam: Undersnow's only sign.
  const buried = new Img(32, 24);
  shadedEllipse(buried, 16, 17, 15, 6, SNOW);
  buried.rect(9, 6, 22, 14, BARK[1]);
  for (let y = 0; y < 9; y++) buried.rect(15 - y, 5 + y, 16 + y, 5 + y, y < 3 ? METAL[3] : BARK[0]);
  buried.rect(13, 10, 18, 17, DARK);
  buried.rect(13, 10, 13, 17, WOOD[1]);
  buried.rect(18, 10, 18, 17, WOOD[1]);
  shadedEllipse(buried, 7, 19, 7, 4, SNOW);
  shadedEllipse(buried, 25, 19, 7, 4, SNOW);
  // A cart on its side, wheels up.
  const wreck = new Img(32, 16);
  wreck.rect(4, 6, 24, 12, WOOD[1]);
  for (const x of [8, 14, 20]) wreck.rect(x, 6, x, 12, WOOD[0]);
  wreck.rect(4, 5, 20, 6, METAL[3]);
  shadedEllipse(wreck, 26, 7, 4, 4, WOOD);
  shadedEllipse(wreck, 26, 7, 2, 2, [DARK, DARK, DARK, DARK]);
  return [
    prop('tile.snow_flags', flags),
    prop('tile.sled_rack', sled),
    prop('tile.times_board', times),
    prop('tile.bell_rack', bells),
    prop('tile.pine_logs', logs),
    prop('tile.fodder', hay),
    toSprite('tile.buried_roof', GROUP, [16, 22], { base: outlined(buried) }),
    toSprite('tile.crushed_cart', GROUP, [16, 14], { base: outlined(wreck) }),
  ];
}

// ---- Fronts and sights

/** The frozen beacon: a fire basket on a tower of old masonry, all of it cased in ice. */
function beacon(): SpriteDef {
  const im = new Img(48, 160);
  for (let y = 30; y < 156; y++) {
    const w = 11 + Math.round(((y - 30) / 126) * 8);
    im.rect(24 - w, y, 23 + w, y, STONE[1]);
    im.rect(24 - w, y, 24 - Math.round(w * 0.4), y, STONE[2]);
    im.rect(24 + Math.round(w * 0.5), y, 23 + w, y, STONE[0]);
    if (y % 8 === 0) im.rect(24 - w, y, 23 + w, y, STONE[0]);
  }
  const r = rng(1950);
  for (let x = 6; x < 42; x++) {
    const h = 30 + Math.floor(r() * 90);
    for (let y = 30; y < 30 + h; y++)
      if (im.get(x, y) !== null && (x + (y >> 4)) % 3 !== 0)
        im.set(x, y, x % 5 === 0 ? METAL[3] : WATER[3]);
  }
  im.rect(8, 24, 39, 30, STONE[0]);
  im.rect(8, 24, 39, 25, METAL[3]);
  for (const x of [10, 17, 24, 31, 37]) im.rect(x, 10, x + 1, 24, SOOT);
  im.rect(9, 9, 38, 11, SOOT);
  shadedEllipse(im, 24, 14, 13, 8, [WATER[2], WATER[3], METAL[3], PALE]);
  im.rect(19, 140, 28, 156, DARK);
  im.rect(20, 141, 27, 156, STONE[0]);
  return toSprite('tile.frozen_beacon', GROUP, [24, 158], { base: outlined(im) });
}

/** A stone arch in a snowed cliff, three tiles wide, with old steps going in. */
function abbeyGate(shut: boolean): SpriteDef {
  const im = new Img(48, 48);
  layCourses(im, rng(1960), STONE, [6, 6, 6, 6, 6, 6, 6, 6], 0, 0.4);
  im.rect(0, 0, 47, 5, METAL[3]);
  im.rect(0, 6, 47, 6, METAL[2]);
  for (let y = 12; y < 48; y++) {
    const w = y < 22 ? Math.round(Math.sqrt(1 - ((22 - y) / 10) ** 2) * 13) : 13;
    im.rect(24 - w, y, 23 + w, y, DARK);
    if (shut) {
      im.rect(24 - w + 1, y, 22, y, WOOD[1]);
      im.rect(25, y, 22 + w, y, WOOD[1]);
      if (y % 9 === 0) im.rect(24 - w + 1, y, 22 + w, y, SOOT);
    }
  }
  if (!shut)
    for (let k = 0; k < 4; k++)
      im.rect(13 + k, 44 - k * 5, 34 - k, 46 - k * 5, STONE[k < 2 ? 1 : 0]);
  return toSprite(shut ? 'tile.pilgrim_gate_shut' : 'tile.pilgrim_gate', GROUP, [24, 46], {
    base: outlined(im),
  });
}

/** The far sights: the Crown's floating stones, close now, and the Desert's shine. */
function sights(): SpriteDef[] {
  const crown = new Img(64, 48);
  for (const [cx, cy, rx, ry] of [
    [14, 16, 10, 4],
    [38, 9, 13, 5],
    [52, 25, 9, 4],
    [28, 28, 7, 3],
  ] as const) {
    for (let k = 0; k < ry * 3; k++) {
      const w = Math.round(rx * (1 - k / (ry * 3)) ** 0.7);
      crown.rect(
        cx - w,
        cy + k,
        cx + w,
        cy + k,
        k < 2 ? METAL[3] : k % 4 === 3 ? STONE[0] : STONE[1],
      );
    }
    crown.rect(cx - rx + 1, cy - 1, cx + rx - 2, cy - 1, PALE);
    if (rx > 9) {
      crown.rect(cx - 2, cy - 7, cx + 1, cy - 1, STONE[2]);
      crown.set(cx, cy - 4, STRAW[3]);
    }
  }
  const shine = new Img(64, 20);
  for (let x = 0; x < 64; x++) {
    const h = Math.round(Math.sin((x / 63) * Math.PI) * 13 + Math.sin(x * 0.8) * 2);
    if (h > 0)
      shine.rect(x, 19 - h, x, 19, x % 6 === 0 ? PALE : x % 3 === 0 ? STRAW[3] : VIOLET[3]);
  }
  return [
    toSprite('tile.far_crown', GROUP, [32, 46], { base: crown }),
    toSprite('tile.far_shine', GROUP, [32, 18], { base: shine }),
  ];
}

/** An ice hole to fish: a dark round of water with a chipped white rim. */
function iceHole(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 9, 7, 5, [METAL[2], METAL[3], METAL[3], PALE]);
  shadedEllipse(im, 8, 9, 5, 3.4, [WATER[0], WATER[0], WATER[1], WATER[1]]);
  im.rect(5, 8, 7, 8, WATER[2]);
  return toSprite('prop.ice_hole', GROUP, [8, 10], { base: im });
}

// ---- What the rules draw on the avatar

function fx(): SpriteDef[] {
  // A puff of breath in the cold, two frames.
  const puff = (v: number): SpriteDef => {
    const im = new Img(8, 8);
    shadedEllipse(im, 4, 4, 2 + v, 1.6 + v * 0.7, [METAL[2], METAL[3], METAL[3], PALE]);
    return toSprite(`fx.breath_${v}`, GROUP, [4, 4], { base: im });
  };
  // The sled under a rider, and lying over after a rock.
  const ride = new Img(24, 16);
  ride.rect(4, 4, 19, 11, WOOD[1]);
  for (const x of [6, 10, 14, 18]) ride.rect(x, 4, x, 11, WOOD[0]);
  ride.rect(4, 4, 19, 4, WOOD[2]);
  ride.rect(3, 2, 4, 14, METAL[2]);
  ride.rect(19, 2, 20, 14, METAL[2]);
  ride.rect(3, 13, 4, 15, METAL[3]);
  ride.rect(19, 13, 20, 15, METAL[3]);
  const over = new Img(24, 16);
  over.rect(4, 8, 20, 10, WOOD[1]);
  over.rect(3, 6, 21, 7, METAL[2]);
  shadedEllipse(over, 7, 13, 5, 2, SNOW);
  shadedEllipse(over, 18, 13, 5, 2, SNOW);
  // Snow thrown up behind the runners.
  const spray = (v: number): SpriteDef => {
    const im = new Img(24, 12);
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++)
        im.rect(
          12 + s * (5 + k),
          9 - k + v,
          12 + s * (5 + k) + 1,
          10 - k + v,
          k % 2 ? METAL[3] : PALE,
        );
    return toSprite(`fx.sled_spray_${v}`, GROUP, [12, 10], { base: im });
  };
  return [
    puff(0),
    puff(1),
    toSprite('fx.sled', GROUP, [12, 12], { base: outlined(ride) }),
    toSprite('fx.sled_over', GROUP, [12, 12], { base: outlined(over) }),
    spray(0),
    spray(1),
  ];
}

/**
 * What its requests, quest lines, Trials and hidden quests stand on the land (POW-M9-05 part B): box
 * traps, a hut's stores, a climber in the snow, a bell on a beam, a lamb, a combed woolback, a board to
 * draw on, a flag's hole, a camp's mark, a wall of names, a stake, a clock post, a ledge bell, a snow
 * heap and who comes of it, a table with a bowl, and a note.
 */
function storyProps(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return prop(id, im);
  };
  const snowman = (im: Img): void => {
    shadedEllipse(im, 8, 11, 5, 4, SNOW);
    shadedEllipse(im, 8, 5, 3, 3, SNOW);
    im.rect(7, 4, 7, 4, DARK);
    im.rect(9, 4, 9, 4, DARK);
    im.rect(8, 6, 11, 6, FLAME[2]);
    im.set(8, 10, DARK);
    im.set(8, 12, DARK);
    im.rect(1, 8, 3, 8, BARK[1]);
    im.rect(13, 7, 14, 7, BARK[1]);
    im.rect(5, 8, 11, 8, FLAME[1]);
  };
  return [
    draw('prop.fs_trap', (im) => {
      im.rect(2, 8, 13, 13, WOOD[1]);
      im.rect(2, 8, 13, 8, WOOD[3]);
      for (let x = 4; x < 13; x += 3) im.rect(x, 9, x, 13, METAL[1]);
      im.rect(3, 5, 5, 7, WOOD[2]);
      im.rect(7, 11, 9, 12, FLAME[1]);
    }),
    draw('prop.fs_stores', (im) => {
      im.rect(2, 6, 13, 14, WOOD[1]);
      im.rect(2, 6, 13, 6, WOOD[3]);
      im.rect(2, 10, 13, 10, WOOD[0]);
      im.rect(3, 3, 7, 5, STRAW[2]);
      im.rect(3, 3, 7, 3, STRAW[3]);
      im.rect(9, 2, 12, 5, WATER[1]);
      im.rect(9, 2, 12, 2, WATER[2]);
      im.rect(7, 8, 8, 9, METAL[2]);
    }),
    draw('prop.fs_climber', (im) => {
      im.rect(1, 10, 14, 13, METAL[3]);
      im.rect(5, 7, 13, 11, FLAME[1]);
      im.rect(5, 7, 13, 7, FLAME[2]);
      im.rect(2, 7, 4, 10, STRAW[3]);
      im.rect(1, 6, 4, 7, WATER[1]);
      im.rect(3, 9, 4, 9, DARK);
      im.rect(7, 3, 7, 7, BARK[2]);
      im.rect(6, 12, 14, 13, PALE);
    }),
    draw('prop.fs_bell_beam', (im) => {
      im.rect(1, 1, 14, 2, BARK[2]);
      im.rect(1, 1, 14, 1, BARK[3]);
      im.rect(2, 3, 3, 14, BARK[1]);
      im.rect(12, 3, 13, 14, BARK[1]);
      im.rect(6, 4, 9, 6, STRAW[2]);
      im.rect(5, 7, 10, 9, STRAW[1]);
      im.rect(6, 4, 6, 8, STRAW[3]);
      im.rect(7, 10, 8, 11, METAL[1]);
    }),
    draw('prop.fs_lamb', (im) => {
      shadedEllipse(im, 8, 9, 5, 3, SNOW);
      im.rect(2, 7, 4, 9, STONE[2]);
      im.set(3, 8, DARK);
      im.rect(5, 12, 5, 14, STONE[1]);
      im.rect(10, 12, 10, 14, STONE[1]);
      im.rect(2, 6, 2, 6, STONE[1]);
    }),
    draw('prop.fs_combed', (im) => {
      shadedEllipse(im, 9, 8, 6, 5, SNOW);
      im.rect(1, 5, 4, 9, STONE[2]);
      im.rect(2, 7, 2, 7, DARK);
      im.rect(1, 3, 2, 4, STRAW[1]);
      for (let x = 5; x < 14; x += 2) im.rect(x, 6, x, 11, METAL[2]);
      im.rect(5, 13, 6, 14, STONE[0]);
      im.rect(12, 13, 13, 14, STONE[0]);
    }),
    draw('prop.fs_easel', (im) => {
      im.rect(3, 2, 12, 9, PALE);
      im.rect(3, 2, 12, 2, WOOD[2]);
      im.rect(4, 6, 6, 8, WATER[2]);
      im.rect(7, 5, 9, 8, WATER[1]);
      im.rect(10, 7, 11, 8, WATER[2]);
      for (let k = 0; k < 5; k++) {
        im.set(4 - (k >> 1), 10 + k, WOOD[1]);
        im.set(11 + (k >> 1), 10 + k, WOOD[1]);
      }
      im.rect(8, 10, 8, 13, WOOD[0]);
    }),
    draw('prop.fs_flag_hole', (im) => {
      im.rect(6, 11, 10, 13, STONE[1]);
      im.rect(6, 11, 10, 11, STONE[3]);
      im.rect(8, 11, 8, 12, DARK);
      im.rect(3, 9, 5, 10, FLAME[2]);
    }),
    draw('prop.fs_camp_mark', (im) => {
      im.rect(7, 3, 8, 14, BARK[2]);
      im.rect(7, 3, 7, 14, BARK[3]);
      im.rect(3, 4, 12, 7, WOOD[2]);
      im.rect(3, 4, 12, 4, WOOD[3]);
      im.rect(5, 5, 9, 6, PALE);
      im.rect(4, 13, 11, 14, METAL[3]);
    }),
    draw('prop.fs_name_wall', (im) => {
      im.rect(1, 2, 14, 13, STRAW[3]);
      im.rect(1, 2, 14, 2, PALE);
      im.rect(1, 13, 14, 13, STONE[2]);
      for (let y = 4; y < 12; y += 3) {
        im.rect(3, y, 6, y, WATER[1]);
        im.rect(9, y, y === 7 ? 10 : 12, y, WATER[1]);
      }
    }),
    draw('prop.fs_iron_stake', (im) => {
      im.rect(7, 1, 8, 13, METAL[1]);
      im.rect(7, 1, 7, 13, METAL[2]);
      im.rect(5, 2, 10, 3, METAL[2]);
      im.rect(9, 4, 11, 6, FLAME[1]);
      im.rect(4, 13, 11, 14, METAL[3]);
    }),
    draw('prop.fs_clock_post', (im) => {
      im.rect(7, 7, 8, 14, WOOD[1]);
      im.rect(4, 1, 11, 7, WOOD[2]);
      im.rect(5, 2, 10, 6, PALE);
      im.rect(7, 3, 7, 4, DARK);
      im.rect(8, 4, 9, 4, DARK);
      im.rect(4, 1, 11, 1, STRAW[2]);
    }),
    draw('prop.fs_ledge_bell', (im) => {
      im.rect(7, 1, 8, 3, BARK[1]);
      im.rect(6, 4, 9, 6, STRAW[2]);
      im.rect(5, 7, 10, 9, STRAW[1]);
      im.rect(6, 4, 6, 8, STRAW[3]);
      im.rect(7, 10, 8, 10, METAL[1]);
      im.rect(5, 13, 10, 14, STONE[1]);
      im.rect(4, 1, 4, 13, BARK[2]);
      im.rect(4, 1, 8, 1, BARK[3]);
    }),
    draw('prop.fs_snow_heap', (im) => {
      shadedEllipse(im, 8, 11, 6, 3, SNOW);
      shadedEllipse(im, 10, 8, 3, 2, SNOW);
      im.rect(3, 13, 4, 13, FLAME[2]);
    }),
    draw('prop.fs_snowman', snowman),
    draw('prop.fs_guest_table', (im) => {
      im.rect(1, 7, 14, 9, WOOD[2]);
      im.rect(1, 7, 14, 7, WOOD[3]);
      im.rect(2, 10, 3, 14, WOOD[1]);
      im.rect(12, 10, 13, 14, WOOD[1]);
      im.rect(5, 5, 10, 6, WATER[1]);
      im.rect(5, 4, 10, 4, WATER[2]);
      im.rect(3, 5, 3, 6, METAL[2]);
    }),
    draw('prop.fs_note', (im) => {
      im.rect(4, 7, 11, 12, PALE);
      im.rect(4, 7, 11, 7, STRAW[3]);
      im.rect(5, 9, 9, 9, STONE[1]);
      im.rect(5, 11, 8, 11, STONE[1]);
      im.rect(9, 5, 11, 7, STONE[2]);
    }),
  ];
}

/** Every sprite of Frostspine's own art. */
export function frostspineSprites(): SpriteDef[] {
  const two = (f: (v: number) => SpriteDef): SpriteDef[] => [f(0), f(1)];
  return [
    ...two(snow),
    ...two(deepSnow),
    ...two(ice),
    ...two(needles),
    ...two(holds),
    ...two(iceHolds),
    ...two(sledRun),
    ...two(court),
    ...cloudPine(0),
    ...cloudPine(1),
    ...two(snowRock),
    ...two(iceSpire),
    snowCliff(false),
    snowCliff(true),
    snowBank(),
    snowBush(),
    tracks(),
    brazier(true),
    brazier(false),
    greatHearth(),
    hearthRim(),
    abbeyWall('plain'),
    abbeyWall('window'),
    abbeyWall('door'),
    abbeyWall('counter'),
    abbeyWall('top'),
    ...([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => snowRoof(row, col)),
    ),
    ...bellTower(),
    feltTent(),
    summitFlag(),
    ...smallProps(),
    beacon(),
    abbeyGate(false),
    abbeyGate(true),
    ...sights(),
    ...storyProps(),
    iceHole(),
    ...fx(),
  ];
}
