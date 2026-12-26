import type { SpriteDef } from '../types';
import {
  COPPER,
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  LEATHER,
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
 * Icons of the off-hand support pieces (POW-M9-23). A tier line shares its kind's silhouette and
 * changes stone, cloth, hide or metal, as every gear line does (`itemGroups.ts`). The colors are the
 * tier's own, near `itemsMagic.ts`.
 */
const COBALT: Ramp = [12, 13, 14, 15];
const DEEP: Ramp = [24, 28, 25, 26];
const BOG: Ramp = [4, 32, 33, 21];
const FROST: Ramp = [16, 18, 19, 3];
const PEARL: Ramp = [17, 19, 3, 3];
const STAR: Ramp = [16, 40, 41, 42];
const SKYSTEEL: Ramp = [13, 14, 39, 3];
const SLATE: Ramp = [16, 17, 18, 19];
const EEL: Ramp = [0, 8, 9, 10];
const RIME: Ramp = [16, 14, 15, 3];
const MOON: Ramp = [28, 30, 31, 3];
const HEAVY: Ramp = [32, 33, 34, 35];
const SLIPPERY: Ramp = [24, 28, 29, 30];

/** A ball of the stone in a claw of three prongs, on a short foot. */
const orb = (name: string, gem: Ramp, claw: Ramp): SpriteDef =>
  icon(`orb_${name}`, (im) => {
    disc(im, 5, 5, 3, gem);
    im.set(4, 3, 3);
    line(im, 1, 5, 3, 9, claw[2]);
    line(im, 9, 5, 7, 9, claw[1]);
    im.rect(3, 9, 7, 9, claw[2]);
    im.rect(4, 10, 6, 10, claw[1]);
    im.set(3, 9, claw[3]);
  });

/** A thick closed book on its side of cloth, with a strap, a clasp and the page edges showing. */
const tome = (name: string, cloth: Ramp, clasp: Ramp): SpriteDef =>
  icon(`tome_${name}`, (im) => {
    im.rect(2, 1, 9, 8, cloth[2]);
    im.rect(2, 1, 2, 8, cloth[1]);
    im.rect(3, 1, 8, 1, cloth[3]);
    im.rect(3, 9, 9, 9, 3);
    im.rect(3, 10, 9, 10, cloth[1]);
    im.set(2, 9, cloth[1]);
    im.rect(4, 3, 7, 6, cloth[1]);
    im.rect(5, 4, 6, 5, clasp[3]);
    im.set(6, 5, clasp[1]);
    im.rect(9, 4, 10, 5, clasp[2]);
  });

/** A short blade with two long, forward-swept guards. */
const sideblade = (name: string, metal: Ramp, grip: Ramp): SpriteDef =>
  icon(`sideblade_${name}`, (im) => {
    im.rect(5, 1, 5, 7, metal[3]);
    im.rect(6, 1, 6, 7, metal[2]);
    im.set(5, 0, metal[3]);
    line(im, 2, 5, 4, 8, metal[2]);
    line(im, 9, 5, 7, 8, metal[1]);
    im.rect(3, 8, 8, 8, metal[2]);
    im.rect(5, 9, 6, 10, grip[2]);
    im.set(6, 9, grip[1]);
    im.rect(5, 11, 6, 11, metal[1]);
  });

/** A leaning tube of hide with a strap across it and three fletched shafts. */
const quiver = (name: string, hide: Ramp, fletch: Ramp): SpriteDef =>
  icon(`quiver_${name}`, (im) => {
    for (let i = 0; i < 7; i++) {
      im.rect(4 - (i >> 1), 4 + i, 7 - (i >> 1), 4 + i, hide[2]);
      im.set(4 - (i >> 1), 4 + i, hide[3]);
      im.set(7 - (i >> 1), 4 + i, hide[1]);
    }
    im.rect(4, 4, 8, 4, hide[1]);
    line(im, 8, 5, 6, 9, hide[3]);
    line(im, 5, 3, 6, 1, WOOD[2]);
    line(im, 7, 3, 8, 1, WOOD[2]);
    im.rect(5, 0, 6, 1, fletch[2]);
    im.rect(8, 0, 9, 1, fletch[3]);
    im.rect(9, 2, 10, 3, fletch[1]);
  });

/** A forearm guard: three plates of metal on a leather sleeve, buckled at the side. */
const bracer = (name: string, metal: Ramp, hide: Ramp): SpriteDef =>
  icon(`bracer_${name}`, (im) => {
    im.rect(3, 1, 8, 10, hide[2]);
    im.rect(8, 1, 8, 10, hide[1]);
    for (const y of [1, 4, 7]) {
      im.rect(2, y, 7, y + 1, metal[2]);
      im.rect(2, y, 5, y, metal[3]);
      im.rect(7, y, 7, y + 1, metal[1]);
    }
    im.rect(3, 10, 7, 10, metal[1]);
    im.set(9, 3, GOLD[2]);
    im.set(9, 6, GOLD[2]);
  });

export const OFF_HAND_ICONS: readonly SpriteDef[] = [
  orb('spark', LEAF, WOOD),
  orb('quartz', ROSE, METAL),
  orb('pearl', PEARL, WOOD),
  orb('garnet', VIOLET, DEEP),
  orb('amber', GOLD, SLATE),
  orb('moonstone', MOON, VIOLET),
  orb('sunstone', FIRE, GOLD),
  orb('sapphire', COBALT, METAL),
  tome('linen', WOOD, GOLD),
  tome('silk', ROSE, METAL),
  tome('sailcloth', WATER, GOLD),
  tome('heat', FIRE, GOLD),
  tome('waxed', LEAF, COPPER),
  tome('snowfelt', FROST, WATER),
  tome('sunweave', GOLD, FIRE),
  tome('skycloth', SKYSTEEL, GOLD),
  sideblade('copper', COPPER, WOOD),
  sideblade('iron', METAL, WOOD),
  sideblade('cobalt', COBALT, SLATE),
  sideblade('deepiron', DEEP, FIRE),
  sideblade('bog_iron', BOG, EEL),
  sideblade('froststeel', FROST, WATER),
  sideblade('star_iron', STAR, LEAF),
  sideblade('skysteel', SKYSTEEL, VIOLET),
  quiver('strap', LEATHER, CREAM),
  quiver('leather', COPPER, METAL),
  quiver('sharkskin', SLATE, WATER),
  quiver('heavy', HEAVY, FIRE),
  quiver('eelskin', SLIPPERY, GOLD),
  quiver('rime', RIME, ROSE),
  quiver('viper', LEAF, FIRE),
  quiver('storm', VIOLET, GOLD),
  bracer('copper', COPPER, WOOD),
  bracer('iron', METAL, WOOD),
  bracer('cobalt', COBALT, SLATE),
  bracer('deepiron', DEEP, WOOD),
  bracer('bog_iron', BOG, EEL),
  bracer('froststeel', FROST, RIME),
  bracer('star_iron', STAR, LEAF),
  bracer('skysteel', SKYSTEEL, GOLD),
];

/** The five tier lines, for `ICON_VARIANT_GROUPS`. */
export const OFF_HAND_ICON_GROUPS: readonly (readonly string[])[] = [
  'orb_',
  'tome_',
  'sideblade_',
  'quiver_',
  'bracer_',
].map((k) => OFF_HAND_ICONS.map((i) => i.id).filter((id) => id.startsWith(`icon.${k}`)));
