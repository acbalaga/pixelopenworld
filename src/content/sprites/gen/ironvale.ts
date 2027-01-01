import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, speckle, type Tones4, toSprite } from './img';
import { autotileSprite } from './autotile';
import { fill, scatter, waterTile, wrap } from './groundKit';

/*
 * Ironvale's own art (POW-M8-07 part A, regions/04-ironvale): scree and slate ground, hot spring
 * water with steam, quarry faces, spoil heaps, headframes, sleepers and rail, dressed stone and
 * smelter brick walls, and the far sights. In the `region-4` atlas: the core one is full. Seeded
 * like the other generators, so the same code is the same art. Light from the top left (tech/03).
 */

const GROUP = 'region-4' as const;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BRICK: Tones4 = [32, 33, 34, 35];
const DARK = 0;
const SOOT = 1;
const GREY = 2;
const PALE = 3;
const ORIGIN_TILE = [8, 14] as const;

/** A ground tile: no origin, no outline, drawn flat under everything. */
const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
/** A prop standing on its tile, outlined. */
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, ORIGIN_TILE, { base: outlined(im) });
/** A mark lying on the ground, or a wall piece that must tile: no outline. */
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
/** A sprite wider or taller than its tile, standing on the tile's bottom centre. */
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

/** Loose hill gravel: grey ground with small stones, each lit from the top left. */
function scree(v: number): SpriteDef {
  const r = rng(1400 + v);
  const im = fill(STONE[2]);
  speckle(im, r, GREY, 0.08);
  // Loose stones: each a lit cap, a body and a shadow, large and small mixed.
  for (const [x, y] of scatter(r, 3)) {
    const w = r() < 0.4 ? 3 : 2;
    for (let i = 0; i < w; i++) wrap(im, x + i, y, STONE[3]);
    for (let i = 0; i < w; i++) wrap(im, x + i, y + 1, i === 0 ? GREY : STONE[1]);
    for (let i = 1; i <= w; i++) wrap(im, x + i, y + 2, STONE[1]);
  }
  return ground(`tile.scree_${v}`, im);
}

/** Slate: flat split rock in broad dark plates. The quarry floors and the high pass. */
function slate(v: number): SpriteDef {
  const r = rng(1410 + v);
  const im = fill(STONE[1]);
  speckle(im, r, METAL[1], 0.12);
  const y0 = 5 + v * 4;
  im.rect(0, y0, 15, y0, STONE[0]);
  im.rect(0, y0 + 1, 15, y0 + 1, STONE[2]);
  const x0 = 4 + v * 6;
  im.rect(x0, 0, x0, y0 - 1, STONE[0]);
  im.rect(15 - x0, y0 + 1, 15 - x0, 15, STONE[0]);
  return ground(`tile.slate_${v}`, im);
}

/** Hot spring water: pale and still, a drift of steam that moves between two phases. */
function springSource(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (const phase of [0, 1]) {
    const im = waterTile(rng(1420), phase, WATER[2], WATER[3], METAL[1], PALE, 4);
    frames[`flow_${phase}`] = im;
  }
  return toSprite('tile.spring', GROUP, [0, 0], frames);
}

function rubble(v: number): SpriteDef {
  const r = rng(1430 + v);
  const im = new Img(16, 16);
  for (let k = 0; k < 5; k++) {
    const x = 1 + Math.floor(r() * 12);
    const y = 3 + Math.floor(r() * 11);
    im.rect(x, y, x + 2, y, STONE[3]);
    im.rect(x, y + 1, x + 2, y + 1, STONE[1]);
  }
  return mark(`tile.rubble_${v}`, im);
}

/** Yellow crust round a vent. */
function sulfur(): SpriteDef {
  const r = rng(1440);
  const im = new Img(16, 16);
  for (let k = 0; k < 16; k++) {
    const x = Math.floor(r() * 14);
    const y = 2 + Math.floor(r() * 13);
    im.rect(x, y, x + 1, y, OCHRE[r() < 0.4 ? 3 : 2]);
  }
  return mark('tile.sulfur_crust', im);
}

function snowPatch(v: number): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 7 + v * 2, 9, 6 - v, 3.5, [METAL[2], METAL[3], PALE, PALE]);
  return mark(`tile.snow_patch_${v}`, im);
}

/** A crack in the ground with steam standing over it, two phases. */
function steamVent(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (const p of [0, 1]) {
    const im = new Img(16, 16);
    shadedEllipse(im, 8, 13, 5, 2.5, STONE);
    im.rect(6, 12, 10, 13, DARK);
    im.rect(7, 13, 9, 13, FLAME[1]);
    const s = p === 0 ? 0 : 1;
    im.rect(6 + s, 8, 9 + s, 10, METAL[2]);
    im.rect(7 - s, 4, 10 - s, 7, METAL[3]);
    im.rect(6 + s, 1, 8 + s, 3, PALE);
    frames[`vent_${p}`] = im;
  }
  return toSprite('tile.steam_vent', GROUP, ORIGIN_TILE, frames, {
    vent: { frames: ['vent_0', 'vent_1'], fps: 2 },
  });
}

/** Cut quarry rock: square benches one above another, drill marks down the face. */
function quarryFace(v: number): SpriteDef {
  const r = rng(1450 + v);
  const im = fill(STONE[2]);
  im.rect(0, 0, 15, 2, STONE[3]);
  im.rect(0, 7, 15, 7, STONE[0]);
  im.rect(0, 8, 15, 8, STONE[3]);
  im.rect(0, 14, 15, 15, STONE[0]);
  for (let x = 2 + v * 2; x < 16; x += 5) {
    im.rect(x, 3, x, 6, STONE[1]);
    im.rect(x + 1, 9, x + 1, 13, STONE[1]);
  }
  speckle(im, r, STONE[1], 0.06);
  return mark(`tile.quarry_face_${v}`, im);
}

/** A squared block waiting for the cart. */
function quarryBlock(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 4, 13, 7, STONE[3]);
  im.rect(2, 8, 13, 14, STONE[2]);
  im.rect(10, 8, 13, 14, STONE[1]);
  im.rect(4, 10, 4, 12, STONE[1]);
  im.rect(7, 10, 7, 12, STONE[1]);
  return prop('tile.quarry_block', im);
}

/** A heap of waste rock and coal dust outside a mine. */
function spoilHeap(): SpriteDef {
  const r = rng(1460);
  const im = new Img(16, 16);
  for (let y = 4; y < 15; y++) {
    const half = Math.min(7, Math.floor((y - 2) * 0.62));
    im.rect(8 - half, y, 7 + half, y, SOOT);
    im.rect(8 - half, y, 8 - Math.floor(half / 3), y, STONE[1]);
  }
  speckle(im, r, STONE[2], 0.14);
  speckle(im, r, DARK, 0.1);
  return prop('tile.spoil_heap', im);
}

/** A headframe: four raked legs, cross braces and the winding wheel on top. Three tiles wide. */
function headframe(ruin: boolean): SpriteDef {
  const im = new Img(48, 64);
  const line = (x0: number, y0: number, x1: number, y1: number, c: number, w: number): void => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      im.rect(x, y, x + w - 1, y, c);
    }
  };
  line(17, 16, 5, 60, WOOD[1], 4);
  line(28, 16, 40, 60, WOOD[0], 4);
  for (const y of [28, 42]) {
    const d = Math.round(((y - 16) / 44) * 12);
    im.rect(17 - d, y, 31 + d, y + 2, WOOD[2]);
  }
  line(12, 42, 35, 28, WOOD[0], 2);
  line(13, 28, 36, 42, WOOD[0], 2);
  if (!ruin) {
    im.rect(14, 14, 33, 17, WOOD[2]);
    for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      const x = 24 + Math.round(Math.cos(t) * 8);
      const y = 9 + Math.round(Math.sin(t) * 7);
      im.rect(x - 1, y, x, y, METAL[1]);
    }
    im.rect(16, 9, 31, 9, METAL[0]);
    im.rect(23, 3, 24, 15, METAL[0]);
    im.rect(23, 18, 23, 60, METAL[2]);
  } else im.rect(14, 15, 24, 17, WOOD[1]);
  return tall(ruin ? 'tile.headframe_ruin' : 'tile.headframe', im);
}

/** The Quarry Cut's crane: a mast, a long jib, a rope with a block on it. */
function crane(): SpriteDef {
  const im = new Img(64, 72);
  im.rect(30, 8, 34, 69, WOOD[1]);
  im.rect(30, 8, 31, 69, WOOD[2]);
  for (let i = 0; i < 28; i++)
    im.rect(34 + i, 28 - Math.floor(i * 0.8), 35 + i, 31 - Math.floor(i * 0.8), WOOD[2]);
  for (let i = 0; i < 26; i++) im.set(34 + i, 9 - Math.floor(i / 9), GREY);
  im.rect(60, 8, 60, 38, GREY);
  im.rect(55, 39, 62, 46, STONE[2]);
  im.rect(55, 39, 62, 40, STONE[3]);
  for (let i = 0; i < 18; i++) im.set(30 - i, 12 + i * 3, GREY);
  im.rect(24, 64, 40, 69, STONE[1]);
  im.rect(24, 64, 40, 65, STONE[3]);
  im.rect(26, 52, 38, 54, WOOD[0]);
  return tall('tile.quarry_crane', im);
}

/** Two rails on sleepers, along or down the tile. Part D lays the lines. */
function rail(dir: 'h' | 'v'): SpriteDef {
  const im = new Img(16, 16);
  const put = (a0: number, b0: number, a1: number, b1: number, c: number): void =>
    dir === 'h' ? im.rect(a0, b0, a1, b1, c) : im.rect(b0, a0, b1, a1, c);
  for (const a of [1, 6, 11]) {
    put(a, 2, a + 2, 13, WOOD[1]);
    put(a, 2, a, 13, WOOD[0]);
  }
  for (const b of [4, 10]) {
    put(0, b, 15, b, METAL[3]);
    put(0, b + 1, 15, b + 1, METAL[0]);
  }
  return mark(`tile.rail_${dir}`, im);
}

type Bend = 'ne' | 'se' | 'sw' | 'nw';

/** Two rails round the corner of a tile that the bend turns about, with sleepers fanned under them. */
function bendOn(im: Img, bend: Bend, sleepers: boolean): void {
  const cx = bend.endsWith('e') ? 16 : -1;
  const cy = bend.startsWith('n') ? -1 : 16;
  const at = (x: number, y: number): number => Math.hypot(x - cx, y - cy);
  if (sleepers)
    for (const deg of [12, 45, 78]) {
      const t = (deg * Math.PI) / 180;
      const ux = Math.cos(t) * (cx > 0 ? -1 : 1);
      const uy = Math.sin(t) * (cy > 0 ? -1 : 1);
      for (let d = 3; d < 15; d += 0.5)
        for (const k of [-1, 0, 1])
          im.set(
            Math.round(cx + ux * d - uy * k),
            Math.round(cy + uy * d + ux * k),
            k < 0 ? WOOD[0] : WOOD[1],
          );
    }
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      for (const r of [5.5, 11.5]) {
        const d = at(x, y) - r;
        if (d >= -0.6 && d < 0.5) im.set(x, y, METAL[3]);
        else if (d >= 0.5 && d < 1.3) im.set(x, y, METAL[0]);
      }
}

function railBend(bend: Bend): SpriteDef {
  const im = new Img(16, 16);
  bendOn(im, bend, true);
  return mark(`tile.rail_${bend}`, im);
}

/** A junction's frog: the line straight through, and the branch curving off it both ways. */
function railFrog(way: 'n' | 'e' | 's' | 'w'): SpriteDef {
  const im = new Img(16, 16);
  const along = way === 'n' || way === 's';
  for (const a of [1, 6, 11])
    if (along) im.rect(a, 1, a + 2, 14, WOOD[1]);
    else im.rect(1, a, 14, a + 2, WOOD[1]);
  const bends: Record<typeof way, readonly [Bend, Bend]> = {
    n: ['ne', 'nw'],
    s: ['se', 'sw'],
    e: ['ne', 'se'],
    w: ['nw', 'sw'],
  };
  for (const b of bends[way]) bendOn(im, b, false);
  for (const b of [4, 10])
    if (along) {
      im.rect(0, b, 15, b, METAL[3]);
      im.rect(0, b + 1, 15, b + 1, METAL[0]);
    } else {
      im.rect(b, 0, b, 15, METAL[3]);
      im.rect(b + 1, 0, b + 1, 15, METAL[0]);
    }
  return mark(`tile.rail_frog_${way}`, im);
}

/** The mouth of a spur underground: the track runs down between timbers into the dark. */
function railIncline(way: 's' | 'e'): SpriteDef {
  const im = fill(WOOD[1]);
  im.rect(0, 0, 15, 15, STONE[0]);
  if (way === 's') {
    im.rect(2, 0, 13, 13, DARK);
    im.rect(0, 0, 1, 15, WOOD[2]);
    im.rect(14, 0, 15, 15, WOOD[1]);
    im.rect(0, 14, 15, 15, WOOD[2]);
    im.rect(3, 1, 12, 2, WOOD[0]);
    im.rect(3, 5, 12, 5, SOOT);
    for (const x of [4, 10]) {
      im.rect(x, 0, x, 4, METAL[2]);
      im.rect(x, 5, x, 9, METAL[0]);
    }
  } else {
    im.rect(0, 2, 13, 13, DARK);
    im.rect(0, 0, 15, 1, WOOD[2]);
    im.rect(0, 14, 15, 15, WOOD[1]);
    im.rect(14, 0, 15, 15, WOOD[2]);
    im.rect(1, 3, 2, 12, WOOD[0]);
    im.rect(5, 3, 5, 12, SOOT);
    for (const y of [4, 10]) {
      im.rect(0, y, 4, y, METAL[2]);
      im.rect(5, y, 9, y, METAL[0]);
    }
  }
  return mark(`tile.rail_incline_${way}`, im);
}

/** Dressed stone: squared courses, pale joints. Houses, halls and the town's walls. */
function dressedWall(kind: 'plain' | 'window' | 'door' | 'rampart'): SpriteDef {
  const r = rng(1470);
  const im = fill(STONE[3]);
  speckle(im, r, STONE[2], 0.16);
  for (const [y, off] of [
    [4, 0],
    [9, 4],
    [14, 0],
  ] as const) {
    im.rect(0, y, 15, y, STONE[2]);
    im.rect(off + 3, y - 4, off + 3, y - 1, STONE[2]);
    im.rect(off + 11, y - 4, off + 11, y - 1, STONE[2]);
  }
  im.rect(0, 15, 15, 15, STONE[1]);
  if (kind === 'window') {
    im.rect(4, 3, 11, 12, WOOD[0]);
    im.rect(5, 4, 10, 11, WATER[1]);
    im.rect(5, 4, 6, 6, WATER[3]);
    im.rect(7, 4, 8, 11, WOOD[1]);
    im.rect(3, 12, 12, 12, STONE[1]);
  } else if (kind === 'door') {
    im.rect(3, 1, 12, 15, WOOD[0]);
    im.rect(4, 2, 11, 15, WOOD[1]);
    im.rect(7, 2, 7, 15, WOOD[0]);
    im.rect(4, 5, 11, 5, METAL[1]);
    im.rect(4, 11, 11, 11, METAL[1]);
    im.set(10, 8, METAL[3]);
  } else if (kind === 'rampart') {
    im.rect(0, 0, 15, 5, STONE[2]);
    im.rect(0, 0, 15, 1, STONE[1]);
    im.rect(1, 0, 5, 4, STONE[3]);
    im.rect(9, 0, 13, 4, STONE[3]);
    im.rect(0, 5, 15, 5, STONE[0]);
  }
  return mark(kind === 'plain' ? 'tile.wall_dressed' : `tile.wall_dressed_${kind}`, im);
}

/** A square gate pier with a lamp bracket. */
function gatePier(): SpriteDef {
  const im = new Img(16, 24);
  im.rect(2, 4, 13, 22, STONE[2]);
  im.rect(2, 4, 4, 22, STONE[3]);
  im.rect(12, 4, 13, 22, STONE[1]);
  im.rect(1, 2, 14, 4, STONE[3]);
  for (const y of [9, 14, 19]) im.rect(2, y, 13, y, STONE[1]);
  im.rect(6, 10, 9, 13, FLAME[3]);
  im.rect(6, 10, 9, 10, DARK);
  return tall('tile.gate_pier', im);
}

/** Smelter brick: soot-dark courses, a glowing mouth, or a door. */
function brickWall(kind: 'plain' | 'mouth' | 'door'): SpriteDef {
  const r = rng(1480);
  const im = fill(BRICK[1]);
  speckle(im, r, BRICK[2], 0.16);
  for (let y = 3, k = 0; y < 16; y += 4, k++) {
    im.rect(0, y, 15, y, BRICK[0]);
    for (let x = k % 2 ? 1 : 5; x < 16; x += 8) im.rect(x, y - 3, x, y - 1, BRICK[0]);
  }
  if (kind === 'mouth') {
    im.rect(3, 4, 12, 15, STONE[0]);
    im.rect(4, 6, 11, 15, FLAME[0]);
    im.rect(5, 9, 10, 15, FLAME[1]);
    im.rect(6, 12, 9, 15, FLAME[3]);
  } else if (kind === 'door') {
    im.rect(3, 1, 12, 15, DARK);
    im.rect(4, 2, 11, 15, WOOD[1]);
    im.rect(7, 2, 8, 15, WOOD[0]);
    im.set(10, 9, METAL[3]);
  }
  return mark(kind === 'plain' ? 'tile.wall_brick' : `tile.wall_brick_${kind}`, im);
}

/** A smelter's chimney with its smoke. Two tiles tall. */
function brickChimney(): SpriteDef {
  const im = new Img(20, 40);
  im.rect(5, 12, 14, 37, BRICK[1]);
  im.rect(5, 12, 7, 37, BRICK[2]);
  im.rect(13, 12, 14, 37, BRICK[0]);
  for (let y = 16; y < 38; y += 4) im.rect(5, y, 14, y, BRICK[0]);
  im.rect(4, 10, 15, 12, BRICK[2]);
  im.rect(7, 10, 12, 10, FLAME[2]);
  shadedEllipse(im, 11, 6, 4, 3, [SOOT, GREY, GREY, PALE]);
  shadedEllipse(im, 14, 3, 3, 2, [GREY, GREY, PALE, PALE]);
  return tall('tile.brick_chimney', im);
}

/** The shift bell on its post. */
function shiftBell(): SpriteDef {
  const im = new Img(16, 24);
  im.rect(2, 3, 3, 22, WOOD[1]);
  im.rect(2, 3, 13, 4, WOOD[2]);
  im.rect(8, 5, 9, 6, METAL[1]);
  im.rect(6, 7, 11, 12, OCHRE[2]);
  im.rect(6, 7, 7, 12, OCHRE[3]);
  im.rect(5, 13, 12, 14, OCHRE[1]);
  im.rect(8, 15, 9, 16, DARK);
  return tall('tile.shift_bell', im);
}

/** The Iron Oath's banner: grey cloth, a red bar, on an iron pole. */
function oathBanner(): SpriteDef {
  const im = new Img(16, 24);
  im.rect(3, 1, 4, 22, METAL[1]);
  im.rect(5, 2, 13, 14, STONE[1]);
  im.rect(5, 2, 13, 3, STONE[2]);
  im.rect(5, 7, 13, 9, FLAME[1]);
  im.rect(8, 4, 10, 12, METAL[3]);
  im.rect(5, 14, 6, 16, STONE[1]);
  im.rect(12, 14, 13, 16, STONE[1]);
  return tall('tile.oath_banner', im);
}

function cairn(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 12, 6, 3, STONE);
  shadedEllipse(im, 8, 8, 4, 2.5, STONE);
  shadedEllipse(im, 8, 4, 2.5, 2, STONE);
  return prop('tile.cairn', im);
}

/** Half of the sealed iron door at the end of the west line: plate, rivets, no handle. */
function ironDoor(side: 'l' | 'r'): SpriteDef {
  const im = new Img(16, 32);
  im.rect(0, 0, 15, 31, METAL[0]);
  im.rect(side === 'l' ? 3 : 0, 3, side === 'l' ? 15 : 12, 31, METAL[1]);
  im.rect(side === 'l' ? 3 : 0, 3, side === 'l' ? 15 : 12, 4, METAL[2]);
  for (const y of [10, 19, 28]) {
    im.rect(side === 'l' ? 3 : 0, y, side === 'l' ? 15 : 12, y + 1, METAL[0]);
    for (const x of [5, 10]) im.set(side === 'l' ? x : 15 - x, y, METAL[3]);
  }
  im.rect(side === 'l' ? 15 : 0, 3, side === 'l' ? 15 : 0, 31, DARK);
  return toSprite(`tile.iron_door_${side}`, GROUP, [8, 30], { base: im });
}

/** The ice chimney's walls: blue ice in the crack of the rock. */
function iceWall(): SpriteDef {
  const r = rng(1490);
  const im = fill(WATER[3]);
  for (let x = 1; x < 16; x += 3) {
    const h = 6 + Math.floor(r() * 9);
    im.rect(x, 0, x, h, METAL[3]);
    im.rect(x + 1, h - 3, x + 1, 15, WATER[2]);
  }
  im.rect(0, 0, 15, 0, PALE);
  return mark('tile.ice_wall', im);
}

/**
 * Frostspine's peaks over Oathhold's north wall (regions/04 section 7): a pale range, and the
 * monastery's windows, which only carry light at night.
 */
function farPeaks(): SpriteDef {
  const im = new Img(96, 40);
  const r = rng(2476);
  // Ranges back to front. Each has a sunlit west face, a shaded east face with a ridge that
  // wanders down between them, snow to an uneven line, and rock ribs below it.
  for (const [px, py, slope, near] of [
    [32, 17, 1.0, false],
    [58, 15, 1.0, false],
    [18, 13, 1.05, true],
    [73, 10, 1.05, true],
    [45, 2, 1.12, true],
  ] as const) {
    let ridge = px;
    let left = px;
    let right = px;
    for (let y = py; y < 40; y++) {
      ridge += r() < 0.45 ? (r() < 0.62 ? 1 : -1) : 0;
      left -= 1 / slope + (r() - 0.5) * 0.7;
      right += 1 / slope + (r() - 0.5) * 0.7;
      const depth = y - py;
      for (let x = Math.max(0, Math.round(left)); x <= Math.min(95, Math.round(right)); x++) {
        const lit = x < ridge;
        const rib = Math.sin((x - ridge) * 0.9 + depth * 0.5) > 0.35;
        const snow = depth < 13 + Math.sin(x * 1.1) * 3 + (lit ? 3 : 0);
        const c = snow
          ? lit
            ? rib && depth > 5
              ? METAL[3]
              : PALE
            : rib
              ? METAL[2]
              : METAL[3]
          : lit
            ? rib
              ? METAL[2]
              : METAL[1]
            : rib
              ? METAL[1]
              : METAL[0];
        im.set(x, y, near ? c : c === PALE ? METAL[3] : c === METAL[3] ? METAL[2] : METAL[1]);
      }
    }
  }
  return toSprite('tile.far_peaks', GROUP, [48, 38], { base: im });
}

/** The monastery on the shoulder of the middle peak: a few small lit windows. */
function farMonastery(): SpriteDef {
  const im = new Img(16, 48);
  im.rect(2, 9, 13, 13, STONE[0]);
  im.rect(5, 5, 8, 9, STONE[0]);
  im.set(6, 4, STONE[0]);
  for (const [x, y] of [
    [4, 11],
    [7, 7],
    [8, 11],
    [11, 11],
  ] as const)
    im.set(x, y, FLAME[3]);
  // It is placed a tile south of the peaks, to draw over them, and stands on their shoulder.
  return toSprite('tile.far_monastery', GROUP, [8, 47], { base: im });
}

/** A great beast's shape in the pass's blizzard: a horned back in blown snow. A sprite only. */
function blizzardBeast(): SpriteDef {
  const im = new Img(64, 40);
  shadedEllipse(im, 30, 24, 20, 12, [METAL[0], METAL[1], METAL[1], METAL[2]]);
  shadedEllipse(im, 50, 20, 8, 7, [METAL[0], METAL[1], METAL[1], METAL[2]]);
  im.rect(54, 8, 55, 14, METAL[2]);
  im.rect(56, 5, 57, 9, METAL[2]);
  for (const x of [16, 24, 36, 43]) im.rect(x, 32, x + 3, 38, METAL[0]);
  const r = rng(1495);
  for (let k = 0; k < 60; k++) {
    const x = Math.floor(r() * 58);
    const y = Math.floor(r() * 40);
    im.rect(x, y, x + 2 + Math.floor(r() * 4), y, r() < 0.6 ? PALE : METAL[3]);
  }
  return toSprite('tile.blizzard_beast', GROUP, [32, 38], { base: im });
}

/** A bathhouse's towel rail and bucket. */
function bathRack(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 4, 2, 14, WOOD[1]);
  im.rect(13, 4, 14, 14, WOOD[1]);
  im.rect(1, 4, 14, 5, WOOD[2]);
  im.rect(4, 6, 7, 11, PALE);
  im.rect(9, 6, 11, 10, WATER[3]);
  im.rect(4, 11, 7, 11, GREY);
  return prop('tile.bath_rack', im);
}

/** A clump of tough hill grass. */
function tussock(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, h] of [
    [4, 5],
    [6, 7],
    [8, 6],
    [10, 8],
    [12, 5],
  ] as const) {
    im.rect(x, 14 - h, x, 14, LEAF[2]);
    im.set(x, 14 - h, OCHRE[2]);
  }
  return mark('tile.tussock', im);
}

// ---- Anvil Rest and the rail yards (part B) ----

/** Dressed stone with a shop's opening in it: a counter under an awning, or the shutters down. */
function shopWall(kind: 'counter' | 'shut'): SpriteDef {
  const im = fill(STONE[3]);
  for (const y of [4, 9, 14]) im.rect(0, y, 15, y, STONE[2]);
  im.rect(0, 15, 15, 15, STONE[1]);
  im.rect(1, 2, 14, 11, DARK);
  if (kind === 'counter') {
    im.rect(2, 6, 13, 10, WOOD[0]);
    im.rect(3, 8, 4, 10, OCHRE[2]);
    im.rect(7, 7, 8, 10, METAL[2]);
    im.rect(11, 8, 12, 10, FLAME[1]);
    for (let x = 0; x < 16; x++) {
      const c = x % 4 < 2 ? OCHRE[2] : PALE;
      im.rect(x, 1, x, 4, c);
      im.set(x, 5, x % 4 < 2 ? OCHRE[1] : GREY);
    }
  } else {
    for (let y = 3; y < 11; y += 2) {
      im.rect(2, y, 13, y, WOOD[2]);
      im.rect(2, y + 1, 13, y + 1, WOOD[0]);
    }
    im.rect(7, 3, 8, 10, METAL[1]);
  }
  im.rect(0, 11, 15, 12, WOOD[2]);
  im.rect(0, 13, 15, 13, WOOD[0]);
  return mark(`tile.wall_dressed_${kind}`, im);
}

/** One course of the great forge's chimney, which is two tiles wide. `cap` is its iron-bound top. */
function forgeChimney(side: 'l' | 'r', cap: boolean): SpriteDef {
  const im = new Img(16, 16);
  // Drawn as the left half, then turned over for the right one with its own shade.
  const at = (x: number): number => (side === 'l' ? x : 15 - x);
  const put = (x0: number, y0: number, x1: number, y1: number, c: number): void => {
    for (let x = x0; x <= x1; x++) im.rect(at(x), y0, at(x), y1, c);
  };
  const lit = side === 'l';
  put(3, 0, 15, 15, BRICK[1]);
  put(3, 0, 3, 15, DARK);
  put(4, 0, 6, 15, lit ? BRICK[3] : BRICK[0]);
  put(7, 0, 9, 15, lit ? BRICK[2] : BRICK[0]);
  for (let y = 3, k = 0; y < 16; y += 4, k++) {
    put(4, y, 15, y, BRICK[0]);
    for (let x = k % 2 ? 6 : 9; x < 16; x += 6) put(x, y - 3, x, y - 1, BRICK[0]);
  }
  if (cap) {
    put(1, 2, 15, 7, METAL[1]);
    put(1, 2, 15, 3, METAL[2]);
    put(1, 7, 15, 7, METAL[0]);
    put(1, 1, 15, 1, DARK);
    put(0, 2, 0, 7, DARK);
    put(4, 0, 15, 1, FLAME[1]);
    put(8, 0, 15, 0, FLAME[2]);
  }
  return mark(`tile.forge_chimney_${cap ? 'cap_' : ''}${side}`, im);
}

/** The great forge's smoke, rolling off its chimney in four frames. Stands on the left cap. */
function forgeSmoke(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (let p = 0; p < 4; p++) {
    const im = new Img(56, 48);
    // Puffs leave the mouth, swell, drift east and thin out: each frame moves them a step on. All
    // the dark bodies go down first and the lit tops over them, so they read as one billow.
    const puff = (k: number): [number, number, number] => {
      const t = k * 0.7 + (p / 4) * 0.7;
      return [
        16 + t * 5.5 + Math.sin(k * 2.4) * 2.5,
        42 - t * 9,
        Math.min(4.5 + t * 2.2, 13 - t * 2),
      ];
    };
    const flat = (c: number): Tones4 => [c, c, c, c];
    for (let k = 0; k < 5; k++) {
      const [x, y, r] = puff(k);
      shadedEllipse(im, x, y, r, r * 0.8, flat(k < 2 ? SOOT : GREY));
    }
    for (let k = 0; k < 5; k++) {
      const [x, y, r] = puff(k);
      shadedEllipse(im, x - r * 0.15, y - r * 0.2, r * 0.75, r * 0.55, flat(GREY));
      shadedEllipse(im, x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.3, flat(PALE));
    }
    frames[`smoke_${p}`] = im;
  }
  return toSprite('tile.forge_smoke', GROUP, [10, 46], frames, {
    smoke: { frames: ['smoke_0', 'smoke_1', 'smoke_2', 'smoke_3'], fps: 2 },
  });
}

/** The old stamp mill's water wheel, turning: eight spokes, sixteen buckets, a wet rim. */
function millWheel(): SpriteDef {
  const frames: Record<string, Img> = {};
  const c = 30;
  for (let p = 0; p < 4; p++) {
    const im = new Img(60, 62);
    const turn = (p / 4) * (Math.PI / 4);
    const disc = (r0: number, r1: number, tone: (x: number, y: number) => number): void => {
      for (let y = 0; y < 60; y++)
        for (let x = 0; x < 60; x++) {
          const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
          if (d >= r0 && d < r1) im.set(x, y, tone(x, y));
        }
    };
    for (let k = 0; k < 8; k++) {
      const a = turn + (k * Math.PI) / 4;
      for (let r = 0; r < 23; r++) {
        const x = Math.round(c + Math.cos(a) * r);
        const y = Math.round(c + Math.sin(a) * r);
        im.rect(x - 1, y - 1, x + 1, y + 1, k === 0 ? WOOD[3] : WOOD[1]);
      }
    }
    disc(20, 25, (x, y) => (x + y < 58 ? WOOD[3] : WOOD[2]));
    disc(20, 21, () => WOOD[0]);
    for (let k = 0; k < 16; k++) {
      const a = turn + (k * Math.PI) / 8;
      for (let r = 20; r < 29; r++) {
        const x = Math.round(c + Math.cos(a) * r);
        const y = Math.round(c + Math.sin(a) * r);
        im.rect(x, y, x + 1, y + 1, WOOD[0]);
      }
      // A bucket on its way down carries water.
      if (Math.cos(a) > 0.2)
        im.rect(
          Math.round(c + Math.cos(a) * 27),
          Math.round(c + Math.sin(a) * 27),
          Math.round(c + Math.cos(a) * 27) + 1,
          Math.round(c + Math.sin(a) * 27) + 1,
          WATER[3],
        );
    }
    disc(0, 5, (x, y) => (x + y < 58 ? METAL[3] : METAL[1]));
    disc(0, 2, () => DARK);
    // Spray where it meets the race.
    for (let x = 14; x < 46; x += 5)
      im.rect(x + ((p * 3) % 5), 57 + ((x + p) % 3), x + 2, 58, PALE);
    frames[`turn_${p}`] = outlined(im);
  }
  return toSprite('tile.mill_wheel', GROUP, [30, 58], frames, {
    turn: { frames: ['turn_0', 'turn_1', 'turn_2', 'turn_3'], fps: 2 },
  });
}

/** The switch tower's glass: a band of panes the signalman looks out of, lit at night. */
function towerGlass(): SpriteDef {
  const im = fill(WOOD[1]);
  im.rect(0, 0, 15, 1, WOOD[0]);
  for (const x of [1, 9]) {
    im.rect(x, 3, x + 5, 11, WATER[1]);
    im.rect(x, 3, x + 2, 5, WATER[3]);
    im.rect(x, 7, x + 5, 7, WOOD[2]);
  }
  im.rect(0, 13, 15, 14, WOOD[2]);
  im.rect(0, 15, 15, 15, WOOD[0]);
  return mark('tile.wall_tower_glass', im);
}

/** The gallery round the tower under its glass: a rail over boards. */
function towerGallery(): SpriteDef {
  const im = fill(BRICK[1]);
  im.rect(0, 0, 15, 1, METAL[2]);
  for (const x of [1, 6, 11]) im.rect(x, 2, x + 1, 8, METAL[1]);
  im.rect(0, 9, 15, 11, WOOD[2]);
  im.rect(0, 12, 15, 12, WOOD[0]);
  im.rect(0, 13, 15, 13, BRICK[0]);
  return mark('tile.wall_tower_gallery', im);
}

/** A cart shed's door: a tall dark arch with the track running in under it. */
function shedDoor(): SpriteDef {
  const im = fill(BRICK[1]);
  im.rect(0, 0, 15, 0, BRICK[2]);
  im.rect(1, 2, 14, 15, DARK);
  im.rect(3, 1, 12, 1, DARK);
  im.rect(2, 13, 13, 13, WOOD[0]);
  im.rect(4, 9, 4, 15, METAL[2]);
  im.rect(11, 9, 11, 15, METAL[2]);
  return mark('tile.wall_brick_shed', im);
}

/** A mine cart standing off the rails, empty or heaped with ore. */
function mineCart(load: 'empty' | 'ore'): SpriteDef {
  const im = new Img(20, 18);
  im.rect(2, 7, 17, 13, METAL[1]);
  im.rect(2, 7, 17, 8, METAL[2]);
  im.rect(2, 7, 3, 13, METAL[2]);
  im.rect(16, 9, 17, 13, METAL[0]);
  im.rect(3, 14, 16, 14, METAL[0]);
  for (const x of [5, 13]) {
    im.rect(x - 1, 14, x + 2, 16, DARK);
    im.set(x, 15, METAL[3]);
  }
  if (load === 'ore') {
    shadedEllipse(im, 10, 6, 7, 3.5, STONE);
    im.rect(7, 4, 8, 5, OCHRE[3]);
    im.rect(12, 5, 13, 6, OCHRE[2]);
  } else im.rect(4, 8, 15, 8, DARK);
  return tall(`tile.mine_cart_${load}`, im);
}

/** A signal: a white post, an arm across it and a lamp. */
function signalPost(): SpriteDef {
  const im = new Img(20, 40);
  im.rect(8, 4, 10, 37, METAL[3]);
  im.rect(10, 4, 10, 37, METAL[2]);
  im.rect(2, 7, 12, 10, FLAME[1]);
  im.rect(4, 7, 5, 10, PALE);
  im.rect(11, 12, 14, 16, METAL[0]);
  im.rect(12, 13, 13, 15, LEAF[3]);
  im.rect(6, 35, 12, 37, STONE[1]);
  return tall('tile.signal_post', im);
}

/** Two bumpers on a frame at the end of a track. */
function bufferStop(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 4, 14, 7, FLAME[1]);
  im.rect(1, 4, 14, 4, FLAME[2]);
  for (const x of [6, 10]) im.rect(x, 4, x, 7, PALE);
  im.rect(2, 8, 4, 14, WOOD[1]);
  im.rect(11, 8, 13, 14, WOOD[1]);
  return prop('tile.buffer_stop', im);
}

/** An iron street lamp. */
function ironLamp(): SpriteDef {
  const im = new Img(16, 32);
  im.rect(7, 9, 8, 29, METAL[1]);
  im.rect(7, 9, 7, 29, METAL[2]);
  im.rect(5, 28, 10, 30, METAL[0]);
  im.rect(5, 2, 10, 9, METAL[0]);
  im.rect(6, 3, 9, 8, FLAME[3]);
  im.rect(6, 3, 7, 5, PALE);
  im.rect(6, 1, 9, 1, METAL[1]);
  return tall('tile.iron_lamp', im);
}

/** A stone bench. */
function stoneBench(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 7, 14, 10, STONE[3]);
  im.rect(1, 10, 14, 10, STONE[2]);
  im.rect(2, 11, 4, 13, STONE[1]);
  im.rect(11, 11, 13, 13, STONE[1]);
  return prop('tile.stone_bench', im);
}

/** Coal heaped for the fires. */
function coalHeap(): SpriteDef {
  const im = new Img(20, 16);
  shadedEllipse(im, 10, 10, 8, 4.5, [DARK, DARK, SOOT, METAL[1]]);
  shadedEllipse(im, 11, 7, 4.5, 3, [DARK, SOOT, SOOT, METAL[2]]);
  return tall('tile.coal_heap', im);
}

/** A gallery's north wall: hewn rock in rough courses, lit along its top. */
function mineFace(seed: number): Img {
  const r = rng(seed);
  const im = fill(STONE[1]);
  speckle(im, r, STONE[2], 0.16);
  speckle(im, r, STONE[0], 0.12);
  im.rect(0, 0, 15, 1, STONE[2]);
  for (const [x, y, w] of [
    [1, 5, 5],
    [9, 4, 5],
    [4, 9, 6],
    [12, 10, 3],
  ] as const)
    im.rect(x, y, x + w, y, STONE[0]);
  im.rect(0, 14, 15, 15, STONE[0]);
  return im;
}

/** The same wall behind a set of timbers: two posts under a cap beam. */
function mineTimber(): SpriteDef {
  const im = mineFace(1501);
  im.rect(0, 0, 15, 3, WOOD[1]);
  im.rect(0, 0, 15, 0, WOOD[2]);
  im.rect(0, 3, 15, 3, WOOD[0]);
  for (const x of [2, 10]) {
    im.rect(x, 4, x + 3, 15, WOOD[1]);
    im.rect(x, 4, x, 15, WOOD[2]);
    im.rect(x + 3, 4, x + 3, 15, WOOD[0]);
  }
  return mark('tile.mine_wall_timber', im);
}

/** Ore in the wall: a slanting band of lumps in the ore's own color. */
function mineSeam(name: string, tones: readonly [number, number, number], seed: number): SpriteDef {
  const r = rng(seed);
  const im = mineFace(seed);
  for (let k = 0; k < 6; k++) {
    const x = k * 3 - 1;
    const y = 9 - k + Math.floor(r() * 3);
    im.rect(x, y, x + 3, y + 3, tones[1]);
    im.rect(x, y, x + 1, y, tones[2]);
    im.rect(x + 1, y + 3, x + 3, y + 3, tones[0]);
  }
  return mark(`tile.mine_seam_${name}`, im);
}

/** Rock down from the roof: three lumps and the grit under them. */
function rockFall(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 5, 10, 5, 4, STONE);
  shadedEllipse(im, 11, 11, 4.5, 3.5, STONE);
  shadedEllipse(im, 8, 6, 4, 3.5, STONE);
  return prop('tile.mine_rock_fall', im);
}

/** A pit prop: one stout post wedged under a board. */
function pitProp(): SpriteDef {
  const im = new Img(16, 32);
  im.rect(2, 2, 13, 5, WOOD[2]);
  im.rect(2, 5, 13, 5, WOOD[0]);
  im.rect(6, 6, 10, 29, WOOD[1]);
  im.rect(6, 6, 7, 29, WOOD[2]);
  im.rect(10, 6, 10, 29, WOOD[0]);
  im.rect(5, 28, 11, 29, STONE[1]);
  return tall('tile.mine_prop', im);
}

/** Standing water on a mine floor. */
function minePuddle(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 9, 6, 3, [WATER[0], WATER[0], WATER[1], WATER[1]]);
  im.rect(5, 8, 8, 8, WATER[2]);
  im.rect(9, 10, 11, 10, WATER[2]);
  return mark('tile.mine_puddle', im);
}

const ORIGIN_FEET = [8, 15] as const;

/** The head of a ladder in a timbered hole: the way down. Flat on the ground. */
function ladderDown(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 2, 14, 15, WOOD[1]);
  im.rect(1, 2, 14, 2, WOOD[2]);
  im.rect(3, 4, 12, 13, DARK);
  for (const x of [5, 10]) im.rect(x, 1, x, 13, WOOD[3]);
  for (const y of [5, 8, 11]) im.rect(5, y, 10, y, WOOD[2]);
  return toSprite('prop.mine_ladder_down', GROUP, ORIGIN_FEET, { base: outlined(im) });
}

/** A ladder against the wall, up through a dark hole in the roof. */
function ladderUp(): SpriteDef {
  const im = new Img(16, 32);
  im.rect(2, 1, 13, 7, DARK);
  im.rect(2, 1, 13, 1, STONE[2]);
  for (const x of [4, 11]) {
    im.rect(x, 2, x, 30, WOOD[3]);
    im.rect(x + 1, 2, x + 1, 30, WOOD[1]);
  }
  for (let y = 5; y < 30; y += 4) im.rect(5, y, 11, y + 1, WOOD[2]);
  return toSprite('prop.mine_ladder_up', GROUP, [8, 31], { base: outlined(im) });
}

/** A lift's landing: its frame and rope, with the cage standing in it or its gate shut on the shaft. */
function mineLift(): SpriteDef {
  const frame = (here: boolean): Img => {
    const im = new Img(24, 36);
    im.rect(2, 6, 21, 34, here ? SOOT : DARK);
    im.rect(11, 4, 12, 9, METAL[2]);
    if (here) {
      im.rect(4, 9, 19, 11, METAL[2]);
      im.rect(4, 9, 19, 9, METAL[3]);
      for (const x of [4, 18]) im.rect(x, 11, x + 1, 33, METAL[2]);
      for (let y = 14; y < 26; y += 4) im.rect(6, y, 17, y, METAL[0]);
      im.rect(4, 30, 19, 34, WOOD[2]);
      im.rect(4, 32, 19, 32, WOOD[1]);
    } else {
      for (let x = 4; x < 21; x += 4) im.rect(x, 16, x, 34, METAL[2]);
      im.rect(3, 17, 20, 18, METAL[2]);
      im.rect(3, 26, 20, 26, METAL[1]);
      im.rect(3, 33, 20, 34, METAL[1]);
    }
    im.rect(0, 2, 23, 5, WOOD[2]);
    im.rect(0, 5, 23, 5, WOOD[0]);
    for (const x of [0, 21]) {
      im.rect(x, 6, x + 2, 34, WOOD[1]);
      im.rect(x, 6, x, 34, WOOD[2]);
    }
    return outlined(im);
  };
  return toSprite('prop.mine_lift', GROUP, [12, 35], { closed: frame(false), open: frame(true) });
}

/** A lift's call lever on its iron foot, thrown one way or the other. */
function mineLever(): SpriteDef {
  const frame = (thrown: boolean): Img => {
    const im = new Img(16, 20);
    im.rect(4, 14, 11, 18, METAL[0]);
    im.rect(4, 14, 11, 14, METAL[2]);
    for (let i = 0; i < 10; i++) {
      const x = 7 + (thrown ? 1 : -1) * Math.floor(i / 2);
      im.rect(x, 13 - i, x + 1, 13 - i, METAL[3]);
    }
    const kx = thrown ? 11 : 3;
    im.rect(kx, 1, kx + 2, 3, FLAME[1]);
    im.rect(kx, 1, kx + 1, 1, FLAME[2]);
    return outlined(im);
  };
  return toSprite('prop.mine_lever', GROUP, [8, 19], { up: frame(false), down: frame(true) });
}

/** The arch in a gallery's wall that a cart line comes out of. */
function cartArch(): SpriteDef {
  const im = mineFace(1506);
  im.rect(1, 2, 14, 15, WOOD[1]);
  im.rect(1, 2, 14, 3, WOOD[2]);
  im.rect(3, 5, 12, 15, DARK);
  im.rect(3, 13, 12, 13, WOOD[0]);
  for (const x of [4, 10]) im.rect(x, 11, x, 15, METAL[2]);
  return mark('tile.mine_cart_arch', im);
}

/**
 * A cart on its wheels, seen from each way it can roll: a riveted tub with a brake handle. The rider
 * stands in it, so the near side is drawn over them.
 */
function railCart(): SpriteDef {
  const side = (): Img => {
    const im = new Img(26, 18);
    im.rect(2, 3, 23, 12, METAL[1]);
    im.rect(1, 2, 24, 3, METAL[3]);
    im.rect(2, 4, 3, 12, METAL[2]);
    im.rect(21, 4, 23, 12, METAL[0]);
    im.rect(4, 6, 20, 7, FLAME[1]);
    im.rect(4, 6, 20, 6, FLAME[2]);
    for (const x of [5, 12, 19]) im.set(x, 10, METAL[3]);
    im.rect(4, 13, 21, 13, SOOT);
    for (const x of [6, 17]) {
      im.rect(x, 13, x + 3, 16, SOOT);
      im.rect(x + 1, 14, x + 2, 15, METAL[3]);
    }
    im.rect(22, 0, 22, 2, WOOD[2]);
    return outlined(im);
  };
  const end = (front: boolean): Img => {
    const im = new Img(20, 18);
    im.rect(3, 3, 16, 13, METAL[1]);
    im.rect(2, 2, 17, 3, METAL[3]);
    im.rect(3, 4, 4, 13, METAL[2]);
    im.rect(15, 4, 16, 13, METAL[0]);
    im.rect(5, 6, 14, 7, FLAME[1]);
    im.rect(5, 6, 14, 6, FLAME[2]);
    if (front) {
      im.rect(8, 9, 11, 12, FLAME[3]);
      im.rect(9, 9, 10, 10, PALE);
    } else im.rect(8, 9, 11, 11, METAL[0]);
    for (const x of [4, 13]) im.rect(x, 14, x + 2, 16, SOOT);
    return outlined(im);
  };
  return toSprite('prop.rail_cart', GROUP, [13, 16], {
    base: side(),
    e: side(),
    s: padTo(end(true), 26),
    n: padTo(end(false), 26),
  });
}

/** Centers a drawing in a wider one, so a sprite's frames share a size. */
function padTo(src: Img, w: number): Img {
  const im = new Img(w, src.h);
  const off = Math.floor((w - src.w) / 2);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) im.set(x + off, y, src.get(x, y));
  return im;
}

/**
 * A switch lever by a junction. Its target says how the points lie at a glance: a pale disc for
 * straight on, a red arrow leaning over for the branch.
 */
function railLever(): SpriteDef {
  const frame = (thrown: boolean): Img => {
    const im = new Img(20, 28);
    im.rect(3, 23, 16, 26, WOOD[1]);
    im.rect(3, 23, 16, 23, WOOD[2]);
    im.rect(8, 19, 11, 23, METAL[0]);
    if (thrown) {
      for (let i = 0; i < 9; i++) im.rect(10 + i / 2, 19 - i, 11 + i / 2, 19 - i, METAL[3]);
      for (let k = 0; k < 4; k++) im.rect(16 - k, 4 + k, 16 - k, 12 - k, FLAME[1]);
      im.rect(5, 7, 13, 9, FLAME[1]);
      im.rect(5, 7, 13, 7, FLAME[2]);
      for (let k = 0; k < 5; k++) im.rect(13 + k, 3 + k, 13 + k, 13 - k, FLAME[1]);
      im.rect(13, 3, 13, 5, FLAME[2]);
    } else {
      im.rect(9, 8, 10, 19, METAL[3]);
      shadedEllipse(im, 9.5, 6, 5, 5, [METAL[2], PALE, PALE, PALE]);
      im.rect(8, 4, 11, 8, LEAF[1]);
    }
    return outlined(im);
  };
  return toSprite('prop.rail_lever', GROUP, [10, 26], { up: frame(false), down: frame(true) });
}

/** A station's board: a roofed panel on two posts, with the lines drawn on it. */
function railBoard(): SpriteDef {
  const im = new Img(24, 32);
  for (const x of [4, 18]) {
    im.rect(x, 8, x + 1, 30, WOOD[1]);
    im.rect(x, 8, x, 30, WOOD[2]);
  }
  im.rect(2, 7, 21, 20, WOOD[2]);
  im.rect(3, 8, 20, 19, PALE);
  im.rect(5, 13, 18, 13, FLAME[1]);
  im.rect(11, 10, 11, 17, METAL[1]);
  for (const [x, y] of [
    [5, 12],
    [11, 12],
    [17, 12],
    [10, 16],
  ] as const)
    im.rect(x, y, x + 1, y + 2, SOOT);
  im.rect(0, 3, 23, 6, BRICK[1]);
  im.rect(1, 2, 22, 3, BRICK[2]);
  im.rect(0, 6, 23, 6, BRICK[0]);
  return toSprite('prop.rail_board', GROUP, [12, 30], { base: outlined(im) });
}

/**
 * Firedamp (POW-M8-08 part B1): a pale green shimmer low over the floor while the pocket is full,
 * thinning upward, and only a scorch while it is burnt out. Drawn flat, under feet.
 */
function firedamp(): SpriteDef {
  const r = rng(808);
  const full = new Img(16, 16);
  for (let y = 4; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const low = (y - 4) / 12;
      const edge = Math.min(x, 15 - x) / 8;
      if (r() < low * edge * 0.55) full.set(x, y, (x + y) % 3 === 0 ? LEAF[3] : LEAF[2]);
    }
  for (let x = 3; x < 13; x += 3) full.set(x, 3 + (x % 2), LEAF[3]);
  const spent = new Img(16, 16);
  for (let i = 0; i < 14; i++) spent.set(2 + Math.floor(r() * 12), 10 + Math.floor(r() * 5), SOOT);
  return toSprite('prop.firedamp', GROUP, ORIGIN_TILE, { base: full, spent });
}

/**
 * A molten flow (POW-M8-08 part B2a): running metal, bright in the middle with a darker skin at the
 * banks, a tile wide. Crusted, it is a dark plate with orange showing only in the cracks.
 */
function molten(): SpriteDef {
  const r = rng(909);
  const run = new Img(16, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const bank = Math.min(x, 15 - x);
      const tone = bank < 2 ? FLAME[0] : bank < 4 ? FLAME[1] : r() < 0.3 ? FLAME[3] : FLAME[2];
      run.set(x, y, tone);
    }
  for (let i = 0; i < 6; i++) run.set(4 + Math.floor(r() * 8), Math.floor(r() * 16), PALE);
  const crust = new Img(16, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) crust.set(x, y, (x + y) % 5 === 0 ? SOOT : METAL[0]);
  for (const [x, y] of [
    [3, 4],
    [4, 5],
    [10, 9],
    [11, 10],
    [7, 13],
  ] as const)
    crust.set(x, y, FLAME[1]);
  return toSprite('prop.molten', GROUP, ORIGIN_TILE, { base: run, crust });
}

/** A steam valve: a wheel on a pipe from the wall, with a gauge. Turned (down), steam shows. */
function steamValve(): SpriteDef {
  const shut = new Img(14, 18);
  shut.rect(5, 6, 8, 17, METAL[1]);
  shut.rect(5, 6, 5, 17, METAL[2]);
  shadedEllipse(shut, 6.5, 5, 5, 4, [METAL[0], METAL[1], METAL[2], METAL[3]]);
  shut.rect(6, 1, 7, 9, METAL[0]);
  shut.rect(2, 5, 11, 5, METAL[0]);
  shut.set(10, 12, PALE);
  const on = new Img(14, 18);
  on.rect(5, 6, 8, 17, METAL[1]);
  on.rect(5, 6, 5, 17, METAL[2]);
  shadedEllipse(on, 6.5, 5, 5, 4, [METAL[0], METAL[1], METAL[2], METAL[3]]);
  on.rect(3, 2, 10, 2, METAL[0]);
  on.rect(3, 8, 10, 8, METAL[0]);
  for (const [x, y] of [
    [11, 12],
    [12, 10],
    [12, 13],
    [13, 11],
  ] as const)
    on.set(x, y, PALE);
  return toSprite('prop.steam_valve', GROUP, [7, 17], { up: outlined(shut), down: outlined(on) });
}

/** A gear door (the Highgate): an iron wheel stood on edge in a doorway, its teeth and hub bright. */
function gearDoor(): SpriteDef {
  const im = new Img(16, 18);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 7.5 : 6.5;
    im.set(Math.round(8 + Math.cos(a) * r), Math.round(9 + Math.sin(a) * r), METAL[0]);
  }
  shadedEllipse(im, 8, 9, 6, 6, [METAL[0], METAL[1], METAL[2], METAL[3]]);
  for (const [dx, dy] of [
    [0, -4],
    [0, 4],
    [-4, 0],
    [4, 0],
  ] as const)
    im.set(8 + dx, 9 + dy, METAL[0]);
  shadedEllipse(im, 8, 9, 2, 2, [OCHRE[0], OCHRE[1], OCHRE[2], OCHRE[3]]);
  return toSprite('prop.gear_door', GROUP, [8, 17], { base: outlined(im) });
}

/** A quench tub: a squat iron-bound tub of dark water by the casting pit, steam over its rim. */
function quenchTub(): SpriteDef {
  const im = new Img(16, 14);
  im.rect(1, 3, 14, 13, WOOD[1]);
  im.rect(1, 3, 2, 13, WOOD[2]);
  for (const y of [5, 10]) im.rect(1, y, 14, y, METAL[1]);
  im.rect(2, 2, 13, 4, WATER[1]);
  im.rect(3, 2, 12, 2, WATER[2]);
  for (const [x, y] of [
    [5, 0],
    [9, 1],
    [11, 0],
  ] as const)
    im.set(x, y, PALE);
  return toSprite('prop.quench_tub', GROUP, [8, 13], { base: outlined(im) });
}

/** A canary in its cage, hung on a hook by the last door of Number Nine's flooded level. */
function canaryCage(): SpriteDef {
  const im = new Img(12, 18);
  im.rect(5, 0, 6, 2, METAL[1]);
  for (const x of [2, 4, 7, 9]) im.rect(x, 4, x, 14, METAL[2]);
  im.rect(1, 3, 10, 4, METAL[3]);
  im.rect(1, 14, 10, 15, METAL[1]);
  shadedEllipse(im, 5.5, 10, 2, 2, [OCHRE[1], OCHRE[2], OCHRE[3], PALE]);
  im.set(7, 9, DARK);
  return toSprite('prop.canary_cage', GROUP, [6, 16], { base: outlined(im) });
}

/** The lamp that started the fire in Number Nine: on its side, the glass smashed out round it. */
function brokenLamp(): SpriteDef {
  const im = new Img(14, 10);
  im.rect(2, 4, 9, 7, METAL[1]);
  im.rect(2, 4, 9, 4, METAL[2]);
  im.rect(9, 3, 11, 8, METAL[0]);
  im.rect(4, 5, 7, 6, SOOT);
  for (const [x, y] of [
    [0, 8],
    [12, 2],
    [11, 9],
    [1, 2],
    [13, 6],
  ] as const)
    im.set(x, y, PALE);
  return toSprite('prop.broken_lamp', GROUP, [7, 9], { base: outlined(im) });
}

/**
 * Dawnmeadow is built with these too, so they are in an atlas a first visit has, not in Ironvale's own
 * (POW-M12-11, `tests/unit/artGroups.test.ts`).
 */
const ALSO_AT_HOME: ReadonlySet<string> = new Set([
  'tile.rail_h',
  'tile.rail_v',
  'tile.steam_vent',
  'tile.gate_pier',
  'tile.wall_dressed',
  'tile.wall_dressed_rampart',
  'tile.wall_dressed_window',
  'tile.wall_dressed_door',
]);

export function ironvaleSprites(): SpriteDef[] {
  return [
    firedamp(),
    molten(),
    steamValve(),
    quenchTub(),
    gearDoor(),
    brokenLamp(),
    canaryCage(),
    scree(0),
    scree(1),
    slate(0),
    slate(1),
    autotileSprite({
      id: 'auto.spring',
      source: springSource(),
      frames: ['flow_0', 'flow_1'],
      rim: METAL[2],
      group: GROUP,
    }),
    rubble(0),
    rubble(1),
    sulfur(),
    snowPatch(0),
    snowPatch(1),
    tussock(),
    steamVent(),
    quarryFace(0),
    quarryFace(1),
    quarryBlock(),
    spoilHeap(),
    headframe(false),
    headframe(true),
    crane(),
    rail('h'),
    rail('v'),
    dressedWall('plain'),
    dressedWall('window'),
    dressedWall('door'),
    dressedWall('rampart'),
    gatePier(),
    brickWall('plain'),
    brickWall('mouth'),
    brickWall('door'),
    brickChimney(),
    shiftBell(),
    oathBanner(),
    cairn(),
    ironDoor('l'),
    ironDoor('r'),
    iceWall(),
    bathRack(),
    farPeaks(),
    farMonastery(),
    blizzardBeast(),
    shopWall('counter'),
    shopWall('shut'),
    forgeChimney('l', false),
    forgeChimney('r', false),
    forgeChimney('l', true),
    forgeChimney('r', true),
    forgeSmoke(),
    millWheel(),
    towerGlass(),
    towerGallery(),
    shedDoor(),
    mineCart('empty'),
    mineCart('ore'),
    signalPost(),
    bufferStop(),
    ironLamp(),
    stoneBench(),
    coalHeap(),
    minePuddle(),
    mark('tile.mine_wall', mineFace(1500)),
    mineTimber(),
    mineSeam('iron', [WOOD[1], WOOD[2], OCHRE[1]], 1502),
    mineSeam('cobalt', [WATER[0], WATER[1], WATER[3]], 1503),
    mineSeam('deepiron', [DARK, METAL[0], METAL[3]], 1504),
    mineSeam('ember', [FLAME[0], FLAME[1], FLAME[3]], 1505),
    rockFall(),
    pitProp(),
    ladderDown(),
    ladderUp(),
    mineLift(),
    mineLever(),
    railBend('ne'),
    railBend('se'),
    railBend('sw'),
    railBend('nw'),
    railFrog('n'),
    railFrog('e'),
    railFrog('s'),
    railFrog('w'),
    railIncline('s'),
    railIncline('e'),
    cartArch(),
    railCart(),
    railLever(),
    railBoard(),
  ].map((s) => (ALSO_AT_HOME.has(s.id) ? { ...s, group: 'dungeon' } : s));
}
