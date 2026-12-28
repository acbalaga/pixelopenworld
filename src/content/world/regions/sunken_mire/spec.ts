import { SM_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { SM_REQUEST_SITES } from '../../../pois/sunkenMireRequestSites';
import { SM_PUZZLE_SITES, SM_RUBBING_AT, SM_YARD_AT } from '../../../pois/sunkenMireSecrets';
import { FORM_SITES } from '../../../pois/formSites';
import { SM_SINGULAR_SITES } from '../../../pois/sunkenMireSingularSites';
import { SUNKEN_MIRE_POIS } from '../../../regions/sunken_mire/pois/pois';
import { SM_REGION_SECRETS } from '../../../regions/sunken_mire/pois/secrets';
import { GULPER_WALLOW } from '../../../regions/sunken_mire/roamers';
import { crossingsIn, DROVE_ROAD } from '../../crossings';
import { SUNKEN_MIRE_BUILT } from '../../dungeons/registry';
import {
  BOG_COURT_BUILT,
  QUIET_ROWS_BUILT,
  STILL_BUILT,
  WEIR_BUILT,
} from '../../dungeons/sunkenMire';
import { SM_MOUTHS } from '../../dungeons/sunkenMireMinis';
import { WAYSTONES } from '../../waystones';
import {
  LAMP_MAST,
  LAMP_MAST_HEIGHT,
  STILTWATER_GATE,
  STILTWATER_PARTS,
  STILTWATER_SIZE,
  STILTWATER_STONE,
} from '../../stamps/stiltwater';
import {
  BELL_STONE,
  BELL_TOWER,
  BELL_TOWER_HEIGHT,
  HALFWAY_STONE,
  LOWLIGHT_STONE,
  PEATCUT_STONE,
  WEIR_HEIGHT,
  WEIR_STONE,
} from '../../stamps/sunkenMire';
import type { District, Placement, RegionSpec, SpawnZone, TilePoint } from '../types';
import { SUNKEN_MIRE_CLUSTERS } from './clusters';
import { CHUNKS, ZONE_OF } from './zones';

/*
 * Sunken Mire (POW-M9-02, regions/05-sunken-mire). 12 x 12 chunks of land, one level. This file is
 * authoritative for coordinates; the region doc is authoritative for intent, names and counts.
 * Its dungeons are POW-M9-03 part A; people, requests and places (part B) come after it.
 */

/**
 * Chunk rows: 12 of land, four of rock under them for the four dungeons (the first three in rows 12
 * and 13, the Weir in 14 and 15) and one for the twelve small ones.
 */
const CHUNK_ROWS = 17;

/** Biome by sketch letter (see `biomeLegend`). The hub's chunks are the walk's: its stamp covers them. */
const BIOME_OF: Record<string, string> = {
  '^': '^',
  P: 'w',
  w: 'w',
  u: 'u',
  V: 'u',
  a: 'a',
  B: 'a',
  d: 'd',
  e: 'e',
  '1': 'e',
  '2': 'e',
  '3': 'h',
  r: 'r',
  S: 'r',
  k: 'k',
  K: 'k',
  h: 'h',
  H: 'h',
  q: 'q',
  Q: 'q',
  t: 't',
  T: 't',
  L: 'r',
  x: 'x',
  '#': '#',
  '~': '~',
};

const LAND = '0';
const WALL = '5';
/** The columns of the pass chunk's mask cells that are open: all but the first and last. */
const PASS_CELLS = new Set([1, 2]);

/** A small stable hash, for the ragged edges between chunks. */
function hash(a: number, b: number, c: number): number {
  let h =
    (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + 509) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the mask the baker wants (4 x 4 cells a chunk). A cell on a chunk's
 * edge takes the neighbor's letter about a third of the time, so borders are ragged, except against
 * the cliffs, the Grey Bank and the pass, which stay as drawn.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const letter = (cx: number, cy: number): string => CHUNKS[cy]?.[cx] ?? '^';
  const fixed = (l: string): boolean => '^#P'.includes(l);
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < CHUNK_ROWS * 4; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const cx = Math.floor(x / 4);
      const cy = Math.floor(y / 4);
      const ix = x % 4;
      const iy = y % 4;
      let l = letter(cx, cy);
      const own = l;
      if (!fixed(l)) {
        const nx = ix === 0 ? -1 : ix === 3 ? 1 : 0;
        const ny = iy === 0 ? -1 : iy === 3 ? 1 : 0;
        const pick = (dx: number, dy: number, salt: number): void => {
          if (dx === 0 && dy === 0) return;
          const n = letter(cx + dx, cy + dy);
          if (!fixed(n) && hash(x, y, salt) % 100 < 34) l = n;
        };
        pick(nx, 0, 1);
        pick(0, ny, 2);
      }
      const walled = own === '^' || (own === 'P' && !PASS_CELLS.has(ix));
      b += walled ? '^' : (BIOME_OF[l] as string);
      e += walled ? WALL : LAND;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return { biomes, elevation };
}

/** Top left of each placed stamp. */
export const AT = {
  stiltwater: { x: 128, y: 128 },
  lowlight: { x: 258, y: 226 },
  peatcut: { x: 38, y: 164 },
  halfway: { x: 228, y: 292 },
  weir: { x: 160, y: 24 },
  desertYard: { x: 168, y: 4 },
  ford: { x: 205, y: 33 },
  bellIsle: { x: 258, y: 66 },
  still: { x: 166, y: 296 },
  court: { x: 70, y: 264 },
  rows: { x: 68, y: 70 },
  lastPosts: { x: 34, y: 326 },
  causewayEnd: { x: 358, y: 104 },
  reedwalkEnd: { x: 368, y: 140 },
  landing: { x: 326, y: 262 },
} as const;

/** Rows of the straight ruins, clear of the walk and of the Quiet Rows' front. */
const ROWS: readonly [string, number, number][] = [
  ['straight_rows_a', 34, 40],
  ['straight_rows_b', 72, 36],
  ['straight_rows_a', 98, 38],
  ['straight_rows_b', 38, 68],
  ['straight_rows_a', 98, 68],
  ['straight_rows_a', 34, 100],
  ['straight_rows_b', 70, 98],
  ['straight_rows_c', 98, 98],
];

const at = (o: { x: number; y: number }, p: { x: number; y: number }): TilePoint => ({
  x: o.x + p.x,
  y: o.y + p.y,
});

/** Where the ways in come out (section 5). Not wake points (D19). */
export const SUNKEN_MIRE_ARRIVALS = {
  causeway_end: { x: 377, y: 110 },
  reedwalk_end: { x: 377, y: 144 },
  boat_landing: { x: 332, y: 276 },
  drove_road: DROVE_ROAD.sunken_mire.land,
} as const;

const T = AT.stiltwater;
const mid = STILTWATER_GATE.lo + 1;
const nodes = {
  // The Duckwalk: from the causeway's end west to the walk's north side.
  a1: { x: 357, y: 110 },
  e1: { x: 322, y: 112 },
  e2: { x: 280, y: 110 },
  e3: { x: 236, y: 116 },
  n1: { x: T.x + mid, y: 116 },
  st_n: { x: T.x + mid, y: T.y - 1 },
  // North to the Weir.
  w1: { x: 178, y: 86 },
  w_s: { x: AT.weir.x + 15, y: AT.weir.y + 26 },
  // The drove road north, past the straight ruins and out through the cutting (POW-M9-06).
  d1: { x: 135, y: 76 },
  d2: { x: 140, y: 38 },
  d3: { x: DROVE_ROAD.sunken_mire.x, y: 0 },
  // West and south round Stiltwater.
  r1: { x: 130, y: 118 },
  r2: { x: 116, y: 132 },
  r3: { x: 113, y: T.y + mid },
  st_w: { x: T.x - 1, y: T.y + mid },
  p1: { x: 88, y: 180 },
  pc_e: { x: AT.peatcut.x + 26, y: AT.peatcut.y + 10 },
  r4: { x: 112, y: 228 },
  s1: { x: T.x + mid, y: 238 },
  st_s: { x: T.x + mid, y: T.y + STILTWATER_SIZE },
  s2: { x: 236, y: 238 },
  r5: { x: 240, y: 200 },
  st_e: { x: T.x + STILTWATER_SIZE, y: T.y + mid },
  // Lowlight, and on to the landing; Halfway House at the south road's end.
  ll_w: { x: AT.lowlight.x - 1, y: AT.lowlight.y + 11 },
  ll_e: { x: AT.lowlight.x + 28, y: AT.lowlight.y + 11 },
  l1: { x: 306, y: 246 },
  ld: { x: AT.landing.x - 1, y: AT.landing.y + 2 },
  h1: { x: 242, y: 266 },
  hh_n: { x: AT.halfway.x + 11, y: AT.halfway.y - 1 },
} as const;
type NodeId = keyof typeof nodes;

/** The Duckwalk, three boards wide everywhere. */
const WALK: readonly [NodeId, NodeId][] = [
  ['a1', 'e1'],
  ['e1', 'e2'],
  ['e2', 'e3'],
  ['e3', 'n1'],
  ['n1', 'st_n'],
  ['n1', 'w1'],
  ['w1', 'w_s'],
  ['n1', 'r1'],
  ['r1', 'd1'],
  ['d1', 'd2'],
  ['r1', 'r2'],
  ['r2', 'r3'],
  ['r3', 'st_w'],
  ['r3', 'p1'],
  ['p1', 'pc_e'],
  ['r3', 'r4'],
  ['r4', 's1'],
  ['s1', 'st_s'],
  ['s1', 's2'],
  ['s2', 'r5'],
  ['r5', 'st_e'],
  ['s2', 'll_w'],
  ['ll_e', 'l1'],
  ['l1', 'ld'],
  ['s2', 'h1'],
  ['h1', 'hh_n'],
];

/** Tiles between two of the Duckwalk's lamps. */
const LAMP_EVERY = 24;

/** A lamp beside the walk every 24 tiles, on the side the walk doesn't turn to. */
function lamps(): Placement[] {
  const out: Placement[] = [];
  const near = (p: TilePoint): boolean =>
    out.some((q) => Math.abs(q.x - p.x) < 8 && Math.abs(q.y - p.y) < 8);
  for (const [a, b] of WALK) {
    const p = nodes[a];
    const q = nodes[b];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len];
    for (let d = LAMP_EVERY / 2; d < len; d += LAMP_EVERY) {
      // Three tiles off the middle line is clear of the boards at any angle.
      const l = {
        x: Math.round(p.x + ux * d - uy * 3.4),
        y: Math.round(p.y + uy * d + ux * 3.4),
      };
      if (!near(l)) out.push({ kind: 'duck_lamp', stamp: 'duck_lamp', ...l });
    }
  }
  return out;
}

const stamp = (id: string, o: { x: number; y: number }): Placement => ({
  kind: id,
  stamp: id,
  x: o.x,
  y: o.y,
});

/** The dungeons' fragment markers: a quiet corner of a far room in each. */
const DUNGEON_FRAGMENTS: readonly Placement[] = [
  { kind: fragmentMarker('sm_f11'), ...STILL_BUILT.regionTile('t4', { x: 15, y: 1 }) },
  { kind: fragmentMarker('sm_f12'), ...BOG_COURT_BUILT.regionTile('c3', { x: 5, y: 5 }) },
  { kind: fragmentMarker('sm_f13'), ...QUIET_ROWS_BUILT.regionTile('r4', { x: 9, y: 1 }) },
  { kind: fragmentMarker('sm_f14'), ...WEIR_BUILT.regionTile('w4', { x: 5, y: 2 }) },
];

/** Where the working day finds each person (their place's slot; a test holds the two together). */
const PEOPLE_AT: readonly Placement[] = [
  { kind: 'npc.hettie', x: 172, y: 173 }, // stiltwater.lamp_deck
  { kind: 'npc.silas', x: 186, y: 148 }, // stiltwater.apothecary
  { kind: 'npc.morwen', x: 137, y: 148 }, // stiltwater.rune_house
  { kind: 'npc.lisbet', x: 236, y: 306 }, // halfway.deck
  { kind: 'npc.bede', x: 211, y: 148 }, // stiltwater.healers_house
  { kind: 'npc.nerys', x: 177, y: 44 }, // weir.steps
  { kind: 'npc.posy', x: 270, y: 237 }, // lowlight.boards
  { kind: 'npc.roz', x: 272, y: 245 }, // lowlight.jetty
  { kind: 'npc.col', x: 44, y: 180 }, // peatcut.stacks
  { kind: 'npc.ivo', x: 137, y: 196 }, // stiltwater.inn
  { kind: 'npc.tam', x: 157, y: 148 }, // stiltwater.stilt_shop
  { kind: 'npc.petra', x: 184, y: 198 }, // stiltwater.petra_counter
  { kind: 'npc.gil', x: 168, y: 148 }, // stiltwater.smithy
  { kind: 'npc.agnes', x: 46, y: 174 }, // peatcut.kiln
  { kind: 'npc.crake', x: 56, y: 339 }, // last_posts.planks
];

const placements: Placement[] = [
  // The ways to the other regions.
  ...crossingsIn('sunken_mire'),
  stamp('stiltwater', AT.stiltwater),
  stamp('lowlight', AT.lowlight),
  stamp('peatcut', AT.peatcut),
  stamp('halfway_house', AT.halfway),
  stamp('weir_front', AT.weir),
  stamp('desert_yard', AT.desertYard),
  stamp('drovers_ford', AT.ford),
  stamp('bell_isle', AT.bellIsle),
  stamp('still_front', AT.still),
  stamp('court_front', AT.court),
  stamp('rows_front', AT.rows),
  ...ROWS.map(([id, x, y]) => stamp(id, { x, y })),
  stamp('last_posts', AT.lastPosts),
  stamp('causeway_end', AT.causewayEnd),
  stamp('reedwalk_end', AT.reedwalkEnd),
  stamp('mire_landing', AT.landing),
  ...lamps(),
  // Sights above the player's tier (section 7): the Crown's stones over the northern cliffs, a glow
  // like glass past the Weir, and tall shapes in the fog past the Grey Bank.
  stamp('mire_far_stones', { x: 282, y: 62 }),
  stamp('mire_far_glass', { x: 200, y: 26 }),
  stamp('mire_far_shapes', { x: 28, y: 330 }),
  // Gulper, the field boss, in its wallow (POW-M9-02). It works the bog after dark.
  { kind: 'spawner.gulper', ...GULPER_WALLOW },
  // Gathering, fishing and the ways down into the water.
  ...SUNKEN_MIRE_CLUSTERS,
  // The mini-dungeons' mouths; the one in Stiltwater is a hatch in the town's own boards.
  ...Object.values(SM_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  // The dungeons (POW-M9-03 part A): their rooms in the rock, and their mouths and back doors.
  ...SUNKEN_MIRE_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Its people, each where the working day finds them (POW-M9-03 part B).
  ...PEOPLE_AT,
  // Its places of interest, and the sealed shaft in the straight ruins (section 13).
  ...SUNKEN_MIRE_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp)] : [])),
  stamp('sm_sealed_shaft', { x: 62, y: 108 }),
  // The places its requests, quest lines and hidden quests send people to.
  ...SM_REQUEST_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  ...[...SM_SINGULAR_SITES, ...FORM_SITES.sunken_mire!].map((v) => ({
    kind: v.kind,
    x: v.x,
    y: v.y,
  })),
  // Its secrets in the open: a chest each, and what wakes it.
  stamp('sm_poi_yard', SM_YARD_AT),
  ...SM_PUZZLE_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  { kind: 'fixture.sm_rubbing', ...SM_RUBBING_AT },
  ...SM_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Old writing (POW-M10-04).
  ...SM_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
  ...DUNGEON_FRAGMENTS,
];

const districts: District[] = STILTWATER_PARTS.map((p) => ({
  id: p.id,
  kind: p.kind,
  x: T.x + p.rect.x,
  y: T.y + p.rect.y,
  w: p.rect.w,
  h: p.rect.h,
}));

const { biomes, elevation } = masks();

/** The six Waystones' tiles, from the stamps that stand them (waystones.ts holds the same tiles). */
export const SUNKEN_MIRE_STONES = {
  lamp_deck: at(AT.stiltwater, STILTWATER_STONE),
  lowlight: at(AT.lowlight, LOWLIGHT_STONE),
  peatcut: at(AT.peatcut, PEATCUT_STONE),
  halfway_house: at(AT.halfway, HALFWAY_STONE),
  weir_steps: at(AT.weir, WEIR_STONE),
  bell_tower: at(AT.bellIsle, BELL_STONE),
} as const;

/** The four dungeons' return secrets, each held by its own rooms (section 8). */
const DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Still's cold cellar, through the drowned pipe.
  { id: 'still_cold_cellar' },
  // The Bog Court clerk's drawer, for a mark carried from the front door.
  { id: 'court_clerks_drawer' },
  // The Quiet Rows' side aisle, open while every lamp is out.
  { id: 'rows_side_aisle' },
  // The Weir's lock-keeper's loft, by the old culvert.
  { id: 'weir_loft', skill: 'skill.delving' },
];

/** Stiltwater's four bridges, as an open tile of each. */
export const STILTWATER_BRIDGES = {
  north: at(T, { x: mid, y: 0 }),
  south: at(T, { x: mid, y: STILTWATER_SIZE - 1 }),
  west: at(T, { x: 0, y: mid }),
  east: at(T, { x: STILTWATER_SIZE - 1, y: mid }),
} as const;

/** Land chunks with no discoverable yet. POW-M9-03's thirty places only shrink it. */
export const SUNKEN_MIRE_PENDING_DISCOVERABLES: readonly string[] = [];

/** One spawn zone a chunk, for each chunk whose sketch letter has a zone (section 3). */
function zones(): SpawnZone[] {
  const out: SpawnZone[] = [];
  const t = 32;
  CHUNKS.forEach((row, cy) => {
    for (let cx = 0; cx < row.length; cx++) {
      const z = ZONE_OF[row[cx] as string];
      if (!z) continue;
      const x0 = cx * t;
      const y0 = cy * t;
      out.push({
        id: `${z.id}_${cx}_${cy}`,
        roster: z.roster,
        polygon: [
          { x: x0, y: y0 },
          { x: x0 + t - 1, y: y0 },
          { x: x0 + t - 1, y: y0 + t - 1 },
          { x: x0, y: y0 + t - 1 },
        ],
      });
    }
  });
  return out;
}

export const SUNKEN_MIRE: RegionSpec = {
  id: 'sunken_mire',
  seed: 20260512,
  chunks: { w: 12, h: CHUNK_ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    '^': 'peaks',
    w: 'weirpools',
    u: 'straightruins',
    a: 'alderswamp',
    d: 'drownedwood',
    e: 'eelshallows',
    r: 'duckwalk',
    k: 'peatfields',
    h: 'lanternreeds',
    q: 'quakingbog',
    t: 'stillmarsh',
    x: 'lastposts',
    '#': 'greybank',
    '~': 'sea',
  },
  wander: 6,
  biomes,
  elevation,
  roads: {
    nodes,
    edges: [
      ...WALK.map(([a, b]) => ({ a, b, width: 3, surface: 'boards' as const })),
      { a: 'd2', b: 'd3', width: 5, surface: 'dirt' },
    ],
  },
  rivers: [],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: [
    { id: 'lamp_mast', x: T.x + LAMP_MAST.x, y: T.y + LAMP_MAST.y - LAMP_MAST_HEIGHT + 1 },
    { id: 'drowned_bell_tower', ...at(AT.bellIsle, BELL_TOWER) },
    { id: 'weir_gatehouse', x: AT.weir.x + 9, y: AT.weir.y + 6 },
  ],
  landmarkHeights: {
    lamp_mast: LAMP_MAST_HEIGHT,
    drowned_bell_tower: BELL_TOWER_HEIGHT,
    weir_gatehouse: WEIR_HEIGHT,
  },
  districts,
  arrivals: Object.entries(SUNKEN_MIRE_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  wakePoints: [],
  waystones: WAYSTONES['sunken_mire'] ?? [],
  secrets: [
    ...DUNGEON_SECRETS,
    ...SM_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: SUNKEN_MIRE_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: SUNKEN_MIRE_PENDING_DISCOVERABLES,
};
