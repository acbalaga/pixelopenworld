import { FROST_BURROW, RIMEBACK_PASTURE } from '../../../regions/frostspine/roamers';
import { crossingsIn, MULE_ROAD, SALT_ROAD } from '../../crossings';
import { FS_MOUTHS } from '../../dungeons/frostspineMinis';
import { FROSTSPINE_BUILT } from '../../dungeons/registry';
import { SLED_RUNS } from '../../sledRuns';
import { WAYSTONES } from '../../waystones';
import {
  BASE_CAMP_STONE,
  BEACON_AT,
  BEACON_HEIGHT,
  BEACON_STONE,
  BELL_COURT_GATE,
  BELL_COURT_STONE,
  PILGRIMS_STONE,
  SNOWLINE_STONE,
} from '../../stamps/frostspine';
import {
  ABBEY_TOWER_HEIGHT,
  BELL_TOWER_AT,
  HIGHHEARTH_GATE,
  HIGHHEARTH_PARTS,
  HIGHHEARTH_SIZE,
  HIGHHEARTH_STONE,
} from '../../stamps/highhearth';
import {
  BLUE_STAIR_BUILT,
  PILGRIMS_WAY_BUILT,
  THOUSAND_STEPS_BUILT,
  UNDERSNOW_BUILT,
} from '../../dungeons/frostspine';
import { FS_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { FS_REQUEST_SITES } from '../../../pois/frostspineRequestSites';
import {
  FS_CARVER_YARD_AT,
  FS_ICE_ROOM_AT,
  FS_PUZZLE_SITES,
} from '../../../pois/frostspineSecrets';
import { FORM_SITES } from '../../../pois/formSites';
import { FS_SINGULAR_SITES } from '../../../pois/frostspineSingularSites';
import { FS_TRIAL_SITES } from '../../../pois/frostspineTrialSites';
import { FROSTSPINE_POIS } from '../../../regions/frostspine/pois/pois';
import { FS_REGION_SECRETS } from '../../../regions/frostspine/pois/secrets';
import type { District, Placement, RegionSpec, SpawnZone, TilePoint } from '../types';
import { FROSTSPINE_CLUSTERS } from './clusters';
import { CHUNKS, ZONE_OF } from './zones';

/*
 * Frostspine (POW-M9-04, regions/06-frostspine). 12 x 12 chunks of land on two levels: the slopes, and
 * the heights (the White and the summit) behind a band of cliff that is climbed or, going the other
 * way, sledded. This file is authoritative for coordinates; the region doc is authoritative for
 * intent, names and counts. Its dungeons are POW-M9-05 part A; people, requests and places (part B)
 * come after them.
 */

/**
 * Chunk rows: 12 of land, four of rock under them for the four dungeons (the first three in rows 12
 * and 13, the Pilgrims' Way in 14 and 15) and one for the twelve small ones.
 */
const CHUNK_ROWS = 17;

/** Biome by sketch letter (see `biomeLegend`). The hub's chunks are the road's: its stamp covers them. */
const BIOME_OF: Record<string, string> = {
  '#': '^',
  '^': '^',
  P: 'r',
  H: 'r',
  r: 'r',
  L: 'r',
  '1': 'r',
  p: 'p',
  '2': 'p',
  f: 'f',
  S: 'f',
  '3': 'f',
  t: 't',
  T: 't',
  v: 'v',
  V: 'v',
  g: 'g',
  G: 'g',
  c: 'c',
  C: 'c',
  s: 's',
  w: 'w',
  B: 'w',
  i: 'i',
  I: 'i',
};

const LAND = '1';
const HEIGHTS = '2';
const WALL = '5';
/** The sketch letters that stand on the upper level. */
const HIGH_LETTERS = 'wBiI';
/** The rows of the pass chunk's mask cells, and the columns of the Highgate yard's, that are open. */
const PASS_CELLS = new Set([1, 2]);

/** A small stable hash, for the ragged edges between chunks. */
function hash(a: number, b: number, c: number): number {
  let h =
    (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + 611) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the mask the baker wants (4 x 4 cells a chunk). A cell on a chunk's edge
 * takes a neighbor's letter of its own level about a third of the time, so borders are ragged. The
 * outermost cells of the heights are the cliff: a band of rock eight tiles deep. Where open ground
 * meets a wall or the cliff's foot, some cells are rock too, so no edge runs ruler straight; none
 * where a stamp or a road needs the ground.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const rows = CHUNK_ROWS * 4;
  const letter = (cx: number, cy: number): string => CHUNKS[cy]?.[cx] ?? '^';
  const walled = (l: string): boolean => l === '^' || l === '#';
  const high = (l: string): boolean => HIGH_LETTERS.includes(l);
  const fixed = (l: string): boolean => walled(l) || 'PH1'.includes(l);
  const cell = (x: number, y: number): string => {
    const cx = Math.floor(x / 4);
    const cy = Math.floor(y / 4);
    let l = letter(cx, cy);
    if (fixed(l)) return l;
    const ix = x % 4;
    const iy = y % 4;
    const nx = ix === 0 ? -1 : ix === 3 ? 1 : 0;
    const ny = iy === 0 ? -1 : iy === 3 ? 1 : 0;
    const pick = (dx: number, dy: number, salt: number): void => {
      if (dx === 0 && dy === 0) return;
      const n = letter(cx + dx, cy + dy);
      if (!fixed(n) && high(n) === high(l) && hash(x, y, salt) % 100 < 34) l = n;
    };
    pick(nx, 0, 1);
    pick(0, ny, 2);
    return l;
  };
  const kept = keptCells();
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < rows; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const l = cell(x, y);
      const shut =
        walled(l) || (l === 'P' && !PASS_CELLS.has(y % 4)) || (l === '1' && !PASS_CELLS.has(x % 4));
      const rim =
        high(l) &&
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ].some(([dx, dy]) => {
          const n = cell(x + (dx as number), y + (dy as number));
          return !walled(n) && !high(n);
        });
      const beside = (test: (n: string) => boolean): boolean =>
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => test(cell(x + (dx as number), y + (dy as number))));
      const spur =
        !fixed(l) &&
        !kept.has(y * 48 + x) &&
        ((beside(walled) && hash(x, y, 3) % 100 < 42) ||
          (!high(l) && beside(high) && hash(x, y, 4) % 100 < 34));
      const rock = shut || rim || spur;
      b += rock ? '^' : (BIOME_OF[l] as string);
      e += rock ? WALL : high(l) ? HEIGHTS : LAND;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return { biomes, elevation };
}

/** Top left of each placed stamp. */
export const AT = {
  highhearth: { x: 160, y: 160 },
  snowline: { x: 98, y: 322 },
  baseCamp: { x: 162, y: 292 },
  bellCourt: { x: 322, y: 163 },
  pilgrims: { x: 2, y: 164 },
  beacon: { x: 262, y: 64 },
  summit: { x: 132, y: 66 },
  blueStair: { x: 70, y: 230 },
  undersnow: { x: 324, y: 264 },
  thousandSteps: { x: 70, y: 132 },
  highgateYard: { x: 168, y: 371 },
  chimneyTop: { x: 238, y: 372 },
  railMouth: { x: 72, y: 353 },
  guidesWall: { x: 148, y: 118 },
  ledgeWall: { x: 338, y: 118 },
  cragWall: { x: 48, y: 86 },
  blueWall: { x: 301, y: 86 },
  hermitsTunnel: { x: 40, y: 243 },
} as const;

/** Warm huts, off the road: where a trip between two warm places runs long (section 3). */
export const HUTS: readonly TilePoint[] = [
  { x: 236, y: 334 },
  { x: 62, y: 296 },
  { x: 74, y: 206 },
  { x: 300, y: 292 },
  { x: 40, y: 140 },
  { x: 300, y: 134 },
  { x: 104, y: 52 },
  { x: 306, y: 44 },
  { x: 60, y: 50 },
];

const at = (o: { x: number; y: number }, p: { x: number; y: number }): TilePoint => ({
  x: o.x + p.x,
  y: o.y + p.y,
});

/** Where the ways in come out (section 5). Not wake points (D19). */
export const FROSTSPINE_ARRIVALS = {
  highgate_yard: { x: 175, y: 379 },
  ice_chimney_top: { x: 243, y: 376 },
  deep_rail_mouth: { x: 79, y: 359 },
  salt_road: SALT_ROAD.frostspine.land,
  mule_road: MULE_ROAD.frostspine.land,
} as const;

const T = AT.highhearth;
const mid = HIGHHEARTH_GATE.lo + 1;
const nodes = {
  // The Lantern Road: from the Highgate's yard past Base Camp to the south gate.
  a1: { x: 176, y: 370 },
  s1: { x: 178, y: 352 },
  s2: { x: 206, y: 342 },
  s3: { x: 206, y: 318 },
  s4: { x: 200, y: 300 },
  s5: { x: 208, y: 276 },
  hh_s: { x: T.x + mid, y: T.y + HIGHHEARTH_SIZE },
  bc_e: { x: AT.baseCamp.x + 28, y: AT.baseCamp.y + 9 },
  // The two harder ways join it.
  a2: { x: 243, y: 371 },
  p1: { x: 232, y: 352 },
  a3: { x: 79, y: 365 },
  f1: { x: 100, y: 352 },
  sl_s: { x: AT.snowline.x + 14, y: AT.snowline.y + 24 },
  sl_e: { x: AT.snowline.x + 28, y: AT.snowline.y + 12 },
  f2: { x: 140, y: 318 },
  f3: { x: 146, y: 276 },
  // West to the pass.
  hh_w: { x: T.x - 1, y: T.y + mid },
  w1: { x: 144, y: 204 },
  w2: { x: 128, y: 184 },
  w3: { x: 80, y: 180 },
  // Off it, through the crags' foot and down: the salt road to the Glass Desert (POW-M9-06).
  sr_1: { x: 62, y: 162 },
  sr_2: { x: 28, y: 150 },
  sr_3: { x: 26, y: 120 },
  sr_4: { x: 8, y: SALT_ROAD.frostspine.y },
  sr_5: { x: 0, y: SALT_ROAD.frostspine.y },
  // And the mule track to the Crown, round the shoulder of the pass (POW-M9-08).
  mr_w: { x: 0, y: MULE_ROAD.frostspine.y },
  mr_1: { x: 40, y: MULE_ROAD.frostspine.y },
  mr_2: { x: 96, y: 280 },
  pg_e: { x: AT.pilgrims.x + 30, y: 177 },
  // North, round the walls, to the Guides' Wall and the foot of the sled runs.
  n1: { x: 148, y: 158 },
  n2: { x: 153, y: 150 },
  n3: { x: 210, y: 146 },
  n4: { x: 240, y: 152 },
  // East to the Ledgewalk.
  hh_e: { x: T.x + HIGHHEARTH_SIZE, y: T.y + mid },
  e1: { x: 280, y: 206 },
  e2: { x: 300, y: 182 },
  bl_w: { x: AT.bellCourt.x - 1, y: AT.bellCourt.y + BELL_COURT_GATE.lo + 1 },
} as const;
type NodeId = keyof typeof nodes;

/** The Lantern Road: cobbles under the snow, three tiles wide, a brazier every 24 tiles. */
const LANTERN: readonly [NodeId, NodeId][] = [
  ['a1', 's1'],
  ['s1', 's2'],
  ['s2', 's3'],
  ['s3', 's4'],
  ['s4', 'bc_e'],
  ['s4', 's5'],
  ['s5', 'hh_s'],
  ['hh_w', 'w1'],
  ['w1', 'w2'],
  ['w2', 'w3'],
  ['w3', 'pg_e'],
  ['w1', 'n1'],
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n3', 'n4'],
  ['hh_e', 'e1'],
  ['e1', 'e2'],
  ['e2', 'bl_w'],
];
/** The herders' path: trodden earth, with no fires on it. */
const PATHS: readonly [NodeId, NodeId][] = [
  ['a2', 'p1'],
  ['p1', 's2'],
  ['a3', 'f1'],
  ['f1', 'sl_s'],
  ['sl_e', 'f2'],
  ['f2', 'f3'],
  ['f3', 's5'],
  ['w3', 'sr_1'],
  ['sr_1', 'sr_2'],
  ['sr_2', 'sr_3'],
  ['sr_3', 'sr_4'],
  ['mr_1', 'mr_2'],
  ['mr_2', 'f3'],
];

/** The meltwater: out from under the glacier, through the cloud pines, and into the rock past Snowline. */
const MELTWATER: readonly TilePoint[] = [
  { x: 104, y: 262 },
  { x: 90, y: 280 },
  { x: 92, y: 300 },
  { x: 84, y: 318 },
  { x: 72, y: 330 },
  { x: 58, y: 338 },
];

/** Tiles between two of the Lantern Road's braziers. */
const FIRE_EVERY = 24;

/** A brazier beside the road every 24 tiles (section 2), clear of the cobbles at any angle. */
function braziers(): Placement[] {
  const out: Placement[] = [];
  const near = (p: TilePoint): boolean =>
    out.some((q) => Math.abs(q.x - p.x) < 9 && Math.abs(q.y - p.y) < 9);
  for (const [a, b] of LANTERN) {
    const p = nodes[a];
    const q = nodes[b];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len];
    for (let d = Math.min(FIRE_EVERY / 2, len / 2); d < len; d += FIRE_EVERY) {
      const l = {
        x: Math.round(p.x + ux * d - uy * 3.4),
        y: Math.round(p.y + uy * d + ux * 3.4),
      };
      if (!near(l)) out.push({ kind: 'fs_brazier', stamp: 'fs_brazier', ...l });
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
  { kind: fragmentMarker('fs_f09'), ...BLUE_STAIR_BUILT.regionTile('b6', { x: 5, y: 5 }) },
  { kind: fragmentMarker('fs_f10'), ...UNDERSNOW_BUILT.regionTile('u7', { x: 9, y: 6 }) },
  { kind: fragmentMarker('fs_f11'), ...THOUSAND_STEPS_BUILT.regionTile('t6', { x: 4, y: 3 }) },
  { kind: fragmentMarker('fs_f12'), ...PILGRIMS_WAY_BUILT.regionTile('p8', { x: 4, y: 3 }) },
];

/** Where the working day finds each person (their place's slot; a test holds the two together). */
const PEOPLE_AT: readonly Placement[] = [
  { kind: 'npc.ursel', x: 210, y: 203 }, // highhearth.hearth_court
  { kind: 'npc.eirik', x: 175, y: 305 }, // base_camp.flagpole
  { kind: 'npc.sunniva', x: 172, y: 300 }, // base_camp.hall
  { kind: 'npc.bram', x: 338, y: 178 }, // bell_court.yard
  { kind: 'npc.kasper', x: 340, y: 180 }, // bell_court.yard
  { kind: 'npc.ingrid', x: 342, y: 178 }, // bell_court.yard
  { kind: 'npc.oswin', x: 207, y: 188 }, // highhearth.cloister_walk
  { kind: 'npc.yrsa', x: 182, y: 178 }, // highhearth.bell_tower
  { kind: 'npc.nils', x: 176, y: 226 }, // highhearth.pilgrim_market
  { kind: 'npc.dorte', x: 121, y: 334 }, // snowline.pens
  { kind: 'npc.magnus', x: 244, y: 232 }, // highhearth.guesthouse
  { kind: 'npc.astrid', x: 218, y: 183 }, // highhearth.smithy
  { kind: 'npc.jonas', x: 229, y: 183 }, // highhearth.sled_shop
  { kind: 'npc.signe', x: 195, y: 229 }, // highhearth.signe_counter
];

const placements: Placement[] = [
  // The ways to the other regions.
  ...crossingsIn('frostspine'),
  // The lost line's mouth: down to Number Nine's sealed level (`dungeons/numberNine`).
  { kind: 'fixture.cross_deep_rail_frostspine', x: 79, y: 356 },
  stamp('highhearth', AT.highhearth),
  stamp('snowline', AT.snowline),
  stamp('base_camp', AT.baseCamp),
  stamp('bell_court', AT.bellCourt),
  stamp('pilgrims_gate', AT.pilgrims),
  stamp('frozen_beacon', AT.beacon),
  stamp('fs_summit', AT.summit),
  stamp('blue_stair_front', AT.blueStair),
  stamp('undersnow_front', AT.undersnow),
  stamp('thousand_steps_front', AT.thousandSteps),
  stamp('fs_highgate_yard', AT.highgateYard),
  stamp('fs_chimney_top', AT.chimneyTop),
  stamp('fs_rail_mouth', AT.railMouth),
  stamp('fs_hermits_tunnel', AT.hermitsTunnel),
  // The ways up to the heights, and the quick ways down.
  stamp('fs_guides_wall', AT.guidesWall),
  stamp('fs_ledge_wall', AT.ledgeWall),
  stamp('fs_crag_wall', AT.cragWall),
  stamp('fs_blue_wall', AT.blueWall),
  ...SLED_RUNS.map((r) => stamp(`fs_run_${r.id}`, r)),
  ...HUTS.map((h) => stamp('fs_hut', h)),
  ...braziers(),
  // Sights above the player's tier (section 7): the Crown's stones over the pass, and the Glass
  // Desert's shine past the summit.
  stamp('fs_far_crown', { x: 16, y: 156 }),
  stamp('fs_far_shine', { x: 112, y: 36 }),
  // Underwhite, the field boss, in its drift. It hunts the valley after dark.
  { kind: 'spawner.underwhite', ...FROST_BURROW },
  // The Rimeback, up from Ironvale's pass in the cold months.
  { kind: 'spawner.fs_rimeback', ...RIMEBACK_PASTURE },
  // Gathering and fishing.
  ...FROSTSPINE_CLUSTERS,
  // The mini-dungeons' mouths; the cellar's and the beacon's are in the town's and the tower's ground.
  ...Object.values(FS_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  // The dungeons (POW-M9-05 part A): their rooms in the rock, and their mouths and back doors.
  ...FROSTSPINE_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Its people, each where the working day finds them (POW-M9-05 part B).
  ...PEOPLE_AT,
  // Its places of interest, and the sealed shaft in the crags (section 13).
  ...FROSTSPINE_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp)] : [])),
  stamp('fs_sealed_shaft', { x: 75, y: 67 }),
  // The places its requests, quest lines, Trials and hidden quests send people to.
  ...[...FS_REQUEST_SITES, ...FS_TRIAL_SITES, ...FS_SINGULAR_SITES, ...FORM_SITES.frostspine!].map(
    (v) => ({ ...v }),
  ),
  // Its secrets in the open: a chest each, and what wakes it.
  stamp('fs_poi_falls', { x: 116, y: 104 }),
  stamp('fs_poi_carver_yard', FS_CARVER_YARD_AT),
  stamp('fs_poi_ice_room', FS_ICE_ROOM_AT),
  ...FS_PUZZLE_SITES.map((v) => ({ ...v })),
  ...FS_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Old writing (POW-M10-04).
  ...FS_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
  ...DUNGEON_FRAGMENTS,
];

/** The four dungeons' return secrets, each held by its own rooms (section 8). */
const DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Blue Stair's room under the ice, once its window is thawed.
  { id: 'stair_under_ice' },
  // Undersnow's schoolhouse, by the bell behind the deep drift.
  { id: 'undersnow_school', skill: 'skill.delving' },
  // The Thousand Steps' lowest cellar, down the middle of the shaft.
  { id: 'steps_lowest_cellar' },
  // The first pilgrim's cell, by the old rope line.
  { id: 'pilgrims_first_cell' },
];

const districts: District[] = HIGHHEARTH_PARTS.map((p) => ({
  id: p.id,
  kind: p.kind,
  x: T.x + p.rect.x,
  y: T.y + p.rect.y,
  w: p.rect.w,
  h: p.rect.h,
}));

/** The mask cells a stamp or a road stands on, with a few tiles to spare. */
function keptCells(): Set<number> {
  const out = new Set<number>();
  const keep = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = Math.floor(y0 / 8); y <= Math.floor(y1 / 8); y++)
      for (let x = Math.floor(x0 / 8); x <= Math.floor(x1 / 8); x++) out.add(y * 48 + x);
  };
  for (const o of Object.values(AT)) keep(o.x - 5, o.y - 5, o.x + 34, o.y + 32);
  for (const r of SLED_RUNS) keep(r.x - 3, r.y - 5, r.x + r.w + 3, r.y + r.h + 8);
  // The frozen beacon has to show from the east as well as the west.
  keep(AT.beacon.x, AT.beacon.y - 2, AT.beacon.x + 82, AT.beacon.y + 16);
  for (const h of HUTS) keep(h.x - 5, h.y - 4, h.x + 14, h.y + 14);
  for (const [a, b] of [...LANTERN, ...PATHS]) {
    const [p, q] = [nodes[a], nodes[b]];
    const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4);
    for (let i = 0; i <= n; i++) {
      const x = p.x + ((q.x - p.x) * i) / n;
      const y = p.y + ((q.y - p.y) * i) / n;
      keep(x - 9, y - 9, x + 9, y + 9);
    }
  }
  for (const p of MELTWATER) keep(p.x - 8, p.y - 8, p.x + 8, p.y + 8);
  return out;
}

const { biomes, elevation } = masks();

/** The six Waystones' tiles, from the stamps that stand them (waystones.ts holds the same tiles). */
export const FROSTSPINE_STONES = {
  hearth_court: at(AT.highhearth, HIGHHEARTH_STONE),
  snowline: at(AT.snowline, SNOWLINE_STONE),
  base_camp: at(AT.baseCamp, BASE_CAMP_STONE),
  bell_court: at(AT.bellCourt, BELL_COURT_STONE),
  pass_gate: at(AT.pilgrims, PILGRIMS_STONE),
  frozen_beacon: at(AT.beacon, BEACON_STONE),
} as const;

/** Highhearth's three gates, as an open tile of each. */
export const HIGHHEARTH_GATES = {
  south: at(T, { x: mid, y: HIGHHEARTH_SIZE - 1 }),
  west: at(T, { x: 0, y: mid }),
  east: at(T, { x: HIGHHEARTH_SIZE - 1, y: mid }),
} as const;

/** Land chunks with no discoverable yet. POW-M9-05's thirty places only shrink it. */
export const FROSTSPINE_PENDING_DISCOVERABLES: readonly string[] = [];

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

export const FROSTSPINE: RegionSpec = {
  id: 'frostspine',
  seed: 20260604,
  chunks: { w: 12, h: CHUNK_ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    '^': 'whitewall',
    r: 'lanternroad',
    p: 'snowpasture',
    f: 'cloudpines',
    t: 'glacier',
    v: 'avalanchevalley',
    s: 'snowfields',
    g: 'crags',
    c: 'ledgewalk',
    w: 'thewhite',
    i: 'summitslopes',
  },
  wander: 6,
  biomes,
  elevation,
  roads: {
    nodes,
    edges: [
      ...LANTERN.map(([a, b]) => ({ a, b, width: 3, surface: 'cobble' as const })),
      ...PATHS.map(([a, b]) => ({ a, b, width: 2, surface: 'dirt' as const })),
      { a: 'sr_4', b: 'sr_5', width: 5, surface: 'dirt' },
      { a: 'mr_1', b: 'mr_w', width: 5, surface: 'dirt' },
    ],
  },
  rivers: [{ id: 'meltwater', width: 4, points: [...MELTWATER] }],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: [
    {
      id: 'highhearth_tower',
      x: T.x + BELL_TOWER_AT.x,
      y: T.y + BELL_TOWER_AT.y - ABBEY_TOWER_HEIGHT + 1,
    },
    {
      id: 'frozen_beacon',
      x: AT.beacon.x + BEACON_AT.x,
      y: AT.beacon.y + BEACON_AT.y - BEACON_HEIGHT + 1,
    },
  ],
  landmarkHeights: { highhearth_tower: ABBEY_TOWER_HEIGHT, frozen_beacon: BEACON_HEIGHT },
  districts,
  arrivals: Object.entries(FROSTSPINE_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  wakePoints: [],
  waystones: WAYSTONES['frostspine'] ?? [],
  secrets: [
    ...DUNGEON_SECRETS,
    ...FS_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: FROSTSPINE_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: FROSTSPINE_PENDING_DISCOVERABLES,
};
