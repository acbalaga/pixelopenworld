import { UNDERCROFT_BUILT, UNDERCROFT_STONES } from '../../dungeons/undercroft';
import { fragmentMarker } from '../../../pois/fragments';
import { CELLARS } from '../../dungeons/cellars';
import { HALFWAY } from '../../dungeons/halfwayHouses';
import { DIGGINGS } from '../../dungeons/oldDiggings';
import { TAPROOTS } from '../../dungeons/taproots';
import { UNDERLAKE } from '../../dungeons/underlake';
import { SHAFT, UNDERCROFT } from '../../undercroftStairs';
import { WAYSTONES } from '../../waystones';
import type { Placement, RegionSpec } from '../types';

/**
 * The Undercroft (POW-M9-09, regions/09-the-undercroft). Rock from edge to edge, and five depths of rooms cut
 * in it, side by side: there is no open ground here, so there are no roads, no landmarks and no creatures but
 * the ones the rooms place.
 */
const CHUNKS = { w: 12, h: 6 } as const;
const rows = (c: string): string[] =>
  Array.from({ length: CHUNKS.h * 4 }, () => c.repeat(CHUNKS.w * 4));

/** Its return secrets, one to a depth. */
export const UNDERCROFT_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Cellars: a bottle that is not a bottle.
  { id: 'uc_bottles', skill: 'skill.alchemy' },
  // The Taproots: something the rootlets are fond of.
  { id: 'uc_hollow', skill: 'skill.taming' },
  // The Old Diggings: a seam nobody finished.
  { id: 'uc_seam', skill: 'skill.mining' },
  // The Underlake: what the shelf is a shelf of.
  { id: 'uc_shelf', skill: 'skill.fishing' },
  // The Halfway Houses: every window in the last street.
  { id: 'uc_street' },
];

const placements: Placement[] = [
  { kind: 'uc_shaft_hall', stamp: 'uc_shaft_hall', x: SHAFT.x, y: SHAFT.y },
  ...UNDERCROFT_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Story slots: empty markers (their content arrives in M10), a quiet corner of a far room in each depth.
  { kind: fragmentMarker('uc_f1'), ...CELLARS.regionTile('c3', { x: 9, y: 3 }) },
  { kind: fragmentMarker('uc_f2'), ...TAPROOTS.regionTile('t4', { x: 9, y: 4 }) },
  { kind: fragmentMarker('uc_f3'), ...DIGGINGS.regionTile('o4', { x: 9, y: 6 }) },
  { kind: fragmentMarker('uc_f4'), ...UNDERLAKE.regionTile('l3', { x: 3, y: 5 }) },
  { kind: fragmentMarker('uc_f5'), ...HALFWAY.regionTile('h13', { x: 6, y: 5 }) },
];

/** The Waystones' tiles, from the rooms that stand them (waystones.ts holds the same tiles). */
export { UNDERCROFT_STONES };

export const UNDERCROFT_SPEC: RegionSpec = {
  id: UNDERCROFT,
  seed: 20260909,
  chunks: CHUNKS,
  surfaceRows: 0,
  biomeLegend: { '^': 'crownscarp' },
  biomes: rows('^'),
  elevation: rows('0'),
  roads: { nodes: {}, edges: [] },
  rivers: [],
  placements,
  zones: [],
  interiors: [],
  landmarks: [],
  wakePoints: [],
  waystones: WAYSTONES[UNDERCROFT] ?? [],
  secrets: UNDERCROFT_SECRETS,
};
