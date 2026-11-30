import type { SpriteDef } from '../types';
import {
  CREAM,
  GOLD,
  LEAF,
  METAL,
  ROSE,
  STONE,
  VIOLET,
  WOOD,
  disc,
  icon,
  line,
  type Ramp,
} from './iconKit';

/**
 * Husbandry icons (POW-M6-03): the new goods, the feed and manure. 12 x 12, light from the top
 * left, outlined after. Each is a shape of its own: a large egg in a nest, a feather, a puff of
 * wool, two pails, a skein, a bale, a lobed leaf and a heap.
 */

const PALE: Ramp = [16, 2, 3, 3];
const DEEP: Ramp = [32, 33, 34, 35];

/** A large egg sitting in a little straw nest. */
function eggLarge(): SpriteDef {
  return icon('egg_large', (im) => {
    for (let y = 1; y <= 9; y++)
      for (let x = 2; x <= 9; x++) {
        const dx = (x - 5.5) / 3.6;
        const dy = (y - 5.5) / (y < 5.5 ? 4.6 : 3.8);
        if (dx * dx + dy * dy > 1) continue;
        im.set(x, y, dx + dy < -0.5 ? CREAM[3] : dx + dy > 0.6 ? CREAM[1] : CREAM[2]);
      }
    line(im, 1, 10, 10, 10, GOLD[1]);
    line(im, 2, 11, 9, 11, GOLD[2]);
    im.set(0, 9, GOLD[2]);
    im.set(11, 9, GOLD[2]);
  });
}

/** A grey feather on a slant, with its quill. */
function duckFeather(): SpriteDef {
  return icon('duck_feather', (im) => {
    line(im, 2, 11, 9, 1, STONE[1]);
    for (let k = 0; k < 7; k++) {
      const x = 3 + k;
      const y = 9 - Math.round(k * 1.4);
      im.set(x - 1, y, STONE[3]);
      im.set(x + 1, y + 1, STONE[2]);
      if (k > 1 && k < 6) im.set(x - 2, y - 1, STONE[2]);
    }
  });
}

/** A soft puff of rabbit wool, pink in the shadow. */
function rabbitWool(): SpriteDef {
  return icon('rabbit_wool', (im) => {
    disc(im, 4, 7, 3, [ROSE[0], ROSE[1], PALE[2], PALE[3]]);
    disc(im, 7, 5, 3, [ROSE[0], ROSE[1], PALE[2], PALE[3]]);
    disc(im, 8, 8, 2, [ROSE[0], ROSE[1], PALE[2], PALE[3]]);
  });
}

/** A wooden pail of milk, with a handle. */
function pail(name: string, milk: Ramp, band: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 4, 9, 10, WOOD[2]);
    im.rect(2, 4, 2, 10, WOOD[3]);
    im.rect(9, 4, 9, 10, WOOD[1]);
    im.rect(3, 11, 8, 11, WOOD[1]);
    line(im, 2, 7, 9, 7, band[2]);
    im.rect(3, 3, 8, 4, milk[3]);
    im.rect(4, 4, 7, 4, milk[2]);
    line(im, 1, 3, 5, 0, METAL[2]);
    line(im, 6, 0, 10, 3, METAL[1]);
  });
}

/** A round clay jug of goat milk with a narrow neck and a side handle. */
function jug(): SpriteDef {
  return icon('goat_milk_large', (im) => {
    disc(im, 5, 7, 4, STONE);
    im.rect(4, 1, 6, 3, STONE[2]);
    im.rect(4, 1, 6, 1, PALE[3]);
    line(im, 9, 4, 11, 6, STONE[1]);
    line(im, 11, 6, 9, 9, STONE[1]);
    line(im, 2, 7, 8, 7, PALE[3]);
  });
}

/** A skein of silk floss, wound in loops. */
function silkFloss(): SpriteDef {
  return icon('silk_floss', (im) => {
    for (let y = 2; y <= 9; y++)
      for (let x = 2; x <= 9; x++) {
        const dx = (x - 5.5) / 4;
        const dy = (y - 5.5) / 3.6;
        if (dx * dx + dy * dy > 1) continue;
        im.set(x, y, (x + y) % 3 === 0 ? CREAM[3] : (x - y) % 3 === 0 ? CREAM[1] : PALE[3]);
      }
    line(im, 5, 9, 4, 11, CREAM[2]);
    line(im, 6, 9, 8, 11, CREAM[1]);
  });
}

/** A square bale of hay, bound with two cords. */
function hay(): SpriteDef {
  return icon('hay', (im) => {
    im.rect(1, 3, 10, 10, GOLD[2]);
    im.rect(1, 3, 10, 4, GOLD[3]);
    im.rect(1, 9, 10, 10, GOLD[1]);
    for (let x = 2; x <= 9; x += 2) im.set(x, 6, GOLD[1]);
    line(im, 4, 3, 4, 10, WOOD[1]);
    line(im, 7, 3, 7, 10, WOOD[1]);
  });
}

/** A lobed mulberry leaf with a dark berry on its stem. */
function mulberryLeaf(): SpriteDef {
  return icon('mulberry_leaf', (im) => {
    disc(im, 5, 5, 3, LEAF);
    disc(im, 8, 4, 2, LEAF);
    disc(im, 4, 8, 2, LEAF);
    line(im, 3, 9, 8, 3, LEAF[1]);
    line(im, 2, 10, 1, 11, WOOD[2]);
    disc(im, 9, 9, 1, VIOLET);
  });
}

/** A brown heap with a straw in it. */
function manure(): SpriteDef {
  return icon('manure', (im) => {
    for (let y = 4; y <= 10; y++)
      for (let x = 1; x <= 10; x++) {
        const dx = (x - 5.5) / 5;
        const dy = (y - 10) / 6;
        if (dx * dx + dy * dy > 1) continue;
        im.set(x, y, dx + dy < -0.7 ? DEEP[3] : dx + dy > -0.1 ? DEEP[1] : DEEP[2]);
      }
    line(im, 7, 2, 9, 6, GOLD[3]);
  });
}

export function animalIcons(): SpriteDef[] {
  return [
    eggLarge(),
    duckFeather(),
    rabbitWool(),
    jug(),
    pail('milk_large', CREAM, METAL),
    silkFloss(),
    hay(),
    mulberryLeaf(),
    manure(),
  ];
}
