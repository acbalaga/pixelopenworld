/**
 * Whisperwood's mini-dungeons (POW-M8-03 part B, regions/02-whisperwood section 8): five to ten
 * minutes each, two or three small rooms, one idea. Rooms are 16 tile cells packed four to a chunk
 * in the rock under the region (chunk rows 14 and 15, columns 7 to 11). Each has a mouth in the open
 * world, an exit back to it and a chest. Built with `defineDungeon`, as Dawnmeadow's are.
 *
 * Redrawn as places of their own in POW-M8-12.
 */
import { miniMaker } from './miniKit';
import {
  basket,
  bell,
  block,
  chest,
  flood,
  gate,
  lever,
  plate,
  reading,
  rung,
  skilled,
  tablet,
  torch,
  vent,
  waylight,
} from './parts';

export const WW_MINI_CELL = 16;
export const WW_MINI_ORIGIN = { x: 7 * 32, y: 14 * 32 } as const;

/**
 * Where each mini-dungeon opens in the world: the stamp that marks it and its top left. The portal
 * is the stamp's bottom middle. Found once on the baked map (open ground with a free ring) and kept
 * as data. The cellar's hatch has no stamp: it is in the inn yard, inside Mossgate's own stamp.
 */
export const WW_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  wm1: { x: 178, y: 218 },
  wm2: { stamp: 'dg_mouth_arch', x: 78, y: 189 },
  wm3: { stamp: 'dg_mouth_tower', x: 49, y: 48 },
  wm4: { stamp: 'dg_mouth_arch', x: 128, y: 117 },
  wm5: { stamp: 'dg_mouth_hatch', x: 228, y: 276 },
  wm6: { stamp: 'dg_mouth_arch', x: 47, y: 214 },
  wm7: { stamp: 'dg_mouth_arch', x: 340, y: 181 },
  wm8: { stamp: 'dg_mouth_arch', x: 150, y: 330 },
  wm9: { stamp: 'dg_mouth_hatch', x: 300, y: 57 },
  wm10: { stamp: 'dg_mouth_tomb', x: 110, y: 300 },
  wm11: { stamp: 'dg_mouth_arch', x: 245, y: 41 },
  wm12: { stamp: 'dg_mouth_tower', x: 141, y: 52 },
};

/** The portal of a mouth: the open middle of the stamp's bottom row. */
export const wwMouthPortal = (n: string): { x: number; y: number } => {
  const m = WW_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({ id: 'whisperwood', origin: () => WW_MINI_ORIGIN, mouth: wwMouthPortal });

// ---- wm1 Lantern Hollow Cellar: squirrels have the inn's stores, and the roots have the doors. ----
const wm1 = mini({
  n: 'wm1',
  maps: {
    c1: [
      '#############',
      '####..A..####',
      '######.######',
      '######h######',
      '##.........##',
      '#.o.....k.o.#',
      '#...........#',
      '###g#####.###',
      '#....##.....#',
      '#.m..##...l.#',
      '#o..o##.....#',
      '#######..X.##',
      '#############',
    ],
    c2: [
      '###########',
      '##o.....t##',
      '#...n.n..t#',
      '#....c....#',
      '#.k.....k.#',
      '##..k....##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { o: 'casks', t: 'shelf', n: 'nest', k: 'spawner.wdg_nutcache_squirrel', c: '+chest' },
  rooms: { c1: { keys: { l: '+root_a', g: '+gate_a', m: '+root_b', h: '+gate_b' } } },
  ways: [['c1', 'c2', 'A']],
  parts: [
    // The near knot frees the side store, and the knot in there frees the way down.
    lever('wm1_root_a', { latch: true }),
    gate('wm1_gate_a', 'wm1_root_a'),
    lever('wm1_root_b', { latch: true }),
    gate('wm1_gate_b', 'wm1_root_b'),
    chest('dungeon.wm1', 'wm1_chest', { items: [{ item: 'item.honey_cake', qty: 2 }], coin: 40 }),
  ],
});

// ---- wm2 Sawpit Tunnels: a roof that comes down, until a log stands under it. ----
const wm2 = mini({
  n: 'wm2',
  maps: {
    p1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###T..v..T###',
      '###.v...v.###',
      '###...v...###',
      '##.........##',
      '#..T.....T..#',
      '#...........#',
      '#.p..K..e...#',
      '#.........z.#',
      '##....X....##',
      '#############',
    ],
    p2: [
      '#############',
      '#..y..#...T.#',
      '#.....#..c..#',
      '#.T.T.#.....#',
      '###g###..v..#',
      '#...........#',
      '#....b.v..k.#',
      '#.T.......T.#',
      '##.........##',
      '###...A...###',
      '#############',
    ],
  },
  cells: { p1: [2, 0], p2: [3, 0] },
  keys: { T: 'prop', K: 'stump', v: '+rubble', c: '+chest', k: 'spawner.wdg_root_weasel' },
  rooms: {
    p1: { keys: { p: '+notch', e: '+log' }, extra: { reset: true } },
    p2: { keys: { b: '+prop', g: '+gate', y: '+chest_side' } },
  },
  ways: [['p1', 'p2', 'A']],
  parts: [
    vent('wm2_rubble', '', {
      radius: 32,
      telegraph: 45,
      active: 12,
      period: 150,
      damage: 45,
      damper: 'fixture.wm2_notch',
    }),
    plate('wm2_notch'),
    block('wm2_log', 'dungeon.wm2.p1', 'wm2_notch'),
    // A side gallery a carpenter can shore up.
    skilled('wm2_prop', 'woodworking', 15),
    gate('wm2_gate', 'wm2_prop'),
    chest('dungeon.wm2', 'wm2_chest', { items: [{ item: 'item.ash_plank', qty: 3 }], coin: 35 }),
    chest('dungeon.wm2', 'wm2_chest_side', {
      items: [{ item: 'item.ash_plank', qty: 4 }],
      coin: 30,
    }),
  ],
});

// ---- wm3 Owl Tower: the floors have fallen through, and the ways over are drawn up. ----
const wm3 = mini({
  n: 'wm3',
  maps: {
    f1: [
      '#############',
      '###.A.....###',
      '##.........##',
      '#....___..n.#',
      '#..._____...#',
      '#...__O__...#',
      '#.n._____...#',
      '#....___....#',
      '##.........##',
      '###...X...###',
      '#############',
    ],
    f2: [
      '#############',
      '##.B.#.....##',
      '#....#..b...#',
      '#..n.#.....n#',
      '#....#......#',
      '#__h_____g__#',
      '#__._____.__#',
      '#...........#',
      '#.a......k..#',
      '##....n....##',
      '####A......##',
      '#############',
    ],
    f3: [
      '###########',
      '##n.....n##',
      '#....c....#',
      '#__.....__#',
      '#__.....r_#',
      '##..B....##',
      '###########',
    ],
  },
  cells: { f1: [4, 0], f2: [5, 0], f3: [6, 0] },
  keys: { n: 'nest', c: '+chest', k: 'spawner.wdg_hollow_owl' },
  rooms: { f2: { keys: { a: '+chain_a', g: '+bridge_a', b: '+chain_b', h: '+bridge_b' } } },
  ways: [
    ['f1', 'f2', 'A'],
    ['f2', 'f3', 'B'],
  ],
  parts: [
    // The first chain lets down the far bridge. The second hangs over there, for the near one.
    lever('wm3_chain_a', { latch: true }),
    gate('wm3_bridge_a', 'wm3_chain_a'),
    lever('wm3_chain_b', { latch: true }),
    gate('wm3_bridge_b', 'wm3_chain_b'),
    chest('dungeon.wm3', 'wm3_chest', { items: [{ item: 'item.crow_feather', qty: 4 }], coin: 45 }),
  ],
});

// ---- wm4 Sunken Boathouse: a raft out to the wheel, and a dry slip to walk back on. ----
const wm4 = mini({
  n: 'wm4',
  maps: {
    b1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##...k.....##',
      '#~~~~s..~~w.#',
      '#~~~~...t...#',
      '#~~~~...~~f.#',
      '#...........#',
      '#.o.......N.#',
      '####..X..####',
      '#############',
    ],
    b2: [
      '###########',
      '##...c...##',
      '#.o.....o.#',
      '#~~.....~~#',
      '#~~~...~~~#',
      '#~~~.k.~~~#',
      '#~~.....~~#',
      '#.N.......#',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [7, 0], b2: [8, 0] },
  keys: { o: 'crates', N: 'netrack', c: '+chest' },
  rooms: {
    b1: {
      keys: {
        g: '+water',
        w: '+wheel',
        s: '+slip',
        t: '+slip_side',
        f: '+raft',
        k: 'spawner.wdg_pale_crayfish',
      },
    },
    b2: { keys: { k: 'spawner.wdg_mire_toad' } },
  },
  ways: [['b1', 'b2', 'A']],
  parts: [
    // The lake's own ebb lifts it too, but the wheel saves the wait.
    gate('wm4_water', undefined, { tide: 'low', tideHold: 'fixture.wm4_wheel' }),
    lever('wm4_wheel'),
    flood('wm4_slip', 'wm4_wheel', 'low', 3, 3),
    flood('wm4_slip_side', 'wm4_wheel', 'low', 2, 1),
    flood('wm4_raft', 'wm4_wheel', 'high', 2, 1),
    chest('dungeon.wm4', 'wm4_chest', { items: [{ item: 'item.fish_river', qty: 3 }], coin: 45 }),
  ],
});

// ---- wm5 Fungus Gallery: dark, with spores that burst, and three great caps that wake in turn. ----
const cap = (n: 1 | 2 | 3) =>
  bell(`wm5_cap_${n}`, 'wm5_caps', n, { sprite: 'prop.dg_greatcap', glows: true });
const wm5 = mini({
  n: 'wm5',
  maps: {
    // Each great cap grows as many small ones round it as its place in the order.
    g1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#.xi.....i..#',
      '#...v...iyi.#',
      '#.....v.....#',
      '#..i........#',
      '#.iwi..v.P..#',
      '##........###',
      '###...X...###',
      '#############',
    ],
    g2: [
      '###########',
      '#P...c...P#',
      '#.........#',
      '#..v...v..#',
      '#P.......a#',
      '#....v..k.#',
      '#a..l.....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { g1: [9, 0], g2: [0, 1] },
  keys: { i: 'tile.dg_l_glowcap', v: '+spores', P: 'glowtree', a: 'agaric' },
  rooms: {
    g1: {
      keys: { x: '+cap_1', w: '+cap_2', y: '+cap_3', g: '+roots' },
      extra: { dark: true },
    },
    g2: {
      keys: { l: '+cap_low', k: 'spawner.wdg_fogcap', c: '+chest' },
      extra: { dark: true },
    },
  },
  ways: [['g1', 'g2', 'A']],
  parts: [
    vent('wm5_spores', '_spore', {
      radius: 32,
      telegraph: 45,
      active: 12,
      period: 150,
      damage: 35,
    }),
    cap(1),
    cap(2),
    cap(3),
    gate('wm5_roots', 'wm5_cap_3'),
    { ...waylight('wm5_cap_low'), sprite: 'prop.dg_greatcap' },
    chest('dungeon.wm5', 'wm5_chest', { items: [{ item: 'item.potion_focus', qty: 1 }], coin: 45 }),
  ],
});

// ---- wm6 Beetle Mound: the wax door wants weight. A beetle will do, or a log. ----
const wm6 = mini({
  n: 'wm6',
  maps: {
    m1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '#..k..p..k..#',
      '#......K....#',
      '#.K.......K.#',
      '#......e....#',
      '#..........K#',
      '##z........##',
      '####..X..####',
      '#############',
    ],
    m2: [
      '###########',
      '##.m.c.m.##',
      '#.........#',
      '#m...k...m#',
      '#.........#',
      '#..K...K..#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { m1: [1, 1], m2: [2, 1] },
  keys: { K: 'rootcoil', m: 'eggs', k: 'spawner.wdg_barkback_beetle', c: '+chest' },
  rooms: { m1: { keys: { p: '+plate', g: '+gate', e: '+log' }, extra: { reset: true } } },
  ways: [['m1', 'm2', 'A']],
  parts: [
    plate('wm6_plate', ['creature', 'block']),
    gate('wm6_gate', 'wm6_plate'),
    block('wm6_log', 'dungeon.wm6.m1', 'wm6_gate'),
    chest('dungeon.wm6', 'wm6_chest', { items: [{ item: 'item.bone_shard', qty: 3 }], coin: 40 }),
  ],
});

// ---- wm7 The Burrow Maze: a Moss Deer warren, all turns. The knot at its heart lets the roots go. ----
const wm7 = mini({
  n: 'wm7',
  maps: {
    r1: [
      '#############',
      '#.A.#...#.D.#',
      '#...#.#.#...#',
      '##.##.#.##.##',
      '#...#.#.#...#',
      '#.#.#.#.#.#.#',
      '#.#...#...#.#',
      '#.###.#.###.#',
      '#...#...#...#',
      '###.##.##.###',
      '#.....k.....#',
      '#####.X.#####',
      '#############',
    ],
    r2: [
      '#############',
      '#.C.#.......#',
      '#...#.#.###.#',
      '##g##.#.#...#',
      '#...#.#.#.#.#',
      '#.#.#.#.#.#.#',
      '#.#...#.#.#.#',
      '#.#####.#.#.#',
      '#...#.n.#.#.#',
      '#...#.l.#...#',
      '#.A.#...#.D.#',
      '#############',
    ],
    r3: [
      '###########',
      '##K.....K##',
      '#....c....#',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '###..C..###',
      '###########',
    ],
  },
  cells: { r1: [3, 1], r2: [4, 1], r3: [5, 1] },
  keys: { n: 'nest', K: 'rootcoil', k: 'spawner.wdg_moss_deer', c: '+chest' },
  rooms: { r2: { keys: { l: '+knot', g: '+roots' } } },
  minutes: 10,
  ways: [
    ['r1', 'r2', 'A'],
    ['r1', 'r2', 'D'],
    ['r2', 'r3', 'C'],
  ],
  parts: [
    lever('wm7_knot', { latch: true }),
    gate('wm7_roots', 'wm7_knot'),
    chest('dungeon.wm7', 'wm7_chest', { items: [{ item: 'item.hide_rough', qty: 2 }], coin: 40 }),
  ],
});

// ---- wm8 Smugglers' Stair: the stair floods, and the lamps that call the boat drain it. ----
const signal = (n: 1 | 2 | 3) =>
  bell(`wm8_lamp_${n}`, 'wm8_lamps', n, { sprite: 'prop.dg_lantern' });
const wm8 = mini({
  n: 'wm8',
  maps: {
    t1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######t######',
      '##.........##',
      '#..k......s.#',
      '#.Nx.....yL.#',
      '#...........#',
      '##..~~~~~..##',
      '#...~~~~~...#',
      '#.Cw......k.#',
      '###...X...###',
      '#############',
    ],
    t2: [
      '###########',
      '##...c...##',
      '#.L.....L.#',
      '#~~~~.~~~~#',
      '#~~~~.~~~~#',
      '#.........#',
      '#..k...N..#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { t1: [6, 1], t2: [7, 1] },
  keys: { N: 'anchor', L: 'casks', C: 'coil', c: '+chest' },
  rooms: {
    t1: {
      keys: {
        t: '+tide',
        s: '+board',
        y: '+lamp_1',
        w: '+lamp_2',
        x: '+lamp_3',
        k: 'spawner.wdg_driftgull',
      },
    },
    t2: { keys: { k: 'spawner.wdg_pale_crayfish' } },
  },
  ways: [['t1', 't2', 'A']],
  parts: [
    gate('wm8_tide', undefined, { tide: 'low', tideHold: 'fixture.wm8_lamp_3' }),
    signal(1),
    signal(2),
    signal(3),
    reading('wm8_board', 'board'),
    chest('dungeon.wm8', 'wm8_chest', {
      items: [{ item: 'item.potion_health_s', qty: 2 }],
      coin: 60,
    }),
  ],
});

// ---- wm9 Hermit's Stump: Mother Agaric's kitchen. Her stove draws the bolt when it is hot. ----
const wm9 = mini({
  n: 'wm9',
  maps: {
    a1: [
      '###########',
      '###..A..###',
      '##.......##',
      '#.t.....q.#',
      '#.........#',
      '#n...k....#',
      '#.........#',
      '#.t.....a.#',
      '##.......##',
      '####.X.####',
      '###########',
    ],
    a2: [
      '###########',
      '####.B.####',
      '#####.#####',
      '#####g#####',
      '##u......##',
      '#o.......q#',
      '#.........#',
      '#...a..e..#',
      '#n.......m#',
      '#z.k....k.#',
      '##...A...##',
      '###########',
    ],
    a3: [
      '#########',
      '##.o.q.##',
      '#.......#',
      '#..bc...#',
      '#.u...u.#',
      '##.....##',
      '###.B.###',
      '#########',
    ],
  },
  cells: { a1: [8, 1], a2: [9, 1], a3: [0, 2] },
  keys: { t: 'table', q: 'shelf', a: 'vat', u: 'still' },
  rooms: {
    a1: { keys: { n: '+note_a', k: 'spawner.wdg_fogcap' } },
    a2: {
      keys: {
        n: '+note_b',
        m: '+note_c',
        o: '+stove',
        g: '+bolt',
        e: '+coals',
        k: 'spawner.wdg_sporeling',
      },
      extra: { reset: true },
    },
    // The locked book: read it (Deciphering).
    a3: { keys: { b: '+book', c: '+chest', o: 'bookcase' } },
  },
  minutes: 10,
  ways: [
    ['a1', 'a2', 'A'],
    ['a2', 'a3', 'B'],
  ],
  parts: [
    ...['a', 'b', 'c'].map((n) => tablet(`wm9_note_${n}`)),
    tablet('wm9_book'),
    basket('wm9_coals', 'dungeon.wm9.a2', 'wm9_bolt'),
    torch('wm9_stove'),
    gate('wm9_bolt', 'wm9_stove'),
    chest('dungeon.wm9', 'wm9_chest', {
      items: [
        { item: 'item.potion_health_s', qty: 2 },
        { item: 'item.potion_stamina', qty: 1 },
      ],
      coin: 50,
    }),
  ],
});

// ---- wm10 The Weeping Barrow: a grave mound sinking into the fen. Lay the dead, or let the water out. ----
const wm10 = mini({
  n: 'wm10',
  maps: {
    d1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '##..~~~~~..##',
      '#..~~~~~~~..#',
      '#.k~~.l.~~..#',
      '#..~~...~~..#',
      '#..~~~.~~~k.#',
      '#.....e.....#',
      '#.u.......u.#',
      '##.........##',
      '###z..X...###',
      '#############',
    ],
    d2: [
      '#############',
      '##..t.c.t..##',
      '#.b.......b.#',
      '#.........f.#',
      '######h###..#',
      '#..u.....u..#',
      '#...........#',
      '#..b..k..b..#',
      '#...........#',
      '##.b.....b.##',
      '###...A...###',
      '#############',
    ],
  },
  cells: { d1: [1, 2], d2: [2, 2] },
  keys: { b: 'coffin', u: 'statue', k: 'spawner.wdg_rootling' },
  rooms: {
    d1: { pool: 'fen', keys: { l: '+chain', e: '+coffin' }, extra: { reset: true } },
    d2: {
      pool: 'fen',
      keys: { h: '+grave', f: '+fen', c: '+chest', t: 'lamp' },
    },
  },
  ways: [['d1', 'd2', 'A']],
  parts: [
    // Roots over the inner grave. Mending lays the dead who hold them.
    {
      kind: 'fixture.wm10_grave',
      type: 'element',
      sprite: 'prop.withered_vine',
      size: 16,
      onElement: { mending: 'open' },
    },
    // Whoever has no Mending can drain the fen beside it, from the mere above.
    lever('wm10_chain', { latch: true }),
    flood('wm10_fen', 'wm10_chain', 'low', 2, 3, 'fen'),
    block('wm10_coffin', 'dungeon.wm10.d1', 'wm10_chain'),
    chest('dungeon.wm10', 'wm10_chest', {
      items: [{ item: 'item.essence_gale', qty: 1 }],
      coin: 55,
    }),
  ],
});

// ---- wm11 Wolf Den: in at the front through the pack, or up the rock and along the shelf behind it. ----
const wm11 = mini({
  n: 'wm11',
  maps: {
    n1: [
      '#############',
      '#..A..###.D.#',
      '#......##...#',
      '#...k...##.##',
      '##......##.##',
      '#b......##h##',
      '#.......#...#',
      '#...........#',
      '#...........#',
      '##.b.......##',
      '####..X..####',
      '#############',
    ],
    n2: [
      '############',
      '#......b..##',
      '#c.__......#',
      '#..__..k...#',
      '#..__......#',
      '#..__.b..k.#',
      '#..#.......#',
      '#..#.k.....#',
      '#..##....b.#',
      '#.D###.A.###',
      '############',
    ],
  },
  cells: { n1: [3, 2], n2: [4, 2] },
  keys: { b: 'ribs', k: 'spawner.wdg_fog_wolf', c: '+chest' },
  rooms: { n1: { keys: { h: '+rung' } } },
  ways: [
    ['n1', 'n2', 'A'],
    ['n1', 'n2', 'D'],
  ],
  parts: [
    rung('wm11_rung'),
    chest('dungeon.wm11', 'wm11_chest', { items: [{ item: 'item.hide_rough', qty: 3 }], coin: 45 }),
  ],
});

// ---- wm12 Lookout Pine: up the pine's inside. At the top, the way to the Fog Ring. ----
/** Set by the chest at the top of the Lookout Pine: the key to the Fog Ring's hidden approach. */
export const FOG_RING_KEY_FLAG = 'whisperwood.fog_ring_key';
const wm12 = mini({
  n: 'wm12',
  maps: {
    l1: [
      '###########',
      '###..A..###',
      '##.......##',
      '#....n....#',
      '#.........#',
      '#.k.___...#',
      '#...___...#',
      '#.o.......#',
      '##.....o.##',
      '####.X.####',
      '###########',
    ],
    l2: [
      '###########',
      '###..B..###',
      '##.......##',
      '#.........#',
      '#_______h_#',
      '#_______._#',
      '#.........#',
      '#....n....#',
      '#_h_______#',
      '#_._______#',
      '##.......##',
      '###..A..###',
      '###########',
    ],
    l3: [
      '###########',
      '#__.....__#',
      '#_...c..._#',
      '#_.......r#',
      '#_.......##',
      '###..B..###',
      '###########',
    ],
  },
  cells: { l1: [5, 2], l2: [6, 2], l3: [7, 2] },
  keys: { n: 'nest', o: 'barrel', k: 'spawner.wdg_hollow_owl', h: '+rung', c: '+chest' },
  skills: ['skill.athletics'],
  ways: [
    ['l1', 'l2', 'A'],
    ['l2', 'l3', 'B', { skill: 'skill.athletics' }],
  ],
  parts: [
    rung('wm12_rung'),
    chest(
      'dungeon.wm12',
      'wm12_chest',
      { items: [{ item: 'item.lantern_oil', qty: 2 }], coin: 50 },
      { setsFlag: FOG_RING_KEY_FLAG },
    ),
  ],
});

/** Whisperwood's twelve mini-dungeons. */
export const WW_MINIS = [wm1, wm2, wm3, wm4, wm5, wm6, wm7, wm8, wm9, wm10, wm11, wm12] as const;
