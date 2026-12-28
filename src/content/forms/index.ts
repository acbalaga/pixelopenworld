import type { Mod } from '../items/affixes';

/**
 * Forms (POW-M10-09, design/03): six ways to stop being human for a while. Each is found through a hidden
 * quest, is put on and taken off at will, and trades something away. Beyond 100%, like hidden Paths.
 * What each is called and what it does in words is in `strings/forms.ts`.
 */
export const FORM_IDS = ['wolf', 'wisp', 'stone', 'tide', 'shade', 'echo'] as const;
export type FormId = (typeof FORM_IDS)[number];

export interface FormDef {
  id: FormId;
  /** The sprite drawn in the player's place. None for the one that is only a paler self. */
  sprite?: string;
  /** What the body does by itself, through the one path every bonus takes. */
  mods: readonly Mod[];
  /** No weapon, no technique, no guard. */
  noHands?: true;
  /** Nobody will trade with it. */
  noTrade?: true;
  /** Water is a wall to it. */
  noSwim?: true;
  /** Fences, rails and low field walls do not stop it. */
  passesThin?: true;
  /** Percent of a fire's damage it takes. */
  firePct?: number;
  /** Daylight wears it away. */
  hurtByDay?: true;
  /** Creatures close by show on the small map. */
  scents?: true;
  /** Travelers do not see it. */
  unseen?: true;
}

export const FORMS: Readonly<Record<FormId, FormDef>> = {
  wolf: {
    id: 'wolf',
    sprite: 'form.wolf',
    mods: [
      { stat: 'moveSpeed', pct: 30 },
      { stat: 'critPct', add: 8 },
    ],
    noTrade: true,
    scents: true,
  },
  wisp: {
    id: 'wisp',
    sprite: 'form.wisp',
    mods: [{ stat: 'moveSpeed', pct: 10 }],
    noHands: true,
    passesThin: true,
  },
  stone: {
    id: 'stone',
    sprite: 'form.stone',
    mods: [
      { stat: 'defense', pct: 150 },
      { stat: 'moveSpeed', pct: -15 },
    ],
    noSwim: true,
  },
  tide: {
    id: 'tide',
    sprite: 'form.tide',
    mods: [{ stat: 'swimDrainPct', pct: -100 }],
    firePct: 200,
  },
  shade: { id: 'shade', sprite: 'form.shade', mods: [], hurtByDay: true },
  echo: { id: 'echo', mods: [], unseen: true },
};

export const FORM = {
  /** Ticks between a shape and the next, so that it is a choice and not a trick in a fight. */
  every: 60,
  /** What a shade is noticed from after dark, as a share of the usual. */
  shadeNoticePct: 15,
  /** Every so many ticks of daylight a shade loses this share of its Health, down to this much of it. */
  day: { every: 30, pct: 4, leastPct: 20 },
  /** How fast a tideling swims, on top of its swimmer's pace. */
  swimPct: 160,
  /** How far off a wolf knows what is about, in tiles. */
  scentTiles: 18,
} as const;

/** The flag a hidden quest sets, and the shape it gives. */
export const formFlag = (id: FormId): string => `form.${id}`;
/** What does not stop a wisp: what a cat would go through. */
export const THIN_TILES = [
  'tile.fence_h',
  'tile.fence_v',
  'tile.fence_post',
  'tile.wall_stone_h',
  'tile.wall_stone_v',
  'tile.wall_stone_post',
] as const;
