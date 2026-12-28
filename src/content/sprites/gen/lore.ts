import type { SpriteDef } from '../types';
import { Img, outlined, type Tones4, toSprite } from './img';

/*
 * What old writing is found on (POW-M10-02). Small and plain, so that each reads as part of the place it
 * is in and is noticed by whoever looks. In the `core` atlas, since every land has some.
 */

const DARK = 0;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const WATER: Tones4 = [12, 13, 14, 15];
const CREAM: Tones4 = [37, 2, 19, PALE];
const GOLD: Tones4 = [44, 45, 46, 47];
const ROSE: Tones4 = [40, 41, 42, 43];

const draw = (id: string, paint: (im: Img) => void): SpriteDef => {
  const im = new Img(16, 16);
  paint(im);
  return toSprite(id, 'core', [8, 14], { base: outlined(im) });
};

/** A low stone, sunk at one corner, with two lines of marks. */
const stone = (): SpriteDef =>
  draw('prop.lore_stone', (im) => {
    im.rect(3, 6, 12, 13, STONE[2]);
    im.rect(4, 5, 10, 5, STONE[3]);
    im.rect(3, 6, 3, 12, STONE[3]);
    im.rect(11, 7, 12, 13, STONE[1]);
    for (const [x, y] of [
      [5, 8],
      [6, 8],
      [8, 8],
      [10, 8],
      [5, 9],
      [8, 9],
      [9, 9],
      [5, 11],
      [7, 11],
      [8, 11],
      [10, 11],
      [7, 12],
      [10, 12],
    ] as const)
      im.set(x, y, STONE[0]);
    im.rect(2, 13, 5, 13, 9);
  });

/** A pane of dark glass in a metal frame, with one lit line. */
const machine = (): SpriteDef =>
  draw('prop.lore_machine', (im) => {
    im.rect(3, 3, 12, 11, STONE[1]);
    im.rect(3, 3, 12, 3, STONE[2]);
    im.rect(4, 4, 11, 10, DARK);
    im.rect(5, 6, 9, 6, WATER[3]);
    im.rect(5, 8, 7, 8, WATER[2]);
    im.set(9, 8, WATER[3]);
    im.rect(7, 12, 8, 12, STONE[1]);
    im.rect(5, 13, 10, 13, STONE[0]);
  });

/** A folded paper with a stone on its corner. */
const note = (): SpriteDef =>
  draw('prop.lore_note', (im) => {
    im.rect(4, 7, 11, 13, CREAM[2]);
    im.rect(4, 7, 11, 7, CREAM[3]);
    im.rect(4, 7, 4, 13, CREAM[3]);
    im.rect(6, 9, 10, 9, WOOD[1]);
    im.rect(6, 11, 9, 11, WOOD[1]);
    im.rect(9, 12, 12, 13, STONE[2]);
    im.rect(9, 12, 10, 12, STONE[3]);
  });

/** A leaning slab with scratches in it. */
const wall = (): SpriteDef =>
  draw('prop.lore_wall', (im) => {
    im.rect(2, 4, 13, 13, STONE[1]);
    im.rect(2, 4, 13, 4, STONE[2]);
    im.rect(2, 8, 13, 8, STONE[0]);
    im.rect(7, 5, 7, 7, STONE[0]);
    im.rect(4, 9, 4, 13, STONE[0]);
    im.rect(10, 9, 10, 13, STONE[0]);
    for (const [x, y] of [
      [3, 6],
      [4, 7],
      [5, 6],
      [9, 6],
      [10, 7],
      [11, 6],
      [6, 10],
      [6, 11],
      [7, 11],
      [8, 10],
      [8, 12],
    ] as const)
      im.set(x, y, PALE);
  });

/** A big curled shell, mouth up. */
const shell = (): SpriteDef =>
  draw('prop.lore_shell', (im) => {
    im.rect(5, 7, 11, 13, ROSE[2]);
    im.rect(4, 9, 12, 12, ROSE[2]);
    im.rect(5, 7, 8, 8, ROSE[3]);
    im.rect(4, 9, 5, 10, ROSE[3]);
    im.rect(7, 9, 11, 12, ROSE[1]);
    im.rect(8, 10, 10, 11, DARK);
    im.rect(6, 5, 8, 6, CREAM[3]);
  });

/** A small box, left open. */
const thing = (): SpriteDef =>
  draw('prop.lore_thing', (im) => {
    im.rect(3, 9, 12, 13, WOOD[2]);
    im.rect(3, 9, 12, 9, WOOD[3]);
    im.rect(4, 10, 11, 10, WOOD[0]);
    im.rect(3, 5, 12, 7, WOOD[1]);
    im.rect(3, 5, 12, 5, WOOD[2]);
    im.rect(7, 11, 8, 12, GOLD[2]);
    im.rect(6, 8, 9, 9, GOLD[3]);
  });

export const loreSprites = (): SpriteDef[] => [
  stone(),
  machine(),
  note(),
  wall(),
  shell(),
  thing(),
];
