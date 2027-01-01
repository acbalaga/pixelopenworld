/**
 * Ironvale's twelve mini-dungeons (POW-M8-08 part B2c, regions/04-ironvale section 8): five to ten
 * minutes each, two small rooms, one idea. Rooms are 16 tile cells in the rock under the region
 * (chunk row 18, below the main dungeons), one row of 24 cells. Each has a mouth in the open world,
 * an exit back to it and a chest. Built with `miniMaker`, as the other regions' minis are.
 */
import { miniMaker } from './miniKit';
import {
  bell,
  block,
  cart,
  chest,
  diveHole,
  flood,
  gate,
  lever,
  plate,
  reading,
  skilled,
  tablet,
  target,
  thrower,
  vent,
  waylight,
} from './parts';
import { LOOKS } from './looks';

export const IV_MINI_ORIGIN = { x: 0, y: 18 * 32 } as const;

/**
 * Where each mini-dungeon opens in the world: the stamp that marks it and its top left. The portal
 * is the stamp's bottom middle. Found once on the baked map (open ground with a free ring, in the
 * place the region doc names) and kept as data. The three in Anvil Rest have no stamp: their hatches
 * stand in the town's own lanes.
 */
export const IV_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  // A hatch in the lane south of the Broken Pick's yard.
  im1: { x: 144, y: 193 },
  im2: { stamp: 'way_im2', x: 104, y: 218 },
  // A trap in the cobbles past the stamp mill's race, off the square.
  im3: { x: 198, y: 162 },
  im4: { stamp: 'way_im4', x: 46, y: 114 },
  im5: { stamp: 'way_im5', x: 216, y: 305 },
  im6: { stamp: 'way_im6', x: 318, y: 107 },
  im7: { stamp: 'way_im7', x: 85, y: 54 },
  im8: { stamp: 'way_im8', x: 294, y: 76 },
  // The assay office's back steps.
  im9: { x: 185, y: 195 },
  im10: { stamp: 'way_im10', x: 86, y: 277 },
  im11: { stamp: 'way_im11', x: 138, y: 234 },
  // The storm hut's cellar, a few steps below the pass shelter.
  im12: { stamp: 'way_im12', x: 206, y: 50 },
};

/** The portal of a mouth: the open middle of the stamp's bottom row. */
export const ivMouthPortal = (n: string): { x: number; y: number } => {
  const m = IV_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const mini = miniMaker({ id: 'ironvale', origin: () => IV_MINI_ORIGIN, mouth: ivMouthPortal });

// ---- im1 Broken Pick Cellar: Tunnel Rats in the ale stores; a cask rolled down the cellar holds the trap door open. ----
const im1 = mini({
  n: 'im1',
  mouth: LOOKS.trapdoor,
  maps: {
    c1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '##.........##',
      '#.o.......o.#',
      '#....a.....p#',
      '#...........#',
      '#.k.......k.#',
      '#...........#',
      '#o.........o#',
      '##......z..##',
      '#####.X.#####',
      '#############',
    ],
    c2: [
      '###########',
      '#oo.....ss#',
      '#o.......s#',
      '#....c....#',
      '#.k.......#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { c1: [0, 0], c2: [1, 0] },
  keys: { o: 'casks', s: 'sacks', k: 'spawner.ivd_tunnel_rat', c: '+chest' },
  rooms: { c1: { keys: { a: '+cask', p: '+plate', g: '+gate' }, extra: { reset: true } } },
  ways: [['c1', 'c2', 'A']],
  parts: [
    cart('im1_cask', 'dungeon.im1.c1', 'im1_gate'),
    plate('im1_plate'),
    gate('im1_gate', 'im1_plate'),
    chest('dungeon.im1', 'im1_chest', { items: [{ item: 'item.iron_ingot', qty: 2 }], coin: 60 }),
  ],
  minutes: 6,
});

// ---- im2 Copperbottom Shaft 2: a flooded shaft; Tinkering 25 sets the old pump going and drains the sump, or dive it. ----
const im2 = mini({
  n: 'im2',
  maps: {
    s1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.....y.###',
      '##..t...t..##',
      '##f........##',
      '##.........##',
      '##..p...z..##',
      '###.......###',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    s2: [
      '###########',
      '##..c..t.##',
      '#.........#',
      '#.k.....q.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { s1: [2, 0], s2: [3, 0] },
  keys: {
    t: 'crates',
    k: 'spawner.ivd_tunnel_crawler',
    q: 'spawner.ivd_tunnel_rat',
    c: '+chest',
  },
  rooms: { s1: { keys: { f: '+sump', p: '+pump', y: '+dive_b', z: '+dive_a' } } },
  ways: [['s1', 's2', 'A']],
  parts: [
    skilled('im2_pump', 'tinkering', 25),
    flood('im2_sump', 'im2_pump', 'low', 9, 1),
    // The other way under it, for whoever would sooner hold their breath (POW-M9-02).
    diveHole('im2_dive_a', 'im2', 'a'),
    diveHole('im2_dive_b', 'im2', 'b'),
    chest('dungeon.im2', 'im2_chest', { items: [{ item: 'item.copper_ore', qty: 6 }], coin: 70 }),
  ],
  skills: ['skill.tinkering'],
  minutes: 6,
});

// ---- im3 Stamp Mill: the stamps still fall in their rows, each on its beat; walk the gaps between them. ----
const im3 = mini({
  n: 'im3',
  mouth: LOOKS.plate,
  maps: {
    h1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '###.......###',
      '###.v.v.v.###',
      '###.......###',
      '###.v.v.v.###',
      '###.......###',
      '###.v.v.v.###',
      '###.......###',
      '#####...#####',
      '#####.X.#####',
      '#############',
    ],
    h2: [
      '###########',
      '#tt.....tt#',
      '#....c....#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { h1: [4, 0], h2: [5, 0] },
  keys: { t: 'crates', k: 'spawner.ivd_rock_beetle', c: '+chest' },
  rooms: { h1: { keys: { v: '+stamp' } }, h2: { keys: { t: 'cog' } } },
  ways: [['h1', 'h2', 'A']],
  parts: [
    vent('im3_stamp', '_bolt', { radius: 14, telegraph: 30, active: 8, period: 90, damage: 30 }),
    chest('dungeon.im3', 'im3_chest', { items: [{ item: 'item.iron_ore', qty: 6 }], coin: 60 }),
  ],
  minutes: 6,
});

// ---- im4 Ashhawk Spire: the nest perch over the stair is shot down with the old bolt thrower, and the way up is clear. ----
const im4 = mini({
  n: 'im4',
  maps: {
    p1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '####..T..####',
      '###.......###',
      '##..k...k..##',
      '##.........##',
      '###...u...###',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    p2: [
      '###########',
      '##nn...nn##',
      '#....c....#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { p1: [6, 0], p2: [7, 0] },
  keys: { n: 'nest', k: 'spawner.ivd_ashhawk', c: '+chest' },
  rooms: { p1: { keys: { T: '+perch', g: '+gate', u: '+bolt' } } },
  ways: [['p1', 'p2', 'A']],
  parts: [
    thrower('im4_bolt', 0),
    target('im4_perch'),
    gate('im4_gate', 'im4_perch'),
    chest('dungeon.im4', 'im4_chest', { items: [{ item: 'item.duck_feather', qty: 4 }], coin: 70 }),
  ],
  minutes: 7,
});

// ---- im5 Glowworm Grotto: two dark caves; a grub lantern by each door, once lit, stays lit. ----
const im5 = mini({
  n: 'im5',
  maps: {
    g1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###..l....###',
      '##....k....##',
      '##.O.....O.##',
      '##....l....##',
      '###.......###',
      '####.k...####',
      '#####...#####',
      '#####.X.#####',
      '#############',
    ],
    g2: [
      '###########',
      '##...c...##',
      '#.l.....l.#',
      '#....k....#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { g1: [8, 0], g2: [9, 0] },
  keys: { k: 'spawner.ivd_glowworm_grub', c: '+chest' },
  rooms: {
    g1: { keys: { l: '+lantern_a' }, extra: { dark: true } },
    g2: { keys: { l: '+lantern_b' }, extra: { dark: true } },
  },
  ways: [['g1', 'g2', 'A']],
  parts: [
    waylight('im5_lantern_a'),
    waylight('im5_lantern_b'),
    chest('dungeon.im5', 'im5_chest', { items: [{ item: 'item.glowcap', qty: 4 }], coin: 60 }),
  ],
  minutes: 7,
});

// ---- im6 Smelter Ruin: steam bursts from the old flues on a cycle; Sulfur Slimes in the pipes. ----
const im6 = mini({
  n: 'im6',
  maps: {
    r1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.v...v.###',
      '###.......###',
      '##..v.k.v..##',
      '##.........##',
      '###.v...v.###',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    r2: [
      '###########',
      '#pp..c..pp#',
      '#.........#',
      '#.k.....k.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { r1: [10, 0], r2: [11, 0] },
  keys: { p: 'vat', k: 'spawner.ivd_sulfur_slime', c: '+chest' },
  rooms: { r1: { keys: { v: '+flue' } } },
  ways: [['r1', 'r2', 'A']],
  parts: [
    vent('im6_flue', '_steam', { radius: 24, telegraph: 40, active: 14, period: 140, damage: 35 }),
    chest('dungeon.im6', 'im6_chest', { items: [{ item: 'item.ember_coal', qty: 4 }], coin: 70 }),
  ],
  minutes: 6,
});

// ---- im7 Old Works Hall: Stone Sentinels that move only while you are not looking at them; the lever at the hall's foot lifts the gate. ----
const im7 = mini({
  n: 'im7',
  maps: {
    w1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '##.........##',
      '##.O.....O.##',
      '##..s...s..##',
      '##.........##',
      '##.O..s..O.##',
      '##.........##',
      '##l........##',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    w2: [
      '###########',
      '##m..c..m##',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { w1: [12, 0], w2: [13, 0] },
  keys: { m: 'statue', s: 'spawner.ivu_stone_sentinel', c: '+chest' },
  rooms: { w1: { keys: { l: '+lever', g: '+gate' } } },
  ways: [['w1', 'w2', 'A']],
  parts: [
    lever('im7_lever', { latch: true }),
    gate('im7_gate', 'im7_lever'),
    chest('dungeon.im7', 'im7_chest', { items: [{ item: 'item.deepiron_ore', qty: 3 }], coin: 80 }),
  ],
  minutes: 8,
});

// ---- im8 Bear Cave: a Crag Bear's den, and its store of honey; take it and go quietly, or fight. ----
const im8 = mini({
  n: 'im8',
  maps: {
    b1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '###.......###',
      '###..O....###',
      '###.......###',
      '####...O..###',
      '####......###',
      '#####.....###',
      '#####.X.#####',
      '#############',
    ],
    b2: [
      '#############',
      '##hh.....hh##',
      '#...........#',
      '#....c......#',
      '#.......k...#',
      '#...........#',
      '##.........##',
      '#####.A.#####',
      '#############',
    ],
  },
  cells: { b1: [14, 0], b2: [15, 0] },
  keys: { h: 'nest', k: 'spawner.ivd_crag_bear', c: '+chest' },
  rooms: {},
  ways: [['b1', 'b2', 'A']],
  parts: [
    chest('dungeon.im8', 'im8_chest', { items: [{ item: 'item.honey_cake', qty: 3 }], coin: 60 }),
  ],
  minutes: 6,
});

// ---- im9 Assay Vault: the old ledgers (Deciphering) and a tally give the order of three bells. ----
const im9 = mini({
  n: 'im9',
  mouth: LOOKS.vault,
  maps: {
    v1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '##.........##',
      '##.L.....L.##',
      '##.........##',
      '##..1.2.3..##',
      '##.........##',
      '##.t..n..t.##',
      '###.......###',
      '#####.X.#####',
      '#############',
    ],
    v2: [
      '###########',
      '#d..c...dd#',
      '#.........#',
      '#.........#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { v1: [16, 0], v2: [17, 0] },
  keys: { t: 'shelf', d: 'desk', c: '+chest' },
  rooms: {
    v1: {
      keys: {
        L: '+ledger',
        n: '+tally',
        '1': '+bell_a',
        '2': '+bell_b',
        '3': '+bell_c',
        g: '+gate',
      },
    },
  },
  ways: [['v1', 'v2', 'A']],
  parts: [
    // Rung as the grades came in: the right-hand bell, then the left, the middle one last.
    bell('im9_bell_a', 'im9', 2, { sprite: 'prop.dg_bell' }),
    bell('im9_bell_b', 'im9', 3, { sprite: 'prop.dg_bell' }),
    bell('im9_bell_c', 'im9', 1, { sprite: 'prop.dg_bell' }),
    tablet('im9_ledger'),
    reading('im9_tally', 'board'),
    gate('im9_gate', 'im9_bell_b'),
    chest('dungeon.im9', 'im9_chest', { items: [{ item: 'item.garnet', qty: 2 }], coin: 90 }),
  ],
  minutes: 6,
});

// ---- im10 The Gorge Bridge: a broken trestle over the drop; Woodworking 25 lays the missing planks, or climb across the cut rock (POW-M9-04). ----
const im10 = mini({
  n: 'im10',
  maps: {
    b1: [
      '#############',
      '#####.A.#####',
      '####.....####',
      '####.....####',
      '####l_g__####',
      '####._.__####',
      '####l_.__####',
      '####.....####',
      '####..j..####',
      '####.....####',
      '#####.X.#####',
      '#############',
    ],
    b2: [
      '###########',
      '##..c....##',
      '#.........#',
      '#.k.....q.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { b1: [18, 0], b2: [19, 0] },
  keys: { k: 'spawner.ivd_scree_snake', q: 'spawner.ivd_rock_beetle', c: '+chest' },
  rooms: { b1: { keys: { g: '+planks', j: '+timbers', l: '+ledge' } } },
  ways: [['b1', 'b2', 'A']],
  parts: [
    skilled('im10_timbers', 'woodworking', 25),
    gate('im10_planks', 'im10_timbers'),
    // The second way over: two ledges in the cut rock, for a climber (POW-M9-04).
    {
      kind: 'fixture.im10_ledge',
      type: 'ledge',
      sprite: 'prop.block',
      size: 12,
      climb: { skill: 'skill.athletics', points: 30, stamina: 30 },
    },
    chest('dungeon.im10', 'im10_chest', { items: [{ item: 'item.larch_log', qty: 4 }], coin: 70 }),
  ],
  skills: ['skill.woodworking', 'skill.athletics'],
  minutes: 6,
});

// ---- im11 Cart Graveyard: a siding full of wrecked carts; shove the loose one onto the points plate and the buffer gate swings. ----
const im11 = mini({
  n: 'im11',
  maps: {
    y1: [
      '#############',
      '#####.A.#####',
      '#####...#####',
      '######g######',
      '##.........##',
      '#.w.......w.#',
      '#....a......#',
      '#...........#',
      '#.k..p...q..#',
      '#.w.......w.#',
      '##......z..##',
      '#####.X.#####',
      '#############',
    ],
    y2: [
      '###########',
      '#ww..c..ww#',
      '#.........#',
      '#.k.....q.#',
      '##.......##',
      '####.A.####',
      '###########',
    ],
  },
  cells: { y1: [20, 0], y2: [21, 0] },
  keys: {
    w: 'cart',
    k: 'spawner.ivd_tunnel_crawler',
    q: 'spawner.ivd_tunnel_rat',
    c: '+chest',
  },
  rooms: { y1: { keys: { a: '+wreck', p: '+plate', g: '+gate' }, extra: { reset: true } } },
  ways: [['y1', 'y2', 'A']],
  parts: [
    block('im11_wreck', 'dungeon.im11.y1', 'im11_gate'),
    plate('im11_plate'),
    gate('im11_gate', 'im11_plate'),
    chest('dungeon.im11', 'im11_chest', { items: [{ item: 'item.rivets', qty: 6 }], coin: 70 }),
  ],
  minutes: 6,
});

/** Set by the storm hut's chest: the key to the ice chimney's last rest point. */
export const PASS_SHELTER_FLAG = 'ironvale.pass_shelter_key';
// ---- im12 Pass Shelter: a storm hut under the high pass, its board on the ice chimney and a store of climbing gear. ----
const im12 = mini({
  n: 'im12',
  maps: {
    h1: [
      '###########',
      '####.A.####',
      '###.....###',
      '##.b...w.##',
      '##.......##',
      '##.f...d.##',
      '###..X..###',
      '###########',
    ],
    h2: ['#########', '##.c.s.##', '#.......#', '##.....##', '###.A.###', '#########'],
  },
  cells: { h1: [22, 0], h2: [23, 0] },
  keys: { b: 'bunk', d: 'desk', f: 'brazier', s: 'shelf', c: '+chest' },
  rooms: { h1: { keys: { w: '+board' } } },
  ways: [['h1', 'h2', 'A']],
  parts: [
    reading('im12_board', 'board'),
    chest(
      'dungeon.im12',
      'im12_chest',
      { items: [{ item: 'item.rope', qty: 3 }], coin: 50 },
      { setsFlag: PASS_SHELTER_FLAG },
    ),
  ],
  minutes: 5,
});

export const IV_MINIS = [im1, im2, im3, im4, im5, im6, im7, im8, im9, im10, im11, im12] as const;
