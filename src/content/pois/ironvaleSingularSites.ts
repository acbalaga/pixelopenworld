import type { FixtureDef } from '../world/fixtures';
import { IRONVALE_MINES } from '../world/mines/ironvale';
import { IV_TIMETABLE } from '../world/rails/ironvale';

/**
 * Where Ironvale's Singulars happen (POW-M8-08 part C2, regions/04 section 11). None is posted,
 * hinted or marked. Each is a plain `site` fixture, so using it sends `fixtureUsed`, and the
 * Singular's own predicates decide whether the use counts. Region tiles.
 */
export const IV_CANARY_CAIRN = 'fixture.iv_canary_cairn';
export const IV_MINERS_TAG = 'fixture.iv_miners_tag';
export const IV_SHIFT_BELL = 'fixture.iv_shift_bell';
export const IV_HIDDEN_SWITCH = 'fixture.iv_hidden_switch';

/** Flags the Canary's Grave sets and Nan's dialogue reads (never a UI string). */
export const CANARY_FLAGS = {
  /** Set when the trigger fires: Nan has a story to tell. */
  story: 'singular.canary.story',
  /** Set by Nan's dialogue once she has told it. */
  told: 'singular.canary.told',
} as const;

/** The junctions whose levers Every Junction counts: the network's, one lever each. */
export const IV_JUNCTIONS: readonly string[] = Object.keys(IV_TIMETABLE);

/** A tile of a shaft's second level, in region tiles. */
const inMine = (mine: string, x: number, y: number): { x: number; y: number } =>
  (IRONVALE_MINES.find((m) => m.mine === mine) as (typeof IRONVALE_MINES)[number]).regionTile(
    'l2a',
    { x, y },
  );

/** Three tiles south of where the way down from the first level lands, in five of the six shafts. */
const TAGS = [
  inMine('copperbottom_1', 9, 4),
  inMine('copperbottom_2', 9, 4),
  inMine('mine_head_1', 4, 4),
  inMine('mine_head_2', 3, 4),
  inMine('quarry_cut', 3, 4),
];

export const IV_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The small cairn behind Copperbottom's canteen.
  { kind: IV_CANARY_CAIRN, x: 106, y: 197 },
  // The shift bell's rope, under the bell.
  { kind: IV_SHIFT_BELL, x: 95, y: 207 },
  ...TAGS.map((t) => ({ kind: IV_MINERS_TAG, ...t })),
  // Inside the switch tower, a lever behind the others.
  { kind: IV_HIDDEN_SWITCH, x: 281, y: 190 },
];

export const IV_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: IV_CANARY_CAIRN, type: 'site', sprite: 'prop.crow_mound', size: 10 },
  { kind: IV_MINERS_TAG, type: 'site', sprite: 'prop.crow_mound', size: 8 },
  // The bell is a tile of its own; the rope under it has no picture.
  { kind: IV_SHIFT_BELL, type: 'site' },
  // Nothing marks it: it is one more lever in a room of levers.
  { kind: IV_HIDDEN_SWITCH, type: 'site' },
];
