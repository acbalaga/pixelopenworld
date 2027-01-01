import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder, type Rect } from './builder';
import type { TownPart } from './hearthford';

/*
 * Whisperwood's stamps (POW-M8-02, regions/02-whisperwood sections 4, 6 and 7): Mossgate, the
 * three camps, the Eaves milestone, the Fog Ring, the route ends in the south-west, the cove jetty
 * and the far sights. People come with POW-M8-03, so these place stations, beds and stones but no
 * one to run them yet.
 */

/** Mossgate is 80 x 80 tiles: about 2.5 chunks, ringed by roots. The region spec places its top left. */
export const MOSSGATE_SIZE = 80;

/** Mossgate's districts, in town tiles, for the hub rule checks (design/02). */
export const MOSSGATE_PARTS: TownPart[] = [];

/** The middle of each root arch, in town tiles: the Root Walk's spokes meet these. */
export const MOSSGATE_ARCH = { lo: 38, hi: 41 } as const;

/** Where the Waystone stands in Root Square, in town tiles. */
export const MOSSGATE_STONE = { x: 29, y: 30 } as const;

/**
 * A root hollow: a bark-walled home dug in under a root, a moss roof over the top two rows, a round
 * door and lit round windows on the front. Solid like any facade.
 */
function hollow(
  b: StampBuilder,
  x: number,
  y: number,
  w: number,
  h: number,
  door: number,
  label: string,
): void {
  b.claim(x, y, w, h, label);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const front = j === h - 1;
      const wall = !front
        ? 'tile.wall_bark'
        : i === door
          ? 'tile.wall_bark_door'
          : i % 2 === 1
            ? 'tile.wall_bark_window'
            : 'tile.wall_bark';
      b.ground(x + i, y + j, Terrain.Dirt);
      b.object(x + i, y + j, wall);
      if (j < 2) {
        const col = i === 0 ? 'l' : i === w - 1 ? 'r' : 'm';
        b.overhead(x + i, y + j, `tile.roof_moss_${j}${col}`);
      }
    }
}

/** A run of giant root along a line, a knot at each end. */
function rootRun(b: StampBuilder, x0: number, y0: number, x1: number, y1: number): void {
  const horizontal = y0 === y1;
  const n = horizontal ? x1 - x0 : y1 - y0;
  for (let k = 0; k <= n; k++) {
    const x = horizontal ? x0 + k : x0;
    const y = horizontal ? y0 : y0 + k;
    const knot = k === 0 || k === n || k % 9 === 4;
    b.object(x, y, knot ? 'tile.root_knot' : horizontal ? 'tile.root_h' : 'tile.root_v');
  }
}

/**
 * Mossgate (regions/02 section 4): the hub, built round the Great Bole and ringed by its surface
 * roots instead of a wall. Four root arches are the gates. A cross of boardwalk streets meets in
 * Root Square, Burl Row runs along the north with every station in front of its workshop, the
 * Lantern Hollow inn and its yard are in the south-west, the Bough Market in the south-east, and
 * eight root hollows and a house plot are spread between. One ground level: the boards are ground.
 */
function mossgate(): StampV2 {
  const S = MOSSGATE_SIZE;
  const b = new StampBuilder(S, S, Terrain.Grass);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): Rect => {
    const rect = { x, y, w, h };
    MOSSGATE_PARTS.push({ id, kind, rect });
    return rect;
  };
  const { lo, hi } = MOSSGATE_ARCH;

  // Root Square, then the streets over it: a boardwalk cross from arch to arch.
  b.rect(24, 24, 32, 32, Terrain.Dirt);
  part('root_square', 'square', 24, 24, 32, 32);
  b.rect(lo, 0, 4, S, Terrain.Planks);
  b.rect(0, lo, S, 4, Terrain.Planks);
  part('street_ns', 'street', lo, 2, 4, S - 4);
  part('street_we', 'street', 2, lo, S - 4, 4);

  // The ring of roots, two deep, with the four arches cut through it. The arches are boards under
  // a root drawn overhead, a lantern hanging from the middle.
  const gap = (k: number): boolean => k >= lo && k <= hi;
  for (const row of [0, 1, S - 2, S - 1]) {
    rootRun(b, 0, row, lo - 1, row);
    rootRun(b, hi + 1, row, S - 1, row);
  }
  for (const col of [0, 1, S - 2, S - 1]) {
    rootRun(b, col, 2, col, lo - 1);
    rootRun(b, col, hi + 1, col, S - 3);
  }
  for (let k = 0; k < S; k++) {
    if (!gap(k)) continue;
    for (const d of [0, 1, S - 2, S - 1]) {
      b.overhead(k, d, 'tile.root_arch');
      b.overhead(d, k, 'tile.root_arch');
    }
  }
  part('gate_n', 'gate', lo, 0, 4, 2);
  part('gate_s', 'gate', lo, S - 2, 4, 2);
  part('gate_w', 'gate', 0, lo, 2, 4);
  part('gate_e', 'gate', S - 2, lo, 2, 4);
  // A lantern post and a sign at each arch, just inside (Wick lights them at dusk, POW-M8-03).
  for (const [lx, ly, sx, sy] of [
    [lo - 2, 3, hi + 2, 3],
    [lo - 2, S - 4, hi + 2, S - 4],
    [3, lo - 2, 3, hi + 2],
    [S - 4, lo - 2, S - 4, hi + 2],
  ] as const) {
    b.object(lx, ly, 'tile.lantern_post');
    b.object(sx, sy, 'tile.sign_post');
  }

  // Root Square: civic things only. The Waystone in the hollow between two roots.
  const st = MOSSGATE_STONE;
  for (const [x, y] of [
    [st.x - 2, st.y - 1],
    [st.x - 2, st.y],
    [st.x + 2, st.y - 1],
    [st.x + 2, st.y],
  ] as const)
    b.object(x, y, 'tile.root_knot');
  for (let x = st.x - 1; x <= st.x + 1; x++) b.object(x, st.y - 2, 'tile.root_h');
  b.place('fixture.waystone', st.x, st.y);
  // The Great Bole: the trunk the village is built round, in the square's north-east. Its crown
  // and lanterns are drawn as a landmark (POW-M8-02 part B).
  for (let y = 26; y <= 32; y++)
    for (let x = 45; x <= 52; x++) {
      const corner = (y === 26 || y === 32) && (x === 45 || x === 52);
      if (!corner) b.object(x, y, 'tile.bole_bark');
    }
  // Its roots spread out from the foot of the trunk.
  for (const [x, y] of [
    [44, 31],
    [44, 32],
    [53, 31],
    [53, 32],
    [46, 33],
    [51, 33],
  ] as const)
    b.object(x, y, 'tile.root_knot');
  // The request board (POW-M8-25) and the guild notice wall, by the Bole. The wall is only drawn.
  b.place('fixture.board_mossgate', 32, 26);
  for (const x of [26, 27]) b.object(x, 34, 'tile.board');
  b.place('fixture.post_stand', 34, 26);
  b.place('fixture.party_board', 36, 26);
  // The spring pool: clear water in a ring of mossy stones.
  b.rect(46, 46, 4, 3, Terrain.Water);
  for (let x = 45; x <= 50; x++) {
    b.object(x, 45, 'tile.rock');
    b.object(x, 49, 'tile.rock');
  }
  for (let y = 46; y <= 48; y++) {
    b.object(45, y, 'tile.rock');
    b.object(50, y, 'tile.rock');
  }
  // Stump benches, south of the cross.
  for (const x of [28, 30, 32]) b.object(x, 46, 'tile.stump');
  for (const [x, y] of [
    [26, 28],
    [34, 30],
    [28, 50],
    [53, 36],
    [44, 52],
  ] as const)
    b.detail(x, y, 'tile.moss_0');

  // Burl Row: six workshops along the north, the lane in front of them, each station on the lane
  // before its door.
  b.rect(2, 9, S - 4, 3, Terrain.Planks);
  part('burl_row', 'street', 2, 9, S - 4, 3);
  const shops: [string, number, number, string][] = [
    ['smithy', 4, 10, 'fixture.anvil'],
    ['carpentry', 15, 10, 'fixture.workbench'],
    ['tinker_shed', 26, 10, 'fixture.tinker_bench'],
    ['tailor', 43, 10, 'fixture.loom'],
    ['apothecary', 54, 10, 'fixture.alchemy_table'],
  ];
  for (const [id, x, w, station] of shops) {
    hollow(b, x, 4, w, 5, 4, `${id} facade`);
    part(id, 'craft_row', x, 4, w, 5);
    b.place(station, x + 2, 9);
  }
  hollow(b, 65, 4, 12, 5, 5, 'rune house facade');
  part('rune_house', 'rune_house', 65, 4, 12, 5);
  b.place('fixture.tablet', 67, 9);
  b.place('fixture.rune_stone', 70, 9);
  // The silk loom's hanging cloth, across from the tailor's: a landmark of Burl Row.
  for (const x of [44, 45, 46, 47]) b.object(x, 12, 'tile.loom_cloth');

  // The Lantern Hollow inn: its front on the west street, its yard behind with the bed, the chest,
  // the cook pot and the mirror.
  hollow(b, 4, 43, 15, 5, 7, 'inn facade');
  part('inn', 'inn', 4, 43, 15, 5);
  b.object(10, 48, 'tile.lantern_post');
  b.rect(4, 49, 15, 7, Terrain.Dirt);
  b.claim(4, 49, 15, 7, 'inn yard');
  b.fence(4, 49, 18, 49, [6, 7, 8]);
  b.fence(4, 55, 18, 55);
  b.fence(4, 49, 4, 55);
  b.fence(18, 49, 18, 55);
  part('inn_yard', 'inn', 4, 49, 15, 7);
  b.place('fixture.bed', 6, 52);
  b.place('fixture.storage', 9, 52);
  b.place('prop.camp_pot', 12, 52);
  b.place('fixture.oven', 14, 51);
  b.place('fixture.mirror', 16, 52);
  b.place('fixture.mailbox', 6, 54);
  // The inn's old cellar door (mini-dungeon wm1), under the ring of roots at the back of the yard: up a blind
  // alley that is open only from the south. Something has left a trail of shells to it.
  b.object(2, 50, 'tile.way_wm1').object(3, 50, 'tile.way_side');
  for (const [x, y] of [
    [20, 54],
    [17, 57],
    [13, 56],
    [9, 57],
    [5, 56],
    [3, 54],
  ] as const)
    b.detail(x, y, 'tile.nutshells');

  // The Bough Market: Osric's counter, two day stalls, the market terminal, a lane in front.
  hollow(b, 44, 57, 9, 5, 4, "Osric's counter facade");
  part('osric_counter', 'market', 44, 57, 9, 5);
  b.rect(42, 62, S - 44, 3, Terrain.Planks);
  part('market_lane', 'street', 42, 62, S - 44, 3);
  // The two stalls are drawn; renting a day at them comes with the people (POW-M8-03).
  for (const [x, y] of [
    [56, 59],
    [57, 59],
    [60, 59],
    [61, 59],
  ] as const)
    b.object(x, y, x % 2 ? 'tile.crate' : 'tile.barrel');
  part('stalls', 'market', 56, 59, 6, 1);
  b.place('fixture.market_terminal', 64, 60);

  // Eight root hollows.
  const homes: [number, number, number][] = [
    [5, 15, 8],
    [18, 15, 8],
    [54, 15, 8],
    [65, 15, 8],
    [6, 60, 8],
    [20, 60, 8],
    [44, 68, 8],
    [56, 68, 8],
  ];
  homes.forEach(([x, y, w], i) => {
    hollow(b, x, y, w, 5, Math.floor(w / 2), `home ${i + 1}`);
    part(`home_${i + 1}`, 'home', x, y, w, 5);
  });
  // The house plot for the player (M6 rules): the hollow and a garden yard beside it. Buying it
  // and its garden come with Mossgate's housing (POW-M8-03).
  hollow(b, 67, 67, 8, 5, 3, 'house plot');
  part('house_plot', 'home', 67, 67, 8, 5);
  b.claim(67, 72, 6, 4, 'house plot yard');
  b.rect(68, 73, 2, 2, Terrain.Dirt);
  b.fence(67, 72, 72, 72, [3]);
  b.fence(67, 75, 72, 75);
  b.fence(67, 72, 67, 75);
  b.fence(72, 72, 72, 75);

  // Trees left standing in the open lots, and moss, ferns and flowers on the grass between.
  for (const [x, y, t] of [
    [10, 24, 'birch_1'],
    [16, 30, 'oak_2'],
    [62, 24, 'birch_1'],
    [70, 30, 'oak_0'],
    [66, 46, 'birch_1'],
    [72, 52, 'oak_2'],
    [30, 70, 'birch_1'],
    [10, 72, 'oak_0'],
  ] as const) {
    b.object(x, y, `tile.tree_${t}_trunk`);
    b.overhead(x, y, `tile.tree_${t}_canopy`);
  }
  const looks = ['tile.moss_0', 'tile.fern_0', 'tile.moss_1', 'tile.fern_1', 'tile.flower_white_0'];
  for (let y = 2; y < S - 2; y++)
    for (let x = 2; x < S - 2; x++) {
      const c = b.get(x, y);
      if (c.ground !== Terrain.Grass || c.object || c.detail) continue;
      const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      if (h % 100 < 7) b.detail(x, y, looks[(h >>> 8) % looks.length] as string);
    }
  return b.toStamp('mossgate');
}

/**
 * Barkhollow (regions/02 section 4): the woodcutters' camp. A clearing of stumps, the sawpit with
 * the Waystone beside it, drying racks, the bowyer's shed, and an archery range with straw targets
 * at 10, 20 and 30 tiles from the shooting line.
 */
export const BARKHOLLOW_STONE = { x: 16, y: 8 } as const;
function barkhollow(): StampV2 {
  const b = new StampBuilder(40, 26, Terrain.Grass);
  // The sawpit: a dug pit boarded over, a log pile at each end.
  b.rect(6, 5, 8, 5, Terrain.Dirt);
  b.rect(8, 7, 4, 1, Terrain.Planks);
  b.object(6, 5, 'tile.log_pile');
  b.object(13, 5, 'tile.log_pile');
  b.object(6, 9, 'tile.log_pile');
  b.place('fixture.waystone', BARKHOLLOW_STONE.x, BARKHOLLOW_STONE.y);
  // Drying racks and the bowyer's shed.
  for (const x of [20, 22, 24]) b.object(x, 4, 'tile.drying_rack');
  hollow(b, 28, 2, 8, 5, 3, "bowyer's shed");
  // Stumps where the clearing was cut.
  for (const [x, y] of [
    [3, 13],
    [8, 14],
    [14, 12],
    [19, 15],
    [25, 12],
    [33, 14],
  ] as const)
    b.object(x, y, 'tile.stump');
  b.place('fixture.rest_point', 30, 11);
  // The range: a lane from the shooting line at x 4, targets 10, 20 and 30 tiles down it.
  b.rect(2, 19, 36, 3, Terrain.Dirt);
  for (const y of [19, 21]) b.object(3, y, 'tile.log_pile');
  for (const d of [10, 20, 30]) b.object(4 + d, 20, 'tile.target_straw');
  return b.toStamp('barkhollow');
}

/**
 * The Glimmerpool camp (regions/02 section 4): three huts on stilts over the lake's south shore, a
 * deck between them, a jetty out into the water with the Waystone at its end, smoking racks on the
 * shore. The top of the stamp is lake.
 */
export const GLIMMER_STONE = { x: 30, y: 1 } as const;
function glimmerCamp(): StampV2 {
  const b = new StampBuilder(32, 22, Terrain.Grass);
  b.rect(0, 0, 32, 9, Terrain.Water);
  // The deck along the shore, and the jetty out into the lake.
  b.rect(0, 7, 32, 2, Terrain.Planks);
  b.rect(29, 0, 3, 7, Terrain.Planks);
  b.place('fixture.waystone', GLIMMER_STONE.x, GLIMMER_STONE.y);
  // Three stilt huts on the deck's lake side, stilts in the water under them.
  for (const x of [2, 11, 20]) {
    hollow(b, x, 2, 6, 4, 3, `stilt hut ${x}`);
    for (let i = 0; i < 6; i++) b.ground(x + i, 6, Terrain.Planks);
    for (const sx of [x, x + 5]) b.object(sx, 6, 'tile.stilts');
  }
  // Smoking racks on the shore.
  for (const x of [4, 6, 8, 14]) b.object(x, 12, 'tile.rack_fish');
  b.place('fixture.rest_point', 22, 13);
  b.object(26, 11, 'tile.barrel');
  b.object(27, 11, 'tile.crate');
  return b.toStamp('glimmerpool_camp');
}

/**
 * The Wardens' Lodge (regions/02 section 4): a long timber hall at the foot of the Lookout Pine,
 * pens for tamed creatures with a feeding trough, and the Waystone at the pens. The pine's trunk
 * stands east of the hall; its crown is drawn as a landmark (POW-M8-02 part B), and the Lookout
 * Pine mini-dungeon comes with POW-M8-03. The inner hall, east of the pens, is POW-M8-03C3.
 */
export const LODGE_STONE = { x: 22, y: 17 } as const;
/** The inner hall's walls (stamp tiles), its door in the bottom wall, and the hall post inside. */
export const LODGE_INNER_HALL: Readonly<{ x: number; y: number; w: number; h: number }> = {
  x: 19,
  y: 11,
  w: 9,
  h: 5,
};
export const LODGE_OATH_DOOR: Readonly<{ x: number; y: number }> = { x: 23, y: 15 };
export const LODGE_HALL_POST: Readonly<{ x: number; y: number }> = { x: 23, y: 12 };
function wardensLodge(): StampV2 {
  const b = new StampBuilder(40, 28, Terrain.Grass);
  b.building(4, 3, 22, 6, { roof: 'thatch', door: 11, label: "the Wardens' hall" });
  b.rect(4, 9, 22, 2, Terrain.Dirt);
  // The Lookout Pine's trunk.
  for (let y = 2; y <= 9; y++) for (let x = 30; x <= 32; x++) b.object(x, y, 'tile.bole_bark');
  // The ladder up it starts at its foot, facing the path (the climb opens with the Lookout Pine
  // mini-dungeon).
  for (let y = 6; y <= 9; y++) b.object(31, y, 'tile.ladder_bark');
  b.rect(29, 10, 5, 2, Terrain.Dirt);
  // The pens: a fenced yard with a gate toward the hall, the trough inside.
  b.rect(4, 13, 14, 9, Terrain.Dirt);
  b.fence(4, 13, 17, 13, [6, 7]);
  b.fence(4, 21, 17, 21);
  b.fence(4, 13, 4, 21);
  b.fence(17, 13, 17, 21);
  b.object(9, 18, 'tile.trough');
  b.object(10, 18, 'tile.trough');
  b.place('fixture.waystone', LODGE_STONE.x, LODGE_STONE.y);
  b.place('fixture.rest_point', 26, 22);
  // The inner hall (POW-M8-03C3): a bark-walled court east of the pens, its one door shut until
  // Ysolde's oath is sworn (Thread t2) or the player is a Warden. The Wardens' hall post is inside.
  const { x: ix, y: iy, w: iw, h: ih } = LODGE_INNER_HALL;
  b.claim(ix, iy, iw, ih, 'the inner hall');
  b.rect(ix + 1, iy + 1, iw - 2, ih - 2, Terrain.Planks);
  for (let x = ix; x < ix + iw; x++) {
    b.object(x, iy, 'tile.wall_bark');
    if (x !== LODGE_OATH_DOOR.x) b.object(x, iy + ih - 1, 'tile.wall_bark');
  }
  for (let y = iy + 1; y < iy + ih - 1; y++) {
    b.object(ix, y, 'tile.wall_bark');
    b.object(ix + iw - 1, y, 'tile.wall_bark');
  }
  b.place('fixture.ww_oath_door', LODGE_OATH_DOOR.x, LODGE_OATH_DOOR.y);
  b.place('fixture.guild_hall_wardens', LODGE_HALL_POST.x, LODGE_HALL_POST.y);
  return b.toStamp('wardens_lodge');
}

/** The Eaves milestone: where the Thornwall road meets the Root Walk, a Waystone on trodden earth. */
export const EAVES_STONE = { x: 3, y: 3 } as const;
function eavesMilestone(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(1, 1, 5, 5, Terrain.Dirt);
  for (const [x, y] of [
    [1, 1],
    [5, 1],
    [1, 5],
    [5, 5],
  ] as const)
    b.object(x, y, 'tile.rock');
  b.place('fixture.waystone', EAVES_STONE.x, EAVES_STONE.y);
  return b.toStamp('eaves_milestone');
}

/**
 * The Fog Ring (regions/02 section 6): white standing stones in a circle in the deep wood, the
 * Waystone in the middle. No road reaches it.
 */
export const FOG_RING_STONE = { x: 8, y: 8 } as const;
function fogRing(): StampV2 {
  const n = 17;
  const b = new StampBuilder(n, n);
  const c = FOG_RING_STONE;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - c.x, y - c.y);
      if (d <= 7.5) b.ground(x, y, Terrain.Grass);
      if (d <= 7.5 && (x + y) % 3 === 0) b.detail(x, y, 'tile.moss_1');
    }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    b.object(
      Math.round(c.x + Math.cos(a) * 6),
      Math.round(c.y + Math.sin(a) * 6),
      'tile.white_stone',
    );
  }
  b.place('fixture.waystone', c.x, c.y);
  return b.toStamp('fog_ring');
}

/**
 * The Greywater Causeway's outer end and the closed landing yard (regions/02 section 7). The
 * causeway runs west from the Sinks over the water to a walled yard, and on through its west wall to
 * Sunken Mire (POW-M9-02). The causeway dungeon itself comes with POW-M8-03. The yard's south wall
 * has a gap where the Reedwalk comes in, and a small one where it goes on.
 */
export const CAUSEWAY_SIZE = { w: 64, h: 22 } as const;
/** The beacon tower's foot in the landing yard, by the causeway's mouth. */
export const CAUSEWAY_BEACON = { x: 12, y: 5 } as const;
function causeway(): StampV2 {
  const { w, h } = CAUSEWAY_SIZE;
  const b = new StampBuilder(w, h);
  // The causeway: old stones four wide over the water.
  b.rect(16, 9, w - 16, 4, Terrain.Cobble);
  for (let x = 18; x < w; x += 6) {
    b.object(x, 8, 'tile.wall_stone_post');
    b.object(x, 13, 'tile.wall_stone_post');
  }
  // The yard: trodden earth in a low wall, open to the causeway and, at the south, to the Reedwalk.
  b.rect(0, 0, 16, h, Terrain.Dirt);
  b.wall(0, 0, 15, 0);
  // Two ways on to Sunken Mire (POW-M9-02): the causeway's stones go on west, and the last poles of
  // the Reedwalk south.
  b.wall(0, 0, 0, h - 1, [9, 10]);
  b.rect(0, 9, 15, 2, Terrain.Cobble);
  b.wall(0, h - 1, 15, h - 1, [2, 7, 8]);
  // The way south to the Reedwalk's far end: planks through the small gap, a pole on each side.
  b.rect(2, h - 5, 1, 5, Terrain.Planks);
  b.object(1, h - 2, 'tile.reed_pole').object(3, h - 2, 'tile.reed_pole');
  b.wall(15, 0, 15, h - 1, [9, 10, 11, 12]);
  b.object(4, 4, 'tile.sign_post');
  // The beacon tower's foot (its tower and brazier are drawn as a landmark, POW-M8-02 part B).
  b.object(CAUSEWAY_BEACON.x, CAUSEWAY_BEACON.y, 'tile.wall_stone_post');
  b.object(3, 10, 'tile.crate');
  b.object(3, 11, 'tile.barrel');
  b.place('fixture.rest_point', 7, 15);
  return b.toStamp('ww_causeway');
}

/**
 * The Reedwalk (regions/02 section 7): a way across the Sinks on foot, marked by poles over the
 * sinkholes, from the fen's south edge to the gap in the landing yard's south wall. Two rest points
 * on the way. Its Survival check comes with POW-M8-03. Only the path and the poles are drawn.
 */
export const REEDWALK_SIZE = { w: 100, h: 24 } as const;
function reedwalk(): StampV2 {
  const { w, h } = REEDWALK_SIZE;
  const b = new StampBuilder(w, h);
  // The path as a chain of points, two tiles wide, from the yard's gap to the fen.
  const pts: [number, number][] = [
    [7, 0],
    [8, 8],
    [24, 12],
    [42, 9],
    [58, 15],
    [76, 13],
    [97, 19],
  ];
  const path = new Set<string>();
  for (let s = 0; s + 1 < pts.length; s++) {
    const [ax, ay] = pts[s] as [number, number];
    const [bx, by] = pts[s + 1] as [number, number];
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n);
      const y = Math.round(ay + ((by - ay) * k) / n);
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        if (x + dx < w && y + dy < h) path.add(`${x + dx},${y + dy}`);
      }
    }
  }
  for (const k of path) {
    const [x, y] = k.split(',').map(Number) as [number, number];
    b.ground(x, y, Terrain.Dirt);
  }
  // Poles beside the path every few steps, on the side away from the next bend.
  let i = 0;
  for (const k of [...path].sort()) {
    const [x, y] = k.split(',').map(Number) as [number, number];
    if (i++ % 9 !== 0) continue;
    for (const [px, py] of [
      [x, y - 1],
      [x, y + 2],
    ] as const)
      if (px >= 0 && py >= 0 && px < w && py < h && !path.has(`${px},${py}`))
        b.object(px, py, 'tile.reed_pole');
  }
  b.place('fixture.rest_point', 42, 10);
  b.place('fixture.rest_point', 76, 14);
  return b.toStamp('ww_reedwalk');
}

/** Driftwood Cove's jetty (regions/02 section 7): boards out into the sea. Boats use it from POW-M8-05. */
function coveJetty(): StampV2 {
  const b = new StampBuilder(6, 20);
  b.rect(1, 0, 4, 20, Terrain.Planks);
  b.object(0, 2, 'tile.sign_post');
  b.object(5, 3, 'tile.crate');
  b.object(5, 4, 'tile.barrel');
  // A board out to the punt that goes to Sunken Mire's landing (POW-M9-02, `cove_punt`).
  b.rect(0, 10, 1, 1, Terrain.Planks);
  for (const y of [8, 13, 18]) {
    b.object(0, y, 'tile.fence_post');
    b.object(5, y, 'tile.fence_post');
  }
  return b.toStamp('cove_jetty');
}

/** Above-tier sight 2 (tier 5): a drowned bell tower in the water beyond the causeway. */
function drownedBell(): StampV2 {
  const b = new StampBuilder(3, 3);
  b.object(1, 1, 'tile.bell_drowned');
  b.object(0, 2, 'tile.rock');
  b.object(2, 0, 'tile.rock');
  return b.toStamp('drowned_bell');
}

/** Above-tier sight 3 (tier 3): a sea serpent's back rolling past Driftwood Cove. */
function serpentBack(): StampV2 {
  const b = new StampBuilder(14, 4);
  for (const [x, y] of [
    [1, 2],
    [5, 1],
    [9, 2],
    [12, 1],
  ] as const)
    b.object(x, y, 'tile.serpent_hump');
  return b.toStamp('serpent_back');
}

/**
 * The Hollow Oak (regions/02 section 3): a broad old oak by the Hushbrook, its trunk hollow, its
 * roots spreading over the ground. Spinner's Deep opens under its south roots (POW-M8-03). The
 * crown is drawn as a landmark.
 */
export const HOLLOW_OAK_SIZE = { w: 12, h: 10 } as const;
/** The middle of the oak's trunk, where its landmark stands. */
export const HOLLOW_OAK_TRUNK = { x: 6, y: 5 } as const;
function hollowOak(): StampV2 {
  const { w, h } = HOLLOW_OAK_SIZE;
  const b = new StampBuilder(w, h, Terrain.Grass);
  for (let y = 2; y <= 6; y++)
    for (let x = 3; x <= 8; x++) {
      const corner = (y === 2 || y === 6) && (x === 3 || x === 8);
      // The hollow: the trunk's middle bottom stays open, dark earth under it.
      const hollowAt = y === 6 && (x === 5 || x === 6);
      if (hollowAt) b.ground(x, y, Terrain.Dirt);
      else if (!corner) b.object(x, y, 'tile.bole_bark');
    }
  for (const [x, y] of [
    [2, 5],
    [2, 6],
    [9, 5],
    [9, 6],
    [4, 7],
    [7, 7],
    [3, 8],
    [8, 8],
  ] as const)
    b.object(x, y, 'tile.root_knot');
  for (let k = 0; k < 6; k++) b.detail(1 + k * 2, 9, 'tile.moss_1');
  return b.toStamp('hollow_oak');
}

/** One lantern post on the Root Walk, placed beside the boards every 24 tiles. */
function lanternPost(): StampV2 {
  const b = new StampBuilder(1, 1);
  b.object(0, 0, 'tile.lantern_post');
  return b.toStamp('ww_lantern_post');
}

export const WHISPERWOOD_STAMPS: StampV2[] = [
  mossgate(),
  barkhollow(),
  glimmerCamp(),
  wardensLodge(),
  eavesMilestone(),
  fogRing(),
  causeway(),
  reedwalk(),
  coveJetty(),
  drownedBell(),
  serpentBack(),
  hollowOak(),
  lanternPost(),
];
