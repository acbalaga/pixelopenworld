/**
 * Saltreach's twelve mini-dungeons (POW-M8-06 part B2c, regions/03-saltreach section 8): five to ten
 * minutes each, two or three small rooms, one idea. Rooms are 16 tile cells in the rock under the
 * region (chunk rows 21 to 23): each mini has its own three cells, two minis to a cell row. Each has
 * a mouth in the open world, an exit back to it and a chest. Built with `defineDungeon`, as the
 * other regions' minis are.
 *
 * Redrawn as places of their own in POW-M8-12.
 */
import type { FixtureDef } from '../fixtures';
import { miniMaker } from './miniKit';
import {
  bell,
  block,
  cart,
  chest,
  flood,
  gate,
  lamp,
  lens,
  lever,
  mirror,
  plate,
  reading,
  rung,
  tablet,
  vent,
} from './parts';
import { LOOKS } from './looks';

export const SR_MINI_CELL = 16;
/** The first chunk row of the minis' rock. */
export const SR_MINI_ROW = 21;

/**
 * Where each mini-dungeon opens in the world: the stamp that marks it and its top left (the portal
 * is the stamp's bottom middle). Found once on the baked map (open ground with a free ring) and kept
 * as data. sm3 is Old Salt Mine's own stamp; sm10 is the Bell Buoy's islet, reached by boat.
 */
export const SR_MINI_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  sm1: { stamp: 'way_sm1', x: 135, y: 204 },
  sm2: { stamp: 'way_sm2', x: 160, y: 204 },
  sm3: { x: 59, y: 173 },
  sm4: { stamp: 'way_sm4', x: 85, y: 259 },
  sm5: { stamp: 'way_sm5', x: 220, y: 44 },
  sm6: { stamp: 'way_sm6', x: 205, y: 215 },
  sm7: { stamp: 'way_sm7', x: 210, y: 220 },
  sm8: { x: 264, y: 264 },
  sm9: { stamp: 'way_sm9', x: 185, y: 204 },
  sm10: { x: 0, y: 0 },
  sm11: { stamp: 'way_sm11', x: 220, y: 53 },
  sm12: { stamp: 'way_sm12', x: 232, y: 80 },
};

/** The Bell Buoy's islet: its stamp's top left, the hatch tile and the beach landing, in region tiles. */
export const BELL_BUOY = {
  x: 290,
  y: 160,
  size: 7,
  hatch: { x: 3, y: 2 },
  landing: { x: 3, y: 5 },
} as const;

/** The portal of a mouth, in region tiles. */
export function srMouthPortal(n: string): { x: number; y: number } {
  if (n === 'sm10')
    return { x: BELL_BUOY.x + BELL_BUOY.hatch.x, y: BELL_BUOY.y + BELL_BUOY.hatch.y };
  const m = SR_MINI_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  // Old Salt Mine's door is a tile of its own stamp (stamps/saltreach `SALT_MINE_DOOR`, mine at 56, 172).
  if (n === 'sm3') return { x: 60, y: 174 };
  // Gannet Rock's hatch is a tile of its own stamp (`GANNET_HATCH`, the rock at 264, 264).
  if (n === 'sm8') return { x: 271, y: 270 };
  return { x: m.x + 1, y: m.y + 1 };
}

const mini = miniMaker({
  id: 'saltreach',
  // Two minis to a cell row, each with its own three cells.
  origin: (n) => {
    const i = Number(n.slice(2)) - 1;
    return {
      x: (i % 2) * 3 * SR_MINI_CELL,
      y: SR_MINI_ROW * 32 + Math.floor(i / 2) * SR_MINI_CELL,
    };
  },
  mouth: srMouthPortal,
});

const gust = (name: string, g: NonNullable<FixtureDef['gust']>): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'gust',
  sprite: 'prop.wind_flag',
  size: 8,
  gust: g,
});

// ---- sm1 Harbor Cellar: the ice store. One block has to stop the other. ----
const sm1 = mini({
  n: 'sm1',
  maps: {
    c1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#...I....a..#',
      '#.k......I..#',
      '#.....p.....#',
      '#....I...k..#',
      '#........b..#',
      '#z..........#',
      '####..X..####',
      '#############',
    ],
    c2: [
      '###########',
      '##I..c..I##',
      '#.........#',
      '#o...k...o#',
      '#o.......o#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { I: 'icestack', o: 'crates', k: 'spawner.sdg_wreck_rat', c: '+chest' },
  rooms: {
    c1: { keys: { a: '+ice_a', b: '+ice_b', p: '+plate', g: '+gate' }, extra: { reset: true } },
  },
  ways: [['c1', 'c2', 'A']],
  parts: [
    cart('sm1_ice_a', 'dungeon.sm1.c1', 'sm1_gate'),
    cart('sm1_ice_b', 'dungeon.sm1.c1', 'sm1_gate'),
    plate('sm1_plate'),
    gate('sm1_gate', 'sm1_plate'),
    chest('dungeon.sm1', 'sm1_chest', { items: [{ item: 'item.salt', qty: 3 }], coin: 40 }),
  ],
});

// ---- sm2 Rope Loft: over a ship's open hold on a cargo boom, with loose ropes swinging. ----
const sm2 = mini({
  n: 'sm2',
  maps: {
    r1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######h######',
      '##.........##',
      '#...v...v...#',
      '#...........#',
      '#___________#',
      '#___________#',
      '#___________#',
      '#...u.....C.#',
      '#.N.........#',
      '####..X..####',
      '#############',
    ],
    r2: [
      '#############',
      '##....M....##',
      '#.....c.....#',
      '#..v.....v..#',
      '#__.......__#',
      '#__...v...__#',
      '#..k......C.#',
      '##.........##',
      '#####.A.#####',
      '#############',
    ],
  },
  cells: { r1: [0, 0], r2: [1, 0] },
  keys: {
    v: '+rope_a',
    h: '+rung',
    u: '+boom',
    N: 'netrack',
    C: 'coil',
    M: 'mast',
    c: '+chest',
    k: 'spawner.sdg_cave_shrieker',
  },
  skills: ['skill.athletics'],
  ways: [['r1', 'r2', 'A', { skill: 'skill.athletics' }]],
  parts: [
    vent('sm2_rope_a', '', { radius: 32, telegraph: 45, active: 12, period: 150, damage: 40 }),
    rung('sm2_rung'),
    {
      kind: 'fixture.sm2_boom',
      type: 'mover',
      sprite: 'prop.mover_plank',
      mover: {
        w: 2,
        h: 2,
        path: [
          [0, 0],
          [0, -5],
        ],
        ticksPerTile: 20,
        pauseTicks: 90,
      },
    },
    chest('dungeon.sm2', 'sm2_chest', { items: [{ item: 'item.rope', qty: 4 }], coin: 45 }),
  ],
});

/** The drift's crossing in Ironvale, and where its way back lands: sm3's last hall (s3, 4, 3). */
export const SALT_DRIFT_IRONVALE = { x: 83, y: 293 } as const;
export const SALT_DRIFT_LANDING = { x: 38, y: 693 } as const;

// ---- sm3 Old Salt Mine: light sent round a hall of salt, over brine that stings. ----
const sm3 = mini({
  n: 'sm3',
  mouth: LOOKS.ladder,
  maps: {
    s1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#n..~~~~~..m#',
      '#...~~~~~...#',
      '#r..~~~~~...#',
      '#.........k.#',
      '#l....c....w#',
      '#z..........#',
      '####..X..####',
      '#############',
    ],
    s2: [
      '#############',
      '####..B..####',
      '##.........##',
      '#..v..b..v..#',
      '#S.........S#',
      '#.....v.....#',
      '#..k.....v..#',
      '#S.........S#',
      '##.........##',
      '#####.A.#####',
      '#############',
    ],
    s3: [
      '###########',
      '##SD.c..S##',
      '#~~.....~~#',
      '#~~~...~~~#',
      '#S.......S#',
      '##.......##',
      '####.B.####',
      '###########',
    ],
  },
  cells: { s1: [0, 0], s2: [1, 0], s3: [2, 0] },
  // D: the old drift out of the back of the last hall, up through the workings to Ironvale.
  keys: { S: 'saltspire', v: '+pool_a', c: '+chest', D: '+drift' },
  rooms: {
    s1: {
      pool: 'brine',
      keys: {
        l: '+lamp',
        c: '+salt',
        w: '+glass_a',
        m: '+glass_b',
        n: '+lens',
        g: '+slab',
        k: 'spawner.sdg_saltcrab',
      },
      extra: { reset: true },
    },
    s2: { keys: { b: 'spawner.sdg_barnacle_brute', k: 'spawner.sdg_cave_shrieker' } },
    s3: { pool: 'brine' },
  },
  ways: [
    ['s1', 's2', 'A'],
    ['s2', 's3', 'B'],
  ],
  parts: [
    lamp('sm3_lamp', 2),
    mirror('sm3_glass_a'),
    mirror('sm3_glass_b'),
    lens('sm3_lens'),
    block('sm3_salt', 'dungeon.sm3.s1', 'sm3_slab'),
    gate('sm3_slab', 'sm3_lens'),
    vent('sm3_pool_a', '_steam', {
      radius: 32,
      telegraph: 45,
      active: 12,
      period: 150,
      damage: 30,
    }),
    chest('dungeon.sm3', 'sm3_chest', { items: [{ item: 'item.salt', qty: 8 }], coin: 50 }),
    // The salt mine's drift (POW-M8-10 part A): a crossing to Ironvale's A3, the drift mouth.
    { kind: 'fixture.sm3_drift', type: 'portal', cross: { region: 'ironvale', x: 83, y: 296 } },
    // Its other end, which stands in Ironvale's drift mouth: back down to the hall's floor.
    {
      kind: 'fixture.cross_drift_ironvale',
      type: 'portal',
      cross: { region: 'saltreach', ...SALT_DRIFT_LANDING },
    },
  ],
});

// ---- sm4 Smugglers' Run: a tunnel the tide shuts, and a cart that runs on over the pit. ----
const sm4 = mini({
  n: 'sm4',
  maps: {
    t1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######t######',
      '##.........##',
      '#..k......o.#',
      '#..R......o.#',
      '###R.....s..#',
      '#w.e........#',
      '###R....~~~.#',
      '#..R....~~z.#',
      '####..X..####',
      '#############',
    ],
    t2: [
      '#############',
      '##..#####..##',
      '#...____....#',
      '#...____..c.#',
      '#.u.____....#',
      '#...____..o.#',
      '#.o.____..k.#',
      '#...____....#',
      '##.A#####..##',
      '#############',
    ],
  },
  cells: { t1: [0, 0], t2: [1, 0] },
  keys: {
    o: 'crates',
    R: 'tile.rail_v',
    k: 'spawner.sdg_saltcrab',
    c: '+chest',
    u: '+cart',
  },
  rooms: {
    t1: {
      keys: { t: '+tide_gate', w: '+winch', e: '+wagon', s: '+board' },
      extra: { reset: true },
    },
  },
  ways: [['t1', 't2', 'A']],
  parts: [
    // The winch is up a side cut with a loaded wagon across its mouth.
    gate('sm4_tide_gate', undefined, {
      tideGate: { band: 4, opensWhen: 'dry' },
      tideHold: 'fixture.sm4_winch',
    }),
    lever('sm4_winch', { latch: true }),
    block('sm4_wagon', 'dungeon.sm4.t1', 'sm4_tide_gate', {
      rolls: true,
      sprite: 'prop.dg_block_cart',
    }),
    reading('sm4_board', 'board'),
    {
      kind: 'fixture.sm4_cart',
      type: 'mover',
      sprite: 'prop.mover_plank',
      mover: {
        w: 2,
        h: 2,
        path: [
          [0, 0],
          [6, 0],
        ],
        ticksPerTile: 18,
        pauseTicks: 90,
      },
    },
    chest('dungeon.sm4', 'sm4_chest', {
      items: [
        { item: 'item.rope', qty: 3 },
        { item: 'item.salt', qty: 2 },
      ],
      coin: 70,
    }),
  ],
});

// ---- sm5 Gull Tower: gull raiders take an item and fly to the top; climb after it. ----
const sm5 = mini({
  n: 'sm5',
  maps: {
    g1: [
      '#############',
      '####..A..####',
      '##.........##',
      '#____h______#',
      '#____.______#',
      '#...........#',
      '#.k...n...k.#',
      '#...........#',
      '#.o.......o.#',
      '##.........##',
      '####..X..####',
      '#############',
    ],
    g2: [
      '#############',
      '#n..##..B..##',
      '#...##......#',
      '#...##......#',
      '#_h_##__h___#',
      '#_._##__.___#',
      '#...........#',
      '#.....k.....#',
      '#n.........n#',
      '##.........##',
      '####..A..####',
      '#############',
    ],
    g3: [
      '###########',
      '#__.n.n.__#',
      '#_...c..._#',
      '#_.......r#',
      '#_n.....n##',
      '###..B..###',
      '###########',
    ],
  },
  cells: { g1: [0, 0], g2: [1, 0], g3: [2, 0] },
  keys: { n: 'nest', o: 'crates', h: '+rung', k: 'spawner.sdg_gull_raider', c: '+chest' },
  skills: ['skill.athletics'],
  ways: [
    ['g1', 'g2', 'A', { skill: 'skill.athletics' }],
    ['g2', 'g3', 'B', { skill: 'skill.athletics' }],
  ],
  parts: [
    rung('sm5_rung'),
    chest('dungeon.sm5', 'sm5_chest', { items: [{ item: 'item.crow_feather', qty: 4 }], coin: 55 }),
  ],
});

// ---- sm6 Kelp Forest Grotto: a current that carries whoever stands in its mouth. ----
const sm6 = mini({
  n: 'sm6',
  maps: {
    k1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######t######',
      '##.........##',
      '#...........#',
      '#Y.~~~~~~...#',
      '#.u~~..v~~..#',
      '#..~~.l.~~k.#',
      '#Y.~~~~~~...#',
      '#...........#',
      '####..X..####',
      '#############',
    ],
    k2: [
      '###########',
      '##Y..c..Y##',
      '#.........#',
      '#Y~~...~~Y#',
      '#.~~~.~~~.#',
      '#....k....#',
      '##Y.....Y##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { k1: [0, 0], k2: [1, 0] },
  keys: { Y: 'kelpbed', c: '+chest' },
  rooms: {
    k1: {
      keys: {
        t: '+tide_gate',
        l: '+float',
        u: '+current_in',
        v: '+current_out',
        k: 'spawner.sdg_saltcrab',
      },
    },
    k2: { keys: { k: 'spawner.sdg_cave_shrieker' } },
  },
  ways: [['k1', 'k2', 'A']],
  parts: [
    // High water lifts the net by itself. The float lifts it at any hour.
    gate('sm6_tide_gate', undefined, {
      tideGate: { band: 4, opensWhen: 'flooded' },
      tideHold: 'fixture.sm6_float',
    }),
    lever('sm6_float', { latch: true }),
    // In from the west bank to the rock, and on from the rock to the east bank.
    gust('sm6_current_in', { dir: 2, w: 1, h: 2, crossing: { dx: 3, dy: 0 } }),
    gust('sm6_current_out', { dir: 2, w: 1, h: 2, phase: 90, crossing: { dx: 3, dy: 0 } }),
    chest('dungeon.sm6', 'sm6_chest', { items: [{ item: 'item.essence_tide', qty: 1 }], coin: 60 }),
  ],
});

// ---- sm7 Sunken Chapel: the saint has come off the altar, and brutes sleep in the pews. ----
const sm7 = mini({
  n: 'sm7',
  maps: {
    h1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######t######',
      '##.........##',
      '#u.........u#',
      '#.....p.....#',
      '#.ww.w.w.ww.#',
      '#...........#',
      '#.we.w.w.ww.#',
      '#..........z#',
      '####..X..####',
      '#############',
    ],
    h2: [
      '#############',
      '####..c..####',
      '#u.........u#',
      '#.ww.....ww.#',
      '#...b.......#',
      '#.ww.w.w.ww.#',
      '#.......b...#',
      '#.ww.w.w.ww.#',
      '#...b.......#',
      '##.........##',
      '#####.A.#####',
      '#############',
    ],
  },
  cells: { h1: [0, 0], h2: [1, 0] },
  keys: { u: 'statue', w: 'pew', b: 'spawner.sdg_barnacle_brute', c: '+chest' },
  rooms: {
    h1: { keys: { t: '+tide_gate', p: '+altar', e: '+saint' }, extra: { reset: true } },
  },
  ways: [['h1', 'h2', 'A']],
  parts: [
    gate('sm7_tide_gate', undefined, {
      tideGate: { band: 6, opensWhen: 'dry' },
      tideHold: 'fixture.sm7_altar',
    }),
    plate('sm7_altar'),
    block('sm7_saint', 'dungeon.sm7.h1', 'sm7_altar', { sprite: 'prop.dg_block_idol' }),
    chest('dungeon.sm7', 'sm7_chest', { items: [{ item: 'item.bone_shard', qty: 3 }], coin: 65 }),
  ],
});

// ---- sm8 Crab Warren: each door is a shell, and each has its crab. ----
const den = (n: 1 | 2): FixtureDef[] => [
  {
    kind: `fixture.sm8_den_${n}`,
    type: 'arena',
    arena: {
      radius: 40,
      doors: [`fixture.sm8_shell_${n}`],
      waves: [{ creature: 'creature.saltcrab', count: 1 }],
    },
  },
  gate(`sm8_shell_${n}`),
];
const sm8 = mini({
  n: 'sm8',
  mouth: LOOKS.burrow,
  maps: {
    w1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#K....q....K#',
      '#...........#',
      '#..#.....#..#',
      '#.##..k..##.#',
      '#K.........K#',
      '####..X..####',
      '#############',
    ],
    w2: [
      '#############',
      '#.B.#########',
      '#...#########',
      '##g###....###',
      '#...###....##',
      '#.q......K..#',
      '#....##.....#',
      '#K..####..k.#',
      '######......#',
      '######.A.####',
      '#############',
    ],
    w3: [
      '###########',
      '##m..c..m##',
      '#.........#',
      '#~~..k..~~#',
      '#~~.....~~#',
      '#K.......K#',
      '##..B....##',
      '###########',
    ],
  },
  cells: { w1: [0, 0], w2: [1, 0], w3: [2, 0] },
  keys: { K: 'corals', m: 'eggs', k: 'spawner.sdg_saltcrab', c: '+chest' },
  rooms: {
    w1: { keys: { q: '+den_1', g: '+shell_1' } },
    w2: { keys: { q: '+den_2', g: '+shell_2' } },
  },
  ways: [
    ['w1', 'w2', 'A'],
    ['w2', 'w3', 'B'],
  ],
  parts: [
    ...den(1),
    ...den(2),
    chest('dungeon.sm8', 'sm8_chest', {
      items: [
        { item: 'item.salt', qty: 4 },
        { item: 'item.bone_shard', qty: 2 },
      ],
      coin: 60,
    }),
  ],
});

// ---- sm9 Customs House Vault: three duty bells, and a tally that says which was paid first. ----
const sm9 = mini({
  n: 'sm9',
  maps: {
    v1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '#T.........T#',
      '#.a...s...b.#',
      '#.S.......O.#',
      '#...........#',
      '#...DDDDD...#',
      '#.L..Rd...L.#',
      '#...........#',
      '####..X..####',
      '#############',
    ],
    v2: [
      '###########',
      '#T.O.c.S.T#',
      '#.........#',
      '#O.......O#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { v1: [0, 0], v2: [1, 0] },
  keys: { T: 'shelf', S: 'sacks', O: 'casks', D: 'desk', R: 'crates', L: '+ledger', c: '+chest' },
  rooms: {
    v1: {
      keys: { a: '+bell_1', b: '+bell_2', d: '+bell_3', s: '+tally', g: '+vault_gate' },
    },
  },
  ways: [['v1', 'v2', 'A']],
  parts: [
    // By the salt sacks, by the oil casks, by the silver crates.
    ...[1, 2, 3].map((n) =>
      bell(`sm9_bell_${n}`, 'customs', [2, 3, 1].indexOf(n) + 1, { sprite: 'prop.dg_bell' }),
    ),
    tablet('sm9_ledger'),
    reading('sm9_tally', 'board'),
    gate('sm9_vault_gate', 'sm9_bell_1'),
    chest('dungeon.sm9', 'sm9_chest', { items: [{ item: 'item.sail_canvas', qty: 3 }], coin: 120 }),
  ],
});

// ---- sm10 The Bell Buoy: boat only. A cask on the leak, and the hold below pumps itself dry. ----
const sm10 = mini({
  n: 'sm10',
  mouth: LOOKS.hold,
  maps: {
    b1: [
      '###########',
      '####.A.####',
      '###.....###',
      '##..Bb...##',
      '#......e..#',
      '#p........#',
      '#...k..o..#',
      '##.......##',
      '###z....###',
      '####.X.####',
      '###########',
    ],
    b2: [
      '###########',
      '###N...N###',
      '##.......##',
      '#f........#',
      '#....c....#',
      '#.........#',
      '#...k.....#',
      '##.......##',
      '###.....###',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [0, 0], b2: [1, 0] },
  keys: { o: 'engine', N: 'anchor', B: 'bellwreck', c: '+chest' },
  rooms: {
    b1: {
      keys: { b: '+bell', e: '+cask', p: '+leak', k: 'spawner.sdg_saltcrab' },
      extra: { reset: true },
    },
    b2: { keys: { f: '+hold', k: 'spawner.sdg_cave_shrieker' } },
  },
  ways: [['b1', 'b2', 'A']],
  parts: [
    reading('sm10_bell', 'stone'),
    cart('sm10_cask', 'dungeon.sm10.b1', 'sm10_leak'),
    plate('sm10_leak'),
    // Over the chest until the leak is stopped.
    flood('sm10_hold', 'sm10_leak', 'low', 9, 3),
    chest('dungeon.sm10', 'sm10_chest', {
      items: [
        { item: 'item.essence_tide', qty: 1 },
        { item: 'item.rope', qty: 2 },
      ],
      coin: 90,
    }),
  ],
});

// ---- sm11 Hermit's Sea Cave: two mouths. At any height of the tide, one of them is open. ----
const sm11 = mini({
  n: 'sm11',
  maps: {
    e1: [
      '#############',
      '#.A.#####.D.#',
      '#...#####...#',
      '##t#######h##',
      '#...........#',
      '#.........B.#',
      '#.n.~~~~~.n.#',
      '#...~~~~~...#',
      '#.k.........#',
      '##.........##',
      '####..X..####',
      '#############',
    ],
    e2: [
      '#############',
      '##b.t.c.....#',
      '#...........#',
      '#...~~~~~...#',
      '#...~~~~~k..#',
      '#...........#',
      '##.A.###.D.##',
      '#############',
    ],
  },
  cells: { e1: [0, 0], e2: [1, 0] },
  keys: { B: 'bunk', b: 'bookcase', t: 'table', c: '+chest' },
  rooms: {
    e1: {
      keys: { n: '+notes', t: '+tide_gate', h: '+high_gate', k: 'spawner.sdg_saltcrab' },
    },
    e2: { keys: { k: 'spawner.sdg_cave_shrieker' } },
  },
  ways: [
    ['e1', 'e2', 'A'],
    ['e1', 'e2', 'D'],
  ],
  parts: [
    tablet('sm11_notes'),
    // The low mouth while the water is out, the high one while it is in.
    gate('sm11_tide_gate', undefined, { tideGate: { band: 5, opensWhen: 'dry' } }),
    gate('sm11_high_gate', undefined, { tideGate: { band: 5, opensWhen: 'flooded' } }),
    chest('dungeon.sm11', 'sm11_chest', {
      items: [{ item: 'item.essence_tide', qty: 1 }],
      coin: 60,
    }),
  ],
});

// ---- sm12 Goat Path Lookout: a watch hut in the wind; the key to the goat path's last rest point. ----
/** Set by the lookout's chest: the keepers' door at the goat path's top (the Wyrmstair's keepers' room). */
export const GOAT_LOOKOUT_FLAG = 'saltreach.goat_lookout_key';
const sm12 = mini({
  n: 'sm12',
  maps: {
    l1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '#______h____#',
      '#______.____#',
      '##.........##',
      '#..k........#',
      '#.B.........#',
      '#...F.....s.#',
      '##.........##',
      '####..X..####',
      '#############',
    ],
    // A stone keeps the wind off whoever walks behind it, and it is what the plate wants.
    l2: [
      '#############',
      '######.c#####',
      '######..#####',
      '#######g#####',
      '##...wp....##',
      '#####...#####',
      '#####...#####',
      '#####...#####',
      '#####...#####',
      '##.........##',
      '#..k..e.....#',
      '#..........z#',
      '####..A..####',
      '#############',
    ],
  },
  cells: { l1: [0, 0], l2: [1, 0] },
  keys: {
    h: '+rung',
    B: 'bunk',
    F: 'brazier',
    s: '+board',
    k: 'spawner.sdg_gull_raider',
    c: '+chest',
  },
  rooms: {
    l2: {
      keys: { w: '+wind', p: '+plate', g: '+gate', e: '+stone' },
      extra: { reset: true },
    },
  },
  skills: ['skill.athletics'],
  ways: [['l1', 'l2', 'A', { skill: 'skill.athletics' }]],
  parts: [
    rung('sm12_rung'),
    reading('sm12_board', 'board'),
    gust('sm12_wind', { dir: 4, w: 3, h: 6 }),
    block('sm12_stone', 'dungeon.sm12.l2', 'sm12_gate', { shelter: true }),
    plate('sm12_plate'),
    gate('sm12_gate', 'sm12_plate'),
    chest(
      'dungeon.sm12',
      'sm12_chest',
      { items: [{ item: 'item.rope', qty: 2 }], coin: 50 },
      { setsFlag: GOAT_LOOKOUT_FLAG },
    ),
  ],
});

/** Saltreach's twelve mini-dungeons. */
export const SR_MINIS = [sm1, sm2, sm3, sm4, sm5, sm6, sm7, sm8, sm9, sm10, sm11, sm12] as const;
