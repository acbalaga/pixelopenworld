import { ball, sculpt, stroke, tube } from './creatureKit';
import { stall } from './propSizes';
import type { SpriteDef } from '../types';
import { Img, layCourses, outlined, rng, speckle, type Tones4, toSprite } from './img';
import { doorIn, fill, shingles, windowIn, wrap } from './groundKit';

/**
 * Generated art for the Hearthford slice: square paving, bridge, cave rock, buildings, fences,
 * and the puzzle fixtures. Seeded like the other generators, so the same code is the same art.
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const METAL: Tones4 = [28, 29, 30, 31];
const FIRE: Tones4 = [20, 21, 22, 23];
const WATER: Tones4 = [12, 13, 14, 15];
const GOLD: Tones4 = [44, 45, 46, 47];
const DARK = 0;
const ORIGIN_TILE = [8, 14] as const;
const ORIGIN_FEET = [8, 15] as const;

/** Paving: courses of worn, rounded setts in recessed mortar, two variants that join. */
function cobble(v: number): SpriteDef {
  const r = rng(300 + v);
  const im = fill(STONE[1]);
  layCourses(im, r, [STONE[1], STONE[1], STONE[2], STONE[2]], [5, 5, 6], 0, 1);
  // Here and there a sett catches the light, or has sunk.
  for (let k = 0; k < 5 + v * 2; k++) {
    const x = Math.floor(r() * 16);
    const y = ([0, 5, 10] as const)[Math.floor(r() * 3)] as number;
    if (im.get(x, y) !== STONE[2]) continue;
    wrap(im, x, y, STONE[3]);
    if (im.get(x + 1, y) === STONE[2]) wrap(im, x + 1, y, STONE[3]);
  }
  return toSprite(`tile.cobble_${v}`, 'core', [0, 0], { base: im });
}

/** Bridge boards running east to west. */
function planks(): SpriteDef {
  const r = rng(310);
  const im = fill(WOOD[2]);
  // Four boards: a lit upper edge, a dark gap below, butt joints and nails, a little grain.
  for (const [i, y] of [0, 4, 8, 12].entries()) {
    im.rect(0, y, 15, y, WOOD[3]);
    im.rect(0, y + 3, 15, y + 3, WOOD[0]);
    const joint = [11, 4, 14, 7][i] as number;
    im.rect(joint, y, joint, y + 2, WOOD[0]);
    im.set(joint - 2, y + 1, WOOD[1]);
    im.set((joint + 2) % 16, y + 1, WOOD[1]);
    const g = Math.floor(r() * 12);
    im.rect(g, y + 2, g + 3, y + 2, WOOD[1]);
  }
  return toSprite('tile.planks_0', 'core', [0, 0], { base: im });
}

function caveFloor(v: number): SpriteDef {
  const r = rng(320 + v);
  const im = fill(STONE[1]);
  // Broad worn plates with hairline cracks between, and a few loose chips.
  speckle(im, r, STONE[0], 0.05);
  let x = 2 + Math.floor(r() * 5);
  for (let y = 0; y < 7 + v * 3; y++) {
    wrap(im, x, y, STONE[0]);
    if (r() < 0.5) x += r() < 0.5 ? -1 : 1;
  }
  for (let k = 0; k < 6; k++) wrap(im, x + k, 7 + v * 3 + (k > 3 ? 1 : 0), STONE[0]);
  for (let k = 0; k < 3; k++) {
    const cx = Math.floor(r() * 15);
    const cy = Math.floor(r() * 14);
    im.rect(cx, cy, cx + 1, cy, STONE[2]);
    wrap(im, cx + 1, cy + 1, STONE[0]);
  }
  return toSprite(`tile.cave_floor_${v}`, 'core', [0, 0], { base: im });
}

/** Wall tops are dark rock seen from above. */
function wallTop(): SpriteDef {
  const r = rng(330);
  const im = fill(0);
  // Rounded lumps of rock, barely lit, so the mass reads as solid and not as static.
  for (let k = 0; k < 4; k++) {
    const x = Math.floor(r() * 16);
    const y = Math.floor(r() * 16);
    const w = 3 + Math.floor(r() * 3);
    for (let i = 1; i < w; i++) wrap(im, x + i, y, STONE[0]);
    wrap(im, x, y + 1, STONE[0]);
    wrap(im, x + 1, y + 1, STONE[0]);
  }
  return toSprite('tile.cave_wall_top', 'core', ORIGIN_TILE, { base: im });
}

/** The lit face of a wall, with blocky rock courses. */
function wallFace(torch: boolean): SpriteDef {
  const frame = (flame: number): Img => {
    const im = fill(STONE[0]);
    // Rough courses: a lit lip where the face meets the top, big blocks, a dark foot.
    layCourses(im, rng(331), [0, STONE[0], STONE[1], STONE[2]], [6, 6], 2, 0.4);
    im.rect(0, 0, 15, 0, STONE[3]);
    im.rect(0, 1, 15, 1, STONE[2]);
    im.rect(0, 14, 15, 15, STONE[0]);
    im.rect(0, 15, 15, 15, DARK);
    if (torch) {
      im.rect(7, 6, 8, 12, WOOD[1]);
      im.rect(6, 5, 9, 6, METAL[1]);
      // Light on the stones round the bracket.
      for (const [x, y] of [
        [4, 3],
        [4, 5],
        [11, 3],
        [11, 5],
        [5, 7],
        [10, 7],
      ] as const)
        im.set(x, y, FIRE[0]);
      // The flame leans one way, then the other, and throws its tip off.
      const lean = [0, 1, 0, -1][flame] as number;
      im.rect(6, 3, 9, 4, FIRE[1]);
      im.rect(7 + Math.min(0, lean), 1, 8 + Math.max(0, lean), 2, FIRE[1]);
      im.rect(7, 2, 8, 4, FIRE[2]);
      im.rect(7, 3 + (flame % 2), 8, 4, FIRE[3]);
      im.set(7 + (lean > 0 ? 1 : 0) + lean, flame % 2 === 0 ? 0 : 1, FIRE[2]);
    }
    return im;
  };
  if (!torch) return toSprite('tile.cave_wall_face', 'core', ORIGIN_TILE, { base: frame(0) });
  return toSprite(
    'tile.torch',
    'core',
    ORIGIN_TILE,
    { flame_0: frame(0), flame_1: frame(1), flame_2: frame(2), flame_3: frame(3) },
    { flame: { frames: ['flame_0', 'flame_1', 'flame_2', 'flame_3'], fps: 8 } },
  );
}

/** A doorway cut in a cave wall, dark inside with a lintel. */
function arch(): SpriteDef {
  const im = fill(0);
  im.rect(0, 0, 15, 1, STONE[2]);
  im.rect(0, 0, 1, 15, STONE[1]);
  im.rect(14, 0, 15, 15, STONE[1]);
  im.rect(2, 2, 13, 15, 0);
  im.rect(2, 2, 13, 2, STONE[0]);
  im.rect(0, 14, 15, 15, STONE[0]);
  im.rect(2, 12, 13, 15, STONE[0]);
  return toSprite('tile.cave_arch', 'core', ORIGIN_TILE, { base: im });
}

/** A timber doorway standing open on a lit room: for the inside and outside of a house (G6a: the inn stairs read as a hole). */
function openDoor(): SpriteDef {
  const im = fill(WOOD[1]);
  // Frame: lintel and posts.
  im.rect(0, 0, 15, 1, WOOD[2]);
  im.rect(0, 0, 1, 15, WOOD[0]);
  im.rect(15, 0, 15, 15, WOOD[0]);
  // The room beyond: warm wall above, boards below, a lit edge along the floor.
  im.rect(1, 2, 14, 15, WOOD[1]);
  im.rect(1, 2, 14, 3, WOOD[0]);
  im.rect(1, 11, 14, 15, WOOD[2]);
  im.rect(1, 11, 14, 11, WOOD[3]);
  for (const x of [4, 8, 12]) im.rect(x, 12, x, 15, WOOD[1]);
  // The leaf, swung back against the left post.
  im.rect(1, 2, 3, 15, WOOD[1]);
  im.rect(1, 2, 1, 15, WOOD[3]);
  im.rect(3, 2, 3, 15, WOOD[0]);
  im.set(2, 8, GOLD[2]);
  return toSprite('tile.door_open', 'core', ORIGIN_TILE, { base: im });
}

type RoofColor = 'red' | 'slate';
const ROOFS: Record<RoofColor, Tones4> = { red: FIRE, slate: [16, 17, 18, 19] };

/** A roof piece. `row` 0 is the ridge row, 1 the eave. `col` is l, m or r. */
function roof(color: RoofColor, row: 0 | 1, col: 'l' | 'm' | 'r'): SpriteDef {
  const t = ROOFS[color];
  const im = shingles(t);
  if (row === 0) {
    // The ridge cap: a rounded row of half tiles that catches the most light.
    im.rect(0, 1, 15, 3, t[2]);
    im.rect(0, 1, 15, 1, t[3]);
    im.rect(0, 4, 15, 4, t[0]);
    for (const x of [3, 7, 11, 15]) im.rect(x, 2, x, 3, t[0]);
  }
  if (row === 1) {
    // The eave: the last tiles, a board under them and the shadow they throw.
    im.rect(0, 12, 15, 12, t[0]);
    im.rect(0, 13, 15, 13, WOOD[2]);
    im.rect(0, 14, 15, 14, WOOD[0]);
    im.rect(0, 15, 15, 15, DARK);
  }
  if (col === 'l') im.rect(0, 0, 0, 15, DARK);
  if (col === 'r') im.rect(15, 0, 15, 15, DARK);
  if (row === 0) im.rect(0, 0, 15, 0, DARK);
  return toSprite(`tile.roof_${color}_${row}${col}`, 'core', ORIGIN_TILE, { base: im });
}

function wall(kind: 'plaster' | 'window' | 'door' | 'shop'): SpriteDef {
  const im = fill(39);
  // Plaster: warm white, brighter in worn patches, between timber posts on a stone footing.
  speckle(im, rng(340), 3, 0.08);
  im.rect(0, 0, 15, 0, WOOD[0]);
  im.rect(1, 1, 14, 1, 38);
  im.rect(0, 0, 0, 13, WOOD[2]);
  im.rect(15, 0, 15, 13, WOOD[0]);
  im.rect(1, 2, 1, 13, 38);
  im.rect(0, 13, 15, 13, STONE[2]);
  im.rect(0, 14, 15, 15, STONE[1]);
  for (const x of [3, 8, 12]) im.rect(x, 13, x, 14, STONE[0]);
  if (kind === 'window') windowIn(im, 4, 3, 11, 9);
  if (kind === 'door') doorIn(im, 3, 2, 12, STONE[2], GOLD[2]);
  if (kind === 'shop') {
    // The awning: striped cloth with a scalloped hem, and the dark of the shop behind the counter.
    im.rect(1, 5, 14, 9, WOOD[0]);
    for (let x = 0; x < 16; x++) {
      const red = x % 4 < 2;
      im.rect(x, 0, x, 4, red ? FIRE[1] : 3);
      im.set(x, 0, red ? FIRE[2] : 3);
      im.set(x, 4, red ? FIRE[0] : 2);
      if (x % 4 === 1 || x % 4 === 2) im.set(x, 5, red ? FIRE[0] : 2);
    }
    // Goods on the counter, then its front boards.
    for (const [x, t] of [
      [3, FIRE],
      [7, LEAF],
      [11, WATER],
    ] as const) {
      im.rect(x, 7, x + 1, 8, t[2]);
      im.set(x, 7, t[3]);
    }
    im.rect(1, 9, 14, 9, WOOD[3]);
    im.rect(1, 10, 14, 15, WOOD[2]);
    im.rect(1, 10, 14, 10, WOOD[1]);
    for (const x of [4, 8, 12]) im.rect(x, 11, x, 15, WOOD[1]);
    im.rect(1, 15, 14, 15, WOOD[0]);
  }
  return toSprite(`tile.wall_${kind}`, 'core', ORIGIN_TILE, { base: im });
}

function fence(kind: 'h' | 'v' | 'post'): SpriteDef {
  const im = new Img(16, 16);
  if (kind === 'h' || kind === 'post') {
    if (kind === 'h') {
      im.rect(0, 6, 15, 7, WOOD[2]);
      im.rect(0, 6, 15, 6, WOOD[3]);
      im.rect(0, 10, 15, 11, WOOD[2]);
      im.rect(0, 10, 15, 10, WOOD[3]);
      im.rect(0, 8, 15, 8, WOOD[0]);
    }
    for (const x of kind === 'h' ? [1, 13] : [6]) {
      im.rect(x, 4, x + 2, 14, WOOD[1]);
      im.rect(x, 4, x, 14, WOOD[2]);
      im.rect(x, 3, x + 2, 3, WOOD[3]);
    }
  } else {
    im.rect(6, 0, 9, 15, WOOD[2]);
    im.rect(6, 0, 6, 15, WOOD[3]);
    im.rect(9, 0, 9, 15, WOOD[1]);
    for (const y of [2, 8, 14]) im.rect(5, y, 10, y + 1, WOOD[1]);
  }
  return toSprite(`tile.fence_${kind}`, 'core', ORIGIN_TILE, { base: outlined(im) });
}

/** A packing crate: a lit lid seen from above, a boarded front in a frame with a brace across. */
function crate(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 3, 13, 5, WOOD[3]);
  im.rect(2, 5, 13, 5, WOOD[2]);
  im.rect(5, 3, 5, 4, WOOD[2]);
  im.rect(10, 3, 10, 4, WOOD[2]);
  im.rect(2, 6, 13, 14, WOOD[1]);
  for (const x of [6, 9]) im.rect(x, 7, x, 13, WOOD[0]);
  for (let k = 0; k < 7; k++) {
    im.set(4 + k, 13 - k, WOOD[2]);
    im.set(5 + k, 13 - k, WOOD[2]);
  }
  im.rect(2, 6, 13, 6, WOOD[2]);
  im.rect(2, 14, 13, 14, WOOD[0]);
  im.rect(2, 6, 3, 14, WOOD[2]);
  im.rect(12, 6, 13, 14, WOOD[1]);
  for (const x of [2, 13]) for (const y of [7, 13]) im.set(x, y, WOOD[0]);
  return toSprite('tile.crate', 'core', ORIGIN_TILE, { base: outlined(im) });
}

/** A cask: bulging staves with a round of light down them, iron hoops, and its lid from above. */
function barrelImg(): Img {
  const im = new Img(16, 16);
  for (let y = 3; y <= 14; y++) {
    const b = y < 5 || y > 12 ? 1 : 0;
    for (let x = 3 + b; x <= 12 - b; x++) {
      const c = x < 5 + b ? WOOD[2] : x < 7 ? WOOD[3] : x < 10 ? WOOD[2] : WOOD[1];
      im.set(x, y, x === 9 || x === 6 ? (c === WOOD[3] ? WOOD[2] : WOOD[1]) : c);
    }
  }
  im.rect(5, 2, 10, 4, WOOD[1]);
  im.rect(4, 3, 11, 3, WOOD[1]);
  im.rect(5, 3, 9, 3, WOOD[2]);
  for (const y of [6, 11]) {
    im.rect(3, y, 12, y, METAL[1]);
    im.rect(5, y, 6, y, METAL[3]);
    im.rect(11, y, 12, y, METAL[0]);
  }
  return im;
}

function barrel(): SpriteDef {
  return toSprite('tile.barrel', 'core', ORIGIN_TILE, { base: outlined(barrelImg()) });
}

/** The sign you can read: the same post, drawn as an object with its feet at the bottom. */
function readableSign(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 6, 8, 14, WOOD[1]);
  im.rect(2, 3, 13, 8, WOOD[2]);
  im.rect(2, 3, 13, 3, WOOD[3]);
  im.rect(2, 8, 13, 8, WOOD[1]);
  im.rect(4, 5, 6, 5, WOOD[0]);
  im.rect(8, 5, 11, 5, WOOD[0]);
  im.rect(5, 6, 10, 6, WOOD[0]);
  return toSprite('prop.sign', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function signpost(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 6, 8, 14, WOOD[1]);
  im.rect(2, 3, 13, 8, WOOD[2]);
  im.rect(2, 3, 13, 3, WOOD[3]);
  im.rect(2, 8, 13, 8, WOOD[1]);
  im.rect(4, 5, 6, 5, WOOD[0]);
  im.rect(8, 5, 11, 5, WOOD[0]);
  im.rect(5, 6, 10, 6, WOOD[0]);
  return toSprite('tile.sign_post', 'core', ORIGIN_TILE, { base: outlined(im) });
}

/** The request board: a frame with pinned notes. */
/** The notice board's pixels, as a tile for the map and as a prop the avatar can stand at. */
function boardImg(): Img {
  const im = new Img(16, 16);
  im.rect(2, 1, 13, 11, WOOD[1]);
  im.rect(3, 2, 12, 10, WOOD[2]);
  im.rect(4, 3, 7, 6, 3);
  im.rect(8, 3, 11, 5, GOLD[3]);
  im.rect(5, 7, 10, 9, 3);
  for (const [x, y] of [
    [5, 3],
    [9, 3],
    [7, 7],
  ] as const)
    im.set(x, y, FIRE[1]);
  im.rect(3, 11, 4, 14, WOOD[1]);
  im.rect(11, 11, 12, 14, WOOD[1]);
  return im;
}

function board(): SpriteDef {
  return toSprite('tile.board', 'core', ORIGIN_TILE, { base: outlined(boardImg()) });
}

/** The request board in the square (M3-11): the same board, standing on its own feet. */
function boardProp(): SpriteDef {
  return toSprite('prop.board', 'core', ORIGIN_FEET, { base: outlined(boardImg()) });
}

/** The inn mirror (M4-19): a tall oval of glass in a wooden frame, on two small feet. */
function mirrorProp(): SpriteDef {
  const im = new Img(16, 16);
  // Frame, then glass with a diagonal glint.
  for (let y = 1; y <= 13; y++) {
    const half = y <= 2 || y >= 12 ? 3 : y <= 4 || y >= 10 ? 4 : 5;
    im.rect(8 - half, y, 7 + half, y, WOOD[1]);
    im.rect(9 - half, y, 6 + half, y, WOOD[2]);
  }
  for (let y = 2; y <= 12; y++) {
    const half = y <= 3 || y >= 11 ? 2 : y <= 4 || y >= 10 ? 3 : 4;
    im.rect(8 - half, y, 7 + half, y, 15);
  }
  im.rect(5, 4, 5, 5, 3);
  im.rect(6, 6, 6, 6, 3);
  im.rect(10, 9, 10, 10, 14);
  im.rect(5, 14, 6, 15, WOOD[0]);
  im.rect(9, 14, 10, 15, WOOD[0]);
  return toSprite('prop.mirror', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/**
 * The party finder in the square (POW-M5-07): a board like the request board, with a pennant on
 * top and three little figures pinned up side by side, a group looking for a fourth.
 */
function partyBoard(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 3, 13, 11, WOOD[1]);
  im.rect(3, 4, 12, 10, WOOD[2]);
  im.rect(7, 0, 7, 3, WOOD[0]);
  im.rect(8, 0, 10, 1, WATER[2]);
  im.rect(8, 2, 9, 2, WATER[1]);
  for (const x of [4, 7, 10]) {
    im.rect(x, 5, x + 1, 6, 3);
    im.rect(x, 7, x + 1, 9, x === 7 ? FIRE[2] : WATER[2]);
  }
  im.rect(3, 11, 4, 14, WOOD[1]);
  im.rect(11, 11, 12, 14, WOOD[1]);
  return toSprite('prop.party_board', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/**
 * A guild hall post (POW-M5-08): a banner on a pole over a small iron-bound stash chest. The
 * Lantern Players fly a gold lantern on blue, Hearth and Home a gold flame on red, and the inn's
 * back room has a plain board crowded with pennants of every guild that meets there.
 */
function guildPost(id: string, cloth: Tones4, mark: 'lantern' | 'flame' | 'board'): SpriteDef {
  const im = new Img(16, 16);
  // The chest.
  im.rect(2, 10, 13, 14, WOOD[1]);
  im.rect(2, 10, 13, 10, WOOD[3]);
  im.rect(2, 12, 13, 12, METAL[1]);
  im.rect(7, 11, 8, 13, GOLD[2]);
  if (mark === 'board') {
    im.rect(3, 1, 12, 8, WOOD[2]);
    im.rect(3, 1, 12, 1, WOOD[3]);
    const pens: Tones4[] = [FIRE, WATER, LEAF, GOLD, VIOLET];
    pens.forEach((t, i) => im.rect(4 + i * 2, 3, 4 + i * 2, 6 - (i % 2), t[2]));
    im.rect(4, 8, 4, 9, WOOD[0]);
    im.rect(11, 8, 11, 9, WOOD[0]);
  } else {
    im.rect(3, 0, 3, 9, WOOD[0]);
    im.rect(4, 1, 11, 8, cloth[1]);
    im.rect(4, 1, 11, 1, cloth[2]);
    for (const x of [5, 7, 9, 11]) im.set(x, 8, cloth[0]);
    if (mark === 'lantern') {
      im.rect(7, 3, 8, 3, GOLD[1]);
      im.rect(6, 4, 9, 6, GOLD[2]);
      im.rect(7, 5, 8, 5, GOLD[3]);
    } else {
      im.rect(7, 3, 8, 6, GOLD[2]);
      im.rect(6, 5, 9, 6, GOLD[1]);
      im.set(7, 3, GOLD[3]);
    }
  }
  return toSprite(id, 'core', ORIGIN_FEET, { base: outlined(im) });
}

/**
 * The market terminal (POW-M5-10): a tall wooden auction board under a little slate roof, rows of
 * price slips pinned across it and a gold coin sign on top.
 */
function marketTerminal(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 2, 14, 3, METAL[1]);
  im.rect(1, 2, 14, 2, METAL[2]);
  im.rect(2, 4, 13, 12, WOOD[1]);
  im.rect(3, 5, 12, 11, WOOD[2]);
  for (const y of [5, 7, 9])
    for (const x of [4, 7, 10]) im.rect(x, y, x + 1, y + 1, (x + y) % 3 ? 3 : GOLD[3]);
  im.rect(7, 0, 8, 1, GOLD[2]);
  im.rect(3, 13, 4, 15, WOOD[0]);
  im.rect(11, 13, 12, 15, WOOD[0]);
  return toSprite('prop.market_terminal', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A day stall (POW-M6-11): a table of goods under a striped awning. */
function marketStall(): SpriteDef {
  const im = stall([[2, 2, 3, 3], GOLD], WOOD, WOOD[0], [
    { c: FIRE, w: 7, h: 4 },
    { c: LEAF, w: 7, h: 3 },
    { c: GOLD, w: 7, h: 5 },
  ]);
  return toSprite('prop.market_stall', 'core', [16, 33], { base: outlined(im) });
}

/** The Pit's "Next" board (POW-M5-30): a slate on two posts with a chalked ladder of names. */
function pitBoard(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 2, 13, 10, STONE[0]);
  im.rect(3, 3, 12, 9, STONE[1]);
  for (const y of [4, 6, 8]) im.rect(4, y, 4 + ((y * 3) % 7) + 3, y, 3);
  im.rect(11, 4, 11, 4, FIRE[2]);
  im.rect(3, 11, 4, 15, WOOD[1]);
  im.rect(11, 11, 12, 15, WOOD[1]);
  return toSprite('prop.pit_board', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** The inn yard mailbox (POW-M5-12): a post with a wooden box, a slot, and a red flag. */
function mailbox(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 8, 8, 14, WOOD[1]);
  im.rect(3, 3, 12, 8, WOOD[2]);
  im.rect(3, 3, 12, 3, WOOD[3]);
  im.rect(3, 8, 12, 8, WOOD[1]);
  im.rect(5, 5, 10, 5, DARK);
  im.rect(12, 1, 12, 5, GOLD[1]);
  im.rect(11, 1, 13, 2, GOLD[2]);
  return toSprite('prop.mailbox', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** The post stand in the square (POW-M5-12): a stand with a little roof and a pouch hanging from it. */
function postStand(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 2, 13, 4, METAL[1]);
  im.rect(2, 2, 13, 2, METAL[2]);
  im.rect(3, 5, 4, 14, WOOD[1]);
  im.rect(11, 5, 12, 14, WOOD[1]);
  im.rect(5, 8, 10, 13, WOOD[2]);
  im.rect(5, 8, 10, 9, WOOD[3]);
  im.rect(7, 10, 8, 11, GOLD[2]);
  return toSprite('prop.post_stand', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/**
 * Quarry crates stacked in a gap in the rock (POW-M5-29): closed, a tall stack across the gap, and
 * open, the same crates shoved to one side with the gap clear.
 */
function pitCrates(): SpriteDef {
  const crate = (im: Img, x: number, y: number): void => {
    im.rect(x, y, x + 6, y + 6, WOOD[2]);
    im.rect(x, y, x + 6, y, WOOD[3]);
    im.rect(x, y + 6, x + 6, y + 6, WOOD[1]);
    im.rect(x + 3, y, x + 3, y + 6, WOOD[1]);
  };
  const closed = new Img(16, 16);
  for (const [x, y] of [
    [1, 8],
    [8, 8],
    [1, 1],
    [8, 1],
    [4, 4],
  ] as const)
    crate(closed, x, y);
  const open = new Img(16, 16);
  crate(open, 8, 8);
  crate(open, 8, 1);
  return toSprite('prop.pit_crates', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A satchel a patrol dropped: a leather bag with a flap and a buckle. Closed, ajar, and open. */
function satchel(): SpriteDef {
  const body = (im: Img): void => {
    im.rect(3, 6, 12, 13, WOOD[2]);
    im.rect(3, 6, 12, 8, WOOD[3]);
    im.rect(3, 12, 12, 13, WOOD[1]);
    im.rect(3, 6, 3, 13, WOOD[1]);
  };
  const closed = new Img(16, 16);
  body(closed);
  closed.rect(7, 8, 8, 10, GOLD[2]);
  closed.rect(5, 4, 10, 5, WOOD[1]);
  closed.set(5, 3, WOOD[1]);
  closed.set(10, 3, WOOD[1]);
  const ajar = new Img(16, 16);
  body(ajar);
  ajar.rect(4, 6, 11, 7, DARK);
  ajar.rect(5, 3, 10, 4, WOOD[1]);
  const open = new Img(16, 16);
  body(open);
  open.rect(4, 6, 11, 8, DARK);
  open.rect(5, 2, 10, 3, WOOD[1]);
  return toSprite('prop.satchel', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    opening_0: outlined(ajar),
    open: outlined(open),
  });
}

function waystone(): SpriteDef {
  const frame = (n: number): Img => {
    const im = new Img(16, 24);
    // Emitter plate on the ground, with a ring of light that breathes.
    im.rect(3, 21, 12, 22, STONE[1]);
    im.rect(4, 20, 11, 20, STONE[2]);
    im.rect(3, 21, 12, 21, STONE[2]);
    im.rect(5, 22, 10, 22, STONE[0]);
    const ring = n % 2 === 0 ? WATER[3] : WATER[2];
    im.rect(6, 21, 9, 21, ring);
    // The diamond. It bobs one pixel up and down over the four frames.
    const bob = [0, -1, 0, 1][n] as number;
    const cy = 10 + bob;
    const half = 8;
    for (let dy = -half; dy <= half; dy++) {
      const w = Math.round(((half - Math.abs(dy)) * 5.5) / half);
      for (let dx = -w; dx <= w; dx++) {
        const x = 8 + dx - (dx > 0 ? 1 : 0);
        const y = cy + dy;
        // Facets: top lit, left lit, right in shade, and a bright seam down the middle.
        let c = dx < 0 ? WATER[2] : dx > 0 ? WATER[1] : WATER[3];
        if (dy < 0 && dx < 0) c = dx < -1 ? WATER[3] : WATER[2];
        if (dy > 2 && dx > 0) c = WATER[0];
        im.set(x, y, c);
      }
    }
    // A bright core that pulses, and a highlight on the upper left edge.
    const core = n === 1 || n === 2 ? 3 : 2;
    im.rect(7, cy - 1, 8, cy + 1, WATER[core as 2 | 3]);
    im.set(6, cy - 3, 3);
    im.set(5, cy - 2, 3);
    // Two shards circling the crystal.
    const orbit: [number, number][] = [
      [2, 6],
      [13, 9],
      [13, 14],
      [2, 12],
    ];
    const a = orbit[n] as [number, number];
    const b = orbit[(n + 2) % 4] as [number, number];
    im.set(a[0], a[1] + bob, WATER[3]);
    im.set(b[0], b[1] + bob, WATER[2]);
    // A faint beam of light between the crystal and the plate.
    for (let y = cy + half + 1; y <= 19; y++) if ((y + n) % 2 === 0) im.set(7, y, WATER[1]);
    return outlined(im);
  };
  return toSprite(
    'prop.waystone',
    'core',
    [8, 23],
    { glow_0: frame(0), glow_1: frame(1), glow_2: frame(2), glow_3: frame(3) },
    { glow: { frames: ['glow_0', 'glow_1', 'glow_2', 'glow_3'], fps: 4 } },
  );
}

/**
 * A stone door in two leaves. `slide` is how far each leaf has drawn back from the middle, in px
 * (0 is shut). `lit` turns the lock gold for the frame where the key turns.
 */
function doorLeaves(slide: number, lit = false): Img {
  const im = new Img(16, 16);
  // The dark passage shows through the gap as the leaves part.
  im.rect(2, 2, 13, 15, DARK);
  const leaf = (x0: number, x1: number): void => {
    if (x1 < x0) return;
    im.rect(x0, 0, x1, 15, STONE[1]);
    im.rect(Math.min(x0 + 1, x1), 1, x1, 15, STONE[2]);
    im.rect(x0, 1, x1, 2, STONE[3]);
    for (const y of [4, 11]) im.rect(x0, y, x1, y + 1, METAL[1]);
  };
  // Each leaf is clipped by the jamb as it slides, so it narrows rather than leaving the frame.
  leaf(0, 7 - slide);
  leaf(8 + slide, 15);
  if (slide === 0) {
    im.rect(6, 7, 9, 10, lit ? GOLD[3] : GOLD[2]);
    im.rect(7, 8, 8, 9, lit ? GOLD[1] : DARK);
  }
  // The jambs stay put.
  im.rect(0, 0, 1, 15, STONE[2]);
  im.rect(14, 0, 15, 15, STONE[2]);
  return im;
}

function lockedDoor(): SpriteDef {
  const open = new Img(16, 16);
  open.rect(0, 0, 15, 15, STONE[1]);
  open.rect(2, 2, 13, 15, DARK);
  open.rect(0, 0, 1, 15, STONE[2]);
  open.rect(14, 0, 15, 15, STONE[2]);
  return toSprite('prop.door_locked', 'core', ORIGIN_FEET, {
    closed: outlined(doorLeaves(0)),
    // The key turns, then the leaves draw apart. The game steps through these on open.
    opening_0: outlined(doorLeaves(0, true)),
    opening_1: outlined(doorLeaves(2)),
    opening_2: outlined(doorLeaves(4)),
    opening_3: outlined(doorLeaves(5)),
    open: open,
  });
}

/** A portcullis with its bars lifted `rise` px. */
function gateBars(rise: number): Img {
  const im = new Img(16, 16);
  // Only the part still below the lintel is drawn; the lintel itself is solid.
  im.rect(0, 0, 15, 1, METAL[2]);
  const top = 2;
  const bottom = 15 - rise;
  if (bottom >= top) {
    for (let x = 1; x < 16; x += 4) im.rect(x, top, x + 1, bottom, METAL[1]);
    im.rect(0, Math.min(bottom, 3), 15, Math.min(bottom, 4), METAL[2]);
    if (bottom > 11) im.rect(0, 11, 15, 12, METAL[2]);
  }
  return im;
}

const LEAF: Tones4 = [8, 9, 10, 11];
const VIOLET: Tones4 = [24, 25, 26, 27];

/** A wall of dry brush: tangled sticks and leaves. Burnt, it is a low heap of ash. */
function brushWall(): SpriteDef {
  const r = rng(71);
  const closed = new Img(16, 16);
  // Crossed sticks over a dark tangle, with dead leaves caught in it.
  closed.rect(2, 4, 13, 14, WOOD[0]);
  closed.rect(1, 7, 14, 14, WOOD[0]);
  for (let i = 0; i < 16; i++) {
    const x = 1 + Math.floor(r() * 13);
    const y = 3 + Math.floor(r() * 10);
    const dx = (r() < 0.5 ? -1 : 1) * (2 + Math.floor(r() * 4));
    const c = i % 3 === 0 ? WOOD[1] : i % 3 === 1 ? WOOD[2] : GOLD[1];
    stroke(
      closed,
      [
        [Math.min(14, x), Math.min(14, y + 4)],
        [Math.max(1, Math.min(14, x + dx)), Math.max(1, y - 2)],
      ],
      1,
      c,
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = 2 + Math.floor(r() * 11);
    const y = 3 + Math.floor(r() * 9);
    closed.rect(x, y, x + 1, y, GOLD[2]);
    closed.set(x, y, GOLD[3]);
  }
  const open = new Img(16, 16);
  sculpt(open, [ball(8, 13, 5.4, 2.6)], [STONE[0], STONE[1], STONE[2], STONE[3]], { grain: 0.4 });
  open.rect(0, 15, 15, 15, null);
  stroke(
    open,
    [
      [5, 12],
      [8, 10],
    ],
    1,
    0,
  );
  stroke(
    open,
    [
      [9, 13],
      [12, 11],
    ],
    1,
    0,
  );
  open.set(7, 13, FIRE[2]);
  return toSprite('prop.brush_wall', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A fire that bars the way. Doused, scorched ground and one thin curl of smoke. */
function fireBarrier(): SpriteDef {
  const closed = new Img(16, 16);
  // Tongues of flame of unequal height over charred logs: red at the edge, white gold at the root.
  for (const [x, h, w] of [
    [3, 9, 2.4],
    [12.4, 8, 2.4],
    [5.6, 11.5, 2.4],
    [10.4, 10.4, 2.4],
    [8, 12.4, 2.6],
  ] as const)
    for (let y = 0; y < h; y++) {
      const t = y / h;
      const half = w * (1 - t) ** 0.7;
      const cx = x + Math.sin(t * 4 + x) * 0.9;
      for (let q = Math.floor(cx - half); q <= Math.floor(cx + half); q++) {
        if (q < 1 || q > 14) continue;
        const d = Math.abs(q + 0.5 - cx) / Math.max(0.7, half);
        closed.set(
          q,
          13 - y,
          t < 0.35 && d < 0.55 ? FIRE[3] : t < 0.7 && d < 0.75 ? FIRE[2] : FIRE[1],
        );
      }
    }
  closed.rect(1, 13, 14, 14, WOOD[0]);
  closed.rect(2, 13, 6, 13, WOOD[1]);
  closed.rect(9, 13, 13, 13, WOOD[1]);
  for (const x of [4, 7, 11]) closed.set(x, 14, FIRE[2]);
  const open = new Img(16, 16);
  sculpt(open, [ball(8, 13.4, 6, 2)], [0, STONE[0], STONE[0], STONE[1]], { grain: 0.4 });
  open.rect(0, 15, 15, 15, null);
  for (const [x, y] of [
    [8, 10],
    [7, 9],
    [7, 8],
    [8, 7],
    [9, 6],
    [8, 5],
  ] as const)
    open.set(x, y, STONE[2]);
  return toSprite('prop.fire_barrier', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A windmill gate: four blades across the way. Spun, the blades stand upright either side. */
function windmillGate(): SpriteDef {
  const closed = new Img(16, 16);
  closed.rect(7, 2, 8, 14, WOOD[2]);
  closed.rect(1, 7, 14, 8, WOOD[3]);
  closed.rect(2, 2, 5, 5, WOOD[1]);
  closed.rect(10, 10, 13, 13, WOOD[1]);
  closed.rect(10, 2, 13, 5, STONE[2]);
  closed.rect(2, 10, 5, 13, STONE[2]);
  closed.rect(7, 7, 8, 8, METAL[2]);
  const open = new Img(16, 16);
  open.rect(0, 2, 2, 14, WOOD[2]);
  open.rect(13, 2, 15, 14, WOOD[2]);
  open.rect(0, 2, 5, 3, WOOD[3]);
  open.rect(10, 2, 15, 3, WOOD[3]);
  open.rect(1, 7, 1, 8, METAL[2]);
  open.rect(14, 7, 14, 8, METAL[2]);
  return toSprite('prop.windmill_gate', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A gap in the path. A stone step rises across it. */
function stoneGap(): SpriteDef {
  const closed = new Img(16, 16);
  closed.rect(0, 5, 15, 14, DARK);
  closed.rect(1, 6, 14, 13, STONE[0]);
  closed.rect(2, 7, 13, 9, DARK);
  closed.rect(0, 5, 15, 5, STONE[1]);
  const open = new Img(16, 16);
  open.rect(0, 5, 15, 14, DARK);
  open.rect(1, 7, 14, 13, STONE[2]);
  open.rect(1, 7, 14, 8, STONE[3]);
  open.rect(1, 12, 14, 13, STONE[1]);
  return toSprite('prop.stone_gap', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A withered vine hanging dead from a ledge. Grown, a green ladder of leaves and rungs. */
function witheredVine(): SpriteDef {
  const r = rng(73);
  const closed = new Img(16, 16);
  stroke(
    closed,
    [
      [7, 1],
      [6, 5],
      [8, 9],
      [7, 13],
    ],
    2,
    WOOD[1],
    WOOD[0],
  );
  stroke(
    closed,
    [
      [7, 4],
      [10, 6],
      [10, 10],
    ],
    1,
    WOOD[1],
  );
  stroke(
    closed,
    [
      [7, 8],
      [4, 10],
      [4, 12],
    ],
    1,
    WOOD[1],
  );
  for (let i = 0; i < 6; i++)
    closed.set(4 + Math.floor(r() * 8), 3 + Math.floor(r() * 9), i % 2 ? GOLD[1] : WOOD[2]);
  sculpt(closed, [ball(8, 14, 4.6, 1.6)], WOOD);
  closed.rect(0, 15, 15, 15, null);
  const open = new Img(16, 16);
  for (const [x, phase] of [
    [4, 0],
    [10, 2],
  ] as const)
    for (let y = 1; y < 15; y++) {
      const px = x + Math.round(Math.sin(y * 0.8 + phase) * 0.7);
      open.set(px, y, LEAF[2]);
      open.set(px + 1, y, LEAF[0]);
      if (y % 3 === 1) {
        open.rect(px - 2, y, px - 1, y, LEAF[3]);
        open.set(px - 1, y + 1, LEAF[1]);
        open.rect(px + 2, y + 1, px + 3, y + 1, LEAF[2]);
      }
    }
  for (const y of [3, 7, 11]) {
    open.rect(5, y, 10, y, WOOD[3]);
    open.rect(5, y + 1, 10, y + 1, WOOD[0]);
  }
  return toSprite('prop.withered_vine', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A practice target on a post (the Hollow Oak, POW-M8-03B). Shot, it hangs split and swung down. */
function target(): SpriteDef {
  const closed = new Img(16, 16);
  closed.rect(7, 9, 8, 14, WOOD[1]);
  for (const [q, t] of [
    [5.4, [WOOD[1], WOOD[1], WOOD[2], WOOD[3]]],
    [4.4, [FIRE[0], FIRE[1], FIRE[1], FIRE[1]]],
    [3.2, [2, 3, 3, 3]],
    [2.1, [FIRE[0], FIRE[1], FIRE[1], FIRE[1]]],
    [1, [GOLD[3], GOLD[3], GOLD[3], GOLD[3]]],
  ] as const)
    sculpt(closed, [ball(8, 6.4, q)], t);
  const open = new Img(16, 16);
  open.rect(7, 9, 8, 14, WOOD[1]);
  open.rect(9, 9, 14, 12, WOOD[2]);
  open.rect(10, 10, 13, 11, FIRE[1]);
  open.rect(2, 12, 5, 13, WOOD[2]);
  return toSprite('prop.target', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A great bird's perch post, a crossbar at the top. Shot through, a splintered stump. */
function perch(): SpriteDef {
  const closed = new Img(16, 16);
  closed.rect(7, 3, 8, 14, WOOD[1]);
  closed.rect(6, 3, 6, 14, WOOD[0]);
  closed.rect(2, 2, 13, 3, WOOD[2]);
  closed.rect(2, 2, 13, 2, WOOD[3]);
  const open = new Img(16, 16);
  open.rect(6, 10, 8, 14, WOOD[1]);
  open.set(6, 9, WOOD[2]);
  open.set(8, 8, WOOD[2]);
  open.rect(10, 13, 14, 14, WOOD[2]);
  return toSprite('prop.perch', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A Warden's lamp post on the causeway. Lit, its glass burns gold. */
function lampPost(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(16, 16);
    im.rect(7, 5, 8, 14, STONE[1]);
    im.rect(6, 13, 9, 14, STONE[0]);
    im.rect(5, 1, 10, 5, STONE[2]);
    im.rect(6, 2, 9, 4, lit ? GOLD[3] : STONE[0]);
    if (lit) im.rect(7, 3, 8, 3, FIRE[3]);
    return im;
  };
  return toSprite('prop.lamp_post', 'core', ORIGIN_FEET, {
    up: outlined(draw(false)),
    down: outlined(draw(true)),
  });
}

/** A niche in a wall that was always there: a violet glow, and a small chest inside, then empty. */
function hiddenNiche(): SpriteDef {
  const closed = new Img(16, 16);
  closed.rect(2, 3, 13, 14, STONE[0]);
  closed.rect(3, 4, 12, 13, VIOLET[0]);
  closed.rect(5, 9, 10, 13, WOOD[2]);
  closed.rect(5, 9, 10, 9, WOOD[3]);
  closed.rect(7, 10, 8, 11, GOLD[2]);
  closed.rect(4, 5, 5, 6, VIOLET[3]);
  const open = new Img(16, 16);
  open.rect(2, 3, 13, 14, STONE[0]);
  open.rect(3, 4, 12, 13, VIOLET[0]);
  open.rect(5, 12, 10, 13, WOOD[1]);
  return toSprite('prop.hidden_niche', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    open: outlined(open),
  });
}

/** A wall of raised earth and rock. */
function earthWall(): SpriteDef {
  const r = rng(79);
  const im = new Img(16, 16);
  sculpt(
    im,
    [ball(5, 11, 4.4, 6), ball(11, 11, 4.2, 5.4), ball(8, 8, 5, 5.4), ball(8, 13, 7, 4)],
    WOOD,
    { grain: 0.25 },
  );
  im.rect(0, 15, 15, 15, null);
  // Boulders thrust up through the earth.
  for (const [x, y, q] of [
    [5, 7, 2.4],
    [10.5, 9.5, 2.6],
    [5.5, 12, 2],
  ] as const)
    sculpt(im, [ball(x, y, q, q * 0.85)], STONE, { grain: 0.2 });
  for (let k = 0; k < 5; k++) im.set(3 + Math.floor(r() * 10), 4 + Math.floor(r() * 9), WOOD[3]);
  return toSprite('prop.earth_wall', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A slab of rock stood on end by the Stone school's rank 75 technique, cracked and faintly lit. */
function standingStone(): SpriteDef {
  const im = new Img(16, 24);
  sculpt(
    im,
    [ball(8, 20, 6, 4), ball(8, 14, 5, 7), ball(7.5, 7, 4.2, 6.5), ball(9, 3.5, 2.6, 3)],
    STONE,
    { grain: 0.25 },
  );
  im.rect(0, 23, 15, 23, null);
  for (const [x, y] of [
    [9, 6],
    [8, 7],
    [8, 8],
    [7, 9],
    [7, 10],
    [8, 11],
    [9, 12],
    [9, 13],
  ] as const)
    im.set(x, y, GOLD[2]);
  im.rect(6, 5, 6, 8, STONE[3]);
  return toSprite('prop.standing_stone', 'core', [8, 23], { base: outlined(im) });
}

/** A loom: a frame with warp threads and a cloth bar. */
function loom(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 2, 2, 14, WOOD[1]);
  im.rect(13, 2, 14, 14, WOOD[1]);
  im.rect(1, 2, 14, 3, WOOD[2]);
  for (let x = 4; x < 13; x += 2) im.rect(x, 4, x, 11, STONE[3]);
  im.rect(3, 8, 12, 9, FIRE[2]);
  im.rect(3, 12, 12, 13, WOOD[2]);
  return toSprite('prop.loom', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** An alchemy table with a bubbling flask over a small flame. */
function alchemyTable(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 8, 14, 9, WOOD[3]);
  im.rect(2, 10, 3, 14, WOOD[1]);
  im.rect(12, 10, 13, 14, WOOD[1]);
  im.rect(6, 7, 9, 7, FIRE[2]);
  im.rect(5, 3, 10, 6, WATER[2]);
  im.rect(6, 1, 9, 2, STONE[3]);
  im.rect(6, 4, 7, 5, WATER[3]);
  im.rect(4, 8, 5, 8, GOLD[2]);
  return toSprite('prop.alchemy_table', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A rune stone: a slab with a glowing glyph. */
function runeStone(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(4, 2, 11, 14, STONE[2]);
  im.rect(3, 4, 12, 13, STONE[2]);
  im.rect(4, 2, 11, 3, STONE[3]);
  im.rect(7, 5, 8, 11, VIOLET[3]);
  im.rect(5, 7, 10, 7, VIOLET[3]);
  im.rect(5, 11, 6, 11, VIOLET[2]);
  im.rect(9, 11, 10, 11, VIOLET[2]);
  return toSprite('prop.rune_stone', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A tinker bench: a bench with a vice, gears and a spring. */
function tinkerBench(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 8, 14, 10, WOOD[3]);
  im.rect(1, 8, 14, 8, WOOD[2]);
  im.rect(2, 11, 3, 14, WOOD[1]);
  im.rect(12, 11, 13, 14, WOOD[1]);
  im.rect(2, 4, 5, 7, METAL[2]);
  im.rect(3, 3, 4, 3, METAL[3]);
  im.rect(8, 5, 11, 7, METAL[1]);
  im.rect(9, 4, 10, 4, METAL[3]);
  im.rect(7, 7, 7, 7, GOLD[2]);
  return toSprite('prop.tinker_bench', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A snare: a loop of cord and a peg. */
function snareProp(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 10, 13, 12, WOOD[1]);
  for (const [x, y] of [
    [4, 8],
    [5, 7],
    [6, 7],
    [9, 7],
    [10, 7],
    [11, 8],
  ] as const)
    im.set(x, y, GOLD[2]);
  im.rect(7, 6, 8, 9, METAL[2]);
  return toSprite('prop.snare', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A bedroll with a pillow. */
function bedroll(): SpriteDef {
  const im = new Img(16, 16);
  // A quilt with a turned down edge and stitched squares, and a pillow with a dent in it.
  im.rect(1, 6, 14, 13, FIRE[1]);
  im.rect(5, 6, 14, 6, FIRE[2]);
  im.rect(5, 13, 14, 13, FIRE[0]);
  im.rect(13, 7, 14, 13, FIRE[0]);
  im.rect(5, 6, 6, 13, GOLD[3]);
  im.rect(6, 7, 6, 13, GOLD[2]);
  for (const x of [9, 12]) for (let y = 7; y < 13; y += 2) im.set(x, y, FIRE[2]);
  for (let x = 8; x < 13; x += 2) im.set(x, 10, FIRE[2]);
  im.rect(1, 6, 4, 13, 2);
  im.rect(1, 7, 3, 11, 3);
  im.rect(2, 9, 3, 10, 2);
  im.set(1, 6, null);
  im.set(1, 13, null);
  return toSprite('prop.bedroll', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A wall torch on a stand: dark until Ember lights it (M4-08 art, added with the Rootway). */
function torchProp(): SpriteDef {
  const draw = (burning: boolean): Img => {
    const im = new Img(16, 16);
    im.rect(7, 6, 7, 13, WOOD[2]);
    im.rect(8, 6, 8, 13, WOOD[0]);
    im.rect(4, 13, 11, 14, WOOD[1]);
    im.rect(4, 13, 9, 13, WOOD[2]);
    im.rect(5, 6, 10, 6, METAL[1]);
    im.rect(5, 5, 9, 5, METAL[2]);
    im.set(10, 5, METAL[0]);
    if (!burning) im.rect(6, 4, 9, 4, 0);
    else {
      im.rect(5, 2, 10, 4, FIRE[1]);
      im.rect(6, 1, 9, 4, FIRE[2]);
      im.set(8, 0, FIRE[2]);
      im.rect(7, 2, 8, 4, GOLD[3]);
      im.set(5, 2, null);
      im.set(10, 2, null);
    }
    return im;
  };
  const base = draw(false);
  const lit = draw(true);
  return toSprite('prop.torch', 'core', ORIGIN_FEET, { base: outlined(base), lit: outlined(lit) });
}

/** A scarecrow on a post with a crow perched on its arm (M4-20). */
function scarecrow(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 4, 8, 15, WOOD[1]);
  im.rect(1, 7, 14, 7, WOOD[1]);
  // A patched shirt hung on the bar, straw at the cuffs and hem.
  im.rect(3, 6, 12, 8, WATER[1]);
  im.rect(3, 6, 10, 6, WATER[2]);
  im.rect(5, 8, 10, 12, WATER[1]);
  im.rect(5, 8, 6, 12, WATER[2]);
  im.rect(8, 10, 9, 11, FIRE[1]);
  for (const x of [1, 2, 13]) im.rect(x, 7, x, 9, GOLD[x === 1 ? 3 : 2]);
  for (const x of [5, 7, 9]) im.rect(x, 13, x, 14, GOLD[2]);
  sculpt(im, [ball(7, 3.8, 2.4, 2.3)], GOLD);
  im.rect(3, 2, 10, 2, WOOD[2]);
  im.rect(5, 1, 8, 1, WOOD[1]);
  im.set(6, 4, 0);
  im.set(8, 4, 0);
  // The crow: a dark body, a beak and a bright eye.
  im.rect(11, 3, 13, 5, METAL[0]);
  im.rect(12, 2, 13, 3, METAL[0]);
  im.set(10, 5, METAL[0]);
  im.set(14, 3, GOLD[2]);
  im.set(13, 2, METAL[3]);
  return toSprite('prop.scarecrow', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/**
 * The fountain of a town's square (POW-M6-10): a stone basin three tiles wide, a bowl on a pillar over
 * it, and water coming down all round. It stands on the fixture's tile; the map keeps the tiles beside it clear.
 */
function fountain(): SpriteDef {
  const im = new Img(50, 48);
  const stone: Tones4 = [STONE[0], STONE[1], STONE[2], STONE[3]];
  const water: Tones4 = [WATER[0], WATER[1], WATER[2], WATER[3]];
  // The basin: its wall, its lip, and the water in it.
  sculpt(im, [ball(25, 36.5, 24, 10.5)], stone);
  for (let x = 4; x < 47; x += 7) im.recolorWhere((px, y) => px === x && y > 38, STONE[0]);
  im.recolorWhere((_, y) => y === 42, STONE[0]);
  sculpt(im, [ball(25, 32.5, 24, 9.5)], [STONE[2], STONE[3], STONE[3], 3]);
  sculpt(im, [ball(25, 32.5, 21, 7.3)], [WATER[0], WATER[1], WATER[1], WATER[2]]);
  // The pillar and its foot, the bowl, and the spout.
  sculpt(im, [ball(25, 33, 6, 3)], stone);
  im.rect(23, 15, 26, 33, STONE[2]);
  im.rect(23, 15, 23, 33, STONE[3]);
  im.rect(26, 15, 26, 33, STONE[0]);
  sculpt(im, [ball(25, 17, 11, 4.6)], stone);
  sculpt(im, [ball(25, 15, 11, 3.2)], [STONE[2], STONE[3], STONE[3], 3]);
  sculpt(im, [ball(25, 15, 9, 2.1)], water);
  im.rect(24, 7, 25, 15, STONE[2]);
  im.rect(24, 7, 24, 15, STONE[3]);
  sculpt(im, [ball(25, 7, 3.4, 2)], stone);
  // Water: a plume at the top, then sheets from the bowl's rim to the basin.
  im.rect(24, 1, 25, 5, WATER[3]);
  im.rect(24, 1, 24, 3, 3);
  for (const [dx, h] of [
    [2, 3],
    [4, 6],
  ] as const)
    for (const x of [24 - dx, 25 + dx]) im.rect(x, 2 + dx, x, 2 + dx + h, WATER[3]);
  for (const [x, top, low] of [
    [13, 16, 30],
    [15, 18, 33],
    [34, 18, 33],
    [36, 16, 30],
  ] as const) {
    for (let y = top; y <= low; y++) im.set(x, y, (y + x) % 4 === 0 ? 3 : WATER[3]);
    im.rect(x - 2, low + 1, x + 2, low + 1, 3);
    im.rect(x - 1, low, x + 1, low, WATER[3]);
  }
  for (const x of [8, 20, 30, 41]) im.rect(x, 31, x + 2, 31, WATER[3]);
  return toSprite('prop.fountain', 'core', [25, 47], { base: outlined(im) });
}

/** Fair day dressing (POW-M6-10): a bunting post, a hay bale and a stage plank, one tile each. */
function fairDressing(): SpriteDef[] {
  const post = new Img(16, 16);
  post.rect(7, 2, 8, 15, WOOD[1]);
  for (let x = 1; x < 15; x += 4) {
    const c = x % 8 === 1 ? 42 : GOLD[2];
    post.rect(x, 2, x + 2, 3, c);
    post.rect(x + 1, 4, x + 1, 5, c);
  }
  const hay = new Img(16, 16);
  const straws = rng(83);
  hay.rect(1, 7, 14, 14, GOLD[2]);
  hay.rect(2, 6, 13, 8, GOLD[3]);
  hay.rect(1, 13, 14, 14, GOLD[1]);
  for (let k = 0; k < 26; k++) {
    const x = 1 + Math.floor(straws() * 12);
    const y = 7 + Math.floor(straws() * 8);
    hay.rect(x, y, x + 1 + Math.floor(straws() * 2), y, GOLD[y < 9 ? 2 : k % 3 === 0 ? 3 : 1]);
  }
  for (const x of [4, 11]) {
    hay.rect(x, 6, x, 14, WOOD[1]);
    hay.set(x, 6, WOOD[3]);
  }
  hay.set(2, 5, GOLD[2]);
  hay.set(8, 5, GOLD[3]);
  const plank = new Img(16, 16);
  plank.rect(0, 0, 15, 15, WOOD[2]);
  for (const y of [3, 7, 11, 15]) plank.rect(0, y, 15, y, WOOD[1]);
  plank.rect(0, 0, 15, 1, WOOD[3]);
  return [
    toSprite('prop.fair_bunting', 'core', ORIGIN_FEET, { base: outlined(post) }),
    toSprite('prop.fair_hay', 'core', ORIGIN_FEET, { base: outlined(hay) }),
    toSprite('prop.fair_plank', 'core', [0, 0], { base: plank }),
  ];
}

/** A low mound of turned earth with a few pebbles (M4-20). */
function crowMound(): SpriteDef {
  const im = new Img(16, 16);
  sculpt(im, [ball(8, 13, 5.6, 4.6)], WOOD, { grain: 0.3 });
  im.rect(0, 15, 15, 15, null);
  im.set(9, 11, STONE[2]);
  im.set(4, 12, STONE[3]);
  im.set(10, 13, STONE[3]);
  return toSprite('prop.crow_mound', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function gate(): SpriteDef {
  const closed = new Img(16, 16);
  for (let x = 1; x < 16; x += 4) closed.rect(x, 1, x + 1, 15, METAL[1]);
  closed.rect(0, 2, 15, 3, METAL[2]);
  closed.rect(0, 11, 15, 12, METAL[2]);
  for (let x = 1; x < 16; x += 4) closed.rect(x, 1, x, 15, METAL[2]);
  const open = new Img(16, 16);
  open.rect(0, 0, 1, 15, METAL[1]);
  open.rect(14, 0, 15, 15, METAL[1]);
  open.rect(0, 0, 15, 2, METAL[2]);
  for (let x = 3; x < 14; x += 4) open.rect(x, 0, x + 1, 2, METAL[1]);
  return toSprite('prop.gate', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    opening_0: outlined(gateBars(4)),
    opening_1: outlined(gateBars(8)),
    opening_2: outlined(gateBars(11)),
    open: outlined(open),
  });
}

function plate(): SpriteDef {
  const up = new Img(16, 16);
  up.rect(2, 3, 13, 13, STONE[1]);
  up.rect(3, 4, 12, 11, STONE[2]);
  up.rect(3, 4, 12, 4, STONE[3]);
  up.rect(7, 6, 8, 9, STONE[1]);
  up.rect(2, 12, 13, 13, STONE[0]);
  const down = new Img(16, 16);
  down.rect(2, 5, 13, 13, STONE[0]);
  down.rect(3, 6, 12, 12, STONE[1]);
  down.rect(7, 8, 8, 10, GOLD[2]);
  return toSprite('prop.plate', 'core', ORIGIN_FEET, { up, down });
}

function block(): SpriteDef {
  const im = new Img(16, 16);
  // A cube of dressed stone seen from above and in front: a lit top, a carved face, worn corners.
  im.rect(1, 1, 14, 5, STONE[3]);
  im.rect(2, 2, 13, 4, STONE[2]);
  im.rect(2, 2, 13, 2, STONE[3]);
  im.rect(1, 6, 14, 14, STONE[1]);
  im.rect(1, 6, 14, 6, STONE[2]);
  im.rect(1, 6, 1, 13, STONE[2]);
  im.rect(3, 8, 12, 12, STONE[0]);
  im.rect(4, 9, 12, 12, STONE[1]);
  im.rect(6, 9, 9, 12, GOLD[1]);
  im.rect(6, 9, 8, 11, GOLD[2]);
  im.rect(7, 10, 8, 11, GOLD[3]);
  im.set(1, 1, null);
  im.set(14, 1, null);
  im.set(12, 3, STONE[1]);
  im.set(11, 4, STONE[1]);
  return toSprite('prop.block', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A cargo barrel: bands and staves. The merchantmen's ballast, pushed about on the decks of the Merrow. */
function cargoBarrel(): SpriteDef {
  const im = new Img(16, 16);
  // Bulging staves lit from the left, two iron hoops and a lid set inside the rim.
  for (let y = 2; y <= 14; y++) {
    const bulge = y > 4 && y < 12 ? 1 : 0;
    const x0 = 3 - bulge;
    const x1 = 12 + bulge;
    const hoop = y === 6 || y === 11;
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const k = u < 0.12 ? 2 : u < 0.4 ? 3 : u < 0.7 ? 2 : u < 0.88 ? 1 : 0;
      const seam = (x - x0) % 3 === 2;
      im.set(x, y, hoop ? (METAL[k] as number) : (WOOD[seam ? Math.max(0, k - 1) : k] as number));
    }
  }
  im.rect(4, 2, 11, 3, WOOD[1]);
  im.rect(4, 1, 11, 1, WOOD[3]);
  im.rect(5, 2, 9, 2, WOOD[2]);
  im.set(9, 9, 0);
  return toSprite('prop.barrel', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A ballast line: a rope hung with a weight. Shut it holds the deck; cut it hangs slack. */
function ballastLine(): SpriteDef {
  const hung = new Img(16, 16);
  hung.rect(7, 0, 8, 7, WOOD[3]);
  hung.rect(4, 7, 11, 14, STONE[1]);
  hung.rect(5, 8, 10, 13, STONE[2]);
  hung.rect(5, 8, 10, 8, STONE[3]);
  const cut = new Img(16, 16);
  cut.rect(7, 0, 8, 3, WOOD[3]);
  cut.rect(4, 13, 11, 14, STONE[1]);
  cut.rect(5, 12, 10, 13, STONE[2]);
  cut.rect(3, 14, 5, 14, WOOD[3]);
  return toSprite('prop.ballast_line', 'core', ORIGIN_FEET, {
    up: outlined(hung),
    down: outlined(cut),
  });
}

/** A wind flag: slack while the air is still, streaming on the beat before a gust. */
function windFlag(): SpriteDef {
  const slack = new Img(16, 16);
  slack.rect(3, 1, 4, 15, WOOD[3]);
  slack.rect(5, 2, 7, 8, GOLD[2]);
  slack.rect(5, 2, 7, 2, GOLD[3]);
  const streaming = new Img(16, 16);
  streaming.rect(3, 1, 4, 15, WOOD[3]);
  streaming.rect(5, 2, 14, 5, GOLD[2]);
  streaming.rect(5, 2, 14, 2, GOLD[3]);
  streaming.rect(12, 6, 14, 6, GOLD[1]);
  return toSprite('prop.wind_flag', 'core', ORIGIN_FEET, {
    base: outlined(slack),
    up: outlined(slack),
    down: outlined(streaming),
  });
}

/** A moving platform: planks on two runners. */
function moverPlank(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(0, 4, 15, 13, WOOD[2]);
  im.rect(0, 4, 15, 5, WOOD[3]);
  im.rect(0, 8, 15, 8, WOOD[1]);
  im.rect(0, 12, 15, 13, WOOD[1]);
  im.rect(1, 3, 2, 14, METAL[1]);
  im.rect(13, 3, 14, 14, METAL[1]);
  return toSprite('prop.mover_plank', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** A coil of the sea serpent Old Coil: a scaled, banded loop of body. */
function coilSegment(): SpriteDef {
  const im = new Img(16, 16);
  // A thick loop of body with rows of scales and a pale belly.
  sculpt(im, [tube(2.6, 9, 5.4, 13.4, 9, 5.4)], VIOLET);
  for (let y = 5; y < 13; y += 2)
    for (let x = 1 + (y % 4 === 1 ? 0 : 2); x < 15; x += 4) {
      if (im.get(x, y) === null) continue;
      im.set(x, y, VIOLET[y < 9 ? 1 : 0]);
      im.set(x + 1, y + 1, VIOLET[y < 9 ? 1 : 0]);
    }
  im.rect(1, 12, 14, 13, GOLD[2]);
  for (let x = 3; x < 15; x += 3) im.rect(x, 12, x, 13, GOLD[1]);
  for (const x of [3, 8, 12]) im.rect(x, 2, x + 1, 3, FIRE[1]);
  return toSprite('prop.coil', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** The old keeper's sluice: a hand wheel on a brass stem over a weir. Open once thrown. */
function sluice(): SpriteDef {
  const shut = new Img(16, 16);
  shut.rect(4, 8, 11, 14, STONE[1]);
  shut.rect(5, 9, 10, 13, WATER[1]);
  shut.rect(7, 3, 8, 8, METAL[2]);
  shut.rect(3, 2, 12, 3, GOLD[2]);
  shut.rect(6, 1, 9, 4, GOLD[3]);
  const thrown = new Img(16, 16);
  thrown.rect(4, 8, 11, 14, STONE[1]);
  thrown.rect(5, 12, 10, 13, WATER[1]);
  thrown.rect(7, 5, 8, 8, METAL[2]);
  thrown.rect(3, 4, 12, 5, GOLD[2]);
  thrown.rect(6, 3, 9, 6, GOLD[3]);
  return toSprite('prop.sluice', 'core', ORIGIN_FEET, {
    up: outlined(shut),
    down: outlined(thrown),
  });
}

/** The Feeding Pool: a still dark basin ringed with worn keepers' stone, one fish scale on the water. */
function feedingPool(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 4, 14, 13, STONE[2]);
  im.rect(2, 5, 13, 12, STONE[1]);
  im.rect(3, 6, 12, 11, WATER[0]);
  im.rect(4, 7, 11, 10, WATER[1]);
  im.rect(7, 8, 8, 8, WATER[3]);
  im.rect(1, 13, 14, 14, STONE[0]);
  return toSprite('prop.feeding_pool', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function chest(): SpriteDef {
  /** The box: planks, iron corners and a shaded foot. `y0` is the top of its front. */
  const box = (im: Img, y0: number): void => {
    im.rect(2, y0, 13, 14, WOOD[2]);
    im.rect(2, y0 + 1, 4, 13, WOOD[3]);
    im.rect(11, y0, 13, 14, WOOD[1]);
    for (const x of [5, 10]) im.rect(x, y0, x, 14, WOOD[1]);
    im.rect(2, 14, 13, 14, WOOD[0]);
    for (const [x, c] of [
      [2, METAL[2]],
      [13, METAL[1]],
    ] as const) {
      im.rect(x, y0, x, 14, c);
      im.set(x, y0, METAL[3]);
    }
  };
  /** The domed lid, `h` tall with its lower edge on row `y1`. */
  const lid = (im: Img, y1: number, h: number): void => {
    const y0 = y1 - h + 1;
    im.rect(3, y0, 12, y0, WOOD[3]);
    im.rect(2, y0 + 1, 13, y1, WOOD[2]);
    im.rect(2, y0 + 1, 10, y0 + 1, WOOD[3]);
    im.rect(2, y1, 13, y1, METAL[1]);
    im.rect(2, y1, 7, y1, METAL[2]);
    for (const x of [2, 13]) im.rect(x, y0 + 1, x, y1, x === 2 ? METAL[2] : METAL[1]);
  };
  const lock = (im: Img, y: number): void => {
    im.rect(7, y, 8, y + 2, GOLD[2]);
    im.set(7, y, GOLD[3]);
    im.set(8, y + 1, 0);
  };
  const closed = new Img(16, 16);
  box(closed, 9);
  lid(closed, 8, 5);
  lock(closed, 8);
  const ajar = new Img(16, 16);
  box(ajar, 9);
  ajar.rect(3, 7, 12, 8, DARK);
  ajar.rect(5, 8, 10, 8, GOLD[3]);
  lid(ajar, 6, 4);
  lock(ajar, 6);
  // Open: the lid thrown back, its dark lining showing, and the gold inside catching the light.
  const open = new Img(16, 16);
  box(open, 9);
  open.rect(2, 2, 13, 6, WOOD[1]);
  open.rect(3, 3, 12, 6, WOOD[0]);
  open.rect(2, 1, 13, 1, METAL[2]);
  open.rect(3, 7, 12, 8, DARK);
  open.rect(4, 8, 11, 8, GOLD[2]);
  open.rect(5, 7, 7, 7, GOLD[2]);
  open.set(6, 7, GOLD[3]);
  open.set(9, 8, GOLD[3]);
  lock(open, 10);
  return toSprite('prop.chest', 'core', ORIGIN_FEET, {
    closed: outlined(closed),
    opening_0: outlined(ajar),
    open: outlined(open),
  });
}

/** The inn's bread oven (POW-M6-04): a stone dome with a glowing mouth and a chimney. */
function oven(): SpriteDef {
  const im = new Img(16, 16);
  // A dome of fieldstone over a brick arch, embers in its mouth, a stub of chimney behind.
  im.rect(10, 1, 12, 5, STONE[1]);
  im.rect(10, 1, 10, 5, STONE[2]);
  im.rect(9, 1, 13, 1, STONE[2]);
  sculpt(im, [ball(8, 10.5, 6.6, 7), tube(4, 13, 2.4, 12, 13, 2.4)], STONE, { grain: 0.22 });
  im.rect(0, 15, 15, 15, null);
  for (const [x, y] of [
    [5, 6],
    [9, 5],
    [12, 8],
    [2, 10],
  ] as const)
    im.rect(x, y, x + 1, y, STONE[0]);
  for (const [x, y] of [
    [4, 11],
    [4, 13],
    [5, 9],
    [7, 8],
    [9, 8],
    [10, 9],
    [11, 11],
    [11, 13],
  ] as const)
    im.set(x, y, FIRE[0]);
  im.rect(6, 9, 9, 9, DARK);
  im.rect(5, 10, 10, 14, DARK);
  im.rect(6, 12, 9, 14, FIRE[1]);
  im.rect(6, 13, 8, 14, FIRE[2]);
  im.rect(7, 13, 7, 14, FIRE[3]);
  return toSprite('prop.oven', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function anvil(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(3, 12, 12, 14, WOOD[1]);
  im.rect(5, 9, 10, 12, METAL[1]);
  im.rect(2, 6, 13, 8, METAL[2]);
  im.rect(2, 6, 13, 6, METAL[3]);
  im.rect(11, 7, 14, 7, METAL[2]);
  im.rect(4, 8, 11, 8, METAL[1]);
  return toSprite('prop.anvil', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function workbench(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 7, 14, 9, WOOD[3]);
  im.rect(1, 7, 14, 7, WOOD[2]);
  im.rect(2, 10, 3, 14, WOOD[1]);
  im.rect(12, 10, 13, 14, WOOD[1]);
  im.rect(4, 5, 7, 6, METAL[2]);
  im.rect(9, 4, 11, 6, WOOD[2]);
  return toSprite('prop.workbench', 'core', ORIGIN_FEET, { base: outlined(im) });
}

function tablet(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(3, 2, 12, 14, STONE[2]);
  im.rect(4, 1, 11, 1, STONE[2]);
  im.rect(3, 2, 4, 14, STONE[3]);
  im.rect(11, 3, 12, 14, STONE[1]);
  for (const [x, y, w] of [
    [5, 4, 5],
    [5, 7, 4],
    [5, 10, 5],
  ] as const)
    im.rect(x, y, x + w - 1, y, STONE[0]);
  im.set(6, 5, STONE[0]);
  im.set(9, 8, STONE[0]);
  return toSprite('prop.tablet', 'core', ORIGIN_FEET, { base: outlined(im) });
}

/** Every sprite for the slice map. */
export function worldSprites(): SpriteDef[] {
  return [
    cobble(0),
    cobble(1),
    planks(),
    caveFloor(0),
    caveFloor(1),
    wallTop(),
    wallFace(false),
    wallFace(true),
    arch(),
    openDoor(),
    ...(['red', 'slate'] as const).flatMap((c) =>
      ([0, 1] as const).flatMap((row) =>
        (['l', 'm', 'r'] as const).map((col) => roof(c, row, col)),
      ),
    ),
    wall('plaster'),
    wall('window'),
    wall('door'),
    wall('shop'),
    fence('h'),
    fence('v'),
    fence('post'),
    crate(),
    barrel(),
    signpost(),
    readableSign(),
    board(),
    boardProp(),
    mirrorProp(),
    satchel(),
    pitCrates(),
    mailbox(),
    postStand(),
    partyBoard(),
    pitBoard(),
    marketTerminal(),
    marketStall(),
    guildPost('prop.guild_lantern', WATER, 'lantern'),
    guildPost('prop.guild_hearth', FIRE, 'flame'),
    guildPost('prop.guild_board', WOOD, 'board'),
    guildPost('prop.guild_wardens', LEAF, 'lantern'),
    guildPost('prop.guild_quiet_hooks', WATER, 'flame'),
    guildPost('prop.guild_ledger', VIOLET, 'lantern'),
    guildPost('prop.guild_iron_oath', METAL, 'board'),
    guildPost('prop.guild_brass_union', GOLD, 'lantern'),
    guildPost('prop.guild_stiltwalkers', LEAF, 'board'),
    guildPost('prop.guild_summit', FIRE, 'board'),
    guildPost('prop.guild_ninth_bell', VIOLET, 'flame'),
    guildPost('prop.guild_folded_map', GOLD, 'board'),
    waystone(),
    lockedDoor(),
    gate(),
    plate(),
    block(),
    cargoBarrel(),
    ballastLine(),
    sluice(),
    feedingPool(),
    windFlag(),
    moverPlank(),
    coilSegment(),
    chest(),
    anvil(),
    oven(),
    workbench(),
    tablet(),
    brushWall(),
    fireBarrier(),
    windmillGate(),
    stoneGap(),
    witheredVine(),
    target(),
    perch(),
    lampPost(),
    hiddenNiche(),
    bedroll(),
    earthWall(),
    standingStone(),
    loom(),
    alchemyTable(),
    runeStone(),
    tinkerBench(),
    snareProp(),
    scarecrow(),
    fountain(),
    ...fairDressing(),
    crowMound(),
    torchProp(),
  ];
}
