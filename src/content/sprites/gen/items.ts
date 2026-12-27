import { dishIcons } from './dishIcons';
import { farmIcons } from './farmIcons';
import { animalIcons } from './animalIcons';
import { furnitureSprites } from './furniture';
import type { SpriteDef } from '../types';
import { Img, toSprite } from './img';
import { DISTINCT_ICONS } from './itemsDistinct';
import {
  BRONZE,
  COPPER,
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  LEATHER,
  METAL,
  RUST,
  ROSE,
  SILK,
  STEEL,
  STONE,
  type Ramp,
  VIOLET,
  WATER,
  WOOD,
  disc,
  icon,
  line,
  outline,
} from './iconKit';

/**
 * Item icons, 12 x 12, from shape templates and ramps (art bible: generators multiply bases).
 * Light from the top left. A 1 px outline in the darkest neutral keeps them readable on any
 * slot color. Each icon is one frame, `base`.
 */

function sword(name: string, blade: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 9, 2, 4, 7, blade[2]);
    line(im, 10, 3, 5, 8, blade[1]);
    line(im, 8, 2, 4, 6, blade[3]);
    line(im, 3, 6, 6, 9, WOOD[2]);
    line(im, 4, 8, 2, 10, WOOD[1]);
  });
}

export function tunic(name: string, c: Ramp, sleeves = true): SpriteDef {
  return icon(name, (im) => {
    im.rect(3, 2, 8, 9, c[2]);
    im.rect(3, 2, 4, 9, c[3]);
    im.rect(7, 4, 8, 9, c[1]);
    if (sleeves) {
      im.rect(1, 2, 2, 5, c[2]);
      im.rect(9, 2, 10, 5, c[1]);
    }
    im.rect(5, 2, 6, 3, c[0]);
  });
}

function dish(name: string, food: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 7, 9, 8, STONE[3]);
    im.rect(3, 9, 8, 9, STONE[2]);
    im.rect(3, 5, 8, 6, food[2]);
    im.rect(3, 5, 5, 5, food[3]);
    im.set(6, 3, STONE[3]);
    im.set(7, 2, STONE[3]);
  });
}

function berries(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 6, 1, 6, 4, LEAF[2]);
    im.set(7, 2, LEAF[3]);
    disc(im, 4, 7, 2, c);
    disc(im, 8, 7, 2, c);
    disc(im, 6, 8, 2, c);
  });
}

function herb(name: string, leaf: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 6, 10, 6, 4, LEAF[1]);
    im.rect(3, 4, 5, 5, leaf[2]);
    im.rect(7, 3, 9, 4, leaf[3]);
    im.rect(4, 7, 5, 8, leaf[3]);
    im.rect(7, 6, 8, 7, leaf[2]);
    im.set(6, 2, leaf[3]);
  });
}

// ---- Builders for the tier 1 to 2 set (M3-05). Each is a small template tinted by a ramp. ----

export function spear(name: string, shaft: Ramp, head: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 2, 10, 8, 4, shaft[2]);
    line(im, 3, 10, 9, 4, shaft[1]);
    im.rect(8, 1, 10, 3, head[3]);
    im.set(10, 1, head[2]);
    im.set(8, 3, head[1]);
  });
}

export function shield(name: string, face: Ramp, rim: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 2, 9, 8, face[2]);
    im.rect(3, 9, 8, 9, face[1]);
    im.rect(4, 10, 7, 10, face[1]);
    im.rect(2, 2, 9, 2, rim[2]);
    im.rect(5, 3, 6, 9, rim[1]);
    im.rect(2, 2, 3, 6, face[3]);
  });
}

function buckler(name: string, face: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 6, 4, face);
    disc(im, 6, 6, 1, METAL);
  });
}

export function helm(name: string, c: Ramp, crest = false): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 5, 4, c);
    im.rect(2, 6, 9, 9, c[2]);
    im.rect(2, 6, 3, 8, c[3]);
    im.rect(8, 7, 9, 9, c[1]);
    im.rect(5, 7, 6, 9, c[0]);
    if (crest) im.rect(5, 0, 6, 1, FIRE[2]);
  });
}

export function hood(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 5, 4, c);
    im.rect(2, 6, 9, 10, c[2]);
    im.rect(2, 6, 3, 9, c[3]);
    im.rect(8, 7, 9, 10, c[1]);
    im.rect(4, 6, 7, 8, c[0]);
  });
}

export function trousers(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 1, 9, 4, c[2]);
    im.rect(2, 5, 5, 10, c[2]);
    im.rect(6, 5, 9, 10, c[1]);
    im.rect(2, 1, 4, 3, c[3]);
    im.rect(5, 5, 6, 10, null);
    im.rect(2, 1, 9, 1, c[0]);
  });
}

export function skirt(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(3, 1, 8, 2, c[0]);
    im.rect(3, 3, 8, 6, c[2]);
    im.rect(2, 7, 9, 10, c[2]);
    im.rect(2, 3, 4, 10, c[3]);
    im.rect(7, 5, 9, 10, c[1]);
  });
}

export function mail(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(3, 2, 8, 9, c[2]);
    im.rect(1, 2, 2, 5, c[2]);
    im.rect(9, 2, 10, 5, c[1]);
    for (let y = 3; y <= 9; y += 2)
      for (let x = 3 + (y % 4 === 3 ? 1 : 0); x <= 8; x += 2) im.set(x, y, c[3]);
    im.rect(5, 2, 6, 2, c[0]);
  });
}

export function ring(name: string, band: Ramp, gem: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 7, 3, band);
    im.rect(5, 6, 7, 8, null);
    disc(im, 6, 3, 1, gem);
  });
}

export function amulet(name: string, chain: Ramp, stone: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 3, 1, 5, 5, chain[2]);
    line(im, 9, 1, 7, 5, chain[2]);
    disc(im, 6, 7, 2, stone);
    im.set(6, 6, stone[3]);
  });
}

export function charm(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 6, 0, 6, 2, c[1]);
    disc(im, 6, 6, 3, c);
    im.rect(5, 5, 7, 7, c[3]);
  });
}

export function belt(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(1, 4, 10, 7, c[2]);
    im.rect(1, 4, 10, 4, c[3]);
    im.rect(1, 7, 10, 7, c[1]);
    im.rect(5, 4, 7, 7, GOLD[2]);
    im.rect(6, 5, 6, 6, null);
  });
}

export function pick(name: string, head: Ramp, grip?: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 3, 10, 8, 3, grip ? grip[2] : WOOD[2]);
    line(im, 4, 10, 9, 3, grip ? grip[1] : WOOD[1]);
    line(im, 2, 3, 6, 1, head[2]);
    line(im, 6, 1, 10, 4, head[2]);
    line(im, 2, 4, 6, 2, head[3]);
    im.set(2, 4, head[1]);
    im.set(10, 5, head[1]);
  });
}

export function axe(name: string, head: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 2, 10, 8, 2, WOOD[2]);
    line(im, 3, 10, 9, 2, WOOD[1]);
    im.rect(5, 1, 9, 4, head[2]);
    im.rect(4, 2, 4, 5, head[3]);
    im.rect(8, 4, 10, 5, head[1]);
    im.rect(5, 1, 7, 2, head[3]);
  });
}

export function sickle(name: string, blade: Ramp, grip?: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 2, 10, 5, 6, grip ? grip[2] : WOOD[2]);
    line(im, 3, 10, 6, 6, grip ? grip[1] : WOOD[1]);
    line(im, 5, 5, 6, 2, blade[2]);
    line(im, 6, 2, 9, 1, blade[3]);
    line(im, 9, 1, 10, 4, blade[2]);
    line(im, 9, 2, 8, 4, blade[1]);
  });
}

export function rod(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 1, 10, 9, 1, c[2]);
    line(im, 2, 10, 10, 1, c[1]);
    line(im, 10, 1, 10, 7, STONE[3]);
    disc(im, 10, 8, 1, FIRE);
    im.rect(2, 8, 3, 9, c[3]);
  });
}

export function hammer(name: string, head: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 3, 10, 8, 4, WOOD[2]);
    line(im, 4, 10, 9, 4, WOOD[1]);
    im.rect(5, 1, 10, 4, head[2]);
    im.rect(5, 1, 10, 1, head[3]);
    im.rect(9, 3, 10, 4, head[1]);
  });
}

function ore(name: string, vein: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 6, 4, STONE);
    im.set(4, 5, vein[3]);
    im.set(5, 5, vein[2]);
    im.set(7, 7, vein[3]);
    im.set(8, 7, vein[2]);
    im.set(5, 8, vein[2]);
    im.set(8, 4, vein[3]);
  });
}

export function ingot(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(1, 5, 10, 8, c[2]);
    im.rect(2, 4, 9, 4, c[3]);
    im.rect(1, 8, 10, 8, c[1]);
    im.rect(10, 5, 10, 7, c[1]);
    im.rect(3, 5, 5, 5, c[3]);
  });
}

export function log(name: string, bark: Ramp, wood: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 4, 8, 9, bark[2]);
    im.rect(2, 4, 8, 4, bark[3]);
    im.rect(2, 9, 8, 9, bark[1]);
    disc(im, 9, 6, 2, wood);
    im.set(9, 6, wood[0]);
  });
}

export function plank(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(1, 3, 10, 5, c[2]);
    im.rect(1, 6, 10, 8, c[1]);
    im.rect(1, 3, 10, 3, c[3]);
    im.set(3, 4, c[0]);
    im.set(7, 7, c[0]);
  });
}

export function fiber(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    for (let i = 0; i < 4; i++) line(im, 2 + i * 2, 10, 3 + i * 2, 2, c[2 + (i % 2)] as number);
    line(im, 1, 6, 10, 6, c[1]);
  });
}

export function cloth(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 2, 9, 9, c[2]);
    im.rect(2, 2, 9, 2, c[3]);
    im.rect(2, 9, 9, 9, c[1]);
    for (let x = 3; x <= 8; x += 2) im.rect(x, 3, x, 8, c[1]);
    im.rect(9, 2, 9, 4, c[3]);
  });
}

export function bottle(name: string, liquid: Ramp, cork = true): SpriteDef {
  return icon(name, (im) => {
    if (cork) im.rect(5, 1, 6, 2, WOOD[2]);
    im.rect(5, 3, 6, 4, STONE[3]);
    im.rect(3, 5, 8, 10, liquid[2]);
    im.rect(3, 5, 4, 10, liquid[3]);
    im.rect(7, 6, 8, 10, liquid[1]);
    im.rect(3, 5, 8, 5, STONE[3]);
  });
}

export function orb(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 6, 4, c);
    im.set(4, 4, c[3]);
    im.set(5, 4, c[3]);
    im.set(4, 5, c[3]);
  });
}

export function dust(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(3, 7, 8, 9, c[2]);
    im.rect(4, 5, 7, 6, c[2]);
    im.rect(5, 3, 6, 4, c[3]);
    im.rect(3, 9, 8, 9, c[1]);
    im.set(4, 7, c[3]);
  });
}

export function gem(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(4, 3, 7, 3, c[3]);
    im.rect(2, 4, 9, 6, c[2]);
    im.rect(3, 7, 8, 7, c[2]);
    im.rect(4, 8, 7, 8, c[1]);
    im.rect(5, 9, 6, 9, c[1]);
    im.rect(3, 4, 4, 5, c[3]);
  });
}

/** Tier 3 and 4 ramps (POW-M8-09 part A). */
const COBALT: Ramp = [12, 13, 14, 31];
const DEEPIRON: Ramp = [16, 24, 25, 26];
const PINE: Ramp = [8, 16, 1, 9];
const LARCH: Ramp = [20, 21, 22, 47];
const SHARK: Ramp = [16, 17, 29, 30];
const GARNET: Ramp = [20, 40, 21, 42];
const OPAL: Ramp = [21, 22, 26, 23];

/** A rough chunk of ore with a vein across it (`thick` for the heavier tier 4 seam). */
export function chunkOre(name: string, rock: Ramp, vein: Ramp, thick = false): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 4, 9, 9, rock[2]);
    im.rect(3, 3, 7, 3, rock[3]);
    im.rect(9, 5, 10, 8, rock[1]);
    im.rect(3, 10, 8, 10, rock[1]);
    line(im, 3, 8, 9, 4, vein[2]);
    line(im, 3, 9, 9, 5, vein[1]);
    if (thick) line(im, 2, 7, 8, 3, vein[3]);
    im.set(5, 6, vein[3]);
  });
}

/** A sword with a crossguard of its own color, so a tier 3 or 4 blade reads at a glance. */
export function swordGuarded(name: string, blade: Ramp, guard: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 10, 1, 4, 7, blade[2]);
    line(im, 11, 2, 5, 8, blade[1]);
    line(im, 9, 1, 4, 6, blade[3]);
    line(im, 2, 6, 6, 10, guard[2]);
    line(im, 3, 6, 6, 9, guard[3]);
    line(im, 4, 8, 1, 11, WOOD[1]);
  });
}

/** A maul: a haft and a block head (POW-M8-09 part A tier lines). */
export function maulIcon(name: string, haft: Ramp, head: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 3, 10, 8, 4, haft[2]);
    line(im, 4, 10, 9, 4, haft[1]);
    im.rect(5, 0, 11, 4, head[2]);
    im.rect(5, 0, 11, 0, head[3]);
    im.rect(5, 4, 11, 4, head[1]);
  });
}

export function bowIcon(name: string, wood: Ramp, string: number): SpriteDef {
  return icon(name, (im) => {
    line(im, 5, 0, 9, 5, wood[2]);
    line(im, 9, 5, 5, 11, wood[2]);
    line(im, 6, 0, 10, 5, wood[3]);
    line(im, 5, 0, 5, 11, string);
  });
}

export function wrapsIcon(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 4, 9, 8, c[2]);
    im.rect(2, 4, 9, 5, c[3]);
    im.rect(2, 8, 9, 8, c[1]);
    im.rect(4, 4, 4, 8, c[0]);
    im.rect(7, 4, 7, 8, c[0]);
    im.rect(9, 9, 10, 10, c[1]);
  });
}

/** A deep essence: the orb in a stoppered round flask. */
export function deepEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(5, 0, 6, 1, WOOD[2]);
    im.rect(5, 2, 6, 2, STONE[3]);
    disc(im, 6, 7, 4, STONE);
    disc(im, 6, 7, 3, c);
    im.set(4, 5, 3);
  });
}

/** A true essence: a cut crystal of it, with a spark at the top. */
export function trueEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    for (let y = 1; y <= 10; y++) {
      const half = y <= 5 ? y - 1 : 10 - y;
      im.rect(6 - half, y, 5 + half, y, y <= 5 ? c[3] : c[1]);
      im.rect(6 - half, y, 5, y, c[2]);
    }
    im.set(9, 1, GOLD[3]);
    im.set(10, 2, GOLD[3]);
  });
}

function mushroom(name: string, cap: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(5, 6, 6, 10, CREAM[3]);
    disc(im, 6, 5, 4, cap);
    im.rect(2, 6, 9, 6, cap[1]);
    im.set(5, 3, CREAM[3]);
    im.set(8, 5, CREAM[3]);
  });
}

function flask(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(5, 1, 6, 3, STONE[3]);
    disc(im, 6, 7, 3, STONE);
    im.rect(4, 6, 8, 9, c[2]);
    im.rect(4, 6, 5, 8, c[3]);
  });
}

function bowl(name: string, food: Ramp, steam = true): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 6, 9, 8, WOOD[2]);
    im.rect(3, 9, 8, 9, WOOD[1]);
    im.rect(3, 5, 8, 5, food[2]);
    im.rect(3, 5, 5, 5, food[3]);
    if (steam) {
      im.set(5, 3, STONE[3]);
      im.set(7, 2, STONE[3]);
    }
  });
}

function pie(name: string, crust: Ramp, fill: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(1, 6, 10, 8, crust[2]);
    im.rect(2, 4, 9, 5, crust[3]);
    im.rect(3, 5, 8, 5, fill[2]);
    im.rect(1, 8, 10, 8, crust[1]);
    im.rect(4, 3, 7, 3, crust[2]);
  });
}

/** A fish seen from the side, head to the left: body, belly, forked tail, dorsal fin, gill and eye. */
function fishShape(im: Img, c: Ramp, belly: number): void {
  im.rect(4, 3, 6, 3, c[1]);
  im.rect(3, 4, 8, 4, c[3]);
  im.rect(2, 5, 8, 6, c[2]);
  im.rect(3, 7, 8, 7, belly);
  im.rect(4, 8, 7, 8, c[1]);
  im.set(1, 6, c[2]);
  // Forked tail.
  im.rect(9, 5, 9, 6, c[1]);
  im.set(10, 4, c[1]);
  im.set(10, 5, c[1]);
  im.set(10, 7, c[1]);
  im.set(10, 8, c[1]);
  // Gill and eye.
  im.rect(4, 5, 4, 7, c[1]);
  im.set(2, 5, 0);
}

function fish(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => fishShape(im, c, c[3]));
}

/**
 * A tree you can fell, drawn at the size of the trees round it (28 x 44): a round crown of three
 * lobes over a straight trunk with a flared foot. Its feet are at the bottom edge.
 */
function tallTree(name: string, leaf: Ramp, wood: Ramp): SpriteDef {
  const im = new Img(28, 44);
  disc(im, 14, 12, 10, leaf);
  disc(im, 7, 18, 7, leaf);
  disc(im, 21, 18, 7, leaf);
  disc(im, 14, 20, 8, leaf);
  im.rect(12, 24, 15, 40, wood[1]);
  im.rect(12, 24, 13, 40, wood[2]);
  im.rect(10, 38, 17, 41, wood[1]);
  im.rect(10, 38, 11, 41, wood[2]);
  return icon28(name, im);
}

/** A tall conifer (POW-M8-09 part A): stacked tiers of needles over a straight trunk. */
function tallConifer(name: string, needles: Ramp, wood: Ramp): SpriteDef {
  const im = new Img(28, 44);
  im.rect(12, 26, 15, 40, wood[1]);
  im.rect(12, 26, 13, 40, wood[2]);
  im.rect(10, 38, 17, 41, wood[1]);
  for (const [top, base] of [
    [2, 14],
    [9, 22],
    [16, 30],
  ] as const)
    for (let y: number = top; y <= base; y++) {
      const half = Math.floor(((y - top) * 12) / (base - top)) + 1;
      im.rect(14 - half, y, 13 + half, y, needles[2]);
      im.rect(14 - half, y, 13, y, needles[3]);
      if (y === base) im.rect(14 - half, y, 13 + half, y, needles[1]);
    }
  return icon28(name, im);
}

/** What is left of a tall tree: a knee-high stump with a cut face. */
function tallStump(name: string, wood: Ramp): SpriteDef {
  const im = new Img(28, 44);
  im.rect(10, 34, 17, 41, wood[1]);
  im.rect(10, 34, 12, 41, wood[2]);
  im.rect(10, 32, 17, 34, wood[3]);
  im.rect(12, 33, 15, 33, wood[2]);
  return icon28(name, im);
}

function icon28(name: string, im: Img): SpriteDef {
  return toSprite(`icon.${name}`, 'ui', [0, 0], { base: outline(im) });
}

const BASE_ICONS: readonly SpriteDef[] = [
  tallTree('node_oak_tall', LEAF, WOOD),
  tallTree('node_ash_tall', [LEAF[0], LEAF[2], LEAF[3], GOLD[3]], STONE),
  tallStump('node_stump_oak', WOOD),
  tallStump('node_stump_ash', STONE),
  tallConifer('node_pine_tall', [8, 8, 9, 16], [4, 1, 16, 5]),
  tallConifer('node_larch_tall', [9, 10, 11, 47], LARCH),
  tallStump('node_stump_pine', [4, 1, 16, 5]),
  tallStump('node_stump_larch', LARCH),
  icon('dagger_wood', (im) => {
    line(im, 8, 3, 5, 7, WOOD[2]);
    line(im, 9, 4, 6, 8, WOOD[1]);
    line(im, 7, 3, 4, 6, WOOD[3]);
    line(im, 3, 7, 5, 9, WOOD[0]);
  }),
  sword('sword_rusty', RUST),
  sword('sword_iron', METAL),
  icon('spear_ash', (im) => {
    line(im, 2, 10, 8, 4, WOOD[2]);
    line(im, 3, 10, 9, 4, WOOD[1]);
    im.rect(8, 1, 10, 3, METAL[3]);
    im.set(10, 1, METAL[2]);
    im.set(8, 3, METAL[1]);
  }),
  icon('shield_wood', (im) => {
    im.rect(2, 2, 9, 8, WOOD[2]);
    im.rect(3, 9, 8, 9, WOOD[1]);
    im.rect(4, 10, 7, 10, WOOD[1]);
    im.rect(2, 2, 9, 2, METAL[2]);
    im.rect(5, 3, 6, 9, METAL[1]);
    im.rect(2, 2, 3, 6, WOOD[3]);
  }),
  tunic('outfit_wayfarer', WATER),
  tunic('outfit_leather', WOOD),
  tunic('outfit_ragged', STONE),
  icon('outfit_scholar', (im) => {
    im.rect(3, 2, 8, 10, VIOLET[2]);
    im.rect(3, 2, 4, 10, VIOLET[3]);
    im.rect(7, 4, 8, 10, VIOLET[1]);
    im.rect(1, 3, 2, 7, VIOLET[2]);
    im.rect(9, 3, 10, 7, VIOLET[1]);
    im.rect(5, 2, 6, 5, VIOLET[0]);
    im.rect(5, 8, 6, 8, GOLD[2]);
  }),
  icon('cap_wool', (im) => {
    disc(im, 6, 6, 4, ROSE);
    im.rect(1, 7, 10, 9, ROSE[1]);
    im.rect(2, 7, 4, 8, ROSE[3]);
    disc(im, 6, 1, 1, ROSE);
  }),
  icon('ring_copper', (im) => {
    disc(im, 6, 7, 3, FIRE);
    im.rect(5, 6, 7, 8, null);
    disc(im, 6, 3, 1, GOLD);
  }),
  herb('sunwort', GOLD),
  herb('dewmint', LEAF),
  berries('berry_red', FIRE),
  berries('berry_blue', WATER),
  icon('raw_meat', (im) => {
    disc(im, 6, 6, 3, ROSE);
    im.rect(3, 5, 8, 6, ROSE[2]);
    im.rect(4, 5, 5, 5, CREAM[3]);
    line(im, 8, 8, 10, 10, CREAM[3]);
    im.set(10, 9, CREAM[3]);
    im.set(9, 10, CREAM[3]);
  }),
  icon('moss_tuft', (im) => {
    im.rect(2, 6, 9, 9, LEAF[2]);
    im.rect(3, 4, 5, 6, LEAF[3]);
    im.rect(6, 3, 8, 6, LEAF[2]);
    im.rect(2, 9, 9, 9, LEAF[1]);
    im.set(4, 7, LEAF[3]);
  }),
  icon('seed_pod', (im) => {
    // A husk split down its length, three pale seeds in the gap, a leaf at the stalk.
    im.rect(4, 3, 7, 9, WOOD[2]);
    im.rect(3, 4, 3, 8, WOOD[3]);
    im.rect(8, 4, 8, 8, WOOD[1]);
    im.rect(5, 3, 6, 9, WOOD[0]);
    for (const y of [4, 6, 8]) im.set(5 + ((y >> 1) & 1), y, GOLD[3]);
    line(im, 6, 1, 6, 2, LEAF[1]);
    im.rect(7, 1, 9, 2, LEAF[2]);
    im.set(8, 1, LEAF[3]);
  }),
  icon('boar_hide', (im) => {
    im.rect(2, 3, 9, 8, WOOD[1]);
    im.rect(2, 3, 5, 5, WOOD[2]);
    im.rect(1, 5, 1, 6, WOOD[1]);
    im.rect(10, 6, 10, 7, WOOD[1]);
    im.rect(4, 9, 7, 9, WOOD[1]);
    im.set(7, 5, WOOD[3]);
  }),
  dish('herb_tea', LEAF),
  dish('berry_compote', VIOLET),
  icon('herbed_skewer', (im) => {
    line(im, 1, 10, 10, 1, WOOD[3]);
    disc(im, 4, 7, 1, ROSE);
    disc(im, 6, 5, 1, LEAF);
    disc(im, 8, 3, 1, ROSE);
    im.rect(3, 7, 5, 8, ROSE[2]);
  }),
  dish('hearty_stew', FIRE),
  icon('dish_bread', (im) => {
    im.rect(2, 4, 9, 8, GOLD[2]);
    im.rect(3, 3, 8, 3, GOLD[2]);
    im.rect(2, 4, 5, 5, GOLD[3]);
    im.rect(2, 8, 9, 8, GOLD[1]);
    line(im, 4, 4, 5, 6, GOLD[1]);
    line(im, 7, 4, 8, 6, GOLD[1]);
  }),
  icon('honey_cake', (im) => {
    im.rect(2, 6, 9, 9, GOLD[1]);
    im.rect(2, 4, 9, 6, GOLD[3]);
    im.rect(2, 4, 4, 5, CREAM[3]);
    im.rect(5, 3, 6, 4, FIRE[2]);
    im.set(5, 2, GOLD[3]);
  }),
  icon('moss_cake', (im) => {
    im.rect(2, 6, 9, 9, GOLD[1]);
    im.rect(2, 4, 9, 6, LEAF[2]);
    im.rect(2, 4, 4, 5, LEAF[3]);
    im.set(5, 3, LEAF[1]);
    im.set(8, 3, LEAF[1]);
  }),
  icon('coin', (im) => {
    disc(im, 6, 6, 4, GOLD);
    im.rect(5, 4, 6, 8, GOLD[1]);
  }),
  icon('burnt_mess', (im) => {
    disc(im, 6, 7, 3, STONE);
    im.rect(3, 6, 8, 8, STONE[0]);
    im.rect(3, 6, 4, 6, STONE[1]);
    im.set(5, 3, STONE[2]);
    im.set(6, 2, STONE[3]);
  }),
  icon('old_key', (im) => {
    disc(im, 4, 4, 2, GOLD);
    im.set(4, 4, null);
    line(im, 5, 5, 10, 10, GOLD[2]);
    im.rect(8, 9, 9, 9, GOLD[2]);
    im.rect(10, 8, 10, 8, GOLD[2]);
  }),
  icon('river_pebble', (im) => {
    disc(im, 6, 7, 3, STONE);
    im.rect(3, 6, 8, 8, STONE[2]);
    im.rect(3, 6, 4, 6, STONE[3]);
  }),
  icon('crow_feather', (im) => {
    line(im, 2, 10, 9, 2, [0, 1, 17, 17][2] as number);
    line(im, 3, 10, 9, 3, [0, 1, 17, 17][1] as number);
    line(im, 4, 9, 8, 4, WATER[1]);
    im.rect(8, 1, 10, 3, [0, 1, 17, 17][2] as number);
    im.set(9, 2, WATER[1]);
  }),
  icon('bone_shard', (im) => {
    line(im, 2, 9, 9, 2, CREAM[3]);
    line(im, 3, 9, 9, 3, CREAM[2]);
    im.rect(1, 9, 3, 10, CREAM[3]);
    im.rect(8, 1, 10, 2, CREAM[3]);
  }),
  icon('lantern_oil', (im) => {
    im.rect(4, 2, 7, 3, WOOD[2]);
    im.rect(3, 4, 8, 9, WATER[2]);
    im.rect(3, 4, 4, 9, WATER[3]);
    im.rect(7, 4, 8, 9, WATER[1]);
    im.rect(4, 7, 7, 9, GOLD[2]);
  }),
  icon('satchel', (im) => {
    im.rect(2, 4, 9, 10, LEATHER[2]);
    im.rect(2, 4, 9, 5, LEATHER[3]);
    im.rect(2, 10, 9, 10, LEATHER[1]);
    im.rect(3, 6, 8, 7, LEATHER[1]);
    im.rect(5, 7, 6, 8, GOLD[2]);
    line(im, 3, 3, 4, 1, LEATHER[1]);
    line(im, 8, 3, 7, 1, LEATHER[1]);
    im.rect(4, 1, 7, 1, LEATHER[1]);
  }),
  icon('pack', (im) => {
    im.rect(2, 2, 9, 10, LEAF[1]);
    im.rect(2, 2, 9, 3, LEAF[2]);
    im.rect(2, 10, 9, 10, LEAF[0]);
    im.rect(3, 6, 8, 9, LEAF[0]);
    im.rect(3, 6, 8, 6, LEAF[2]);
    im.rect(5, 7, 6, 8, GOLD[2]);
    im.rect(1, 3, 1, 9, LEATHER[2]);
    im.rect(10, 3, 10, 9, LEATHER[2]);
    im.rect(4, 0, 7, 1, LEATHER[1]);
  }),
  icon('worn_map', (im) => {
    im.rect(2, 2, 9, 9, CREAM[2]);
    im.rect(2, 2, 9, 2, CREAM[3]);
    im.rect(2, 9, 9, 9, CREAM[1]);
    line(im, 3, 7, 5, 4, FIRE[2]);
    line(im, 5, 4, 8, 6, FIRE[2]);
    im.set(8, 6, FIRE[1]);
  }),
  icon('scroll_recipe', (im) => {
    im.rect(3, 2, 8, 9, CREAM[2]);
    im.rect(3, 2, 8, 2, CREAM[3]);
    im.rect(2, 1, 9, 2, CREAM[1]);
    im.rect(2, 9, 9, 10, CREAM[1]);
    line(im, 4, 4, 7, 4, FIRE[1]);
    line(im, 4, 6, 7, 6, FIRE[1]);
    im.rect(5, 8, 6, 8, FIRE[2]);
  }),
  // The master smith's notes (POW-M8-08 part B2a): soot-stained, a breastplate drawn on them.
  icon('scroll_master_smith', (im) => {
    im.rect(3, 2, 8, 9, CREAM[1]);
    im.rect(2, 1, 9, 2, STONE[1]);
    im.rect(2, 9, 9, 10, STONE[1]);
    im.rect(4, 4, 7, 7, METAL[2]);
    im.rect(4, 4, 7, 4, METAL[3]);
    im.set(5, 6, STONE[0]);
    im.set(6, 6, STONE[0]);
  }),
  // ---- Tier 1 to 2 set (M3-05) ----
  sword('sword_bronze', BRONZE),
  sword('sword_steel', STEEL),
  spear('spear_hunter', WOOD, STEEL),
  spear('spear_iron', WOOD, METAL),
  spear('spear_steel', ROSE, STEEL),
  buckler('shield_buckler', WOOD),
  icon('slag', (im) => {
    im.rect(2, 6, 9, 10, STONE[0]);
    im.rect(3, 5, 7, 6, STONE[1]);
    im.set(4, 7, FIRE[2]);
    im.set(7, 8, FIRE[1]);
  }),
  icon('wood_scraps', (im) => {
    line(im, 2, 9, 8, 4, WOOD[2]);
    line(im, 3, 10, 9, 6, WOOD[1]);
    line(im, 2, 6, 6, 9, WOOD[3]);
  }),
  icon('silver_chowder', (im) => {
    im.rect(2, 6, 9, 8, STONE[3]);
    im.rect(3, 9, 8, 9, STONE[2]);
    im.rect(3, 5, 8, 6, CREAM[2]);
    im.rect(3, 5, 5, 5, CREAM[3]);
    im.set(6, 5, STEEL[2]);
    im.set(7, 3, STONE[3]);
  }),
  icon('fish_river', (im) => fishShape(im, WATER, CREAM[3])),
  icon('fish_silver', (im) => fishShape(im, STEEL, CREAM[3])),
  // Each fish has its own silhouette and marks, so no two icons look alike (POW-M4-22F).
  icon('fish_minnow', (im) => {
    im.rect(3, 5, 7, 6, STEEL[2]);
    im.rect(4, 4, 6, 4, STEEL[3]);
    im.set(8, 5, STEEL[1]);
    im.set(9, 4, STEEL[1]);
    im.set(9, 7, STEEL[1]);
    im.set(4, 5, STEEL[0]);
  }),
  icon('fish_trout', (im) => {
    fishShape(im, WOOD, ROSE[3]);
    for (const [x, y] of [
      [4, 4],
      [6, 5],
      [5, 6],
      [7, 4],
      [8, 6],
    ] as const)
      im.set(x, y, ROSE[2]);
  }),
  icon('fish_chub', (im) => {
    fishShape(im, LEAF, CREAM[3]);
    im.rect(4, 2, 7, 2, LEAF[1]);
    im.rect(4, 9, 7, 9, LEAF[1]);
    im.rect(3, 4, 8, 4, LEAF[2]);
  }),
  icon('fish_perch', (im) => {
    fishShape(im, GOLD, LEAF[3]);
    for (const x of [4, 6, 8]) im.rect(x, 4, x, 7, LEAF[0]);
    im.rect(5, 9, 6, 9, FIRE[2]);
    im.rect(4, 1, 8, 2, GOLD[1]);
    im.set(9, 1, GOLD[2]);
  }),
  icon('fish_carp', (im) => {
    fishShape(im, BRONZE, CREAM[3]);
    im.rect(3, 2, 9, 2, BRONZE[1]);
    im.rect(3, 9, 9, 9, BRONZE[2]);
    im.set(1, 7, STONE[2]);
    im.set(1, 8, STONE[2]);
  }),
  icon('fish_tench', (im) => {
    fishShape(im, LEAF, GOLD[3]);
    im.rect(6, 3, 7, 3, LEAF[0]);
    for (const [x, y] of [
      [4, 8],
      [6, 9],
      [8, 8],
    ] as const)
      im.set(x, y, FIRE[2]);
  }),
  icon('fish_golden_carp', (im) => {
    fishShape(im, GOLD, GOLD[3]);
    im.rect(3, 2, 9, 2, GOLD[2]);
    for (const [x, y] of [
      [0, 0],
      [11, 1],
      [0, 10],
      [11, 11],
    ] as const)
      im.set(x, y, CREAM[3]);
  }),
  icon('fish_pike', (im) => {
    im.rect(1, 5, 9, 6, STONE[2]);
    im.rect(2, 4, 8, 4, STONE[3]);
    im.rect(2, 7, 8, 7, CREAM[3]);
    im.rect(10, 4, 10, 8, STONE[1]);
    im.set(0, 6, CREAM[3]);
    im.set(1, 7, CREAM[3]);
    im.set(2, 5, 0);
    for (const x of [4, 6, 8]) im.set(x, 5, STONE[1]);
  }),
  icon('fish_bog_loach', (im) => {
    im.rect(2, 6, 9, 7, LEATHER[2]);
    im.rect(3, 5, 8, 5, LEATHER[3]);
    im.rect(10, 6, 10, 7, LEATHER[1]);
    for (const [x, y] of [
      [0, 5],
      [0, 8],
      [1, 9],
    ] as const)
      im.set(x, y, LEATHER[1]);
    im.set(2, 6, 0);
  }),
  icon('fish_reed_eel', (im) => {
    const wave = [4, 4, 5, 6, 7, 7, 6, 5, 4, 4, 5];
    wave.forEach((y, x) => {
      im.set(x, y, VIOLET[2]);
      im.set(x, y + 1, VIOLET[1]);
    });
    im.set(0, 4, STONE[3]);
  }),
  icon('fish_flounder', (im) => {
    im.rect(3, 2, 8, 9, COPPER[2]);
    im.rect(2, 4, 9, 7, COPPER[2]);
    im.rect(4, 3, 7, 3, COPPER[3]);
    im.rect(10, 5, 11, 6, COPPER[1]);
    for (const [x, y] of [
      [4, 5],
      [6, 7],
      [7, 4],
    ] as const)
      im.set(x, y, COPPER[0]);
    im.set(3, 3, CREAM[3]);
    im.set(4, 3, 0);
  }),
  icon('fish_sea_bass', (im) => {
    fishShape(im, METAL, CREAM[3]);
    im.rect(3, 6, 8, 6, STEEL[3]);
    im.rect(5, 2, 8, 2, METAL[1]);
    im.set(10, 3, METAL[1]);
  }),
  icon('fish_herring', (im) => {
    // Long and thin: a silver bar with a dark back and a forked tail.
    im.rect(1, 5, 9, 6, STEEL[3]);
    im.rect(2, 4, 8, 4, STEEL[1]);
    im.rect(2, 7, 7, 7, CREAM[3]);
    im.set(10, 4, STEEL[1]);
    im.set(10, 7, STEEL[1]);
    im.set(10, 5, STEEL[2]);
    im.set(10, 6, STEEL[2]);
    im.set(2, 5, 0);
  }),
  icon('fish_sardine', (im) => {
    // Three small fish in a shoal.
    for (const [x, y] of [
      [2, 3],
      [5, 6],
      [3, 9],
    ] as const) {
      im.rect(x, y, x + 4, y + 1, WATER[3]);
      im.set(x + 5, y, WATER[2]);
      im.set(x + 5, y + 1, WATER[2]);
      im.set(x + 1, y, CREAM[3]);
    }
  }),
  icon('fish_mackerel', (im) => {
    // A spindle, blue-green on top with dark bars, a pale belly, and a row of finlets on the back.
    im.rect(2, 5, 9, 6, WATER[2]);
    im.rect(3, 4, 8, 4, WATER[3]);
    im.rect(3, 7, 8, 7, CREAM[3]);
    im.rect(4, 8, 6, 8, CREAM[2]);
    for (const x of [3, 5, 7, 9]) im.set(x, 5, VIOLET[0]);
    for (const x of [4, 6, 8]) im.set(x, 4, VIOLET[1]);
    for (const x of [5, 6, 7, 8]) im.set(x, 3, WATER[1]);
    im.set(10, 4, WATER[1]);
    im.set(10, 7, WATER[1]);
    im.set(1, 5, 0);
  }),
  icon('fish_sea_bream', (im) => {
    fishShape(im, ROSE, CREAM[3]);
    im.rect(3, 9, 7, 9, ROSE[1]);
    im.rect(4, 2, 7, 2, ROSE[2]);
    im.set(6, 3, 0);
  }),
  icon('fish_cod', (im) => {
    fishShape(im, COPPER, CREAM[3]);
    for (const [x, y] of [
      [4, 4],
      [6, 5],
      [7, 4],
      [5, 6],
    ] as const)
      im.set(x, y, COPPER[0]);
    im.set(2, 8, CREAM[3]);
  }),
  icon('fish_squid', (im) => {
    im.rect(5, 1, 7, 6, VIOLET[2]);
    im.rect(4, 3, 8, 5, VIOLET[2]);
    im.set(5, 2, VIOLET[3]);
    im.rect(4, 7, 8, 7, VIOLET[1]);
    for (const x of [4, 5, 6, 7, 8]) im.set(x, 8 + (x % 2), VIOLET[1]);
    im.set(5, 5, CREAM[3]);
    im.set(7, 5, CREAM[3]);
  }),
  // The other ten of the sea (POW-M8-06 part A).
  icon('fish_red_snapper', (im) => {
    // Deep-bodied, bright red, with a spiny dorsal fin along the top and a pale belly stripe.
    im.rect(2, 4, 8, 8, FIRE[2]);
    im.rect(3, 3, 7, 3, FIRE[3]);
    for (const x of [3, 4, 5, 6, 7]) im.set(x, 2, FIRE[1]);
    im.rect(3, 8, 8, 8, ROSE[3]);
    im.rect(9, 5, 10, 7, FIRE[1]);
    im.set(11, 4, FIRE[1]);
    im.set(11, 8, FIRE[1]);
    im.set(3, 5, 0);
  }),
  icon('fish_crab', (im) => {
    im.rect(4, 5, 8, 8, FIRE[2]);
    im.rect(5, 4, 7, 4, FIRE[3]);
    im.rect(2, 3, 3, 5, FIRE[1]);
    im.rect(9, 3, 10, 5, FIRE[1]);
    for (const y of [6, 8]) {
      im.set(3, y, FIRE[1]);
      im.set(9, y, FIRE[1]);
    }
    im.set(5, 4, CREAM[3]);
    im.set(7, 4, CREAM[3]);
  }),
  icon('fish_shrimp', (im) => {
    // A curled body, pink, with a fan tail and long feelers.
    for (const [x, y] of [
      [3, 8],
      [4, 8],
      [5, 8],
      [6, 7],
      [7, 6],
      [7, 5],
      [6, 4],
      [5, 4],
    ] as const) {
      im.rect(x, y, x + 1, y + 1, ROSE[2]);
    }
    im.rect(2, 9, 3, 10, ROSE[1]);
    im.set(4, 3, ROSE[3]);
    im.set(3, 2, ROSE[3]);
    im.set(5, 5, 0);
  }),
  icon('fish_octopus', (im) => {
    im.rect(4, 1, 8, 5, VIOLET[2]);
    im.rect(3, 3, 9, 5, VIOLET[2]);
    im.rect(5, 1, 6, 2, VIOLET[3]);
    im.set(5, 4, CREAM[3]);
    im.set(8, 4, CREAM[3]);
    for (const x of [3, 4, 5, 6, 7, 8, 9]) {
      im.set(x, 6, VIOLET[1]);
      im.set(x + (x % 2 ? 1 : -1), 7, VIOLET[1]);
      im.set(x, 8 + (x % 2), VIOLET[1]);
    }
  }),
  icon('fish_tuna', (im) => {
    // A torpedo, dark blue on top and silver below, with a sickle tail.
    im.rect(1, 5, 9, 7, STEEL[2]);
    im.rect(2, 4, 8, 4, WATER[1]);
    im.rect(3, 3, 7, 3, WATER[1]);
    im.rect(2, 8, 8, 8, STEEL[3]);
    im.rect(10, 3, 11, 4, WATER[1]);
    im.rect(10, 8, 11, 9, WATER[1]);
    im.set(10, 6, WATER[1]);
    im.set(2, 5, 0);
    im.rect(5, 6, 5, 7, FIRE[3]);
  }),
  icon('fish_swordfish', (im) => {
    im.rect(4, 5, 10, 7, STEEL[1]);
    im.rect(5, 4, 9, 4, WATER[2]);
    im.rect(7, 2, 8, 3, WATER[1]);
    im.rect(5, 8, 9, 8, STEEL[3]);
    im.rect(0, 6, 3, 6, STEEL[3]);
    im.set(11, 4, WATER[1]);
    im.set(11, 8, WATER[1]);
    im.set(4, 5, 0);
  }),
  icon('fish_pufferfish', (im) => {
    disc(im, 6, 6, 4, LEAF);
    im.rect(4, 8, 8, 9, CREAM[3]);
    for (const [x, y] of [
      [2, 6],
      [6, 1],
      [10, 6],
      [3, 3],
      [9, 3],
      [3, 9],
      [9, 9],
    ] as const)
      im.set(x, y, GOLD[3]);
    im.set(4, 5, 0);
    im.set(8, 5, 0);
    im.set(6, 7, ROSE[2]);
  }),
  icon('fish_moonfish', (im) => {
    // A round, flat pale disc with tall fins above and below, silver-blue.
    disc(im, 6, 6, 4, CREAM);
    im.rect(6, 0, 7, 2, STEEL[2]);
    im.rect(6, 10, 7, 11, STEEL[2]);
    im.rect(4, 4, 8, 7, STEEL[3]);
    im.set(4, 5, 0);
    im.set(10, 6, STEEL[1]);
  }),
  icon('fish_sunfish', (im) => {
    // The same flat disc, grey and wide, with a stub tail and a pale belly.
    im.rect(1, 3, 10, 8, STONE[2]);
    im.rect(3, 2, 8, 2, STONE[1]);
    im.rect(2, 9, 9, 9, STONE[1]);
    im.rect(10, 4, 11, 7, STONE[3]);
    im.rect(3, 6, 8, 8, CREAM[3]);
    im.set(2, 5, 0);
    im.rect(5, 0, 6, 1, STONE[1]);
  }),
  icon('ballast_barrel', (im) => {
    // A squat cask: pale staves, two dark hoops and a flat lid.
    im.rect(2, 2, 9, 10, WOOD[2]);
    im.rect(1, 4, 10, 8, WOOD[2]);
    im.rect(2, 2, 3, 10, WOOD[3]);
    im.rect(8, 3, 9, 10, WOOD[1]);
    im.rect(1, 4, 10, 4, STEEL[1]);
    im.rect(1, 8, 10, 8, STEEL[1]);
    im.rect(4, 1, 7, 1, WOOD[3]);
  }),
  icon('old_brine', (im) => {
    // A long dark flank with a gold belly and a barnacled crest, a great eye and a battered tail.
    im.rect(0, 4, 9, 7, STEEL[0]);
    im.rect(1, 3, 8, 3, STEEL[1]);
    im.rect(1, 8, 8, 8, GOLD[3]);
    im.rect(10, 2, 11, 9, STEEL[1]);
    for (const x of [2, 4, 6, 8]) im.set(x, 2, CREAM[3]);
    im.rect(3, 5, 7, 5, CREAM[2]);
    im.set(1, 5, GOLD[2]);
    im.set(0, 8, CREAM[3]);
  }),
  // Ironvale's fish (POW-M8-08 part A).
  icon('fish_char', (im) => {
    // A deep-bellied char, head down: olive back, a wide red belly, pale spots, a square tail.
    im.rect(2, 3, 8, 4, LEAF[1]);
    im.rect(1, 5, 9, 6, LEAF[2]);
    im.rect(2, 7, 8, 9, FIRE[2]);
    im.rect(3, 10, 7, 10, FIRE[1]);
    im.rect(10, 3, 11, 9, LEAF[1]);
    for (const [x, y] of [
      [3, 4],
      [5, 5],
      [7, 4],
      [8, 6],
    ] as const)
      im.set(x, y, CREAM[3]);
    im.set(2, 5, 0);
  }),
  icon('fish_cave', (im) => {
    // Small, pale and eyeless: a smooth body with no dark eye and a faint pink gill.
    im.rect(3, 5, 8, 6, CREAM[3]);
    im.rect(4, 4, 7, 4, CREAM[2]);
    im.rect(4, 7, 7, 7, CREAM[2]);
    im.set(2, 5, CREAM[2]);
    im.rect(9, 4, 9, 7, CREAM[1]);
    im.set(4, 6, ROSE[2]);
  }),
  icon('fish_stonefish', (im) => {
    // A squat grey body knobbled like a stream bed, with a broad flat head.
    fishShape(im, STONE, STONE[3]);
    for (const [x, y] of [
      [3, 4],
      [5, 4],
      [7, 5],
      [6, 7],
    ] as const)
      im.set(x, y, STONE[0]);
    im.rect(1, 5, 2, 7, STONE[2]);
  }),
  icon('fish_mountain_trout', (im) => {
    // A lean trout leaping on the slant: silver, a rose band along the flank, the tail low.
    for (let i = 0; i < 8; i++) {
      im.rect(1 + i, 7 - Math.floor(i / 2), 2 + i, 8 - Math.floor(i / 2), METAL[2]);
      im.set(1 + i, 9 - Math.floor(i / 2), CREAM[3]);
      im.set(2 + i, 7 - Math.floor(i / 2), ROSE[2]);
    }
    im.rect(9, 1, 11, 2, METAL[1]);
    im.rect(0, 9, 1, 10, METAL[1]);
    im.set(9, 4, 0);
  }),
  icon('fish_ice_perch', (im) => {
    // A humped perch, pale ice blue, with dark bars and a tall row of fin spines.
    im.rect(3, 4, 8, 8, WATER[3]);
    im.rect(2, 6, 9, 8, WATER[2]);
    im.rect(3, 9, 8, 9, CREAM[3]);
    for (const x of [3, 5, 7]) im.rect(x, 4, x, 8, WATER[0]);
    for (const x of [3, 4, 5, 6, 7]) im.set(x, x % 2 === 0 ? 1 : 2, WATER[1]);
    im.rect(3, 3, 7, 3, WATER[1]);
    im.rect(10, 5, 11, 9, WATER[1]);
    im.set(2, 6, 0);
  }),
  icon('fish_ember_carp', (im) => {
    // A round carp, nearly a disc, ember orange over a gold belly, with long barbels.
    im.rect(3, 2, 7, 9, FIRE[2]);
    im.rect(2, 3, 8, 8, FIRE[2]);
    im.rect(3, 7, 7, 9, GOLD[3]);
    im.rect(4, 1, 6, 1, FIRE[1]);
    im.rect(9, 4, 10, 7, FIRE[1]);
    im.rect(11, 3, 11, 8, FIRE[1]);
    im.set(0, 7, GOLD[1]);
    im.set(1, 8, GOLD[1]);
    im.set(3, 4, 0);
  }),
  icon('fish_sulfur_eel', (im) => {
    // A long yellow eel curled across the tile, a dark line down its back.
    im.rect(1, 6, 10, 7, GOLD[2]);
    im.rect(2, 5, 9, 5, GOLD[1]);
    im.rect(2, 8, 9, 8, GOLD[3]);
    im.rect(10, 4, 11, 5, GOLD[2]);
    im.rect(2, 6, 9, 6, LEATHER[1]);
    im.set(1, 6, 0);
  }),
  icon('furnace_koi', (im) => {
    // A great gold and red koi, its flank patched like a forge mouth, with a long flowing tail.
    im.rect(0, 4, 8, 7, GOLD[2]);
    im.rect(1, 3, 7, 3, GOLD[3]);
    im.rect(1, 8, 7, 8, CREAM[3]);
    im.rect(3, 4, 5, 6, FIRE[2]);
    im.rect(6, 5, 7, 6, FIRE[1]);
    im.rect(9, 2, 11, 9, GOLD[1]);
    im.rect(10, 4, 11, 7, FIRE[2]);
    im.set(1, 5, 0);
  }),
  // Whisperwood's fish (POW-M8-09 part C).
  icon('fish_fog_trout', (im) => {
    // A long slim trout on a slant, nose up and right, misted grey with pale dots.
    for (let i = 0; i < 8; i++) {
      im.rect(1 + i, 9 - i, 2 + i, 10 - i, STONE[2]);
      im.set(1 + i, 11 - i, STONE[3]);
    }
    im.rect(0, 10, 1, 11, STONE[1]);
    for (const [x, y] of [
      [3, 8],
      [5, 6],
      [7, 4],
    ] as const)
      im.set(x, y, CREAM[3]);
    im.set(9, 2, 0);
  }),
  icon('fish_grayling', (im) => {
    // Silver, nose down, with its tall sail of a back fin spread to one side, violet-spotted.
    im.rect(5, 2, 7, 10, METAL[2]);
    im.rect(6, 3, 7, 9, METAL[3]);
    im.rect(1, 3, 4, 8, VIOLET[2]);
    for (const [x, y] of [
      [2, 4],
      [3, 6],
      [2, 7],
    ] as const)
      im.set(x, y, VIOLET[3]);
    im.rect(4, 0, 8, 1, METAL[1]);
    im.set(6, 10, 0);
  }),
  icon('fish_glass_minnow', (im) => {
    // Three tiny clear minnows in a row, each a spine and an eye.
    for (const [x, y] of [
      [1, 2],
      [5, 6],
      [2, 9],
    ] as const) {
      im.rect(x, y, x + 4, y, WATER[3]);
      im.rect(x + 1, y + 1, x + 3, y + 1, WATER[1]);
      im.set(x + 5, y, WATER[2]);
      im.set(x, y, 0);
    }
  }),
  icon('fish_root_carp', (im) => {
    // A round brown carp, near as tall as it is long, tail to the left, whiskers trailing.
    im.rect(3, 2, 9, 9, WOOD[2]);
    im.rect(4, 1, 8, 10, WOOD[2]);
    im.rect(4, 6, 8, 9, GOLD[3]);
    im.rect(0, 3, 2, 8, WOOD[1]);
    im.set(8, 4, 0);
    im.set(10, 6, WOOD[1]);
    im.set(11, 7, WOOD[1]);
    im.set(10, 8, WOOD[1]);
  }),
  icon('fish_mossback', (im) => {
    // A flat bottom fish seen from above: a wide dark body furred with green moss.
    im.rect(1, 3, 10, 8, STONE[1]);
    im.rect(2, 2, 9, 9, STONE[1]);
    for (const [x, y] of [
      [2, 4],
      [4, 3],
      [6, 5],
      [8, 3],
      [3, 7],
      [7, 8],
      [9, 6],
    ] as const)
      im.rect(x, y, x + 1, y, LEAF[2]);
    im.rect(10, 1, 11, 2, STONE[2]);
    im.rect(10, 9, 11, 10, STONE[2]);
  }),
  icon('fish_lantern', (im) => {
    // A dark fish with a green glow behind the eye.
    fishShape(im, VIOLET, VIOLET[3]);
    im.set(2, 5, LEAF[3]);
    im.set(3, 5, LEAF[2]);
  }),
  icon('fish_shadow_pike', (im) => {
    // Long and dark, with a pale belly line and a pointed snout.
    im.rect(0, 5, 9, 6, STONE[1]);
    im.rect(2, 4, 8, 4, STONE[0]);
    im.rect(2, 7, 8, 7, CREAM[2]);
    im.rect(10, 4, 11, 7, STONE[0]);
    im.set(1, 5, CREAM[3]);
  }),
  icon('fogking', (im) => {
    // A great silver fish with a grey heron crest and a long tail.
    im.rect(0, 4, 8, 7, METAL[2]);
    im.rect(1, 3, 7, 3, METAL[3]);
    im.rect(1, 8, 7, 8, CREAM[3]);
    im.rect(3, 1, 6, 2, STONE[2]);
    im.set(4, 0, STONE[3]);
    im.rect(9, 2, 11, 9, METAL[1]);
    im.rect(10, 4, 11, 7, STONE[2]);
    im.set(1, 5, 0);
  }),
  icon('old_gnarl', (im) => {
    im.rect(0, 4, 9, 7, STONE[2]);
    im.rect(1, 3, 8, 3, STONE[1]);
    im.rect(1, 8, 8, 8, GOLD[3]);
    im.rect(10, 3, 11, 9, STONE[1]);
    im.rect(3, 5, 7, 5, CREAM[3]);
    im.rect(6, 1, 7, 2, STONE[1]);
    im.set(1, 5, GOLD[2]);
    im.set(0, 8, CREAM[3]);
  }),
  // Gathering nodes as they stand in the world.
  icon('node_vein_copper', (im) => {
    im.rect(1, 3, 10, 10, STONE[1]);
    im.rect(2, 2, 9, 3, STONE[2]);
    im.rect(1, 3, 3, 8, STONE[2]);
    for (const [x, y] of [
      [4, 5],
      [7, 4],
      [6, 8],
      [3, 8],
    ] as const)
      im.rect(x, y, x + 1, y + 1, COPPER[2]);
    im.set(4, 5, COPPER[3]);
  }),
  icon('node_vein_iron', (im) => {
    im.rect(1, 3, 10, 10, STONE[1]);
    im.rect(2, 2, 9, 3, STONE[2]);
    im.rect(1, 3, 3, 8, STONE[2]);
    for (const [x, y] of [
      [4, 5],
      [7, 4],
      [6, 8],
      [3, 8],
    ] as const)
      im.rect(x, y, x + 1, y + 1, RUST[2]);
    im.set(7, 4, STEEL[2]);
  }),
  // Tier 3 and 4 veins, seams and vents (POW-M8-09 part A).
  ...(
    [
      ['node_vein_cobalt', COBALT],
      ['node_vein_deepiron', VIOLET],
    ] as const
  ).map(([n, c]) =>
    icon(n, (im) => {
      im.rect(1, 3, 10, 10, STONE[1]);
      im.rect(2, 2, 9, 3, STONE[2]);
      im.rect(1, 3, 3, 8, STONE[2]);
      line(im, 3, 9, 9, 3, c[2]);
      line(im, 4, 9, 10, 3, c[1]);
      im.set(6, 6, c[3]);
    }),
  ),
  icon('node_seam_coal', (im) => {
    im.rect(1, 3, 10, 10, STONE[2]);
    im.rect(2, 2, 9, 3, STONE[3]);
    im.rect(1, 5, 10, 6, 1);
    im.rect(1, 8, 10, 8, 16);
  }),
  icon('node_vent_ember', (im) => {
    im.rect(1, 5, 10, 10, STONE[1]);
    im.rect(2, 4, 9, 5, STONE[2]);
    im.rect(4, 5, 7, 7, FIRE[1]);
    im.rect(5, 5, 6, 6, FIRE[3]);
    im.set(5, 2, STONE[3]);
    im.set(6, 1, STONE[3]);
  }),
  icon('node_vein_spent', (im) => {
    im.rect(1, 5, 10, 10, STONE[1]);
    im.rect(2, 4, 9, 5, STONE[2]);
    im.rect(1, 5, 3, 9, STONE[2]);
    im.set(5, 7, STONE[0]);
  }),
  icon('node_oak', (im) => {
    disc(im, 6, 4, 4, LEAF);
    im.rect(5, 8, 6, 11, WOOD[1]);
    im.rect(5, 8, 5, 11, WOOD[2]);
  }),
  icon('node_ash', (im) => {
    disc(im, 6, 4, 4, [LEAF[0], LEAF[2], LEAF[3], GOLD[3]]);
    im.rect(5, 8, 6, 11, STONE[2]);
    im.rect(5, 8, 5, 11, STONE[3]);
  }),
  icon('node_stump', (im) => {
    im.rect(3, 7, 8, 10, WOOD[1]);
    im.rect(3, 6, 8, 7, WOOD[3]);
    im.rect(5, 6, 6, 6, WOOD[2]);
  }),
  icon('node_fish', (im) => {
    im.rect(1, 3, 10, 9, WATER[1]);
    im.rect(2, 4, 9, 8, WATER[2]);
    im.rect(4, 5, 7, 6, WATER[3]);
    im.rect(8, 2, 9, 3, STONE[3]);
  }),
  icon('node_fish_spent', (im) => {
    im.rect(1, 3, 10, 9, WATER[1]);
    im.rect(2, 4, 9, 8, WATER[1]);
    im.rect(3, 6, 8, 6, WATER[2]);
  }),
  icon('maul_oak', (im) => {
    line(im, 3, 10, 8, 4, WOOD[2]);
    line(im, 4, 10, 9, 4, WOOD[1]);
    im.rect(6, 1, 10, 4, METAL[2]);
    im.rect(6, 1, 10, 1, METAL[3]);
    im.rect(6, 4, 10, 4, METAL[1]);
  }),
  icon('bow_short', (im) => {
    line(im, 4, 1, 8, 5, WOOD[2]);
    line(im, 8, 5, 4, 10, WOOD[2]);
    line(im, 5, 1, 9, 5, WOOD[3]);
    line(im, 4, 1, 4, 10, CREAM[3]);
  }),
  icon('maul_iron', (im) => {
    line(im, 3, 10, 8, 4, WOOD[2]);
    line(im, 4, 10, 9, 4, WOOD[1]);
    im.rect(5, 0, 11, 4, STEEL[2]);
    im.rect(5, 0, 11, 0, STEEL[3]);
    im.rect(5, 4, 11, 4, STEEL[1]);
  }),
  icon('bow_long', (im) => {
    line(im, 5, 0, 9, 5, WOOD[2]);
    line(im, 9, 5, 5, 11, WOOD[2]);
    line(im, 6, 0, 10, 5, WOOD[3]);
    line(im, 5, 0, 5, 11, CREAM[3]);
  }),
  icon('wraps_leather', (im) => {
    im.rect(2, 4, 9, 8, LEATHER[2]);
    im.rect(2, 4, 9, 5, LEATHER[3]);
    im.rect(2, 8, 9, 8, LEATHER[1]);
    im.rect(4, 4, 4, 8, LEATHER[0]);
    im.rect(7, 4, 7, 8, LEATHER[0]);
    im.rect(9, 9, 10, 10, LEATHER[1]);
  }),
  icon('wraps_cloth', (im) => {
    im.rect(2, 4, 9, 8, CREAM[2]);
    im.rect(2, 4, 9, 5, CREAM[3]);
    im.rect(2, 8, 9, 8, CREAM[1]);
    im.rect(4, 4, 4, 8, CREAM[0]);
    im.rect(7, 4, 7, 8, CREAM[0]);
    im.rect(9, 9, 10, 10, CREAM[1]);
  }),
  shield('shield_iron', STONE, METAL),
  shield('shield_tower', METAL, STEEL),
  trousers('trousers_wool', CREAM),
  hood('hood_silk', SILK),
  tunic('robe_silk', SILK),
  skirt('skirt_silk', SILK),
  hood('cap_leather', GOLD),
  tunic('jerkin_leather', GOLD, false),
  trousers('chaps_leather', GOLD),
  hood('hood_hide', WOOD),
  trousers('chaps_hide', WOOD),
  helm('coif_mail', COPPER),
  mail('hauberk_mail', COPPER),
  trousers('greaves_mail', COPPER),
  helm('helm_iron', METAL, true),
  mail('cuirass_iron', METAL),
  trousers('greaves_iron', METAL),
  ring('ring_silver', STEEL, WATER),
  amulet('amulet_bone', WOOD, CREAM),
  charm('charm_sun', GOLD),
  belt('belt_leather', LEATHER),
  ring('band_iron', METAL, STONE),
  pick('pick_copper', COPPER),
  pick('pick_iron', METAL),
  axe('axe_copper', COPPER),
  axe('axe_iron', METAL),
  sickle('sickle_copper', COPPER),
  sickle('sickle_iron', METAL),
  rod('rod_ash', WOOD),
  rod('rod_yew', GOLD),
  hammer('hammer_copper', COPPER),
  hammer('hammer_iron', METAL),
  berries('nightshade', VIOLET),
  mushroom('glowcap', WATER),
  fiber('hide_rough', WOOD),
  fiber('leather_strip', LEATHER),
  cloth('leather', LEATHER),
  ore('copper_ore', COPPER),
  ore('iron_ore', RUST),
  ore('coal', [0, 0, 1, 1]),
  ingot('copper_ingot', COPPER),
  ingot('iron_ingot', METAL),
  gem('quartz', CREAM),
  log('oak_log', WOOD, GOLD),
  log('ash_log', STONE, CREAM),
  plank('oak_plank', WOOD),
  plank('ash_plank', CREAM),
  fiber('flax_fiber', GOLD),
  fiber('wool_tuft', CREAM),
  cloth('linen_cloth', CREAM),
  cloth('wool_cloth', STONE),
  cloth('silk_cloth', SILK),
  // The boatwright's stores (POW-M8-05 part B).
  dust('pitch', [0, 0, 1, 1]),
  plank('tarred_plank', STONE),
  fiber('rope', LEATHER),
  cloth('sail_canvas', GOLD),
  dust('clay', STONE),
  dust('salt', CREAM),
  dust('spark_dust', FIRE),
  bottle('dew_vial', WATER),
  orb('essence_ember', FIRE),
  orb('essence_tide', WATER),
  orb('essence_gale', CREAM),
  orb('essence_stone', STONE),
  // Tier 3 and 4 gear (design/14 section 3, POW-M8-09 part A). The common line recolors its
  // family's shape (a tier variant); each finer piece has a shape of its own.
  swordGuarded('sword_cobalt', COBALT, GOLD),
  swordGuarded('sword_deepiron', DEEPIRON, ROSE),
  icon('cutlass', (im) => {
    for (const [x, y] of [
      [9, 1],
      [9, 2],
      [8, 3],
      [8, 4],
      [7, 5],
      [6, 6],
      [5, 7],
    ] as const) {
      im.set(x, y, COBALT[3]);
      im.set(x + 1, y + 1, COBALT[2]);
    }
    im.rect(2, 7, 6, 7, GOLD[2]);
    line(im, 4, 8, 2, 10, SHARK[1]);
    im.set(3, 8, GOLD[3]);
  }),
  icon('oathblade', (im) => {
    line(im, 11, 0, 4, 7, DEEPIRON[3]);
    line(im, 11, 1, 5, 7, DEEPIRON[2]);
    line(im, 10, 0, 4, 6, DEEPIRON[1]);
    line(im, 2, 5, 6, 9, GOLD[2]);
    line(im, 4, 8, 2, 10, WOOD[1]);
    disc(im, 1, 10, 1, GARNET);
  }),
  maulIcon('maul_cobalt', PINE, COBALT),
  maulIcon('maul_deepiron', LARCH, DEEPIRON),
  icon('maul_anchor', (im) => {
    line(im, 2, 10, 6, 6, WOOD[2]);
    im.rect(6, 0, 7, 7, METAL[2]);
    im.rect(4, 1, 9, 1, METAL[3]);
    line(im, 3, 5, 6, 8, METAL[1]);
    line(im, 10, 5, 7, 8, METAL[1]);
    im.set(3, 4, METAL[3]);
    im.set(10, 4, METAL[3]);
    line(im, 1, 11, 4, 7, CREAM[2]);
  }),
  icon('maul_forge', (im) => {
    line(im, 2, 11, 7, 5, LARCH[1]);
    im.rect(4, 0, 11, 5, DEEPIRON[2]);
    im.rect(4, 0, 11, 0, DEEPIRON[3]);
    im.rect(4, 2, 11, 2, GOLD[2]);
    im.rect(4, 4, 11, 4, GOLD[2]);
    im.rect(4, 5, 11, 5, DEEPIRON[1]);
  }),
  spear('spear_cobalt', PINE, COBALT),
  spear('spear_deepiron', LARCH, DEEPIRON),
  icon('harpoon', (im) => {
    line(im, 1, 11, 8, 4, PINE[2]);
    line(im, 2, 11, 9, 4, PINE[3]);
    im.rect(8, 1, 10, 3, COBALT[3]);
    im.set(11, 0, COBALT[3]);
    im.set(7, 2, COBALT[2]);
    im.set(10, 5, COBALT[2]);
    for (const [x, y] of [
      [3, 7],
      [4, 8],
      [5, 7],
      [6, 8],
      [2, 8],
      [3, 9],
      [4, 10],
      [1, 9],
    ] as const)
      im.set(x, y, CREAM[3]);
  }),
  icon('halberd', (im) => {
    line(im, 1, 11, 9, 3, LARCH[2]);
    line(im, 2, 11, 10, 3, LARCH[1]);
    im.rect(10, 0, 11, 2, DEEPIRON[3]);
    im.rect(5, 1, 8, 5, DEEPIRON[2]);
    im.rect(5, 1, 6, 5, DEEPIRON[3]);
    im.set(4, 2, DEEPIRON[1]);
    im.set(4, 4, DEEPIRON[1]);
  }),
  bowIcon('bow_black_pine', PINE, CREAM[2]),
  bowIcon('bow_larch', LARCH, ROSE[3]),
  icon('bow_recurve', (im) => {
    line(im, 6, 1, 9, 5, PINE[2]);
    line(im, 9, 6, 6, 10, PINE[2]);
    im.set(5, 0, SHARK[2]);
    im.set(4, 1, SHARK[2]);
    im.set(5, 11, SHARK[2]);
    im.set(4, 10, SHARK[2]);
    line(im, 5, 1, 5, 10, CREAM[3]);
    im.rect(9, 5, 10, 6, SHARK[1]);
  }),
  icon('bow_horn', (im) => {
    line(im, 4, 2, 8, 5, CREAM[3]);
    line(im, 8, 6, 4, 9, CREAM[3]);
    line(im, 5, 2, 9, 5, LARCH[1]);
    line(im, 9, 6, 5, 9, LARCH[1]);
    im.rect(8, 5, 10, 6, [32, 33, 34, 35][1] as number);
    line(im, 4, 2, 4, 9, 2);
  }),
  wrapsIcon('wraps_sharkskin', SHARK),
  wrapsIcon('wraps_heavy', [32, 33, 34, 35]),
  icon('knuckle_bands', (im) => {
    im.rect(1, 3, 10, 9, SHARK[2]);
    im.rect(1, 3, 10, 4, SHARK[3]);
    for (const x of [2, 5, 8]) {
      im.rect(x, 2, x + 1, 5, COBALT[2]);
      im.set(x, 2, COBALT[3]);
    }
  }),
  icon('cestus_deepiron', (im) => {
    im.rect(2, 5, 9, 10, [32, 33, 34, 35][2] as number);
    im.rect(1, 1, 10, 5, DEEPIRON[2]);
    im.rect(1, 1, 10, 1, DEEPIRON[3]);
    for (const x of [2, 5, 8]) im.set(x, 3, GOLD[3]);
  }),
  // Shields.
  shield('buckler_cobalt', COBALT, PINE),
  shield('shield_kite', PINE, COBALT),
  shield('shield_deepiron', [32, 33, 34, 35], DEEPIRON),
  icon('shield_wall', (im) => {
    im.rect(2, 0, 9, 11, LARCH[2]);
    im.rect(2, 0, 3, 11, LARCH[3]);
    im.rect(2, 2, 9, 2, DEEPIRON[2]);
    im.rect(2, 9, 9, 9, DEEPIRON[2]);
    disc(im, 6, 5, 1, DEEPIRON);
  }),
  // Caster cloth, light leather, heavy metal.
  hood('hood_sailcloth', CREAM),
  tunic('robe_sailcloth', CREAM),
  skirt('skirt_sailcloth', CREAM),
  hood('hood_heat', FIRE),
  tunic('robe_heat', FIRE),
  skirt('skirt_heat', FIRE),
  hood('cap_sharkskin', SHARK),
  tunic('jerkin_sharkskin', SHARK, false),
  trousers('chaps_sharkskin', SHARK),
  hood('cap_heavy', [32, 33, 34, 35]),
  tunic('jerkin_heavy', [32, 33, 34, 35], false),
  trousers('chaps_heavy', [32, 33, 34, 35]),
  helm('helm_cobalt', COBALT, true),
  mail('cuirass_cobalt', COBALT),
  trousers('greaves_cobalt', COBALT),
  helm('helm_deepiron', DEEPIRON, true),
  mail('cuirass_deepiron', DEEPIRON),
  trousers('greaves_deepiron', DEEPIRON),
  // Accessories.
  icon('ring_pearl', (im) => {
    disc(im, 6, 7, 3, COBALT);
    disc(im, 6, 7, 1, [0, 0, 0, 0]);
    im.set(6, 7, null);
    disc(im, 6, 3, 2, [2, 39, 3, 3]);
  }),
  charm('charm_sea_glass', LEAF),
  icon('belt_rope', (im) => {
    for (let x = 1; x <= 10; x++) im.set(x, 5 + (x % 2), CREAM[x % 2 === 0 ? 3 : 2]);
    for (let x = 1; x <= 10; x++) im.set(x, 6 - (x % 2), CREAM[1]);
    im.rect(4, 4, 7, 7, SHARK[2]);
    line(im, 8, 7, 10, 10, CREAM[2]);
  }),
  ring('ring_garnet', GOLD, GARNET),
  amulet('amulet_fire_opal', GOLD, OPAL),
  icon('band_rivet', (im) => {
    im.rect(0, 4, 11, 7, 33);
    im.rect(0, 4, 11, 4, 34);
    for (const x of [1, 4, 7, 10]) im.set(x, 6, DEEPIRON[3]);
  }),
  // Tools.
  pick('pick_cobalt', COBALT, PINE),
  pick('pick_deepiron', DEEPIRON, LARCH),
  axe('axe_cobalt', COBALT),
  axe('axe_deepiron', DEEPIRON),
  sickle('sickle_cobalt', COBALT, PINE),
  sickle('sickle_deepiron', DEEPIRON, LARCH),
  rod('rod_black_pine', PINE),
  rod('rod_larch', LARCH),
  hammer('hammer_cobalt', COBALT),
  hammer('hammer_deepiron', DEEPIRON),
  icon('lantern_guarded', (im) => {
    im.rect(5, 0, 6, 1, COBALT[2]);
    im.rect(2, 2, 9, 2, COBALT[1]);
    im.rect(2, 3, 9, 9, LEAF[3]);
    im.rect(4, 4, 7, 8, FIRE[3]);
    im.rect(2, 3, 2, 9, COBALT[2]);
    im.rect(9, 3, 9, 9, COBALT[2]);
    im.rect(2, 10, 9, 11, COBALT[1]);
  }),
  icon('climbing_pick', (im) => {
    line(im, 2, 11, 7, 4, LARCH[2]);
    line(im, 4, 2, 11, 5, DEEPIRON[2]);
    line(im, 4, 1, 10, 4, DEEPIRON[3]);
    line(im, 0, 7, 2, 11, CREAM[3]);
    im.set(1, 6, CREAM[3]);
  }),
  // Tier 3 and 4 potions (design/14 section 4): a banded jug at tier 3, a cut decanter at tier 4.
  ...(
    [
      ['potion_health_l', FIRE],
      ['potion_stamina_l', LEAF],
      ['potion_focus_l', WATER],
      ['potion_ward_l', STONE],
      ['potion_clarity_l', VIOLET],
    ] as const
  ).map(([n, c]) =>
    icon(n, (im) => {
      im.rect(5, 0, 6, 0, WOOD[2]);
      im.rect(5, 1, 6, 3, c[3]);
      im.rect(2, 4, 9, 10, c[2]);
      im.rect(2, 4, 9, 4, c[3]);
      im.rect(2, 10, 9, 10, c[1]);
      im.rect(2, 7, 9, 7, WOOD[2]);
      im.set(10, 5, METAL[2]);
      im.set(11, 6, METAL[2]);
      im.set(10, 8, METAL[2]);
      im.set(11, 7, METAL[2]);
    }),
  ),
  ...(
    [
      ['potion_health_xl', FIRE],
      ['potion_stamina_xl', LEAF],
      ['potion_focus_xl', WATER],
      ['potion_ward_xl', STONE],
      ['potion_vigor_xl', GOLD],
    ] as const
  ).map(([n, c]) =>
    icon(n, (im) => {
      im.rect(5, 0, 6, 1, GOLD[3]);
      im.rect(4, 2, 7, 2, METAL[3]);
      for (let y = 3; y <= 10; y++) {
        const half = y <= 6 ? y - 1 : 12 - y;
        im.rect(6 - half, y, 5 + half, y, c[2]);
        im.set(6 - half, y, c[3]);
        im.set(5 + half, y, c[1]);
      }
    }),
  ),
  icon('burn_salve', (im) => {
    im.rect(1, 4, 10, 5, GOLD[3]);
    im.rect(1, 6, 10, 9, WATER[2]);
    im.rect(1, 6, 10, 6, WATER[3]);
    im.rect(1, 9, 10, 9, WATER[1]);
    im.set(4, 7, FIRE[2]);
    im.set(7, 8, FIRE[2]);
  }),
  // Tier 3 and 4 materials (design/14 section 2, POW-M8-09 part A).
  chunkOre('cobalt_ore', STONE, COBALT),
  chunkOre('deepiron_ore', [16, 28, 17, 29], VIOLET, true),
  ingot('cobalt_ingot', COBALT),
  ingot('deepiron_ingot', DEEPIRON),
  dust('sea_coal', [16, 16, 17, 28]),
  icon('ember_coal', (im) => {
    disc(im, 4, 7, 3, [1, 1, 16, 17]);
    disc(im, 8, 6, 3, [1, 1, 16, 17]);
    im.set(4, 7, FIRE[2]);
    im.set(5, 8, FIRE[1]);
    im.set(8, 5, FIRE[3]);
    im.set(9, 6, FIRE[2]);
    im.set(7, 7, FIRE[1]);
  }),
  log('black_pine_log', PINE, GOLD),
  log('larch_log', LARCH, CREAM),
  plank('black_pine_plank', PINE),
  plank('larch_plank', GARNET),
  bottle('pine_resin', GOLD, false),
  fiber('sharkskin', SHARK),
  cloth('sharkskin_leather', SHARK),
  fiber('bear_hide', [32, 33, 34, 35]),
  cloth('heavy_leather', [32, 33, 34, 35]),
  fiber('hemp', [8, 9, 10, 44]),
  fiber('spring_wool', ROSE),
  cloth('heat_cloth', FIRE),
  gem('sea_glass', LEAF),
  gem('garnet', GARNET),
  gem('fire_opal', OPAL),
  orb('pearl', [2, 39, 3, 3]),
  icon('rivets', (im) => {
    for (const [x, y] of [
      [2, 3],
      [6, 2],
      [3, 7],
      [8, 6],
    ] as const) {
      im.rect(x, y, x + 2, y, DEEPIRON[3]);
      im.rect(x + 1, y + 1, x + 1, y + 3, DEEPIRON[1]);
    }
  }),
  icon('brass_fittings', (im) => {
    im.rect(1, 2, 5, 9, GOLD[2]);
    im.rect(1, 2, 5, 2, GOLD[3]);
    im.set(3, 4, GOLD[0]);
    im.set(3, 7, GOLD[0]);
    disc(im, 8, 4, 2, BRONZE);
    im.set(8, 4, null);
    disc(im, 9, 9, 1, GOLD);
  }),
  ...(['ember', 'tide', 'gale', 'stone'] as const).flatMap((e, k) => {
    const c = [FIRE, WATER, CREAM, STONE][k] as Ramp;
    return [deepEssence(`essence_${e}_deep`, c), trueEssence(`essence_${e}_true`, c)];
  }),
  icon('roast_meat', (im) => {
    disc(im, 6, 6, 3, WOOD);
    im.rect(3, 5, 8, 7, WOOD[2]);
    im.rect(4, 4, 5, 4, GOLD[3]);
    line(im, 8, 8, 10, 10, CREAM[3]);
    im.set(9, 10, CREAM[3]);
  }),
  bowl('mushroom_soup', WOOD),
  bowl('sunwort_porridge', GOLD),
  icon('trail_biscuit', (im) => {
    im.rect(2, 3, 9, 8, GOLD[2]);
    im.rect(2, 3, 9, 3, GOLD[3]);
    im.rect(2, 8, 9, 8, GOLD[1]);
    im.set(4, 5, GOLD[1]);
    im.set(7, 6, GOLD[1]);
    im.set(5, 7, GOLD[1]);
  }),
  fish('fish_baked', GOLD),
  icon('spiced_cider', (im) => {
    im.rect(3, 3, 8, 9, WOOD[2]);
    im.rect(3, 3, 4, 9, WOOD[3]);
    im.rect(4, 4, 7, 5, FIRE[2]);
    im.rect(9, 4, 10, 7, WOOD[2]);
    im.rect(9, 5, 9, 6, null);
    im.set(5, 1, STONE[3]);
  }),
  pie('apple_tart', GOLD, FIRE),
  bottle('potion_health_s', ROSE),
  bottle('potion_health_m', FIRE),
  bottle('potion_stamina', LEAF),
  bottle('potion_focus', WATER),
  flask('potion_swift', GOLD),
  flask('potion_ward', STONE),
  flask('potion_clarity', VIOLET),
  flask('potion_vigor', FIRE),
  // Crafting II (M3-14).
  bottle('potion_stamina_m', LEAF),
  bottle('potion_focus_m', WATER),
  flask('antidote', LEAF),
  flask('warming_draught', ROSE),
  flask('fire_salve', FIRE),
  flask('oil_keenness', GOLD),
  icon('rags', (im) => {
    im.rect(2, 4, 9, 8, STONE[1]);
    im.rect(1, 6, 3, 9, STONE[2]);
    im.rect(8, 3, 10, 5, STONE[2]);
    im.set(5, 6, STONE[3]);
  }),
  icon('sludge', (im) => {
    im.rect(2, 7, 9, 9, LEAF[0]);
    im.rect(3, 5, 8, 7, LEAF[1]);
    im.set(4, 4, LEAF[2]);
    im.set(7, 3, LEAF[2]);
  }),
  icon('rune_dust', (im) => {
    for (const [x, y] of [
      [3, 4],
      [6, 3],
      [8, 6],
      [4, 8],
      [7, 9],
      [5, 6],
    ] as const)
      im.set(x, y, VIOLET[3]);
    im.rect(2, 9, 9, 9, VIOLET[1]);
  }),
  icon('bright_dust', (im) => {
    im.rect(2, 9, 9, 9, VIOLET[2]);
    im.rect(4, 8, 7, 8, VIOLET[3]);
    for (const [x, y] of [
      [5, 2],
      [5, 6],
      [3, 4],
      [7, 4],
    ] as const)
      im.set(x, y, VIOLET[3]);
    im.rect(4, 4, 6, 4, CREAM[3]);
    im.rect(5, 3, 5, 5, CREAM[3]);
    im.set(9, 7, CREAM[3]);
    im.set(2, 6, CREAM[3]);
  }),
  icon('scrap', (im) => {
    im.rect(2, 5, 6, 9, METAL[1]);
    im.rect(5, 3, 9, 6, METAL[2]);
    im.set(7, 8, METAL[3]);
    im.set(3, 6, METAL[3]);
  }),
  icon('spark_flint', (im) => {
    im.rect(3, 6, 8, 9, STONE[1]);
    im.rect(3, 6, 8, 6, STONE[3]);
    im.rect(5, 2, 6, 5, FIRE[2]);
    im.set(5, 1, FIRE[3]);
    im.set(7, 3, FIRE[3]);
  }),
  icon('water_flask', (im) => {
    im.rect(5, 1, 6, 3, WOOD[2]);
    im.rect(3, 4, 8, 10, WATER[2]);
    im.rect(3, 4, 4, 10, WATER[3]);
    im.rect(7, 5, 8, 10, WATER[1]);
    im.set(5, 7, WATER[3]);
  }),
  icon('smoke_pellet', (im) => {
    disc(im, 6, 8, 2, STONE);
    for (const [x, y] of [
      [5, 5],
      [6, 3],
      [7, 1],
      [4, 2],
      [8, 4],
    ] as const)
      im.set(x, y, STONE[3]);
  }),
  icon('bell_charm', (im) => {
    im.rect(5, 1, 6, 2, METAL[2]);
    im.rect(3, 3, 8, 8, GOLD[2]);
    im.rect(3, 3, 4, 8, GOLD[3]);
    im.rect(2, 8, 9, 9, GOLD[1]);
    im.rect(5, 10, 6, 10, METAL[1]);
  }),
  icon('repair_kit', (im) => {
    im.rect(1, 5, 10, 9, LEATHER[2]);
    im.rect(1, 5, 10, 6, LEATHER[3]);
    im.rect(4, 3, 7, 4, METAL[2]);
    im.rect(5, 6, 6, 8, METAL[3]);
    im.rect(1, 9, 10, 9, LEATHER[0]);
  }),
  icon('golem_frame', (im) => {
    im.rect(2, 2, 9, 9, METAL[2]);
    im.rect(2, 2, 9, 3, METAL[3]);
    im.rect(4, 5, 7, 7, METAL[0]);
    im.set(2, 9, METAL[1]);
    im.set(9, 9, METAL[1]);
  }),
  icon('golem_limbs', (im) => {
    im.rect(1, 1, 3, 6, METAL[2]);
    im.rect(8, 1, 10, 6, METAL[2]);
    im.rect(2, 7, 4, 10, METAL[1]);
    im.rect(7, 7, 9, 10, METAL[1]);
    im.set(2, 3, METAL[3]);
    im.set(9, 3, METAL[3]);
  }),
  icon('golem_core', (im) => {
    im.rect(1, 1, 10, 10, COPPER[1]);
    im.rect(1, 1, 10, 2, COPPER[3]);
    im.rect(3, 3, 8, 8, CREAM[3]);
    im.rect(4, 4, 7, 7, METAL[3]);
    im.rect(0, 5, 0, 6, COPPER[2]);
    im.rect(11, 5, 11, 6, COPPER[2]);
  }),
  icon('snare', (im) => {
    im.rect(2, 8, 9, 9, WOOD[1]);
    for (const [x, y] of [
      [3, 7],
      [4, 6],
      [5, 5],
      [6, 5],
      [7, 6],
      [8, 7],
    ] as const)
      im.set(x, y, CREAM[2]);
    im.rect(5, 9, 6, 10, METAL[2]);
  }),
  icon('grit_pouch', (im) => {
    im.rect(4, 1, 7, 2, LEATHER[2]);
    disc(im, 6, 7, 3, LEATHER);
    im.rect(4, 3, 7, 3, CREAM[3]);
    im.set(5, 7, STONE[3]);
    im.set(7, 6, STONE[3]);
  }),
  icon('lantern', (im) => {
    im.rect(5, 0, 6, 1, METAL[2]);
    im.rect(3, 2, 8, 2, METAL[1]);
    im.rect(3, 3, 8, 8, GOLD[1]);
    im.rect(4, 4, 7, 7, FIRE[3]);
    im.rect(3, 9, 8, 10, METAL[1]);
  }),
  icon('hanging_lantern', (im) => {
    im.rect(5, 0, 6, 2, METAL[1]);
    im.rect(4, 3, 7, 3, METAL[2]);
    im.rect(3, 4, 8, 9, GOLD[1]);
    im.rect(4, 5, 7, 8, FIRE[3]);
    im.rect(5, 6, 6, 7, FIRE[2]);
    im.rect(4, 10, 7, 10, METAL[1]);
  }),
  // The Moth Lantern (POW-M8-10): the hanging lantern's frame round a pale violet light.
  icon('moth_lantern', (im) => {
    im.rect(5, 0, 6, 2, METAL[1]);
    im.rect(4, 3, 7, 3, METAL[2]);
    im.rect(3, 4, 8, 9, SILK[1]);
    im.rect(4, 5, 7, 8, VIOLET[3]);
    im.rect(5, 6, 6, 7, CREAM[3]);
    im.rect(4, 10, 7, 10, METAL[1]);
  }),
  // Mother Agaric's cap (POW-M8-10): a broad spotted mushroom cap.
  icon('agaric_cap', (im) => {
    im.rect(2, 4, 9, 6, RUST[2]);
    im.rect(3, 3, 8, 3, RUST[3]);
    im.rect(1, 7, 10, 7, RUST[1]);
    im.set(4, 4, CREAM[3]);
    im.set(7, 5, CREAM[3]);
    im.set(5, 6, CREAM[3]);
    im.rect(5, 8, 6, 10, CREAM[2]);
  }),
  // The Cold Forge (POW-M8-10): the Cold Hammer's pale head, the lost tongs and the anvil bell.
  // A straight-hafted hammer with a broad pale head and frost on it, unlike the slanted smithing hammers.
  icon('cold_hammer', (im) => {
    im.rect(5, 4, 6, 11, WOOD[2]);
    im.rect(6, 4, 6, 11, WOOD[1]);
    im.rect(1, 1, 10, 4, WATER[2]);
    im.rect(1, 1, 10, 1, WATER[3]);
    im.rect(1, 4, 10, 4, WATER[1]);
    im.set(2, 2, CREAM[3]);
    im.set(8, 3, CREAM[3]);
    im.set(4, 2, CREAM[2]);
  }),
  icon('lost_tongs', (im) => {
    line(im, 2, 10, 7, 3, METAL[2]);
    line(im, 4, 10, 8, 4, METAL[1]);
    im.rect(7, 2, 9, 3, RUST[2]);
    im.rect(8, 4, 10, 5, RUST[1]);
  }),
  icon('anvil_bell', (im) => {
    im.rect(5, 0, 6, 1, METAL[1]);
    im.rect(4, 2, 7, 3, STEEL[2]);
    im.rect(3, 4, 8, 8, STEEL[2]);
    im.rect(3, 4, 4, 7, STEEL[3]);
    im.rect(2, 9, 9, 9, STEEL[1]);
    im.set(5, 10, METAL[1]);
  }),
  icon('flute_reed', (im) => {
    line(im, 1, 9, 10, 3, LEAF[2]);
    line(im, 1, 10, 10, 4, LEAF[1]);
    im.set(4, 7, STONE[0]);
    im.set(6, 6, STONE[0]);
    im.set(8, 4, STONE[0]);
  }),
  icon('lute_oak', (im) => {
    im.rect(2, 6, 7, 10, WOOD[2]);
    im.rect(3, 7, 6, 9, WOOD[3]);
    im.set(4, 8, STONE[0]);
    line(im, 7, 7, 11, 2, WOOD[1]);
    im.rect(10, 1, 11, 2, WOOD[3]);
  }),
  icon('drum_hide', (im) => {
    im.rect(2, 4, 9, 9, WOOD[2]);
    im.rect(2, 4, 9, 5, CREAM[3]);
    im.rect(2, 8, 9, 9, WOOD[1]);
    line(im, 3, 5, 5, 9, LEAF[1]);
    line(im, 6, 5, 8, 9, LEAF[1]);
    line(im, 8, 2, 5, 5, WOOD[3]);
  }),
  icon('fair_hat', (im) => {
    im.rect(1, 7, 10, 8, GOLD[2]);
    im.rect(3, 3, 8, 7, GOLD[3]);
    im.rect(3, 6, 8, 6, ROSE[2]);
    im.set(8, 5, FIRE[2]);
  }),
  icon('whetstone', (im) => {
    im.rect(2, 4, 9, 8, STONE[2]);
    im.rect(2, 4, 9, 4, STONE[3]);
    im.rect(4, 6, 7, 6, STONE[1]);
  }),
  icon('thread_spool', (im) => {
    im.rect(3, 2, 8, 3, WOOD[2]);
    im.rect(3, 9, 8, 10, WOOD[2]);
    im.rect(4, 4, 7, 8, ROSE[2]);
    im.rect(4, 4, 5, 8, ROSE[3]);
    im.rect(7, 4, 7, 8, ROSE[1]);
  }),
  ...(['arrow_t0', 'arrow_t1', 'arrow_t2', 'arrow_bundle'] as const).map((name, k) =>
    icon(name, (im) => {
      // Each tier reads at a glance: T0 a slim shaft with a pale chip, T1 a copper head and a
      // two-row fletch, T2 a thick shaft, a big dark iron head and a long red fletch.
      const head = k === 1 ? COPPER[3] : k === 2 ? STEEL[1] : STONE[3];
      const fletch = k === 2 ? RUST[3] : k === 1 ? LEAF[3] : SILK[3];
      const thick = k === 2;
      // A bundle is three arrows side by side, the rest a single one.
      const shifts = name === 'arrow_bundle' ? [-2, 0, 2] : [0];
      if (name === 'arrow_t0') {
        // The plain arrow lies flat: a slim shaft, a pale chip at the tip and a white fletch.
        for (let x = 2; x < 10; x++) im.set(x, 6, WOOD[2]);
        im.set(10, 6, head);
        im.set(9, 5, head);
        im.set(9, 7, head);
        im.set(1, 5, fletch);
        im.set(2, 5, fletch);
        im.set(1, 7, fletch);
        im.set(2, 7, fletch);
        return;
      }
      for (const dx of shifts) {
        // T0 is a short, slim arrow; the others run the full length of the icon.
        for (let n = k === 0 ? 2 : 0; n < (k === 0 ? 7 : 8); n++) {
          const x = 2 + n + dx;
          if (x < 0 || x >= 12) continue;
          im.set(x, 9 - n, WOOD[2]);
          if (thick && 9 - n + 1 < 12) im.set(x, 10 - n, WOOD[1]);
        }
        const hx = 10 + dx;
        if (hx >= 1 && hx < 12) {
          im.set(hx, 1, head);
          if (k >= 1) {
            im.set(hx - 1, 1, head);
            im.set(hx, 2, head);
          }
          if (k === 2) {
            im.set(hx - 1, 2, head);
            im.set(hx, 0, head);
            im.set(hx - 2, 1, head);
          }
        }
        const fx = 1 + dx;
        if (fx >= 0 && fx < 11) {
          im.set(fx, 10, fletch);
          im.set(fx + 1, 10, fletch);
          if (k >= 1) {
            im.set(fx, 9, fletch);
            im.set(fx + 1, 11, fletch);
          }
          if (k === 2) {
            im.set(fx - 0, 8, fletch);
            im.set(fx + 2, 11, fletch);
            im.set(fx + 1, 9, fletch);
          }
        }
      }
    }),
  ),
  icon('chalk_stub', (im) => {
    im.rect(4, 3, 7, 9, CREAM[3]);
    im.rect(4, 3, 5, 9, CREAM[2]);
    im.rect(6, 9, 7, 9, CREAM[1]);
  }),
  icon('grub', (im) => {
    im.rect(3, 6, 8, 8, CREAM[3]);
    im.rect(4, 5, 7, 5, CREAM[2]);
    im.rect(4, 9, 7, 9, CREAM[1]);
    im.set(3, 6, WOOD[3]);
  }),
  icon('hearth_token', (im) => {
    im.rect(5, 4, 10, 11, CREAM[2]);
    im.rect(6, 5, 9, 10, CREAM[3]);
    im.rect(7, 6, 8, 9, CREAM[1]);
  }),
];

const REDRAWN = new Set(DISTINCT_ICONS.map((s) => s.id));

/** Every item icon. Those in `itemsDistinct.ts` replace the older drawing of the same id. */
export const ITEM_ICONS: readonly SpriteDef[] = [
  ...BASE_ICONS.filter((s) => !REDRAWN.has(s.id)),
  ...DISTINCT_ICONS,
  ...farmIcons(),
  ...animalIcons(),
  ...dishIcons(),
  ...furnitureSprites(),
];
