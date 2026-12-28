import { UNDERCROFT_BUILT, UNDERCROFT_STONES } from '../../dungeons/undercroft';
import { fragmentMarker } from '../../../pois/fragments';
import { CELLARS } from '../../dungeons/cellars';
import { HALFWAY } from '../../dungeons/halfwayHouses';
import { LISTENING_DARK } from '../../dungeons/listeningDark';
import { LODESTONE_HALLS } from '../../dungeons/lodestoneHalls';
import { LONG_STRAIGHT } from '../../dungeons/longStraight';
import { DIGGINGS } from '../../dungeons/oldDiggings';
import { TAPROOTS } from '../../dungeons/taproots';
import { THE_BOTTOM } from '../../dungeons/theBottom';
import { UNDERLAKE } from '../../dungeons/underlake';
import { WEIGHING_ROOMS } from '../../dungeons/weighingRooms';
import { SHUT_ROOM_PLACEMENTS } from '../../shutRooms';
import { SHAFT, UNDERCROFT } from '../../undercroftStairs';
import { WAYSTONES } from '../../waystones';
import type { Placement, RegionSpec } from '../types';

/**
 * The Undercroft (POW-M9-09, regions/09-the-undercroft). Rock from edge to edge, and ten depths of rooms cut
 * in it, side by side: there is no open ground here, so there are no roads, no landmarks and no creatures but
 * the ones the rooms place.
 */
const CHUNKS = { w: 12, h: 12 } as const;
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
  // The Lodestone Halls: what the seam is held together with.
  { id: 'uc_filings', skill: 'skill.mining' },
  // The Listening Dark: a quiet place, for whoever can hold a note in it.
  { id: 'uc_shell', skill: 'skill.performance' },
  // The Weighing Rooms: a counter with a false side.
  { id: 'uc_scales', skill: 'skill.bartering' },
  // The Long Straight: the one corner nobody looks in.
  { id: 'uc_lodge', skill: 'skill.stealth' },
  // The Bottom: somewhere soft.
  { id: 'uc_pillow', skill: 'skill.survival' },
];

const placements: Placement[] = [
  { kind: 'uc_shaft_hall', stamp: 'uc_shaft_hall', x: SHAFT.x, y: SHAFT.y },
  ...UNDERCROFT_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // What is behind the eight shut doors (POW-M10-07), in the rock beside the lowest depth.
  ...SHUT_ROOM_PLACEMENTS,
  { kind: 'fixture.uc_counter', ...THE_BOTTOM.regionTile('z4', { x: 3, y: 4 }) },
  // Old writing (POW-M10-04), a quiet corner of a far room in each depth.
  { kind: fragmentMarker('uc_f1'), ...CELLARS.regionTile('c3', { x: 9, y: 3 }) },
  { kind: fragmentMarker('uc_f2'), ...TAPROOTS.regionTile('t4', { x: 9, y: 4 }) },
  { kind: fragmentMarker('uc_f3'), ...DIGGINGS.regionTile('o4', { x: 9, y: 6 }) },
  { kind: fragmentMarker('uc_f4'), ...UNDERLAKE.regionTile('l3', { x: 3, y: 5 }) },
  { kind: fragmentMarker('uc_f5'), ...HALFWAY.regionTile('h13', { x: 6, y: 5 }) },
  { kind: fragmentMarker('uc_f6'), ...LODESTONE_HALLS.regionTile('m3', { x: 10, y: 6 }) },
  { kind: fragmentMarker('uc_f7'), ...LISTENING_DARK.regionTile('e3', { x: 4, y: 7 }) },
  { kind: fragmentMarker('uc_f8'), ...WEIGHING_ROOMS.regionTile('w4', { x: 9, y: 5 }) },
  { kind: fragmentMarker('uc_f9'), ...LONG_STRAIGHT.regionTile('c3', { x: 17, y: 6 }) },
  { kind: fragmentMarker('uc_f10'), ...THE_BOTTOM.regionTile('z4', { x: 17, y: 4 }) },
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
