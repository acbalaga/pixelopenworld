import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';

/*
 * Saltreach's stamps (POW-M8-04 part A, regions/03-saltreach sections 4 to 7): Brinefield, Gullrock, Lampwick Isle, the salt pans' weigh house, the closed
 * route ends, the islands and the far sights. People, stalls and the Market come with the later
 * parts and tickets, so these place no one to run anything yet. Nothing here sails and no tile is
 * swum (POW-M8-05).
 */

/** A limewashed house: lime walls, a slate or thatch roof over the top two rows, a door at `door`. */
export function limeHouse(
  b: StampBuilder,
  x: number,
  y: number,
  w: number,
  h: number,
  door: number,
  roof: 'slate' | 'thatch' | 'copper',
  label: string,
  floor: number = Terrain.Dirt,
): void {
  b.claim(x, y, w, h, label);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const front = j === h - 1;
      const wall = !front
        ? 'tile.wall_lime'
        : i === door
          ? 'tile.wall_lime_door'
          : i % 2 === 1
            ? 'tile.wall_lime_window'
            : 'tile.wall_lime';
      b.ground(x + i, y + j, floor);
      b.object(x + i, y + j, wall);
      if (j < 2) {
        const col = i === 0 ? 'l' : i === w - 1 ? 'r' : 'm';
        b.overhead(x + i, y + j, `tile.roof_${roof}_${j}${col}`);
      }
    }
}

/** Brinefield is 48 x 36 tiles. */
export const BRINEFIELD_SIZE = { w: 48, h: 36 } as const;
/** Its Waystone, at the well, in stamp tiles. */
export const BRINEFIELD_STONE = { x: 22, y: 18 } as const;
/**
 * The six leased plot sites (POW-M6-25 rules, after Farming 15), as positions in stamp tiles: the
 * top left of each 3 x 3 plot. Nothing is leased from them yet.
 */
export const BRINEFIELD_PLOTS: readonly (readonly [number, number])[] = [
  [30, 4],
  [34, 4],
  [38, 4],
  [30, 9],
  [34, 9],
  [38, 9],
];

/**
 * Brinefield (regions/03 section 4): three salt-wind farms with fenced kelp fields, a barn, goat
 * pens, and the well with its Waystone between them.
 */
function brinefield(): StampV2 {
  const { w, h } = BRINEFIELD_SIZE;
  const b = new StampBuilder(w, h);
  // The yard between the farms: trodden earth, with the well and its stone.
  b.rect(16, 12, 14, 12, Terrain.Dirt);
  const st = BRINEFIELD_STONE;
  b.place('fixture.waystone', st.x, st.y);
  b.object(st.x - 2, st.y + 1, 'tile.barrel');
  b.object(st.x + 2, st.y + 1, 'tile.crate');
  b.object(st.x - 3, st.y - 2, 'tile.sign_post');
  // Three farms, thatch over limewash, each facing the yard with its own fenced field.
  limeHouse(b, 2, 4, 8, 5, 3, 'thatch', 'farm one');
  limeHouse(b, 2, 22, 8, 5, 4, 'thatch', 'farm two');
  limeHouse(b, 16, 1, 8, 5, 5, 'thatch', 'farm three');
  b.field(12, 3, 3, 3).field(12, 24, 3, 3).field(26, 1, 3, 3);
  b.fence(11, 2, 15, 2, [2]);
  b.fence(11, 6, 15, 6, [2]);
  // The barn, and the kelp racks the fields are fed from.
  limeHouse(b, 18, 26, 10, 6, 4, 'thatch', 'barn');
  b.object(32, 28, 'tile.kelp_rack');
  b.object(34, 28, 'tile.kelp_rack');
  b.object(36, 28, 'tile.kelp_rack');
  // The goat pens: two fenced pens east of the yard, gates on the yard side.
  b.rect(32, 15, 14, 6, Terrain.Dirt);
  b.fence(32, 14, 45, 14);
  b.fence(32, 21, 45, 21);
  b.fence(32, 14, 32, 21, [3, 4]);
  b.fence(45, 14, 45, 21);
  b.fence(38, 14, 38, 21, [6]);
  // The leased plots: tilled and unfenced, three across and two down.
  for (const [px, py] of BRINEFIELD_PLOTS) b.rect(px, py, 3, 3, Terrain.Dirt);
  b.fence(29, 3, 41, 3);
  b.fence(29, 12, 41, 12, [6]);
  // A rest point at the road end.
  b.place('fixture.rest_point', 21, 31);
  return b.toStamp('brinefield');
}

/** Gullrock is 36 x 26 tiles. */
export const GULLROCK_SIZE = { w: 36, h: 26 } as const;
/** Its Waystone, at the lookout, in stamp tiles. */
export const GULLROCK_STONE = { x: 28, y: 6 } as const;

/**
 * Gullrock (regions/03 section 4): cliff houses along the edge, rope ladders down to the egg
 * ledges (set dressing, not walkable routes), and the lookout with its Waystone at the cliff's end.
 */
function gullrock(): StampV2 {
  const { w, h } = GULLROCK_SIZE;
  const b = new StampBuilder(w, h);
  // The cliff-top lane: trodden earth along the houses.
  b.rect(0, 12, w, 4, Terrain.Dirt);
  // Four houses, slate over limewash, in a row along the cliff edge.
  limeHouse(b, 2, 4, 6, 5, 2, 'slate', 'house one');
  limeHouse(b, 10, 5, 6, 5, 3, 'slate', 'house two');
  limeHouse(b, 18, 3, 7, 5, 3, 'slate', 'house three');
  limeHouse(b, 4, 18, 7, 5, 3, 'slate', 'house four');
  // The lookout: a stone platform at the edge, the stone on it, a rail.
  b.rect(24, 2, 11, 9, Terrain.Cobble);
  b.wall(24, 2, 34, 2);
  b.wall(34, 2, 34, 10);
  b.wall(24, 10, 34, 10, [0, 1, 2]);
  const st = GULLROCK_STONE;
  b.place('fixture.waystone', st.x, st.y);
  b.object(st.x + 2, st.y + 2, 'tile.sign_post');
  // Rope ladders over the edge to the egg ledges, nets and pots drying on the lane.
  for (const x of [12, 20, 30]) b.object(x, 20, 'tile.rope_ladder');
  b.object(14, 17, 'tile.net_rack');
  b.object(16, 17, 'tile.lobster_pot');
  b.object(21, 17, 'tile.lobster_pot');
  b.object(13, 23, 'tile.gull_perch');
  b.object(26, 22, 'tile.gull_perch');
  b.place('fixture.rest_point', 17, 14);
  return b.toStamp('gullrock');
}

/** Lampwick Isle is 24 x 24 tiles. */
export const LAMPWICK_SIZE = { w: 24, h: 24 } as const;
/** Its Waystone, at the lighthouse door, in stamp tiles. */
export const LAMPWICK_STONE = { x: 12, y: 18 } as const;
/** The Tidewell's hatch, closed until POW-M8-06, in stamp tiles. */
export const LAMPWICK_HATCH = { x: 6, y: 17 } as const;
/** Where the causeway meets the isle, in stamp tiles. */
export const LAMPWICK_LANDING = { x: 0, y: 14 } as const;

/**
 * Lampwick Isle (regions/03 section 4): sand, the lighthouse (a banded shaft, the lantern room on
 * top) with its door Waystone, the keeper's cottage, and the Tidewell's hatch shut under a seal.
 * The causeway reaches the west edge; nothing here is reached by boat yet.
 */
function lampwick(): StampV2 {
  const { w, h } = LAMPWICK_SIZE;
  const b = new StampBuilder(w, h);
  // The isle's sand, a rough disc, and the causeway's landing on its west edge.
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x - 11.5) / 11;
      const dy = (y - 11.5) / 11;
      if (dx * dx + dy * dy <= 1) b.ground(x, y, Terrain.Sand);
    }
  b.rect(0, 13, 6, 3, Terrain.Sand);
  // The lighthouse: a three-tile shaft four bands tall, the lamp room on top, its door below.
  const lx = 10;
  for (let i = 0; i < 3; i++) {
    b.object(lx + i, 12, 'tile.lighthouse_lamp');
    for (let k = 0; k < 4; k++)
      b.object(lx + i, 13 + k, k % 2 === 0 ? 'tile.lighthouse_band_a' : 'tile.lighthouse_band_b');
  }
  b.object(lx + 1, 17, 'tile.wall_lime_door');
  const st = LAMPWICK_STONE;
  b.place('fixture.waystone', st.x, st.y);
  // The keeper's cottage, east of the tower.
  limeHouse(b, 16, 10, 6, 5, 2, 'slate', "keeper's cottage", Terrain.Sand);
  // The Tidewell's hatch (POW-M8-06): a plank cover in the sand, with a portal on it.
  b.ground(LAMPWICK_HATCH.x, LAMPWICK_HATCH.y, Terrain.Planks);
  b.object(LAMPWICK_HATCH.x + 2, LAMPWICK_HATCH.y, 'tile.sign_post');
  b.object(5, 20, 'tile.buoy');
  b.object(19, 19, 'tile.lobster_pot');
  return b.toStamp('lampwick');
}

/** The sea shrine on the flats is 9 x 7 tiles. */
export const TIDE_SHRINE_SIZE = { w: 9, h: 7 } as const;

/**
 * The shrine on the tide flats (regions/03 section 9, POW-M8-06 part C1): a cobbled pad with a
 * buoy for a stone, a lantern post at each corner and a bollard at the seaward side. Sister Ebb
 * keeps it. The pad is dry at every tide.
 */
function tideShrine(): StampV2 {
  const { w, h } = TIDE_SHRINE_SIZE;
  const b = new StampBuilder(w, h);
  b.rect(0, 0, w, h, Terrain.Cobble);
  b.claim(0, 0, w, h, 'tide shrine');
  b.object(4, 1, 'tile.buoy');
  for (const [x, y] of [
    [0, 0],
    [8, 0],
    [0, 6],
    [8, 6],
  ] as const)
    b.object(x, y, 'tile.lantern_post');
  b.object(2, 1, 'tile.bollard');
  b.object(6, 1, 'tile.bollard');
  return b.toStamp('tide_shrine');
}

/** The salt pans' weigh house: a small stone hall by the road with its Waystone. */
export const WEIGH_HOUSE_STONE = { x: 6, y: 9 } as const;
function weighHouse(): StampV2 {
  const b = new StampBuilder(14, 12);
  b.rect(0, 6, 14, 6, Terrain.Dirt);
  limeHouse(b, 2, 1, 8, 5, 4, 'slate', 'weigh house');
  b.place('fixture.waystone', WEIGH_HOUSE_STONE.x, WEIGH_HOUSE_STONE.y);
  b.object(1, 9, 'tile.salt_heap');
  b.object(11, 9, 'tile.barrel');
  b.object(11, 10, 'tile.crate');
  return b.toStamp('weigh_house');
}

/** The old salt mine's mouth (m3), shut until POW-M8-06: a timbered arch in the rock, sealed. */
function saltMineMouth(): StampV2 {
  const b = new StampBuilder(9, 7);
  b.rect(0, 3, 9, 4, Terrain.Dirt);
  for (let i = 1; i < 8; i++) b.object(i, 0, 'tile.rock');
  b.object(0, 1, 'tile.rock');
  b.object(8, 1, 'tile.rock');
  b.object(1, 1, 'tile.pan_edge');
  b.object(7, 1, 'tile.pan_edge');
  // The mine's door, a planked threshold: the mouth of m3 (POW-M8-06 part B2c).
  b.ground(4, 2, Terrain.Planks);
  b.object(2, 3, 'tile.sign_post');
  b.object(6, 4, 'tile.salt_heap');
  return b.toStamp('salt_mine_mouth');
}

/**
 * The foot of the Wyrmstair (regions/03 section 7): a planked landing under the pass, the stair's
 * door sealed until POW-M8-06 builds the pass dungeon. 16 wide, the width of the pass.
 */
export const WYRMSTAIR_DOOR = { x: 7, y: 3 } as const;
function wyrmstairFoot(): StampV2 {
  const b = new StampBuilder(16, 12);
  b.rect(0, 4, 16, 8, Terrain.Cobble);
  b.rect(5, 0, 6, 4, Terrain.Planks);
  for (let x = 0; x < 16; x++) if (x < 5 || x > 10) b.object(x, 3, 'tile.rock');
  for (let x = 5; x <= 10; x++) if (x !== WYRMSTAIR_DOOR.x) b.object(x, 3, 'tile.sealed_gate');
  // The stair's door, a planked threshold: the Wyrmstair's mouth (POW-M8-06 part B2b).
  b.ground(WYRMSTAIR_DOOR.x, WYRMSTAIR_DOOR.y, Terrain.Planks);
  // The pass above is the stair's, not the open world's: rock shuts it off from the door tile.
  for (let x = 6; x <= 8; x++) b.object(x, 2, 'tile.rock');
  b.object(4, 3, 'tile.wall_stone_post');
  b.object(11, 3, 'tile.wall_stone_post');
  b.object(3, 6, 'tile.sign_post');
  b.object(12, 7, 'tile.crate');
  b.object(13, 7, 'tile.barrel');
  b.place('fixture.rest_point', 8, 9);
  return b.toStamp('wyrmstair_foot');
}

/**
 * The landing yard past the Wyrmstair (regions/03 section 7), and the arch in its back wall where the
 * way goes on up to Ironvale. The crossing is on the tile before the arch.
 */
function ironvaleYard(): StampV2 {
  const b = new StampBuilder(16, 9);
  b.rect(0, 0, 16, 9, Terrain.Cobble);
  b.wall(0, 0, 15, 0);
  b.wall(0, 0, 0, 8);
  b.wall(15, 0, 15, 8);
  b.wall(0, 8, 15, 8, [7, 8]);
  b.object(7, 8, 'tile.sealed_gate');
  b.object(8, 8, 'tile.sealed_gate');
  b.object(3, 4, 'tile.crate');
  b.object(12, 4, 'tile.barrel');
  b.object(10, 1, 'tile.cave_arch').object(9, 1, 'tile.torch').object(11, 1, 'tile.torch');
  return b.toStamp('ironvale_yard');
}

/**
 * The goat path (regions/03 section 7): a narrow dirt switchback up the Gullrock cliffs, with a rest
 * point at each turn and a rope ladder at the steepest. It climbs through the cliff face (a stamp
 * is never turned into cliff). Two rows of ledges gate it (POW-M8-09 part C): Athletics 30 on
 * foot, or a tamed Cliff Goat, which takes them with no check.
 */
export const GOAT_PATH_SIZE = { w: 8, h: 36 } as const;
export const GOAT_PATH_REST: readonly (readonly [number, number])[] = [
  [3, 28],
  [4, 17],
  [3, 7],
];
/** The head of the goat path, over the cliff's lip: the last of the climb, between two cairns. */
function goatPathHead(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.rect(1, 0, 3, 5, Terrain.Dirt);
  b.object(0, 0, 'tile.cairn').object(4, 0, 'tile.cairn');
  return b.toStamp('goat_path_head');
}

/** The goat path's ledge rows, as [row, first column]: the path is three tiles wide there. */
export const GOAT_PATH_LEDGES: readonly (readonly [number, number])[] = [
  [24, 3],
  [12, 1],
];
function goatPath(): StampV2 {
  const { w, h } = GOAT_PATH_SIZE;
  const b = new StampBuilder(w, h);
  for (let y = 0; y < h; y++) {
    const x = 2 + Math.round(1.5 * Math.sin(y / 3.2));
    b.rect(x, y, 3, 1, Terrain.Dirt);
  }
  for (const [x, y] of GOAT_PATH_REST) b.place('fixture.rest_point', x, y);
  // Two ledges across the path (POW-M8-09 part C): Athletics 30 on foot, or a tamed Cliff Goat.
  for (const [y, x0] of GOAT_PATH_LEDGES)
    for (let x = x0; x < x0 + 3; x++) b.place('fixture.goat_ledge', x, y);
  b.object(2, 22, 'tile.rope_ladder');
  b.object(3, 22, 'tile.rope_ladder');
  b.object(0, 32, 'tile.rock');
  b.object(7, 12, 'tile.gull_perch');
  return b.toStamp('goat_path');
}

/** The Twins (regions/03 section 2): two sand islets with a few rocks and a pot. */
function twins(): StampV2 {
  const b = new StampBuilder(24, 12);
  for (const [cx, cy, r] of [
    [6, 6, 5],
    [17, 5, 4],
  ] as const)
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 24; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) b.ground(x, y, Terrain.Sand);
  b.object(5, 5, 'tile.rock_shelf');
  b.object(7, 7, 'tile.driftwood');
  b.object(17, 4, 'tile.rock');
  b.object(16, 6, 'tile.lobster_pot');
  return b.toStamp('twins');
}

/** Wreck Isle's Waystone and the hulls lashed beside it. The dungeon is POW-M8-06. */
export const WRECK_ISLE_STONE = { x: 10, y: 16 } as const;
/** The hatch down into the Wreck of the Merrow, in stamp tiles. */
export const WRECK_HATCH = { x: 12, y: 10 } as const;
function wreckIsle(): StampV2 {
  const b = new StampBuilder(24, 24);
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if ((x - 11.5) ** 2 + (y - 12) ** 2 <= 11 * 11) b.ground(x, y, Terrain.Sand);
  b.place('fixture.waystone', WRECK_ISLE_STONE.x, WRECK_ISLE_STONE.y);
  // Hulls: planked decks with ribs standing up.
  b.rect(5, 4, 12, 4, Terrain.Planks);
  b.rect(8, 9, 10, 3, Terrain.Planks);
  for (const x of [6, 9, 12, 15]) b.object(x, 4, 'tile.wall_stone_post');
  for (const x of [9, 12, 15]) b.object(x, 11, 'tile.wall_stone_post');
  // The flagship's hatch (POW-M8-06): the Merrow's way down, a plank cover on the longer deck.
  b.ground(WRECK_HATCH.x, WRECK_HATCH.y, Terrain.Planks);
  b.object(11, 6, 'tile.crate');
  b.object(13, 6, 'tile.barrel');
  b.object(14, 14, 'tile.driftwood');
  b.object(4, 12, 'tile.rock_shelf');
  return b.toStamp('wreck_isle');
}

/** Gannet Rock: bare rock with perches. */
function gannetRock(): StampV2 {
  const b = new StampBuilder(16, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      if ((x - 7.5) ** 2 + (y - 7.5) ** 2 <= 7 * 7) b.ground(x, y, Terrain.Dirt);
  for (const [x, y] of [
    [5, 4],
    [8, 3],
    [10, 6],
    [6, 8],
    [9, 10],
  ] as const)
    b.object(x, y, 'tile.gull_perch');
  b.object(4, 10, 'tile.rock');
  // The hatch down into the Crab Warren (m8, POW-M8-06 part B2c).
  b.ground(7, 6, Terrain.Planks);
  return b.toStamp('gannet_rock');
}

/** The coast road's milestone where it enters from Dawnmeadow (arrival A1). */
function coastMilestone(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(0, 3, 7, 3, Terrain.Dirt);
  b.object(1, 2, 'tile.sign_post');
  b.object(5, 2, 'tile.wall_stone_post');
  b.object(5, 4, 'tile.barrel');
  return b.toStamp('coast_milestone');
}

/** The planked landing on the largest stack: the Stacks' mouth (POW-M8-06 part B2). */
export const STACKS_HATCH = { x: 11, y: 12 } as const;

/** The Shrieking Stacks (regions/03 section 3): a cluster of stacks standing off Gullrock. */
function shriekingStacks(): StampV2 {
  const b = new StampBuilder(24, 20);
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 24; x++)
      if ((x - 11.5) ** 2 / 144 + (y - 10) ** 2 / 81 <= 1) b.ground(x, y, Terrain.Dirt);
  for (const [x, y] of [
    [4, 6],
    [8, 3],
    [12, 8],
    [16, 4],
    [18, 10],
    [7, 12],
    [13, 14],
    [10, 17],
  ] as const) {
    b.object(x, y, 'tile.sea_stack');
    b.object(x, y + 1, 'tile.sea_stack');
  }
  b.ground(STACKS_HATCH.x, STACKS_HATCH.y, Terrain.Planks);
  return b.toStamp('shrieking_stacks');
}

/** The Bell Buoy's islet (POW-M8-06 part B2c): a sand rock with a planked hatch, reached only by boat. */
function bellBuoy(): StampV2 {
  const b = new StampBuilder(7, 7);
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 7; x++) if ((x - 3) ** 2 + (y - 3) ** 2 <= 9) b.ground(x, y, Terrain.Sand);
  b.ground(3, 2, Terrain.Planks);
  return b.toStamp('bell_buoy');
}

/** Ironvale's furnace glow, far on the northern skyline (regions/03 section 7). Light by night only. */
function farFurnace(): StampV2 {
  const b = new StampBuilder(1, 1);
  b.object(0, 0, 'tile.far_furnace');
  return b.toStamp('far_furnace');
}

/** The ship's lantern far out at sea (regions/03 section 7): a speck by day, a light by night. */
function farLantern(): StampV2 {
  const b = new StampBuilder(1, 1);
  b.object(0, 0, 'tile.ship_lantern');
  return b.toStamp('far_lantern');
}

export const SALTREACH_STAMPS: StampV2[] = [
  brinefield(),
  gullrock(),
  lampwick(),
  weighHouse(),
  tideShrine(),
  saltMineMouth(),
  wyrmstairFoot(),
  ironvaleYard(),
  bellBuoy(),
  goatPath(),
  goatPathHead(),
  twins(),
  wreckIsle(),
  gannetRock(),
  coastMilestone(),
  shriekingStacks(),
  farFurnace(),
  farLantern(),
];
