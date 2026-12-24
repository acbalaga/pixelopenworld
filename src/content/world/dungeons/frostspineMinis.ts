/**
 * Frostspine's twelve mini-dungeons (POW-M9-05 part A, regions/06-frostspine section 8): one to three
 * small rooms, one idea each, five to ten minutes. Rooms are 16 tile cells under the region (chunk row
 * 16, below the main dungeons).
 */
import type { FixtureDef } from '../fixtures';
import { miniMaker } from './miniKit';
import {
  chest,
  drift,
  flameBowl,
  gate,
  hearth,
  lever,
  plate,
  reading,
  rung,
  shrine,
  bell,
  block,
  crack,
  vent,
  wind,
  windbreak,
} from './parts';

export const FS_MINI_ORIGIN = { x: 0, y: 16 * 32 } as const;

/**
 * Where each opens in the world: the stamp that marks it and its top left, on open ground in the
 * place the region doc names, found once on the baked map and kept as data. The portal is the
 * stamp's bottom middle. Those with no stamp stand in a stamp's own ground.
 */
export const FS_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  // A hatch in the guesthouse's yard.
  fm1: { x: 241, y: 236 },
  fm2: { stamp: 'dg_mouth_hatch', x: 230, y: 339 },
  fm3: { stamp: 'fs_mouth_tree', x: 157, y: 309 },
  fm4: { stamp: 'fs_mouth_ice', x: 98, y: 205 },
  fm5: { stamp: 'dg_mouth_hatch', x: 335, y: 312 },
  fm6: { stamp: 'fs_mouth_arch', x: 111, y: 286 },
  fm7: { stamp: 'fs_mouth_cairn', x: 61, y: 96 },
  fm8: { stamp: 'fs_mouth_ice', x: 222, y: 96 },
  fm9: { stamp: 'dg_mouth_tower', x: 304, y: 128 },
  fm10: { stamp: 'dg_mouth_hatch', x: 250, y: 96 },
  fm11: { stamp: 'fs_mouth_cairn', x: 163, y: 32 },
  // The door at the foot of the frozen beacon.
  fm12: { x: 271, y: 76 },
};

export const fsMouthPortal = (n: string): { x: number; y: number } => {
  const m = FS_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({ id: 'frostspine', origin: () => FS_MINI_ORIGIN, mouth: fsMouthPortal });

/** Points a second on the cold gauge in a small dungeon that has cold in it. */
const CHILL = 40;

// ---- fm1 Guesthouse Cellar: Pine Martens in the cheese. Chase them, or bait the box and let them come. ----
const fm1 = mini({
  n: 'fm1',
  maps: {
    c1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '##w.k.....w##',
      '##.........##',
      '##w...b...w##',
      '##.........##',
      '##w.k...k.w##',
      '###.......###',
      '###..n....###',
      '#####.X.#####',
      '#############',
    ],
    c2: [
      '###########',
      '#ww..c..ww#',
      '#.........#',
      '#w.......w#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { w: 'shelf', c: '+chest', k: 'spawner.fsd_pine_marten' },
  rooms: { c1: { keys: { b: '+box', n: '+note' } } },
  ways: [['c1', 'c2', 'A']],
  parts: [
    lever('fm1_box', {
      sprite: 'prop.fs_cheese_box',
      cloud: { radius: 90, pct: 100, harms: 'creatures' },
    }),
    reading('fm1_note', 'board'),
    chest('dungeon.fm1', 'fm1_chest', {
      items: [{ item: 'item.fondue', qty: 2 }],
      coin: 110,
    }),
  ],
  minutes: 5,
});

// ---- fm2 The Woolshed: three ewes, three pens, and the wind getting up through the slats. ----
const fm2 = mini({
  n: 'fm2',
  maps: {
    w1: [
      '##############',
      '######.A.#####',
      '#######.######',
      '#######g######',
      '##.p.q....r.##',
      '##..........##',
      '##v.........##',
      '##..........##',
      '##...e.f.h..##',
      '##..........##',
      '##z.........##',
      '####......####',
      '######.X.#####',
      '##############',
    ],
    w2: [
      '###########',
      '#ss..c..ss#',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { w1: [2, 0], w2: [3, 0] },
  keys: { s: 'sacks', c: '+chest' },
  rooms: {
    w1: {
      keys: {
        p: '+pen_1',
        q: '+pen_2',
        r: '+pen_3',
        z: 'fixture.reset_post',
        g: '+gate',
        v: '+wind',
        e: '+ewe_1',
        f: '+ewe_2',
        h: '+ewe_3',
      },
      extra: { reset: true },
    },
  },
  ways: [['w1', 'w2', 'A']],
  parts: [
    ...['1', '2', '3'].map((n) =>
      block(`fm2_ewe_${n}`, 'dungeon.fm2.w1', 'fm2_gate', { sprite: 'prop.fs_ewe', size: 13 }),
    ),
    ...['1', '2', '3'].map((n) => plate(`fm2_pen_${n}`)),
    gate('fm2_gate', undefined, {
      allOn: ['fixture.fm2_pen_1', 'fixture.fm2_pen_2', 'fixture.fm2_pen_3'],
    }),
    wind('fm2_wind', { dir: 2, w: 10, h: 2 }),
    chest('dungeon.fm2', 'fm2_chest', { items: [{ item: 'item.snow_wool', qty: 5 }], coin: 120 }),
  ],
  minutes: 7,
});

// ---- fm3 Marten Tree: a hollow pine as wide as a house, climbed from inside. ----
const fm3 = mini({
  n: 'fm3',
  maps: {
    t1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '###n.....n###',
      '#######HH####',
      '#######HH####',
      '#######HH####',
      '###...k..n###',
      '###HH########',
      '###HH########',
      '###.......###',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    t2: [
      '###########',
      '##n..c..n##',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { t1: [4, 0], t2: [5, 0] },
  keys: { n: 'nest', c: '+chest', k: 'spawner.fsd_pine_marten', H: 'climb@' },
  ways: [['t1', 't2', 'A']],
  parts: [
    chest('dungeon.fm3', 'fm3_chest', { items: [{ item: 'item.frostberry', qty: 6 }], coin: 120 }),
  ],
  minutes: 6,
});

/** A slab of ice that slides across the crack and back. */
const jaw = (n: string, dx: number, pauseTicks: number): FixtureDef => ({
  kind: `fixture.fm4_jaw_${n}`,
  type: 'mover',
  dungeon: 'dungeon.fm4',
  sprite: 'prop.fs_ice_jaw',
  size: 16,
  mover: {
    w: 1,
    h: 1,
    path: [
      [0, 0],
      [dx, 0],
    ],
    ticksPerTile: 20,
    pauseTicks,
    wall: true,
  },
});

// ---- fm4 The Blue Crack: a narrow split in the glacier that opens and shuts. ----
const fm4 = mini({
  n: 'fm4',
  maps: {
    s1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '######.######',
      '#####e.######',
      '######.######',
      '###.......###',
      '###....k..###',
      '######.######',
      '######.f#####',
      '######.######',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    s2: [
      '###########',
      '##i..c..i##',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { s1: [6, 0], s2: [7, 0] },
  keys: { i: 'icestack', c: '+chest', k: 'spawner.fsd_ice_sprite' },
  rooms: { s1: { keys: { e: '+jaw_a', f: '+jaw_b' } } },
  ways: [['s1', 's2', 'A']],
  parts: [
    jaw('a', 1, 60),
    jaw('b', -1, 45),
    chest('dungeon.fm4', 'fm4_chest', { items: [{ item: 'item.blue_topaz', qty: 2 }], coin: 130 }),
  ],
  minutes: 6,
});

// ---- fm5 The Lost Hut: dig in, light the stove, and wait it out. ----
const fm5 = mini({
  n: 'fm5',
  maps: {
    h1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '###b.....w###',
      '##....q....##',
      '##.....m...##',
      '###.......###',
      '######d######',
      '##,,-,-,,,-##',
      '##,-,,,-,-,##',
      '###,-,-,,-###',
      '#####.X.#####',
      '#############',
    ],
    h2: [
      '###########',
      '##w..c..w##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { h1: [8, 0], h2: [9, 0] },
  keys: { b: 'bunk', w: 'shelf', c: '+chest', '-': 'trod@', ',': 'snow@' },
  rooms: {
    h1: {
      keys: { q: '+stove', g: '+gate', d: '+drift', m: '+wait' },
      extra: { chill: CHILL * 2 },
    },
  },
  ways: [['h1', 'h2', 'A']],
  parts: [
    drift('fm5_drift', 0, null),
    hearth('fm5_stove', 5),
    {
      kind: 'fixture.fm5_wait',
      type: 'vigil',
      secret: { radius: 40, flag: 'fm5:waited', still: 30 * 30, lit: 'fixture.fm5_stove' },
    },
    // The wind drops, and the lee door comes free of its ice.
    gate('fm5_gate', undefined, { flagGate: 'fm5:waited' }),
    chest('dungeon.fm5', 'fm5_chest', {
      items: [{ item: 'item.warming_tonic', qty: 2 }],
      coin: 130,
    }),
  ],
  minutes: 6,
});

// ---- fm6 Ape Baths: a hot spring with owners. Sit in it quietly with them, or break the screen and fight. ----
const fm6 = mini({
  n: 'fm6',
  maps: {
    b1: [
      '#############',
      '######A######',
      '#####...#####',
      '#####g#x#####',
      '###.......###',
      '##..k...k..##',
      '##..:::::..##',
      '##.:::m:::.##',
      '##.:::::::.##',
      '##..:::::..##',
      '##.........##',
      '###.n.....###',
      '#####.X.#####',
      '#############',
    ],
    b2: [
      '###########',
      '##o..c..o##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [10, 0], b2: [11, 0] },
  keys: { o: 'casks', c: '+chest', k: 'spawner.fsd_snow_ape', ':': 'wade@' },
  rooms: {
    b1: { keys: { g: '+gate', x: '+screen', m: 'wade@+soak', n: '+board' } },
  },
  ways: [['b1', 'b2', 'A']],
  parts: [
    {
      kind: 'fixture.fm6_soak',
      type: 'vigil',
      secret: { radius: 52, flag: 'fm6:soaked', still: 30 * 12 },
    },
    gate('fm6_gate', undefined, { flagGate: 'fm6:soaked' }),
    crack('fm6_screen', ['heavy', 'stone', 'ember'], '_ice'),
    reading('fm6_board', 'board'),
    chest('dungeon.fm6', 'fm6_chest', { items: [{ item: 'item.snowcap', qty: 5 }], coin: 120 }),
  ],
  minutes: 6,
});

// ---- fm7 Cairn Hollow: two cairns short of their mark. Set a stone on each. ----
const fm7 = mini({
  n: 'fm7',
  maps: {
    r1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##...p.....##',
      '##.....O...##',
      '##..O......##',
      '##....a....##',
      '##.O.....O.##',
      '##..b...q..##',
      '##.....O...##',
      '##z.k...n..##',
      '#####.X.#####',
      '#############',
    ],
    r2: [
      '###########',
      '##o..c..o##',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { r1: [12, 0], r2: [13, 0] },
  keys: { o: 'fallenstone', c: '+chest', k: 'spawner.fsd_cairnling' },
  rooms: {
    r1: {
      keys: { g: '+gate', a: '+stone_a', b: '+stone_b', p: '+mark_a', q: '+mark_b', n: '+board' },
      extra: { reset: true },
    },
  },
  ways: [['r1', 'r2', 'A']],
  parts: [
    block('fm7_stone_a', 'dungeon.fm7.r1', 'fm7_gate'),
    block('fm7_stone_b', 'dungeon.fm7.r1', 'fm7_gate'),
    plate('fm7_mark_a'),
    plate('fm7_mark_b'),
    gate('fm7_gate', undefined, { allOn: ['fixture.fm7_mark_a', 'fixture.fm7_mark_b'] }),
    reading('fm7_board', 'stone'),
    chest('dungeon.fm7', 'fm7_chest', { items: [{ item: 'item.rime_ore', qty: 4 }], coin: 130 }),
  ],
  minutes: 7,
});

// ---- fm8 The Frozen Falls: a waterfall that stands still at night, and thaws by day. ----
const fm8 = mini({
  n: 'fm8',
  maps: {
    f1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '#####H#######',
      '#####H#######',
      '#####H#######',
      '#####H#######',
      '#####H####v##',
      '#####H###...#',
      '#####t###R###',
      '##.:::::...##',
      '##..:::....##',
      '###n......###',
      '#####.X.#####',
      '#############',
    ],
    f2: [
      '###########',
      '##i..c..i##',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { f1: [14, 0], f2: [15, 0] },
  keys: { i: 'icestack', c: '+chest', k: 'spawner.fsd_drop_icicle', H: 'climb@', ':': 'wade@' },
  rooms: { f1: { keys: { t: '+falls', R: '+rung', v: '+sluice', n: '+board' } } },
  ways: [['f1', 'f2', 'A']],
  parts: [
    // Falling water by day. At night it is ice, and there is a way up beside it. The old sluice above
    // holds it back at any hour, for whoever can climb to it.
    gate('fm8_falls', undefined, { hours: 'night', tideHold: 'fixture.fm8_sluice' }),
    { ...rung('fm8_rung'), climb: { skill: 'skill.athletics', points: 50, stamina: 25 } },
    lever('fm8_sluice', { latch: true }),
    reading('fm8_board', 'board'),
    chest('dungeon.fm8', 'fm8_chest', { items: [{ item: 'item.moonstone', qty: 2 }], coin: 140 }),
  ],
  skills: ['skill.athletics'],
  minutes: 7,
});

// ---- fm9 The Ninth Rope: bell ropes over a drop. Ring them in tune, and the last one lets the bridge down. ----
const fm9 = mini({
  n: 'fm9',
  maps: {
    b1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '#####...#####',
      '##____R____##',
      '##____.____##',
      '##.........##',
      '##.a.b.c.d.##',
      '##.........##',
      '##....n....##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    b2: [
      '###########',
      '##l..c..l##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [16, 0], b2: [17, 0] },
  keys: { l: 'bellwreck' },
  rooms: {
    b1: {
      keys: {
        a: '+bell_a',
        b: '+bell_b',
        c: '+bell_c',
        d: '+bell_d',
        R: '+rope',
        g: '+gate',
        n: '+tune',
      },
    },
    b2: { keys: { c: '+chest' } },
  },
  ways: [['b1', 'b2', 'A']],
  parts: [
    // The tune: low, high, the one beside low, then the one beside high.
    bell('fm9_bell_a', 'fm9', 1),
    bell('fm9_bell_b', 'fm9', 3),
    bell('fm9_bell_c', 'fm9', 4),
    bell('fm9_bell_d', 'fm9', 2),
    gate('fm9_rope', 'fm9_bell_c'),
    gate('fm9_gate', 'fm9_bell_c'),
    reading('fm9_tune', 'board'),
    chest('dungeon.fm9', 'fm9_chest', { items: [{ item: 'item.ice_rope', qty: 1 }], coin: 140 }),
  ],
  minutes: 6,
});

/** One of the Sledmaker's improvements: a sprung blade, in the middle of the run. */
const IDEA = { radius: 14, telegraph: 50, active: 10, period: 120, damage: 34 } as const;

// ---- fm10 Sledmaker's Folly: an indoor sled run with bad ideas in it, and no sled. ----
const fm10 = mini({
  n: 'fm10',
  maps: {
    y1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '##:::O:::::##',
      '##::::::::O##',
      '##::v:OO:::##',
      '##::O::::::##',
      '##:::::O:v:##',
      '##:O:::::::##',
      '##:::::::::##',
      '##::O:v:O::##',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    y2: [
      '###########',
      '##o..c..o##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { y1: [18, 0], y2: [19, 0] },
  keys: { ':': 'slick@', v: 'slick@+blade', o: 'crates', c: '+chest' },
  ways: [['y1', 'y2', 'A']],
  parts: [
    vent('fm10_blade', '_bolt', IDEA),
    chest('dungeon.fm10', 'fm10_chest', {
      items: [{ item: 'item.froststeel_ingot', qty: 1 }],
      coin: 130,
    }),
  ],
  minutes: 7,
});

// ---- fm11 The Quiet Cell: one room, one hour, no movement. ----
const fm11 = mini({
  n: 'fm11',
  maps: {
    q1: [
      '###########',
      '####...####',
      '###..c..###',
      '##.......##',
      '##...m...##',
      '##.......##',
      '###n...l###',
      '####.X.####',
      '###########',
    ],
  },
  cells: { q1: [20, 0] },
  keys: { c: '+chest', m: '+mat', n: '+rule', l: 'lamp' },
  ways: [],
  parts: [
    {
      kind: 'fixture.fm11_mat',
      type: 'vigil',
      sprite: 'prop.fs_mat',
      // One in-game hour.
      secret: { radius: 14, flag: 'fm11:hour', still: 3600 },
    },
    reading('fm11_rule', 'stone'),
    chest(
      'dungeon.fm11',
      'fm11_chest',
      { items: [{ item: 'item.elixir_quiet', qty: 2 }], coin: 160 },
      { needsFlag: 'fm11:hour' },
    ),
  ],
  minutes: 5,
});

// ---- fm12 Beacon Stair: carry fire to the top of the frozen beacon, past every window it has. ----
const fm12 = mini({
  n: 'fm12',
  maps: {
    s1: [
      '#############',
      '#####.A.#####',
      '######.######',
      '######g######',
      '##u........##',
      '##.........##',
      '##...b.....##',
      '####..e..####',
      '##v........##',
      '##......b..##',
      '##..s......##',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    s2: [
      '#############',
      '####..c..####',
      '######t######',
      '##.........##',
      '##w........##',
      '##.....b...##',
      '##.........##',
      '###...f...###',
      '####.....####',
      '#####.A.#####',
      '#############',
    ],
  },
  cells: { s1: [21, 0], s2: [22, 0] },
  keys: { b: '+stone', c: '+chest' },
  rooms: {
    s1: { keys: { g: '+gate', u: '+wind_a', v: '+wind_b', e: '+bowl', s: '+shrine' } },
    s2: { keys: { w: '+wind_c', f: '+beacon', t: '+lamp_gate' } },
  },
  ways: [['s1', 's2', 'A']],
  parts: [
    shrine('fm12_shrine'),
    flameBowl('fm12_bowl'),
    flameBowl('fm12_beacon'),
    gate('fm12_gate', undefined, { flameGate: 'carried' }),
    gate('fm12_lamp_gate', undefined, { allOn: ['fixture.fm12_beacon'] }),
    wind('fm12_wind_a', { dir: 6, w: 9, h: 3 }),
    wind('fm12_wind_b', { dir: 2, w: 9, h: 3, phase: 90 }),
    wind('fm12_wind_c', { dir: 2, w: 9, h: 3 }),
    windbreak('fm12_stone'),
    chest('dungeon.fm12', 'fm12_chest', {
      items: [{ item: 'item.essence_ember_high', qty: 1 }],
      coin: 160,
    }),
  ],
  minutes: 8,
});

export const FS_MINIS = [fm1, fm2, fm3, fm4, fm5, fm6, fm7, fm8, fm9, fm10, fm11, fm12] as const;
