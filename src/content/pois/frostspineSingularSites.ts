import type { FixtureDef } from '../world/fixtures';

/**
 * Where Frostspine's hidden quests happen (POW-M9-05 part B, regions/06-frostspine section 11). None is
 * posted, hinted or marked. Region tiles.
 */
export const FS_LEDGE_BELL = 'fixture.fs_ledge_bell';
export const FS_TENTH_BELL = 'fixture.fs_tenth_bell';
export const FS_SNOW_HEAP = 'fixture.fs_snow_heap';
export const FS_SNOWMEN = [
  'fixture.fs_snowman_1',
  'fixture.fs_snowman_2',
  'fixture.fs_snowman_3',
] as const;
export const FS_GUEST_TABLE = 'fixture.fs_guest_table';
export const FS_GUEST_NOTE = 'fixture.fs_guest_note';

/** Flags the hidden quests set, read only by where a thing stands (never a UI string). */
export const FS_HIDDEN_FLAGS = {
  walks: [
    'singular.snowman.walks_1',
    'singular.snowman.walks_2',
    'singular.snowman.walks_3',
    'singular.snowman.gone',
  ],
  /** Someone has written back. */
  note: 'singular.the_guest.note',
} as const;

/** The nine bells of the Ledgewalk, from the south ledge to the north. */
const BELLS: readonly (readonly [number, number])[] = [
  [300, 160],
  [312, 150],
  [340, 150],
  [344, 125],
  [335, 112],
  [318, 128],
  [305, 118],
  [312, 90],
  [322, 88],
];

export const FS_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  ...BELLS.map(([x, y]) => ({ kind: FS_LEDGE_BELL, x, y })),
  { kind: FS_TENTH_BELL, x: 326, y: 92 },
  // The heap outside Base Camp, and where he goes.
  { kind: FS_SNOW_HEAP, x: 170, y: 345 },
  { kind: FS_SNOWMEN[0], x: 150, y: 330 },
  { kind: FS_SNOWMEN[1], x: 212, y: 262 },
  { kind: FS_SNOWMEN[2], x: 140, y: 230 },
  // The hut in the crags that nobody has a use for: a table before its door.
  { kind: FS_GUEST_TABLE, x: 67, y: 57 },
  { kind: FS_GUEST_NOTE, x: 65, y: 57 },
];

const [W1, W2, W3, GONE] = FS_HIDDEN_FLAGS.walks;

export const FS_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: FS_LEDGE_BELL, type: 'site', sprite: 'prop.fs_ledge_bell', size: 8 },
  // It has no picture: a ring of old iron in the rock, where the sound comes from.
  { kind: FS_TENTH_BELL, type: 'site' },
  { kind: FS_SNOW_HEAP, type: 'site', sprite: 'prop.fs_snow_heap', size: 12 },
  {
    kind: FS_SNOWMEN[0],
    type: 'site',
    sprite: 'prop.fs_snowman',
    size: 12,
    present: { from: W1, until: W2 },
  },
  {
    kind: FS_SNOWMEN[1],
    type: 'site',
    sprite: 'prop.fs_snowman',
    size: 12,
    present: { from: W2, until: W3 },
  },
  {
    kind: FS_SNOWMEN[2],
    type: 'site',
    sprite: 'prop.fs_snowman',
    size: 12,
    present: { from: W3, until: GONE },
  },
  { kind: FS_GUEST_TABLE, type: 'site', sprite: 'prop.fs_guest_table', size: 12 },
  {
    kind: FS_GUEST_NOTE,
    type: 'site',
    sprite: 'prop.fs_note',
    size: 8,
    present: { from: FS_HIDDEN_FLAGS.note },
  },
];
