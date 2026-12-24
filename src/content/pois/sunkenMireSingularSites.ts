import type { FixtureDef } from '../world/fixtures';

/**
 * Where Sunken Mire's hidden quests happen (POW-M9-03 part B, regions/05-sunken-mire section 11).
 * None is posted, hinted or marked. Region tiles. The Same Step has no site: it listens for a whole
 * round watched (`sim/systems/rounds`).
 */
export const SM_BELL = 'fixture.sm_drowned_bell';
export const SM_LIGHT_JAR = 'fixture.sm_light_jar';
export const SM_REED_SHRINE = 'fixture.sm_reed_shrine';

/** Flags the hidden quests set and Crake's dialogue reads (never a UI string). */
export const SM_HIDDEN_FLAGS = {
  /** All ten jars at the Last Posts have been opened. */
  freed: 'singular.ten_lights.freed',
  /** Crake has had his say about it. */
  told: 'singular.ten_lights.told',
} as const;

const JARS: readonly (readonly [number, number])[] = [
  [52, 338],
  [56, 340],
  [60, 338],
  [62, 341],
  [48, 340],
  [44, 335],
  [40, 338],
  [50, 328],
  [58, 328],
  [64, 336],
];

export const SM_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The bell lies at the foot of its own tower.
  { kind: SM_BELL, x: 273, y: 82 },
  ...JARS.map(([x, y]) => ({ kind: SM_LIGHT_JAR, x, y })),
  // The empty shrine in the reeds (`poi.reed_shrine`).
  { kind: SM_REED_SHRINE, x: 300, y: 261 },
];

export const SM_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: SM_BELL, type: 'site', sprite: 'prop.sm_drowned_bell', size: 12 },
  { kind: SM_LIGHT_JAR, type: 'site', sprite: 'prop.sm_light_jar', size: 8 },
  { kind: SM_REED_SHRINE, type: 'site', sprite: 'prop.sm_reed_shrine', size: 14 },
];
