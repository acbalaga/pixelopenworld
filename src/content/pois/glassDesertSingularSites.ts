import type { FixtureDef } from '../world/fixtures';

/**
 * Where the Glass Desert's hidden quests happen (POW-M9-07 part B, regions/07-glass-desert). None is
 * posted, hinted or marked. Region tiles.
 */
export const GD_CHAIR = 'fixture.gd_chair';
export const GD_SECOND_CHAIR = 'fixture.gd_second_chair';
export const GD_FULL_JAR = 'fixture.gd_full_jar';
export const GD_BELL_POST = 'fixture.gd_bell_post';
/** What a wanderer who isn't there is drawn with (`world/regions/glass_desert/mirages`). */
export const GD_MIRAGE_TRAVELER = 'fixture.gd_mirage_traveler';

/** Flags the hidden quests set, read only by where a thing stands (never a UI string). */
export const GD_HIDDEN_FLAGS = {
  company: 'singular.second_chair.company',
  jar: 'singular.thirsty_mirage.jar',
  drunk: 'singular.thirsty_mirage.drunk',
  bell: 'singular.three_wells.bell',
  taken: 'singular.three_wells.taken',
} as const;

export const GD_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The chair in the dunes, and who draws one up beside it.
  { kind: GD_CHAIR, x: 262, y: 249 },
  { kind: GD_SECOND_CHAIR, x: 260, y: 249 },
  // Where each of the wanderers stood who was never there (`regions/glass_desert/mirages`).
  { kind: GD_FULL_JAR, x: 250, y: 83 },
  { kind: GD_FULL_JAR, x: 241, y: 136 },
  { kind: GD_FULL_JAR, x: 267, y: 206 },
  { kind: GD_FULL_JAR, x: 38, y: 282 },
  { kind: GD_FULL_JAR, x: 265, y: 313 },
  { kind: GD_FULL_JAR, x: 276, y: 118 },
  // By each of the three wells.
  { kind: GD_BELL_POST, x: 183, y: 339 },
  { kind: GD_BELL_POST, x: 119, y: 277 },
  { kind: GD_BELL_POST, x: 215, y: 117 },
];

export const GD_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: GD_CHAIR, type: 'site', sprite: 'prop.gd_chair', size: 8 },
  {
    kind: GD_SECOND_CHAIR,
    type: 'site',
    sprite: 'prop.gd_chair',
    size: 8,
    present: { from: GD_HIDDEN_FLAGS.company },
  },
  {
    kind: GD_FULL_JAR,
    type: 'site',
    sprite: 'prop.gd_full_jar',
    size: 8,
    present: { from: GD_HIDDEN_FLAGS.jar, until: GD_HIDDEN_FLAGS.drunk },
  },
  {
    kind: GD_BELL_POST,
    type: 'site',
    sprite: 'prop.gd_camel_bell',
    size: 8,
    present: { from: GD_HIDDEN_FLAGS.bell, until: GD_HIDDEN_FLAGS.taken },
  },
];
