/**
 * The Crown's twelve mini-dungeons (POW-M9-08 part B, regions/08-the-crown): two small rooms each, one idea,
 * five to ten minutes. Rooms are 16 tile cells under the region (chunk row 18, below the main dungeons).
 */
import type { FixtureDef } from '../fixtures';
import { hung, post, winch } from './crownParts';
import { miniMaker } from './miniKit';
import {
  bell,
  chest,
  flameBowl,
  gate,
  lamp,
  lens,
  lever,
  mirror,
  reading,
  shrine,
  vent,
  wind,
  windbreak,
} from './parts';

export const CR_MINI_ORIGIN = { x: 0, y: 18 * 32 } as const;

/**
 * Where each opens in the world: the stamp that marks it and its top left, on open ground in the
 * place the region doc names, found once on the baked map and kept as data. The portal is the stamp's
 * bottom middle.
 */
export const CR_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  cm1: { stamp: 'cr_mouth_court', x: 105, y: 256 },
  cm2: { stamp: 'cr_mouth_court', x: 181, y: 320 },
  cm3: { stamp: 'cr_mouth_court', x: 315, y: 288 },
  cm4: { stamp: 'cr_mouth_hedge', x: 84, y: 128 },
  cm5: { stamp: 'cr_mouth_hedge', x: 120, y: 189 },
  cm6: { stamp: 'cr_mouth_wood', x: 345, y: 120 },
  cm7: { stamp: 'cr_mouth_wood', x: 307, y: 264 },
  cm8: { stamp: 'cr_mouth_drift', x: 90, y: 111 },
  cm9: { stamp: 'cr_mouth_drift', x: 295, y: 58 },
  cm10: { stamp: 'cr_mouth_storm', x: 317, y: 74 },
  // In the undercity's own wall.
  cm11: { x: 195, y: 389 },
  cm12: { stamp: 'cr_mouth_gilt', x: 250, y: 224 },
};

export const crMouthPortal = (n: string): { x: number; y: number } => {
  const m = CR_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({ id: 'crown', origin: () => CR_MINI_ORIGIN, mouth: crMouthPortal });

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

/** What each keeps at the end: something to use, and coin. */
const prize = (n: string, item: string, qty: number, coin: number): FixtureDef =>
  chest(`dungeon.${n}`, `${n}_chest`, { items: [{ item, qty }], coin });

// ---- cm1 The Pantry: a locked larder, and everything in it wants out. ----
const cm1 = mini({
  n: 'cm1',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######h######',
      '##s.......s##',
      '##.........##',
      '##...s.s...##',
      '##.........##',
      '##....w....##',
      '##.........##',
      '##.s.....s.##',
      '######d######',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [0, 0], b: [1, 0] },
  keys: { o: 'casks', c: '+chest' },
  rooms: { a: { keys: { d: '+door_in', h: '+door_out', w: '+larder', s: 'shelf' } } },
  ways: [['a', 'b', 'A']],
  parts: [
    gate('cm1_door_in', undefined, { arenaDoor: true }),
    gate('cm1_door_out', undefined, { arenaDoor: true }),
    {
      kind: 'fixture.cm1_larder',
      type: 'arena',
      arena: {
        radius: 48,
        doors: ['fixture.cm1_door_in', 'fixture.cm1_door_out'],
        waves: [
          { creature: 'creature.loose_stone', count: 1 },
          { creature: 'creature.loose_stone', count: 1 },
          { creature: 'creature.grapnel', count: 1 },
        ],
      },
    },
    prize('cm1', 'item.sky_pear', 8, 280),
  ],
  minutes: 7,
});

/** A place on the great clock for one of its hands. */
const socket = (name: string, hand: string): FixtureDef => ({
  kind: `fixture.cm2_${name}`,
  type: 'slot',
  sprite: `prop.cm_socket_${name}`,
  size: 12,
  slot: { takes: [hand] },
});
const HANDS = { long: 'item.clock_hand_long', short: 'item.clock_hand_short' } as const;

/** Where a hand has lain since it fell off. */
const fallen = (name: keyof typeof HANDS): FixtureDef => ({
  kind: `fixture.cm2_fallen_${name}`,
  type: 'slot',
  sprite: 'prop.cm_fallen',
  size: 10,
  slot: { takes: Object.values(HANDS), starts: HANDS[name] },
});

// ---- cm2 The Clockless Tower: put the hands back while the weights swing. ----
const cm2 = mini({
  n: 'cm2',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##...1.2...##',
      '##.........##',
      '##.u..v..u.##',
      '##.........##',
      '##.v..u..v.##',
      '##.........##',
      '##p.......q##',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [2, 0], b: [3, 0] },
  keys: { o: 'cog', c: '+chest' },
  rooms: {
    a: {
      keys: {
        '1': '+long',
        '2': '+short',
        p: '+fallen_short',
        q: '+fallen_long',
        u: '+weight_a',
        v: '+weight_b',
        g: '+gate',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    socket('long', HANDS.long),
    socket('short', HANDS.short),
    fallen('long'),
    fallen('short'),
    ...(['a', 'b'] as const).map((n): FixtureDef => ({
      ...vent(`cm2_weight_${n}`, '', {
        radius: 25,
        telegraph: 26,
        active: 12,
        period: n === 'a' ? 96 : 128,
        damage: 40,
        all: true,
      }),
      sprite: 'prop.cm_weight',
    })),
    gate('cm2_gate', undefined, { allOn: ['fixture.cm2_long', 'fixture.cm2_short'] }),
    reading('cm2_board', 'stone'),
    prize('cm2', 'item.gold_wire', 8, 290),
  ],
  minutes: 6,
});

/** The dishes the last hound knows its way round, by where each stands. */
export const DISHES = [4, 1, 6, 3, 5, 2] as const;

// ---- cm3 The Royal Kennels: coax the last hound through six doors, a dish at a time. ----
const cm3 = mini({
  n: 'cm3',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##......p..##',
      '##1.......2##',
      '##.........##',
      '##.........##',
      '##3.......4##',
      '##.........##',
      '##5...d...6##',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [4, 0], b: [5, 0] },
  keys: { o: 'cage', c: '+chest' },
  rooms: {
    a: {
      keys: {
        '1': '+dish_1',
        '2': '+dish_2',
        '3': '+dish_3',
        '4': '+dish_4',
        '5': '+dish_5',
        '6': '+dish_6',
        d: '+hound',
        p: '+mat',
        g: '+gate',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    ...DISHES.map((order, i) =>
      bell(`cm3_dish_${i + 1}`, 'cm3', order, { sprite: 'prop.cm_dish' }),
    ),
    // It goes to whichever dish was filled last, and back to its bed when the order is wrong.
    {
      kind: 'fixture.cm3_hound',
      type: 'mover',
      sprite: 'prop.cm_hound',
      size: 12,
      mover: {
        w: 1,
        h: 1,
        ticksPerTile: 7,
        airy: true,
        weighs: true,
        follows: DISHES.map((_, i) => `fixture.cm3_dish_${i + 1}`),
        path: [
          [0, 0],
          [3, -5],
          [3, 0],
          [3, -2],
          [-3, -5],
          [-3, 0],
          [2, -6],
        ],
      },
    },
    post('cm3_mat'),
    gate('cm3_gate', 'cm3_mat'),
    reading('cm3_board', 'board'),
    prize('cm3', 'item.stormhide', 7, 270),
  ],
  minutes: 7,
});

// ---- cm4 The Hedge Maze: it grows behind you. Cut too much, and it grows faster. ----
const cm4 = mini({
  n: 'cm4',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##...#...h.##',
      '##.#.###.#.##',
      '##h#...#h#.##',
      '##.###.#.#.##',
      '##.h...h...##',
      '##.#.#####h##',
      '##.#...h...##',
      '##.###.###.##',
      '##v..#.n...##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [6, 0], b: [7, 0] },
  keys: { o: 'bramble', c: '+chest' },
  rooms: { a: { keys: { h: '+hedge', v: '+lever', g: '+gate', n: '+board' } } },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      kind: 'fixture.cm4_hedge',
      type: 'breakable',
      sprite: 'prop.cm_hedge',
      size: 16,
      dig: { skill: 'skill.logging', points: 0 },
      breaksBy: ['heavy', 'ember'],
      grows: { ticks: 30 * 24, each: 30 * 6, least: 30 * 5 },
    },
    lever('cm4_lever', { latch: true }),
    gate('cm4_gate', 'cm4_lever'),
    reading('cm4_board', 'board'),
    prize('cm4', 'item.cloudflax', 8, 280),
  ],
  minutes: 7,
});

const SEEDS = {
  root: 'item.seed_root',
  vine: 'item.seed_vine',
  bloom: 'item.seed_bloom',
} as const;
type Seed = keyof typeof SEEDS;
const tray = (s: Seed): FixtureDef => ({
  kind: `fixture.cm5_tray_${s}`,
  type: 'slot',
  sprite: 'prop.cm_tray',
  size: 10,
  slot: { takes: Object.values(SEEDS), starts: SEEDS[s] },
});
/** A way that is open while the right thing grows in the pot. */
const grown = (s: Seed): FixtureDef =>
  gate(`cm5_way_${s}`, undefined, {
    sprite: `prop.cm_plant_${s}`,
    ruled: { hook: 'fixture.cm5_pot', sign: SEEDS[s] },
  });

// ---- cm5 The Seed Vault: one pot and three plants, and each opens a different way. ----
const cm5 = mini({
  n: 'cm5',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######x######',
      '##.........##',
      '##...p..n..##',
      '##.........##',
      '##y#.....#z##',
      '##.#.....#.##',
      '##v#..1..#b##',
      '####.....####',
      '#####...#####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [8, 0], b: [9, 0] },
  keys: { o: 'urn', c: '+chest' },
  rooms: {
    a: {
      keys: {
        p: '+pot',
        '1': '+tray_root',
        v: '+tray_vine',
        b: '+tray_bloom',
        x: '+way_bloom',
        y: '+way_root',
        z: '+way_vine',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      kind: 'fixture.cm5_pot',
      type: 'slot',
      sprite: 'prop.cm_pot',
      size: 14,
      slot: { takes: Object.values(SEEDS) },
    },
    ...(Object.keys(SEEDS) as Seed[]).flatMap((s) => [tray(s), grown(s)]),
    reading('cm5_board', 'ledger'),
    prize('cm5', 'item.cloudcress', 8, 270),
  ],
  minutes: 6,
});

// ---- cm6 Hollow Trunk: up the inside of a tree, against the sap. ----
const cm6 = mini({
  n: 'cm6',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '####u....####',
      '####.....####',
      '####..b..####',
      '####HHHHH####',
      '###v......###',
      '###.b.....###',
      '###.....b.###',
      '###HHHHHHH###',
      '##.........##',
      '##.n...k...##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [10, 0], b: [11, 0] },
  keys: { o: 'rootcoil', c: '+chest' },
  rooms: {
    a: {
      keys: {
        u: '+sap_top',
        v: '+sap_low',
        b: '+burr',
        H: 'climb@',
        n: '+board',
        k: 'spawner.crd_bark_drake',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    wind('cm6_sap_top', { dir: 4, w: 5, h: 3 }),
    wind('cm6_sap_low', { dir: 4, w: 7, h: 3, phase: 90 }),
    windbreak('cm6_burr'),
    reading('cm6_board', 'board'),
    prize('cm6', 'item.silver_sap', 7, 280),
  ],
  minutes: 6,
});

const HEAPS = ['1', '2', '3', '4', '5'] as const;

// ---- cm7 The Charcoal Pit: keep a slow fire alive through five heaps. ----
const cm7 = mini({
  n: 'cm7',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##4.......5##',
      '##...#.#...##',
      '##w..#.#...##',
      '##...#.#...##',
      '##2..#.#..3##',
      '##.........##',
      '##u........##',
      '##.........##',
      '##s..1.n...##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [12, 0], b: [13, 0] },
  keys: { o: 'kiln', c: '+chest' },
  rooms: {
    a: {
      keys: {
        s: '+fire',
        '1': '+heap_1',
        '2': '+heap_2',
        '3': '+heap_3',
        '4': '+heap_4',
        '5': '+heap_5',
        u: '+draft_low',
        w: '+draft_high',
        g: '+gate',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    shrine('cm7_fire'),
    ...HEAPS.map((n) => flameBowl(`cm7_heap_${n}`, { runs: 30 * 60, sprite: 'prop.cm_heap' })),
    wind('cm7_draft_low', { dir: 2, w: 9, h: 1 }),
    wind('cm7_draft_high', { dir: 2, w: 3, h: 1, phase: 90 }),
    gate('cm7_gate', undefined, { allOn: HEAPS.map((n) => `fixture.cm7_heap_${n}`) }),
    reading('cm7_board', 'board'),
    prize('cm7', 'item.white_coal', 8, 280),
  ],
  minutes: 7,
});

const ADRIFT = { twin: 'cm8' } as const;

// ---- cm8 One Room, Adrift: a single room that visits four different doors. ----
const cm8 = mini({
  n: 'cm8',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '#####...#####',
      '##_________##',
      '##_________##',
      '#a_________b#',
      '#._________.#',
      '##___f_____##',
      '##____w____##',
      '##_________##',
      '####.c...####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [14, 0], b: [15, 0] },
  keys: { o: 'crates', c: '+chest' },
  rooms: {
    a: {
      keys: {
        f: '_+room',
        w: '_+winch',
        c: '+winch_step',
        a: '+lever_west',
        b: '+lever_east',
        g: '+gate',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    hung('cm8_room', 'cm8_winch', 3, 3, [
      [0, 0],
      [-3, -3],
      [0, -4],
      [3, -3],
    ]),
    winch('cm8_winch', 4, { ...ADRIFT, rides: 'fixture.cm8_room' }),
    winch('cm8_winch_step', 4, ADRIFT),
    lever('cm8_lever_west', { latch: true }),
    lever('cm8_lever_east', { latch: true }),
    gate('cm8_gate', undefined, {
      allOn: ['fixture.cm8_lever_west', 'fixture.cm8_lever_east'],
    }),
    prize('cm8', 'item.skystone_ore', 5, 280),
  ],
  minutes: 6,
});

/** Steps over nothing, `w` by `h`, and where whoever stops on them comes to. */
const steps = (name: string, w: number, h: number, back: [number, number]): FixtureDef => ({
  kind: `fixture.cm9_${name}`,
  type: 'flood',
  flood: { w, h, pool: 'pit' },
  fleeting: { ticks: 9, back },
});

// ---- cm9 The Lost Stair: steps that are only there while you're moving. ----
const cm9 = mini({
  n: 'cm9',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '##.........##',
      '##_______c_##',
      '##d:::::::_##',
      '##b________##',
      '##:________##',
      '##.........##',
      '##_____a___##',
      '##_____:___##',
      '##.........##',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [16, 0], b: [17, 0] },
  keys: { o: 'fallenstone', c: '+chest' },
  rooms: {
    a: {
      keys: {
        a: '+flight_a',
        b: '+flight_b',
        c: '+flight_c',
        d: '+flight_d',
        ':': '*',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    steps('flight_a', 1, 2, [0, 2]),
    steps('flight_b', 1, 2, [0, 2]),
    steps('flight_c', 1, 1, [-7, 4]),
    steps('flight_d', 8, 1, [0, 3]),
    reading('cm9_board', 'stone'),
    prize('cm9', 'item.star_sapphire', 1, 300),
  ],
  minutes: 5,
});

// ---- cm10 The Rod and the Kite: lead the lightning from rod to rod. ----
const cm10 = mini({
  n: 'cm10',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '##..3....e.##',
      '##.........##',
      '##......O..##',
      '##..2...1..##',
      '##.........##',
      '##..k......##',
      '##......l..##',
      '##..n......##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [18, 0], b: [19, 0] },
  keys: { o: 'coil', c: '+chest' },
  rooms: {
    a: {
      keys: {
        l: '+kite',
        '1': '+rod_1',
        '2': '+rod_2',
        '3': '+rod_3',
        e: '+jar',
        g: '+gate',
        n: '+board',
        k: 'spawner.crd_spark_swarm',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    { ...lamp('cm10_kite', 0), sprite: 'prop.cm_kite', beam: { dir: 0, burns: true } },
    ...['1', '2', '3'].map((n) => ({ ...mirror(`cm10_rod_${n}`), sprite: 'prop.cm_rod' })),
    { ...lens('cm10_jar'), sprite: 'prop.cm_jar' },
    gate('cm10_gate', 'cm10_jar'),
    reading('cm10_board', 'board'),
    prize('cm10', 'item.essence_gale_pure', 1, 290),
  ],
  minutes: 5,
});

const PUNT = { twin: 'cm11' } as const;

// ---- cm11 The Wet Streets: a flooded market in the dark, and one punt. ----
const cm11 = mini({
  n: 'cm11',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '#####...#####',
      '##,,,,,,,,,##',
      '##,,,,,,,,,##',
      '#1,,,,,,,,,2#',
      '#.,,,,,,,,,.#',
      '##,,,,,,,,,##',
      '##,,,p,,,,,##',
      '##,,,,w,,,,##',
      '####.c...####',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [20, 0], b: [21, 0] },
  keys: { o: 'barrel', c: '+chest' },
  rooms: {
    a: {
      keys: {
        ',': 'deep@',
        p: 'deep@+punt',
        w: 'deep@+pole',
        c: '+pole_quay',
        '1': '+lamp_west',
        '2': '+lamp_east',
        g: '+gate',
      },
      extra: { dark: true },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    {
      ...hung('cm11_punt', 'cm11_pole', 3, 2, [
        [0, 0],
        [-3, -3],
        [3, -3],
        [0, -5],
      ]),
      sprite: 'prop.cm_punt',
    },
    winch('cm11_pole', 4, { ...PUNT, rides: 'fixture.cm11_punt', sprite: 'prop.cm_pole' }),
    winch('cm11_pole_quay', 4, { ...PUNT, sprite: 'prop.cm_pole' }),
    ...['west', 'east'].map((n) =>
      lever(`cm11_lamp_${n}`, { sprite: 'prop.dg_lantern', latch: true, glows: true }),
    ),
    gate('cm11_gate', undefined, {
      allOn: ['fixture.cm11_lamp_west', 'fixture.cm11_lamp_east'],
    }),
    prize('cm11', 'item.essence_tide_pure', 1, 290),
  ],
  minutes: 6,
});

const BAR = 'item.mint_bar';
const hatch = (name: string, more: Partial<FixtureDef['slot']> = {}): FixtureDef => ({
  kind: `fixture.cm12_${name}`,
  type: 'slot',
  sprite: 'prop.cm_hatch',
  size: 16,
  slot: { takes: [BAR], ...more },
});

// ---- cm12 The Mint: carry gold out past a door that counts it. ----
const cm12 = mini({
  n: 'cm12',
  maps: {
    a: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##.........##',
      '##.......s.##',
      '##.........##',
      '###d#####h###',
      '##.........##',
      '##.........##',
      '##.b.......##',
      '##......n..##',
      '#####.X.#####',
      '#############',
    ],
    b: END,
  },
  cells: { a: [22, 0], b: [23, 0] },
  keys: { o: 'casks', c: '+chest' },
  rooms: {
    a: {
      keys: {
        b: '+press',
        d: '+counting_door',
        h: '+hatch',
        s: '+scale',
        g: '+gate',
        n: '+board',
      },
    },
  },
  ways: [['a', 'b', 'A']],
  parts: [
    { ...hatch('press', { starts: BAR }), sprite: 'prop.cm_press', size: 14 },
    hatch('hatch'),
    { ...hatch('scale'), sprite: 'prop.cm_scale', size: 12 },
    gate('cm12_counting_door', undefined, { empty: BAR, sprite: 'prop.cm_counting_door' }),
    gate('cm12_gate', undefined, { allOn: ['fixture.cm12_scale'] }),
    reading('cm12_board', 'ledger'),
    prize('cm12', 'item.gold_wire', 6, 420),
  ],
  minutes: 5,
});

export const CR_MINIS = [cm1, cm2, cm3, cm4, cm5, cm6, cm7, cm8, cm9, cm10, cm11, cm12] as const;
