import type { SpriteDef } from '../types';
import {
  COPPER,
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  METAL,
  ROSE,
  VIOLET,
  WATER,
  WOOD,
  icon,
  line,
  type Ramp,
} from './iconKit';

/**
 * Icons of wands, staves and spell rods (POW-M9-18). A tier line shares its family's silhouette and
 * changes wood or metal and stone, as every weapon line does (`itemGroups.ts`).
 */
const ASH: Ramp = [16, 17, 18, 19];
const PINE: Ramp = [4, 8, 9, 5];
const LARCH: Ramp = [20, 21, 22, 23];
const BOAK: Ramp = [0, 24, 32, 45];
const CLOUD: Ramp = [15, 43, 3, 3];
const COBALT: Ramp = [12, 13, 14, 15];
const DEEP: Ramp = [24, 28, 25, 26];
const BOG: Ramp = [4, 32, 33, 21];
const FROST: Ramp = [16, 18, 19, 3];
const PEARL: Ramp = [17, 19, 3, 3];
// Tier 7 and 8, near `itemsTier78.ts`.
const PALM: Ramp = [10, 11, 46, 47];
const STAR: Ramp = [16, 40, 41, 42];
const CROWN: Ramp = [18, 19, 31, 3];
const SKYSTEEL: Ramp = [13, 14, 39, 3];

/** A short stick with a thick grip, a star of the stone's color at the tip and sparks round it. */
const wand = (name: string, wood: Ramp, gem: Ramp): SpriteDef =>
  icon(name, (im) => {
    line(im, 5, 7, 7, 5, wood[2]);
    im.rect(2, 8, 4, 10, wood[1]);
    im.rect(2, 8, 3, 9, wood[2]);
    im.set(2, 8, wood[3]);
    im.rect(7, 3, 10, 3, gem[2]);
    im.rect(8, 1, 9, 5, gem[2]);
    im.rect(8, 2, 9, 3, gem[3]);
    im.set(10, 4, gem[1]);
    im.set(4, 2, gem[2]);
    im.set(10, 8, gem[2]);
    im.set(5, 4, gem[1]);
  });

/** A full-length staff with a round stone held in a crook. */
const staff = (name: string, wood: Ramp, gem: Ramp): SpriteDef =>
  icon(name, (im) => {
    line(im, 1, 11, 6, 6, wood[2]);
    line(im, 2, 11, 7, 6, wood[1]);
    line(im, 6, 5, 6, 2, wood[2]);
    line(im, 7, 1, 9, 1, wood[3]);
    line(im, 8, 7, 11, 6, wood[1]);
    im.rect(8, 3, 10, 5, gem[2]);
    im.set(8, 3, gem[3]);
    im.set(9, 3, gem[3]);
    im.set(10, 5, gem[1]);
    im.set(9, 5, gem[1]);
  });

/** A metal bar with a two-pronged head and a spark between the prongs. */
const spellRod = (name: string, metal: Ramp, gem: Ramp): SpriteDef =>
  icon(name, (im) => {
    im.rect(5, 5, 6, 10, metal[2]);
    im.rect(6, 5, 6, 10, metal[1]);
    im.rect(4, 11, 7, 11, metal[1]);
    im.rect(3, 4, 8, 4, metal[2]);
    im.rect(2, 0, 3, 3, metal[2]);
    im.rect(8, 0, 9, 3, metal[1]);
    im.set(2, 0, metal[3]);
    im.rect(5, 1, 6, 2, gem[2]);
    im.set(5, 1, gem[3]);
    im.rect(4, 8, 7, 8, gem[1]);
  });

export const MAGIC_ICONS: readonly SpriteDef[] = [
  wand('wand_oak', WOOD, LEAF),
  wand('wand_ash', ASH, ROSE),
  wand('wand_black_pine', PINE, PEARL),
  wand('wand_larch', LARCH, VIOLET),
  wand('wand_bog_oak', BOAK, GOLD),
  wand('wand_cloud_pine', CLOUD, WATER),
  wand('wand_ironpalm', PALM, FIRE),
  wand('wand_crownwood', CROWN, METAL),
  staff('staff_oak', WOOD, VIOLET),
  staff('staff_ash', ASH, FIRE),
  staff('staff_black_pine', PINE, WATER),
  staff('staff_larch', LARCH, ROSE),
  staff('staff_bog_oak', BOAK, METAL),
  staff('staff_cloud_pine', CLOUD, PEARL),
  staff('staff_ironpalm', PALM, COBALT),
  staff('staff_crownwood', CROWN, COBALT),
  spellRod('spell_rod_copper', COPPER, GOLD),
  spellRod('spell_rod_iron', METAL, CREAM),
  spellRod('spell_rod_cobalt', COBALT, PEARL),
  spellRod('spell_rod_deepiron', DEEP, ROSE),
  spellRod('spell_rod_bog_iron', BOG, FIRE),
  spellRod('spell_rod_froststeel', FROST, VIOLET),
  spellRod('spell_rod_star_iron', STAR, COBALT),
  spellRod('spell_rod_skysteel', SKYSTEEL, METAL),
];

/** The three tier lines, for `ICON_VARIANT_GROUPS`. */
export const MAGIC_ICON_GROUPS: readonly (readonly string[])[] = [
  'wand_',
  'staff_',
  'spell_rod_',
].map((k) => MAGIC_ICONS.map((i) => i.id).filter((id) => id.startsWith(`icon.${k}`)));
