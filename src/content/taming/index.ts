/**
 * The eight tameables of Dawnmeadow (POW-M6-06, design/13 section 5). Which creature, what it
 * wants, the condition beyond the right food at a calm moment, and what it does as a companion.
 * The conditions are checked in the sim (`sim/taming.ts`). Text is in `strings/taming.ts`.
 */

/** A companion's job. `fight` is a Vanguard or a Striker by `stance`. */
export type CompanionRole = 'fight' | 'carry' | 'gather' | 'ride' | 'sniff';

/** What taming needs beyond the food. */
export type TameCond =
  /** The player has not hurt a creature of this kind today. */
  | { kind: 'notHurtToday' }
  /** Dawn only. */
  | { kind: 'dawn' }
  /** Dusk or night, and the avatar is not sprinting. */
  | { kind: 'duskNotSprinting' }
  /** Below half Health first. */
  | { kind: 'weakened' }
  /** Fog or rain, on the moor. */
  | { kind: 'moorWeather' }
  /** Its mother is not near. */
  | { kind: 'motherAway'; mother: string }
  /** At its burrow at dawn, then fed three times. */
  | { kind: 'burrow' }
  /** Taming 15, clear weather, from a high spot. */
  | { kind: 'highClear' };

export interface TameableDef {
  creature: string;
  /** The favorite food: the item the try spends. */
  food: string;
  cond: TameCond;
  roles: readonly CompanionRole[];
  /** How it fights, if it fights. */
  stance?: 'vanguard' | 'striker';
  /** Rank in Taming it needs, 0 for none. */
  minRank: number;
  /** The node tags a gathering companion lends a hand at (`foraging`, `mining`). */
  gathers?: readonly string[];
  /** A mount: the key into `TAMING.mount`. */
  mount?: true;
}

export const TAMEABLES: Readonly<Record<string, TameableDef>> = Object.fromEntries(
  (
    [
      {
        creature: 'creature.meadow_hare',
        food: 'item.carrot',
        cond: { kind: 'notHurtToday' },
        roles: ['sniff'],
        minRank: 0,
      },
      {
        creature: 'creature.hedge_sparrow',
        food: 'item.seed_pod',
        cond: { kind: 'dawn' },
        roles: ['sniff'],
        minRank: 0,
      },
      {
        creature: 'creature.fox',
        food: 'item.roast_meat',
        cond: { kind: 'duskNotSprinting' },
        roles: ['sniff', 'fight'],
        stance: 'striker',
        minRank: 0,
      },
      {
        creature: 'creature.downs_ram',
        food: 'item.hay',
        cond: { kind: 'weakened' },
        roles: ['ride', 'carry'],
        mount: true,
        minRank: 0,
      },
      {
        creature: 'creature.moorhound',
        food: 'item.raw_meat',
        cond: { kind: 'moorWeather' },
        roles: ['fight', 'ride'],
        stance: 'vanguard',
        mount: true,
        minRank: 0,
      },
      {
        creature: 'creature.boarlet',
        food: 'item.berry_red',
        cond: { kind: 'motherAway', mother: 'creature.bramble_boar' },
        roles: ['gather'],
        gathers: ['foraging'],
        minRank: 0,
      },
      {
        creature: 'creature.burrow_mole',
        food: 'item.grub',
        cond: { kind: 'burrow' },
        roles: ['gather'],
        gathers: ['mining'],
        minRank: 0,
      },
      {
        creature: 'creature.crag_hawk',
        food: 'item.fish_river',
        cond: { kind: 'highClear' },
        roles: ['fight'],
        stance: 'striker',
        minRank: 15,
      },
    ] satisfies TameableDef[]
  ).map((d) => [d.creature, d]),
);

/** Names a tamed creature starts with, by pick. The player can rename it. */
export const COMPANION_NAMES = [
  'Pip',
  'Burr',
  'Tansy',
  'Moss',
  'Clover',
  'Rook',
  'Nettle',
  'Bramble',
  'Sorrel',
  'Dunnock',
  'Fennel',
  'Thistle',
] as const;
