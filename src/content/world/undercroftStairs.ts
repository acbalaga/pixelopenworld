/**
 * The eight stairs down to the Undercroft (POW-M9-09, regions/09-the-undercroft): one in every land, none of
 * them locked, and all of them come out on the Underway. `room` is the room of the Cellars it comes out in,
 * `down` the tile there that whoever comes down stands on, and `at` and `land` the land's own end of it: the
 * stair, and where whoever comes up stands. Small, because every land's end is in the first download.
 */
interface Tile {
  x: number;
  y: number;
}

export interface UndercroftStair {
  region: string;
  room: string;
  at: Tile;
  land: Tile;
  down: Tile;
}

export const UNDERCROFT = 'undercroft';

export const UNDERCROFT_STAIRS: readonly UndercroftStair[] = [
  // The third cellar, behind the Inn Cellar in Hearthford (`minis`, m1).
  {
    region: 'dawnmeadow',
    room: 'u11',
    at: { x: 247, y: 387 },
    land: { x: 247, y: 389 },
    down: { x: 79, y: 133 },
  },
  // Under the roots by the Hollow Oak.
  {
    region: 'whisperwood',
    room: 'u9',
    at: { x: 305, y: 209 },
    land: { x: 305, y: 211 },
    down: { x: 147, y: 138 },
  },
  // The smugglers' tunnel under Port Brine's quay, dry at any tide.
  {
    region: 'saltreach',
    room: 'u13',
    at: { x: 236, y: 129 },
    land: { x: 236, y: 131 },
    down: { x: 6, y: 137 },
  },
  // A side door off the old works.
  {
    region: 'ironvale',
    room: 'u15',
    at: { x: 49, y: 46 },
    land: { x: 49, y: 48 },
    down: { x: 6, y: 71 },
  },
  // The sealed shaft in the straight ruins, which is not sealed any more.
  {
    region: 'sunken_mire',
    room: 'u7',
    at: { x: 64, y: 111 },
    land: { x: 64, y: 113 },
    down: { x: 143, y: 72 },
  },
  // The sealed shaft in the crags, the same.
  {
    region: 'frostspine',
    room: 'u1',
    at: { x: 77, y: 70 },
    land: { x: 78, y: 72 },
    down: { x: 12, y: 5 },
  },
  // A buried street under the dunes, which carries on under the wall.
  {
    region: 'glass_desert',
    room: 'u5',
    at: { x: 224, y: 212 },
    land: { x: 224, y: 214 },
    down: { x: 141, y: 5 },
  },
  // The streets under the palace, and the hole in one of them.
  {
    region: 'crown',
    room: 'u3',
    at: { x: 212, y: 413 },
    land: { x: 212, y: 415 },
    down: { x: 78, y: 5 },
  },
];

/** The other way down from the Crown: off the edge of the palace's own island, and onto depth 5. */
export const CROWN_JUMP: { at: Tile; down: Tile } = {
  at: { x: 198, y: 176 },
  down: { x: 271, y: 102 },
};

/** The room every lift comes to, in the middle of the first depth: its top left tile, and its size. */
export const SHAFT = { x: 2 * 32 + 5, y: 2 * 32 + 6, w: 22, h: 18 } as const;

/** Its stair up to Hearthford, by the square: both ends, and where whoever takes it stands. */
export const SHAFT_STAIR = {
  at: { x: SHAFT.x + 10, y: SHAFT.y + 14 },
  down: { x: SHAFT.x + 10, y: SHAFT.y + 16 },
  up: { x: 180, y: 187 },
  land: { x: 180, y: 189 },
} as const;

/** Set by the first lift anybody mends. The stair by the square is boarded over until then. */
export const SHAFT_FLAG = 'uc.shaft_open';

/** What the sim sets once every lamp of the ring road is lit, and every one at the far end of the street. */
export const ROAD_FLAG = 'uc.underway_lit';
export const STREET_FLAG = 'secret.uc_street';
