import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { patch, wallRun, wide } from './crown';
import { each } from './ironvale';

/*
 * More of the city that fell to pieces (POW-M9-27): eight kinds of ruin for the regions/08 map, so that no
 * long walk in the Crown goes by without something standing beside it. Each has a quiet form, for beside
 * the road, with something shy in it, and a watched one further out, whose footmen and gargoyles never
 * went off duty. All of them are open on at least two sides.
 */

const PAVE = Terrain.WhitePave;
const G = Terrain.Grass;

export const CITY_KINDS = [
  'terrace',
  'arcade',
  'avenue',
  'garden',
  'bath',
  'library',
  'gatehouse',
  'toppled',
] as const;
export type CityKind = (typeof CITY_KINDS)[number];

/** A kind's size, and the tile its creatures come up on. */
interface CityPlan {
  w: number;
  h: number;
  heart: readonly [number, number];
  build: (b: StampBuilder) => void;
  ground?: number;
}

const weeds = (b: StampBuilder, at: readonly (readonly [number, number])[]): void =>
  at.forEach(([x, y], k) =>
    b.detail(x, y, `tile.pave_${(['weed_0', 'crack', 'weed_1'] as const)[k % 3]}`),
  );

export const CITY_PLANS: Readonly<Record<CityKind, CityPlan>> = {
  // Three houses in a row, with no roofs and no fronts, and dinner still on one of the tables.
  terrace: {
    w: 19,
    h: 10,
    heart: [9, 6],
    build(b) {
      b.rect(0, 0, 19, 10, PAVE);
      wallRun(b, 0, 0, 19, { windows: [2, 8, 10, 16], doors: [4, 13], broken: [6, 18] });
      for (const x of [0, 6, 12, 18])
        for (let y = 2; y < 6; y++) if (x !== 6 || y !== 4) b.object(x, y, 'tile.wall_crown_top');
      for (const [x, w] of [
        [1, 5],
        [7, 5],
        [13, 5],
      ] as const)
        b.rect(x, 2, w, 4, Terrain.Planks);
      each(b, 'tile.great_dresser', [
        [2, 2],
        [16, 2],
      ]);
      b.object(9, 3, 'tile.guest_table').object(10, 3, 'tile.chair_gilt');
      b.object(15, 4, 'tile.crown_rock_1').object(3, 4, 'tile.barrel');
      each(b, 'tile.crown_urn', [
        [1, 8],
        [17, 8],
      ]);
      b.object(12, 8, 'tile.street_sign');
      weeds(b, [
        [4, 7],
        [8, 8],
        [14, 7],
        [11, 5],
      ]);
    },
  },
  // A covered market that lost its cover: two rows of columns and three stalls.
  arcade: {
    w: 17,
    h: 11,
    heart: [8, 6],
    build(b) {
      b.rect(0, 0, 17, 11, PAVE);
      for (let x = 0; x < 17; x += 4) {
        b.object(x, 1, x % 8 === 4 ? 'tile.crown_column_broken' : 'tile.crown_column');
        b.object(x, 9, x % 8 === 0 ? 'tile.crown_column_broken' : 'tile.crown_column');
      }
      wide(b, 'tile.under_stall_0', 3, 4, 1);
      wide(b, 'tile.under_stall_1', 12, 4, 1);
      each(b, 'tile.crate', [
        [6, 8],
        [14, 7],
      ]);
      b.object(2, 7, 'tile.market_sacks').object(10, 1, 'tile.crown_banner');
      b.object(6, 1, 'tile.crown_banner');
      weeds(b, [
        [5, 6],
        [9, 3],
        [11, 8],
        [15, 5],
        [7, 9],
      ]);
    },
  },
  // Footmen in stone down both sides of a walk that goes nowhere now.
  avenue: {
    w: 11,
    h: 17,
    heart: [5, 9],
    build(b) {
      b.rect(2, 0, 7, 17, PAVE);
      b.rect(4, 0, 3, 17, Terrain.KingRoad);
      for (let y = 1; y < 17; y += 3)
        for (const x of [2, 8])
          b.object(
            x,
            y,
            (x + y) % 5 === 0
              ? 'tile.plinth_empty'
              : y === 7
                ? 'tile.crown_urn'
                : 'tile.statue_footman',
          );
      for (let y = 2; y < 17; y += 3) for (const x of [0, 10]) b.object(x, y, 'tile.hedge_spire');
      b.object(1, 0, 'tile.crown_lamp').object(9, 0, 'tile.crown_lamp');
      weeds(b, [
        [3, 5],
        [7, 10],
        [3, 13],
      ]);
    },
  },
  // Four beds round a fountain, clipped once a week by somebody, for a very long time.
  garden: {
    w: 15,
    h: 13,
    heart: [10, 7],
    ground: G,
    build(b) {
      b.rect(6, 0, 3, 13, PAVE);
      b.rect(0, 5, 15, 3, PAVE);
      patch(b, 7, 6, 3, 2.6, PAVE);
      wide(b, 'tile.crown_fountain', 7, 6, 1);
      for (const [x0, y0] of [
        [0, 0],
        [10, 0],
        [0, 9],
        [10, 9],
      ] as const) {
        for (let i = 0; i < 5; i++)
          for (const j of [0, 3])
            if (i !== 2) b.object(x0 + i, y0 + j, i % 4 ? 'tile.hedge_block' : 'tile.hedge_ball');
        b.object(x0 + 2, y0 + 2, x0 === y0 ? 'tile.hedge_stag' : 'tile.hedge_spire');
      }
      weeds(b, [
        [7, 1],
        [2, 6],
        [12, 6],
        [7, 11],
      ]);
    },
  },
  // A bath under gilt pillars, still full. It rains here.
  bath: {
    w: 14,
    h: 12,
    heart: [7, 10],
    build(b) {
      b.rect(0, 0, 14, 12, Terrain.GiltFloor);
      wallRun(b, 0, 0, 14, { windows: [2, 5, 8, 11], broken: [12, 13] });
      b.rect(3, 4, 8, 4, Terrain.Water);
      for (const [x, y] of [
        [1, 3],
        [12, 3],
        [1, 9],
        [12, 9],
      ] as const)
        b.object(x, y, x + y === 13 ? 'tile.gilt_pillar_scraped' : 'tile.gilt_pillar');
      b.object(6, 2, 'tile.crown_urn')
        .object(9, 9, 'tile.chair_gilt')
        .object(1, 6, 'tile.crown_urn');
      for (const [x, y] of [
        [4, 9],
        [12, 6],
        [2, 11],
      ] as const)
        b.detail(x, y, 'tile.pave_weed_1');
    },
  },
  // Shelves with their books still in them, more or less. Nobody took any out.
  library: {
    w: 15,
    h: 11,
    heart: [7, 7],
    build(b) {
      b.rect(0, 0, 15, 11, Terrain.GiltFloor);
      wallRun(b, 0, 0, 15, { windows: [3, 7, 11], broken: [0, 14] });
      for (let y = 2; y < 6; y++) b.object(0, y, 'tile.wall_crown_top');
      for (const x of [2, 4, 6, 8, 10, 12]) if (x !== 8) b.object(x, 3, 'tile.stock_shelf');
      for (const x of [2, 4, 10, 12]) b.object(x, 6, 'tile.stock_shelf');
      b.object(6, 9, 'tile.guest_table')
        .object(7, 9, 'tile.guest_table')
        .object(8, 9, 'tile.chair_gilt');
      b.object(13, 9, 'tile.crown_rock_1');
      for (const [x, y] of [
        [8, 4],
        [3, 8],
        [11, 8],
      ] as const)
        b.detail(x, y, 'tile.gold_leaves');
    },
  },
  // A gate between two streets that are not there any more.
  gatehouse: {
    w: 15,
    h: 9,
    heart: [7, 6],
    build(b) {
      b.rect(0, 0, 15, 9, PAVE);
      b.rect(6, 0, 3, 9, Terrain.KingRoad);
      wallRun(b, 0, 2, 5, { windows: [1, 3], broken: [4] });
      wallRun(b, 10, 2, 5, { windows: [1, 3], broken: [0] });
      each(b, 'tile.crown_column', [
        [5, 4],
        [9, 4],
      ]);
      each(b, 'tile.crown_banner', [
        [2, 5],
        [12, 5],
      ]);
      b.object(4, 7, 'tile.statue_footman').object(10, 7, 'tile.plinth_empty');
      weeds(b, [
        [1, 7],
        [13, 7],
        [8, 5],
      ]);
    },
  },
  // Whatever came down hardest, and what it came down on.
  toppled: {
    w: 13,
    h: 9,
    heart: [9, 5],
    ground: 0,
    build(b) {
      patch(b, 6, 4.5, 6, 4, PAVE);
      each(b, 'tile.crown_column_broken', [
        [2, 3],
        [4, 6],
        [8, 2],
        [11, 5],
      ]);
      each(b, 'tile.crown_rock_1', [
        [3, 5],
        [6, 3],
        [10, 7],
      ]);
      b.object(6, 6, 'tile.statue_king').object(5, 2, 'tile.wall_crown_broken');
      b.object(7, 7, 'tile.crown_urn');
      weeds(b, [
        [5, 5],
        [8, 4],
        [7, 5],
      ]);
    },
  },
};

/** The id of a ruin's stamp: `watched` has something in it that picks a fight. */
export const cityStamp = (kind: CityKind, watched: boolean): string =>
  `cr_city_${kind}${watched ? '_w' : ''}`;

function city(kind: CityKind, watched: boolean): StampV2 {
  const p = CITY_PLANS[kind];
  const b = new StampBuilder(p.w, p.h, p.ground ?? PAVE);
  p.build(b);
  const [x, y] = p.heart;
  if (watched) b.place('spawner.za_d_footman', x, y).place('spawner.za_n_gargoyle', x, y);
  else b.place('spawner.za_d_gilt_pheasant', x, y).place('spawner.za_n_lantern_owl', x, y);
  return b.toStamp(cityStamp(kind, watched));
}

export const CROWN_CITY_STAMPS: readonly StampV2[] = CITY_KINDS.flatMap((k) => [
  city(k, false),
  city(k, true),
]);
