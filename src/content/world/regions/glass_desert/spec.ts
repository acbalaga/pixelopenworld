import { GD_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { GD_REQUEST_SITES } from '../../../pois/glassDesertRequestSites';
import { GD_POTTER_YARD_AT, GD_PUZZLE_SITES } from '../../../pois/glassDesertSecrets';
import { FORM_SITES } from '../../../pois/formSites';
import { GD_SINGULAR_SITES } from '../../../pois/glassDesertSingularSites';
import { GLASS_DESERT_POIS } from '../../../regions/glass_desert/pois/pois';
import { GD_REGION_SECRETS } from '../../../regions/glass_desert/pois/secrets';
import { MANYFOLD_REST, MANYFOLD_ROUND } from '../../../regions/glass_desert/roamers';
import { CAMP_PLACEMENTS, CAMP_SIZE, CAMPS, MIRAGE_AT, type CampId } from '../../camps';
import { crossingsIn, DROVE_ROAD, LEDGE_ROAD, SALT_ROAD } from '../../crossings';
import { SAND_HATCHES } from '../../desertFixtures';
import { interiorsOf, MIRAGE_WAGON } from '../../interiors';
import { GD_MOUTHS } from '../../dungeons/glassDesertMinis';
import {
  BURNING_GLASS_BUILT,
  HOURGLASS_BUILT,
  HOUSE_OF_RULES_BUILT,
  MIRROR_STAIR_BUILT,
} from '../../dungeons/glassDesert';
import { GLASS_DESERT_BUILT } from '../../dungeons/registry';
import {
  BURNING_GLASS_AT,
  BURNING_GLASS_HEIGHT,
  LANTERN_STEPS_STONE,
  MAP_HALL_STONE,
  MIRROR_STAIR_STONE,
  SALTCAMP_STONE,
  TOWER_AT,
  TOWER_HEIGHT,
  TOWER_STONE,
} from '../../stamps/glassDesert';
import { MIRAGE_PARTS, MIRAGE_STONE } from '../../stamps/mirage';
import { WAYSTONES } from '../../waystones';
import type { District, Placement, RegionSpec, SpawnZone, TilePoint } from '../types';
import { GLASS_DESERT_CLUSTERS } from './clusters';
import { GLASS_DESERT_MIRAGES } from './mirages';
import { CHUNKS, ZONE_OF } from './zones';

/*
 * The Glass Desert (POW-M9-06, regions/07-glass-desert). 12 x 12 chunks of land on one level, and four
 * rows of rock under it: Mirage, the caravan city, stands in the first three columns of the first three,
 * and its gate at one of three wells by the day of the week (`camps`). The rest hold the rooms of its
 * dungeons (POW-M9-07 part A). This file is authoritative for coordinates; the region doc is
 * authoritative for intent, names and counts. Its people, requests and places came in POW-M9-07 part B.
 */

const CHUNK_ROWS = 16;

/** Biome by sketch letter (see `biomeLegend`). */
const BIOME_OF: Record<string, string> = {
  '#': '^',
  '^': '^',
  P: 'r',
  W: 'r',
  r: 'r',
  '1': 'r',
  '2': 'r',
  '3': 'r',
  d: 'd',
  o: 'o',
  s: 's',
  S: 's',
  k: 'k',
  K: 'k',
  g: 'g',
  G: 'g',
  b: 'b',
  B: 'b',
  h: 'h',
  H: 'h',
};

const LAND = '1';
const WALL = '5';
/** The rows of the pass chunk's mask cells, and the columns of the Weir yard's, that are open. */
const PASS_CELLS = new Set([1, 2]);

/** A small stable hash, for the ragged edges between chunks and the canyons' walls. */
function hash(a: number, b: number, c: number): number {
  let h =
    (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + 707) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the mask the baker wants (4 x 4 cells a chunk). A cell on a chunk's edge
 * takes a neighbor's letter about a third of the time, so borders are ragged. In the red canyons every
 * second cell of every second row is a pillar of rock, and each pillar leans one way: always walls,
 * never a room with no way out. The shade cliffs are the same pillars leaning only east, in long broken
 * lines, so there is a strip of shade north of each. Where open ground meets the edge some cells are
 * rock too. None of it where a stamp or a road needs the ground.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const letter = (cx: number, cy: number): string => CHUNKS[cy]?.[cx] ?? '^';
  const walled = (l: string): boolean => l === '^' || l === '#';
  const fixed = (l: string): boolean => walled(l) || 'PW'.includes(l);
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
  /** The land a pillar stands on, by its own chunk, so a ragged edge never cuts one in half. */
  const land = (x: number, y: number): string => letter(Math.floor(x / 4), Math.floor(y / 4));
  const pillars = new Set<number>();
  for (let y = 1; y < CHUNKS.length * 4; y += 2)
    for (let x = 1; x < 48; x += 2) {
      const l = land(x, y);
      if (l === 'k' || l === 'K') {
        pillars.add(y * 48 + x);
        const [dx, dy] = (
          [
            [1, 0],
            [-1, 0],
            [0, 1],
          ] as const
        )[hash(x, y, 5) % 3]!;
        pillars.add((y + dy) * 48 + x + dx);
      } else if ((l === 'h' || l === 'H') && hash(x, y, 6) % 100 < 88) {
        pillars.add(y * 48 + x);
        if (hash(x, y, 7) % 100 < 66) pillars.add(y * 48 + x + 1);
      }
    }
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < CHUNK_ROWS * 4; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const l = cell(x, y);
      const shut =
        walled(l) || (l === 'P' && !PASS_CELLS.has(y % 4)) || (l === 'W' && !PASS_CELLS.has(x % 4));
      const beside = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => walled(cell(x + (dx as number), y + (dy as number))));
      const free = !fixed(l) && !kept.has(y * 48 + x);
      const rock =
        shut || (free && (pillars.has(y * 48 + x) || (beside && hash(x, y, 3) % 100 < 42)));
      b += rock ? '^' : (BIOME_OF[l] as string);
      e += rock ? WALL : LAND;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return { biomes, elevation };
}

const camp = (id: CampId): TilePoint => CAMPS.find((c) => c.id === id) as TilePoint;
const SOUTH = camp('south_well');
const WEST = camp('west_well');
const GATE = camp('old_gate_well');

/** Top left of each placed stamp. */
export const AT = {
  mirage: MIRAGE_AT,
  southWell: SOUTH,
  westWell: WEST,
  oldGateWell: GATE,
  oasisA: { x: 124, y: 322 },
  oasisB: { x: 200, y: 322 },
  lanternSteps: { x: 320, y: 226 },
  saltcamp: { x: 66, y: 194 },
  mapHall: { x: 66, y: 68 },
  tower: { x: 230, y: 226 },
  rules: { x: 196, y: 196 },
  burningGlass: { x: 292, y: 68 },
  hourglass: { x: 37, y: 166 },
  mirrorStair: { x: 353, y: 130 },
  weirYard: { x: 168, y: 371 },
  culvert: { x: 76, y: 326 },
  ford: { x: 264, y: 341 },
  glide: { x: 330, y: 42 },
  // Its people's places (POW-M9-07 part B).
  gardens: { x: 208, y: 311 },
  readersTent: { x: 224, y: 203 },
} as const;

/** Blocks of the old city, off the road. */
export const RUINS: readonly (TilePoint & { stamp: string })[] = [
  { stamp: 'gd_ruin_a', x: 166, y: 168 },
  { stamp: 'gd_ruin_c', x: 200, y: 166 },
  { stamp: 'gd_ruin_b', x: 236, y: 172 },
  { stamp: 'gd_ruin_a', x: 234, y: 200 },
  { stamp: 'gd_ruin_c', x: 166, y: 228 },
  { stamp: 'gd_ruin_b', x: 200, y: 230 },
];

/** Rests under a sail beside the Drover's Line, between two wells. */
export const SAIL_RESTS: readonly TilePoint[] = [
  { x: 180, y: 294 },
  { x: 224, y: 262 },
  { x: 148, y: 188 },
  { x: 252, y: 136 },
  { x: 300, y: 133 },
];

const at = (o: { x: number; y: number }, p: { x: number; y: number }): TilePoint => ({
  x: o.x + p.x,
  y: o.y + p.y,
});

/** Where the ways in come out. Not wake points (D19). */
export const GLASS_DESERT_ARRIVALS = {
  weir_yard: { x: 175, y: 379 },
  drove_road: DROVE_ROAD.glass_desert.land,
  salt_road: SALT_ROAD.glass_desert.land,
  ledge_road: LEDGE_ROAD.glass_desert.land,
  culvert_mouth: { x: 83, y: 332 },
  ford_end: { x: 271, y: 347 },
  glide_landing: { x: 336, y: 48 },
} as const;

const nodes = {
  // The Drover's Line: from the Weir's yard to South Well, and round by the other two.
  a1: { x: 175, y: 370 },
  sw_s: { x: 176, y: 350 },
  sw_n: { x: 176, y: 318 },
  s1: { x: 176, y: 300 },
  j1: { x: 176, y: 272 },
  ww_e: { x: WEST.x + CAMP_SIZE.w - 1, y: 272 },
  j2: { x: 240, y: 272 },
  j3: { x: 296, y: 268 },
  ls_s: { x: 335, y: 256 },
  n1: { x: 146, y: 250 },
  n2: { x: 142, y: 208 },
  n3: { x: 144, y: 176 },
  n4: { x: 148, y: 146 },
  n5: { x: 208, y: 143 },
  og_s: { x: 208, y: GATE.y + CAMP_SIZE.h - 1 },
  e1: { x: 262, y: 146 },
  e2: { x: 318, y: 143 },
  ms_w: { x: 353, y: 147 },
  // Tracks off it: to the salt, the mapmakers, the buried city and the glass.
  sc_e: { x: 94, y: 206 },
  sc_w: { x: 65, y: 206 },
  hg_s: { x: 48, y: 184 },
  mh_s: { x: 78, y: 92 },
  k1: { x: 84, y: 124 },
  rh_w: { x: 195, y: 208 },
  g1: { x: 278, y: 112 },
  bg_w: { x: 291, y: 86 },
  // The two roads anybody can walk: the drove road from the Mire, and the salt road to Frostspine.
  dr_s: { x: DROVE_ROAD.glass_desert.x, y: 383 },
  dr_n: { x: DROVE_ROAD.glass_desert.x, y: 350 },
  sr_n: { x: SALT_ROAD.glass_desert.x, y: 0 },
  sr_1: { x: SALT_ROAD.glass_desert.x, y: 40 },
  sr_2: { x: 250, y: 96 },
  // And the caravan ledge to the Crown, round the foot of the Mirror Stair (POW-M9-08).
  lr_1: { x: 336, y: LEDGE_ROAD.glass_desert.y },
  lr_e: { x: 383, y: LEDGE_ROAD.glass_desert.y },
  // The harder ways in join it.
  a2: { x: 83, y: 337 },
  c1: { x: 112, y: 314 },
  a3: { x: 271, y: 340 },
  f1: { x: 238, y: 312 },
} as const;
type NodeId = keyof typeof nodes;

const LINE: readonly [NodeId, NodeId][] = [
  ['a1', 'sw_s'],
  ['sw_n', 's1'],
  ['s1', 'j1'],
  ['j1', 'ww_e'],
  ['j1', 'j2'],
  ['j2', 'j3'],
  ['j3', 'ls_s'],
  ['ww_e', 'n1'],
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n3', 'n4'],
  ['n4', 'n5'],
  ['n5', 'og_s'],
  ['n5', 'e1'],
  ['e1', 'e2'],
  ['e2', 'ms_w'],
  ['dr_n', 'c1'],
  ['c1', 's1'],
  ['sr_1', 'sr_2'],
  ['sr_2', 'e1'],
  ['e2', 'lr_1'],
];
/** Foot tracks: narrower, and no poles on them. */
const TRACKS: readonly [NodeId, NodeId][] = [
  ['n2', 'sc_e'],
  ['sc_w', 'hg_s'],
  ['n4', 'k1'],
  ['k1', 'mh_s'],
  ['n2', 'rh_w'],
  ['e1', 'g1'],
  ['g1', 'bg_w'],
  ['a2', 'c1'],
  ['a3', 'f1'],
  ['f1', 's1'],
];

const POLE_EVERY = 22;

/** A flagged pole beside the Drover's Line every 22 tiles, on alternate sides. */
function poles(): Placement[] {
  const out: Placement[] = [];
  const clear = (p: TilePoint): boolean =>
    !out.some((q) => Math.abs(q.x - p.x) < 9 && Math.abs(q.y - p.y) < 9) &&
    !SAIL_RESTS.some((r) => p.x > r.x - 2 && p.x < r.x + 11 && p.y > r.y - 2 && p.y < r.y + 8);
  let side = 1;
  for (const [a, b] of LINE) {
    const p = nodes[a];
    const q = nodes[b];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len];
    for (let d = Math.min(POLE_EVERY / 2, len / 2); d < len; d += POLE_EVERY) {
      const l = {
        x: Math.round(p.x + ux * d - uy * 3.6 * side),
        y: Math.round(p.y + uy * d + ux * 3.6 * side),
      };
      side = -side;
      if (clear(l)) out.push({ kind: 'gd_pole', stamp: 'gd_pole', ...l });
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
  { kind: fragmentMarker('gd_f15'), ...BURNING_GLASS_BUILT.regionTile('g4', { x: 4, y: 4 }) },
  { kind: fragmentMarker('gd_f16'), ...HOUSE_OF_RULES_BUILT.regionTile('h4', { x: 13, y: 5 }) },
  { kind: fragmentMarker('gd_f17'), ...HOURGLASS_BUILT.regionTile('s4', { x: 4, y: 4 }) },
  { kind: fragmentMarker('gd_f18'), ...MIRROR_STAIR_BUILT.regionTile('m7', { x: 4, y: 4 }) },
];

/** Where the working day finds each person (their place's slot; a test holds the two together). */
const PEOPLE_AT: readonly Placement[] = [
  { kind: 'npc.oriel', x: 37, y: 448 }, // mirage.market
  { kind: 'npc.idris', x: 208, y: 207 }, // buried_city.court
  { kind: 'npc.marlo', x: 74, y: 429 }, // mirage.inn
  { kind: 'npc.joss', x: 41, y: 416 }, // mirage.wright
  { kind: 'npc.sabeth', x: 47, y: 416 }, // mirage.weaver
  { kind: 'npc.amara', x: 214, y: 316 }, // oasis.gardens
  { kind: 'npc.cyprian', x: 329, y: 241 }, // lantern_steps.lamp_room
  { kind: 'npc.linnet', x: 337, y: 241 }, // lantern_steps.hunters_room
  { kind: 'npc.corvin', x: 81, y: 83 }, // map_hall.tables
  { kind: 'npc.senna', x: 63, y: 450 }, // mirage.home_2
  { kind: 'npc.leda', x: 33, y: 416 }, // mirage.smithy
  { kind: 'npc.haddon', x: 53, y: 416 }, // mirage.tinker
  { kind: 'npc.farrow', x: 87, y: 203 }, // saltcamp.saws
];

const placements: Placement[] = [
  // The ways to the other regions.
  ...crossingsIn('glass_desert'),
  { kind: 'fixture.cross_old_culvert_glass_desert', x: 83, y: 329 },
  stamp('mirage', AT.mirage),
  stamp('gd_south_well', AT.southWell),
  stamp('gd_west_well', AT.westWell),
  stamp('gd_old_gate_well', AT.oldGateWell),
  ...CAMP_PLACEMENTS,
  // The wagon a player can buy: its room in the rows under the city, its door on the first plot.
  ...interiorsOf('glass_desert').flatMap((i) => [...i.placements(), ...i.outside()]),
  ...MIRAGE_WAGON.outside()
    .filter((o) => o.kind === MIRAGE_WAGON.kinds.out)
    .map((o) => ({ ...o, kind: 'fixture.gd_own_wagon' })),
  stamp('gd_oasis_a', AT.oasisA),
  stamp('gd_oasis_b', AT.oasisB),
  stamp('lantern_steps', AT.lanternSteps),
  stamp('saltcamp', AT.saltcamp),
  stamp('map_hall', AT.mapHall),
  stamp('buried_tower', AT.tower),
  stamp('rules_front', AT.rules),
  stamp('burning_glass_front', AT.burningGlass),
  stamp('hourglass_front', AT.hourglass),
  stamp('mirror_stair', AT.mirrorStair),
  stamp('gd_weir_yard', AT.weirYard),
  stamp('gd_culvert_mouth', AT.culvert),
  stamp('gd_ford_end', AT.ford),
  stamp('gd_glide_landing', AT.glide),
  ...RUINS.map((r) => stamp(r.stamp, r)),
  ...SAIL_RESTS.map((r, i) => stamp(`gd_sail_rest_${i & 1}`, r)),
  ...poles(),
  // Manyfold, the field boss, folded up on the glass. It goes round the flats after dark.
  { kind: 'spawner.manyfold', ...MANYFOLD_REST },
  // What the sand covers and uncovers, and what isn't there.
  ...SAND_HATCHES.map((h) => ({ kind: `fixture.gd_hatch_${h.id}`, x: h.x, y: h.y })),
  ...GLASS_DESERT_MIRAGES,
  // Gathering and fishing.
  ...GLASS_DESERT_CLUSTERS,
  // The mini-dungeons' mouths. The lost wagon has the open sand for its own.
  ...Object.values(GD_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  // The dungeons (POW-M9-07 part A): their rooms in the rock, and their mouths.
  ...GLASS_DESERT_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Its people, each where the working day finds them (POW-M9-07 part B), and their own places.
  ...PEOPLE_AT,
  stamp('gd_gardens', AT.gardens),
  stamp('gd_readers_tent', AT.readersTent),
  { kind: 'fixture.board_mirage', x: AT.mirage.x + 40, y: AT.mirage.y + 42 },
  { kind: 'fixture.guild_hall_folded_map', x: AT.mapHall.x + 13, y: AT.mapHall.y + 15 },
  // Its places of interest.
  ...GLASS_DESERT_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp)] : [])),
  // The places its requests, quest lines, Trials and hidden quests send people to.
  stamp('gd_name_gate', { x: 197, y: 214 }),
  stamp('gd_stuck_wagon', { x: 146, y: 280 }),
  stamp('gd_buried_wagon', { x: 96, y: 162 }),
  stamp('gd_leaning_palms', { x: 41, y: 73 }),
  stamp('gd_left_out_spring', { x: 131, y: 57 }),
  ...[...GD_REQUEST_SITES, ...GD_SINGULAR_SITES, ...FORM_SITES.glass_desert!].map((v) => ({
    ...v,
  })),
  // Its secrets in the open: a chest each, and what wakes it.
  stamp('gd_poi_potter_yard', GD_POTTER_YARD_AT),
  ...GD_PUZZLE_SITES.map((v) => ({ ...v })),
  ...GD_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Old writing (POW-M10-04).
  ...GD_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
  ...DUNGEON_FRAGMENTS,
];

/** The four dungeons' return secrets, each held by its own rooms (section 8). */
const DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Burning Glass's dark room, once its bar has let go.
  { id: 'glass_dark_room', skill: 'skill.enchanting' },
  // The House of Rules' room with no sign, for the right sign on the blank hook.
  { id: 'rules_blank_room' },
  // The Hourglass's empty half, once the sand is still.
  { id: 'hourglass_empty_half', skill: 'skill.tinkering' },
  // The room behind the glass on the Mirror Stair.
  { id: 'behind_the_glass' },
];

const districts: District[] = MIRAGE_PARTS.map((p) => ({
  id: p.id,
  kind: p.kind,
  x: AT.mirage.x + p.rect.x,
  y: AT.mirage.y + p.rect.y,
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
  for (const o of Object.values(AT)) keep(o.x - 4, o.y - 4, o.x + 32, o.y + 29);
  for (const o of CAMPS) keep(o.x - 4, o.y - 4, o.x + 44, o.y + 36);
  for (const o of RUINS) keep(o.x - 4, o.y - 4, o.x + 24, o.y + 20);
  for (const h of SAND_HATCHES) keep(h.x - 6, h.y - 6, h.x + 6, h.y + 6);
  // The Burning Glass has to show from across the flats.
  keep(
    AT.burningGlass.x - 60,
    AT.burningGlass.y + 4,
    AT.burningGlass.x + 50,
    AT.burningGlass.y + 22,
  );
  for (let i = 1; i < MANYFOLD_ROUND.length; i++) {
    const [[ax, ay], [bx, by]] = [MANYFOLD_ROUND[i - 1]!, MANYFOLD_ROUND[i]!];
    for (let k = 0; k <= 10; k++) {
      const [x, y] = [ax + ((bx - ax) * k) / 10, ay + ((by - ay) * k) / 10];
      keep(x - 14, y - 14, x + 14, y + 14);
    }
  }
  const ends: readonly [NodeId, NodeId][] = [
    ['dr_s', 'dr_n'],
    ['sr_n', 'sr_1'],
    ['lr_1', 'lr_e'],
  ];
  for (const [a, b] of [...LINE, ...TRACKS, ...ends]) {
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
export const GLASS_DESERT_STONES = {
  mirage: at(AT.mirage, MIRAGE_STONE),
  lantern_steps: at(AT.lanternSteps, LANTERN_STEPS_STONE),
  saltcamp: at(AT.saltcamp, SALTCAMP_STONE),
  map_hall: at(AT.mapHall, MAP_HALL_STONE),
  mirror_stair: at(AT.mirrorStair, MIRROR_STAIR_STONE),
  buried_tower: at(AT.tower, TOWER_STONE),
} as const;

/** Land chunks with no discoverable yet. POW-M9-07's thirty places only shrink it. */
export const GLASS_DESERT_PENDING_DISCOVERABLES: readonly string[] = [];

/** One spawn zone a chunk, for each chunk whose sketch letter has a zone. */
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

export const GLASS_DESERT: RegionSpec = {
  id: 'glass_desert',
  seed: 20260706,
  chunks: { w: 12, h: CHUNK_ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    '^': 'redwall',
    r: 'droverline',
    d: 'softdunes',
    o: 'oasis',
    s: 'whitepan',
    k: 'redcanyons',
    g: 'glassflats',
    b: 'buriedcity',
    h: 'shadecliffs',
  },
  wander: 6,
  biomes,
  elevation,
  roads: {
    nodes,
    edges: [
      ...LINE.map(([a, b]) => ({ a, b, width: 4, surface: 'packed' as const })),
      { a: 'dr_s', b: 'dr_n', width: 5, surface: 'packed' },
      { a: 'sr_n', b: 'sr_1', width: 5, surface: 'packed' },
      { a: 'lr_1', b: 'lr_e', width: 5, surface: 'packed' },
      ...TRACKS.map(([a, b]) => ({ a, b, width: 2, surface: 'packed' as const })),
    ],
  },
  rivers: [],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: [
    {
      id: 'burning_glass',
      x: AT.burningGlass.x + BURNING_GLASS_AT.x,
      y: AT.burningGlass.y + BURNING_GLASS_AT.y - BURNING_GLASS_HEIGHT + 1,
    },
    {
      id: 'buried_tower',
      x: AT.tower.x + TOWER_AT.x,
      y: AT.tower.y + TOWER_AT.y - TOWER_HEIGHT + 1,
    },
  ],
  landmarkHeights: { burning_glass: BURNING_GLASS_HEIGHT, buried_tower: TOWER_HEIGHT },
  districts,
  arrivals: Object.entries(GLASS_DESERT_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  wakePoints: [],
  waystones: WAYSTONES['glass_desert'] ?? [],
  secrets: [
    ...DUNGEON_SECRETS,
    ...GD_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: GLASS_DESERT_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: GLASS_DESERT_PENDING_DISCOVERABLES,
};
