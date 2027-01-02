/**
 * Sunken Mire's twelve mini-dungeons (POW-M9-03 part A, regions/05-sunken-mire section 8): two or
 * three small rooms, one idea each, five to ten minutes. Rooms are 16 tile cells under the region
 * (chunk row 16, below the main dungeons), one row of 24 cells and a second below it.
 */
import type { FixtureDef } from '../fixtures';
import { addRounds } from '../rounds';
import { miniMaker } from './miniKit';
import { chest, diveHole, flood, gate, lever, reading, rung, target, thrower, vent } from './parts';
import { LOOKS } from './looks';

export const SM_MINI_ORIGIN = { x: 0, y: 16 * 32 } as const;

/**
 * Where each opens in the world: the stamp that marks it and its top left, on open ground in the
 * place the region doc names, found once on the baked map and kept as data. The portal is the
 * stamp's bottom middle. Those with no stamp stand in a town's or an island's own.
 */
export const SM_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  // A hatch in the boards of the Dry Boot's walk, between two casks.
  mm1: { x: 157, y: 193 },
  mm2: { stamp: 'way_mm2', x: 150, y: 48 },
  mm3: { stamp: 'way_mm3', x: 70, y: 179 },
  mm4: { stamp: 'way_mm4', x: 242, y: 54 },
  // The foot of the drowned bell tower, on its island.
  mm5: { x: 270, y: 80 },
  mm6: { stamp: 'way_mm6', x: 285, y: 173 },
  mm7: { stamp: 'way_mm7', x: 141, y: 275 },
  // A hatch by the eel loft's door in Lowlight.
  mm8: { x: 265, y: 235 },
  mm9: { stamp: 'way_mm9', x: 61, y: 240 },
  // Under the boat landing's boards.
  mm10: { x: 330, y: 263 },
  mm11: { stamp: 'way_mm11', x: 91, y: 60 },
  mm12: { stamp: 'way_mm12', x: 46, y: 330 },
};

export const smMouthPortal = (n: string): { x: number; y: number } => {
  const m = SM_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({ id: 'sunken_mire', origin: () => SM_MINI_ORIGIN, mouth: smMouthPortal });

/** Smoke from a flue, on its beat. */
const FLUE = { radius: 22, telegraph: 36, active: 14, period: 110, damage: 34 } as const;

// ---- mm1 Dry Boot Cellar: Blackleeches in the flooded beer cellar. A tub of salt, tipped in, clears them out. ----
const mm1 = mini({
  n: 'mm1',
  mouth: LOOKS.trapdoor,
  maps: {
    c1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###:::::::###',
      '##::q:::q::##',
      '##:::::::::##',
      '##::q:::q::##',
      '###:::::::###',
      '##.o.....o.##',
      '##....s....##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    c2: [
      '###########',
      '#oo..c..oo#',
      '#.........#',
      '#o...::..o#',
      '##...::..##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { o: 'casks', c: '+chest', ':': 'wade@', q: 'wade@spawner.smd_blackleech' },
  rooms: { c1: { keys: { s: '+salt' } } },
  ways: [['c1', 'c2', 'A']],
  parts: [
    lever('mm1_salt', {
      sprite: 'prop.salt_tub',
      cloud: { radius: 100, pct: 100, harms: 'creatures' },
    }),
    chest('dungeon.mm1', 'mm1_chest', { items: [{ item: 'item.eelskin', qty: 3 }], coin: 90 }),
  ],
  minutes: 6,
});

// ---- mm2 The Sunk Punt: an upturned barge with air still in it. The first dive. ----
const mm2 = mini({
  n: 'mm2',
  maps: {
    p1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###...z...###',
      '#############',
      '###.......###',
      '##.........##',
      '##..k...y..##',
      '##.........##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    p2: [
      '###########',
      '##w..c..w##',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { p1: [2, 0], p2: [3, 0] },
  keys: { w: 'crates', c: '+chest', k: 'spawner.smd_snapback' },
  rooms: { p1: { keys: { y: '+dive_a', z: '+dive_b' } } },
  ways: [['p1', 'p2', 'A']],
  parts: [
    diveHole('mm2_dive_a', 'mm2', 'a'),
    diveHole('mm2_dive_b', 'mm2', 'b'),
    chest('dungeon.mm2', 'mm2_chest', { items: [{ item: 'item.rope', qty: 3 }], coin: 90 }),
  ],
  minutes: 6,
});

// ---- mm3 Peat Kiln: smoke from the flues hides you and hurts you. The damper on the wall stills the far row. ----
const mm3 = mini({
  n: 'mm3',
  maps: {
    k1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.w.w.w.###',
      '###.......###',
      '##..w...w..##',
      '##.........##',
      '##d.k......##',
      '##.v.v.v.v.##',
      '##.........##',
      '###.v.v.v.###',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    k2: [
      '###########',
      '#ee..c..ee#',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { k1: [4, 0], k2: [5, 0] },
  keys: { e: 'kiln', c: '+chest', k: 'spawner.smd_bog_adder' },
  rooms: { k1: { keys: { v: '+flue', w: '+flue_far', d: '+damper' } } },
  ways: [['k1', 'k2', 'A']],
  parts: [
    vent('mm3_flue', '_steam', FLUE),
    vent('mm3_flue_far', '_steam', { ...FLUE, period: 70, damper: 'fixture.mm3_damper' }),
    lever('mm3_damper', { latch: true }),
    chest('dungeon.mm3', 'mm3_chest', { items: [{ item: 'item.peat', qty: 6 }], coin: 100 }),
  ],
  minutes: 7,
});

// ---- mm4 Crane Loft: up through a rotten mill, rung by rung, past nests on every floor. ----
const mm4 = mini({
  n: 'mm4',
  maps: {
    l1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '###.n...n.###',
      '#######R#####',
      '###.......###',
      '##n...k...n##',
      '###.......###',
      '####r########',
      '##.........##',
      '##.n.....n.##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    l2: [
      '###########',
      '##n..c..n##',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { l1: [6, 0], l2: [7, 0] },
  keys: { n: 'nest', c: '+chest', k: 'spawner.smd_reed_mantis' },
  rooms: { l1: { keys: { r: '+rung_a', R: '+rung_b' } } },
  ways: [['l1', 'l2', 'A']],
  parts: [
    { ...rung('mm4_rung_a'), climb: { skill: 'skill.athletics', points: 30, stamina: 25 } },
    { ...rung('mm4_rung_b'), climb: { skill: 'skill.athletics', points: 30, stamina: 25 } },

    chest('dungeon.mm4', 'mm4_chest', {
      items: [{ item: 'item.duck_feather', qty: 8 }],
      coin: 110,
    }),
  ],
  skills: ['skill.athletics'],
  minutes: 7,
});

// ---- mm5 Bell Tower Stair: down through the flooded floors, one breath each. The small bell lies at the bottom. ----
const mm5 = mini({
  n: 'mm5',
  mouth: LOOKS.stepsSlate,
  maps: {
    b1: [
      '###########',
      '####.X.####',
      '###.....###',
      '##...y...##',
      '##.......##',
      '###########',
      '##.......##',
      '##.z.....##',
      '###.....###',
      '####.A.####',
      '###########',
    ],
    b2: [
      '###########',
      '####.A.####',
      '###.....###',
      '##.y.....##',
      '###########',
      '###########',
      '##.....k.##',
      '##.....z.##',
      '###.....###',
      '####.B.####',
      '###########',
    ],
    b3: [
      '###########',
      '####.B.####',
      '##.......##',
      '#.L.....L.#',
      '#.........#',
      '#....c....#',
      '##.......##',
      '###########',
    ],
  },
  cells: { b1: [8, 0], b2: [9, 0], b3: [10, 0] },
  keys: { c: '+chest', k: 'spawner.smd_pale_diver', L: 'bellwreck' },
  rooms: {
    b1: { keys: { y: '+dive_1a', z: '+dive_1b' } },
    b2: { keys: { y: '+dive_2a', z: '+dive_2b' } },
  },
  ways: [
    ['b1', 'b2', 'A'],
    ['b2', 'b3', 'B'],
  ],
  parts: [
    diveHole('mm5_dive_1a', 'mm5_1', 'a'),
    diveHole('mm5_dive_1b', 'mm5_1', 'b'),
    diveHole('mm5_dive_2a', 'mm5_2', 'a'),
    diveHole('mm5_dive_2b', 'mm5_2', 'b'),
    chest('dungeon.mm5', 'mm5_chest', {
      items: [{ item: 'item.drowned_bell', qty: 1 }],
      coin: 120,
    }),
  ],
  minutes: 9,
});

// ---- mm6 Hexcap Hollow: the lamp by the door shows the way, and wakes the caps along it. Put it out and feel your way. ----
const mm6 = mini({
  n: 'mm6',
  maps: {
    h1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.v...v.###',
      '##....v....##',
      '##.v.....v.##',
      '##....v....##',
      '##.v.....v.##',
      '##....v....##',
      '###.v...v.###',
      '####.l...####',
      '#####.X.#####',
      '#############',
    ],
    h2: [
      '###########',
      '##g..c..g##',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { h1: [11, 0], h2: [12, 0] },
  keys: { g: 'agaric', c: '+chest', k: 'spawner.smd_hexcap' },
  rooms: { h1: { keys: { v: '+cap', l: '+lamp' }, extra: { dark: true } } },
  ways: [['h1', 'h2', 'A']],
  parts: [
    vent('mm6_cap', '_spore', {
      radius: 26,
      telegraph: 24,
      active: 14,
      period: 60,
      damage: 40,
      only: 'fixture.mm6_lamp',
      leaves: { status: 'hexed', ticks: 180 },
    }),
    lever('mm6_lamp', { sprite: 'prop.dg_lantern', litAtStart: true, glows: true }),
    chest('dungeon.mm6', 'mm6_chest', { items: [{ item: 'item.hexcap', qty: 4 }], coin: 100 }),
  ],
  minutes: 7,
});

// ---- mm7 Toad Hole: Rot Toads round a sump of their own making. Tip the jar and let them have it. ----
const mm7 = mini({
  n: 'mm7',
  maps: {
    w1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.......###',
      '##.........##',
      '##.k..j..l.##',
      '##.........##',
      '###.......###',
      '####.....####',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    w2: [
      '###########',
      '##m..c..m##',
      '#.........#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { w1: [13, 0], w2: [14, 0] },
  keys: { m: 'puffball', c: '+chest', k: 'spawner.smd_rot_toad' },
  // A toad and an adder, not two toads: two at once were too many for a Tide build at par.
  rooms: { w1: { keys: { j: '+jar', l: 'spawner.smd_bog_adder' } } },
  ways: [['w1', 'w2', 'A']],
  parts: [
    lever('mm7_jar', { sprite: 'prop.toad_jar', cloud: { radius: 84, pct: 40 } }),
    chest('dungeon.mm7', 'mm7_chest', { items: [{ item: 'item.moonwort', qty: 3 }], coin: 110 }),
  ],
  minutes: 6,
});

// ---- mm8 Eel Works: sluices that move the eels, and you. Drain the lower race, then fill the upper one from the middle. ----
const mm8 = mini({
  n: 'mm8',
  mouth: LOOKS.sluice,
  maps: {
    e1: [
      '##############',
      '######.A.#####',
      '####......####',
      '##R.........##',
      '##..........##',
      '##..........##',
      '##.b......k.##',
      '##..........##',
      '##f.........##',
      '##..........##',
      '##..........##',
      '##.a........##',
      '######.X.#####',
      '##############',
    ],
    e2: [
      '###########',
      '##k..c..k##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { e1: [15, 0], e2: [16, 0] },
  keys: { c: '+chest', k: 'spawner.smd_vat_slime' },
  rooms: { e1: { keys: { f: '+race', R: '+raft', a: '+wheel_a', b: '+wheel_b' } } },
  ways: [['e1', 'e2', 'A']],
  parts: [
    lever('mm8_wheel_a'),
    lever('mm8_wheel_b'),
    flood('mm8_race', 'mm8_wheel_a', 'low', 10, 2),
    {
      ...flood('mm8_raft', 'mm8_wheel_a', 'high', 10, 3),
      water: { sluice: 'fixture.mm8_wheel_a', when: 'high' as const, basin: 'fixture.mm8_wheel_b' },
    },
    chest('dungeon.mm8', 'mm8_chest', {
      items: [{ item: 'item.fish_fen_eel', qty: 2 }],
      coin: 110,
    }),
  ],
  minutes: 7,
});

// ---- mm9 The Long Barrow: a long low passage of the kept dead. They stand up when you take something. ----
const mm9 = mini({
  n: 'mm9',
  maps: {
    l1: [
      '###########',
      '####.A.####',
      '###.....###',
      '###.u.u.###',
      '###.....###',
      '###.u.u.###',
      '###.....###',
      '###.u.u.###',
      '###.....###',
      '###.u.u.###',
      '###n....###',
      '####...####',
      '####.X.####',
      '###########',
    ],
    l2: [
      '###########',
      '##u..c..u##',
      '#.........#',
      '#u.......u#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { l1: [17, 0], l2: [18, 0] },
  keys: { u: 'coffin', c: '+chest' },
  rooms: { l1: { keys: { n: '+stone' } } },
  ways: [['l1', 'l2', 'A']],
  parts: [
    reading('mm9_stone', 'stone'),
    chest(
      'dungeon.mm9',
      'mm9_chest',
      { items: [{ item: 'item.garnet', qty: 2 }], coin: 150 },
      { wakes: { creature: 'creature.peatman', count: 2 } },
    ),
  ],
  minutes: 6,
});

/** A raft of the smugglers', two tiles square. The two keep different time, so they drift apart. */
const floatRaft = (
  n: string,
  path: readonly (readonly [number, number])[],
  pauseTicks: number,
): FixtureDef => ({
  kind: `fixture.mm10_raft_${n}`,
  type: 'mover',
  dungeon: 'dungeon.mm10',
  sprite: 'prop.mover_plank',
  mover: { w: 2, h: 2, path, ticksPerTile: 12, pauseTicks },
});

// ---- mm10 Smugglers' Float: rafts that drift apart on the tide under the landing. Mind which one you are on. ----
const mm10 = mini({
  n: 'mm10',
  mouth: LOOKS.hold,
  maps: {
    f1: [
      '#############',
      '#####.A.#####',
      '###.......###',
      '#________.._#',
      '#________.._#',
      '#___________#',
      '#__....S.___#',
      '#__......___#',
      '#___________#',
      '#__R._______#',
      '#__.._______#',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    f2: [
      '###########',
      '#ww..c..ww#',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { f1: [19, 0], f2: [20, 0] },
  keys: { w: 'crates', c: '+chest', k: 'spawner.smd_snapback' },
  rooms: { f1: { keys: { R: '+raft_a', S: '+raft_b' } } },
  ways: [['f1', 'f2', 'A']],
  parts: [
    floatRaft(
      'a',
      [
        [0, 0],
        [0, -3],
      ],
      70,
    ),
    floatRaft(
      'b',
      [
        [0, 0],
        [2, 0],
        [2, -3],
      ],
      90,
    ),
    chest('dungeon.mm10', 'mm10_chest', { items: [{ item: 'item.rope', qty: 4 }], coin: 120 }),
  ],
  minutes: 7,
});

// ---- mm11 One Straight Room: a single aisle, one Sentry walking it, and a count to keep between the cupboards. ----
const mm11 = mini({
  n: 'mm11',
  maps: {
    s1: [
      '###########',
      '####.A.####',
      '#####.#####',
      '###......##',
      '###.cc.c.##',
      '###......##',
      '###.cc.c.##',
      '###......##',
      '###.cc.c.##',
      '###......##',
      '###.cc.c.##',
      '###s.....##',
      '####.X.####',
      '###########',
    ],
    s2: [
      '###########',
      '##b..c..b##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { s1: [21, 0], s2: [22, 0] },
  keys: { b: 'bookcase' },
  rooms: {
    s1: { keys: { c: '=tile.row_cabinet_1', s: 'spawner.sm_round_h' } },
    s2: { keys: { c: '+chest' } },
  },
  ways: [['s1', 's2', 'A']],
  parts: [
    chest('dungeon.mm11', 'mm11_chest', {
      items: [{ item: 'item.brass_fittings', qty: 2 }],
      coin: 110,
    }),
  ],
  minutes: 6,
});

// ---- mm12 Crake's Attic: a hermit's traps, every one with a card on it that asks you to mind it. ----
const mm12 = mini({
  n: 'mm12',
  maps: {
    a1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '####..T..####',
      '##.........##',
      '##.v.....v.##',
      '##....n....##',
      '##.v.....v.##',
      '##.........##',
      '###...u...###',
      '####.m...####',
      '#####.X.#####',
      '#############',
    ],
    a2: [
      '###########',
      '##d..c..s##',
      '#.........#',
      '#..o......#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { a1: [23, 0], a2: [0, 1] },
  keys: { d: 'desk', s: 'shelf', o: 'bunk', c: '+chest' },
  rooms: {
    a1: { keys: { g: '+gate', T: '+card', u: '+bolt', v: '+trap', n: '+note', m: '+mat' } },
  },
  ways: [['a1', 'a2', 'A']],
  parts: [
    thrower('mm12_bolt', 0),
    target('mm12_card'),
    gate('mm12_gate', 'mm12_card'),
    vent('mm12_trap', '_bolt', { radius: 14, telegraph: 60, active: 8, period: 150, damage: 10 }),
    reading('mm12_note', 'board'),
    reading('mm12_mat', 'board'),
    chest('dungeon.mm12', 'mm12_chest', { items: [{ item: 'item.honey_cake', qty: 3 }], coin: 80 }),
  ],
  minutes: 6,
});

const straight = (x: number, y: number): readonly [number, number] => {
  const t = mm11.regionTile('s1', { x, y });
  return [t.x, t.y];
};
addRounds([
  { id: 'round.h', path: [straight(3, 11), straight(3, 3), straight(8, 3), straight(8, 11)] },
]);

export const SM_MINIS = [mm1, mm2, mm3, mm4, mm5, mm6, mm7, mm8, mm9, mm10, mm11, mm12] as const;
