import { CRAFTING } from '../balance/crafting';
import { ITEMS } from '.';
import { RECIPES } from './recipes';

/**
 * What a manual step looks like for one recipe (POW-M9-12): the beat of a dish, the stitch line of
 * a garment, the rune of an enchant. Data only. What belongs to the recipe never changes, so a
 * player who makes a thing often learns it by heart.
 */

/** A point on the 1000 by 1000 field a trace or a rune is drawn in. */
export type StepPoint = readonly [x: number, y: number];

/** A small stable number for a name, so a recipe always gets the same one of a list. */
export function stepHash(name: string, salt = 0): number {
  let h = 0x811c9dc5 ^ salt;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 12)) >>> 0;
}

const pick = <T>(list: readonly T[], name: string): T => list[stepHash(name) % list.length] as T;

/** Beats as counts between taps. Easy dishes have four taps, high tiers up to six. */
const BEATS: readonly (readonly (readonly number[])[])[] = [
  [
    [2, 2, 2],
    [2, 1, 2],
    [1, 2, 2],
    [2, 2, 1],
    [3, 1, 2],
    [1, 2, 1],
  ],
  [
    [2, 1, 1, 2],
    [1, 2, 1, 2],
    [2, 2, 1, 1],
    [1, 1, 2, 2],
    [3, 1, 1, 2],
    [2, 1, 2, 1],
  ],
  [
    [2, 1, 1, 2, 1],
    [1, 2, 1, 2, 2],
    [2, 1, 2, 1, 1],
    [1, 1, 2, 1, 2],
    [3, 1, 1, 1, 2],
    [2, 2, 1, 1, 2],
  ],
];

/** The ticks of a dish's beats, from the start of the craft. */
export function beatsOf(recipe: string): readonly number[] {
  const R = CRAFTING.step.rhythm;
  const tier = RECIPES[recipe]?.tier ?? 1;
  let at: number = R.lead;
  const out = [at];
  for (const n of pick(BEATS[tier <= 2 ? 0 : tier <= 4 ? 1 : 2] ?? [], recipe)) {
    at += n * R.unit;
    out.push(at);
  }
  return out;
}

/** The heat a bake wants. */
export const bakeOf = (recipe: string): number => pick(CRAFTING.step.hold.centers, recipe);

/** The three heats of a potion, in order. Each is a real change from the one before. */
const HEATS: readonly (readonly [number, number, number])[] = [
  [500, 740, 420],
  [600, 360, 680],
  [420, 640, 780],
  [700, 480, 320],
  [380, 700, 520],
  [640, 780, 460],
];
export const heatsOf = (recipe: string): readonly number[] => pick(HEATS, recipe);

/** Stitch lines, by what is being sewn. */
const STITCHES: Readonly<
  Record<'head' | 'body' | 'legs' | 'other', readonly (readonly StepPoint[])[]>
> = {
  // A crown: up one side, over and down.
  head: [
    [
      [120, 780],
      [200, 420],
      [380, 220],
      [620, 220],
      [800, 420],
      [880, 780],
    ],
  ],
  // A yoke and two sides.
  body: [
    [
      [100, 500],
      [250, 280],
      [400, 720],
      [550, 280],
      [700, 720],
      [900, 500],
    ],
    [
      [150, 200],
      [330, 300],
      [330, 780],
      [670, 780],
      [670, 300],
      [850, 200],
    ],
  ],
  // Down one leg and up the other.
  legs: [
    [
      [160, 180],
      [240, 820],
      [440, 820],
      [500, 340],
      [560, 820],
      [760, 820],
      [840, 180],
    ],
  ],
  other: [
    [
      [100, 640],
      [300, 360],
      [500, 640],
      [700, 360],
      [900, 640],
    ],
    [
      [140, 220],
      [860, 220],
      [860, 500],
      [140, 500],
      [140, 780],
      [860, 780],
    ],
    [
      [120, 260],
      [420, 260],
      [580, 740],
      [880, 740],
    ],
  ],
};

/** The stitch line of a thing sewn at the loom. */
export function stitchOf(recipe: string): readonly StepPoint[] {
  const slot = ITEMS[RECIPES[recipe]?.result ?? '']?.equip?.slot;
  const kind = slot === 'head' || slot === 'body' || slot === 'legs' ? slot : 'other';
  return pick(STITCHES[kind], recipe);
}

/** The five points of the rune stone, from the top, clockwise. */
export const RUNE_POINTS: readonly StepPoint[] = [
  [500, 130],
  [880, 410],
  [735, 860],
  [265, 860],
  [120, 410],
];

/** Runes as the order their points are joined in. No line is drawn twice, and no two enchants share one. */
const RUNES: readonly (readonly number[])[] = [
  [0, 2, 4, 1, 3],
  [3, 0, 2, 4, 1],
  [4, 0, 1, 3, 2],
  [0, 3, 2, 0, 1],
  [2, 4, 0, 1, 4],
  [1, 4, 2, 3, 0],
  [3, 4, 1, 2, 0],
  [4, 2, 0, 3, 1],
  [0, 4, 3, 1, 2],
  [1, 0, 3, 4, 2],
  [2, 0, 1, 4, 3],
  [3, 1, 0, 2, 4],
  [4, 1, 2, 0, 3],
  [1, 3, 4, 0, 2],
  [2, 3, 0, 4, 1],
  [0, 1, 4, 2, 3],
  // For the runes of tiers 3 to 8 (POW-M9-23).
  [0, 1, 2, 0, 3],
  [2, 0, 1, 2, 3],
  [4, 0, 1, 2, 0],
  [1, 0, 2, 1, 3],
  [3, 0, 1, 2, 3],
  [0, 1, 2, 3, 1],
  [2, 0, 1, 2, 4],
  [4, 0, 1, 2, 3],
  [1, 0, 2, 1, 4],
  [3, 0, 1, 2, 4],
  [0, 1, 2, 3, 4],
];
const ENCHANTS: readonly string[] = Object.values(RECIPES)
  .filter((r) => r.enchant)
  .map((r) => r.id);
export const runeOf = (recipe: string): readonly number[] =>
  RUNES[Math.max(0, ENCHANTS.indexOf(recipe)) % RUNES.length] as readonly number[];
