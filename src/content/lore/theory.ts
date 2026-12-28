/**
 * What a player's own groups of old writing do (POW-M10-05, design/08-lore-SPOILERS). A group that holds
 * enough of one thing opens a door somewhere, and nothing says so: no line, no mark, no count.
 */

/** Things seen that are kept like a piece of writing. The words for them are in `strings/lore.ts`. */
export const SIGHTS = {
  guest: 's_guest',
  count: 's_count',
  mira: 's_mira',
  twice: 's_twice',
  clock: 's_clock',
  still: 's_still',
} as const;
export type Sight = keyof typeof SIGHTS;

/** Which of the eight each sight speaks to. */
export const SIGHT_OF: Readonly<Record<string, number>> = {
  s_guest: 6,
  s_count: 7,
  s_mira: 7,
  s_twice: 6,
  s_clock: 6,
  s_still: 5,
};

export interface Evidence {
  /** How many pieces of the one thing the group needs. */
  need: number;
  /** At least one of these among them. */
  one?: readonly string[];
  /** Pieces found in all, and Deciphering, for the first. */
  found?: number;
  deciphering?: number;
  /** Every other one opened before it. */
  last?: true;
}

export const EVIDENCE: readonly Evidence[] = [
  { need: 4, found: 12, deciphering: 15 },
  { need: 5 },
  { need: 5 },
  { need: 5 },
  { need: 5 },
  { need: 4, one: [SIGHTS.guest, SIGHTS.twice, SIGHTS.clock] },
  { need: 3, one: [SIGHTS.count, SIGHTS.mira] },
  { need: 3, last: true },
];
export const PLACES = EVIDENCE.length;

export const BOARD = {
  /** Groups a player may keep, and pieces in one. Few enough that a group has to mean something. */
  groups: 12,
  cards: 8,
  /** Pieces in a group that belong to something else, and do not spoil it. */
  strangers: 1,
} as const;

/** The flag a door reads, and the fixture of the door itself, 1 to 8. */
export const doorFlag = (n: number): string => `lore.door.${n}`;
export const doorKind = (n: number): string => `fixture.uc_shut_door_${n}`;
export const roomDoorKind = (n: number): string => `fixture.uc_room_door_${n}`;
