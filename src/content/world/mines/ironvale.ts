/**
 * Ironvale's six shafts (POW-M8-07 part C, regions/04-ironvale section 3): two at Copperbottom, two
 * at the mine heads, one in the Quarry Cut and one at the old works. Each is a stack of two or three
 * levels in the rock rows, built with `defineDungeon`: a level is a grid row, its rooms run west to
 * east. The first level is lit. Below it, a room someone comes down into has a lamp, and
 * the rest are dark.
 * Ore goes up a tier with each level: iron, cobalt,
 * then deepiron and ember. Iron and cobalt keep their home regions (`regions.ts`), so they are extra
 * here and no part of Ironvale's supply. Claims, leases and Routines are POW-M8-08.
 */
import type { StampV2 } from '../../../sim/world/stamp';
import type { FixtureDef } from '../fixtures';
import { Terrain, tilesetId } from '../tileset';
import { defineDungeon, type RoomSpec } from '../dungeons/build';
import type { DungeonEdge, Tile } from '../dungeons/types';

const CELL = 16;
/** The first chunk row of the shafts' rock. They fill two rows; the dungeons have the rest. */
export const MINE_ROW = 12;
/** Cells across that each shaft has. */
const COLS = 4;

/** Where each shaft opens: the foot of its headframe, in region tiles, and its claim sign. */
export const SHAFT_MOUTHS = {
  copperbottom_1: { x: 92, y: 210, sign: { x: 94, y: 210 } },
  copperbottom_2: { x: 107, y: 209, sign: { x: 109, y: 209 } },
  mine_head_1: { x: 54, y: 206, sign: { x: 56, y: 206 } },
  mine_head_2: { x: 76, y: 140, sign: { x: 78, y: 140 } },
  quarry_cut: { x: 103, y: 113, sign: { x: 105, y: 113 } },
  old_works: { x: 62, y: 59, sign: { x: 64, y: 59 } },
} as const;
export type ShaftId = keyof typeof SHAFT_MOUTHS;

type Xy = readonly [number, number];
type Ore = 'iron' | 'cobalt' | 'deepiron' | 'ember';
const NODE: Record<Ore, string> = {
  iron: 'node.iron_vein',
  cobalt: 'node.cobalt_vein',
  deepiron: 'node.deepiron_vein',
  ember: 'node.ember_vent',
};

/** One room of a level. */
interface Dig {
  /** Grid cells wide: 1 is a chamber of 14 tiles, 2 a gallery of 30. */
  cells: 1 | 2;
  h: number;
  ore: readonly (readonly [Ore, number, number])[];
  /** Fallen rock and pit props, both solid. */
  falls?: readonly Xy[];
  props?: readonly Xy[];
  /** The column of the arch in the north wall that a cart line comes out of (part D). */
  arch?: number;
  /** A lamp that burns, or a torch that waits for Ember. */
  lamp?: Xy;
  torch?: Xy;
}

/** A ladder or a lift from a room of one level to a room of a lower one. */
interface Join {
  via: 'ladder' | 'lift';
  from: string;
  to: string;
  at: Xy;
  arrive: Xy;
}

const tile = ([x, y]: Xy): Tile => ({ x, y });
const width = (d: Dig): number => d.cells * CELL - 2;
/** The row of the doorways between the rooms of a level. */
const DOOR = 5;
const roomId = (level: number, k: number): string => `l${level}${'abc'[k]}`;

/** Paints a room as a mine: a timbered north wall with the ore showing, rubble, props and falls. */
function dress(stamp: StampV2, dig: Dig, seed: number): StampV2 {
  const falls = new Set((dig.falls ?? []).map(([x, y]) => `${x},${y}`));
  const props = new Set((dig.props ?? []).map(([x, y]) => `${x},${y}`));
  const ore = dig.ore[0]?.[0] ?? 'iron';
  const object = (stamp.layers.object ?? []).map((row, y) =>
    [...row]
      .map((c, x) => {
        if (c !== '#') return c;
        if (falls.has(`${x},${y}`)) return 'F';
        if (props.has(`${x},${y}`)) return 'P';
        if (y === 0 && x === dig.arch) return 'A';
        if (y > 0 || x === 0 || x === row.length - 1) return c;
        return x % 4 === 1 ? 'T' : (x * 7 + seed) % 5 === 0 ? 'S' : 'W';
      })
      .join(''),
  );
  const taken = new Set((stamp.objects ?? []).map((o) => `${o.x},${o.y}`));
  const detail = object.map((row, y) =>
    [...row]
      .map((c, x) => {
        if (c !== ' ' || taken.has(`${x},${y}`)) return ' ';
        const h = (Math.imul(x * 31 + y * 57 + seed * 101, 2654435761) >>> 16) % 40;
        return h === 0 ? 'p' : h === 1 ? 'r' : h === 2 ? 'q' : ' ';
      })
      .join(''),
  );
  const cell = (id: string) => ({ ground: Terrain.Cave, object: tilesetId(id) });
  return {
    ...stamp,
    legend: {
      ...stamp.legend,
      W: cell('tile.mine_wall'),
      T: cell('tile.mine_wall_timber'),
      S: cell(`tile.mine_seam_${ore}`),
      A: cell('tile.mine_cart_arch'),
      F: cell('tile.mine_rock_fall'),
      P: cell('tile.mine_prop'),
      p: { ground: Terrain.Cave, detail: tilesetId('tile.mine_puddle') },
      r: { ground: Terrain.Cave, detail: tilesetId('tile.rubble_0') },
      q: { ground: Terrain.Cave, detail: tilesetId('tile.rubble_1') },
    },
    layers: { ...stamp.layers, object, detail },
  };
}

function shaft(
  id: ShaftId,
  /** Its place in the rock, and its fixtures' prefix. */
  n: number,
  levels: readonly (readonly Dig[])[],
  joins: readonly Join[],
) {
  const digs = new Map<string, Dig>();
  const rooms: RoomSpec[] = [];
  const edges: DungeonEdge[] = [];
  levels.forEach((digsOf, i) => {
    let col = 0;
    digsOf.forEach((d, k) => {
      const rid = roomId(i + 1, k);
      digs.set(rid, d);
      rooms.push({
        id: rid,
        col,
        row: i,
        w: width(d),
        h: d.h,
        level: i + 1,
        walls: [...(d.falls ?? []), ...(d.props ?? [])],
        objects: [
          ...d.ore.map(([o, x, y]) => ({ x, y, kind: NODE[o] })),
          ...(d.lamp ? [{ ...tile(d.lamp), kind: 'fixture.mine_lamp' }] : []),
          ...(d.torch ? [{ ...tile(d.torch), kind: 'fixture.torch' }] : []),
        ],
        extra: {
          ...(i > 0 ? { dark: true as const } : {}),
          ...(i === 0 && k === 0 ? { start: { x: 3, y: 3 } } : {}),
        },
      });
      const west = digsOf[k - 1];
      if (west)
        edges.push({
          from: roomId(i + 1, k - 1),
          to: rid,
          kind: 'open',
          at: { x: width(west) - 2, y: DOOR },
          arrive: { x: 1, y: DOOR },
        });
      col += d.cells;
    });
    if (col > COLS) throw new Error(`${id}: level ${i + 1} is ${col} cells wide`);
  });
  for (const j of joins)
    edges.push({
      from: j.from,
      to: j.to,
      kind: 'open',
      via: j.via,
      at: tile(j.at),
      arrive: tile(j.arrive),
      // A lever stands two tiles east of its cage.
      ...(j.via === 'lift'
        ? {
            levers: {
              at: { x: j.at[0] + 2, y: j.at[1] },
              arrive: { x: j.arrive[0] + 2, y: j.arrive[1] },
            },
          }
        : {}),
    });
  const { x, y } = SHAFT_MOUTHS[id];
  const built = defineDungeon({
    id: `mine.${id}`,
    prefix: `mn${n + 1}`,
    mine: id,
    origin: { x: n * COLS * CELL, y: MINE_ROW * 32 },
    cell: CELL,
    rooms,
    edges,
    mouth: {
      at: { x, y },
      exit: { x: 3, y: 1 },
      kind: `fixture.mn${n + 1}_mouth`,
      exitKind: `fixture.mn${n + 1}_exit`,
      via: 'ladder',
    },
    def: { skills: [], entrance: roomId(1, 0), region: 'ironvale' },
  });
  return {
    ...built,
    mine: id,
    stamps: built.stamps.map((s, i) => dress(s, digs.get(rooms[i]!.id) as Dig, n * 10 + i)),
  };
}

const copperbottom1 = shaft(
  'copperbottom_1',
  0,
  [
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['iron', 11, 8]] },
      {
        cells: 2,
        h: 11,
        ore: [
          ['iron', 9, 1],
          ['iron', 24, 9],
        ],
        props: [
          [8, 3],
          [8, 7],
          [18, 3],
          [18, 7],
        ],
        falls: [
          [13, 8],
          [14, 8],
          [14, 9],
        ],
      },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['cobalt', 2, 8]] },
      {
        cells: 2,
        h: 11,
        arch: 17,
        lamp: [14, 1],
        ore: [
          ['cobalt', 6, 1],
          ['cobalt', 17, 9],
        ],
        props: [
          [9, 3],
          [9, 7],
          [20, 3],
          [20, 7],
        ],
      },
      {
        cells: 1,
        h: 11,
        ore: [
          ['deepiron', 11, 2],
          ['deepiron', 10, 8],
        ],
        falls: [
          [5, 2],
          [5, 1],
          [6, 1],
        ],
      },
    ],
  ],
  [
    { via: 'ladder', from: 'l1a', to: 'l2a', at: [9, 6], arrive: [9, 1] },
    { via: 'lift', from: 'l1b', to: 'l2b', at: [24, 1], arrive: [24, 1] },
  ],
);

const copperbottom2 = shaft(
  'copperbottom_2',
  1,
  [
    [
      { cells: 1, h: 10, lamp: [6, 1], ore: [['iron', 2, 7]] },
      { cells: 1, h: 10, ore: [['iron', 11, 2]], props: [[6, 3]] },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['cobalt', 11, 8]] },
      {
        cells: 2,
        h: 11,
        torch: [4, 1],
        ore: [
          ['cobalt', 12, 1],
          ['cobalt', 26, 9],
        ],
        props: [
          [8, 3],
          [8, 7],
          [20, 3],
          [20, 7],
        ],
        falls: [
          [15, 9],
          [16, 9],
          [16, 8],
        ],
      },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['deepiron', 2, 8]] },
      {
        cells: 2,
        h: 11,
        torch: [14, 1],
        ore: [
          ['deepiron', 8, 9],
          ['ember', 26, 2],
        ],
        props: [
          [10, 3],
          [10, 7],
          [21, 3],
          [21, 7],
        ],
      },
    ],
  ],
  [
    { via: 'ladder', from: 'l1b', to: 'l2a', at: [9, 6], arrive: [9, 1] },
    { via: 'ladder', from: 'l2b', to: 'l3a', at: [23, 7], arrive: [9, 1] },
    { via: 'lift', from: 'l2a', to: 'l3a', at: [3, 1], arrive: [3, 1] },
  ],
);

const mineHead1 = shaft(
  'mine_head_1',
  2,
  [
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['iron', 11, 8]] },
      {
        cells: 1,
        h: 11,
        ore: [['iron', 10, 8]],
        falls: [
          [2, 1],
          [2, 2],
        ],
      },
    ],
    [
      {
        cells: 2,
        h: 12,
        arch: 17,
        lamp: [14, 1],
        ore: [
          ['cobalt', 6, 10],
          ['cobalt', 20, 1],
        ],
        props: [
          [9, 3],
          [9, 8],
          [19, 3],
          [19, 8],
        ],
      },
      { cells: 1, h: 11, torch: [6, 1], ore: [['cobalt', 11, 2]] },
    ],
    [
      { cells: 1, h: 11, lamp: [7, 1], ore: [['deepiron', 11, 8]] },
      {
        cells: 1,
        h: 11,
        torch: [4, 1],
        ore: [
          ['deepiron', 10, 2],
          ['ember', 3, 8],
        ],
      },
    ],
  ],
  [
    { via: 'ladder', from: 'l1a', to: 'l2a', at: [9, 7], arrive: [4, 1] },
    { via: 'lift', from: 'l1b', to: 'l2a', at: [8, 1], arrive: [25, 1] },
    { via: 'ladder', from: 'l2b', to: 'l3a', at: [8, 7], arrive: [4, 1] },
  ],
);

const mineHead2 = shaft(
  'mine_head_2',
  3,
  [
    [
      { cells: 1, h: 10, lamp: [6, 1], ore: [['iron', 10, 7]] },
      {
        cells: 2,
        h: 11,
        ore: [
          ['iron', 14, 1],
          ['iron', 7, 9],
        ],
        props: [
          [10, 3],
          [10, 7],
          [20, 3],
          [20, 7],
        ],
      },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['cobalt', 11, 8]] },
      {
        cells: 1,
        h: 11,
        torch: [4, 1],
        ore: [
          ['cobalt', 10, 1],
          ['deepiron', 10, 8],
        ],
        falls: [
          [4, 9],
          [5, 9],
          [4, 8],
        ],
      },
    ],
  ],
  [
    { via: 'lift', from: 'l1b', to: 'l2a', at: [24, 1], arrive: [9, 1] },
    { via: 'ladder', from: 'l1a', to: 'l2a', at: [8, 6], arrive: [3, 1] },
  ],
);

const quarryCut = shaft(
  'quarry_cut',
  4,
  [
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['iron', 11, 2]] },
      { cells: 1, h: 11, ore: [['iron', 4, 9]], arch: 5, props: [[7, 7]] },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['cobalt', 2, 8]] },
      {
        cells: 2,
        h: 12,
        torch: [16, 1],
        ore: [
          ['cobalt', 12, 10],
          ['cobalt', 8, 1],
          ['deepiron', 27, 9],
        ],
        props: [
          [10, 3],
          [10, 8],
          [21, 3],
          [21, 8],
        ],
        falls: [
          [24, 10],
          [25, 10],
          [24, 9],
        ],
      },
    ],
  ],
  [
    { via: 'lift', from: 'l1b', to: 'l2a', at: [9, 1], arrive: [9, 1] },
    { via: 'ladder', from: 'l1a', to: 'l2a', at: [9, 7], arrive: [3, 1] },
  ],
);

const oldWorks = shaft(
  'old_works',
  5,
  [
    [
      {
        cells: 1,
        h: 11,
        lamp: [6, 1],
        ore: [['iron', 11, 8]],
        falls: [
          [10, 1],
          [11, 1],
          [11, 2],
        ],
      },
    ],
    [
      { cells: 1, h: 11, lamp: [6, 1], ore: [['cobalt', 11, 2]] },
      {
        cells: 2,
        h: 11,
        ore: [
          ['cobalt', 5, 1],
          ['cobalt', 22, 9],
        ],
        props: [
          [9, 3],
          [19, 7],
        ],
        falls: [
          [12, 1],
          [13, 1],
          [13, 2],
          [12, 9],
          [13, 9],
          [14, 9],
          [13, 8],
        ],
      },
    ],
    [
      {
        cells: 2,
        h: 12,
        lamp: [8, 1],
        ore: [
          ['deepiron', 18, 1],
          ['deepiron', 9, 10],
          ['ember', 26, 10],
        ],
        props: [
          [12, 3],
          [12, 8],
          [22, 8],
        ],
      },
    ],
  ],
  [
    { via: 'ladder', from: 'l1a', to: 'l2a', at: [8, 7], arrive: [3, 1] },
    { via: 'lift', from: 'l2b', to: 'l3a', at: [25, 1], arrive: [25, 1] },
    { via: 'ladder', from: 'l2a', to: 'l3a', at: [8, 7], arrive: [4, 1] },
  ],
);

export const IRONVALE_MINES = [
  copperbottom1,
  copperbottom2,
  mineHead1,
  mineHead2,
  quarryCut,
  oldWorks,
] as const;

/** The claim sign's fixture kind for a shaft. */
export const claimSign = (id: string): string => `fixture.claim_sign_${id}`;

/** What stands in the shafts and beside them, besides the ways on: lamps and the claim signs. */
export const IRONVALE_MINE_FIXTURES: readonly FixtureDef[] = [
  { kind: 'fixture.mine_lamp', type: 'torch', sprite: 'prop.torch', size: 8, litAtStart: true },
  ...Object.keys(SHAFT_MOUTHS).map((id): FixtureDef => ({
    kind: claimSign(id),
    type: 'sign',
    sprite: 'prop.sign',
    size: 10,
  })),
];
