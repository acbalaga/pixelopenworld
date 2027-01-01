import { Terrain } from '../tileset';

/**
 * A few odd spots far out (POW-M11-05). Each is two pictures of the same size or nearly. A letter of one is a
 * cell of its key; a dot is the land's own ground, cleared; a space is the land as it is. `@` and `!` are clear
 * ground too.
 */
export interface OddCell {
  ground?: number;
  detail?: string;
  object?: string;
  overhead?: string;
}
export interface OddPicture {
  rows: readonly string[];
  key: Readonly<Record<string, OddCell>>;
}

const tree = (id: string): OddCell => ({
  object: `tile.${id}_trunk`,
  overhead: `tile.${id}_canopy`,
});
const on = (ground: number, more: OddCell = {}): OddCell => ({ ground, ...more });
const C = Terrain.Cobble;
const row = (ch: string, n: number): string => ch.repeat(n);
const times = (n: number, r: string): string[] => Array.from({ length: n }, () => r);

/** A front seven wide and five deep, as the towns have them: the roof over its top two rows. */
const house = (front: string): Pick<OddPicture, 'rows' | 'key'> => ({
  rows: ['abbbbbc', 'deeeeef', 'ppppppp', 'ppppppp', front],
  key: {
    ...Object.fromEntries(
      [
        ['a', '0l'],
        ['b', '0m'],
        ['c', '0r'],
        ['d', '1l'],
        ['e', '1m'],
        ['f', '1r'],
      ].map(([ch, r]) => [
        ch as string,
        on(C, { object: 'tile.wall_plaster', overhead: `tile.roof_red_${r}` }),
      ]),
    ),
    p: on(C, { object: 'tile.wall_plaster' }),
    w: on(C, { object: 'tile.wall_window' }),
    o: on(C, { object: 'tile.wall_door' }),
    k: on(C),
    h: on(C, { object: 'tile.sr_chair' }),
    L: { object: 'tile.lantern_post' },
    f: { object: 'tile.fence_h' },
    v: { detail: 'tile.flower_white_0' },
  },
});
const plain = house('pwpwpwp');
const good = house('pwpopwp');

const ROAD = { c: on(C), L: { object: 'tile.lantern_post' }, s: { object: 'tile.white_stone' } };
const SQUARE = {
  c: on(C),
  w: on(C, { object: 'tile.wall_plaster' }),
  i: on(C, { object: 'tile.wall_window' }),
  s: on(C, { object: 'tile.wall_shop' }),
  a: on(C, { object: 'tile.wall_plaster', overhead: 'tile.roof_red_0l' }),
  b: on(C, { object: 'tile.wall_plaster', overhead: 'tile.roof_red_0m' }),
  d: on(C, { object: 'tile.wall_plaster', overhead: 'tile.roof_red_0r' }),
  B: on(C, { object: 'tile.stone_bench' }),
  L: on(C, { object: 'tile.lantern_post' }),
  F: on(C, { object: 'tile.cistern' }),
  v: on(C, { detail: 'tile.flower_rose_0' }),
};
const SEATS = {
  B: { object: 'tile.stone_bench' },
  L: { object: 'tile.lantern_post' },
  v: { detail: 'tile.flower_white_0' },
  c: on(C),
};

export const ODD_SPOTS: readonly (readonly [OddPicture, OddPicture])[] = [
  [
    {
      rows: [...times(11, `${row('r', 6)}${row('w', 6)}${row('s', 6)}`), '        @         '],
      key: { r: on(Terrain.RedFloor), w: on(Terrain.WhitePave), s: on(Terrain.Slate) },
    },
    {
      rows: [
        ...times(5, `${row('r', 8)}.${row('w', 8)}.${row('v', 8)}`),
        '.....@....................',
        ...times(5, `${row('v', 8)}.${row('r', 8)}.${row('w', 8)}`),
        '............!.............',
      ],
      key: {
        r: on(Terrain.Grass, { detail: 'tile.flower_rose_0' }),
        w: on(Terrain.Grass, { detail: 'tile.flower_white_0' }),
        v: on(Terrain.Grass, { detail: 'tile.flower_violet_0' }),
      },
    },
  ],
  [
    {
      rows: Array.from({ length: 13 }, (_, y) =>
        y % 3 === 0 ? 'T..T..T..T..T..T..T..T' : y === 7 ? '..........@...........' : row('.', 22),
      ),
      key: { T: tree('tree_oak_0') },
    },
    {
      rows: [
        'a...b..c....d..e....f.',
        '..g....h..i......j....',
        '......................',
        'k...l....m...n..o....p',
        '..q....T......c...a...',
        '......................',
        'b..d....f..g......h..j',
        '.....i....@..k.l......',
        '..........!...........',
        'm..n...o...p....q..a..',
        '....c.......b.......e.',
        '......................',
        'd...h..g...i..k..m...n',
      ],
      key: {
        T: tree('tree_oak_0'),
        a: tree('tree_oak_1'),
        b: tree('tree_oak_2'),
        c: tree('tree_pine_0'),
        d: tree('tree_pine_1'),
        e: tree('tree_pine_2'),
        f: tree('tree_birch_0'),
        g: tree('tree_birch_1'),
        h: tree('tree_blossom_0'),
        i: tree('tree_dead_0'),
        j: tree('tree_dead_1'),
        k: tree('cloudpine_0'),
        l: tree('cloudpine_1'),
        m: tree('ironpalm_0'),
        n: tree('ironpalm_1'),
        o: tree('crownwood_0'),
        p: tree('crownwood_1'),
        q: tree('stone_trunk_0'),
      },
    },
  ],
  [
    { rows: [...plain.rows, '.......', '..@....'], key: plain.key },
    { rows: [...good.rows, 'v..kh.v', 'v@.k.!v', '..Lk...'], key: good.key },
  ],
  [
    {
      rows: [row('c', 27), row('c', 13) + '@' + row('c', 13), row('c', 27)],
      key: { ...ROAD, '@': on(C) },
    },
    {
      rows: [
        'ccc....................',
        'ccc.L..................',
        'ccc....................',
        'ccc....................',
        'ccc....................',
        'ccc....................',
        'ccc....................',
        'cccs!..................',
        'ccccccccccccccccccccccc',
        'cccccccccc@cccccccccccc',
        'ccccccccccccccccccccccc',
        '....................L..',
      ],
      key: { ...ROAD, '@': on(C) },
    },
  ],
  [
    {
      rows: [
        'cccccccccccc',
        'cLccccccccLc',
        'cccccccccccc',
        'ccccBBccccc@',
        'cccccccccccc',
        'cccccFcccccc',
        'cccccccccccc',
        'abbbdccabbbd',
        'wwwwwccwwwww',
        'wiwswccwswiw',
      ],
      key: { ...SQUARE, '@': on(C) },
    },
    {
      rows: [
        'abbbdccabbbd',
        'wwwwwccwwwww',
        'wiwswccwswiw',
        'cccccccccccc',
        'cLccccccccLc',
        'ccccvvvccccc',
        'ccccvFvccc@c',
        'ccccvvvccccc',
        'cccccc!ccccc',
        'cccBBccBBccc',
        'cccccccccccc',
      ],
      key: { ...SQUARE, '@': on(C), '!': on(C) },
    },
  ],
  [
    {
      rows: ['.....', '.....', '..U..', '.....', '.@...'],
      key: { U: { object: 'tile.stair_to_nowhere' } },
    },
    {
      rows: ['.......', '.......', 'L..U..L', '.......', '.B.!.B.', '...@...'],
      key: { U: { object: 'tile.stair_to_nowhere' }, ...SEATS },
    },
  ],
  [
    {
      rows: ['.....', '.ohp.', '.vSv.', '.ohp.', '.....', '..@..'],
      key: {
        o: { object: 'tile.wall_stone_post' },
        p: { object: 'tile.wall_stone_post' },
        h: { object: 'tile.wall_stone_h' },
        v: { object: 'tile.wall_stone_v' },
        S: on(Terrain.Sky),
      },
    },
    {
      rows: ['ccccccc', 'ccohpcc', 'ccvSvcc', 'ccohpcb', 'ccccccc', 'cB.!.Bc', 'ccc@ccc'],
      key: {
        o: on(C, { object: 'tile.wall_stone_post' }),
        p: on(C, { object: 'tile.wall_stone_post' }),
        h: on(C, { object: 'tile.wall_stone_h' }),
        v: on(C, { object: 'tile.wall_stone_v' }),
        S: on(Terrain.Sky),
        c: on(C),
        b: on(C, { object: 'tile.barrel' }),
        B: on(C, { object: 'tile.stone_bench' }),
        '@': on(C),
      },
    },
  ],
  [
    {
      rows: [
        '.........',
        '.........',
        '.........',
        'B..B.B..B',
        '.........',
        'B..B.B..B',
        '...@.....',
        'B..B.B..B',
      ],
      key: SEATS,
    },
    {
      rows: [
        '....vvv....',
        '...vcccv...',
        'L..vcccv..L',
        'B...v!v...B',
        '...........',
        'B..B...B..B',
        '.....@.....',
        '.B..B.B..B.',
        '...........',
        '...B...B...',
      ],
      key: SEATS,
    },
  ],
];

/** The leaf that lies at one, when one does. */
export const leafKind = (n: number): string => `fixture.far_leaf_${n}`;

/** Who may stop by one of them on a day, and what they say. */
export const ODD_PASSERS: readonly { slot: number; sits?: true; line: string }[] = [
  { slot: 15, line: 'walked till i was tired and then a bit more. nice spot, this' },
  { slot: 10, line: 'no reason. it is quiet out here' },
  { slot: 16, line: 'is your map black too? ok good. i thought it was just mine' },
];
