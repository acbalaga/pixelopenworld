import type { StampV2 } from '../../../sim/world/stamp';
import { MIRAGE_SIZE, MIRAGE_WAY_OUT } from '../camps';
import { MIRAGE_DOOR } from '../desertFixtures';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import type { TownPart } from './hearthford';
import { each } from './ironvale';

/*
 * Mirage (POW-M9-06, regions/07 section "Settlements"): a ring of wagons and tents round a fire, laid
 * out by the hub rules in design/02 (D18). It is built once, on open sand no road reaches, and its
 * gate stands at whichever well the caravan is at (`world/camps`). Its people, stock and requests come
 * with POW-M9-07.
 */

/** Its Waystone, on the square, in stamp tiles. */
export const MIRAGE_STONE = { x: 40, y: 45 } as const;
/** The square's fire, and the well the caravan has camped round. */
export const MIRAGE_FIRE = { x: 47, y: 44 } as const;
export const MIRAGE_WELL = { x: 55, y: 45 } as const;
/** Mirage's districts, in city tiles, for the hub rule checks. */
export const MIRAGE_PARTS: TownPart[] = [];

/** Sand past the last wagons, out of reach, on every side. */
const EDGE = { x: 11, y0: 8, y1: 88 } as const;

/** A tile whose picture is wider than a tile: `half` solid tiles stand either side of its foot. */
export function wide(
  b: StampBuilder,
  tile: string,
  x: number,
  y: number,
  half: number,
  deep = 1,
): void {
  b.claim(x - half, y - deep + 1, half * 2 + 1, deep, tile);
  for (let j = 0; j < deep; j++)
    for (let i = -half; i <= half; i++) b.object(x + i, y - j, 'tile.gd_solid');
  b.object(x, y, tile);
}

/** A wagon, drawn from the front: three tiles wide and two deep. */
export const wagon = (b: StampBuilder, look: string, x: number, y: number): void =>
  wide(b, `tile.wagon_${look}`, x, y, 1, 2);

function mirage(): StampV2 {
  const S = MIRAGE_SIZE;
  const b = new StampBuilder(S, S, Terrain.Dune);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): void => void MIRAGE_PARTS.push({ id, kind, rect: { x, y, w, h } });
  const street = (id: string, x: number, y: number, w: number, h: number): void => {
    b.rect(x, y, w, h, Terrain.Drove);
    part(id, 'street', x, y, w, h);
  };

  // The square: civic things only. The fire, the well, the Waystone and the boards.
  b.rect(35, 36, 26, 20, Terrain.Mats);
  part('square', 'square', 36, 37, 24, 18);
  const f = MIRAGE_FIRE;
  wide(b, 'tile.square_fire', f.x, f.y, 1);
  b.place('fixture.gd_fire', f.x, f.y);
  each(b, 'tile.stump', [
    [f.x - 4, f.y],
    [f.x + 4, f.y - 2],
    [f.x - 3, f.y - 4],
    [f.x + 3, f.y + 3],
  ]);
  b.place('fixture.gd_well', MIRAGE_WELL.x, MIRAGE_WELL.y);
  b.place('node.fishing_well', MIRAGE_WELL.x + 2, MIRAGE_WELL.y + 2);
  b.place('fixture.waystone', MIRAGE_STONE.x, MIRAGE_STONE.y);
  each(b, 'tile.star_board', [
    [38, 38],
    [39, 38],
    [53, 38],
  ]);
  b.place('fixture.post_stand', 42, 38);
  b.place('fixture.party_board', 50, 38);
  for (const [x, y] of [
    [37, 52],
    [58, 52],
  ] as const) {
    b.object(x, y, 'tile.night_lamp');
    b.detail(x + 1, y - 1, 'tile.rug_red');
  }

  // The ring street round it, and the way south to the gate.
  street('ring_north', 31, 32, 34, 4);
  street('ring_south', 31, 56, 34, 4);
  street('ring_west', 31, 36, 4, 20);
  street('ring_east', 61, 36, 4, 20);
  street('south_street', 45, 60, 5, 23);
  b.rect(44, 83, 7, 5, Terrain.Drove);
  part('gate_s', 'gate', 45, 80, 5, 4);
  b.place(MIRAGE_WAY_OUT, MIRAGE_DOOR.x, MIRAGE_DOOR.y);

  // The craft wagons, along the north of the ring, each with its tools let down on the street's side.
  const crafts: [string, string, number, string[]][] = [
    ['smithy', 'smith', 33, ['fixture.great_hearth', 'fixture.anvil']],
    ['wright', 'wright', 41, ['fixture.workbench']],
    ['weaver', 'weaver', 47, ['fixture.loom']],
    ['tinker', 'tinker', 53, ['fixture.tinker_bench']],
    ['still', 'still', 59, ['fixture.alchemy_table']],
  ];
  for (const [id, look, x, stations] of crafts) {
    wagon(b, look, x, 30);
    b.rect(x - 1, 31, 3 + stations.length * 2, 1, Terrain.Mats);
    stations.forEach((s, i) => b.place(s, x + 2 + i * 2, 31));
    part(id, 'craft_row', x - 1, 28, 3 + stations.length * 2, 4);
  }
  each(b, 'tile.half_wheel', [
    [44, 28],
    [38, 28],
  ]);
  each(b, 'tile.water_jars', [
    [57, 28],
    [64, 29],
  ]);

  // The rune wagon, by itself in the west, where it can work all night.
  street('rune_walk', 14, 46, 17, 3);
  wagon(b, 'rune', 22, 44);
  b.rect(17, 45, 11, 1, Terrain.Mats);
  part('rune_house', 'rune_house', 18, 42, 9, 4);
  b.place('fixture.tablet', 18, 45);
  b.place('fixture.rune_stone', 26, 45);
  each(b, 'tile.lamp_row', [
    [16, 43],
    [28, 43],
  ]);
  b.object(20, 40, 'tile.star_board').object(24, 40, 'tile.map_table');
  // A tent for whoever is waiting.
  wide(b, 'tile.silk_tent_1', 18, 54, 1, 2);
  each(b, 'tile.cushions', [
    [16, 56],
    [20, 56],
  ]);
  b.detail(18, 56, 'tile.rug_blue');

  // The inn tent, east, and its yard: the bed, the chest, the pot, the oven and the mirror.
  street('inn_walk', 65, 46, 18, 3);
  wide(b, 'tile.inn_tent', 74, 44, 2, 2);
  part('inn', 'inn', 72, 42, 5, 3);
  b.claim(66, 50, 17, 8, 'inn yard');
  b.rect(66, 50, 17, 8, Terrain.Mats);
  part('inn_yard', 'inn', 66, 50, 17, 8);
  b.place('fixture.bed', 68, 52);
  b.place('fixture.storage', 71, 52);
  b.place('fixture.oven', 78, 52);
  b.place('fixture.mirror', 81, 52);
  b.place('prop.camp_pot', 75, 55);
  b.place('fixture.mailbox', 81, 56);
  each(b, 'tile.cushions', [
    [73, 56],
    [77, 56],
    [68, 56],
  ]);
  b.detail(75, 53, 'tile.rug_red').detail(70, 55, 'tile.rug_blue');
  b.object(66, 58, 'tile.night_lamp').object(82, 58, 'tile.night_lamp');

  // The market, south-west: stalls under sails, the terminal, salt and saddles.
  street('market_walk', 14, 64, 31, 4);
  b.rect(15, 61, 28, 3, Terrain.Mats);
  part('market', 'market', 15, 60, 28, 4);
  each(b, 'tile.spice_stall', [
    [18, 63],
    [22, 63],
    [26, 63],
  ]);
  for (const x of [17, 19, 21, 23, 25, 27]) b.object(x, 63, 'tile.solid');
  b.object(16, 62, 'tile.sail_post').object(29, 62, 'tile.sail_post');
  b.overhead(20, 61, 'tile.sail_0').overhead(25, 61, 'tile.sail_1');
  b.place('fixture.market_terminal', 32, 63);
  wagon(b, 'store', 37, 62);
  each(b, 'tile.salt_stack', [
    [40, 62],
    [41, 63],
  ]);
  each(b, 'tile.water_jars', [
    [30, 60],
    [34, 60],
  ]);

  // The camel lines, south of the market.
  b.fence(16, 71, 30, 71, [6, 7]);
  b.fence(16, 80, 30, 80);
  b.fence(16, 71, 16, 80);
  b.fence(30, 71, 30, 80);
  each(b, 'tile.camel_saddle', [
    [18, 73],
    [21, 73],
    [27, 73],
  ]);
  each(b, 'tile.fodder', [
    [18, 78],
    [24, 77],
  ]);
  b.object(28, 78, 'tile.water_jars');
  for (const [x, y] of [
    [20, 76],
    [26, 75],
    [23, 74],
  ] as const)
    b.detail(x, y, 'tile.sand_tracks');

  // Where people live: two lines of wagons in the south-east, two of them waiting for an owner.
  street('home_lane', 50, 67, 33, 3);
  street('back_lane', 50, 77, 33, 3);
  const homes: [string, number, number][] = [
    ['home', 55, 65],
    ['store', 63, 65],
    ['home', 71, 65],
    ['home', 79, 65],
    ['home', 55, 75],
    ['home', 63, 75],
  ];
  homes.forEach(([look, x, y], i) => {
    wagon(b, look, x, y);
    part(`home_${i + 1}`, 'home', x - 1, y - 1, 3, 2);
    b.object(x + 3, y, ['tile.water_jars', 'tile.lamp_row', 'tile.half_wheel'][i % 3]!);
  });
  [71, 79].forEach((x, i) => {
    if (i > 0) wagon(b, 'home', x, 75);
    // The first can be bought (POW-M9-07 part B): its middle is a way in, and a fixture draws it.
    else
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [-1, -1],
        [0, -1],
        [1, -1],
      ] as const)
        b.object(x + dx, 75 + dy, 'tile.gd_solid');
    part(`wagon_plot_${i + 1}`, 'home', x - 1, 74, 3, 2);
    b.object(x - 3, 75, 'tile.sign_post');
  });

  // More of the ring, east and west of the square: stores, a sleeper's wagon and somebody's washing.
  for (const [look, x, y] of [
    ['store', 28, 39],
    ['home', 28, 53],
    ['store', 68, 39],
  ] as const)
    wagon(b, look, x, y);
  each(b, 'tile.water_jars', [
    [26, 40],
    [70, 40],
    [30, 54],
  ]);
  each(b, 'tile.lamp_row', [
    [30, 40],
    [66, 34],
    [30, 34],
  ]);
  each(b, 'tile.camel_saddle', [
    [26, 54],
    [70, 34],
  ]);
  b.object(34, 60, 'tile.map_table').object(43, 61, 'tile.night_lamp');
  b.object(51, 62, 'tile.night_lamp').object(51, 72, 'tile.night_lamp');
  b.object(43, 72, 'tile.night_lamp').object(43, 81, 'tile.night_lamp');
  b.object(51, 81, 'tile.night_lamp');
  // Rugs and cushions round the fire, for whoever has a story.
  for (const [x, y, v] of [
    [f.x - 5, f.y + 3, 0],
    [f.x + 5, f.y + 1, 1],
    [f.x - 1, f.y + 5, 1],
    [f.x + 1, f.y - 6, 0],
    [f.x - 9, f.y + 7, 1],
    [f.x + 10, f.y + 7, 0],
  ] as const)
    b.detail(x, y, v ? 'tile.rug_red' : 'tile.rug_blue');
  each(b, 'tile.cushions', [
    [f.x - 6, f.y + 2],
    [f.x + 6, f.y + 2],
    [f.x - 2, f.y + 6],
  ]);

  // North of the crafts: tents, palms and the end of the camp.
  street('back_street', 31, 22, 34, 3);
  b.rect(46, 25, 3, 7, Terrain.Drove);
  for (const [x, v] of [
    [35, 0],
    [42, 1],
    [54, 0],
    [61, 1],
  ] as const) {
    wide(b, `tile.silk_tent_${v}`, x, 20, 1, 2);
    b.detail(x + 3, 21, v ? 'tile.rug_red' : 'tile.rug_blue');
  }
  const palms: [number, number][] = [
    [16, 20],
    [24, 28],
    [20, 34],
    [70, 20],
    [78, 27],
    [72, 34],
    [81, 38],
    [40, 80],
    [54, 84],
    [66, 84],
    [79, 85],
    [18, 86],
    [31, 13],
    [48, 12],
    [64, 13],
  ];
  palms.forEach(([x, y], i) => {
    b.object(x, y, `tile.ironpalm_${i & 1}_trunk`).overhead(x, y, `tile.ironpalm_${i & 1}_canopy`);
    b.detail(x + 1, y, 'tile.silk_grass_wild');
  });

  // The edge: banks of sand nobody climbs, and dunes past them.
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const out = Math.max(EDGE.x - x, x - (S - 1 - EDGE.x), EDGE.y0 - y, y - EDGE.y1);
      const c = b.get(x, y);
      if (c.object || c.detail) continue;
      const k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 5;
      if (out > 0) {
        // Three deep, and no two rows alike: sand, a few rocks, and ground that only looks open.
        const pick = k % 10;
        if (out <= 3)
          b.object(
            x,
            y,
            pick < 5 ? 'tile.sand_bank' : pick < 6 ? `tile.red_rock_${k & 1}` : 'tile.gd_solid',
          );
        else if (k % 23 === 0) b.object(x, y, `tile.red_rock_${k & 1}`);
        else if (k % 29 === 1) b.object(x, y, 'tile.cactus_0');
        continue;
      }
      if (c.ground !== Terrain.Dune) continue;
      if (k % 19 === 0) b.detail(x, y, 'tile.sand_tracks');
      else if (k % 47 === 1) b.detail(x, y, 'tile.silk_grass_wild');
    }
  return b.toStamp('mirage');
}

export const MIRAGE_STAMPS: readonly StampV2[] = [mirage()];
