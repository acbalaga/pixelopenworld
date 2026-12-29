import { SEA_SPAWNS, SHOALS } from '../../../sea';
import { crossingsIn } from '../../crossings';
import { WAYSTONES } from '../../waystones';
import {
  BRINEFIELD_PLOTS,
  BRINEFIELD_STONE,
  GOAT_PATH_REST,
  GULLROCK_STONE,
  LAMPWICK_HATCH,
  LAMPWICK_STONE,
  WEIGH_HOUSE_STONE,
  WRECK_ISLE_STONE,
} from '../../stamps/saltreach';
import {
  BELL_TOWER_FOOT,
  MAIN_DOCK,
  MARKET_ROOF,
  PIER_LAMP_FOOT,
  PORT_BRINE_GATE,
  PORT_BRINE_PARTS,
  PORT_BRINE_SIZE,
  PORT_BRINE_STONE,
  PIER_PARTS,
} from '../../stamps/portBrine';
import { SALTREACH_BUILT } from '../../dungeons/registry';
import { TIDEWELL_BANDS, TIDEWELL_BUILT } from '../../dungeons/saltreach';
import { SR_REQUEST_SITES } from '../../../pois/saltreachRequestSites';
import { SALTREACH_POIS } from '../../../regions/saltreach/pois/pois';
import { SR_REGION_SECRETS } from '../../../regions/saltreach/pois/secrets';
import { SR_CAPTAIN_AT } from '../../../pois/saltreachSecrets';
import { SR_CAPTAIN_PARTS } from '../../stamps/saltreachPois';
import { SR_DUNGEON_SECRETS } from '../../../pois/saltreachSecrets';
import { SR_FRAGMENT_SLOTS, fragmentMarker } from '../../../pois/fragments';
import { SR_SINGULAR_SITES } from '../../../pois/saltreachSingularSites';
import { BELL_BUOY, SR_MINI_MOUTHS } from '../../dungeons/saltreachMinis';
import type { District, Placement, RegionSpec, SpawnZone } from '../types';
import { CHUNKS, ZONE_OF } from './zones';
import { SALTREACH_CLUSTERS } from './clusters';

/*
 * Saltreach (POW-M8-04 part A, regions/03-saltreach). 12 x 12 chunks. This file is authoritative
 * for coordinates; the region doc is authoritative for intent, names and counts. Port Brine is a
 * placeholder footprint (its wall and gates) until part B. The tide, the causeway's flooding and
 * the bell are part C; the sea is for boats (POW-M8-05); creatures, people and the dungeons come
 * with POW-M8-06.
 */

/** Chunk rows in the region: 12 of land and sea, and 4 under them for the dungeons (POW-M8-06). */
const ROWS = 24;

/** Biome by sketch letter (see `biomeLegend`). */
const BIOME_OF: Record<string, string> = {
  '^': 'r',
  P: 'r',
  h: 'h',
  k: 'k',
  G: 'k',
  c: 'c',
  S: 'c',
  f: 'f',
  F: 'f',
  b: 'f',
  B: 'd',
  H: 'd',
  s: 's',
  d: 'd',
  t: 't',
  E: 'd',
  L: 'd',
  T: 'd',
  W: 'd',
  g: 'c',
  '~': 'x',
};

/** Elevation by sketch letter: the foothill cliffs are a true wall, the cliff top steps up. */
const HEIGHT_OF: Record<string, string> = { '^': '4', P: '4', k: '2', G: '2' };

/** The islands: which of a chunk's 4 x 4 mask cells are land, as `x,y`. The rest is sea. */
const ISLAND_CELLS: Record<string, readonly string[]> = {
  // Lampwick Isle, with the flats running up to its west shore for the causeway (part C floods it).
  L: ['0,1', '0,2', '1,1', '2,1', '3,1', '1,2', '2,2', '3,2', '1,3', '2,3', '3,3'],
  // The Twins: two islets.
  T: ['0,1', '1,1', '1,2', '2,2', '3,2', '3,3'],
  // Wreck Isle.
  W: ['1,1', '2,1', '1,2', '2,2', '2,3'],
  // Gannet Rock.
  g: ['1,1', '2,1', '1,2'],
  // The harbor: beach on its landward half, sea beyond (the piers go out over it).
  H: ['0,0', '0,1', '0,2', '0,3', '1,0', '1,1', '1,2', '1,3'],
  // The Shrieking Stacks stand off the shore.
  S: ['0,0', '1,0', '2,0', '0,1', '1,1', '2,1', '3,1', '0,2', '1,2', '2,2', '1,3', '2,3'],
};

/** The pass cells of the Wyrmstair chunk: two 8 x 8 cells wide, at the elevation of the cliff top. */
const PASS_CELLS = new Set(['1', '2']);

/** A small stable hash, for the ragged edges between chunks. */
function hash(a: number, b: number, c: number, d: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + d) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Expands the chunk sketch to the 48 x 48 mask the baker wants (4 x 4 cells a chunk). A cell on a
 * chunk's edge takes the neighbor's letter about a third of the time, so coasts and borders are
 * ragged, except against the wall of the foothills, the islands and the harbor, which stay as drawn.
 */
function masks(): { biomes: string[]; elevation: string[] } {
  const rows = ROWS;
  // The rows under the surface are rock: a true wall that the dungeon rooms are cut into.
  const letter = (cx: number, cy: number): string =>
    cy >= CHUNKS.length
      ? '^'
      : ((CHUNKS[Math.max(0, cy)] as string)[Math.max(0, Math.min(11, cx))] as string);
  const fixed = (l: string): boolean => l === '^' || l === 'P' || l in ISLAND_CELLS;
  const biomes: string[] = [];
  const elevation: string[] = [];
  for (let y = 0; y < rows * 4; y++) {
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
          if (!fixed(n) && hash(x, y, salt, 303) % 100 < 34) l = n;
        };
        pick(nx, 0, 1);
        pick(0, ny, 2);
      }
      let bio = BIOME_OF[l] ?? 'x';
      let h = HEIGHT_OF[l] ?? '0';
      const cells = ISLAND_CELLS[own];
      if (cells) {
        if (!cells.includes(`${ix},${iy}`)) bio = 'x';
        else if (own === 'L' && ix === 0) bio = 't';
        else if (own === 'g' || own === 'S') bio = 'c';
        h = '0';
      }
      if (own === 'P' && PASS_CELLS.has(String(ix))) {
        bio = 'k';
        h = '2';
      }
      b += bio;
      e += h;
    }
    biomes.push(b);
    elevation.push(e);
  }
  return { biomes, elevation };
}

/** Top left of each placed stamp. */
export const AT = {
  portBrine: { x: 128, y: 96 },
  piers: { x: 224, y: 118 },
  brinefield: { x: 64, y: 98 },
  gullrock: { x: 226, y: 34 },
  lampwick: { x: 200, y: 232 },
  weighHouse: { x: 92, y: 160 },
  // The sea shrine on the flats, off the south road above the causeway (POW-M8-06 part C1).
  tideShrine: { x: 192, y: 222 },
  saltMine: { x: 56, y: 172 },
  wyrmstairFoot: { x: 200, y: 26 },
  ironvaleYard: { x: 200, y: 2 },
  goatPath: { x: 248, y: 62 },
  twins: { x: 324, y: 138 },
  wreckIsle: { x: 292, y: 196 },
  gannetRock: { x: 264, y: 264 },
  coastMilestone: { x: 1, y: 173 },
  shriekingStacks: { x: 260, y: 100 },
} as const;

/**
 * Where the routes arrive (regions/03 section 5). Not wake points: new characters wake only in
 * Dawnmeadow (D19). A1 is the coast road's milestone. A2 is a place on Port Brine's docks: here it
 * stands on the main dock.
 */
export const SALTREACH_ARRIVALS = {
  coast_road: { x: 4, y: 176 },
  port_brine_docks: { x: 224 + MAIN_DOCK.x, y: 118 + MAIN_DOCK.y },
} as const;

/**
 * Where a boat ties up or beaches (POW-M8-05 reads these). Each is an open land tile that has the
 * sea within three tiles, named for the shore it is on. Port Brine's main dock is in `SALTREACH_ARRIVALS`.
 */
export const SALTREACH_DOCK_SITES = {
  dunes_beach: { x: 94, y: 262 },
  salt_shore: { x: 153, y: 252 },
  lampwick_landing: { x: 217, y: 254 },
  harbor_beach: { x: 238, y: 148 },
  gullrock_cove: { x: 278, y: 118 },
  twins_beach: { x: 334, y: 145 },
  wreck_isle_beach: { x: 311, y: 212 },
  gannet_ledge: { x: 273, y: 276 },
  bell_buoy_beach: { x: 293, y: 165 },
} as const;

const P = AT.portBrine;
const nodes = {
  // The coast road from Dawnmeadow, past the dunes and the salt pans, to Port Brine's west gate.
  a1: SALTREACH_ARRIVALS.coast_road,
  co1: { x: 34, y: 198 },
  co2: { x: 68, y: 184 },
  co3: { x: 100, y: 166 },
  co4: { x: 118, y: 150 },
  pb_w: { x: P.x - 2, y: P.y + 47 },
  // The farm road north to Brinefield.
  bf1: { x: 88, y: 140 },
  bf2: { x: 86, y: 126 },
  // The cliff road from Port Brine's north gate to Gullrock, and on to the Wyrmstair's foot.
  pb_n: { x: P.x + 47, y: P.y - 1 },
  cl1: { x: 180, y: 80 },
  cl2: { x: 204, y: 64 },
  cl3: { x: 214, y: 50 },
  gr_w: { x: 226, y: 47 },
  wf: { x: 208, y: 39 },
  // The way south from the south gate: the causeway across the flats to Lampwick Isle.
  pb_s: { x: P.x + 47, y: P.y + PORT_BRINE_SIZE + 1 },
  cw1: { x: 176, y: 212 },
  cw2: { x: 184, y: 236 },
  cw3: { x: 194, y: 244 },
  cw4: { x: AT.lampwick.x + 1, y: AT.lampwick.y + 14 },
} as const;
type NodeId = keyof typeof nodes;

const ROADS: [NodeId, NodeId, number][] = [
  ['a1', 'co1', 3],
  ['co1', 'co2', 3],
  ['co2', 'co3', 3],
  ['co3', 'co4', 3],
  ['co4', 'pb_w', 3],
  ['co4', 'bf1', 3],
  ['bf1', 'bf2', 3],
  ['pb_n', 'cl1', 3],
  ['cl1', 'cl2', 3],
  ['cl2', 'cl3', 3],
  ['cl3', 'gr_w', 3],
  ['cl3', 'wf', 2],
  ['pb_s', 'cw1', 3],
  ['cw1', 'cw2', 3],
  ['cw2', 'cw3', 3],
  ['cw3', 'cw4', 3],
];

const stamp = (id: string, o: { x: number; y: number }): Placement => ({
  kind: id,
  stamp: id,
  x: o.x,
  y: o.y,
});

const placements: Placement[] = [
  // The ways to the other regions (POW-M8-10 part A).
  ...crossingsIn('saltreach'),
  stamp('port_brine', AT.portBrine),
  stamp('port_brine_piers', AT.piers),
  stamp('brinefield', AT.brinefield),
  stamp('gullrock', AT.gullrock),
  stamp('lampwick', AT.lampwick),
  stamp('weigh_house', AT.weighHouse),
  stamp('tide_shrine', AT.tideShrine),
  stamp('salt_mine_mouth', AT.saltMine),
  stamp('wyrmstair_foot', AT.wyrmstairFoot),
  stamp('ironvale_yard', AT.ironvaleYard),
  stamp('bell_buoy', { x: BELL_BUOY.x, y: BELL_BUOY.y }),
  ...Object.values(SR_MINI_MOUTHS).flatMap((m) => (m.stamp ? [stamp(m.stamp, m)] : [])),
  stamp('goat_path', AT.goatPath),
  stamp('goat_path_head', { x: AT.goatPath.x + 1, y: AT.goatPath.y - 5 }),
  stamp('twins', AT.twins),
  stamp('wreck_isle', AT.wreckIsle),
  stamp('gannet_rock', AT.gannetRock),
  stamp('coast_milestone', AT.coastMilestone),
  stamp('shrieking_stacks', AT.shriekingStacks),
  // Above-tier sights (regions/03 section 7). Coilback's back and the far lantern stand far out
  // at sea where nothing sails yet; the furnace glow is on the northern skyline above Gullrock.
  stamp('floating_stones', { x: 8, y: 4 }),
  stamp('serpent_back', { x: 300, y: 330 }),
  stamp('far_lantern', { x: 372, y: 300 }),
  stamp('far_furnace', { x: 244, y: 2 }),
  // A node cluster in every land chunk that had no other discoverable (POW-M8-09 part A).
  ...SALTREACH_CLUSTERS,
  // The sea (POW-M8-05 part C): its fishing shoals and the spawners of its creatures.
  ...SHOALS['saltreach']!.map((s) => ({ kind: 'node.fishing_sea', x: s.x, y: s.y })),
  ...SEA_SPAWNS['saltreach']!.map((s) => ({ kind: s.kind, x: s.x, y: s.y })),
  // The rats of Brannagh's quay ring, out on the shore north of the long pier after dark (POW-M9-30).
  { kind: 'spawner.za_n_wreck_rat', x: 239, y: 121 },
  // Kingclaw's spawner, at the salt pans end of its tide line (regions/saltreach/roamers.ts).
  { kind: 'spawner.kingclaw', x: 112, y: 200 },
  // The dungeons (POW-M8-06 part B1): their rooms under the region, and the portals outside. The
  // quay's barrel stack is the ballast the Merrow's flagship asks for.
  ...SALTREACH_BUILT.flatMap((d) => d.placements().map((r) => stamp(r.stamp, r))),
  ...SALTREACH_BUILT.flatMap((d) => d.outside().map((o) => ({ kind: o.kind, x: o.x, y: o.y }))),
  { kind: 'fixture.pb_barrel_stack', x: AT.portBrine.x + 91, y: AT.portBrine.y + 48 },
  // The places its requests send people to (POW-M8-06 part C2).
  ...SR_REQUEST_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  ...SR_SINGULAR_SITES.map((v) => ({ kind: v.kind, x: v.x, y: v.y })),
  // The places of interest that have a shape of their own (POW-M8-06 part C2c).
  ...SALTREACH_POIS.flatMap((p) => (p.stamp ? [stamp(p.stamp.id, p.stamp)] : [])),
  // Secrets in the open (regions/03 section 13): a chest each, and what wakes it. The captain's
  // chest is inside his house, behind a door.
  stamp('sr_poi_captain_house', SR_CAPTAIN_AT),
  {
    kind: 'fixture.sec_sr_captain_door',
    x: SR_CAPTAIN_AT.x + SR_CAPTAIN_PARTS.door.x,
    y: SR_CAPTAIN_AT.y + SR_CAPTAIN_PARTS.door.y,
  },
  ...SR_REGION_SECRETS.flatMap((s) => [
    { kind: `fixture.sec_${s.id}_chest`, x: s.chest.x, y: s.chest.y },
    ...(s.trigger && s.vigil ? [{ kind: s.vigil, x: s.trigger.x, y: s.trigger.y }] : []),
  ]),
  // Old writing (POW-M10-04).
  ...SR_FRAGMENT_SLOTS.flatMap((f) =>
    f.at ? [{ kind: fragmentMarker(f.id), x: f.at.x, y: f.at.y }] : [],
  ),
  // The people (POW-M8-06 part C1): each at their slot of their day place.
  { kind: 'npc.quill', x: 198, y: 133 }, // portbrine.bell_tower
  { kind: 'npc.gannet', x: 236, y: 153 }, // piers.long_pier
  { kind: 'npc.ottilie', x: 191, y: 169 }, // portbrine.ledger_house
  { kind: 'npc.ebb', x: 196, y: 226 }, // tideflats.shrine
  { kind: 'npc.dagny', x: 141, y: 153 }, // portbrine.inn
  { kind: 'npc.perrin', x: 164, y: 105 }, // portbrine.sail_loft
  { kind: 'npc.vell', x: 186, y: 105 }, // portbrine.apothecary
  { kind: 'npc.halvard', x: 134, y: 143 }, // portbrine.guard_house
  { kind: 'npc.brannagh', x: 217, y: 136 }, // portbrine.quay
  { kind: 'npc.sprat', x: 174, y: 105 }, // portbrine.rope_loft
  { kind: 'npc.maren', x: 234, y: 47 }, // gullrock.ledge
  { kind: 'npc.abel', x: 211, y: 251 }, // lampwick.lighthouse
  { kind: 'npc.ruth', x: 82, y: 112 }, // brinefield.yard
  { kind: 'npc.dunstan', x: 150, y: 105 }, // portbrine.shipwright
  { kind: 'npc.orrin', x: 162, y: 174 }, // portbrine.market_hall
  { kind: 'npc.iona', x: 137, y: 105 }, // portbrine.smithy
  { kind: 'npc.tibbet', x: 198, y: 105 }, // portbrine.tinker_shed
  { kind: 'npc.juno', x: 208, y: 105 }, // portbrine.rune_house
];

/** Port Brine's districts, as the hub rule checks read them. The piers are walked, not checked. */
const districts: District[] = PORT_BRINE_PARTS.map((p) => ({
  id: p.id,
  kind: p.kind,
  x: AT.portBrine.x + p.rect.x,
  y: AT.portBrine.y + p.rect.y,
  w: p.rect.w,
  h: p.rect.h,
}));

/** The piers' parts in region tiles, for the map and the checks. */
export const SALTREACH_PIER_PARTS = PIER_PARTS.map((p) => ({
  id: p.id,
  x: AT.piers.x + p.rect.x,
  y: AT.piers.y + p.rect.y,
  w: p.rect.w,
  h: p.rect.h,
}));

const { biomes, elevation } = masks();

/** Road nodes of the causeway, which the tide may cover: the flats from Port Brine's south road to Lampwick. */
export const CAUSEWAY_NODES = ['pb_s', 'cw1', 'cw2', 'cw3', 'cw4'] as const;

/**
 * The tide mask (POW-M8-04 part C, regions/03 section 3), one digit per 8 x 8 tiles. The flats and
 * the causeway are band 6, the lower beaches 7 (a few of them tide pools at 3, and two spots by the
 * Tidewell at 1, open only at the lowest tides). Never under a Waystone, an arrival or a road node
 * but the causeway's, and never at Port Brine, whose south road stays dry as far as the flats.
 */
function tideMask(bio: readonly string[]): string[] {
  const rows = bio.length;
  const at = (x: number, y: number): string => bio[y]?.[x] ?? '';
  const keep = new Set<string>();
  const cellOf = (p: { x: number; y: number }): string =>
    `${Math.floor(p.x / 8)},${Math.floor(p.y / 8)}`;
  for (const w of WAYSTONES['saltreach'] ?? []) keep.add(cellOf(w));
  for (const a of Object.values(SALTREACH_ARRIVALS)) keep.add(cellOf(a));
  for (const [id, n] of Object.entries(nodes))
    if (!(CAUSEWAY_NODES as readonly string[]).includes(id)) keep.add(cellOf(n));
  keep.add(cellOf(nodes.pb_s));
  // The shrine's pad is dry at every tide.
  for (const [dx, dy] of [
    [0, 0],
    [8, 0],
    [0, 6],
    [8, 6],
  ] as const)
    keep.add(cellOf({ x: AT.tideShrine.x + dx, y: AT.tideShrine.y + dy }));
  // A mini-dungeon's mouth is dry at every tide.
  for (const m of Object.values(SR_MINI_MOUTHS)) {
    keep.add(cellOf({ x: m.x, y: m.y }));
    keep.add(cellOf({ x: m.x + 2, y: m.y + 1 }));
  }
  const out: string[] = [];
  for (let y = 0; y < rows; y++) {
    let r = '';
    for (let x = 0; x < 48; x++) {
      const here = at(x, y);
      const nb = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      let b = '0';
      const portBrine = x >= 16 && x <= 31 && y >= 12 && y <= 24;
      if (!keep.has(`${x},${y}`) && !portBrine) {
        if (here === 't') b = nb.includes('x') && hash(x, y, 1, 404) % 4 === 0 ? '1' : '6';
        else if (
          (here === 'd' || here === 's') &&
          nb.includes('x') &&
          nb.filter((c) => c !== 'x' && c !== '').length >= 2
        )
          b = hash(x, y, 7, 909) % 5 === 0 ? '3' : '7';
      }
      r += b;
    }
    out.push(r);
  }
  // The Tidewell's wet rooms (POW-M8-06 part B1): each has the band its flooding asks for, over
  // the 8 x 8 cells its floor covers. The rooms sit on 32 tile cells, so no two share a cell.
  for (const room of TIDEWELL_BUILT.spec.rooms) {
    const band = TIDEWELL_BANDS[room.id];
    if (band === undefined) continue;
    const o = TIDEWELL_BUILT.roomOrigin(room.id);
    for (let cy = Math.floor(o.y / 8); cy <= Math.floor((o.y + room.h - 1) / 8); cy++) {
      const line = out[cy];
      if (line === undefined) continue;
      let next = line;
      for (let cx = Math.floor(o.x / 8); cx <= Math.floor((o.x + room.w - 1) / 8); cx++)
        next = `${next.slice(0, cx)}${band}${next.slice(cx + 1)}`;
      out[cy] = next;
    }
  }
  return out;
}

/**
 * The shallows mask (POW-M8-05 part A): sea cells that touch land, including at a corner, so a
 * ring of swimmable water runs round the coast and every islet. Open sea stays deep.
 */
function shallowsMask(bio: readonly string[]): string[] {
  const at = (x: number, y: number): string => bio[y]?.[x] ?? 'x';
  return bio.map((row, y) => {
    let r = '';
    for (let x = 0; x < row.length; x++) {
      let b = '0';
      if (at(x, y) === 'x')
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) if (at(x + dx, y + dy) !== 'x') b = '1';
      r += b;
    }
    return r;
  });
}

/** The six Waystones' tiles, from the stamps that stand them (waystones.ts holds the same tiles). */
export const SALTREACH_STONES = {
  harbor_square: { x: AT.portBrine.x + PORT_BRINE_STONE.x, y: AT.portBrine.y + PORT_BRINE_STONE.y },
  brinefield: { x: AT.brinefield.x + BRINEFIELD_STONE.x, y: AT.brinefield.y + BRINEFIELD_STONE.y },
  gullrock: { x: AT.gullrock.x + GULLROCK_STONE.x, y: AT.gullrock.y + GULLROCK_STONE.y },
  lampwick: { x: AT.lampwick.x + LAMPWICK_STONE.x, y: AT.lampwick.y + LAMPWICK_STONE.y },
  weigh_house: {
    x: AT.weighHouse.x + WEIGH_HOUSE_STONE.x,
    y: AT.weighHouse.y + WEIGH_HOUSE_STONE.y,
  },
  wreck_isle: { x: AT.wreckIsle.x + WRECK_ISLE_STONE.x, y: AT.wreckIsle.y + WRECK_ISLE_STONE.y },
} as const;

/** The six leased plot sites, in region tiles (top left of each 3 x 3 plot). */
export const SALTREACH_PLOT_SITES = BRINEFIELD_PLOTS.map(([x, y]) => ({
  x: AT.brinefield.x + x,
  y: AT.brinefield.y + y,
}));

/** The goat path's rest points, in region tiles. */
export const SALTREACH_GOAT_REST = GOAT_PATH_REST.map(([x, y]) => ({
  x: AT.goatPath.x + x,
  y: AT.goatPath.y + y,
}));

/** Where the Tidewell's hatch stands, closed until POW-M8-06, in region tiles. */
export const SALTREACH_TIDEWELL_HATCH = {
  x: AT.lampwick.x + LAMPWICK_HATCH.x,
  y: AT.lampwick.y + LAMPWICK_HATCH.y,
} as const;

/** Port Brine's gates, as the open tiles of the wall, for the checks that walk in. */
export const PORT_BRINE_GATES = {
  north: { x: P.x + PORT_BRINE_GATE.lo, y: P.y },
  south: { x: P.x + PORT_BRINE_GATE.lo, y: P.y + PORT_BRINE_SIZE - 1 },
  west: { x: P.x, y: P.y + PORT_BRINE_GATE.lo },
} as const;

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

/** Land chunks with no discoverable yet. The last POIs of POW-M8-10 only shrink it. */
export const SALTREACH_PENDING_DISCOVERABLES: readonly string[] = [
  // The Wyrmstair pass, and Port Brine's town and harbor chunks: POW-M8-10's last POIs.
  '6,0',
  '4,3',
  '5,3',
  '6,3',
  '4,4',
  '4,5',
  '6,5',
  '7,5',
];

export const SALTREACH: RegionSpec = {
  id: 'saltreach',
  seed: 20260316,
  chunks: { w: 12, h: ROWS },
  surfaceRows: CHUNKS.length,
  biomeLegend: {
    r: 'rise',
    h: 'heath',
    k: 'clifftop',
    c: 'stacks',
    f: 'brinefarm',
    d: 'dunes',
    s: 'saltpan',
    t: 'tideflat',
    x: 'brine_sea',
  },
  biomes,
  elevation,
  roads: {
    nodes,
    edges: ROADS.map(([a, b, width]) => ({ a, b, width, surface: 'dirt' as const })),
  },
  rivers: [],
  placements,
  zones: zones(),
  interiors: [],
  landmarks: [
    {
      id: 'harbor_bell_tower',
      x: AT.portBrine.x + BELL_TOWER_FOOT.x,
      y: AT.portBrine.y + BELL_TOWER_FOOT.y,
    },
    {
      id: 'market_hall_roof',
      x: AT.portBrine.x + MARKET_ROOF.x,
      y: AT.portBrine.y + MARKET_ROOF.y,
    },
    { id: 'pier_lamp', x: AT.piers.x + PIER_LAMP_FOOT.x, y: AT.piers.y + PIER_LAMP_FOOT.y },
  ],
  tide: tideMask(biomes),
  shallows: shallowsMask(biomes),
  tideCauseway: [...CAUSEWAY_NODES],
  arrivals: Object.entries(SALTREACH_ARRIVALS).map(([id, p]) => ({ id, x: p.x, y: p.y })),
  landmarkHeights: { harbor_bell_tower: 10, market_hall_roof: 8, pier_lamp: 9 },
  wakePoints: [],
  waystones: (WAYSTONES['saltreach'] ?? []).filter((w) => !w.built),
  districts,
  secrets: [
    ...SR_DUNGEON_SECRETS,
    ...SR_REGION_SECRETS.map((s) => ({ id: s.id, ...(s.skill ? { skill: s.skill } : {}) })),
  ],
  pois: SALTREACH_POIS.map((p) => ({ id: p.id, x: p.x, y: p.y })),
  pendingDiscoverables: SALTREACH_PENDING_DISCOVERABLES,
  mapShowsRoads: false,
};
