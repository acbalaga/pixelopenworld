import type { SpriteDef } from '../types';
import {
  crownPuffs,
  Img,
  leafMass,
  outlined,
  rng,
  shadedEllipse,
  speckle,
  type Tones4,
  toSprite,
} from './img';
import { autotileSprite } from './autotile';
import { fill, scatter, waterTile, windowIn, wrap } from './groundKit';

/*
 * Sunken Mire's own art (POW-M9-02, regions/05-sunken-mire): peat and sedge ground, black water in
 * three kinds (deep, wading, bad), tarred walls under reed roofs, lamps on poles, the straight
 * ruins, the Weir, the drowned bell tower and the far sights. In the `region-5` atlas. Seeded like
 * the other generators, so the same code is the same art. Light from the top left (tech/03).
 */

const GROUP = 'region-5' as const;
const DARK = 0;
const SOOT = 1;
const GREY = 2;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const BARK: Tones4 = [32, 33, 34, 35];
const STRAW: Tones4 = [44, 45, 46, 47];
const ORIGIN_TILE = [8, 14] as const;

const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, ORIGIN_TILE, { base: outlined(im) });
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

// ---- Ground

/** Cut peat: dark fibrous earth with pale root threads and the odd wet dip. */
function peat(v: number): SpriteDef {
  const r = rng(1600 + v);
  const im = fill(SOOT);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.25) {
      wrap(im, x, y, BARK[1]);
      wrap(im, x + 1, y, BARK[1]);
      wrap(im, x + 2, y + 1, BARK[1]);
    } else if (k < 0.45) {
      wrap(im, x, y, DARK);
      wrap(im, x + 1, y, DARK);
    } else if (k < 0.52) wrap(im, x, y, BARK[2]);
  }
  return ground(`tile.peat_${v}`, im);
}

/** Sedge: low wiry marsh grass, darker than any meadow, with rusty tips. */
function sedge(v: number): SpriteDef {
  const r = rng(1610 + v);
  const im = fill(LEAF[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.24) {
      wrap(im, x, y, LEAF[2]);
      wrap(im, x, y - 1, k < 0.12 ? STRAW[0] : LEAF[2]);
      wrap(im, x + 1, y - 2, k < 0.12 ? STRAW[1] : LEAF[2]);
      wrap(im, x + 1, y + 1, LEAF[0]);
      wrap(im, x, y + 1, LEAF[0]);
    } else if (k < 0.72) {
      wrap(im, x, y, LEAF[0]);
      wrap(im, x + 1, y, LEAF[0]);
      if (k < 0.45) wrap(im, x + 2, y + 1, LEAF[0]);
    } else if (k < 0.8) wrap(im, x, y, STRAW[0]);
  }
  return ground(`tile.sedge_${v}`, im);
}

/** Low ground: peat with standing wet between the tussocks. Bad water comes over it at night. */
function lowbog(v: number): SpriteDef {
  const r = rng(1620 + v);
  const im = fill(LEAF[0]);
  speckle(im, r, SOOT, 0.22);
  for (const [x, y] of scatter(r, 3)) {
    if (r() < 0.55) {
      wrap(im, x, y, METAL[0]);
      wrap(im, x + 1, y, METAL[0]);
      wrap(im, x + 2, y, METAL[1]);
      wrap(im, x + 1, y + 1, METAL[0]);
    } else {
      wrap(im, x, y, LEAF[1]);
      wrap(im, x, y - 1, LEAF[2]);
      wrap(im, x + 1, y, LEAF[1]);
    }
  }
  return ground(`tile.lowbog_${v}`, im);
}

/** Deep water: flat and black, a slow cold gleam. */
const deepSource = (): SpriteDef =>
  toSprite('tile.blackwater', GROUP, [0, 0], {
    flow_0: waterTile(rng(1630), 0, STONE[0], METAL[0], DARK, METAL[1], 3),
    flow_1: waterTile(rng(1630), 1, STONE[0], METAL[0], DARK, METAL[1], 3),
  });
/** Wading water: a hand lighter, with the bottom showing through in places. */
function wadeSource(): SpriteDef {
  const frame = (p: number): Img => {
    const im = waterTile(rng(1640), p, METAL[0], METAL[1], null, METAL[2], 4);
    for (const [x, y] of [
      [3, 12],
      [4, 12],
      [11, 5],
      [12, 5],
      [12, 6],
    ] as const)
      wrap(im, x, y, LEAF[0]);
    return im;
  };
  return toSprite('tile.wade', GROUP, [0, 0], { flow_0: frame(0), flow_1: frame(1) });
}
/** Bad water: a green film that never closes, broken by slow bubbles. */
function murkSource(): SpriteDef {
  const frame = (p: number): Img => {
    const r = rng(1650);
    const im = fill(LEAF[0]);
    for (const [x, y] of scatter(r, 3)) {
      const w = 3 + Math.floor(r() * 3);
      for (let i = 0; i < w; i++) wrap(im, x + i + p, y, LEAF[2]);
      for (let i = 0; i < w - 1; i++) wrap(im, x + i + 1 + p, y + 1, LEAF[1]);
      if (r() < 0.4) wrap(im, x + 1 + p, y, LEAF[3]);
    }
    const [bx, by] = p === 0 ? [5, 9] : [12, 3];
    wrap(im, bx, by, LEAF[3]);
    wrap(im, bx + 1, by, LEAF[3]);
    wrap(im, bx, by + 1, LEAF[1]);
    return im;
  };
  return toSprite('tile.murk', GROUP, [0, 0], { flow_0: frame(0), flow_1: frame(1) });
}

// ---- Plants and marks

function cattail(v: number): SpriteDef {
  const im = new Img(16, 16);
  const stems = v === 0 ? [3, 7, 11] : [5, 9, 13];
  stems.forEach((x, i) => {
    const top = 2 + ((i * 3 + v * 2) % 4);
    im.rect(x, top + 4, x, 14, LEAF[2]);
    im.rect(x, top, x + 1, top + 4, BARK[1]);
    im.set(x, top, BARK[2]);
    im.set(x, top - 1, LEAF[2]);
    // A long blade beside each stem.
    for (let k = 0; k < 7; k++) im.set(x - 1 - (k > 4 ? 1 : 0), 14 - k, k % 2 ? LEAF[1] : LEAF[2]);
  });
  return mark(`tile.cattail_${v}`, im);
}

function lilypad(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, y, w] of [
    [2, 4, 4],
    [8, 9, 5],
    [10, 2, 3],
  ] as const) {
    im.rect(x, y, x + w, y + 2, LEAF[1]);
    im.rect(x + 1, y, x + w - 1, y, LEAF[2]);
    im.set(x + w, y + 1, null);
  }
  im.set(4, 4, 43);
  im.set(5, 4, 42);
  return mark('tile.lilypad', im);
}

/** An alder: a leaning dark trunk standing in its own roots, and a loose hanging crown. */
function alder(): SpriteDef[] {
  const trunk = new Img(16, 16);
  for (let y = 0; y < 15; y++) {
    const x = 7 + Math.round(Math.sin(y * 0.3));
    trunk.rect(x - 1, y, x + 2, y, BARK[0]);
    trunk.rect(x - 1, y, x, y, BARK[1]);
    if (y % 4 === 1) trunk.set(x, y, BARK[2]);
  }
  for (const [x, y] of [
    [4, 14],
    [5, 13],
    [10, 13],
    [11, 14],
    [12, 14],
  ] as const)
    trunk.set(x, y, BARK[1]);
  const crown = new Img(32, 32);
  const r = rng(1660);
  leafMass(crown, r, crownPuffs(r, 16, 13, 12, 8, 7), [8, 8, 9, 10, 10], 0.05);
  // Hanging moss under the crown.
  for (let x = 5; x < 27; x += 3) {
    let y = 31;
    while (y > 0 && crown.get(x, y) === null) y--;
    const len = 2 + Math.floor(r() * 5);
    for (let k = 1; k <= len; k++) crown.set(x, y + k, k === len ? LEAF[1] : LEAF[0]);
  }
  return [
    toSprite('tile.alder_trunk', GROUP, ORIGIN_TILE, { base: outlined(trunk) }),
    toSprite('tile.alder_canopy', GROUP, [16, 28], { base: outlined(crown) }),
  ];
}

/** A dead trunk standing in black water, hung with weed. */
function snag(v: number): SpriteDef {
  const im = new Img(16, 32);
  for (let y = 4 + v * 4; y < 30; y++) {
    const x = 7 + Math.round(Math.sin(y * 0.25 + v * 2));
    im.rect(x, y, x + 2, y, SOOT);
    im.set(x, y, GREY);
  }
  for (const [x0, y0, d] of [
    [9, 12, 1],
    [6, 17, -1],
    [9, 21, 1],
  ] as const)
    for (let k = 0; k < 4; k++) im.set(x0 + d * k, y0 - k, k < 2 ? SOOT : GREY);
  im.rect(4, 18, 4, 22, LEAF[1]);
  im.rect(12, 10, 12, 15, LEAF[1]);
  im.rect(5, 30, 12, 30, METAL[1]);
  return toSprite(`tile.snag_${v}`, GROUP, [8, 30], { base: outlined(im) });
}

/** The Grey Bank: reeds too thick and tall to push through, with fog standing in them. */
function reedwall(v: number): SpriteDef {
  const r = rng(1670 + v);
  const im = new Img(16, 32);
  for (let x = 0; x < 16; x++) {
    const top = 5 + Math.floor(r() * 9);
    const c = x % 3 === 0 ? GREY : x % 3 === 1 ? STONE[1] : LEAF[0];
    im.rect(x, top, x, 31, c);
    if (x % 4 === v) im.rect(x, top - 3, x, top, BARK[1]);
  }
  // Two drifts of fog, thinning upward.
  for (const y of [15, 24])
    for (let x = 0; x < 16; x++) {
      const w = Math.round(Math.sin((x + v * 5) * 0.6) * 1.5);
      im.set(x, y + w, STONE[3]);
      if ((x + v) % 2 === 0) im.set(x, y + w + 1, GREY);
    }
  return toSprite(`tile.reedwall_${v}`, GROUP, [8, 30], { base: im });
}

/** A white stake with a rag: low ground, wet at night. */
function whiteStake(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 3, 8, 14, PALE);
  im.rect(8, 3, 8, 14, GREY);
  im.rect(9, 4, 12, 6, LEAF[2]);
  im.rect(9, 4, 12, 4, LEAF[3]);
  return prop('tile.white_stake', im);
}

// ---- Boards

/** Weathered boards, long and dark: a seam every four rows, faint grain, a joint now and then. */
function deck(v: number): SpriteDef {
  const r = rng(1690 + v);
  const im = fill(BARK[1]);
  for (let y = 0; y < 16; y += 4) {
    im.rect(0, y + 3, 15, y + 3, BARK[0]);
    // Grain: a few short dark strokes along the board.
    for (let k = 0; k < 2; k++) {
      const x = Math.floor(r() * 16);
      const len = 2 + Math.floor(r() * 4);
      for (let i = 0; i < len; i++) wrap(im, x + i, y + 1, SOOT);
    }
  }
  if (v === 1) {
    im.rect(5, 4, 5, 6, BARK[0]);
    im.set(7, 5, SOOT);
    im.rect(12, 12, 12, 14, BARK[0]);
  }
  return ground(`tile.deck_${v}`, im);
}

/** The underside of a deck's south edge, drawn on the water below it: board ends and posts. */
function deckFoot(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 2, BARK[0]);
  for (let x = 0; x < 16; x += 4) im.rect(x, 0, x + 2, 1, BARK[1]);
  for (const x of [2, 12]) {
    im.rect(x, 3, x + 1, 9, WOOD[0]);
    im.set(x, 4, WOOD[1]);
    im.rect(x - 1, 10, x + 2, 10, METAL[1]);
  }
  im.rect(0, 3, 15, 4, DARK);
  for (const x of [2, 12]) im.rect(x, 3, x + 1, 4, WOOD[0]);
  return mark('tile.deck_foot', im);
}

/** A rope rail along a deck's edge. */
function ropeRail(dir: 'h' | 'v'): SpriteDef {
  const im = new Img(16, 16);
  if (dir === 'h') {
    im.rect(1, 5, 2, 14, WOOD[1]);
    im.rect(13, 5, 14, 14, WOOD[1]);
    for (let x = 0; x < 16; x++) {
      const dip = Math.round(Math.sin((x / 15) * Math.PI) * 2);
      im.set(x, 6 + dip, STRAW[1]);
      im.set(x, 10 + dip, STRAW[0]);
    }
  } else {
    im.rect(7, 0, 8, 4, WOOD[1]);
    im.rect(7, 11, 8, 15, WOOD[1]);
    im.rect(7, 0, 7, 15, STRAW[1]);
  }
  return prop(`tile.rope_${dir}`, im);
}

/** A lamp on a crooked pole: the Duckwalk's, one every 24 tiles. */
function lampPole(lit: boolean): SpriteDef {
  const im = new Img(16, 32);
  im.rect(6, 6, 7, 29, WOOD[0]);
  im.rect(6, 6, 6, 29, WOOD[1]);
  im.rect(6, 5, 12, 6, WOOD[0]);
  im.set(12, 7, METAL[0]);
  im.rect(10, 8, 14, 14, lit ? FLAME[2] : METAL[0]);
  im.rect(11, 9, 13, 12, lit ? FLAME[3] : METAL[1]);
  im.rect(10, 8, 14, 8, DARK);
  im.rect(10, 14, 14, 14, DARK);
  im.rect(4, 29, 9, 30, WOOD[0]);
  return tall(lit ? 'tile.lamp_pole' : 'tile.lamp_dark', im);
}

/** Tarred boards: Stiltwater's walls, black with the seams caulked. */
function tarWall(kind: 'plain' | 'window' | 'door' | 'counter'): SpriteDef {
  const r = rng(1700);
  const im = fill(SOOT);
  for (let y = 0; y < 16; y += 4) {
    im.rect(0, y, 15, y, STONE[0]);
    im.rect(0, y + 3, 15, y + 3, DARK);
  }
  speckle(im, r, BARK[0], 0.1);
  for (const [x, y] of [
    [4, 0],
    [11, 4],
    [6, 8],
    [13, 12],
  ] as const)
    im.rect(x, y, x, y + 3, DARK);
  if (kind === 'window') windowIn(im, 4, 3, 11, 10, STRAW, WOOD);
  if (kind === 'door') {
    im.rect(3, 2, 12, 15, WOOD[0]);
    im.rect(4, 3, 11, 15, WOOD[1]);
    for (const x of [6, 9]) im.rect(x, 3, x, 15, WOOD[0]);
    im.rect(4, 3, 11, 3, WOOD[2]);
    im.rect(10, 9, 10, 10, STRAW[2]);
  }
  if (kind === 'counter') {
    im.rect(1, 3, 14, 9, DARK);
    im.rect(2, 4, 13, 8, BARK[1]);
    for (const x of [3, 7, 11]) im.rect(x, 5, x + 1, 8, [LEAF[2], STRAW[2], 41][x % 3] as number);
    im.rect(0, 10, 15, 11, WOOD[2]);
    im.rect(0, 12, 15, 12, WOOD[0]);
  }
  return mark(`tile.wall_tar${kind === 'plain' ? '' : `_${kind}`}`, im);
}

/** Reed roofing: grey thatch in two deep courses, bound at the ridge. */
function reedRoof(row: 0 | 1, col: 'l' | 'm' | 'r'): SpriteDef {
  const r = rng(1710 + row * 3 + (col === 'l' ? 0 : col === 'm' ? 1 : 2));
  const im = fill(STONE[1]);
  for (const y0 of [0, 8])
    for (let x = 0; x < 16; x++) {
      const len = 4 + Math.floor(r() * 4);
      im.rect(x, y0, x, y0 + len, x % 4 === 0 ? STONE[2] : x % 4 === 2 ? LEAF[0] : STONE[1]);
      im.rect(x, y0 + 7, x, y0 + 7, STONE[0]);
    }
  if (row === 0) {
    im.rect(0, 0, 15, 2, STONE[2]);
    im.rect(0, 3, 15, 3, STONE[0]);
    for (const x of [3, 8, 13]) im.rect(x, 0, x, 3, STRAW[1]);
  } else {
    im.rect(0, 13, 15, 15, DARK);
    for (let x = 0; x < 16; x++) if (r() < 0.6) im.rect(x, 12, x, 13, STONE[1]);
  }
  if (col === 'l') im.rect(0, 0, 0, 15, STONE[0]);
  if (col === 'r') im.rect(15, 0, 15, 15, STONE[0]);
  return mark(`tile.roof_reed_${row}${col}`, im);
}

function smallProps(): SpriteDef[] {
  // A punt drawn up on the boards.
  const punt = new Img(32, 16);
  for (let x = 1; x < 31; x++) {
    const lift = x < 5 ? 5 - x : x > 26 ? x - 26 : 0;
    punt.rect(x, 7 - lift, x, 13 - lift, WOOD[0]);
    punt.set(x, 7 - lift, WOOD[2]);
    punt.set(x, 9 - lift, WOOD[1]);
  }
  punt.rect(11, 6, 12, 8, WOOD[2]);
  punt.rect(20, 6, 21, 8, WOOD[2]);
  // An eel trap: a woven basket on its side.
  const trap = new Img(16, 16);
  shadedEllipse(trap, 8, 10, 6, 4, STRAW);
  for (let x = 3; x < 14; x += 3) trap.rect(x, 7, x, 13, STRAW[0]);
  trap.rect(12, 8, 13, 12, DARK);
  // Cut turves stacked to dry, with air between them.
  const stack = new Img(16, 16);
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 3; k++) {
      const x = 2 + k * 4 + (row % 2);
      stack.rect(x, 12 - row * 3, x + 2, 13 - row * 3, BARK[row % 2 ? 1 : 0]);
      stack.rect(x, 12 - row * 3, x + 2, 12 - row * 3, BARK[2]);
    }
  // The face of a cutting: spade marks down dark peat.
  const cut = fill(BARK[0]);
  cut.rect(0, 0, 15, 1, LEAF[1]);
  cut.rect(0, 2, 15, 2, LEAF[0]);
  for (let x = 1; x < 16; x += 5) cut.rect(x, 3, x, 15, DARK);
  for (let x = 2; x < 16; x += 5) cut.rect(x, 4, x, 14, BARK[1]);
  cut.rect(0, 9, 15, 9, DARK);
  // The peat kiln.
  const kiln = new Img(32, 32);
  shadedEllipse(kiln, 16, 19, 13, 12, [BARK[0], BARK[1], BARK[2], BARK[3]]);
  kiln.rect(3, 28, 28, 30, BARK[0]);
  kiln.rect(12, 20, 19, 29, DARK);
  kiln.rect(13, 23, 18, 29, FLAME[1]);
  kiln.rect(14, 25, 17, 29, FLAME[2]);
  kiln.rect(14, 5, 18, 8, SOOT);
  // A still: a copper belly and a long neck.
  const still = new Img(16, 32);
  shadedEllipse(still, 8, 21, 6, 6, [BARK[0], WOOD[1], WOOD[2], WOOD[3]]);
  still.rect(7, 8, 9, 16, WOOD[1]);
  still.rect(7, 8, 7, 16, WOOD[2]);
  still.rect(9, 7, 13, 8, WOOD[1]);
  still.rect(13, 8, 13, 13, WOOD[0]);
  still.rect(4, 27, 12, 29, STONE[0]);
  still.rect(6, 28, 10, 28, FLAME[2]);
  // The rain cistern on Lamp Deck.
  const cistern = new Img(32, 32);
  cistern.rect(4, 8, 27, 29, WOOD[1]);
  for (let x = 4; x < 28; x += 4) cistern.rect(x, 8, x, 29, WOOD[0]);
  cistern.rect(4, 8, 6, 29, WOOD[2]);
  cistern.rect(3, 13, 28, 14, METAL[0]);
  cistern.rect(3, 23, 28, 24, METAL[0]);
  shadedEllipse(cistern, 15.5, 8, 12, 4, [METAL[0], METAL[0], METAL[1], METAL[2]]);
  // A rest bench, jars, and a tar barrel.
  const jars = new Img(16, 16);
  for (const [x, c] of [
    [3, 41],
    [7, LEAF[2]],
    [11, STRAW[2]],
  ] as const) {
    jars.rect(x, 6, x + 2, 13, METAL[1]);
    jars.rect(x, 9, x + 2, 13, c);
    jars.rect(x, 5, x + 2, 5, WOOD[1]);
  }
  return [
    prop('tile.punt', punt),
    prop('tile.eel_trap', trap),
    prop('tile.peat_stack', stack),
    mark('tile.peat_face', cut),
    tall('tile.peat_kiln', kiln),
    tall('tile.still', still),
    tall('tile.cistern', cistern),
    prop('tile.jars', jars),
  ];
}

// ---- The straight ruins

/** A stone cupboard, one of many alike: a dark front, a grille, and small lights in a row. */
function cabinet(v: number): SpriteDef {
  const frames: Record<string, Img> = {};
  for (let p = 0; p < 4; p++) {
    const im = new Img(16, 32);
    im.rect(1, 2, 14, 30, STONE[0]);
    im.rect(1, 2, 14, 2, STONE[2]);
    im.rect(1, 2, 1, 30, STONE[1]);
    im.rect(3, 5, 12, 27, DARK);
    for (let y = 7; y < 27; y += 4) {
      im.rect(3, y, 12, y + 2, METAL[0]);
      im.rect(4, y + 1, 7, y + 1, DARK);
      // Two lights a shelf, each on its own count.
      const a = (y * 3 + v * 5 + p) % 4;
      im.set(9, y + 1, a === 0 ? VIOLET[2] : a === 2 ? 14 : METAL[1]);
      im.set(11, y + 1, (a + v) % 4 === 1 ? LEAF[3] : METAL[1]);
    }
    frames[`blink_${p}`] = im;
  }
  return toSprite(`tile.row_cabinet_${v}`, GROUP, [8, 30], frames, {
    blink: { frames: ['blink_0', 'blink_1', 'blink_2', 'blink_3'], fps: v === 0 ? 2 : 3 },
  });
}

/** A cupboard long dead, its front fallen in. */
function cabinetRuin(): SpriteDef {
  const im = new Img(16, 32);
  im.rect(1, 12, 14, 30, STONE[0]);
  for (let x = 1; x < 15; x++) im.rect(x, 8 + ((x * 5) % 7), x, 14, STONE[0]);
  im.rect(1, 14, 1, 30, STONE[1]);
  im.rect(3, 17, 12, 27, DARK);
  im.rect(4, 22, 9, 23, METAL[0]);
  im.rect(2, 28, 7, 30, STONE[1]);
  return toSprite('tile.row_ruin', GROUP, [8, 30], { base: outlined(im) });
}

/** Roots overhead in a straight bundle, tied at equal gaps. */
function rootBundle(dir: 'h' | 'v'): SpriteDef {
  const im = new Img(16, 16);
  for (let k = 0; k < 5; k++) {
    const c = [BARK[0], BARK[1], SOOT, BARK[1], BARK[0]][k] as number;
    if (dir === 'h') im.rect(0, 5 + k, 15, 5 + k, c);
    else im.rect(5 + k, 0, 5 + k, 15, c);
  }
  if (dir === 'h') im.rect(7, 4, 8, 10, STRAW[1]);
  else im.rect(4, 7, 10, 8, STRAW[1]);
  return mark(`tile.root_bundle_${dir}`, im);
}

// ---- The Weir and the bell tower

function weirParts(): SpriteDef[] {
  const course = (seed: number): Img => {
    const im = fill(STONE[1]);
    const r = rng(seed);
    for (const y of [0, 5, 10]) {
      im.rect(0, y, 15, y, STONE[2]);
      im.rect(0, y + 4, 15, y + 4, STONE[0]);
      const x = (y * 3 + seed) % 16;
      im.rect(x, y, x, y + 4, STONE[0]);
      im.rect((x + 8) % 16, y, (x + 8) % 16, y + 4, STONE[0]);
    }
    im.rect(0, 15, 15, 15, STONE[0]);
    speckle(im, r, LEAF[0], 0.08);
    return im;
  };
  const wall = course(1720);
  const top = course(1721);
  top.rect(0, 0, 15, 5, STONE[2]);
  top.rect(0, 0, 15, 1, STONE[3]);
  for (const x of [3, 11]) top.rect(x, 0, x + 1, 3, STONE[0]);
  const glass = course(1722);
  windowIn(glass, 4, 3, 11, 11, METAL, STONE);
  // A sluice: iron in stone, with a wet foot.
  const gate = course(1723);
  gate.rect(2, 1, 13, 15, METAL[0]);
  for (const x of [4, 7, 10]) gate.rect(x, 1, x, 15, METAL[1]);
  gate.rect(2, 6, 13, 7, METAL[2]);
  gate.rect(2, 13, 13, 15, LEAF[0]);
  // Water falling through the open sluice.
  const falls: Record<string, Img> = {};
  for (const p of [0, 1]) {
    const im = fill(METAL[1]);
    for (let x = 0; x < 16; x += 3) {
      im.rect(x + p, 0, x + p, 15, METAL[2]);
      im.rect(x + 1 + p, (x * 5) % 9, x + 1 + p, ((x * 5) % 9) + 6, PALE);
    }
    im.rect(0, 12, 15, 15, METAL[3]);
    falls[`fall_${p}`] = im;
  }
  // The winding wheel on the gatehouse.
  const wheel = new Img(32, 32);
  for (let a = 0; a < 128; a++) {
    const t = (a / 128) * Math.PI * 2;
    const x = 16 + Math.round(Math.cos(t) * 12);
    const y = 16 + Math.round(Math.sin(t) * 12);
    wheel.rect(x, y, x + 1, y + 1, METAL[1]);
  }
  for (let k = -11; k <= 11; k++) {
    wheel.rect(16 + k, 16, 16 + k, 17, METAL[1]);
    wheel.rect(16, 16 + k, 17, 16 + k, METAL[1]);
    wheel.set(16 + Math.round(k * 0.72), 16 + Math.round(k * 0.72), METAL[0]);
    wheel.set(16 - Math.round(k * 0.72), 16 + Math.round(k * 0.72), METAL[0]);
  }
  wheel.rect(14, 14, 19, 19, METAL[2]);
  // The bell tower: courses, an open belfry with the bell in it, and a broken cap.
  const tw = course(1730);
  const twL = course(1731);
  twL.rect(0, 0, 1, 15, STONE[2]);
  const twR = course(1732);
  twR.rect(13, 0, 15, 15, STONE[0]);
  const belfry = course(1733);
  belfry.rect(3, 2, 12, 15, DARK);
  shadedEllipse(belfry, 7.5, 9, 4, 5, STRAW);
  belfry.rect(3, 13, 12, 13, STRAW[0]);
  belfry.rect(7, 14, 8, 15, STRAW[0]);
  const cap = new Img(16, 16);
  for (let y = 2; y < 16; y++) {
    const half = Math.min(7, Math.floor(y * 0.5));
    cap.rect(8 - half, y, 7 + half, y, STONE[0]);
    cap.rect(8 - half, y, 8 - Math.floor(half / 2), y, STONE[1]);
  }
  cap.rect(10, 6, 15, 9, null);
  const foot = course(1734);
  foot.rect(0, 11, 15, 12, METAL[1]);
  foot.rect(0, 13, 15, 15, METAL[0]);
  return [
    mark('tile.wall_weir', wall),
    mark('tile.wall_weir_top', top),
    mark('tile.wall_weir_glass', glass),
    mark('tile.weir_gate', gate),
    toSprite('tile.weir_fall', GROUP, ORIGIN_TILE, falls, {
      fall: { frames: ['fall_0', 'fall_1'], fps: 5 },
    }),
    tall('tile.weir_wheel', wheel),
    mark('tile.bell_shaft', tw),
    mark('tile.bell_shaft_l', twL),
    mark('tile.bell_shaft_r', twR),
    mark('tile.bell_belfry', belfry),
    mark('tile.bell_cap', cap),
    mark('tile.bell_foot', foot),
  ];
}

/** Stiltwater's lamp mast, in three tiles: the foot, a length of pole, and the great lamp. */
function mast(): SpriteDef[] {
  const pole = new Img(16, 16);
  pole.rect(6, 0, 9, 15, WOOD[1]);
  pole.rect(6, 0, 6, 15, WOOD[2]);
  pole.rect(9, 0, 9, 15, WOOD[0]);
  pole.rect(5, 4, 10, 5, STRAW[0]);
  const foot = new Img(16, 16);
  foot.rect(6, 0, 9, 13, WOOD[1]);
  foot.rect(6, 0, 6, 13, WOOD[2]);
  for (let k = 0; k < 5; k++) {
    foot.rect(5 - k, 9 + k, 5 - k, 14, WOOD[0]);
    foot.rect(10 + k, 9 + k, 10 + k, 14, WOOD[0]);
  }
  const lamp = new Img(16, 16);
  lamp.rect(2, 3, 13, 14, METAL[0]);
  lamp.rect(3, 4, 12, 13, FLAME[2]);
  lamp.rect(4, 5, 11, 11, FLAME[3]);
  lamp.rect(6, 6, 9, 9, PALE);
  lamp.rect(7, 4, 8, 13, FLAME[1]);
  lamp.rect(1, 2, 14, 3, SOOT);
  lamp.rect(5, 0, 10, 1, SOOT);
  return [mark('tile.mast_foot', foot), mark('tile.mast_pole', pole), mark('tile.mast_lamp', lamp)];
}

// ---- Sights above the player's tier

function sights(): SpriteDef[] {
  // Stones that hang in the air, small with distance (tier 8).
  const crown = new Img(48, 32);
  for (const [x, y, w] of [
    [9, 20, 6],
    [22, 11, 9],
    [37, 17, 5],
    [30, 25, 3],
  ] as const) {
    shadedEllipse(crown, x, y, w, w * 0.45, STONE);
    for (let k = 0; k < w; k++)
      crown.rect(x - w + k + 1, y + 1, x + w - k - 1, y + 1 + k, STONE[0]);
    crown.rect(x - w + 2, y - 1, x + w - 3, y - 1, LEAF[1]);
  }
  // A glow like glass, low on the northern sky (tier 7).
  const glow = new Img(48, 16);
  for (let x = 0; x < 48; x++) {
    const h = Math.round(Math.sin((x / 47) * Math.PI) * 8 + (x % 5 === 0 ? 2 : 0));
    glow.rect(x, 14 - h, x, 14, x % 7 === 0 ? PALE : 15);
    if (h > 4) glow.rect(x, 14 - h + 3, x, 14, STRAW[3]);
  }
  // Tall shapes standing in the fog past the Grey Bank.
  const shapes = new Img(48, 48);
  for (const [x, top, w] of [
    [8, 10, 4],
    [23, 2, 5],
    [38, 14, 4],
  ] as const) {
    shapes.rect(x, top, x + w, 45, STONE[1]);
    shapes.rect(x, top, x, 45, STONE[2]);
    shapes.rect(x + 1, top - 2, x + w - 1, top, STONE[1]);
    for (let y = 30; y < 46; y += 2) for (let k = 0; k <= w; k += 2) shapes.set(x + k, y, null);
  }
  return [
    toSprite('tile.far_stones', GROUP, [24, 30], { base: crown }),
    toSprite('tile.far_glass', GROUP, [24, 14], { base: glow }),
    toSprite('tile.far_shapes', GROUP, [24, 46], { base: shapes }),
  ];
}

/** The dark round hole a diver goes down, in the shallows: a ring of still water round black. */
function diveHole(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (const p of [0, 1]) {
    const im = new Img(16, 16);
    shadedEllipse(im, 8, 8, 7.4, 5.6, [METAL[1], METAL[1], METAL[2], METAL[2]]);
    shadedEllipse(im, 8, 8, 6, 4.4, [DARK, DARK, DARK, STONE[0]]);
    im.set(6 + p * 3, 7 - p, METAL[2]);
    im.set(9 - p * 2, 9, METAL[1]);
    frames[`ring_${p}`] = im;
  }
  frames.base = frames.ring_0 as Img;
  return toSprite('prop.dive_hole', 'core', [8, 12], frames, {
    ring: { frames: ['ring_0', 'ring_1'], fps: 2 },
  });
}

/** Two black poles with foot rests, drawn under whoever is up on them. The stride swaps the feet. */
function stiltPoles(v: number): SpriteDef {
  const im = new Img(16, 20);
  for (const [x, up] of [
    [4, v === 1 ? 2 : 0],
    [11, v === 2 ? 2 : 0],
  ] as const) {
    im.rect(x, 0, x, 18 - up, WOOD[1]);
    im.set(x, 0, WOOD[3]);
    im.rect(x - 1, 8 - up, x + 1, 8 - up, WOOD[3]);
    im.set(x, 19 - up, DARK);
  }
  return toSprite(`fx.stilts_${v}`, 'core', [8, 18], { base: im });
}

/** The water line round a wader's shins: dark water over the feet with a pale edge. */
function wadeLine(v: number): SpriteDef {
  const im = new Img(14, 6);
  im.rect(1, 1, 12, 5, METAL[0]);
  im.rect(0, 2, 13, 4, METAL[0]);
  for (let x = 1; x < 13; x++) im.set(x, (x + v * 2) % 5 < 2 ? 0 : 1, METAL[2]);
  return toSprite(`fx.wade_line_${v}`, 'core', [7, 4], { base: im });
}

/** Three bubbles that rise where a diver swims. */
function bubbles(v: number): SpriteDef {
  const im = new Img(10, 10);
  for (const [x, y, r] of [
    [3, 6 - v, 1],
    [7, 4 - v, 1],
    [5, 8 - v * 2, 0],
  ] as const) {
    im.rect(x - r, y - r, x + r, y + r, METAL[2]);
    im.set(x - r, y - r, STONE[3]);
  }
  return toSprite(`fx.bubbles_${v}`, 'core', [5, 5], { base: im });
}

// ---- The dungeons' working parts (POW-M9-03 part A). Each lever has an `up` and a `down`.

const lever2 = (id: string, up: Img, down: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(up.w / 2), up.h - 2], { up: outlined(up), down: outlined(down) });

/** The Still's tap: a copper pipe out of the floor with a wheel on it. Open, it runs. */
function stillTap(): SpriteDef {
  const draw = (on: boolean): Img => {
    const im = new Img(16, 20);
    im.rect(6, 6, 9, 17, BARK[1]);
    im.rect(6, 6, 6, 17, FLAME[1]);
    im.rect(4, 16, 11, 18, BARK[0]);
    im.rect(9, 9, 13, 11, BARK[1]);
    im.rect(9, 9, 13, 9, FLAME[1]);
    im.rect(12, 11, 13, 13, BARK[1]);
    if (on) {
      im.rect(12, 14, 13, 18, METAL[3]);
      im.rect(11, 18, 14, 18, METAL[2]);
    }
    shadedEllipse(im, 7.5, 4, on ? 2 : 5, 3, [FLAME[0], FLAME[0], FLAME[1], FLAME[2]]);
    im.set(7, 4, DARK);
    return im;
  };
  return lever2('prop.still_tap', draw(false), draw(true));
}

/** A tub with a scoop: heaped with salt, or tipped out and empty. */
function tub(id: string, heap: Tones4): SpriteDef {
  const draw = (spent: boolean): Img => {
    const im = new Img(18, 16);
    im.rect(2, 6, 15, 14, WOOD[1]);
    for (let x = 3; x < 15; x += 3) im.rect(x, 7, x, 13, WOOD[0]);
    for (const y of [9, 13]) im.rect(2, y, 15, y, METAL[0]);
    shadedEllipse(im, 8.5, 6, 6.4, 2.6, spent ? [DARK, DARK, SOOT, SOOT] : heap);
    if (!spent) shadedEllipse(im, 8.5, 4.4, 4, 2.4, heap);
    return im;
  };
  return lever2(id, draw(false), draw(true));
}

/** The court's brand: a stone hand on a post, pointing at whoever comes in. */
function courtBrand(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(16, 24);
    im.rect(6, 11, 9, 21, STONE[1]);
    im.rect(6, 11, 6, 21, STONE[2]);
    im.rect(4, 20, 11, 22, STONE[0]);
    im.rect(4, 4, 11, 11, STONE[2]);
    im.rect(4, 4, 11, 5, STONE[3]);
    im.rect(6, 11, 8, 14, STONE[3]);
    for (const x of [6, 8, 10]) im.rect(x, 7, x, 10, STONE[0]);
    im.set(7, 14, lit ? FLAME[2] : VIOLET[2]);
    im.set(7, 13, lit ? FLAME[1] : VIOLET[1]);
    return im;
  };
  return lever2('prop.court_brand', draw(false), draw(true));
}

/** The court's totem: a black oak head on a stake. Holding a mark, its eyes and mouth are lit. */
function courtTotem(): SpriteDef {
  const draw = (held: boolean): Img => {
    const im = new Img(16, 26);
    im.rect(5, 3, 10, 23, BARK[0]);
    im.rect(4, 4, 11, 13, BARK[1]);
    im.rect(4, 4, 5, 13, BARK[2]);
    im.rect(3, 2, 12, 4, BARK[0]);
    im.rect(4, 1, 11, 1, BARK[1]);
    const c = held ? VIOLET[3] : DARK;
    im.rect(5, 6, 6, 7, c);
    im.rect(9, 6, 10, 7, c);
    im.rect(6, 10, 9, 11, c);
    if (held) im.set(7, 9, VIOLET[2]);
    for (const y of [15, 18, 21]) im.rect(5, y, 10, y, WOOD[1]);
    return im;
  };
  return lever2('prop.court_totem', draw(false), draw(true));
}

/** The Still's bench: glass on a plank, and a flask that is full once something is brewed. */
function stillBench(): SpriteDef {
  const draw = (brewed: boolean): Img => {
    const im = new Img(20, 20);
    im.rect(1, 10, 18, 12, WOOD[2]);
    im.rect(1, 13, 18, 13, WOOD[0]);
    for (const x of [2, 16]) im.rect(x, 13, x + 1, 18, WOOD[1]);
    im.rect(3, 5, 5, 9, METAL[2]);
    im.rect(4, 2, 4, 5, METAL[3]);
    im.rect(8, 7, 9, 9, STONE[3]);
    shadedEllipse(im, 14, 7, 3, 3, brewed ? VIOLET : [METAL[0], METAL[1], METAL[2], METAL[3]]);
    im.rect(13, 1, 14, 4, METAL[2]);
    if (brewed) im.set(13, 6, PALE);
    return im;
  };
  return lever2('prop.still_bench', draw(false), draw(true));
}

/** The court's dock: a rail to stand at with a book on it, open once the case is read. */
function courtDock(): SpriteDef {
  const draw = (read: boolean): Img => {
    const im = new Img(20, 18);
    im.rect(1, 7, 18, 8, WOOD[3]);
    im.rect(1, 9, 18, 9, WOOD[0]);
    for (let x = 2; x < 18; x += 4) im.rect(x, 9, x + 1, 16, WOOD[1]);
    if (read) {
      im.rect(5, 4, 14, 6, STRAW[3]);
      im.rect(9, 4, 10, 6, STRAW[1]);
      im.rect(6, 5, 8, 5, BARK[1]);
      im.rect(11, 5, 13, 5, BARK[1]);
    } else im.rect(7, 4, 12, 6, BARK[2]);
    return im;
  };
  return lever2('prop.court_dock', draw(false), draw(true));
}

/** The Heron's basin: a ring of stones round still water, for what is laid in it. */
function heronBasin(): SpriteDef {
  const im = new Img(20, 16);
  shadedEllipse(im, 10, 9, 9, 6, STONE);
  shadedEllipse(im, 10, 9, 7, 4.2, [DARK, METAL[0], METAL[0], METAL[1]]);
  im.rect(6, 8, 9, 8, METAL[2]);
  im.set(12, 10, METAL[2]);
  return toSprite('prop.heron_basin', GROUP, [10, 14], { base: outlined(im) });
}

/** The bell post by the Heron's pool: a black arm with an empty hook. */
function bellPost(): SpriteDef {
  const im = new Img(16, 26);
  im.rect(3, 2, 5, 23, BARK[1]);
  im.rect(3, 2, 3, 23, BARK[2]);
  im.rect(3, 2, 13, 3, BARK[2]);
  im.rect(5, 5, 7, 5, BARK[0]);
  im.set(6, 4, BARK[0]);
  for (const [x, y] of [
    [12, 4],
    [12, 5],
    [12, 6],
    [11, 7],
    [10, 6],
  ] as const)
    im.set(x, y, METAL[3]);
  im.rect(1, 22, 8, 24, STONE[0]);
  return toSprite('prop.heron_bell_post', GROUP, [8, 24], { base: outlined(im) });
}

/**
 * What its requests, quest lines and hidden quests stand on the land (POW-M9-03 part B): a leaning
 * stake, a marked gauge, broken plank ends, a sleeping Hexcap, a traveler asleep in the reeds, a
 * covered figure in the peat, a jammed gate, a jar of lights, the drowned bell and a bare shrine.
 */
function storyProps(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img) => void): SpriteDef => {
    const im = new Img(16, 16);
    paint(im);
    return prop(id, im);
  };
  return [
    draw('prop.sm_stake', (im) => {
      for (let k = 0; k < 10; k++) im.rect(4 + (k >> 1), 13 - k, 5 + (k >> 1), 13 - k, PALE);
      for (let k = 0; k < 10; k += 3) im.set(5 + (k >> 1), 13 - k, GREY);
      im.rect(8, 3, 10, 4, FLAME[1]);
      im.rect(2, 13, 9, 14, BARK[1]);
      im.rect(3, 13, 6, 13, BARK[2]);
    }),
    draw('prop.sm_gauge', (im) => {
      im.rect(6, 1, 9, 14, STRAW[3]);
      im.rect(9, 1, 9, 14, STRAW[1]);
      for (let y = 3; y < 14; y += 2) im.rect(6, y, y % 4 === 3 ? 8 : 7, y, DARK);
      im.rect(6, 9, 9, 10, LEAF[1]);
      im.rect(6, 1, 9, 1, FLAME[2]);
      im.rect(4, 14, 11, 14, METAL[1]);
    }),
    draw('prop.sm_plank_gap', (im) => {
      im.rect(0, 6, 4, 8, BARK[2]);
      im.rect(0, 6, 4, 6, BARK[3]);
      im.rect(0, 10, 3, 12, BARK[1]);
      im.rect(0, 10, 3, 10, BARK[2]);
      im.rect(12, 6, 15, 8, BARK[2]);
      im.rect(12, 6, 15, 6, BARK[3]);
      im.rect(11, 10, 15, 12, BARK[1]);
      im.rect(11, 10, 15, 10, BARK[2]);
      im.set(5, 7, BARK[1]);
      im.set(10, 11, BARK[0]);
      im.rect(6, 9, 9, 9, METAL[1]);
    }),
    draw('prop.sm_hexcap_asleep', (im) => {
      shadedEllipse(im, 8, 7, 6, 4, VIOLET);
      for (const [x, y] of [
        [5, 5],
        [8, 4],
        [11, 6],
        [7, 7],
      ] as const)
        im.set(x, y, PALE);
      im.rect(6, 10, 10, 13, STRAW[3]);
      im.rect(10, 10, 10, 13, STRAW[1]);
      im.rect(6, 11, 7, 11, DARK);
      im.rect(9, 11, 10, 11, DARK);
      im.rect(4, 13, 12, 14, LEAF[1]);
    }),
    draw('prop.sm_sick_traveler', (im) => {
      im.rect(1, 9, 14, 13, WOOD[1]);
      im.rect(1, 9, 14, 9, WOOD[2]);
      im.rect(5, 7, 14, 11, METAL[1]);
      im.rect(5, 7, 14, 7, METAL[2]);
      for (let x = 7; x < 14; x += 3) im.rect(x, 8, x, 11, METAL[0]);
      im.rect(2, 7, 4, 10, STRAW[3]);
      im.rect(1, 6, 4, 7, WOOD[0]);
      im.rect(3, 9, 4, 9, DARK);
    }),
    draw('prop.sm_peat_figure', (im) => {
      im.rect(1, 8, 14, 13, BARK[0]);
      im.rect(1, 8, 14, 8, BARK[1]);
      im.rect(3, 6, 13, 11, STRAW[1]);
      im.rect(3, 6, 13, 6, STRAW[2]);
      im.rect(4, 5, 6, 6, STRAW[2]);
      for (const [x, y] of [
        [6, 8],
        [9, 7],
        [11, 9],
        [7, 10],
      ] as const)
        im.rect(x, y, x + 1, y, STRAW[0]);
      im.rect(12, 11, 14, 12, WOOD[1]);
      im.set(13, 12, METAL[3]);
    }),
    draw('prop.sm_jammed_gate', (im) => {
      im.rect(1, 1, 2, 14, STONE[2]);
      im.rect(13, 1, 14, 14, STONE[1]);
      for (let k = 0; k < 10; k++) im.rect(3 + k, 4 + (k >> 2), 3 + k, 11 + (k >> 2), METAL[1]);
      for (let k = 0; k < 10; k++) im.set(3 + k, 4 + (k >> 2), METAL[3]);
      for (const x of [5, 8, 11]) im.rect(x, 6, x, 12, METAL[0]);
      im.rect(4, 11, 7, 13, WOOD[1]);
      im.rect(4, 11, 7, 11, WOOD[2]);
    }),
    draw('prop.sm_light_jar', (im) => {
      im.rect(5, 5, 10, 13, METAL[2]);
      im.rect(5, 5, 5, 12, METAL[3]);
      im.rect(6, 7, 9, 12, METAL[1]);
      im.rect(5, 3, 10, 4, WOOD[2]);
      im.rect(7, 9, 8, 10, STRAW[3]);
      im.set(7, 8, STRAW[2]);
      im.set(8, 11, STRAW[2]);
      im.set(6, 9, STRAW[1]);
      im.set(9, 10, STRAW[1]);
    }),
    draw('prop.sm_drowned_bell', (im) => {
      im.rect(5, 2, 9, 4, LEAF[1]);
      im.rect(4, 5, 10, 9, LEAF[2]);
      im.rect(3, 10, 12, 11, LEAF[1]);
      im.rect(5, 4, 6, 9, LEAF[3]);
      im.rect(7, 12, 8, 13, STRAW[1]);
      im.rect(1, 13, 5, 14, METAL[1]);
      im.rect(10, 13, 14, 14, METAL[1]);
      im.set(9, 6, STRAW[2]);
      im.set(8, 8, STRAW[2]);
    }),
    draw('prop.sm_reed_shrine', (im) => {
      im.rect(2, 11, 13, 14, STONE[1]);
      im.rect(2, 11, 13, 11, STONE[3]);
      im.rect(4, 7, 11, 10, STONE[2]);
      im.rect(4, 7, 11, 7, STONE[3]);
      im.rect(6, 6, 9, 6, STONE[0]);
      im.rect(2, 3, 3, 10, BARK[2]);
      im.rect(12, 3, 13, 10, BARK[1]);
      im.rect(1, 1, 14, 2, STRAW[2]);
      im.rect(1, 1, 14, 1, STRAW[3]);
    }),
  ];
}

/** Every sprite of Sunken Mire's own art. */
export function sunkenMireSprites(): SpriteDef[] {
  const water = (id: string, source: SpriteDef, rim: number): SpriteDef =>
    autotileSprite({ id, source, frames: ['flow_0', 'flow_1'], rim, group: GROUP });
  return [
    stillTap(),
    tub('prop.salt_tub', [STONE[2], STONE[3], PALE, PALE]),
    tub('prop.toad_jar', [LEAF[0], LEAF[1], LEAF[2], LEAF[3]]),
    courtBrand(),
    courtTotem(),
    heronBasin(),
    bellPost(),
    stillBench(),
    courtDock(),
    deck(0),
    deck(1),
    peat(0),
    peat(1),
    sedge(0),
    sedge(1),
    sedge(2),
    lowbog(0),
    lowbog(1),
    water('auto.blackwater', deepSource(), METAL[0]),
    water('auto.wade', wadeSource(), METAL[1]),
    water('auto.murk', murkSource(), LEAF[1]),
    cattail(0),
    cattail(1),
    lilypad(),
    ...alder(),
    snag(0),
    snag(1),
    reedwall(0),
    reedwall(1),
    whiteStake(),
    deckFoot(),
    ropeRail('h'),
    ropeRail('v'),
    lampPole(true),
    lampPole(false),
    tarWall('plain'),
    tarWall('window'),
    tarWall('door'),
    tarWall('counter'),
    ...([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => reedRoof(row, col)),
    ),
    ...smallProps(),
    cabinet(0),
    cabinet(1),
    cabinetRuin(),
    rootBundle('h'),
    rootBundle('v'),
    ...weirParts(),
    ...mast(),
    ...sights(),
    diveHole(),
    ...storyProps(),
    stiltPoles(0),
    stiltPoles(1),
    stiltPoles(2),
    wadeLine(0),
    wadeLine(1),
    bubbles(0),
    bubbles(1),
  ];
}
