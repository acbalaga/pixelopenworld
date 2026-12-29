import { WAYSTONES } from '../../waystones';
import { WOOD_ROAD, crossingsIn } from '../../crossings';
import {
  BARKHOLLOW_STONE,
  CAUSEWAY_BEACON,
  EAVES_STONE,
  FOG_RING_STONE,
  GLIMMER_STONE,
  HOLLOW_OAK_TRUNK,
  LODGE_STONE,
  MOSSGATE_PARTS,
  MOSSGATE_SIZE,
  MOSSGATE_STONE,
} from '../../stamps/whisperwood';
import type { District, Placement, RegionSpec, SpawnZone } from '../types';
import { WAYS_WEST } from '../../dungeons/west';
import { WHISPERWOOD_BUILT } from '../../dungeons/registry';
import { WW_DUNGEON_MOUTHS } from '../../dungeons/whisperwood';
import { WW_MOUTHS } from '../../dungeons/whisperwoodMinis';
import { tidyCliffs } from '../tidy';
import { CHUNKS, ZONE_OF } from './zones';
import { WW_REQUEST_SITES } from '../../../pois/whisperwoodRequestSites';
import { WW_SINGULAR_SITES } from '../../../pois/whisperwoodSingularSites';
import { WHISPERWOOD_POIS } from '../../../regions/whisperwood/pois/pois';
import { WW_REGION_SECRETS } from '../../../regions/whisperwood/pois/secrets';
import { WW_CARVER_DOOR, WW_DUNGEON_SECRETS } from '../../../pois/whisperwoodSecrets';
import { WW_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { WHISPERWOOD_CLUSTERS } from './clusters';

/*
 * Whisperwood (POW-M8-02 part A, regions/02-whisperwood). 12 x 12 chunks. This file is
 * authoritative for coordinates; the region doc is authoritative for intent, names and counts.
 * Creatures, people, nodes and places of interest come with POW-M8-03. The canopy, the six
 * landmarks and the hung lanterns are POW-M8-02 part B.
 */

/** Biome by sketch letter. */
const BIOME_OF: Record<string, string> = {
  '^': 'r',
  o: 'o',
  c: 'o',
  w: 'w',
  W: 'w',
  S: 'w',
  r: 'o',
  h: 'o',
  L: 'l',
  G: 'l',
  B: 'l',
  M: 'l',
  g: 'x',
  b: 'b',
  e: 'e',
  '1': 'e',
  '2': 'e',
  '3': 'e',
  s: 'f',
  P: 'f',
  d: 's',
  D: 's',
  '~': 'x',
};

/** Elevation by sketch letter: the northern cliffs and the Greyfell scarp are a true wall; the Fern ledge steps up. */
const HEIGHT_OF: Record<string, string> = { '^': '3', c: '1', '1': '1' };

/** Chunk rows in the region: 12 of land and sea, and 4 underground for the dungeons (POW-M8-03). */
const ROWS = 16;

/**
 * Greymaw's walk (POW-M8-03), as 8 x 8 mask cells: a loop through the deep wood and the old wood
 * that its route (`regions/whisperwood/roamers`) follows down the middle. The cells are trodden
 * bare, so the route is open ground and can be watched from the Lookout Pine.
 */
export const GREYMAW_WALK: readonly (readonly [number, number])[] = (() => {
  const cells: [number, number][] = [];
  for (let cx = 24; cx <= 37; cx++) cells.push([cx, 10]); // the deep wood, east to west
  for (let cy = 6; cy <= 9; cy++) cells.push([24, cy], [28, cy]); // up into the old wood and back
  for (let cx = 25; cx <= 27; cx++) cells.push([cx, 6]); // across the old wood
  return cells;
})();

/** A small stable hash, for the ragged edges between chunks and the sinkholes. */
function hash(a: number, b: number, c: number, d: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + d) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the 48 x 48 mask the baker wants (4 x 4 cells a chunk). A cell on a
 * chunk's edge takes the neighbor's letter about a third of the time, so borders are ragged. In the
 * Sinks about one cell in six is open water: the sinkholes.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const letter = (cx: number, cy: number): string =>
    (CHUNKS[Math.max(0, Math.min(CHUNKS.length - 1, cy))] as string)[
      Math.max(0, Math.min(11, cx))
    ] as string;
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < ROWS * 4; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const cx = Math.floor(x / 4);
      const cy = Math.floor(y / 4);
      let l = letter(cx, cy);
      const ix = x % 4;
      const iy = y % 4;
      const nx = ix === 0 ? -1 : ix === 3 ? 1 : 0;
      const ny = iy === 0 ? -1 : iy === 3 ? 1 : 0;
      const pick = (dx: number, dy: number, salt: number): void => {
        if ((dx !== 0 || dy !== 0) && hash(x, y, salt, 92) % 100 < 34) l = letter(cx + dx, cy + dy);
      };
      pick(nx, 0, 1);
      pick(0, ny, 2);
      let bio = BIOME_OF[l] ?? 'o';
      if (l === 's' && hash(x, y, 3, 92) % 6 === 0) bio = 'x';
      b += bio;
      e += HEIGHT_OF[l] ?? '0';
    }
    biomes.push(b);
    elevation.push(e);
  }
  tidyCliffs(biomes, elevation, 48);
  for (const [cx, cy] of GREYMAW_WALK)
    biomes[cy] = `${biomes[cy]!.slice(0, cx)}k${biomes[cy]!.slice(cx + 1)}`;
  return { biomes, elevation };
}

/** Mossgate's top left. Its middle is (208, 208), inside chunks 5 to 7 both ways. */
export const MOSSGATE_ORIGIN = { x: 168, y: 168 } as const;

/** Top left of each camp and smaller stamp. */
const AT = {
  barkhollow: { x: 60, y: 162 },
  glimmerpool: { x: 96, y: 121 },
  lodge: { x: 100, y: 40 },
  eaves: { x: 297, y: 173 },
  fogRing: { x: 270, y: 40 },
  causeway: { x: 2, y: 258 },
  reedwalk: { x: 2, y: 280 },
  jetty: { x: 139, y: 336 },
  hollowOak: { x: 294, y: 205 },
} as const;

/**
 * Where the routes from Dawnmeadow come out (regions/02 section 5). Not wake points: new characters
 * wake only in Dawnmeadow (D19). The portals that lead here are joined up in POW-M8-10. The bake
 * checks each is open ground.
 */
export const WHISPERWOOD_ARRIVALS = {
  /** A1, the trail camp below the Fern ledge. The Fernside climb came out here till POW-M8-38. */
  fern_ledge: { x: 346, y: 112 },
  /** A2, the end of the Thornwall road. */
  thornwall_road: { x: 380, y: 144 },
  /** A3, the mouth of the badger tunnels. */
  badger_tunnels: { x: 380, y: 208 },
  /** A4, the wood road, open to everyone (POW-M8-33). */
  wood_road: WOOD_ROAD.whisperwood.land,
} as const;

const districts: District[] = MOSSGATE_PARTS.map((p) => ({
  id: p.id,
  kind: p.kind,
  x: MOSSGATE_ORIGIN.x + p.rect.x,
  y: MOSSGATE_ORIGIN.y + p.rect.y,
  w: p.rect.w,
  h: p.rect.h,
}));

const stamp = (id: string, x: number, y: number): Placement => ({ kind: id, stamp: id, x, y });
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

/** The Root Walk: a boardwalk ring round Mossgate, with a spoke to each root arch. */
const M = MOSSGATE_ORIGIN;
const MID = M.x + MOSSGATE_SIZE / 2;
const nodes = {
  mg_n: { x: MID, y: M.y - 1 },
  mg_s: { x: MID, y: M.y + MOSSGATE_SIZE },
  mg_w: { x: M.x - 1, y: MID },
  mg_e: { x: M.x + MOSSGATE_SIZE, y: MID },
  rw_nw: { x: 156, y: 156 },
  rw_n: { x: MID, y: 156 },
  rw_ne: { x: 260, y: 156 },
  rw_e: { x: 260, y: MID },
  rw_se: { x: 260, y: 260 },
  rw_s: { x: MID, y: 260 },
  rw_sw: { x: 156, y: 260 },
  rw_w: { x: 156, y: MID },
  // The Eaves milestone, just below its stone, where the routes from Dawnmeadow meet the Root Walk.
  eaves: { x: AT.eaves.x + EAVES_STONE.x, y: AT.eaves.y + 7 },
  eaves_w: { x: 280, y: 195 },
  a1: WHISPERWOOD_ARRIVALS.fern_ledge,
  f1: { x: 330, y: 142 },
  a2: WHISPERWOOD_ARRIVALS.thornwall_road,
  t1: { x: 340, y: 162 },
  a3: WHISPERWOOD_ARRIVALS.badger_tunnels,
  a4: { x: WOOD_ROAD.whisperwood.x, y: WOOD_ROAD.whisperwood.y },
  t4: { x: WOOD_ROAD.whisperwood.x - 7, y: WOOD_ROAD.whisperwood.y },
  f3: { x: 332, y: 200 },
  // The north road to the Wardens' Lodge, with its branch west to Glimmerpool.
  n1: { x: 196, y: 120 },
  n2: { x: 160, y: 90 },
  lodge: { x: AT.lodge.x + 41, y: AT.lodge.y + 12 },
  g1: { x: 150, y: 126 },
  glim_e: { x: AT.glimmerpool.x + 33, y: AT.glimmerpool.y + 15 },
  // The west path to Barkhollow, and on to Glimmerpool's shore.
  w1: { x: 124, y: 196 },
  bark_e: { x: AT.barkhollow.x + 41, y: AT.barkhollow.y + 14 },
  bark_n: { x: AT.barkhollow.x + 24, y: AT.barkhollow.y - 2 },
  glim_s: { x: AT.glimmerpool.x + 14, y: AT.glimmerpool.y + 23 },
  // Barkhollow's south road through the Sinks to the causeway.
  bark_s: { x: AT.barkhollow.x + 20, y: AT.barkhollow.y + 27 },
  sinks1: { x: 84, y: 236 },
  sinks2: { x: 74, y: 266 },
  causeway: { x: AT.causeway.x + 65, y: AT.causeway.y + 10 },
  // The south road to Driftwood Cove, and the shore path from the Reedwalk's end.
  s1: { x: 196, y: 292 },
  s2: { x: 172, y: 318 },
  cove: { x: AT.jetty.x + 3, y: AT.jetty.y - 2 },
  reed_end: { x: 100, y: 301 },
  sh1: { x: 120, y: 322 },
} as const;
type NodeId = keyof typeof nodes;

const RING: [NodeId, NodeId][] = [
  ['rw_nw', 'rw_n'],
  ['rw_n', 'rw_ne'],
  ['rw_ne', 'rw_e'],
  ['rw_e', 'rw_se'],
  ['rw_se', 'rw_s'],
  ['rw_s', 'rw_sw'],
  ['rw_sw', 'rw_w'],
  ['rw_w', 'rw_nw'],
  ['mg_n', 'rw_n'],
  ['mg_s', 'rw_s'],
  ['mg_w', 'rw_w'],
  ['mg_e', 'rw_e'],
  ['eaves', 'eaves_w'],
  ['eaves_w', 'rw_e'],
];
const TRAILS: [NodeId, NodeId, number][] = [
  ['a2', 't1', 3],
  ['t1', 'eaves', 3],
  ['a4', 't4', 5],
  ['t4', 't1', 3],
  ['a1', 'f1', 2],
  ['f1', 'eaves', 2],
  ['a3', 'f3', 2],
  ['f3', 'eaves', 2],
  ['rw_n', 'n1', 3],
  ['n1', 'n2', 3],
  ['n2', 'lodge', 3],
  ['n2', 'g1', 2],
  ['g1', 'glim_e', 2],
  ['rw_w', 'w1', 3],
  ['w1', 'bark_e', 3],
  ['bark_n', 'glim_s', 2],
  ['bark_s', 'sinks1', 3],
  ['sinks1', 'sinks2', 3],
  ['sinks2', 'causeway', 3],
  ['rw_s', 's1', 3],
  ['s1', 's2', 3],
  ['s2', 'cove', 3],
  ['sinks1', 'reed_end', 2],
  ['reed_end', 'sh1', 2],
  ['sh1', 'cove', 2],
];

/** Wild honeygrapes, where the light gets in: two glades of the old wood (POW-M9-30). */
const WILD_VINES = [
  [160, 43],
  [157, 45],
  [163, 45],
  [187, 72],
  [189, 74],
  [185, 75],
] as const;

/** The Hushbrook: out of Glimmerpool's east end, round the north of Mossgate, south past the Hollow Oak to the sea. */
const HUSHBROOK = [
  { x: 128, y: 112 },
  { x: 160, y: 128 },
  { x: 220, y: 140 },
  { x: 272, y: 150 },
  { x: 282, y: 190 },
  { x: 280, y: 240 },
  { x: 264, y: 276 },
  { x: 228, y: 302 },
  { x: 194, y: 326 },
  { x: 166, y: 348 },
  { x: 160, y: 362 },
];

type P = { x: number; y: number };
function distToSegment(p: P, a: P, b: P): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * A lantern post every 24 tiles beside the Root Walk's boards (regions/02 section 2), on the side
 * away from Mossgate, skipping any spot that would stand on another road, the river or a stamp.
 */
function lanternPosts(): Placement[] {
  const segs = [...RING, ...TRAILS].map(([a, b]) => [nodes[a], nodes[b]] as const);
  const keepOut = (p: P): boolean =>
    segs.some(([a, b]) => distToSegment(p, a, b) < 2.5) ||
    HUSHBROOK.some((q, i) => i > 0 && distToSegment(p, HUSHBROOK[i - 1] as P, q) < 4) ||
    (p.x >= M.x - 1 &&
      p.x <= M.x + MOSSGATE_SIZE &&
      p.y >= M.y - 1 &&
      p.y <= M.y + MOSSGATE_SIZE) ||
    (p.x >= AT.eaves.x - 1 &&
      p.x <= AT.eaves.x + 7 &&
      p.y >= AT.eaves.y - 1 &&
      p.y <= AT.eaves.y + 7);
  const out: Placement[] = [];
  for (const [ai, bi] of RING) {
    const a = nodes[ai];
    const b = nodes[bi];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    for (let d = 12; d < len; d += 24) {
      const cx = a.x + ux * d;
      const cy = a.y + uy * d;
      // The side away from Mossgate's middle.
      let px = -uy;
      let py = ux;
      if ((cx - MID) * px + (cy - MID) * py < 0) {
        px = -px;
        py = -py;
      }
      const p = { x: Math.round(cx + px * 3), y: Math.round(cy + py * 3) };
      if (!keepOut(p)) out.push(stamp('ww_lantern_post', p.x, p.y));
    }
  }
  return out;
}

/**
 * Whisperwood's fishing spots (POW-M8-09 part C): three on the Glimmerpool camp's deck and jetty,
 * at the lake's edge (camp stamp tiles), and three on the Hushbrook's west bank, three tiles off
 * the river's line, one on each long reach south of the Lodge road.
 */
const GLIMMER_FISHING: readonly (readonly [number, number])[] = [
  [9, 7],
  [18, 7],
  [29, 4],
];
const HUSHBROOK_FISHING: readonly P[] = [
  { x: 274, y: 171 },
  { x: 278, y: 215 },
  { x: 244, y: 287 },
];
export const WHISPERWOOD_FISHING_SPOTS = {
  lake: GLIMMER_FISHING.map(([x, y]) => ({ x: AT.glimmerpool.x + x, y: AT.glimmerpool.y + y })),
  river: HUSHBROOK_FISHING,
};

const placements: Placement[] = [
  // The ways to the other regions (POW-M8-10 part A).
  ...crossingsIn('whisperwood'),
  // The far ends of Thornwall Pass and the badger tunnels: an arch each, so a way back down is seen
  // before it is stepped into (POW-M8-35).
  ...Object.values(WAYS_WEST).flatMap((w) => [
    at(w.kind, w.wood.x, w.wood.y),
    stamp('dg_mouth_arch', w.wood.x - 1, w.wood.y - 1),
  ]),
  // A trail camp where the Fernside climb came out (POW-M8-38), so the path still leads somewhere.
  stamp('lean_to', 345, 109),
  at('fixture.rest_point', 349, 111),
  ...WHISPERWOOD_FISHING_SPOTS.lake.map((p) => ({ kind: 'node.fishing_lake', ...p })),
  ...WHISPERWOOD_FISHING_SPOTS.river.map((p) => ({ kind: 'node.fishing_whisperwood', ...p })),
  // What requests say is there (POW-M9-30): crayfish on the Glimmerpool jetty, the Mireling at the
  // Sinks, and wild honeygrapes in two glades of the old wood.
  { kind: 'spawner.zb_d_pale_crayfish', x: 101, y: 129 },
  { kind: 'spawner.zb_d_pale_crayfish', x: 111, y: 129 },
  { kind: 'spawner.zc_d_mireling', x: 115, y: 283 },
  ...WILD_VINES.map(([x, y]) => ({ kind: 'node.wild_vine', x, y })),
  // Greymaw's den in the old wood: the spawner its nightly route starts from (POW-M8-03).
  { kind: 'spawner.greymaw', x: 212, y: 52 },
  // The people (POW-M8-03C), each at the slot they hold at their day place. The schedule moves
  // them from there; a test holds each spot to the person's day slot.
  { kind: 'npc.thessaly', x: 204, y: 208 }, // mossgate.root_square
  { kind: 'npc.sorrel', x: 226, y: 229 }, // mossgate.stalls
  { kind: 'npc.ysolde', x: 110, y: 56 }, // lodge.pens
  { kind: 'npc.hob', x: 64, y: 182 }, // barkhollow.range
  { kind: 'npc.corran', x: 70, y: 172 }, // barkhollow.sawpit
  { kind: 'npc.pim', x: 187, y: 178 }, // mossgate.carpentry
  { kind: 'npc.wick', x: 226, y: 189 }, // mossgate.home_3
  { kind: 'npc.greythorn', x: 113, y: 50 }, // lodge.hall
  { kind: 'npc.nightjar', x: 237, y: 189 }, // mossgate.home_4
  { kind: 'npc.ondine', x: 238, y: 178 }, // mossgate.rune_house
  { kind: 'npc.liss', x: 226, y: 178 }, // mossgate.apothecary
  { kind: 'npc.kestrel', x: 129, y: 50 }, // lodge.lookout
  { kind: 'npc.tansy', x: 181, y: 218 }, // mossgate.inn
  { kind: 'npc.osric', x: 216, y: 231 }, // mossgate.osric_counter
  { kind: 'npc.edwy', x: 176, y: 178 }, // mossgate.smithy
  { kind: 'npc.wynn', x: 215, y: 178 }, // mossgate.tailor
  { kind: 'npc.fidget', x: 198, y: 178 }, // mossgate.tinker_shed
  { kind: 'npc.hale', x: 125, y: 128 }, // glimmerpool.jetty
  { kind: 'npc.agaric', x: 281, y: 81 }, // whisperwood.hermit_stump
  stamp('mossgate', M.x, M.y),
  stamp('barkhollow', AT.barkhollow.x, AT.barkhollow.y),
  stamp('glimmerpool_camp', AT.glimmerpool.x, AT.glimmerpool.y),
  stamp('wardens_lodge', AT.lodge.x, AT.lodge.y),
  stamp('eaves_milestone', AT.eaves.x, AT.eaves.y),
  stamp('fog_ring', AT.fogRing.x, AT.fogRing.y),
  // The way south-west: the causeway's outer end and the closed yard, and the Reedwalk into it.
  stamp('ww_causeway', AT.causeway.x, AT.causeway.y),
  stamp('ww_reedwalk', AT.reedwalk.x, AT.reedwalk.y),
  // The way south: Driftwood Cove's jetty, idle until boats (POW-M8-05).
  stamp('cove_jetty', AT.jetty.x, AT.jetty.y),
  // The punt to Sunken Mire, moored off the jetty's side (POW-M9-02).
  stamp('cove_punt', AT.jetty.x - 7, AT.jetty.y + 9),
  // Above-tier sights (regions/02 section 7).
  stamp('floating_stones', 104, 2),
  stamp('drowned_bell', 12, 232),
  stamp('serpent_back', 168, 362),
  stamp('hollow_oak', AT.hollowOak.x, AT.hollowOak.y),
  ...lanternPosts(),
  // The dungeons and mini-dungeons (POW-M8-03 part B): their rooms under the region, their
  // portals and back doors outside, and a stamp to mark each mouth.
  ...WHISPERWOOD_BUILT.flatMap((d) => d.placements().map((r) => stamp(r.stamp, r.x, r.y))),
  ...WHISPERWOOD_BUILT.flatMap((d) => d.outside().map((o) => at(o.kind, o.x, o.y))),
  // What the requests and Threads send people to (POW-M8-03C2).
  ...WW_REQUEST_SITES.map((v) => at(v.kind, v.x, v.y)),
  // The Singulars' sites (POW-M8-10): unmarked, as every Singular is.
  ...WW_SINGULAR_SITES.map((v) => at(v.kind, v.x, v.y)),

  // The places of interest that have a shape of their own (POW-M8-03C3).
  ...WHISPERWOOD_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp.x, p.stamp.y)] : [])),

  // Secrets in the open (regions/02 section 13): a chest each, and what wakes it.
  ...WW_REGION_SECRETS.flatMap((s) => [
    at(`fixture.sec_${s.id}_chest`, s.chest.x, s.chest.y),
    ...(s.trigger && s.vigil ? [at(s.vigil, s.trigger.x, s.trigger.y)] : []),
  ]),
  at('fixture.sec_ww_carver_door', WW_CARVER_DOOR.x, WW_CARVER_DOOR.y),

  // Old writing (POW-M10-04).
  ...WW_FRAGMENT_SLOTS.flatMap((f) => (f.at ? [at(fragmentMarker(f.id), f.at.x, f.at.y)] : [])),

  // A node cluster in every land chunk with no other discoverable.
  ...WHISPERWOOD_CLUSTERS,
  ...Object.values(WW_DUNGEON_MOUTHS).map((m) => stamp(m.stamp, m.x, m.y)),
  ...Object.values(WW_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m.x, m.y)] : [])),
];

const { biomes, elevation } = masks();

/** The six Waystones, from the stamps that stand them (waystones.ts holds the same tiles). */
export const WHISPERWOOD_STONES = {
  mossgate: { x: M.x + MOSSGATE_STONE.x, y: M.y + MOSSGATE_STONE.y },
  barkhollow: { x: AT.barkhollow.x + BARKHOLLOW_STONE.x, y: AT.barkhollow.y + BARKHOLLOW_STONE.y },
  glimmerpool: { x: AT.glimmerpool.x + GLIMMER_STONE.x, y: AT.glimmerpool.y + GLIMMER_STONE.y },
  wardens_lodge: { x: AT.lodge.x + LODGE_STONE.x, y: AT.lodge.y + LODGE_STONE.y },
  eaves: { x: AT.eaves.x + EAVES_STONE.x, y: AT.eaves.y + EAVES_STONE.y },
  fog_ring: { x: AT.fogRing.x + FOG_RING_STONE.x, y: AT.fogRing.y + FOG_RING_STONE.y },
} as const;

/**
 * The six landmarks (regions/02 section 3), each at the tile its sprite stands on: the middle of
 * the trunk for the trees, the Waystone in the Fog Ring, the middle of the lake for the shine, the
 * tower's foot for the beacon, the southmost stone for the Fog Ring. They are drawn above the
 * canopy. The bake checks every land chunk has one near it.
 */
export const WHISPERWOOD_LANDMARKS = [
  { id: 'great_bole', x: M.x + 48, y: M.y + 29 },
  { id: 'lookout_pine', x: AT.lodge.x + 31, y: AT.lodge.y + 9 },
  {
    id: 'hollow_oak',
    x: AT.hollowOak.x + HOLLOW_OAK_TRUNK.x,
    y: AT.hollowOak.y + HOLLOW_OAK_TRUNK.y,
  },
  // The ring stands on its southmost stone, six tiles south of the Waystone in its middle.
  { id: 'fog_ring', x: AT.fogRing.x + FOG_RING_STONE.x, y: AT.fogRing.y + FOG_RING_STONE.y + 6 },
  { id: 'glimmerpool_shine', x: 80, y: 110 },
  {
    id: 'causeway_beacon',
    x: AT.causeway.x + CAUSEWAY_BEACON.x,
    y: AT.causeway.y + CAUSEWAY_BEACON.y,
  },
] as const;

/** Land chunks with no discoverable yet: none, since POW-M8-03C3 placed the POIs and node clusters. */
export const WHISPERWOOD_PENDING_DISCOVERABLES: readonly string[] = [];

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

export const WHISPERWOOD: RegionSpec = {
  id: 'whisperwood',
  seed: 20260202,
  chunks: { w: 12, h: ROWS },
  biomeLegend: {
    o: 'oldwood',
    w: 'deepwood',
    e: 'eaves',
    b: 'barkwood',
    f: 'fen',
    s: 'shore',
    l: 'glade',
    k: 'bearwalk',
    r: 'rise',
    x: 'sea',
  },
  coast: 6,
  biomes,
  elevation,
  roads: {
    nodes,
    edges: [
      ...RING.map(([a, b]) => ({ a, b, width: 3, surface: 'planks' as const })),
      ...TRAILS.map(([a, b, width]) => ({ a, b, width, surface: 'dirt' as const })),
    ],
  },
  rivers: [{ id: 'hushbrook', width: 3, points: HUSHBROOK }],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: WHISPERWOOD_LANDMARKS,
  wakePoints: [],
  waystones: (WAYSTONES['whisperwood'] ?? []).filter((w) => !w.built),
  districts,
  secrets: [
    ...WW_DUNGEON_SECRETS,
    ...WW_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: WHISPERWOOD_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  mapShowsRoads: true,
  landmarkMarkers: true,
  surfaceRows: CHUNKS.length,
  pendingDiscoverables: WHISPERWOOD_PENDING_DISCOVERABLES,
};
