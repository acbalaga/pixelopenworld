import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder, type Rect } from './builder';
import type { TownPart } from './hearthford';
import { each, house, rampart } from './ironvale';

/*
 * Anvil Rest and its rail yards (POW-M8-07 part B, regions/04-ironvale section 4): a mining town
 * laid out by the hub rules in design/02 (D18). Walled in dressed stone with a gate each way.
 * Stamp Square holds civic things only; every station stands on the street before its workshop.
 * People, stock, the Union and what the boards hold come with POW-M8-08, and the rails with part D.
 */

/** Anvil Rest is 96 x 96 tiles: three chunks square. */
export const ANVIL_REST_SIZE = 96;
/** The open tiles of each of its gates, along the wall the gate is in. */
export const ANVIL_REST_GATE = { lo: 46, hi: 49 } as const;
/** Its Waystone, in Stamp Square, in stamp tiles. */
export const ANVIL_REST_STONE = { x: 43, y: 43 } as const;
/** Anvil Rest's districts, in town tiles, for the hub rule checks (design/02). */
export const ANVIL_REST_PARTS: TownPart[] = [];

/** The great forge's chimney, its left cap, in town tiles. It is two wide and ten tall. */
export const FORGE_CHIMNEY = { x: 13, y: 3 } as const;
/** The foot of the stamp mill's wheel, in town tiles. */
export const MILL_WHEEL = { x: 66, y: 34 } as const;
/** The Brass Union's hall post, in stamp tiles, east of the hall door. */
export const UNION_POST = { x: 91, y: 21 } as const;

const partsOf =
  (list: TownPart[]) =>
  (id: string, kind: TownPart['kind'], x: number, y: number, w: number, h: number): void =>
    void list.push({ id, kind, rect: { x, y, w, h } });

/** Broken stone on the open ground between the buildings, and nothing on what is paved. */
function litter(b: StampBuilder): void {
  for (let y = 2; y < b.h - 2; y++)
    for (let x = 1; x < b.w - 1; x++) {
      const c = b.get(x, y);
      if (c.ground !== Terrain.Scree || c.object || c.detail) continue;
      const k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 5;
      if (k % 11 === 0) b.detail(x, y, `tile.rubble_${k % 2}`);
      else if (k % 23 === 0) b.detail(x, y, 'tile.tussock');
    }
}

function anvilRest(): StampV2 {
  const S = ANVIL_REST_SIZE;
  const g = ANVIL_REST_GATE;
  const b = new StampBuilder(S, S, Terrain.Scree);
  const part = partsOf(ANVIL_REST_PARTS);
  const street = (id: string, x: number, y: number, w: number, h: number): void => {
    b.rect(x, y, w, h, Terrain.Cobble);
    part(id, 'street', x, y, w, h);
  };

  // The wall and its four gates, a sign inside each.
  rampart(b, { n: [g], s: [g], w: [g], e: [g] });
  part('gate_n', 'gate', g.lo, 0, 4, 2);
  part('gate_s', 'gate', g.lo, S - 2, 4, 2);
  part('gate_w', 'gate', 0, g.lo, 1, 4);
  part('gate_e', 'gate', S - 1, g.lo, 1, 4);
  each(b, 'tile.sign_post', [
    [44, 3],
    [51, 92],
    [2, 44],
    [93, 44],
  ]);

  // The streets: gate to gate both ways, Forge Street along the north, Assay Row and the homes'
  // lane along the south, and the rune house's walk.
  street('street_ns', g.lo, 0, 4, S);
  street('street_we', 0, g.lo, S, 4);
  street('forge_street', 2, 20, S - 4, 4);
  street('rune_walk', 6, 32, 40, 3);
  street('assay_street', 2, 66, S - 4, 4);
  street('south_lane', 4, 83, S - 8, 3);

  // Stamp Square: civic things only. The Waystone in a ring of lamps, the request board, the guild
  // notice wall, benches, and the fountain that the warm spring behind it feeds.
  b.rect(30, 37, 36, 22, Terrain.Cobble);
  part('stamp_square', 'square', 30, 37, 36, 22);
  const st = ANVIL_REST_STONE;
  b.place('fixture.waystone', st.x, st.y);
  each(b, 'tile.iron_lamp', [
    [st.x - 3, st.y - 3],
    [st.x + 2, st.y - 3],
    [32, 52],
    [63, 52],
    [52, 41],
    [63, 41],
  ]);
  each(b, 'tile.board', [
    [33, 38],
    [34, 38],
    [35, 38],
    [57, 38],
    [58, 38],
  ]);
  b.place('fixture.post_stand', 37, 39);
  b.place('fixture.party_board', 60, 39);
  b.rect(54, 52, 5, 2, Terrain.Spring);
  each(b, 'tile.bollard', [
    [53, 52],
    [59, 52],
    [53, 53],
    [59, 53],
  ]);
  b.place('fixture.fountain', 56, 55);
  for (const x of [55, 56, 57]) b.object(x, 54, 'tile.solid');
  for (const x of [55, 57]) b.object(x, 55, 'tile.solid');
  each(b, 'tile.stone_bench', [
    [52, 57],
    [61, 57],
    [38, 53],
    [41, 53],
    [38, 57],
    [41, 57],
    [34, 44],
    [61, 44],
  ]);

  // The old stamp mill on the square's north side: eight tiles of stone, and the wheel still
  // turning at its side, over a race of spring water.
  b.rect(54, 35, 15, 2, Terrain.Cobble);
  house(b, 53, 27, 11, 8, 3, 'dressed', 'stamp mill');
  part('stamp_mill', 'hall', 53, 27, 11, 8);
  b.claim(64, 31, 5, 5, 'mill race');
  b.rect(64, 31, 5, 5, Terrain.Spring);
  b.object(MILL_WHEEL.x, MILL_WHEEL.y, 'tile.mill_wheel');
  each(b, 'tile.crate', [[52, 35]]);

  // Forge Street: the great forge under its chimney, then the apothecary and the tailor, and past
  // the north street the carpentry, the Brass Union's works and its hall.
  const shops: [string, number, number, readonly string[]][] = [
    ['apothecary', 23, 10, ['fixture.alchemy_table']],
    ['tailor', 35, 9, ['fixture.loom']],
    ['carpentry', 52, 10, ['fixture.workbench']],
  ];
  for (const [id, x, w, stations] of shops) {
    house(b, x, 15, w, 5, Math.floor(w / 2), 'dressed', id);
    part(id, 'craft_row', x, 15, w, 5);
    stations.forEach((s, i) => b.place(s, x + 2 + i * 3, 20));
  }
  house(b, 3, 13, 18, 7, 9, 'brick', 'great forge');
  part('great_forge', 'craft_row', 3, 13, 18, 7);
  each(b, 'tile.wall_brick_mouth', [
    [8, 19],
    [15, 19],
  ]);
  b.place('fixture.anvil', 6, 20);
  const c = FORGE_CHIMNEY;
  b.claim(c.x, c.y, 2, 10, 'forge chimney');
  for (let k = 0; k < 10; k++)
    for (const [dx, side] of [
      [0, 'l'],
      [1, 'r'],
    ] as const)
      b.object(c.x + dx, c.y + k, `tile.forge_chimney_${k === 0 ? 'cap_' : ''}${side}`);
  // The smoke stands on the row above the cap, so it draws behind it.
  b.object(c.x, c.y - 1, 'tile.forge_smoke');
  each(b, 'tile.coal_heap', [
    [5, 11],
    [8, 11],
    [18, 11],
  ]);
  house(b, 65, 13, 14, 7, 6, 'brick', 'brass union works');
  part('brass_union_works', 'craft_row', 65, 13, 14, 7);
  b.object(75, 12, 'tile.brick_chimney');
  b.object(68, 12, 'tile.brick_chimney');
  b.place('fixture.tinker_bench', 67, 20);
  b.place('fixture.tinker_bench', 75, 20);
  // The Union's hall, shut until its people come (POW-M8-08).
  house(b, 82, 15, 11, 5, 5, 'dressed', 'brass union hall');
  part('brass_union_hall', 'hall', 82, 15, 11, 5);
  // The Brass Union's hall post, east of its hall door (POW-M8-08 part C1).
  b.place('fixture.guild_hall_brass_union', UNION_POST.x, UNION_POST.y);
  // The carpentry's timber yard, behind it.
  b.claim(52, 5, 14, 6, 'timber yard');
  b.rect(52, 5, 14, 6, Terrain.Dirt);
  b.fence(52, 5, 65, 5);
  b.fence(52, 10, 65, 10, [4, 5]);
  b.fence(52, 5, 52, 10);
  b.fence(65, 5, 65, 10);
  each(b, 'tile.log_pile', [
    [54, 7],
    [55, 7],
    [59, 7],
    [60, 7],
    [63, 7],
    [54, 9],
    [63, 9],
  ]);
  each(b, 'tile.coal_heap', [
    [71, 8],
    [74, 9],
    [77, 8],
  ]);
  b.rect(48, 11, 14, 4, Terrain.Slate);

  house(b, 8, 27, 14, 5, 6, 'dressed', 'rune house');
  part('rune_house', 'rune_house', 8, 27, 14, 5);
  b.place('fixture.tablet', 10, 32);
  b.place('fixture.rune_stone', 18, 32);

  // The Broken Pick: the inn's front, its yard in front of the door with the bed, the chest, the
  // cook pot and the mirror, walled as the Mossgate inn is.
  house(b, 5, 52, 15, 5, 7, 'dressed', 'inn');
  part('inn', 'inn', 5, 52, 15, 5);
  b.object(21, 57, 'tile.iron_lamp');
  b.rect(5, 58, 15, 7, Terrain.Dirt);
  b.claim(5, 58, 15, 7, 'inn yard');
  b.fence(5, 58, 19, 58, [6, 7, 8]);
  b.fence(5, 64, 19, 64, [6, 7, 8]);
  b.fence(5, 58, 5, 64);
  b.fence(19, 58, 19, 64);
  part('inn_yard', 'inn', 5, 58, 15, 7);
  b.place('fixture.bed', 7, 61);
  b.place('fixture.storage', 10, 61);
  b.place('prop.camp_pot', 13, 61);
  b.place('fixture.oven', 15, 60);
  b.place('fixture.mirror', 17, 61);
  b.place('fixture.mailbox', 7, 63);

  // Assay Row: Marta's counter, the assay office with its shutters down, and a paved court with
  // the two day stalls and the terminal.
  house(b, 33, 61, 11, 5, 8, 'dressed', "Marta's counter");
  part('marta_counter', 'market', 33, 61, 11, 5);
  each(b, 'tile.wall_dressed_counter', [
    [35, 65],
    [36, 65],
    [37, 65],
  ]);
  house(b, 52, 61, 11, 5, 8, 'dressed', 'assay office');
  part('assay_office', 'market', 52, 61, 11, 5);
  each(b, 'tile.wall_dressed_shut', [
    [54, 65],
    [55, 65],
    [56, 65],
  ]);
  b.rect(66, 59, 18, 7, Terrain.Cobble);
  part('assay_court', 'market', 66, 59, 18, 7);
  b.place('fixture.assay_stall', 69, 63);
  b.place('fixture.assay_stall', 74, 63);
  for (const x of [68, 70, 73, 75]) b.object(x, 63, 'tile.solid');
  b.place('fixture.market_terminal', 80, 63);
  each(b, 'tile.crate', [
    [67, 60],
    [68, 60],
    [77, 60],
  ]);
  each(b, 'tile.barrel', [
    [72, 60],
    [83, 60],
  ]);
  each(b, 'tile.iron_lamp', [
    [66, 64],
    [83, 64],
  ]);

  // The mayor's house, ten homes, and two houses for the player with a fenced garden each.
  house(b, 29, 77, 14, 6, 6, 'dressed', "mayor's house");
  part('mayors_house', 'home', 29, 77, 14, 6);
  const homes: [number, number][] = [
    [23, 6],
    [35, 6],
    [8, 38],
    [70, 38],
    [82, 38],
    [22, 61],
    [5, 78],
    [17, 78],
    [52, 78],
    [63, 78],
  ];
  homes.forEach(([x, y], i) => {
    house(b, x, y, 8, 5, 4, 'dressed', `home ${i + 1}`);
    b.rect(x + 4, y + 5, 1, 1, Terrain.Cobble);
    part(`home_${i + 1}`, 'home', x, y, 8, 5);
    // What a household keeps by its wall: split logs, a barrel, a crate.
    b.object(x + 8, y + 4, ['tile.log_pile', 'tile.barrel', 'tile.crate'][i % 3] as string);
    b.object(x - 1, y + 4, i % 2 ? 'tile.log_pile' : 'tile.barrel');
  });
  // The two northern homes face a lane of their own, down to Forge Street.
  b.rect(23, 11, 23, 2, Terrain.Cobble);
  for (const x of [12, 74, 86]) b.rect(x, 43, 1, 3, Terrain.Cobble);
  [74, 84].forEach((x, i) => {
    house(b, x, 78, 8, 5, 3, 'dressed', `house plot ${i + 1}`);
    part(`house_plot_${i + 1}`, 'home', x, 78, 8, 5);
    b.claim(x + 1, 87, 6, 4, `house plot ${i + 1} yard`);
    b.rect(x + 2, 88, 4, 2, Terrain.Dirt);
    b.fence(x + 1, 87, x + 6, 87, [2]);
    b.fence(x + 1, 90, x + 6, 90);
    b.fence(x + 1, 87, x + 1, 90);
    b.fence(x + 6, 87, x + 6, 90);
  });

  // Lamps where the streets meet, and what a mining town leaves lying about.
  each(b, 'tile.iron_lamp', [
    [44, 25],
    [51, 25],
    [44, 71],
    [51, 71],
    [22, 25],
    [80, 25],
    [26, 51],
    [70, 51],
    [24, 87],
    [60, 87],
  ]);
  each(b, 'tile.spoil_heap', [
    [28, 28],
    [36, 29],
    [88, 30],
    [10, 90],
    [36, 91],
    [30, 29],
    [90, 31],
    [12, 91],
    [86, 72],
    [89, 73],
  ]);
  each(b, 'tile.quarry_block', [
    [33, 28],
    [41, 28],
    [78, 31],
    [82, 29],
    [76, 55],
    [88, 56],
    [66, 90],
    [16, 73],
    [60, 74],
    [61, 74],
    [77, 31],
    [89, 56],
    [77, 55],
    [15, 73],
    [42, 28],
  ]);
  each(b, 'tile.mine_cart_ore', [
    [84, 32],
    [24, 74],
    [30, 28],
  ]);
  each(b, 'tile.mine_cart_empty', [[74, 28]]);
  litter(b);
  return b.toStamp('anvil_rest');
}

/** The rail yards are 96 x 64 tiles, hard against Anvil Rest's east wall. */
export const RAIL_YARDS_SIZE = { w: 96, h: 64 } as const;
/** Their openings: roads west (into town), east and north, rails south and north. */
export const RAIL_YARDS_GATES = {
  west: { lo: 14, hi: 17 },
  east: { lo: 14, hi: 17 },
  north: { lo: 46, hi: 49 },
  railNorth: { lo: 78, hi: 82 },
  railSouth: { lo: 14, hi: 18 },
} as const;
/** The yards' districts, in yard tiles. */
export const RAIL_YARDS_PARTS: TownPart[] = [];
/** The switch tower's roof, its middle, in yard tiles. */
export const SWITCH_TOWER = { x: 57, y: 23 } as const;
/**
 * Ground kept clear for part D's track, in yard tiles: in by the south gap, across the yard past
 * the depot and the tower, and out by the north gap.
 */
export const RAIL_YARDS_TRACKWAYS: readonly Rect[] = [
  { x: 14, y: 36, w: 5, h: 28 },
  { x: 14, y: 36, w: 69, h: 5 },
  { x: 78, y: 0, w: 5, h: 41 },
];
/** Where a line's station stands, on its platform beside the track, in yard tiles. Part D wires it. */
export const RAIL_YARDS_STATIONS = [
  { id: 'yards_to_mines', x: 20, y: 49 },
  { id: 'cinderwell_line', x: 76, y: 27 },
] as const;

/**
 * The rail yards: the cart depot and the switch tower on the north side of the track ground, a
 * platform for each line, and sidings of carts and sleepers. No rail is laid until part D.
 */
/** The depot's shed aprons, in the rail yards' stamp tiles: where its Tunnel Rats come from. */
export const DEPOT_RAT_SPOTS: readonly { x: number; y: number }[] = [
  { x: 28, y: 34 },
  { x: 41, y: 34 },
];

function railYards(): StampV2 {
  const { w, h } = RAIL_YARDS_SIZE;
  const g = RAIL_YARDS_GATES;
  const b = new StampBuilder(w, h, Terrain.Scree);
  const part = partsOf(RAIL_YARDS_PARTS);
  b.rect(0, g.west.lo, w, 4, Terrain.Cobble);
  part('yard_road', 'street', 0, g.west.lo, w, 4);
  b.rect(g.north.lo, 0, 4, g.west.lo, Terrain.Cobble);
  part('yard_north_road', 'street', g.north.lo, 0, 4, g.west.lo);
  rampart(b, { w: [g.west], e: [g.east], n: [g.north, g.railNorth], s: [g.railSouth] });
  for (const t of RAIL_YARDS_TRACKWAYS) b.rect(t.x, t.y, t.w, t.h, Terrain.Slate);
  // The road crosses the north line on its own cobbles.
  b.rect(78, g.west.lo, 5, 4, Terrain.Cobble);
  // A paved walk from the road down to the track, between the depot and the tower.
  b.rect(49, 18, 4, 18, Terrain.Cobble);
  part('yard_walk', 'street', 49, 18, 4, 18);

  // The cart depot: four shed doors onto the track.
  house(b, 24, 25, 22, 8, 11, 'brick', 'cart depot');
  part('cart_depot', 'hall', 24, 25, 22, 8);
  for (const x of [26, 27, 30, 31, 38, 39, 42, 43]) b.object(x, 32, 'tile.wall_brick_shed');
  b.rect(24, 33, 22, 3, Terrain.Slate);
  each(b, 'tile.brick_chimney', [[43, 24]]);

  // The switch tower: brick to the gallery, glass above it, slate over all.
  const t = { x: SWITCH_TOWER.x - 2, y: SWITCH_TOWER.y };
  house(b, t.x, t.y, 5, 10, 2, 'brick', 'switch tower');
  part('switch_tower', 'hall', t.x, t.y, 5, 10);
  for (let i = 0; i < 5; i++) {
    b.object(t.x + i, t.y + 2, 'tile.wall_tower_glass');
    b.object(t.x + i, t.y + 3, 'tile.wall_tower_glass');
    b.object(t.x + i, t.y + 4, 'tile.wall_tower_gallery');
    b.object(t.x + i, t.y + 9, i === 2 ? 'tile.wall_brick_door' : 'tile.wall_brick');
  }
  b.rect(t.x, t.y + 10, 5, 3, Terrain.Slate);

  // A boarded platform for each line, with a lamp at its ends. Part D stands the stations here.
  for (const [id, x, y] of [
    ['mines_platform', 19, 44],
    ['cinderwell_platform', 73, 22],
  ] as const) {
    b.rect(x, y, 5, 10, Terrain.Planks);
    part(id, 'hall', x, y, 5, 10);
    const back = id === 'mines_platform' ? x + 4 : x;
    each(b, 'tile.iron_lamp', [
      [back, y],
      [back, y + 9],
    ]);
    each(b, 'tile.stone_bench', [
      [back, y + 4],
      [back, y + 6],
    ]);
  }

  // Signals by the track, a buffer stop at the end of each siding, and the yard's stock.
  each(b, 'tile.signal_post', [
    [13, 42],
    [84, 34],
    [63, 34],
    [21, 34],
  ]);
  each(b, 'tile.buffer_stop', [
    [34, 45],
    [34, 50],
    [56, 45],
  ]);
  each(b, 'tile.mine_cart_ore', [
    [36, 45],
    [38, 45],
    [40, 45],
    [58, 45],
    [60, 45],
  ]);
  each(b, 'tile.mine_cart_empty', [
    [36, 50],
    [38, 50],
    [64, 45],
    [35, 34],
  ]);
  each(b, 'tile.coal_heap', [
    [48, 52],
    [51, 53],
    [54, 52],
    [90, 24],
    [90, 28],
  ]);
  each(b, 'tile.spoil_heap', [
    [72, 50],
    [78, 53],
    [84, 49],
    [8, 26],
    [6, 32],
    [66, 7],
    [12, 7],
  ]);
  each(b, 'tile.log_pile', [
    [26, 8],
    [27, 8],
    [30, 8],
    [31, 8],
    [26, 11],
    [27, 11],
  ]);
  each(b, 'tile.quarry_block', [
    [60, 8],
    [70, 9],
    [36, 57],
    [37, 57],
    [42, 57],
    [43, 57],
    [61, 8],
    [8, 52],
    [88, 44],
  ]);
  each(b, 'tile.iron_lamp', [
    [11, 12],
    [44, 12],
    [51, 12],
    [75, 12],
    [48, 20],
    [53, 34],
    [30, 43],
    [66, 43],
  ]);
  each(b, 'tile.sign_post', [
    [3, 12],
    [92, 12],
  ]);
  litter(b);
  // The cart depot's Tunnel Rats (POW-M8-08 part A), on the slate aprons in front of the shed doors.
  // Placed by the stamp, so they are authored and not held to the zone clearance rule.
  for (const p of DEPOT_RAT_SPOTS) b.place('spawner.iv_depot_rats', p.x, p.y);
  return b.toStamp('rail_yards');
}

export const ANVIL_REST_STAMPS: readonly StampV2[] = [anvilRest(), railYards()];
