import type { SpriteDef } from '../types';
import {
  COPPER,
  CREAM,
  FIRE,
  LEAF,
  STONE,
  METAL,
  ROSE,
  VIOLET,
  WATER,
  WOOD,
  disc,
  icon,
  line,
  type Ramp,
} from './iconKit';

/**
 * Icons of the seven accessory kinds and the poisons for a weapon (POW-M12-20). A tier line shares its
 * kind's silhouette and changes metal and trim, as every gear line does (`itemGroups.ts`). The metals
 * are the colors the off-hand pieces have them in.
 */
const COBALT: Ramp = [12, 13, 14, 15];
const DEEP: Ramp = [24, 28, 25, 26];
const BOG: Ramp = [4, 32, 33, 21];
const FROST: Ramp = [16, 18, 19, 3];
const STAR: Ramp = [16, 40, 41, 42];
const SKYSTEEL: Ramp = [13, 14, 39, 3];

/** Metal and trim of each tier, from copper to skysteel. */
const LINE: readonly (readonly [name: string, metal: Ramp, trim: Ramp])[] = [
  ['copper', COPPER, WOOD],
  ['iron', METAL, ROSE],
  ['cobalt', COBALT, CREAM],
  ['deepiron', DEEP, FIRE],
  ['bog_iron', BOG, STONE],
  ['froststeel', FROST, WATER],
  ['star_iron', STAR, VIOLET],
  ['skysteel', SKYSTEEL, LEAF],
];

/** A round strap buckle with its pin across, on a strap that runs from corner to corner. */
const clasp = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`clasp_${name}`, (im) => {
    line(im, 1, 9, 10, 4, t[1]);
    line(im, 1, 8, 10, 3, t[2]);
    line(im, 1, 7, 10, 2, t[2]);
    im.rect(0, 7, 2, 9, t[2]);
    im.rect(9, 2, 11, 4, t[2]);
    disc(im, 6, 5, 4, m);
    im.rect(5, 4, 7, 6, t[1]);
    line(im, 3, 8, 9, 2, m[3]);
    im.set(3, 3, m[3]);
  });

/** A long feather on a slant, with a metal quill. */
const feather = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`feather_${name}`, (im) => {
    for (let i = 0; i < 7; i++) {
      const w = i < 1 ? 1 : i < 5 ? 2 : 1;
      im.rect(9 - i - w + 1, 1 + i, 9 - i + w, 1 + i, t[2]);
      im.set(9 - i - w + 1, 1 + i, t[3]);
      im.set(9 - i + w, 1 + i, t[1]);
    }
    line(im, 9, 1, 2, 9, m[3]);
    im.rect(1, 9, 2, 10, m[2]);
    im.set(1, 11, m[1]);
  });

/** Three hooked points on a short stem, with a bead where they meet. */
const thorn = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`thorn_${name}`, (im) => {
    line(im, 5, 11, 5, 1, m[2]);
    line(im, 6, 11, 6, 3, m[1]);
    line(im, 5, 8, 1, 4, m[2]);
    im.set(1, 3, m[3]);
    line(im, 6, 7, 10, 3, m[2]);
    im.set(10, 2, m[3]);
    im.set(5, 0, m[3]);
    im.rect(4, 7, 7, 9, t[2]);
    im.set(4, 7, t[3]);
    im.set(7, 9, t[1]);
  });

/** A small bell with a wide lip, hung on a cord. */
const bell = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`bell_${name}`, (im) => {
    im.rect(5, 0, 6, 1, t[2]);
    im.rect(4, 2, 7, 3, m[2]);
    im.rect(3, 4, 8, 7, m[2]);
    im.rect(2, 8, 9, 8, m[3]);
    im.rect(3, 4, 3, 7, m[3]);
    im.rect(8, 3, 8, 7, m[1]);
    im.rect(3, 6, 8, 6, t[1]);
    im.rect(5, 9, 6, 10, t[3]);
  });

/** A stubby pipe with a round chamber, a slot and a ring to hang it by. */
const whistle = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`whistle_${name}`, (im) => {
    im.rect(5, 3, 11, 5, m[2]);
    im.rect(5, 3, 11, 3, m[3]);
    disc(im, 4, 6, 3, m);
    im.rect(6, 4, 7, 5, t[0]);
    disc(im, 4, 6, 1, t);
    im.rect(1, 1, 3, 1, t[2]);
    im.rect(1, 2, 1, 3, t[2]);
    im.rect(3, 2, 3, 3, t[1]);
    im.rect(10, 6, 11, 6, m[1]);
  });

/** A long pin through a fall of thin cloth. */
const veil = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`veil_${name}`, (im) => {
    for (let y = 3; y < 11; y++) {
      const a = 3 - (y > 6 ? 1 : 0);
      const b = 8 + (y > 8 ? 1 : 0);
      for (let x = a; x <= b; x++) im.set(x, y, t[(x + (y >> 1)) % 3 === 0 ? 1 : 2]);
    }
    im.set(4, 11, t[1]);
    im.set(8, 11, t[1]);
    line(im, 0, 4, 11, 2, m[2]);
    im.rect(0, 3, 1, 5, m[3]);
    im.set(11, 2, m[1]);
  });

/** A lens in a ring of metal with a folding handle. */
const loupe = (name: string, m: Ramp, t: Ramp): SpriteDef =>
  icon(`loupe_${name}`, (im) => {
    disc(im, 4, 4, 4, m);
    im.rect(3, 2, 5, 6, 15);
    im.rect(2, 3, 6, 5, 15);
    im.rect(3, 2, 4, 3, 3);
    im.set(6, 5, 14);
    line(im, 7, 7, 10, 10, t[2]);
    line(im, 8, 7, 11, 10, t[1]);
    im.set(7, 7, m[3]);
  });

const KINDS = { clasp, feather, thorn, bell, whistle, veil, loupe } as const;

/** A squat bottle with a dark drop on its side. */
const oil = (name: string, glass: Ramp, drop: Ramp): SpriteDef =>
  icon(`venom_${name}`, (im) => {
    im.rect(5, 0, 6, 1, WOOD[2]);
    im.rect(4, 2, 7, 2, glass[3]);
    im.rect(2, 4, 9, 10, glass[2]);
    im.rect(3, 3, 8, 3, glass[2]);
    im.rect(2, 4, 2, 9, glass[3]);
    im.rect(9, 5, 9, 10, glass[1]);
    im.rect(5, 5, 6, 8, drop[2]);
    im.rect(4, 7, 7, 8, drop[2]);
    im.set(5, 6, drop[3]);
    im.set(7, 8, drop[1]);
  });

export const ACCESSORY_ICONS: readonly SpriteDef[] = [
  ...Object.entries(KINDS).flatMap(([kind, draw]) =>
    // Tier 8's feather is the Feather Boots.
    LINE.filter(([name]) => !(kind === 'feather' && name === 'skysteel')).map(([name, m, t]) =>
      draw(name, m, t),
    ),
  ),
  oil('nightshade', VIOLET, LEAF),
  oil('hexcap', LEAF, ROSE),
  oil('night_bloom', COBALT, VIOLET),
];

/** The tier lines, for `ICON_VARIANT_GROUPS`. */
export const ACCESSORY_ICON_GROUPS: readonly (readonly string[])[] = [
  ...Object.keys(KINDS),
  'venom',
].map((k) => ACCESSORY_ICONS.map((i) => i.id).filter((id) => id.startsWith(`icon.${k}_`)));
