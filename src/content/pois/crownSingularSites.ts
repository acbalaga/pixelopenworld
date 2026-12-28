import type { FixtureDef } from '../world/fixtures';

/**
 * Where the Crown's hidden quests happen (POW-M9-08, regions/08-the-crown). None is posted, hinted or
 * marked. Region tiles.
 */
export const CR_BALL_CHAIR = 'fixture.cr_ball_chair';
export const CR_DANCING_SHOES = 'fixture.cr_dancing_shoes';
export const CR_SILENT_BELL = 'fixture.cr_silent_bell';
/** The book by the palace doors, which nobody has signed yet. Its first page is M10's. */
export const CR_GUESTBOOK = 'fixture.cr_guestbook';

/** Flags the hidden quests set, read only by where a thing stands (never a UI string). */
export const CR_HIDDEN_FLAGS = {
  shoes: 'singular.last_dance.shoes',
  worn: 'singular.last_dance.worn',
} as const;

export const CR_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // A chair against the wall of a ballroom with no roof, and what is left on the floor.
  { kind: CR_BALL_CHAIR, x: 190, y: 135 },
  { kind: CR_DANCING_SHOES, x: 191, y: 139 },
  // Four bells in the streets below, none of which has made a sound in anybody's hearing.
  { kind: CR_SILENT_BELL, x: 129, y: 426 },
  { kind: CR_SILENT_BELL, x: 189, y: 427 },
  { kind: CR_SILENT_BELL, x: 226, y: 440 },
  { kind: CR_SILENT_BELL, x: 260, y: 425 },
  { kind: CR_GUESTBOOK, x: 202, y: 149 },
];

export const CR_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: CR_BALL_CHAIR, type: 'site', sprite: 'prop.cr_ball_chair', size: 8 },
  {
    kind: CR_DANCING_SHOES,
    type: 'site',
    sprite: 'prop.cr_dancing_shoes',
    size: 8,
    present: { from: CR_HIDDEN_FLAGS.shoes, until: CR_HIDDEN_FLAGS.worn },
  },
  { kind: CR_SILENT_BELL, type: 'site', sprite: 'prop.cr_silent_bell', size: 8 },
  { kind: CR_GUESTBOOK, type: 'look', sprite: 'prop.cr_guestbook', size: 10, look: 'guestbook' },
];
