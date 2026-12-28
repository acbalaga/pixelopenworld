import { UNDER_SPOTS, UNDERCITY, stairFootKind } from '../drift';
import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { wallRun, wide } from './crown';
import { each } from './ironvale';

/*
 * The streets under the Crown (POW-M9-08, filled in by POW-M9-27): ten blocks by four with a canal down
 * the middle, dark and cool. Eight squares are open where people land, each with a stair up at its side
 * and what is left of the trade it was named for. Half the houses have their fronts off, and what lives
 * down here now keeps to the yards and the far crossings.
 */

const PAVE = Terrain.WhitePave;

/** A block of houses, and the streets round it. */
const [BW, BH] = [14, 12];
const blockAt = (i: number, j: number): [number, number] => [3 + 19 * i, 4 + 17 * j];

/** What already stands in the streets, in the stamp's tiles: nothing is put within a tile of any of it. */
export const STREET_KEEP: readonly (readonly [number, number])[] = [
  // Gathering, what requests send people to, and the story slot.
  [64, 51],
  [93, 56],
  [181, 67],
  [163, 2],
  [37, 61],
  [20, 44],
  [113, 40],
  [112, 5],
  [140, 2],
  [18, 17],
  [37, 17],
  [75, 52],
  [113, 17],
  [151, 52],
  [170, 17],
  [94, 17],
  [137, 33],
  [56, 52],
  [33, 38],
  [93, 39],
  [130, 52],
  [164, 37],
  [95, 17],
  // Where to fish the canal, the door to the Wet Streets, and the stair from the Undercroft.
  [46, 33],
  [122, 33],
  [160, 33],
  [100, 2],
  [100, 3],
  [116, 25],
  [116, 26],
  [116, 27],
];

/** Where whoever comes down lands or climbs: nothing that picks a fight lives within this many tiles. */
export const STREET_CALM_TILES = 14;
const ARRIVALS: readonly (readonly [number, number])[] = [
  [116, 27],
  [100, 3],
  ...UNDER_SPOTS.map((s) => [s.land.x - UNDERCITY.x, s.land.y - UNDERCITY.y] as const),
];
const farFrom = (x: number, y: number, n: number): boolean =>
  ARRIVALS.every(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) > n);

/** What each square's trade left behind, right to where people land. From the square's own corner. */
const TRADES: Readonly<Record<string, (b: StampBuilder, x: number, y: number) => void>> = {
  fishgate(b, x, y) {
    wide(b, 'tile.under_stall_0', x + 3, y + 6, 1);
    each(b, 'tile.barrel', [
      [x + 1, y + 8],
      [x + 2, y + 9],
      [x + 5, y + 9],
    ]);
    b.object(x + 6, y + 4, 'tile.market_sacks').detail(x + 4, y + 8, 'tile.street_puddle');
  },
  ropewalk(b, x, y) {
    for (const i of [1, 3, 5]) b.object(x + i, y + 6, 'tile.rope_coil');
    for (const i of [1, 3, 5, 7]) b.object(x + i, y + 9, 'tile.balustrade_post');
    b.object(x + 6, y + 4, 'tile.white_logs');
  },
  chandlers(b, x, y) {
    wide(b, 'tile.under_stall_1', x + 3, y + 7, 1);
    each(b, 'tile.stock_shelf', [
      [x + 8, y + 2],
      [x + 9, y + 2],
    ]);
    each(b, 'tile.under_lamp', [
      [x + 1, y + 9],
      [x + 5, y + 9],
      [x + 6, y + 5],
    ]);
  },
  bellfounders(b, x, y) {
    wide(b, 'tile.dropped_bell', x + 4, y + 7, 1, 2);
    b.object(x + 1, y + 9, 'tile.fuel_store').object(x + 7, y + 4, 'tile.brazier');
    b.detail(x + 6, y + 9, 'tile.pave_crack');
  },
  long_market(b, x, y) {
    wide(b, 'tile.under_stall_0', x + 3, y + 5, 1);
    wide(b, 'tile.under_stall_1', x + 7, y + 5, 1);
    wide(b, 'tile.under_stall_0', x + 4, y + 9, 1);
    b.object(x + 7, y + 9, 'tile.market_sacks').object(x + 1, y + 7, 'tile.crate');
  },
  // The square beside the stair from the Undercroft: the one that looks as if somebody still comes.
  saddlers(b, x, y) {
    wide(b, 'tile.under_stall_1', x + 4, y + 5, 1);
    b.object(x + 5, y + 8, 'tile.brazier').place('fixture.gd_fire', x + 5, y + 8);
    each(b, 'tile.stump', [
      [x + 3, y + 8],
      [x + 6, y + 9],
    ]);
    b.object(x + 1, y + 9, 'tile.hay_bale').object(x + 7, y + 5, 'tile.market_sacks');
    b.object(x + 8, y + 2, 'tile.stock_shelf');
  },
  candle_lane(b, x, y) {
    for (const [i, j] of [
      [2, 5],
      [5, 4],
      [7, 6],
      [6, 9],
      [3, 9],
      [1, 7],
    ] as const)
      b.object(x + i, y + j, 'tile.under_lamp');
    b.detail(x + 4, y + 7, 'tile.stone_landing');
  },
  waterside(b, x, y) {
    wide(b, 'tile.under_boat', x + 4, y + 6, 1);
    b.object(x + 1, y + 8, 'tile.rope_coil').object(x + 6, y + 9, 'tile.crate');
    b.object(x + 2, y + 9, 'tile.barrel').detail(x + 5, y + 8, 'tile.street_puddle');
  },
};

/** What a room with its front off still has in it, by the trade that had it. */
const ROOMS: readonly (readonly (readonly [number, number, string])[])[] = [
  // Somebody's front parlor, and the kitchen behind it.
  [
    [3, 9, 'tile.guest_table'],
    [2, 9, 'tile.chair_gilt'],
    [10, 3, 'tile.great_dresser'],
    [11, 3, 'tile.barrel'],
    [10, 9, 'tile.fuel_store'],
  ],
  // A shop, with its stock.
  [
    [2, 3, 'tile.stock_shelf'],
    [3, 3, 'tile.stock_shelf'],
    [4, 3, 'tile.stock_shelf'],
    [4, 7, 'tile.guest_table'],
    [10, 9, 'tile.market_sacks'],
    [11, 9, 'tile.crate'],
    [10, 3, 'tile.crate'],
  ],
  // A reading room. The roof came in on it.
  [
    [2, 3, 'tile.stock_shelf'],
    [4, 3, 'tile.stock_shelf'],
    [10, 3, 'tile.stock_shelf'],
    [11, 3, 'tile.stock_shelf'],
    [3, 7, 'tile.crown_rock_1'],
    [10, 8, 'tile.guest_table'],
    [11, 8, 'tile.chair_gilt'],
  ],
  // An inn that let rooms.
  [
    [2, 4, 'tile.barrel'],
    [2, 5, 'tile.barrel'],
    [4, 8, 'tile.guest_table'],
    [4, 4, 'tile.guest_table'],
    [10, 4, 'tile.guest_table'],
    [10, 9, 'tile.great_dresser'],
    [5, 4, 'tile.chair_gilt'],
  ],
];

/** The streets under the drift. */
function undercity(): StampV2 {
  const { w, h } = UNDERCITY;
  const b = new StampBuilder(w, h, Terrain.UnderCobble);
  const top = (x: number, y: number): void => void b.object(x, y, 'tile.wall_crown_top');
  const kept = (x: number, y: number): boolean =>
    STREET_KEEP.some(([a, c]) => Math.abs(a - x) <= 1 && Math.abs(c - y) <= 1);
  const free = (x: number, y: number): boolean => !b.get(x, y).object && !kept(x, y);
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) top(x, y);
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) top(x, y);
  const local = UNDER_SPOTS.map((s) => ({
    ...s,
    x: s.land.x - UNDERCITY.x,
    y: s.land.y - UNDERCITY.y,
  }));
  /** Something shy, by day and by night. */
  const shy = (x: number, y: number): void =>
    void b.place('spawner.zb_d_cloudling', x, y).place('spawner.zb_n_lantern_owl', x, y);

  // The canal first, with a bridge at every street, so that its banks know where it is.
  for (let x = 1; x < w - 1; x++) {
    const street = (x + 2) % 19 < 5 || x < 3 || x > w - 4;
    for (let y = 34; y <= 36; y++) b.ground(x, y, street ? Terrain.Planks : Terrain.Water);
  }

  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = blockAt(i, j);
      const s = local.find((p) => p.x >= x0 && p.x < x0 + BW && p.y >= y0 && p.y < y0 + BH);
      const roll = (Math.imul(i + 3, 7919) ^ Math.imul(j + 5, 104729)) >>> 0;
      if (s) {
        // A square: paving, a lamp each side, the shop fronts behind it, its stair, and its trade.
        b.rect(x0, y0, BW, BH, PAVE);
        wallRun(b, x0, y0, BW, { windows: [1, 3, 10, 12], doors: [6] });
        b.object(x0, y0 + BH - 1, 'tile.under_lamp').object(x0 + BW - 1, y0 + 6, 'tile.under_lamp');
        b.object(x0 + 1, y0 + 4, 'tile.street_sign');
        b.detail(s.x, s.y, 'tile.stone_landing');
        b.place(stairFootKind(s.id), s.foot.x - UNDERCITY.x, s.foot.y - UNDERCITY.y);
        TRADES[s.id]?.(b, x0, y0);
        shy(x0 + 8, y0 + 10);
        continue;
      }
      // A block that something already stands at the edge of stays the shape it was.
      const held = STREET_KEEP.some(([a, c]) => a >= x0 && a < x0 + BW && c >= y0 && c < y0 + BH);
      if (roll % 5 === 0 || (!held && (i * 3 + j * 5) % 7 < 2)) {
        // A block with its front off: two rooms to walk through, a door each side and one between.
        b.rect(x0, y0, BW, BH, Terrain.Planks);
        wallRun(b, x0, y0, BW, { windows: [2, 5, 8, 11] });
        for (let y = y0 + 2; y < y0 + BH; y++) {
          if (y !== y0 + 6) top(x0, y);
          if (y !== y0 + 7) top(x0 + BW - 1, y);
          if (y !== y0 + 6 && y !== y0 + 7 && y < y0 + BH - 1) top(x0 + 7, y);
        }
        for (const [x, y, t] of ROOMS[(i + j * 3) % ROOMS.length] ?? [])
          b.object(x0 + x, y0 + y, t);
        b.detail(x0 + 5, y0 + 10, 'tile.pave_weed_0').detail(x0 + 9, y0 + 6, 'tile.pave_crack');
        shy(x0 + 9, y0 + 7);
        continue;
      }
      if (!held && (i + j * 2) % 4 === 1) {
        // Houses round a yard: a gate to the street on the south, moss, washing nobody took in.
        b.rect(x0 + 1, y0 + 2, BW - 2, BH - 3, PAVE);
        wallRun(b, x0, y0, BW, { windows: [2, 4, 9, 11], doors: [6] });
        for (let y = y0 + 2; y < y0 + BH; y++) for (const x of [x0, x0 + BW - 1]) top(x, y);
        for (let x = 1; x < BW - 1; x++)
          if (x < 5 || x > 8) b.object(x0 + x, y0 + BH - 1, 'tile.wall_crown_top');
        b.object(x0 + 6, y0 + 6, 'tile.crown_fountain');
        each(b, 'tile.hedge_ball', [
          [x0 + 2, y0 + 3],
          [x0 + 11, y0 + 3],
        ]);
        b.object(x0 + 2, y0 + 9, 'tile.under_lamp').object(x0 + 11, y0 + 9, 'tile.crate');
        b.overhead(x0 + 3, y0 + 5, 'tile.washing_line').overhead(
          x0 + 10,
          y0 + 5,
          'tile.washing_line',
        );
        for (const [x, y] of [
          [3, 7],
          [9, 4],
          [10, 7],
          [4, 9],
          [8, 9],
        ] as const)
          b.detail(x0 + x, y0 + y, `tile.glow_moss_${(x + y) & 1}`);
        shy(x0 + 8, y0 + 8);
        continue;
      }
      // No two blocks are quite the same size, and some run on over the street beside them: the houses
      // hold the vault up, so their middles are rock.
      const [l, r, t, d] = [roll % 3, (roll >> 3) % 3, (roll >> 5) % 3, (roll >> 7) % 2];
      const [xa, xb] = [x0 + l, x0 + BW - 1 - r];
      const [ya, yb] = [y0 + t, y0 + BH - 1 - d];
      for (let y = ya; y < yb; y++)
        for (let x = xa; x <= xb; x++)
          if (y === ya || x === xa || x === xb || y === yb - 1) top(x, y);
          else b.object(x, y, 'tile.crown_cliff_top');
      for (let x = xa; x <= xb; x++) {
        const k = x - xa;
        const kind =
          k === 3 + (roll % 3) || k === 10 ? '_door' : (k + j) % 3 === 1 ? '_window' : '';
        b.object(x, yb, `tile.wall_crown${kind}`);
      }
      // What was put out on the step, and never taken in: along the front, and never across a door.
      const front = yb + 1;
      ['barrel', 'crate', 'market_sacks', 'crown_urn', 'stump', 'rope_coil'].forEach((name, k) => {
        const x = xa + 1 + ((roll >> (k * 2)) % 3) + k * 2;
        if (k % 2 !== (roll >> 4) % 2 || x >= xb) return;
        const door = [3 + (roll % 3), 10].some((c) => xa + c === x);
        if (!door && front !== 33 && free(x, front)) b.object(x, front, `tile.${name}`);
      });
    }
  for (let i = 0; i < 9; i++)
    for (const y of [17, 53]) if (free(19 + 19 * i, y)) b.object(19 + 19 * i, y, 'tile.under_lamp');
  // Boats still tied up where the last water left them.
  for (const x of [28, 66, 104, 148, 178]) {
    b.object(x, 35, 'tile.under_boat');
    for (const y of [33, 37]) if (free(x + 2, y)) b.object(x + 2, y, 'tile.balustrade_post');
  }
  for (const x of [46, 122, 160]) b.place('node.fishing_flooded_street', x, 33);
  // Moss, puddles and weeds between the stones, thickest by the water.
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const c = b.get(x, y);
      if (c.object || c.detail || c.ground !== Terrain.UnderCobble) continue;
      const n = (Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263)) >>> 0;
      const wet = Math.abs(y - 35) < 6 ? 22 : 10;
      if ((n >>> 7) % 100 >= wet) continue;
      const kind = (n >>> 17) % 6;
      b.detail(
        x,
        y,
        ['tile.glow_moss_0', 'tile.glow_moss_1', 'tile.street_puddle', 'tile.pave_weed_0'][kind] ??
          'tile.pave_crack',
      );
    }
  // The far crossings, where something still walks its round, or waits on a ledge for dark.
  let n = 0;
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 9; i++) {
      const [x, y] = [21 + 19 * i - 2, j === 1 ? 33 : Math.min(18 + 17 * j, h - 4)];
      if ((i + j) % 2 || !farFrom(x, y, STREET_CALM_TILES)) continue;
      if (n++ % 2 === 0)
        b.place('spawner.za_d_footman', x + 1, y).place('spawner.za_n_footman', x + 1, y);
      else b.place('spawner.za_n_gargoyle', x + 1, y);
    }
  // Two more by the stair from the Undercroft, so that the first thing anybody sees here is alive.
  shy(113, 24);
  shy(114, 30);
  // A cellar door in the wall by the north street: the Wet Streets (POW-M9-08 part B).
  b.object(100, 1, 'tile.cliff_door');
  return b.toStamp('cr_undercity');
}

export const CROWN_STREET_STAMPS: readonly StampV2[] = [undercity()];
