/**
 * The Glass Desert's twelve mini-dungeons (POW-M9-07 part A, regions/07-glass-desert section 8): two small
 * rooms each, one idea, five to ten minutes. Rooms are 16 tile cells under the region (chunk row 15,
 * below the main dungeons).
 */
import type { FixtureDef } from '../fixtures';
import { note, sand } from './glassParts';
import { miniMaker } from './miniKit';
import { chest, flood, gate, lever, reading, vent } from './parts';

export const GD_MINI_ORIGIN = { x: 0, y: 15 * 32 } as const;

/**
 * Where each opens in the world: the stamp that marks it and its top left, on open ground in the
 * place the region doc names, found once on the baked map and kept as data. The portal is the stamp's
 * bottom middle.
 */
export const GD_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  gm1: { stamp: 'gd_mouth_well', x: 188, y: 318 },
  gm2: { stamp: 'gd_mouth_den', x: 120, y: 192 },
  gm3: { stamp: 'gd_mouth_den', x: 254, y: 290 },
  gm4: { stamp: 'gd_mouth_city', x: 246, y: 220 },
  gm5: { stamp: 'gd_mouth_city', x: 180, y: 222 },
  gm6: { stamp: 'gd_mouth_slot', x: 130, y: 97 },
  gm7: { stamp: 'gd_mouth_slot', x: 166, y: 66 },
  gm8: { stamp: 'gd_mouth_salt', x: 62, y: 245 },
  gm9: { stamp: 'gd_mouth_glass', x: 307, y: 152 },
  gm10: { stamp: 'gd_mouth_glass', x: 343, y: 39 },
  // The sand has it, two days in three.
  gm11: { x: 223, y: 60 },
  gm12: { stamp: 'gd_mouth_slot', x: 328, y: 203 },
};

export const gdMouthPortal = (n: string): { x: number; y: number } => {
  const m = GD_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({
  id: 'glass_desert',
  origin: () => GD_MINI_ORIGIN,
  mouth: gdMouthPortal,
});

/** The back room most of them end in. */
const END = [
  '###########',
  '##o..c..o##',
  '#.........#',
  '#.........#',
  '##.......##',
  '####.A.####',
  '###########',
] as const;

// ---- gm1 The Dry Cistern: fill it, floor by floor, and go up on the water. ----
const gm1 = mini({
  n: 'gm1',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '##q::::::::##',
      '##:::::::::##',
      '##.........##',
      '##.b.....k.##',
      '##p::::::::##',
      '##:::::::::##',
      '##.........##',
      '##.a.....n.##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [0, 0], b: [1, 0] },
  keys: { o: 'urn', c: '+chest' },
  rooms: {
    a: {
      keys: {
        a: '+wheel_a',
        b: '+wheel_b',
        p: '+floor_a',
        q: '+floor_b',
        ':': '*',
        n: '+board',
        k: 'spawner.gdd_glass_scorpion',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    // Each drain stands open, and has for a long time.
    lever('gm1_wheel_a', { litAtStart: true }),
    lever('gm1_wheel_b', { litAtStart: true }),
    flood('gm1_floor_a', 'gm1_wheel_a', 'high', 9, 2),
    flood('gm1_floor_b', 'gm1_wheel_b', 'high', 9, 2),
    reading('gm1_board', 'stone'),
    chest('dungeon.gm1', 'gm1_chest', {
      items: [{ item: 'item.dew_vial', qty: 6 }],
      coin: 190,
    }),
  ],
  minutes: 5,
});

// ---- gm2 Jackal Den: a caravan's bells, taken back from under a sleeping pack. Walk. ----
const gm2 = mini({
  n: 'gm2',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.......3.##',
      '##.,,,..,,.##',
      '##1.,k,.,..##',
      '##,.,..k,..##',
      '##....,,,2.##',
      '##.,,.....,##',
      '##.........##',
      '###..n....###',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [2, 0], b: [3, 0] },
  keys: { o: 'bones', c: '+chest' },
  rooms: {
    a: {
      keys: {
        '1': '+bell_1',
        '2': '+bell_2',
        '3': '+bell_3',
        ',': 'glass@',
        g: '+gate',
        n: '+board',
        k: 'spawner.gdd_moon_jackal',
      },
      extra: { asleep: true },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    ...['1', '2', '3'].map((n) =>
      lever(`gm2_bell_${n}`, { latch: true, sprite: 'prop.gd_bell_stand' }),
    ),
    gate('gm2_gate', undefined, {
      allOn: ['fixture.gm2_bell_1', 'fixture.gm2_bell_2', 'fixture.gm2_bell_3'],
    }),
    reading('gm2_board', 'board'),
    chest('dungeon.gm2', 'gm2_chest', {
      items: [{ item: 'item.dune_silk', qty: 5 }],
      coin: 220,
    }),
  ],
  minutes: 6,
});

/** A gap a plank goes over. */
const GAP: FixtureDef = {
  kind: 'fixture.gm3_gap',
  type: 'slot',
  sprite: 'prop.gd_gap',
  size: 16,
  slot: { takes: ['item.gd_plank'], bridge: true },
};

// ---- gm3 The Antlion Farm: pits, and two planks to cross them on. Take them up behind you. ----
const gm3 = mini({
  n: 'gm3',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '##.........##',
      '##____q____##',
      '##____q____##',
      '##.........##',
      '##.......k.##',
      '##_____p___##',
      '##.........##',
      '##.s...n...##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [4, 0], b: [5, 0] },
  keys: { o: 'crates', c: '+chest' },
  rooms: {
    a: {
      keys: {
        p: '+gap',
        q: '+gap',
        s: '+planks',
        n: '+board',
        k: 'spawner.gdd_antlion',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    GAP,
    {
      kind: 'fixture.gm3_planks',
      type: 'supply',
      sprite: 'prop.gd_planks',
      size: 14,
      supply: { upTo: 2 },
      loot: { items: [{ item: 'item.gd_plank', qty: 1 }] },
    },
    reading('gm3_board', 'board'),
    chest('dungeon.gm3', 'gm3_chest', {
      items: [{ item: 'item.glass_resin', qty: 6 }],
      coin: 210,
    }),
  ],
  minutes: 7,
});

const jar = (name: string, more: Partial<FixtureDef> = {}): FixtureDef =>
  chest('dungeon.gm4', `gm4_${name}`, { items: [], coin: 2 }, { sprite: 'prop.gd_jar', ...more });

// ---- gm4 Potter's Cellar: forty jars, and one of them is breathing. ----
const gm4 = mini({
  n: 'gm4',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '##jjj.ljjj.##',
      '##jlj.jjjj.##',
      '##.........##',
      '##.jjjj.jjj##',
      '##.jjjb.jlj##',
      '##.........##',
      '##jjj.jlj..##',
      '###....n..###',
      '#####.X.#####',
      '#############',
    ],
    b: [
      '###########',
      '##j..c..j##',
      '#.........#',
      '#j.......j#',
      '##j.....j##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { a: [6, 0], b: [7, 0] },
  keys: { c: '+chest', j: '+jar' },
  rooms: {
    a: { keys: { l: '+jar_shut', b: '+jar_breathing', g: '+gate', n: '+board' } },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    jar('jar'),
    jar('jar_shut', { wakes: { creature: 'creature.jar_lurker', count: 1 } }),
    jar('jar_breathing', { setsFlag: 'gm4:found', sprite: 'prop.gd_jar_breathing' }),
    gate('gm4_gate', undefined, { flagGate: 'gm4:found' }),
    reading('gm4_board', 'board'),
    chest('dungeon.gm4', 'gm4_chest', { items: [{ item: 'item.lapis', qty: 2 }], coin: 220 }),
  ],
  minutes: 7,
});

// ---- gm5 The Long Queue: stand in line, and move when they do. ----
const gm5 = mini({
  n: 'gm5',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##s........##',
      '##...k..k..##',
      '########...##',
      '##......k..##',
      '##..k..k...##',
      '##..e########',
      '##..k...k..##',
      '##.......k.##',
      '###....n..###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [8, 0], b: [9, 0] },
  keys: { o: 'desk', c: '+chest' },
  rooms: { a: { keys: { s: '+stamp', e: '+eye', k: '+clerk', g: '+gate', n: '+board' } } },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      ...vent('gm5_eye', '', {
        radius: 170,
        telegraph: 24,
        active: 60,
        period: 150,
        damage: 26,
        moving: true,
      }),
      sprite: 'prop.gd_queue_eye',
    },
    { kind: 'fixture.gm5_clerk', type: 'decor', sprite: 'prop.gd_queue_clerk', size: 0 },
    lever('gm5_stamp', { latch: true, sprite: 'prop.gd_stamp' }),
    gate('gm5_gate', 'gm5_stamp'),
    reading('gm5_board', 'board'),
    chest('dungeon.gm5', 'gm5_chest', { items: [{ item: 'item.sunweave', qty: 1 }], coin: 220 }),
  ],
  minutes: 6,
});

/** A bell that has done ringing by the time you have turned round. */
const call = (name: string): FixtureDef => lever(name, { runs: 20, sprite: 'prop.gd_slot_bell' });

// ---- gm6 Whispering Slot: the gate opens on the echo, not the bell. ----
const gm6 = mini({
  n: 'gm6',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '####b....####',
      '######f######',
      '######.######',
      '###b......###',
      '###......a###',
      '######.######',
      '######e######',
      '######.######',
      '####.....####',
      '####a..n.####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [10, 0], b: [11, 0] },
  keys: { o: 'bones', c: '+chest' },
  rooms: { a: { keys: { a: '+bell_a', b: '+bell_b', e: '+gate_a', f: '+gate_b', n: '+board' } } },
  ways: [['a', 'b', 'A']],
  parts: [
    call('gm6_bell_a'),
    call('gm6_bell_b'),
    gate('gm6_gate_a', 'gm6_bell_a', { echo: { after: 75, holds: 60 } }),
    gate('gm6_gate_b', 'gm6_bell_b', { echo: { after: 105, holds: 45 } }),
    reading('gm6_board', 'stone'),
    chest('dungeon.gm6', 'gm6_chest', { items: [{ item: 'item.viperskin', qty: 6 }], coin: 210 }),
  ],
  minutes: 5,
});

// ---- gm7 Vulture's Table: up the ledges, with one patch of shade, which is climbing too. ----
const gm7 = mini({
  n: 'gm7',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '##.........##',
      '##HH#########',
      '##.........##',
      '##.....k...##',
      '#########HH##',
      '##.........##',
      '##..k......##',
      '##...s...n.##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [12, 0], b: [13, 0] },
  keys: { o: 'bones', c: '+chest' },
  rooms: {
    a: {
      keys: { H: 'climb@', s: '+shade', n: '+board', k: 'spawner.gdd_cinder_vulture' },
      extra: { sun: 95 },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      kind: 'fixture.gm7_shade',
      type: 'mover',
      dungeon: 'dungeon.gm7',
      sprite: 'prop.gd_shade',
      size: 0,
      warm: 2,
      mover: {
        w: 3,
        h: 3,
        path: [
          [0, 0],
          [4, 0],
          [4, -4],
          [-3, -4],
          [-3, -7],
          [1, -7],
        ],
        ticksPerTile: 24,
        pauseTicks: 40,
        airy: true,
      },
    },
    reading('gm7_board', 'stone'),
    chest('dungeon.gm7', 'gm7_chest', {
      items: [{ item: 'item.crow_feather', qty: 6 }],
      coin: 230,
    }),
  ],
  minutes: 6,
});

// ---- gm8 The Salt Maze: white walls, and wet hands go through some of them. ----
const gm8 = mini({
  n: 'gm8',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######w######',
      '##...#...w.##',
      '##.#.###.#.##',
      '##.#...#.#.##',
      '##w#.#.#.#.##',
      '##...#...#.##',
      '####.#####w##',
      '##.........##',
      '##.###.###.##',
      '##t..#.n...##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [14, 0], b: [15, 0] },
  keys: { o: 'saltspire', c: '+chest' },
  rooms: { a: { keys: { w: '+wall', t: '+trough', n: '+board' } } },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      kind: 'fixture.gm8_wall',
      type: 'breakable',
      sprite: 'prop.gd_salt_wall',
      size: 16,
      wetCut: true,
      breaksBy: ['tide'],
    },
    {
      kind: 'fixture.gm8_trough',
      type: 'well',
      sprite: 'prop.gd_trough',
      size: 14,
      wets: true,
    },
    reading('gm8_board', 'stone'),
    chest('dungeon.gm8', 'gm8_chest', { items: [{ item: 'item.salt_coal', qty: 6 }], coin: 210 }),
  ],
  minutes: 7,
});

const BENCHES = ['bead', 'bowl', 'eye'] as const;

// ---- gm9 Glassblower's Shop: three things to make, and one breath of the furnace for each. ----
const gm9 = mini({
  n: 'gm9',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##1.......2##',
      '##.........##',
      '##.........##',
      '##..O...O..##',
      '##....f....##',
      '##..O...O..##',
      '##.........##',
      '##3.......w##',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [16, 0], b: [17, 0] },
  keys: { o: 'crates', c: '+chest' },
  rooms: {
    a: {
      keys: {
        f: '+furnace',
        '1': '+bead',
        '2': '+bowl',
        '3': '+eye',
        w: '+butt',
        g: '+gate',
        n: '+board',
      },
      extra: { sun: 60 },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    lever('gm9_furnace', { runs: 30 * 4, sprite: 'prop.gd_furnace', size: 14, glows: true }),
    ...BENCHES.map((n) =>
      lever(`gm9_${n}`, {
        latch: true,
        race: 'fixture.gm9_furnace',
        spends: 'fixture.gm9_furnace',
        sprite: `prop.gd_bench_${n}`,
      }),
    ),
    { kind: 'fixture.gm9_butt', type: 'well', sprite: 'prop.gd_trough', size: 14 },
    gate('gm9_gate', undefined, { allOn: BENCHES.map((n) => `fixture.gm9_${n}`) }),
    reading('gm9_board', 'board'),
    chest('dungeon.gm9', 'gm9_chest', { items: [{ item: 'item.glass_resin', qty: 7 }], coin: 220 }),
  ],
  minutes: 6,
});

/** The tune the floor wants, by the picture on each plate. */
const TUNE = ['snake', 'jar', 'sun', 'eye', 'moon'] as const;

// ---- gm10 The Singing Floor: five notes, in the order the wall gives them. ----
const gm10 = mini({
  n: 'gm10',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '##.s.y.e.j.##',
      '##.........##',
      '##.m.j.s.y.##',
      '##.........##',
      '##.y.e.m.s.##',
      '##.........##',
      '##...n.....##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [18, 0], b: [19, 0] },
  keys: { o: 'lamp', c: '+chest' },
  rooms: {
    a: {
      keys: {
        s: '+snake',
        j: '+jar',
        y: '+sun',
        e: '+eye',
        m: '+moon',
        g: '+gate',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    ...TUNE.map((n, i) => note(`gm10_${n}`, 'gm10', i + 1, { sprite: `prop.gd_note_${n}` })),
    gate('gm10_gate', undefined, { allOn: TUNE.map((n) => `fixture.gm10_${n}`) }),
    reading('gm10_board', 'mural'),
    chest('dungeon.gm10', 'gm10_chest', {
      items: [{ item: 'item.spark_dust', qty: 6 }],
      coin: 210,
    }),
  ],
  minutes: 6,
});

// ---- gm11 A Wagon Gone Missing: here one day in three, when a storm has uncovered it. ----
const gm11 = mini({
  n: 'gm11',
  mouth: { when: { sand: 1 }, sprite: 'prop.gd_wagon_buried' },
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######b######',
      '##o......o.##',
      '##.........##',
      '##......k..##',
      '##.........##',
      '##o...v...o##',
      '##..n......##',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    b: [
      '###########',
      '##o..c..o##',
      '#o...m...o#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { a: [20, 0], b: [21, 0] },
  keys: { o: 'crates', c: '+chest' },
  rooms: {
    a: {
      keys: {
        b: '+sand',
        v: '+tailgate',
        n: '+book',
        k: 'spawner.gdd_glass_scorpion',
      },
    },
    b: { keys: { m: '+last_page' } },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    // Let the tailgate down, and the sand runs out of the hold.
    lever('gm11_tailgate', { latch: true }),
    sand('gm11_sand', 'gm11_tailgate', 'bank', 'off'),
    reading('gm11_book', 'ledger'),
    reading('gm11_last_page', 'ledger'),
    chest('dungeon.gm11', 'gm11_chest', {
      items: [
        { item: 'item.dune_silk', qty: 4 },
        { item: 'item.caravan_feast', qty: 1 },
      ],
      coin: 260,
    }),
  ],
  minutes: 5,
});

/** The four questions of the test, and which are true. */
const ANSWERS = { wells: true, camel: false, glass: false, mirage: true } as const;

// ---- gm12 The Night School: a lesson, a test, and a teacher who can't leave until somebody passes it. ----
const gm12 = mini({
  n: 'gm12',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '###.t.....###',
      '##.........##',
      '##.o.o.o.o.##',
      '##.........##',
      '##1.......2##',
      '##.o.o.o.o.##',
      '##.........##',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    b: [
      '#############',
      '####..c..####',
      '######g######',
      '##..e......##',
      '##.........##',
      '##p.......q##',
      '##.1.....2.##',
      '##.........##',
      '##.........##',
      '##r.......s##',
      '##.3.....4.##',
      '###.......###',
      '#####.A.#####',
      '#############',
    ],
  },
  cells: { a: [22, 0], b: [23, 0] },
  keys: { c: '+chest' },
  rooms: {
    a: {
      keys: { t: '+teacher', '1': '+lesson_1', '2': '+lesson_2', n: '+rules', o: 'desk' },
    },
    b: {
      keys: {
        '1': '+ask_wells',
        '2': '+ask_camel',
        '3': '+ask_glass',
        '4': '+ask_mirage',
        p: '+wells',
        q: '+camel',
        r: '+glass',
        s: '+mirage',
        e: '+hand_in',
        g: '+gate',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    reading('gm12_rules', 'board'),
    reading('gm12_lesson_1', 'board'),
    reading('gm12_lesson_2', 'board'),
    { ...reading('gm12_teacher', 'board'), sprite: 'prop.gd_teacher' },
    ...Object.keys(ANSWERS).flatMap((n) => [
      reading(`gm12_ask_${n}`, 'ledger'),
      lever(`gm12_${n}`),
    ]),
    // Everything it doesn't like, it rubs out, all at once.
    lever('gm12_hand_in', {
      latch: true,
      sprite: 'prop.gd_stamp',
      pour: Object.fromEntries(Object.entries(ANSWERS).map(([n, on]) => [`fixture.gm12_${n}`, on])),
      cloud: { radius: 40, pct: 5 },
    }),
    gate('gm12_gate', 'gm12_hand_in'),
    chest('dungeon.gm12', 'gm12_chest', { items: [{ item: 'item.lapis', qty: 2 }], coin: 230 }),
  ],
  minutes: 7,
});

export const GD_MINIS = [gm1, gm2, gm3, gm4, gm5, gm6, gm7, gm8, gm9, gm10, gm11, gm12] as const;
