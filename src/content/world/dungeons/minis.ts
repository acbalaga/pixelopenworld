/**
 * Dawnmeadow's mini-dungeons (POW-M4-11, regions/01-dawnmeadow section 8): five to ten minutes each,
 * two or three small rooms, one idea. Rooms are 16 tile cells packed four to a chunk in the rock
 * under chunk columns 7 and 8, below the sea. Each has a mouth in the open world, an exit back to
 * it and a chest. Redrawn as places of their own in POW-M8-12.
 */
import { MINI_CELL, miniMaker } from './miniKit';
import { MOUTHS } from './mouths';
import {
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
  tablet,
  target,
  thrower,
  vent,
  waylight,
} from './parts';
import { WAYS_WEST } from './west';
import { UNDERCROFT, UNDERCROFT_STAIRS } from '../undercroftStairs';

export { MINI_CELL };
/** The Undercroft's stair behind the Inn Cellar. */
const INN_STAIR = UNDERCROFT_STAIRS[0]!;
export const MINI_ORIGIN = { x: 7 * 32, y: 12 * 32 } as const;

const mini = miniMaker({
  id: 'dawnmeadow',
  origin: () => MINI_ORIGIN,
  mouth: (n) => {
    const m = MOUTHS[n];
    if (!m) throw new Error(`no mouth for ${n}`);
    return m.portal;
  },
});

// ---- m1 Inn Cellar: a grain rat swarm, and barrels that roll until a rack stops them. ----
const m1 = mini({
  n: 'm1',
  maps: {
    c1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######h######',
      '######g######',
      '##..o......##',
      '#p..........#',
      '#.......b..t#',
      '#.k.........#',
      '#...a....k..#',
      '#..........q#',
      '##z.....o..##',
      '#####.X.#####',
      '#############',
    ],
    c2: [
      '###########',
      '#ss..S..oo#',
      '#s.......o#',
      '#..m...c..#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { o: 'casks', s: 'sacks', t: 'shelf' },
  rooms: {
    c1: {
      keys: {
        a: '+blk_a',
        b: '+blk_b',
        p: '+plate_a',
        q: '+plate_b',
        g: '+gate_a',
        h: '+gate_b',
        k: 'spawner.dgp_grain_rat',
      },
      extra: { reset: true },
    },
    c2: {
      keys: {
        m: 'fixture.chest_manual_road_songs',
        c: '+chest',
        S: 'fixture.cross_uc_dawnmeadow_dawnmeadow',
      },
    },
  },
  ways: [['c1', 'c2', 'A']],
  parts: [
    cart('m1_blk_a', 'dungeon.m1.c1', 'm1_gate_a'),
    cart('m1_blk_b', 'dungeon.m1.c1', 'm1_gate_b'),
    plate('m1_plate_a'),
    plate('m1_plate_b'),
    gate('m1_gate_a', 'm1_plate_a'),
    gate('m1_gate_b', 'm1_plate_b'),
    chest('dungeon.m1', 'm1_chest', { items: [{ item: 'item.dish_bread', qty: 2 }], coin: 25 }),
    // The third cellar has no floor in one corner, and a stair where the floor was (POW-M9-09).
    {
      kind: 'fixture.cross_uc_dawnmeadow_dawnmeadow',
      type: 'portal',
      sprite: 'prop.uc_stair_down',
      flat: true,
      cross: { region: UNDERCROFT, ...INN_STAIR.down },
    },
  ],
});

// ---- m2 Badger Sett: burrows, a sleeping sett mother and a tunnel round her, and the back door west. ----
const m2 = mini({
  n: 'm2',
  maps: {
    s1: [
      '#############',
      '##.A.########',
      '##...####..##',
      '###.####....#',
      '#....##...k.#',
      '#.....#..####',
      '##.j.......##',
      '####....##..#',
      '##....###...#',
      '#...###.....#',
      '#..####.X.###',
      '#############',
    ],
    s2: [
      '#############',
      '####.B.######',
      '##.....#..###',
      '#..###....c.#',
      '#.##....##..#',
      '#.#......##.#',
      '#.#..m....#.#',
      '#.##.....##.#',
      '#..##...##..#',
      '##..#...#..##',
      '###.......###',
      '#####.A.#####',
      '#############',
    ],
    s3: [
      '###########',
      '#..##..n..#',
      '#T.......n#',
      '#..##.r...#',
      '####.....##',
      '####.B.####',
      '###########',
    ],
  },
  cells: { s1: [2, 0], s2: [3, 0], s3: [3, 1] },
  keys: {
    k: 'spawner.dg_burrow_mole',
    j: 'spawner.dgp_burrow_mole',
    m: 'spawner.dg_bramble_boar',
    c: '+chest',
    n: 'nest',
    // The badger tunnels: the back door, straight into Whisperwood (POW-M8-35).
    T: 'fixture.cross_sett_dawnmeadow',
  },
  skills: ['skill.stealth'],
  minutes: 10,
  ways: [
    ['s1', 's2', 'A'],
    // Past the sleeping mother: the long way round on quiet feet, or a fight.
    ['s2', 's3', 'B', { skill: 'skill.stealth' }],
  ],
  parts: [
    ...WAYS_WEST.sett.fixtures,
    chest('dungeon.m2', 'm2_chest', { items: [{ item: 'item.herbed_skewer', qty: 1 }], coin: 30 }),
  ],
});

// ---- m3 Old Watchtower: three floors, a crossbow trap, and the watch's own crossbow to turn on it. ----
const m3 = mini({
  n: 'm3',
  maps: {
    f1: [
      '#############',
      '###.A.....###',
      '##.........##',
      '#..k.....t..#',
      '#...........#',
      '#....###....#',
      '#....###....#',
      '#....###....#',
      '#........k..#',
      '#.t.........#',
      '##.........##',
      '###...X...###',
      '#############',
    ],
    f2: [
      '#############',
      '##.B.###..###',
      '##...###.T.##',
      '###g####...##',
      '##.........##',
      '#...s.......#',
      '#........e..#',
      '#....v......#',
      '#.........k.#',
      '#........n..#',
      '##.........##',
      '###..z.A..###',
      '#############',
    ],
    f3: [
      '###########',
      '##.......##',
      '#..c...d..#',
      '#.........#',
      '#t......r.#',
      '##..B....##',
      '###########',
    ],
  },
  cells: { f1: [0, 1], f2: [0, 2], f3: [0, 3] },
  keys: { k: 'spawner.dg_thornling_scout', t: 'crates', d: 'desk', c: '+chest' },
  rooms: {
    f2: {
      keys: {
        T: '+target',
        g: '+gate',
        e: '+crate',
        n: '+crossbow',
        // A crossbow trap across the stair: it hurts whatever stands in its line, creatures too.
        v: '+bolt',
        s: 'spawner.dgp_hedge_sparrow',
      },
      extra: { reset: true },
    },
  },
  ways: [
    ['f1', 'f2', 'A'],
    ['f2', 'f3', 'B'],
  ],
  parts: [
    vent('m3_bolt', '_bolt', {
      radius: 30,
      telegraph: 40,
      active: 6,
      period: 120,
      damage: 35,
      all: true,
    }),
    thrower('m3_crossbow', 0),
    target('m3_target'),
    block('m3_crate', 'dungeon.m3.f2', 'm3_gate'),
    gate('m3_gate', 'm3_target'),
    chest('dungeon.m3', 'm3_chest', { items: [{ item: 'item.copper_ingot', qty: 2 }], coin: 35 }),
  ],
});

// ---- m4 Smugglers' Cove: a cave that floods twice a day, and a winch that holds the net up for good. ----
const m4 = mini({
  n: 'm4',
  maps: {
    cv1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######t######',
      '##.........##',
      '#..k......o.#',
      '#~~~~...~~~~#',
      '#~~~~~.~~~~~#',
      '#~~~~...~~~~#',
      '#w.#.......s#',
      '#..e........#',
      '##.#.....z.##',
      '#####.X.#####',
      '#############',
    ],
    cv2: [
      '###########',
      '##.......##',
      '#..o.c.o..#',
      '#~~.....~~#',
      '#~~~...~~~#',
      '#~~..l..~~#',
      '#......k..#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { cv1: [0, 5], cv2: [1, 5] },
  keys: { o: 'crates', l: 'spawner.dg_marsh_leech', c: '+chest' },
  rooms: {
    cv1: {
      keys: {
        t: '+tide_gate',
        w: '+winch',
        e: '+crate',
        s: '+board',
        k: 'spawner.dgp_reed_crab',
      },
      extra: { reset: true },
    },
    cv2: { keys: { k: 'spawner.dg_reed_crab' } },
  },
  ways: [['cv1', 'cv2', 'A']],
  parts: [
    gate('m4_tide_gate', undefined, { tide: 'low', tideHold: 'fixture.m4_winch' }),
    lever('m4_winch', { latch: true }),
    block('m4_crate', 'dungeon.m4.cv1', 'm4_tide_gate'),
    reading('m4_board', 'board'),
    chest('dungeon.m4', 'm4_chest', { items: [{ item: 'item.fish_river', qty: 2 }], coin: 40 }),
  ],
});

// ---- m5 Drowned Chapel Crypt: dark, with the bones of the parish in it, and a coffin off its slab. ----
const m5 = mini({
  n: 'm5',
  maps: {
    k1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#..p.....u..#',
      '#...w...w...#',
      '#.b.......b.#',
      '#...w.e.w...#',
      '#...........#',
      '#.l.......z.#',
      '#####.X.#####',
      '#############',
    ],
    k2: [
      '###########',
      '#u...t...u#',
      '#....c....#',
      '#..b...b..#',
      '#.q.....q.#',
      '#.........#',
      '#.q.....q.#',
      '#....m....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { k1: [1, 1], k2: [1, 2] },
  keys: { b: 'spawner.dg_barrow_bones', u: 'statue', w: 'pew', q: 'coffin' },
  rooms: {
    k1: {
      keys: { p: '+slab', g: '+gate', e: '+coffin', l: '+candle_a' },
      extra: { dark: true, reset: true },
    },
    k2: {
      // A fragment slot, empty (DM-F05). Lore arrives in M10.
      keys: { t: 'marker.fragment.dm_f05', c: '+chest', m: '+candle_b' },
      extra: { dark: true },
    },
  },
  ways: [['k1', 'k2', 'A']],
  parts: [
    waylight('m5_candle_a'),
    waylight('m5_candle_b'),
    block('m5_coffin', 'dungeon.m5.k1', 'm5_gate'),
    plate('m5_slab'),
    gate('m5_gate', 'm5_slab'),
    chest('dungeon.m5', 'm5_chest', { items: [{ item: 'item.dish_bread', qty: 1 }], coin: 45 }),
  ],
});

// ---- m6 Fox Hollow: a maze of dens. Three holes, and the one with a nest by it is the short way home. ----
const m6 = mini({
  n: 'm6',
  maps: {
    h1: [
      '#############',
      '#.A.##.D.##B#',
      '#n..##...##.#',
      '##.####.###.#',
      '##....#.....#',
      '####..#..##.#',
      '#.....##.##.#',
      '#.##.....#..#',
      '#..###.###.##',
      '##....x....##',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    h2: [
      '#############',
      '#.C.####....#',
      '#...###..##.#',
      '##.###..###.#',
      '#...#..####.#',
      '#.x....###..#',
      '#..######..##',
      '#.########.##',
      '#...###....##',
      '#.f.##..##.##',
      '#...#...##.##',
      '#.A.##.D.#.B#',
      '#############',
    ],
    h3: [
      '###########',
      '##..n....##',
      '#...c...n.#',
      '#.n.......#',
      '##..x....##',
      '###..C..###',
      '###########',
    ],
  },
  cells: { h1: [2, 1], h2: [2, 2], h3: [2, 3] },
  keys: { x: 'spawner.dg_fox', n: 'nest', f: 'nest', c: '+chest' },
  ways: [
    ['h1', 'h2', 'A'],
    ['h1', 'h2', 'D'],
    ['h1', 'h2', 'B'],
    ['h2', 'h3', 'C'],
  ],
  parts: [
    chest('dungeon.m6', 'm6_chest', { items: [{ item: 'item.raw_meat', qty: 2 }], coin: 30 }),
  ],
});

// ---- m7 The Sinkhole: two drops and a rope. ----
const m7 = mini({
  n: 'm7',
  maps: {
    p1: [
      '#############',
      '###.......###',
      '##..k......##',
      '#...........#',
      '#...____....#',
      '#..__D__...Z#',
      '#..__.__....#',
      '#...........#',
      '##....f....##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    p2: [
      '#############',
      '####.....####',
      '##...D...k.##',
      '#..........f#',
      '#...~~~.....#',
      '#..~~~~~....#',
      '#...~~~_____#',
      '##.....__E__#',
      '##.....__.__#',
      '###........##',
      '#############',
    ],
    p3: [
      '#############',
      '####.....####',
      '##...E.....##',
      '#..........c#',
      '#..~~~......#',
      '#.~~~~~..k..#',
      '#..~~~......#',
      '##........f##',
      '#Z.......####',
      '#############',
    ],
  },
  cells: { p1: [3, 2], p2: [3, 3], p3: [3, 4] },
  keys: { f: 'fallenstone', c: '+chest' },
  rooms: {
    p1: { keys: { k: 'spawner.dg_burrow_mole' } },
    p2: { keys: { k: 'spawner.dgp_rubblet' } },
    p3: { keys: { k: 'spawner.dg_rubblet' } },
  },
  ways: [
    ['p1', 'p2', 'D', { kind: 'oneWay' }],
    ['p2', 'p3', 'E', { kind: 'oneWay' }],
    // A rope, found at the bottom, that goes back up to the first room's ledge.
    ['p3', 'p1', 'Z', { kind: 'shortcut' }],
  ],
  parts: [chest('dungeon.m7', 'm7_chest', { items: [{ item: 'item.coal', qty: 3 }], coin: 30 })],
});

// ---- m8 Abandoned Kiln: vents that burst on a cycle, and a damper behind the pots that chokes them. ----
const m8 = mini({
  n: 'm8',
  maps: {
    kn1: [
      '#############',
      '##.A.########',
      '##...###...##',
      '#...v.##.d..#',
      '#......#....#',
      '#..k...###e##',
      '#....v......#',
      '#...........#',
      '##.v.....s..#',
      '#.....K....z#',
      '#..........##',
      '#####.X.#####',
      '#############',
    ],
    kn2: [
      '#############',
      '##..K...K..##',
      '#.....v....c#',
      '#..v.....v..#',
      '#...........#',
      '#....v.k....#',
      '#..v.....v..#',
      '#s..........#',
      '##.........##',
      '###.A.#######',
      '#############',
    ],
  },
  cells: { kn1: [3, 5], kn2: [0, 6] },
  keys: { v: '+vent', K: 'kiln', s: 'shelf', c: '+chest' },
  rooms: {
    kn1: {
      keys: { d: '+damper', e: '+pots', k: 'spawner.dg_rubblet' },
      extra: { reset: true },
    },
    kn2: { keys: { k: 'spawner.dgp_rubblet' } },
  },
  ways: [['kn1', 'kn2', 'A']],
  parts: [
    vent('m8_vent', '', {
      radius: 36,
      telegraph: 45,
      active: 12,
      period: 150,
      damage: 40,
      damper: 'fixture.m8_damper',
    }),
    lever('m8_damper', { latch: true }),
    block('m8_pots', 'dungeon.m8.kn1', 'm8_damper'),
    chest('dungeon.m8', 'm8_chest', { items: [{ item: 'item.coal', qty: 4 }], coin: 40 }),
  ],
});

// ---- m9 Hermit's Well: rings going down, a hermit's notes on the way, and water between you and the last. ----
const m9 = mini({
  n: 'm9',
  maps: {
    w1: [
      '#############',
      '####.....####',
      '##.........##',
      '#....___....#',
      '#.n._____...#',
      '#..._____.w.#',
      '#..._____...#',
      '#....___....#',
      '##.........##',
      '###.A...X.###',
      '#############',
    ],
    w2: [
      '#############',
      '####.B...####',
      '##.........##',
      '#n..#####...#',
      '#..##___##..#',
      '#..#_____#..#',
      '#..##___##.w#',
      '#...#####m..#',
      '##.........##',
      '###.A.....###',
      '#############',
    ],
    w3: [
      '###########',
      '###..c..###',
      '##.n...t.##',
      '#.........#',
      '#~~~a..~~~#',
      '#~~~...~~~#',
      '#~~~...~~~#',
      '#.........#',
      '#.o.....h.#',
      '###..B..###',
      '###########',
    ],
  },
  cells: { w1: [1, 6], w2: [2, 6], w3: [3, 6] },
  keys: { w: 'spawner.dg_moor_wisp', o: 'bookcase' },
  rooms: {
    w1: { keys: { n: '+note_a' } },
    w2: { keys: { n: '+note_b', m: '+note_c' } },
    // A fragment slot, empty (DM-F13). Lore arrives in M10.
    w3: {
      keys: {
        t: 'marker.fragment.dm_f13',
        n: '+note_d',
        c: '+chest',
        h: '+wheel',
        a: '+race',
      },
    },
  },
  minutes: 10,
  ways: [
    ['w1', 'w2', 'A'],
    ['w2', 'w3', 'B'],
  ],
  parts: [
    ...['a', 'b', 'c', 'd'].map((k) => tablet(`m9_note_${k}`)),
    lever('m9_wheel'),
    flood('m9_race', 'm9_wheel', 'low', 3, 3),
    chest('dungeon.m9', 'm9_chest', { items: [{ item: 'item.herbed_skewer', qty: 2 }], coin: 45 }),
  ],
});

// ---- m10 Shepherd's Barrow: a slab that stands open while its plate remembers a foot, and an urn. ----
const m10 = mini({
  n: 'm10',
  maps: {
    b1: [
      '#############',
      '#####.A.#####',
      '######p######',
      '######.######',
      '######g######',
      '##.........##',
      '#..u.....u..#',
      '#...........#',
      '#..u.k...u..#',
      '#...........#',
      '#p.........q#',
      '##.........##',
      '#####.X.#####',
      '#############',
    ],
    b2: [
      '###########',
      '##u..t..u##',
      '#.........#',
      '#....n....#',
      '#.u.....u.#',
      '#..q...q..#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [1, 3], b2: [0, 4] },
  keys: {
    u: 'statue',
    q: 'coffin',
    k: 'spawner.dg_barrow_bones',
    p: '+plate',
    g: '+slab',
    // The urn. Taking what is in it wakes what lies with it.
    n: '+urn',
    t: 'marker.fragment.dm_f06',
  },
  ways: [['b1', 'b2', 'A']],
  parts: [
    // One plate across the room, and one inside, so the slab never shuts anyone in.
    plate('m10_plate', ['avatar', 'block']),
    gate('m10_slab', 'm10_plate', { holdTicks: 240 }),
    chest(
      'dungeon.m10',
      'm10_urn',
      { items: [{ item: 'item.copper_ingot', qty: 2 }], coin: 50 },
      { wakes: { creature: 'creature.barrow_bones', count: 2 } },
    ),
  ],
});

// ---- m11 Hive Hill: wasps, and a channel of honey with a plug to pull. ----
const m11 = mini({
  n: 'm11',
  maps: {
    v1: [
      '#############',
      '#####.A.#####',
      '##.........##',
      '#..b.....k..#',
      '#f..........#',
      '#...........#',
      '#...........#',
      '#..k........#',
      '#.b......b..#',
      '#~~........h#',
      '##~.........#',
      '#####.X.#####',
      '#############',
    ],
    v2: [
      '###########',
      '##..b..~~##',
      '#.b....~~~#',
      '#....c...~#',
      '#.........#',
      '#~..k...b.#',
      '#~~......##',
      '##~~.A.####',
      '###########',
    ],
  },
  cells: { v1: [1, 4], v2: [2, 4] },
  keys: { b: 'hivelump', k: 'spawner.dgp_thistle_wasp', h: '+plug', f: '+honey', c: '+chest' },
  rooms: { v1: { pool: 'honey' }, v2: { pool: 'honey' } },
  ways: [['v1', 'v2', 'A']],
  parts: [
    lever('m11_plug'),
    flood('m11_honey', 'm11_plug', 'low', 11, 2, 'honey'),
    chest('dungeon.m11', 'm11_chest', { items: [{ item: 'item.honey_cake', qty: 2 }], coin: 25 }),
  ],
});

// ---- m12 Lamp Tower: dark until the wick is lit, and then the great lamp has to be aimed. ----
const m12 = mini({
  n: 'm12',
  maps: {
    l1: [
      '#############',
      '###.A.....###',
      '##.........##',
      '#..O.....O..#',
      '#.k.........#',
      '#.....e.....#',
      '#...........#',
      '#..O.....O..#',
      '##.b.....b.##',
      '###...X...###',
      '#############',
    ],
    l2: [
      '#############',
      '###...c...###',
      '##.........##',
      '######g######',
      '##.........##',
      '#...........#',
      '#s..f..m....#',
      '#...........#',
      '#.k.........#',
      '#.w.......z.#',
      '##.....n...##',
      '###.A.....###',
      '#############',
    ],
  },
  cells: { l1: [0, 7], l2: [1, 7] },
  keys: { b: 'barrel' },
  rooms: {
    l1: { keys: { e: 'engine', k: 'spawner.dg_crag_hawk' } },
    l2: {
      keys: {
        c: '+chest',
        g: '+shutter',
        s: '+lamp',
        f: '+crate',
        m: '+mirror',
        w: '+wick',
        n: '+lens',
        k: 'spawner.dg_thornling_scout',
      },
      extra: { dark: true, reset: true },
    },
  },
  ways: [['l1', 'l2', 'A']],
  parts: [
    waylight('m12_wick'),
    lamp('m12_lamp', 2, 'm12_wick'),
    mirror('m12_mirror'),
    lens('m12_lens'),
    block('m12_crate', 'dungeon.m12.l2', 'm12_shutter'),
    gate('m12_shutter', 'm12_lens'),
    chest('dungeon.m12', 'm12_chest', { items: [{ item: 'item.lantern_oil', qty: 2 }], coin: 40 }),
  ],
});

/** Dawnmeadow's twelve. */
export const MINIS = [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12] as const;
