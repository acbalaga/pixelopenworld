import { WAYSTONES } from '../../waystones';
import { crossingsIn } from '../../crossings';
import { SALT_DRIFT_IRONVALE } from '../../dungeons/saltreachMinis';
import {
  CINDERWELL_FISHING,
  CINDERWELL_STONE,
  COPPERBOTTOM_STONE,
  ICE_CHIMNEY_REST,
  IRON_DOOR,
  OATHHOLD_GATE,
  OATHHOLD_STONE,
  OATHHOLD_WALL,
  PASS_SHELTER_STONE,
  QUARRY_CUT_STONE,
  WYRMSTAIR_TOP_DOOR,
} from '../../stamps/ironvale';
import {
  ANVIL_REST_GATE,
  ANVIL_REST_PARTS,
  ANVIL_REST_SIZE,
  ANVIL_REST_STONE,
  FORGE_CHIMNEY,
  MILL_WHEEL,
  RAIL_YARDS_GATES,
  RAIL_YARDS_PARTS,
  RAIL_YARDS_STATIONS,
  RAIL_YARDS_TRACKWAYS,
  SWITCH_TOWER,
} from '../../stamps/anvilRest';
import { claimSign, IRONVALE_MINES, SHAFT_MOUTHS } from '../../mines/ironvale';
import { IRONVALE_BUILT } from '../../dungeons/registry';
import { IV_MOUTHS } from '../../dungeons/ironvaleMinis';
import { IRONVALE_RAIL_PLACEMENTS, IRONVALE_RAILS } from '../../rails/ironvale';
import type { TownPart } from '../../stamps/hearthford';
import type { District, Placement, RailCorridor, RegionSpec, River, SpawnZone } from '../types';
import { IRONVALE_CLUSTERS } from './clusters';
import { CHUNKS, ZONE_OF } from './zones';
import { IRONVALE_ROOST } from '../../../regions/ironvale/roamers';
import { IRONVALE_PASS } from '../../../regions/ironvale/spawners';
import { IV_REQUEST_SITES } from '../../../pois/ironvaleRequestSites';
import { IV_SINGULAR_SITES } from '../../../pois/ironvaleSingularSites';
import { IRONVALE_POIS } from '../../../regions/ironvale/pois/pois';
import { IV_REGION_SECRETS } from '../../../regions/ironvale/pois/secrets';
import {
  IV_DUNGEON_SECRETS,
  IV_ENGINEER_AT,
  IV_GORGE_AT,
  IV_PIT_AT,
  IV_PUZZLE_SITES,
} from '../../../pois/ironvaleSecrets';
import { IV_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';

/*
 * Ironvale (POW-M8-07 part A, regions/04-ironvale). 12 x 12 chunks of land over 16 rows of rock.
 * This file is authoritative for coordinates; the region doc is authoritative for intent, names and
 * counts. The shafts are in `mines/ironvale.ts` (part C) and the rails, which run in the corridors kept
 * clear here, are in `rails/ironvale.ts` (part D). Creatures, people, gathering nodes
 * and the dungeons come with POW-M8-08.
 */

/** Chunk rows: 12 of land, and 16 of rock under them for the shafts (part C, the first two) and four dungeons. */
const ROWS = 28;

/** Biome by sketch letter (see `biomeLegend`). */
const BIOME_OF: Record<string, string> = {
  '^': '^',
  P: 'p',
  p: 'p',
  f: 'f',
  O: 'f',
  x: 'x',
  q: 'q',
  Q: 'q',
  m: 'm',
  N: 'm',
  K: 'm',
  w: 'w',
  C: 'w',
  F: 'w',
  A: 'r',
  r: 'r',
  S: 'r',
  g: 'g',
  l: 'l',
  '1': 'l',
};

/** Elevation of the land, the gorge under it, the Fells' high ground over it, and the true walls. */
const LAND = '1';
const GORGE = '0';
const HIGH = '2';
const WALL = '5';
/** The Fells north of this chunk row stand above the rest of the land; the east Fells do not. */
const HIGH_ROWS = 3;

/** The columns of a pass chunk's 4 x 4 mask cells that are open: two cells, 16 tiles wide. */
const PASS_CELLS = new Set([1, 2]);

/** A small stable hash, for the ragged edges between chunks. */
function hash(a: number, b: number, c: number): number {
  let h =
    (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + 407) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the mask the baker wants (4 x 4 cells a chunk). A cell on a chunk's
 * edge takes the neighbor's letter about a third of the time, so borders are ragged, except
 * against the true walls and the town, which stay as drawn.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const letter = (cx: number, cy: number): string => CHUNKS[cy]?.[cx] ?? '^';
  const fixed = (l: string): boolean => '^P1A'.includes(l);
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < ROWS * 4; y++) {
    let b = '';
    let e = '';
    for (let x = 0; x < 48; x++) {
      const cx = Math.floor(x / 4);
      const cy = Math.floor(y / 4);
      const ix = x % 4;
      const iy = y % 4;
      let l = letter(cx, cy);
      let row = cy;
      const pass = l === 'P' || l === '1';
      if (!fixed(l)) {
        const nx = ix === 0 ? -1 : ix === 3 ? 1 : 0;
        const ny = iy === 0 ? -1 : iy === 3 ? 1 : 0;
        const pick = (dx: number, dy: number, salt: number): void => {
          if (dx === 0 && dy === 0) return;
          const n = letter(cx + dx, cy + dy);
          if (fixed(n) || hash(x, y, salt) % 100 >= 34) return;
          l = n;
          row = cy + dy;
        };
        pick(nx, 0, 1);
        pick(0, ny, 2);
      }
      // Behind the Wyrmstair's shut door is rock.
      const behind = l === '1' && iy === 3;
      const walled = l === '^' || behind || (pass && !PASS_CELLS.has(ix));
      b += walled ? '^' : (BIOME_OF[l] as string);
      e += walled
        ? WALL
        : l === 'g'
          ? GORGE
          : l === 'P' || l === 'p' || ((l === 'f' || l === 'O') && row < HIGH_ROWS)
            ? HIGH
            : LAND;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return smoothed(biomes, elevation);
}

/** Fewest mask cells a patch of one elevation may have: anything smaller is a pit or a stump. */
const MIN_PATCH = 8;

/** Gives every patch of one elevation smaller than `MIN_PATCH` cells the land beside it. */
function smoothed(
  biomes: readonly string[],
  elevation: readonly string[],
): { biomes: string[]; elevation: string[] } {
  const bio = biomes.map((r) => r.split(''));
  const el = elevation.map((r) => r.split(''));
  const w = (el[0] as string[]).length;
  const seen = new Set<number>();
  for (let start = 0; start < w * el.length; start++) {
    if (seen.has(start)) continue;
    const level = el[Math.floor(start / w)]?.[start % w];
    const patch = [start];
    let beside: [number, number] | null = null;
    seen.add(start);
    for (let k = 0; k < patch.length; k++) {
      const x = (patch[k] as number) % w;
      const y = Math.floor((patch[k] as number) / w);
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ] as const) {
        const nx = x + dx;
        const ny = y + dy;
        const near = nx < 0 || nx >= w ? undefined : el[ny]?.[nx];
        if (near === undefined) continue;
        if (near !== level) {
          if (near !== WALL) beside ??= [nx, ny];
        } else if (!seen.has(ny * w + nx)) {
          seen.add(ny * w + nx);
          patch.push(ny * w + nx);
        }
      }
    }
    if (patch.length >= MIN_PATCH || !beside) continue;
    const [bx, by] = beside;
    for (const i of patch) {
      (bio[Math.floor(i / w)] as string[])[i % w] = bio[by]?.[bx] as string;
      (el[Math.floor(i / w)] as string[])[i % w] = el[by]?.[bx] as string;
    }
  }
  return { biomes: bio.map((r) => r.join('')), elevation: el.map((r) => r.join('')) };
}

/** Top left of each placed stamp. */
export const AT = {
  anvilRest: { x: 128, y: 128 },
  railYards: { x: 224, y: 160 },
  copperbottom: { x: 84, y: 196 },
  numberNine: { x: 72, y: 166 },
  quarryCut: { x: 98, y: 98 },
  oldWorks: { x: 42, y: 42 },
  cinderwell: { x: 284, y: 98 },
  greatSpring: { x: 326, y: 98 },
  oathhold: { x: 280, y: 33 },
  highgateFront: { x: 168, y: 20 },
  frostspineYard: { x: 168, y: 2 },
  iceChimney: { x: 184, y: 6 },
  passShelter: { x: 204, y: 38 },
  wyrmstairTop: { x: 200, y: 364 },
  goatCairn: { x: 140, y: 336 },
  driftMouth: { x: 78, y: 291 },
  ironDoor: { x: 23, y: 180 },
} as const;

/** The mine heads west and north of the town. The first and last stand over a claimable shaft. */
const MINE_HEADS = [
  { x: 48, y: 200 },
  { x: 138, y: 100 },
  { x: 70, y: 134 },
] as const;

/** Small pools on the hot springs' open ground. */
const WARM_POOLS = [
  { x: 240, y: 100 },
  { x: 256, y: 136 },
  { x: 330, y: 138 },
] as const;

/** Where the routes from Saltreach arrive (regions/04 section 5). Not wake points (D19). */
export const IRONVALE_ARRIVALS = {
  wyrmstair_top: { x: 208, y: 368 },
  goat_path_cairn: { x: 147, y: 343 },
  drift_mouth: { x: 83, y: 296 },
} as const;

const T = AT.anvilRest;
const Y = AT.railYards;
const mid = ANVIL_REST_GATE.lo + 1;
const nodes = {
  // The stair road: from the top of the Wyrmstair through the lower hills to the south gate.
  a1: { x: 208, y: 363 },
  st1: { x: 206, y: 336 },
  st2: { x: 196, y: 304 },
  st3: { x: 182, y: 268 },
  ar_s: { x: T.x + mid, y: T.y + ANVIL_REST_SIZE + 1 },
  // The two harder ways join it: the goat path's, and the drift's out of the gorge.
  a2: { x: 147, y: 335 },
  gp1: { x: 164, y: 312 },
  a3: { x: 83, y: 300 },
  dr1: { x: 104, y: 282 },
  dr2: { x: 128, y: 262 },
  dr3: { x: 150, y: 250 },
  dr4: { x: 176, y: 240 },
  // The west road: Copperbottom, Number Nine and the mine heads.
  ar_w: { x: T.x - 2, y: T.y + mid },
  we1: { x: 110, y: 186 },
  cb_n: { x: AT.copperbottom.x + 14, y: AT.copperbottom.y - 1 },
  nn: { x: 80, y: 178 },
  mh1: { x: 62, y: 196 },
  // North from it to the Quarry Cut, and on to the old works.
  qc1: { x: 108, y: 150 },
  qc_s: { x: 109, y: AT.quarryCut.y + 23 },
  qc_w: { x: AT.quarryCut.x - 1, y: AT.quarryCut.y + 12 },
  ow1: { x: 72, y: 92 },
  ow_s: { x: 57, y: AT.oldWorks.y + 23 },
  // The north road over the Fells to Oathhold, with the branch to the Highgate.
  ar_n: { x: T.x + mid, y: T.y - 2 },
  no1: { x: 178, y: 108 },
  no2: { x: 190, y: 84 },
  no3: { x: 196, y: 76 },
  no4: { x: 230, y: 68 },
  no5: { x: 264, y: 58 },
  oh_w: { x: AT.oathhold.x - 1, y: AT.oathhold.y + OATHHOLD_GATE.lo + 1 },
  hp1: { x: 198, y: 60 },
  hp2: { x: 182, y: 42 },
  hg: { x: 176, y: 33 },
  // The east road: from the yards' north gate to Cinderwell and the great spring.
  yd_n: { x: Y.x + RAIL_YARDS_GATES.north.lo + 1, y: Y.y - 2 },
  ea1: { x: 272, y: 150 },
  ea2: { x: 290, y: 134 },
  cw_s: { x: AT.cinderwell.x + 14, y: AT.cinderwell.y + 33 },
  cw_e: { x: AT.cinderwell.x + 37, y: AT.cinderwell.y + 14 },
  gs_w: { x: AT.greatSpring.x - 1, y: AT.greatSpring.y + 12 },
  // The yards' east gate, out to the east Fells.
  yd_e: { x: Y.x + 97, y: Y.y + RAIL_YARDS_GATES.east.lo + 1 },
  ef1: { x: 338, y: 200 },
} as const;
type NodeId = keyof typeof nodes;

const ROADS: [NodeId, NodeId, number][] = [
  ['a1', 'st1', 3],
  ['st1', 'st2', 3],
  ['st2', 'st3', 3],
  ['st3', 'ar_s', 3],
  ['a2', 'gp1', 2],
  ['gp1', 'st2', 2],
  ['a3', 'dr1', 2],
  ['dr1', 'dr2', 2],
  ['dr2', 'dr3', 2],
  ['dr3', 'dr4', 2],
  ['ar_w', 'we1', 3],
  ['we1', 'cb_n', 3],
  ['we1', 'nn', 3],
  ['nn', 'mh1', 3],
  ['we1', 'qc1', 3],
  ['qc1', 'qc_s', 3],
  ['qc_w', 'ow1', 3],
  ['ow1', 'ow_s', 3],
  ['ar_n', 'no1', 3],
  ['no1', 'no2', 3],
  ['no2', 'no3', 3],
  ['no3', 'no4', 3],
  ['no4', 'no5', 3],
  ['no5', 'oh_w', 3],
  ['no3', 'hp1', 3],
  ['hp1', 'hp2', 3],
  ['hp2', 'hg', 3],
  ['yd_n', 'ea1', 3],
  ['ea1', 'ea2', 3],
  ['ea2', 'cw_s', 3],
  ['cw_e', 'gs_w', 3],
  ['yd_e', 'ef1', 3],
];

/** Roads that start here cross bare stone and are paved; those of the hills and Fells are earth. */
const PAVED: ReadonlySet<NodeId> = new Set<NodeId>([
  'st3',
  'ar_w',
  'we1',
  'nn',
  'qc1',
  'qc_w',
  'ow1',
  'ar_n',
  'hp1',
  'hp2',
  'yd_n',
  'ea1',
  'ea2',
  'cw_e',
]);

/**
 * The Emberrun (regions/04 section 2): out of Cinderwell's west pool, past Anvil Rest's north and
 * west walls, down the gorge and away through the southern scarp.
 */
const EMBERRUN: River = {
  id: 'emberrun',
  width: 3,
  points: [
    { x: 283, y: 116 },
    { x: 262, y: 122 },
    { x: 240, y: 121 },
    { x: 200, y: 119 },
    { x: 150, y: 122 },
    { x: 130, y: 124 },
    { x: 122, y: 132 },
    { x: 122, y: 222 },
    { x: 100, y: 232 },
    { x: 70, y: 236 },
    { x: 56, y: 250 },
    { x: 60, y: 275 },
    { x: 68, y: 300 },
    { x: 72, y: 383 },
  ],
};

/**
 * Where part D lays its rails: straight runs five tiles wide, kept clear of everything but roads.
 * The yards' south gate to the mine heads and Copperbottom, on to the Quarry Cut, west to the
 * sealed iron door, and the yards' north gap to Cinderwell.
 */
const CORRIDOR = 5;
export const IRONVALE_RAIL_CORRIDORS: readonly RailCorridor[] = [
  {
    id: 'yards_to_mines',
    width: CORRIDOR,
    points: [
      { x: 240, y: 224 },
      { x: 240, y: 240 },
      { x: 116, y: 240 },
      { x: 116, y: 186 },
    ],
  },
  {
    id: 'quarry_line',
    width: CORRIDOR,
    points: [
      { x: 116, y: 186 },
      { x: 116, y: 120 },
    ],
  },
  {
    id: 'west_line',
    width: CORRIDOR,
    points: [
      { x: 116, y: 186 },
      { x: 37, y: 186 },
    ],
  },
  {
    id: 'cinderwell_line',
    width: CORRIDOR,
    points: [
      { x: 304, y: 159 },
      { x: 304, y: 130 },
    ],
  },
];

const stamp = (id: string, o: { x: number; y: number }): Placement => ({
  kind: id,
  stamp: id,
  x: o.x,
  y: o.y,
});

const placements: Placement[] = [
  // The ways to the other regions (POW-M8-10 part A).
  ...crossingsIn('ironvale'),
  // The salt mine's drift comes out in the drift mouth (Saltreach's sm3 holds both ends).
  { kind: 'fixture.cross_drift_ironvale', ...SALT_DRIFT_IRONVALE },
  // The people (POW-M8-08 part C1), each at the slot they hold at their day place. The schedule
  // moves them from there; a test holds each spot to the person's day slot.
  { kind: 'npc.greta', x: 166, y: 176 }, // anvilrest.stamp_square
  { kind: 'npc.dirk', x: 97, y: 208 }, // copperbottom.yard
  { kind: 'npc.brannoc', x: 140, y: 149 }, // anvilrest.great_forge
  { kind: 'npc.ada', x: 199, y: 149 }, // anvilrest.brass_union_works
  { kind: 'npc.gunnhild', x: 290, y: 57 }, // oathhold.yard
  { kind: 'npc.bjarte', x: 292, y: 57 }, // oathhold.yard
  { kind: 'npc.teodor', x: 290, y: 59 }, // oathhold.yard
  { kind: 'npc.hask', x: 113, y: 113 }, // quarry.cut
  { kind: 'npc.cass', x: 289, y: 128 }, // cinderwell.smelters
  { kind: 'npc.vintor', x: 142, y: 161 }, // anvilrest.rune_house
  { kind: 'npc.nan', x: 103, y: 205 }, // copperbottom.canteen
  { kind: 'npc.bryn', x: 268, y: 56 }, // fells.pony_pens
  { kind: 'npc.hogg', x: 141, y: 186 }, // anvilrest.inn
  { kind: 'npc.marta', x: 169, y: 195 }, // anvilrest.marta_counter
  { kind: 'npc.jory', x: 283, y: 194 }, // yards.switch_tower
  { kind: 'npc.sulla', x: 291, y: 107 }, // cinderwell.bathhouse
  { kind: 'npc.fen', x: 185, y: 149 }, // anvilrest.carpentry
  { kind: 'npc.lark', x: 167, y: 149 }, // anvilrest.tailor
  { kind: 'npc.sabine', x: 156, y: 149 }, // anvilrest.apothecary
  stamp('anvil_rest', AT.anvilRest),
  stamp('rail_yards', AT.railYards),
  stamp('copperbottom', AT.copperbottom),
  stamp('number_nine', AT.numberNine),
  ...MINE_HEADS.map((p) => stamp('mine_head', p)),
  stamp('quarry_cut', AT.quarryCut),
  stamp('old_works', AT.oldWorks),
  stamp('cinderwell', AT.cinderwell),
  stamp('great_spring', AT.greatSpring),
  ...WARM_POOLS.map((p) => stamp('warm_pool', p)),
  stamp('oathhold', AT.oathhold),
  stamp('highgate_front', AT.highgateFront),
  stamp('frostspine_yard', AT.frostspineYard),
  stamp('ice_chimney', AT.iceChimney),
  stamp('pass_shelter', AT.passShelter),
  stamp('wyrmstair_top', AT.wyrmstairTop),
  stamp('goat_cairn', AT.goatCairn),
  stamp('drift_mouth', AT.driftMouth),
  // The mini-dungeons' mouths (POW-M8-08 part B2c); the three in Anvil Rest are hatches in its lanes.
  ...Object.values(IV_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  // Above-tier sights (regions/04 section 7): dressing in the peaks, out of reach.
  stamp('iron_door_cutting', AT.ironDoor),
  // The camera shows about six tiles above the avatar, so both stand right behind what stops them.
  stamp('frostspine_sight', { x: AT.oathhold.x + OATHHOLD_WALL.x, y: AT.oathhold.y - 2 }),
  stamp('blizzard_beast', { x: 212, y: 30 }),
  // The six claimable shafts (part C): their rooms in the rock, the ladder at the foot of each
  // headframe and the claim sign beside it.
  ...IRONVALE_MINES.flatMap((m) => [...m.placements(), ...m.outside()]),
  ...Object.entries(SHAFT_MOUTHS).map(([id, m]) => ({ kind: claimSign(id), ...m.sign })),
  // Number Nine and the Switchyard (POW-M8-08 part B1): their rooms in the rock, and their mouths.
  ...IRONVALE_BUILT.flatMap((d) => [...d.placements(), ...d.outside()]),
  // Station boards, waiting carts and switch levers (part D).
  ...IRONVALE_RAIL_PLACEMENTS,
  // The larch groves (POW-M8-10).
  ...IRONVALE_CLUSTERS,
  // Cinderwell's hot spring fishing spots (POW-M8-08 part A).
  ...CINDERWELL_FISHING.map(([x, y]) => ({
    kind: 'node.fishing_hot_spring',
    x: AT.cinderwell.x + x,
    y: AT.cinderwell.y + y,
  })),
  // Cinderwing's roost on the Ashhawk Spire (part A, `regions/ironvale/roamers.ts`).
  { kind: 'spawner.cinderwing', x: IRONVALE_ROOST.x, y: IRONVALE_ROOST.y },
  // The Rimeback on the high pass approach (POW-M8-30).
  { kind: 'spawner.rimeback', ...IRONVALE_PASS },
  // The places its requests send people to (POW-M8-08 part C2).
  ...IV_REQUEST_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  ...IV_SINGULAR_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  // Secrets in the open (regions/04 section 13): a chest each, and what wakes it. The engineer's
  // chest is in his walled yard behind a locked door; the turntable pit's behind a gate its four
  // tracks open, beside the canteen's four bells that teach their order; the gorge door's behind
  // the door the Switchyard terminus's key opens.
  stamp('iv_poi_yard', IV_ENGINEER_AT),
  stamp('iv_poi_yard', IV_PIT_AT),
  stamp('iv_poi_yard', IV_GORGE_AT),
  ...IV_PUZZLE_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  ...IV_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Lore fragment slots: empty markers (content arrives in M10). Four wait on their dungeons.
  ...IV_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
];

const districtsOf = (o: { x: number; y: number }, parts: readonly TownPart[]): District[] =>
  parts.map((p) => ({
    id: p.id,
    kind: p.kind,
    x: o.x + p.rect.x,
    y: o.y + p.rect.y,
    w: p.rect.w,
    h: p.rect.h,
  }));

/** The town's and the yards' districts, as the hub rule checks read them. */
const districts: District[] = [
  ...districtsOf(AT.anvilRest, ANVIL_REST_PARTS),
  ...districtsOf(AT.railYards, RAIL_YARDS_PARTS),
];

const { biomes, elevation } = masks();

const at = (
  o: { x: number; y: number },
  p: { x: number; y: number },
): { x: number; y: number } => ({ x: o.x + p.x, y: o.y + p.y });

/** Where part D stands each line's station in the yards, and the ground kept clear for its track. */
export const IRONVALE_YARD_STATIONS = RAIL_YARDS_STATIONS.map((p) => ({
  id: p.id,
  ...at(AT.railYards, p),
}));
export const IRONVALE_YARD_TRACKWAYS = RAIL_YARDS_TRACKWAYS.map((r) => ({
  ...r,
  ...at(AT.railYards, r),
}));

/** The six Waystones' tiles, from the stamps that stand them (waystones.ts holds the same tiles). */
export const IRONVALE_STONES = {
  stamp_square: at(AT.anvilRest, ANVIL_REST_STONE),
  copperbottom: at(AT.copperbottom, COPPERBOTTOM_STONE),
  cinderwell: at(AT.cinderwell, CINDERWELL_STONE),
  oathhold: at(AT.oathhold, OATHHOLD_STONE),
  quarry_cut: at(AT.quarryCut, QUARRY_CUT_STONE),
  highgate_shelter: at(AT.passShelter, PASS_SHELTER_STONE),
} as const;

/** Anvil Rest's gates, as an open tile of the wall each. */
export const ANVIL_REST_GATES = {
  north: at(T, { x: mid, y: 0 }),
  south: at(T, { x: mid, y: ANVIL_REST_SIZE - 1 }),
  west: at(T, { x: 0, y: mid }),
  east: at(T, { x: ANVIL_REST_SIZE - 1, y: mid }),
} as const;

/** The ways on that are shut in this part: the tile that closes each. */
export const IRONVALE_CLOSED = {
  iron_door: at(AT.ironDoor, IRON_DOOR),
  wyrmstair: at(AT.wyrmstairTop, WYRMSTAIR_TOP_DOOR),
} as const;

/** Where Frostspine is seen from Oathhold's wall, in region tiles. */
export const IRONVALE_PEAKS_VIEW = at(AT.oathhold, OATHHOLD_WALL);

/** The ice chimney's rest points, in region tiles. */
export const IRONVALE_ICE_REST = ICE_CHIMNEY_REST.map(([x, y]) => at(AT.iceChimney, { x, y }));

/** The hot spring fishing spots, in region tiles. Their nodes and fish are POW-M8-08 part A. */
export const IRONVALE_FISHING_SPOTS = CINDERWELL_FISHING.map(([x, y]) =>
  at(AT.cinderwell, { x, y }),
);

/**
 * Land chunks with no discoverable yet. Parts B to D and POW-M8-08 only shrink it: part C2's thirty
 * points of interest took thirty of them, the larch groves ten (POW-M8-10), and the dungeons and
 * the rest of POW-M8-10 take more.
 */
export const IRONVALE_PENDING_DISCOVERABLES: readonly string[] = [
  '5,0',
  '1,1',
  '1,2',
  '1,3',
  '5,3',
  '3,4',
  '2,5',
  '1,6',
  '4,7',
  '8,7',
  '1,8',
  '4,8',
  '5,8',
  '6,8',
  '7,8',
  '8,8',
  '10,8',
  '2,9',
  '3,9',
  '4,9',
  '7,9',
  '8,9',
  '9,9',
  '3,10',
  '4,10',
  '5,10',
  '6,10',
  '8,10',
];

/** One spawn zone a chunk, for each chunk whose sketch letter has a zone (section 3, POW-M8-08 part A). */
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

export const IRONVALE: RegionSpec = {
  id: 'ironvale',
  seed: 20260407,
  chunks: { w: 12, h: ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    '^': 'peaks',
    p: 'highpass',
    f: 'fells',
    x: 'oldworks',
    q: 'quarry',
    m: 'minehead',
    w: 'hotspring',
    r: 'railyard',
    g: 'gorge',
    l: 'lowhills',
  },
  biomes,
  elevation,
  roads: {
    nodes,
    edges: ROADS.map(([a, b, width]) => ({
      a,
      b,
      width,
      surface: PAVED.has(a) ? ('cobble' as const) : ('dirt' as const),
    })),
  },
  rivers: [EMBERRUN],
  railCorridors: IRONVALE_RAIL_CORRIDORS,
  rails: IRONVALE_RAILS,
  placements,
  zones: zones(),
  interiors: [],
  mines: IRONVALE_MINES.map((m) => m.def),
  landmarks: [
    { id: 'great_forge_chimney', ...at(AT.anvilRest, FORGE_CHIMNEY) },
    { id: 'stamp_mill_wheel', ...at(AT.anvilRest, MILL_WHEEL) },
    { id: 'switch_tower', ...at(AT.railYards, SWITCH_TOWER) },
  ],
  landmarkHeights: { great_forge_chimney: 10, stamp_mill_wheel: 8, switch_tower: 9 },
  districts,
  arrivals: Object.entries(IRONVALE_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  wakePoints: [],
  waystones: WAYSTONES['ironvale'] ?? [],
  secrets: [
    ...IV_DUNGEON_SECRETS,
    ...IV_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: IRONVALE_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: IRONVALE_PENDING_DISCOVERABLES,
};
