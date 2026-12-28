import { CR_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { CR_REQUEST_SITES } from '../../../pois/crownRequestSites';
import { CR_COOK_YARD_AT, CR_PUZZLE_SITES } from '../../../pois/crownSecrets';
import { FORM_SITES } from '../../../pois/formSites';
import { CR_SINGULAR_SITES } from '../../../pois/crownSingularSites';
import { CROWN_POIS } from '../../../regions/crown/pois/pois';
import { CR_REGION_SECRETS } from '../../../regions/crown/pois/secrets';
import { crossingsIn, LEDGE_ROAD, MULE_ROAD } from '../../crossings';
import {
  DRIFT_STONES,
  ISLANDS,
  stairHeadKind,
  UNDER_SPOTS,
  UNDERCITY,
  type DriftStone,
} from '../../drift';
import {
  COLD_FORGE_AT,
  COLD_FORGE_SIZE,
  EAST_GATE_STONE,
  HIGH_STONE,
  LIGHTNING_HOUSE_AT,
  LIGHTNING_HOUSE_HEIGHT,
  LODGE_STONE,
  PALACE_AT,
  PALACE_HEIGHT,
  PALACE_STONE,
  WEST_GATE_STONE,
} from '../../stamps/crown';
import { EVENING_BUILT, GARRISON_BUILT, HIGH_SEAT_BUILT, KEEP_BUILT } from '../../dungeons/crown';
import { CR_MOUTHS } from '../../dungeons/crownMinis';
import { CROWN_BUILT } from '../../dungeons/registry';
import { WAYSTONES } from '../../waystones';
import type { Placement, RegionSpec, SpawnZone, TilePoint } from '../types';
import { cityStamp, CITY_PLANS } from '../../stamps/crownCity';
import { CROWN_CITY } from './city';
import { CROWN_CLUSTERS } from './clusters';
import { CHUNKS, DRIFT_RIM, ZONE_OF } from './zones';

/*
 * The Crown (POW-M9-08, regions/08-the-crown). 12 x 12 chunks of land on one level round a hole in the
 * middle that is open sky, with the palace and nine smaller pieces of the city hanging in it, and seven
 * rows of rock under it: the undercity's streets in the first three. The rows below those hold the rooms of
 * its dungeons (part B). This file is authoritative for coordinates; the region doc is authoritative for
 * intent, names and counts.
 */

const CHUNK_ROWS = 19;

/** Biome by sketch letter (see `biomeLegend`). */
const BIOME_OF: Record<string, string> = {
  '^': '^',
  d: 'd',
  s: 's',
  t: 't',
  w: 'w',
  r: 'r',
  c: 'r',
  G: 'r',
  F: 'r',
  L: 'r',
  M: 'r',
  I: 'u',
  g: 'g',
  o: 'o',
  u: 'u',
};

const LAND = '1';
const WALL = '5';
/** The rows of a pass chunk's mask cells that are open. */
const PASS_CELLS = new Set([1, 2]);
const PASSES = 'GFLMI';

/** A small stable hash, for the ragged edges between chunks. */
function hash(a: number, b: number, c: number): number {
  let h =
    (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + 808) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the mask the baker wants (4 x 4 cells a chunk). A cell on a chunk's edge
 * takes a neighbor's letter about a third of the time, so borders are ragged; the sky keeps its line,
 * which the baker's own wander breaks up, and a strip of land beside it is the drift's rim. Where open
 * ground meets the scarp some cells are rock. None of it where a stamp or a road needs the ground.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const letter = (cx: number, cy: number): string => CHUNKS[cy]?.[cx] ?? '^';
  const fixed = (l: string): boolean => l === '^' || l === 'd' || PASSES.includes(l);
  const cell = (x: number, y: number): string => {
    const cx = Math.floor(x / 4);
    const cy = Math.floor(y / 4);
    let l = letter(cx, cy);
    if (fixed(l)) return l;
    const nx = x % 4 === 0 ? -1 : x % 4 === 3 ? 1 : 0;
    const ny = y % 4 === 0 ? -1 : y % 4 === 3 ? 1 : 0;
    const pick = (dx: number, dy: number, salt: number): void => {
      if (dx === 0 && dy === 0) return;
      const n = letter(cx + dx, cy + dy);
      if (!fixed(n) && hash(x, y, salt) % 100 < 34) l = n;
    };
    pick(nx, 0, 1);
    pick(0, ny, 2);
    return l;
  };
  const kept = keptCells();
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < CHUNK_ROWS * 4; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const l = cell(x, y);
      const by = (test: (n: string) => boolean, r = 1): boolean =>
        [
          [r, 0],
          [-r, 0],
          [0, r],
          [0, -r],
        ].some(([dx, dy]) => test(cell(x + (dx as number), y + (dy as number))));
      const shut = l === '^' || (PASSES.includes(l) && !PASS_CELLS.has(y % 4));
      const spur =
        !fixed(l) && !kept.has(y * 48 + x) && by((n) => n === '^') && hash(x, y, 3) % 100 < 40;
      const rock = shut || spur;
      const rim = !fixed(l) && by((n) => n === 'd');
      b += rock ? '^' : rim ? 'e' : (BIOME_OF[l] as string);
      e += rock ? WALL : LAND;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return { biomes, elevation };
}

/** Top left of each placed stamp. */
export const AT = {
  westGate: { x: 0, y: 196 },
  eastGate: { x: 356, y: 132 },
  climbTop: { x: 36, y: 232 },
  readGate: { x: 36, y: 268 },
  ropeTop: { x: 330, y: 62 },
  tunnelMouth: { x: 334, y: 172 },
  ironYard: { x: 352, y: 327 },
  firstCamp: { x: 48, y: 214 },
  coldForge: { x: 172, y: 222 },
  lodge: { x: 326, y: 258 },
  lightningHouse: { x: 44, y: 62 },
  garrison: { x: 98, y: 283 },
  evening: { x: 66, y: 164 },
  longGlide: { x: 206, y: 342 },
  leaningWall: { x: 226, y: 265 },
  nursery: { x: 332, y: 281 },
} as const;

/** Blocks of the outer courts, off the road. */
export const RUINS: readonly (TilePoint & { stamp: string })[] = [
  { stamp: 'cr_ruin_a', x: 130, y: 222 },
  { stamp: 'cr_ruin_b', x: 230, y: 236 },
  { stamp: 'cr_ruin_c', x: 124, y: 258 },
  { stamp: 'cr_ruin_a', x: 226, y: 312 },
  { stamp: 'cr_ruin_b', x: 268, y: 312 },
  { stamp: 'cr_ruin_c', x: 60, y: 284 },
  { stamp: 'cr_ruin_a', x: 162, y: 314 },
];

/** Where lightning likes to come down: off the paths of the storm rim. */
export const SPIRE_RINGS: readonly TilePoint[] = [
  { x: 82, y: 40 },
  { x: 100, y: 84 },
  { x: 302, y: 42 },
  { x: 328, y: 36 },
];

/** The pads the stones land beside on the mainland: each side of the land has its own shape of stamp. */
function pads(): Placement[] {
  const out: Placement[] = [];
  const pad = (stamp: string, x: number, y: number): void =>
    void out.push({ kind: stamp, stamp, x, y });
  const by = (id: string): DriftStone => DRIFT_STONES.find((s) => s.id === id) as DriftStone;
  for (const id of ['west', 'rim']) pad('cr_pad_w', by(id).a.x - 10, by(id).a.y - 2);
  for (const id of ['north_east', 'east']) pad('cr_pad_e', by(id).b.x - 3, by(id).b.y - 2);
  for (const id of ['south_west', 'kings_ferry'])
    pad('cr_pad_n', by(id).a.x + (by(id).w >> 1) - 4, by(id).a.y - 3);
  return out;
}

const at = (o: { x: number; y: number }, p: { x: number; y: number }): TilePoint => ({
  x: o.x + p.x,
  y: o.y + p.y,
});

/** Where the ways in come out. Not wake points (D19). */
export const CROWN_ARRIVALS = {
  west_gate: { x: 6, y: 208 },
  east_gate: { x: 377, y: 144 },
  ledge_road: LEDGE_ROAD.crown.land,
  mule_road: MULE_ROAD.crown.land,
  climb_top: at(AT.climbTop, { x: 7, y: 7 }),
  read_gate: at(AT.readGate, { x: 7, y: 7 }),
  rope_top: at(AT.ropeTop, { x: 7, y: 7 }),
  tunnel_mouth: at(AT.tunnelMouth, { x: 7, y: 7 }),
  iron_yard: at(AT.ironYard, { x: 28, y: 8 }),
} as const;

const F = AT.coldForge;
const nodes = {
  // The King's Road: from the western gate to the Cold Forge, and round by the east to the other gate.
  wg: { x: 25, y: 208 },
  w1: { x: 112, y: 208 },
  w2: { x: 158, y: 240 },
  fg_w: { x: F.x, y: F.y + 18 },
  fg_e: { x: F.x + COLD_FORGE_SIZE.w - 1, y: F.y + 18 },
  e1: { x: 254, y: 226 },
  e2: { x: 304, y: 210 },
  e3: { x: 304, y: 146 },
  eg: { x: 356, y: 144 },
  // The southern half of the ring, through the courts.
  s1: { x: 90, y: 250 },
  s2: { x: 88, y: 304 },
  s3: { x: 160, y: 304 },
  s4: { x: 192, y: 298 },
  fg_s: { x: F.x + 19, y: F.y + COLD_FORGE_SIZE.h - 1 },
  s5: { x: 252, y: 300 },
  s6: { x: 304, y: 284 },
  // The two roads anybody can walk: the caravan ledge from the west, and the mule track from the east.
  lr_w: { x: 0, y: LEDGE_ROAD.crown.y },
  lr_1: { x: 40, y: LEDGE_ROAD.crown.y },
  mr_e: { x: 383, y: MULE_ROAD.crown.y },
  mr_1: { x: 346, y: MULE_ROAD.crown.y },
  // Tracks off it.
  lh_s: { x: 56, y: 90 },
  lh_1: { x: 60, y: 140 },
  lh_2: { x: 58, y: 206 },
  rim: { x: 112, y: 71 },
  ev_s: { x: 78, y: 182 },
  ev_1: { x: 78, y: 206 },
  ga_s: { x: 111, y: 301 },
  gl_n: { x: 213, y: 341 },
  gl_1: { x: 206, y: 302 },
  lo_w: { x: 325, y: 268 },
  iy_w: { x: 351, y: 337 },
  iy_1: { x: 306, y: 330 },
  rp_s: { x: 337, y: 74 },
  rp_1: { x: 332, y: 142 },
  kf: { x: 207, y: 202 },
  kf_1: { x: 207, y: 221 },
} as const;
type NodeId = keyof typeof nodes;

const ROAD: readonly [NodeId, NodeId][] = [
  ['wg', 'w1'],
  ['w1', 'w2'],
  ['w2', 'fg_w'],
  ['fg_e', 'e1'],
  ['e1', 'e2'],
  ['e2', 'e3'],
  ['e3', 'eg'],
  ['w1', 's1'],
  ['s1', 's2'],
  ['s2', 's3'],
  ['s3', 's4'],
  ['fg_s', 's4'],
  ['s4', 's5'],
  ['s5', 's6'],
  ['s6', 'e2'],
  ['kf', 'kf_1'],
];
const TRACKS: readonly [NodeId, NodeId][] = [
  ['lr_1', 's2'],
  ['mr_1', 'e2'],
  ['lh_s', 'lh_1'],
  ['lh_1', 'lh_2'],
  ['lh_s', 'rim'],
  ['ev_s', 'ev_1'],
  ['gl_1', 'gl_n'],
  ['s6', 'lo_w'],
  ['s6', 'iy_1'],
  ['iy_1', 'iy_w'],
  ['rp_s', 'rp_1'],
];

const stamp = (id: string, o: { x: number; y: number }): Placement => ({
  kind: id,
  stamp: id,
  x: o.x,
  y: o.y,
});

/** Overcast, the field boss, asleep at the top of the storm rim by day (`regions/crown/roamers`). */
export const OVERCAST_REST: TilePoint = { x: 56, y: 33 };

/** Where the working day finds each hermit (their place's slot; a test holds the two together). */
const PEOPLE_AT: readonly Placement[] = [
  { kind: 'npc.maud', x: 231, y: 270 }, // leaning_wall.wall
  { kind: 'npc.aldous', x: 16, y: 211 }, // west_gate.post
  { kind: 'npc.hester', x: 263, y: 178 }, // hesters_stone.garden
  { kind: 'npc.ambrose', x: 340, y: 268 }, // woodwards_lodge.stacks
  { kind: 'npc.winifred', x: 62, y: 226 }, // first_camp.fire
  { kind: 'npc.roswell', x: 58, y: 79 }, // lightning_house.pens
];

const placements: Placement[] = [
  // The ways to the other regions.
  ...crossingsIn('crown'),
  { kind: 'fixture.cross_mirror_stair_crown', x: 2, y: 208 },
  { kind: 'fixture.cross_pilgrims_way_crown', x: 381, y: 144 },
  stamp('cr_west_gate', AT.westGate),
  stamp('cr_east_gate', AT.eastGate),
  stamp('cr_climb_top', AT.climbTop),
  stamp('cr_read_gate', AT.readGate),
  stamp('cr_rope_top', AT.ropeTop),
  stamp('cr_tunnel_mouth', AT.tunnelMouth),
  stamp('cr_iron_yard', AT.ironYard),
  stamp('cr_first_camp', AT.firstCamp),
  stamp('cr_cold_forge', AT.coldForge),
  stamp('cr_lodge', AT.lodge),
  stamp('cr_lightning_house', AT.lightningHouse),
  stamp('cr_garrison_front', AT.garrison),
  stamp('cr_evening_front', AT.evening),
  stamp('cr_long_glide', AT.longGlide),
  // The drift: its islands, the pads its stones land beside, and the streets under it.
  stamp('cr_palace', ISLANDS.palace),
  stamp('cr_keep', ISLANDS.keep),
  stamp('cr_island_a', ISLANDS.a),
  stamp('cr_island_b', ISLANDS.b),
  stamp('cr_island_c', ISLANDS.c),
  stamp('cr_island_e', ISLANDS.e),
  stamp('cr_island_s', ISLANDS.s),
  stamp('cr_high_isle', ISLANDS.waystone),
  stamp('cr_hester', ISLANDS.hester),
  ...pads(),
  stamp('cr_undercity', UNDERCITY),
  ...UNDER_SPOTS.flatMap((s) => [
    stamp('cr_stair_head', { x: s.head.x - 2, y: s.head.y - 2 }),
    { kind: stairHeadKind(s.id), ...s.head },
  ]),
  ...RUINS.map((r) => stamp(r.stamp, r)),
  ...CROWN_CITY.map((r) => stamp(cityStamp(r.kind, r.watched === true), r)),
  ...SPIRE_RINGS.map((r) => stamp('cr_spire_ring', r)),
  { kind: 'spawner.overcast', ...OVERCAST_REST },
  // Gathering and fishing.
  ...CROWN_CLUSTERS,
  // The mini-dungeons' mouths.
  ...Object.values(CR_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  // The dungeons (part B): their rooms in the rock, and their mouths.
  ...CROWN_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Its hermits, and the two pieces of ground that are only theirs.
  ...PEOPLE_AT,
  stamp('cr_maud_yard', AT.leaningWall),
  stamp('cr_nursery', AT.nursery),
  // Its places of interest.
  ...CROWN_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp)] : [])),
  // The places its requests, quest lines and hidden quests send people to.
  ...[...CR_REQUEST_SITES, ...CR_SINGULAR_SITES, ...FORM_SITES.crown!].map((v) => ({ ...v })),
  // Its secrets in the open: a chest each, and what wakes it.
  stamp('cr_poi_cook_yard', CR_COOK_YARD_AT),
  ...CR_PUZZLE_SITES.map((v) => ({ ...v })),
  ...CR_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Old writing (POW-M10-04).
  ...CR_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
  // The dungeons' own: a quiet corner of a far room in each.
  { kind: fragmentMarker('cr_f15'), ...KEEP_BUILT.regionTile('k4', { x: 11, y: 12 }) },
  { kind: fragmentMarker('cr_f16'), ...GARRISON_BUILT.regionTile('e4', { x: 14, y: 3 }) },
  { kind: fragmentMarker('cr_f17'), ...EVENING_BUILT.regionTile('l3', { x: 3, y: 3 }) },
  { kind: fragmentMarker('cr_f18'), ...HIGH_SEAT_BUILT.regionTile('h0', { x: 24, y: 9 }) },
];

/** The four dungeons' return secrets, each held by its own rooms. */
const DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Keep in Pieces: the loft's chains meet in two places.
  { id: 'keep_other_landing' },
  // The Empty Garrison: three soldiers where the picture has them.
  { id: 'garrison_honor_guard' },
  // The Long Evening: somebody has called for the coats.
  { id: 'evening_cloakroom' },
  // The High Seat: the room off the crown hall.
  { id: 'robing_room' },
];

/** The mask cells a stamp or a road stands on, with a few tiles to spare. */
function keptCells(): Set<number> {
  const out = new Set<number>();
  const keep = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = Math.floor(y0 / 8); y <= Math.floor(y1 / 8); y++)
      for (let x = Math.floor(x0 / 8); x <= Math.floor(x1 / 8); x++) out.add(y * 48 + x);
  };
  for (const o of Object.values(AT)) keep(o.x - 4, o.y - 4, o.x + 32, o.y + 28);
  for (const o of [...RUINS, ...SPIRE_RINGS]) keep(o.x - 4, o.y - 4, o.x + 20, o.y + 18);
  for (const o of CROWN_CITY) {
    const { w, h } = CITY_PLANS[o.kind];
    keep(o.x - 2, o.y - 2, o.x + w + 1, o.y + h + 1);
  }
  for (const s of UNDER_SPOTS) keep(s.head.x - 8, s.head.y - 8, s.head.x + 8, s.head.y + 8);
  for (const c of CROWN_CLUSTERS) keep(c.x - 4, c.y - 4, c.x + 4, c.y + 4);
  const ends: readonly [NodeId, NodeId][] = [
    ['lr_w', 'lr_1'],
    ['mr_e', 'mr_1'],
  ];
  for (const [a, b] of [...ROAD, ...TRACKS, ...ends]) {
    const [p, q] = [nodes[a], nodes[b]];
    const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4);
    for (let i = 0; i <= n; i++) {
      const x = p.x + ((q.x - p.x) * i) / n;
      const y = p.y + ((q.y - p.y) * i) / n;
      keep(x - 8, y - 8, x + 8, y + 8);
    }
  }
  return out;
}

const { biomes, elevation } = masks();

/** The six Waystones' tiles, from the stamps that stand them (waystones.ts holds the same tiles). */
export const CROWN_STONES = {
  west_gate: at(AT.westGate, WEST_GATE_STONE),
  cold_forge: at(AT.coldForge, COLD_FORGE_AT.stone),
  lodge: at(AT.lodge, LODGE_STONE),
  east_gate: at(AT.eastGate, EAST_GATE_STONE),
  palace_steps: at(ISLANDS.palace, PALACE_STONE),
  high_stone: at(ISLANDS.waystone, HIGH_STONE),
} as const;

/** Land chunks with no discoverable yet. The thirty places only shrink it. */
export const CROWN_PENDING_DISCOVERABLES: readonly string[] = [];

/** The drift's rim first, then one spawn zone a chunk for each chunk whose sketch letter has one. */
function zones(): SpawnZone[] {
  const box = (x0: number, y0: number, x1: number, y1: number): TilePoint[] => [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
  const out: SpawnZone[] = DRIFT_RIM.map((r) => ({
    id: r.id,
    roster: 'roster.cr_drift',
    polygon: box(r.x0, r.y0, r.x1, r.y1),
  }));
  const t = 32;
  CHUNKS.forEach((row, cy) => {
    for (let cx = 0; cx < row.length; cx++) {
      const z = ZONE_OF[row[cx] as string];
      if (!z) continue;
      out.push({
        id: `${z.id}_${cx}_${cy}`,
        roster: z.roster,
        polygon: box(cx * t, cy * t, cx * t + t - 1, cy * t + t - 1),
      });
    }
  });
  return out;
}

export const CROWN: RegionSpec = {
  id: 'crown',
  seed: 20260808,
  chunks: { w: 12, h: CHUNK_ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    '^': 'crownscarp',
    d: 'opensky',
    r: 'kingsverge',
    o: 'outercourts',
    t: 'hangingterraces',
    w: 'crownwood',
    s: 'stormrim',
    e: 'driftrim',
    g: 'gildedhalls',
    u: 'lowerstreets',
  },
  wander: 4,
  biomes,
  elevation,
  roads: {
    nodes,
    edges: [
      ...ROAD.map(([a, b]) => ({ a, b, width: 4, surface: 'king' as const })),
      { a: 'lr_w', b: 'lr_1', width: 5, surface: 'packed' },
      { a: 'mr_e', b: 'mr_1', width: 5, surface: 'dirt' },
      ...TRACKS.map(([a, b]) => ({ a, b, width: 2, surface: 'dirt' as const })),
    ],
  },
  rivers: [],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: [
    {
      id: 'palace',
      x: ISLANDS.palace.x + PALACE_AT.x,
      y: ISLANDS.palace.y + PALACE_AT.y - PALACE_HEIGHT + 1,
    },
    {
      id: 'lightning_house',
      x: AT.lightningHouse.x + LIGHTNING_HOUSE_AT.x,
      y: AT.lightningHouse.y + LIGHTNING_HOUSE_AT.y - LIGHTNING_HOUSE_HEIGHT + 1,
    },
  ],
  landmarkHeights: { palace: PALACE_HEIGHT, lightning_house: LIGHTNING_HOUSE_HEIGHT },
  districts: [],
  arrivals: Object.entries(CROWN_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  wakePoints: [],
  waystones: WAYSTONES['crown'] ?? [],
  secrets: [
    ...DUNGEON_SECRETS,
    ...CR_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: CROWN_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: CROWN_PENDING_DISCOVERABLES,
};
