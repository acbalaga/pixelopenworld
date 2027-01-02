import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder, type Rect } from './builder';
import type { TownPart } from './hearthford';
import { limeHouse } from './saltreach';

/*
 * Port Brine (POW-M8-04 part B, regions/03-saltreach section 4): the largest hub, laid out by the
 * hub rules in design/02 (D18). Walled on the landward side with a gate north, west and south, open
 * to the harbor on the east. Harbor Square holds civic things only; every station stands on
 * Ropewalk Street before its workshop. People, stock and what the boards hold come with POW-M8-06,
 * and nothing here sails (POW-M8-05).
 */

/** Port Brine is 96 x 96 tiles: three chunks both ways. The region spec places its top left. */
export const PORT_BRINE_SIZE = 96;

/** Port Brine's districts, in town tiles, for the hub rule checks (design/02). */
export const PORT_BRINE_PARTS: TownPart[] = [];

/** The middle of each gate, in town tiles: 4 wide, from `lo` to `hi`. */
export const PORT_BRINE_GATE = { lo: 46, hi: 49 } as const;

/** Where Harbor Square's Waystone stands, in town tiles. */
export const PORT_BRINE_STONE = { x: 60, y: 48 } as const;

/** The harbor bell tower's door, in town tiles (the landmark stands on it). */
export const BELL_TOWER_FOOT = { x: 70, y: 35 } as const;
/** The Market Hall's copper roof, its middle, in town tiles. */
export const MARKET_ROOF = { x: 33, y: 70 } as const;
/** The dry dock bay the shipwright's yard keeps, in town tiles: POW-M8-05 wires boat building here. */
export const SHIPWRIGHT_BAY: Rect = { x: 16, y: 12, w: 12, h: 8 };
/** The eight quay stall fixtures, in town tiles. Stock by weekday is POW-M8-06. */
export const QUAY_STALLS: readonly (readonly [number, number])[] = [
  [86, 31],
  [86, 35],
  [86, 39],
  [86, 43],
  [86, 53],
  [86, 57],
  [86, 61],
  [86, 65],
];

/** The piers' top left in region tiles, and their size. They stand on the harbor beach and the sea. */
export const PIERS_SIZE = { w: 32, h: 64 } as const;
/** The long pier's lamp, in pier tiles: its foot. Lit at night. */
export const PIER_LAMP_FOOT = { x: 30, y: 33 } as const;
/** The main dock's middle, in pier tiles (arrival A2 stands here). */
export const MAIN_DOCK = { x: 8, y: 22 } as const;
/** Pier parts, in pier tiles, for the map and the checks. */
export const PIER_PARTS: { id: string; rect: Rect }[] = [];

function portBrine(): StampV2 {
  const S = PORT_BRINE_SIZE;
  const { lo, hi } = PORT_BRINE_GATE;
  const b = new StampBuilder(S, S, Terrain.Dirt);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): void => void PORT_BRINE_PARTS.push({ id, kind, rect: { x, y, w, h } });
  const gap = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);

  // The wall, landward sides only, and the three gates.
  b.wall(0, 0, S - 1, 0, gap);
  b.wall(0, S - 1, S - 1, S - 1, gap);
  b.wall(0, 0, 0, S - 1, gap);
  part('gate_n', 'gate', lo, 0, 4, 1);
  part('gate_s', 'gate', lo, S - 1, 4, 1);
  part('gate_w', 'gate', 0, lo, 1, 4);

  // The streets: Ropewalk Street along the north, the north-south street gate to gate, and the
  // west-east street from the west gate to the quay.
  b.rect(2, 8, S - 4, 3, Terrain.Cobble);
  part('ropewalk_street', 'street', 2, 8, S - 4, 3);
  b.rect(lo, 1, 4, S - 2, Terrain.Cobble);
  part('street_ns', 'street', lo, 1, 4, S - 2);
  b.rect(1, lo, S - 2, 4, Terrain.Cobble);
  part('street_we', 'street', 1, lo, S - 2, 4);

  // Harbor Square: civic things only. The Waystone with a ring of posts, the fountain, the request
  // board and the guild notice wall on its north side, the tide board by the water.
  b.rect(50, 36, 29, 23, Terrain.Cobble);
  part('harbor_square', 'square', 50, 36, 29, 23);
  const st = PORT_BRINE_STONE;
  b.place('fixture.waystone', st.x, st.y);
  for (const [x, y] of [
    [st.x - 2, st.y - 2],
    [st.x + 2, st.y - 2],
    [st.x - 2, st.y + 2],
    [st.x + 2, st.y + 2],
  ] as const)
    b.object(x, y, 'tile.bollard');
  b.place('fixture.fountain', 66, 53);
  for (const x of [65, 66, 67]) b.object(x, 52, 'tile.solid');
  for (const x of [65, 67]) b.object(x, 53, 'tile.solid');
  b.place('fixture.board_port_brine', 55, 38);
  for (const x of [60, 61]) b.object(x, 37, 'tile.board');
  b.place('fixture.post_stand', 74, 38);
  b.place('fixture.party_board', 76, 38);
  b.place('fixture.tide_board', 75, 52);
  b.object(75, 53, 'tile.buoy');

  // The harbor bell tower: tall enough to see from two chunks away, on the square's north side.
  limeHouse(b, 68, 26, 6, 10, 2, 'slate', 'harbor bell tower', Terrain.Cobble);
  part('bell_tower', 'hall', 68, 26, 6, 10);

  // Ropewalk Street: six workshops along the north, each station on the street before its door.
  const shops: [string, number, number, string][] = [
    ['smithy', 4, 10, 'fixture.anvil'],
    ['shipwright', 16, 12, 'fixture.workbench'],
    ['sail_loft', 30, 13, 'fixture.loom'],
    ['apothecary', 52, 10, 'fixture.alchemy_table'],
    ['tinker_shed', 64, 10, 'fixture.tinker_bench'],
  ];
  for (const [id, x, w, station] of shops) {
    limeHouse(b, x, 3, w, 5, Math.floor(w / 2), 'slate', `${id} facade`, Terrain.Cobble);
    part(id, 'craft_row', x, 3, w, 5);
    b.place(station, x + 2, 8);
  }
  limeHouse(b, 76, 3, 14, 5, 6, 'slate', 'rune house facade', Terrain.Cobble);
  part('rune_house', 'rune_house', 76, 3, 14, 5);
  b.place('fixture.tablet', 78, 8);
  b.place('fixture.rune_stone', 82, 8);
  // The shipwright's dry dock bay: a fenced yard of boards, open to the street, with a cradle of
  // bollards and a net rack. POW-M8-05 wires boat building here.
  const bay = SHIPWRIGHT_BAY;
  b.rect(bay.x, bay.y, bay.w, bay.h, Terrain.Planks);
  b.claim(bay.x, bay.y, bay.w, bay.h, 'dry dock bay');
  b.fence(bay.x, bay.y, bay.x + bay.w - 1, bay.y, [5, 6]);
  b.fence(bay.x, bay.y + bay.h - 1, bay.x + bay.w - 1, bay.y + bay.h - 1);
  b.fence(bay.x, bay.y, bay.x, bay.y + bay.h - 1);
  b.fence(bay.x + bay.w - 1, bay.y, bay.x + bay.w - 1, bay.y + bay.h - 1);
  for (const [x, y] of [
    [bay.x + 3, bay.y + 3],
    [bay.x + 8, bay.y + 3],
    [bay.x + 3, bay.y + 5],
    [bay.x + 8, bay.y + 5],
  ] as const)
    b.object(x, y, 'tile.bollard');
  b.object(bay.x + 10, bay.y + 2, 'tile.net_rack');
  part('dry_dock_bay', 'craft_row', bay.x, bay.y, bay.w, bay.h);

  // The Salted Anchor: the inn's front, its yard in front of the door with the bed, the chest,
  // the cook pot and the mirror, walled as the Mossgate inn is.
  limeHouse(b, 4, 52, 15, 5, 7, 'slate', 'inn facade', Terrain.Cobble);
  part('inn', 'inn', 4, 52, 15, 5);
  b.object(10, 57, 'tile.lantern_post');
  b.rect(4, 58, 15, 7, Terrain.Dirt);
  b.claim(4, 58, 15, 7, 'inn yard');
  b.fence(4, 58, 18, 58, [6, 7, 8]);
  b.fence(4, 64, 18, 64);
  b.fence(4, 58, 4, 64);
  b.fence(18, 58, 18, 64);
  part('inn_yard', 'inn', 4, 58, 15, 7);
  b.place('fixture.bed', 6, 61);
  b.place('fixture.storage', 9, 61);
  b.place('prop.camp_pot', 12, 61);
  b.place('fixture.oven', 14, 60);
  b.place('fixture.mirror', 16, 61);
  b.place('fixture.mailbox', 6, 63);

  // The Market Hall: a back wall eight tiles tall under a copper roof, and an open hall of
  // counters in front of it, pillared at the sides and open to the south. One market terminal.
  const hx = 20;
  limeHouse(b, hx, 68, 26, 8, 12, 'copper', 'market hall facade', Terrain.Cobble);
  part('market_hall', 'market', hx, 68, 26, 15);
  b.rect(hx, 76, 26, 7, Terrain.Planks);
  b.claim(hx, 76, 26, 7, 'market hall floor');
  for (const y of [77, 80])
    for (let x = hx + 2; x < hx + 24; x++)
      if (x % 6 !== 2 && x !== hx + 12) b.object(x, y, (x + y) % 2 ? 'tile.crate' : 'tile.barrel');
  for (const y of [77, 80, 82]) {
    b.object(hx, y, 'tile.wall_stone_post');
    b.object(hx + 25, y, 'tile.wall_stone_post');
  }
  b.place('fixture.market_terminal', hx + 12, 78);

  // The quay: a boardwalk along the east side of town, the eight day stalls on its west edge, and
  // the fish market quay south of them. Stalls are placed and empty until POW-M8-06.
  b.rect(84, 30, 10, 37, Terrain.Planks);
  part('quay', 'street', 84, 30, 10, 37);
  for (const [x, y] of QUAY_STALLS) b.place('fixture.quay_stall', x, y);
  b.rect(80, 68, 14, 9, Terrain.Planks);
  part('fish_market_quay', 'market', 80, 68, 14, 9);
  for (const x of [82, 85, 88, 91]) b.object(x, 70, 'tile.net_rack');
  for (const x of [83, 90]) b.object(x, 75, 'tile.lobster_pot');
  b.object(86, 75, 'tile.buoy');

  // The Ledger house: the Brine Ledger Company's hall, a closed building until POW-M8-06.
  limeHouse(b, 56, 68, 12, 5, 5, 'slate', 'ledger house facade', Terrain.Cobble);
  part('ledger_house', 'hall', 56, 68, 12, 5);
  b.object(55, 73, 'tile.sign_post');
  // The Company's hall post, on the cobbles before the door (POW-M8-06 part C1).
  b.place('fixture.guild_hall_ledger', 59, 74);

  // The guard house at the west gate, north of the west-east street: Halvard's post (part C1).
  limeHouse(b, 2, 41, 10, 5, 4, 'slate', 'guard house facade', Terrain.Cobble);
  part('guard_house', 'hall', 2, 41, 10, 5);

  // Twelve homes and two player house plots (M6 rules, Renown), eight wide, door in the middle.
  const homes: [number, number][] = [
    [4, 14],
    [32, 14],
    [54, 14],
    [66, 14],
    [78, 14],
    [4, 24],
    [14, 24],
    [24, 24],
    [34, 24],
    [54, 24],
    [4, 34],
    [14, 34],
  ];
  homes.forEach(([x, y], i) => {
    limeHouse(b, x, y, 8, 5, 4, i % 2 ? 'thatch' : 'slate', `home ${i + 1}`, Terrain.Cobble);
    part(`home_${i + 1}`, 'home', x, y, 8, 5);
  });
  // The house plots: a house each with a fenced garden yard in front.
  [
    [24, 34],
    [34, 34],
  ].forEach(([x, y], i) => {
    limeHouse(b, x as number, y as number, 8, 5, 3, 'slate', `house plot ${i + 1}`, Terrain.Cobble);
    part(`house_plot_${i + 1}`, 'home', x as number, y as number, 8, 5);
    const yx = (x as number) + 1;
    const yy = (y as number) + 6;
    b.claim(yx, yy, 6, 4, `house plot ${i + 1} yard`);
    b.rect(yx + 1, yy + 1, 2, 2, Terrain.Dirt);
    b.fence(yx, yy, yx + 5, yy, [2]);
    b.fence(yx, yy + 3, yx + 5, yy + 3);
    b.fence(yx, yy, yx, yy + 3);
    b.fence(yx + 5, yy, yx + 5, yy + 3);
  });
  return b.toStamp('port_brine');
}

/**
 * The piers (regions/03 section 4), along Port Brine's east edge over the harbor beach and the
 * sea: the main dock where boats from anywhere arrive (A2), the long pier with the Quiet Hooks hall
 * and its lamp, three boat docks, and the fish market quay's landing. Boards are ground, so the
 * piers are walked on. Nothing sails yet (POW-M8-05).
 */
function piers(): StampV2 {
  const { w, h } = PIERS_SIZE;
  const b = new StampBuilder(w, h);
  const part = (id: string, x: number, y: number, pw: number, ph: number): void =>
    void PIER_PARTS.push({ id, rect: { x, y, w: pw, h: ph } });
  // The main dock, a wide landing with a bollard at each outer corner.
  b.rect(0, 18, 20, 10, Terrain.Planks);
  part('main_dock', 0, 18, 20, 10);
  for (const [x, y] of [
    [19, 18],
    [19, 27],
  ] as const)
    b.object(x, y, 'tile.bollard');
  b.place('fixture.rest_point', 3, 26);
  // The long pier, with the Quiet Hooks hall on it and the lamp at its end.
  b.rect(0, 34, w - 1, 4, Terrain.Planks);
  part('long_pier', 0, 34, w - 1, 4);
  limeHouse(b, 18, 29, 12, 5, 5, 'thatch', 'quiet hooks hall facade', Terrain.Planks);
  part('quiet_hooks_hall', 18, 29, 12, 5);
  // The hall post, and the plaque with the keepers' words, before the door (POW-M8-06 part C1).
  b.place('fixture.guild_hall_quiet_hooks', 26, 35);
  b.place('fixture.sign_qh_plaque', 20, 35);
  const lamp = PIER_LAMP_FOOT;
  b.object(lamp.x, lamp.y, 'tile.lighthouse_band_a');
  for (let k = 1; k < 8; k++)
    b.object(lamp.x, lamp.y - k, k % 2 ? 'tile.lighthouse_band_b' : 'tile.lighthouse_band_a');
  b.object(lamp.x, lamp.y - 8, 'tile.lighthouse_lamp');
  b.rect(lamp.x, lamp.y, 1, 1, Terrain.Planks);
  // Three boat docks off the long pier.
  for (const [x, len, id] of [
    [5, 10, 'dock_a'],
    [13, 12, 'dock_b'],
    [22, 9, 'dock_c'],
  ] as const) {
    b.rect(x, 38, 3, len, Terrain.Planks);
    part(id, x, 38, 3, len);
    b.object(x, 38 + len - 1, 'tile.bollard');
    b.object(x + 2, 38 + len - 1, 'tile.bollard');
  }
  // The fish market quay's landing, south of the docks.
  b.rect(0, 52, 24, 5, Terrain.Planks);
  part('fish_landing', 0, 52, 24, 5);
  for (const x of [2, 8, 14, 20]) b.object(x, 52, 'tile.lobster_pot');
  b.object(11, 56, 'tile.buoy');
  return b.toStamp('port_brine_piers');
}

export const PORT_BRINE_STAMPS: StampV2[] = [portBrine(), piers()];
