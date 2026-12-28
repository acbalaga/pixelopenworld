import type { SpriteDef } from '../types';
import { Img, outlined, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * What stands in the rooms behind the eight shut doors (POW-M10-07 and 08). In the `region-9` atlas with the
 * rest of the Undercroft's art. The things of the fourth room are drawn like nothing else in the game.
 */

const GROUP = 'region-9' as const;
const DARK = 0;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const GOLD: Tones4 = [44, 45, 46, 47];
const CREAM: Tones4 = [37, 2, 19, PALE];

const draw = (id: string, w: number, h: number, paint: (im: Img) => void): SpriteDef => {
  const im = new Img(w, h);
  paint(im);
  return toSprite(id, GROUP, [w >> 1, h - 2], { base: outlined(im) });
};

/** A sheet on a stand, with rows of marks and a smaller mark beside each. */
const chart = (): SpriteDef =>
  draw('prop.sr_chart', 16, 26, (im) => {
    im.rect(3, 20, 4, 24, WOOD[1]);
    im.rect(11, 20, 12, 24, WOOD[1]);
    im.rect(1, 2, 14, 20, WOOD[2]);
    im.rect(2, 3, 13, 19, CREAM[2]);
    im.rect(2, 3, 13, 3, PALE);
    for (let y = 5; y < 19; y += 3)
      for (let x = 3; x < 13; x += 4) {
        im.rect(x, y, x, y + 1, WATER[1]);
        im.set(x + 1, y, WATER[1]);
        im.set(x + 2, y + 1, WOOD[0]);
      }
  });

/** A box of nothing in particular, gray, crossed on its face. */
const cube = (far: boolean): SpriteDef =>
  draw(far ? 'tile.sr_cube_far' : 'tile.sr_cube', 16, 22, (im) => {
    const t: Tones4 = far ? [METAL[0], METAL[0], METAL[1], METAL[2]] : METAL;
    im.rect(1, 1, 14, 6, t[3]);
    im.rect(1, 7, 14, 20, t[2]);
    im.rect(13, 7, 14, 20, t[1]);
    for (let k = 0; k < 12; k++) {
      im.set(2 + k, 8 + k, t[1]);
      im.set(13 - k, 8 + k, t[1]);
    }
  });

/** A tree cut out of a flat sheet, and a stick to hold it up. */
const flatTree = (): SpriteDef =>
  draw('tile.sr_flat_tree', 16, 28, (im) => {
    im.rect(7, 18, 8, 26, METAL[1]);
    for (let y = 2; y < 19; y++) {
      const w = Math.round((y - 1) * 0.42);
      im.rect(8 - w, y, 7 + w, y, METAL[3]);
    }
    im.rect(4, 25, 11, 26, METAL[2]);
  });

/** Marks on the floor, a hand apart. */
const ruler = (): SpriteDef => {
  const im = new Img(16, 16);
  im.rect(0, 8, 15, 8, GOLD[2]);
  im.rect(0, 5, 0, 11, GOLD[2]);
  im.rect(8, 6, 8, 10, GOLD[1]);
  return toSprite('tile.sr_ruler', GROUP, [8, 14], { base: im });
};

/** A figure with no face, arms out. */
const dummy = (): SpriteDef =>
  draw('prop.sr_dummy', 16, 26, (im) => {
    im.rect(6, 1, 9, 6, METAL[3]);
    im.rect(5, 8, 10, 16, METAL[2]);
    im.rect(0, 8, 15, 9, METAL[2]);
    im.rect(5, 17, 6, 24, METAL[1]);
    im.rect(9, 17, 10, 24, METAL[1]);
  });

/** A long slab with a great many names cut in it. */
const names = (): SpriteDef =>
  draw('prop.sr_names', 46, 30, (im) => {
    im.rect(1, 1, 44, 28, STONE[1]);
    im.rect(1, 1, 44, 2, STONE[2]);
    im.rect(1, 1, 2, 28, STONE[2]);
    for (let y = 5; y < 26; y += 3)
      for (let x = 5; x < 42; x += 13) {
        const w = 5 + ((x * 7 + y * 5) % 6);
        im.rect(x, y, x + w, y, STONE[3]);
      }
  });

/** A desk with a dark screen on it, keys, and a mug. `lit`: the one that was left on. */
const desk = (lit: boolean): SpriteDef =>
  draw(lit ? 'prop.sr_screen' : 'tile.sr_desk', 16, 26, (im) => {
    im.rect(0, 14, 15, 17, CREAM[1]);
    im.rect(0, 14, 15, 14, PALE);
    im.rect(1, 18, 2, 24, METAL[1]);
    im.rect(13, 18, 14, 24, METAL[1]);
    im.rect(3, 2, 12, 10, DARK);
    im.rect(4, 3, 11, 9, lit ? WATER[3] : METAL[0]);
    if (lit) {
      im.rect(5, 5, 9, 5, PALE);
      im.rect(5, 7, 7, 7, PALE);
    }
    im.rect(7, 11, 8, 13, DARK);
    im.rect(3, 15, 10, 16, METAL[2]);
    im.rect(12, 12, 13, 14, lit ? ROSE[2] : FLAME[2]);
  });

/** A chair on five feet. */
const chair = (): SpriteDef =>
  draw('tile.sr_chair', 16, 20, (im) => {
    im.rect(4, 1, 11, 8, WATER[1]);
    im.rect(4, 1, 11, 1, WATER[2]);
    im.rect(3, 10, 12, 12, WATER[1]);
    im.rect(3, 10, 12, 10, WATER[2]);
    im.rect(7, 13, 8, 16, METAL[1]);
    im.rect(3, 17, 12, 17, METAL[1]);
    im.set(3, 18, DARK);
    im.set(12, 18, DARK);
  });

/** A plant that somebody promised to water. */
const plant = (): SpriteDef =>
  draw('tile.sr_plant', 16, 26, (im) => {
    im.rect(4, 17, 11, 24, CREAM[2]);
    im.rect(4, 17, 11, 17, PALE);
    im.rect(7, 8, 8, 17, WOOD[1]);
    for (const [x, y] of [
      [3, 6],
      [10, 4],
      [5, 3],
      [11, 9],
      [2, 10],
    ] as const) {
      im.rect(x, y, x + 2, y + 3, WOOD[2]);
      im.set(x, y, LEAF[1]);
    }
  });

/** A white board with a short list on it. */
const whiteboard = (): SpriteDef =>
  draw('prop.sr_whiteboard', 40, 26, (im) => {
    im.rect(1, 1, 38, 22, METAL[2]);
    im.rect(2, 2, 37, 20, PALE);
    im.rect(4, 4, 16, 5, WATER[1]);
    for (let y = 8; y < 19; y += 3) {
      im.rect(4, y, 5, y + 1, y < 16 ? LEAF[1] : ROSE[1]);
      im.rect(8, y, 20 + ((y * 5) % 11), y, WATER[1]);
    }
    im.rect(24, 22, 32, 23, FLAME[2]);
  });

/** A window on a street at night, through blinds. */
const nightWindow = (): SpriteDef =>
  draw('prop.sr_window', 40, 28, (im) => {
    im.rect(1, 1, 38, 25, CREAM[1]);
    im.rect(3, 3, 36, 23, DARK);
    for (const [x, y, h] of [
      [4, 12, 11],
      [11, 8, 15],
      [18, 14, 9],
      [25, 6, 17],
      [32, 11, 12],
    ] as const) {
      im.rect(x, y, x + 5, y + h, 12);
      for (let k = y + 2; k < 22; k += 4) {
        if ((x + k) % 3 !== 1) im.set(x + 1, k, GOLD[2]);
        if ((x * k) % 5 === 1) im.set(x + 4, k, GOLD[1]);
      }
    }
    for (let y = 4; y < 23; y += 4) im.rect(3, y, 36, y, METAL[0]);
    im.rect(1, 25, 38, 26, PALE);
  });

/** A cardboard box with the flaps up. */
const box = (): SpriteDef =>
  draw('prop.sr_box', 16, 18, (im) => {
    im.rect(2, 7, 13, 16, GOLD[1]);
    im.rect(2, 7, 13, 7, GOLD[2]);
    im.rect(0, 4, 4, 6, GOLD[2]);
    im.rect(11, 4, 15, 6, GOLD[2]);
    im.rect(4, 5, 11, 6, DARK);
    im.rect(5, 1, 7, 5, LEAF[2]);
    im.rect(9, 3, 11, 5, FLAME[2]);
    im.rect(7, 8, 8, 16, CREAM[2]);
  });

/** Four goes at a tree. `v` 0 is the first. */
const tryTree = (v: number): SpriteDef =>
  draw(`tile.sr_try_${v}`, 16, 28, (im) => {
    im.rect(7, 17, 8, 26, WOOD[1]);
    if (v === 0) {
      im.rect(3, 6, 12, 17, LEAF[1]);
      return;
    }
    if (v === 1) {
      im.rect(3, 6, 12, 16, LEAF[1]);
      im.rect(5, 3, 10, 6, LEAF[1]);
      im.rect(3, 6, 6, 9, LEAF[2]);
      return;
    }
    im.rect(6, 17, 6, 26, WOOD[2]);
    im.rect(9, 20, 11, 20, WOOD[1]);
    shadedEllipse(im, 8, 10, 7, 7.5, LEAF);
    if (v === 2) return;
    shadedEllipse(im, 5, 13, 4, 4, LEAF);
    shadedEllipse(im, 11, 7, 4, 4, LEAF);
    im.rect(5, 26, 10, 26, WOOD[0]);
    for (const [x, y] of [
      [4, 7],
      [9, 4],
      [12, 9],
      [7, 13],
      [4, 14],
    ] as const) {
      im.set(x, y, ROSE[3]);
      im.set(x + 1, y, ROSE[2]);
    }
  });

/** One square of flowers, each the same. */
const flowers = (): SpriteDef => {
  const im = new Img(16, 16);
  for (const y of [4, 11])
    for (const x of [2, 7, 12]) {
      im.rect(x, y, x, y + 2, LEAF[1]);
      im.set(x, y - 1, GOLD[3]);
      im.set(x - 1, y, ROSE[2]);
      im.set(x + 1, y, ROSE[2]);
      im.set(x, y, GOLD[2]);
    }
  return toSprite('tile.sr_flowers', GROUP, [8, 14], { base: im });
};

/** A tall pane of light on a foot. One frame for each step of how well its owner is known. */
const pillar = (): SpriteDef => {
  const frames: Record<string, Img> = {};
  const glow: readonly Tones4[] = [
    [16, 16, 17, 17],
    [16, 17, 18, 18],
    WATER,
    [WATER[2], WATER[3], PALE, PALE],
  ];
  glow.forEach((t, i) => {
    const im = new Img(16, 32);
    im.rect(3, 26, 12, 29, STONE[1]);
    im.rect(3, 26, 12, 26, STONE[2]);
    im.rect(5, 2, 10, 25, t[1]);
    im.rect(5, 2, 6, 25, t[2]);
    im.rect(10, 3, 10, 25, t[0]);
    for (let y = 4; y < 24; y += 3) im.rect(7, y, 8 + (y % 2), y, t[3]);
    frames[i === 0 ? 'base' : `lit_${i}`] = outlined(im);
  });
  return toSprite('prop.sr_pillar', GROUP, [8, 29], frames);
};

/** A rod propped on a forked stick, its line in the water. */
const rod = (): SpriteDef =>
  draw('prop.sr_rod', 16, 28, (im) => {
    for (let k = 0; k < 20; k++) im.set(3 + Math.round(k * 0.55), 24 - k, WOOD[2]);
    im.rect(2, 22, 4, 25, WOOD[1]);
    im.rect(6, 19, 7, 26, WOOD[1]);
    im.rect(14, 4, 14, 14, METAL[3]);
    im.set(14, 15, FLAME[2]);
  });

const stool = (): SpriteDef =>
  draw('tile.sr_stool', 16, 16, (im) => {
    im.rect(3, 6, 12, 8, WOOD[2]);
    im.rect(3, 6, 12, 6, WOOD[3]);
    im.rect(4, 9, 5, 14, WOOD[1]);
    im.rect(10, 9, 11, 14, WOOD[1]);
  });

/** A dark glass as tall as a person, in a plain frame, with one small light at the foot of it. */
const glass = (): SpriteDef =>
  draw('prop.sr_glass', 24, 36, (im) => {
    im.rect(2, 1, 21, 33, STONE[1]);
    im.rect(2, 1, 21, 2, STONE[2]);
    im.rect(2, 1, 3, 33, STONE[2]);
    im.rect(4, 4, 19, 28, DARK);
    im.rect(5, 5, 7, 14, 12);
    im.rect(5, 8, 9, 8, WATER[2]);
    im.rect(11, 30, 12, 31, GOLD[3]);
  });

/** The shut door, with the dark behind it, standing open. */
const openDoor = (): SpriteDef =>
  draw('prop.uc_open_door', 18, 28, (im) => {
    im.rect(1, 1, 16, 26, STONE[1]);
    im.rect(1, 1, 16, 2, STONE[2]);
    im.rect(4, 4, 13, 26, DARK);
    im.rect(1, 4, 3, 26, STONE[2]);
    im.rect(12, 5, 13, 26, WOOD[1]);
    im.rect(6, 22, 11, 26, 12);
  });

export const shutRoomSprites = (): SpriteDef[] => [
  chart(),
  cube(false),
  cube(true),
  flatTree(),
  ruler(),
  dummy(),
  names(),
  desk(false),
  desk(true),
  chair(),
  plant(),
  whiteboard(),
  nightWindow(),
  box(),
  ...[0, 1, 2, 3].map(tryTree),
  flowers(),
  pillar(),
  rod(),
  stool(),
  glass(),
  openDoor(),
];
