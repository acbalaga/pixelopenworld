import type { SpriteDef } from '../types';
import { FIRE, GOLD, ROSE, WOOD, icon, type Ramp } from './iconKit';

/**
 * Gear icons drawn as shapes (POW-M12-31), for the kinds that could not be told apart at 12 px: a
 * spear read as a spoon, a skirt as a jar, a ring as a gem. Each is a picture of letters: `0` to `3`
 * is the item's own ramp from dark to light, `a` to `d` its second one, and anything else a color the
 * shape names. The outline is added after, so a drawing keeps clear of the border.
 */
function shape(
  name: string,
  rows: readonly string[],
  main: Ramp,
  second: Ramp = main,
  fixed: Readonly<Record<string, number>> = {},
): SpriteDef {
  const colors: Readonly<Record<string, number>> = {
    ...Object.fromEntries(main.map((c, i) => [String(i), c])),
    ...Object.fromEntries(second.map((c, i) => ['abcd'[i], c])),
    ...fixed,
  };
  return icon(name, (im) => {
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const c = colors[ch];
        if (c === undefined) throw new Error(`icon ${name}: nothing is called ${ch}`);
        im.set(x, y, c);
      }),
    );
  });
}

const HAFT = { W: WOOD[3], w: WOOD[1] } as const;

/** What tells one spear of the line from the next: px put on or moved, by the letters of its shape. */
const SPEAR_MARKS = {
  plain: [],
  // Feathers hung from the tie.
  feathers: [
    [7, 6, 't'],
    [8, 7, 't'],
    [8, 8, 't'],
    [6, 7, 't'],
    [6, 8, 't'],
  ],
  // Lugs either side, to stop what is speared.
  lugs: [
    [4, 4, '3'],
    [5, 4, '2'],
    [7, 6, '2'],
    [7, 7, '1'],
    [5, 5, '2'],
  ],
  // A long broad blade.
  broad: [
    [5, 4, '3'],
    [6, 4, '3'],
    [5, 5, '3'],
    [6, 2, '3'],
    [7, 2, '3'],
    [6, 3, '3'],
    [10, 4, '1'],
  ],
} as const;

/** A leaf of metal on a long shaft, tied below the head. */
export function spear(
  name: string,
  shaft: Ramp,
  head: Ramp,
  tie = FIRE[1],
  mark: keyof typeof SPEAR_MARKS = 'plain',
): SpriteDef {
  const rows = [
    '............',
    '..........3.',
    '........332.',
    '.......3321.',
    '.......321..',
    '......t1....',
    '.....db.....',
    '....db......',
    '...db.......',
    '..db........',
    '.db.........',
    '............',
  ];
  for (const [x, y, c] of SPEAR_MARKS[mark]) {
    const row = rows[y] as string;
    rows[y] = row.slice(0, x) + c + row.slice(x + 1);
  }
  return shape(name, rows, head, shaft, { t: tie });
}

/** A bearded blade at the side of its haft. */
export function axe(name: string, head: Ramp, tie = WOOD[0]): SpriteDef {
  const rows = [
    '............',
    '...332.Ww...',
    '..33222Ww...',
    '.332222Ww...',
    '.322221Ww...',
    '.322211tt...',
    '.3221.Ww....',
    '.321..Ww....',
    '..1...Ww....',
    '.....Ww.....',
    '.....Ww.....',
    '............',
  ];
  return shape(name, rows, head, head, { ...HAFT, t: tie });
}

/** A smith's hammer: a flat face one side, a thin peen the other. */
export function hammer(name: string, head: Ramp, tie = WOOD[0]): SpriteDef {
  const rows = [
    '............',
    '.333........',
    '.3323333....',
    '.332222221..',
    '.33222222111',
    '.22222211...',
    '.222.tt.....',
    '.....Ww.....',
    '.....Ww.....',
    '.....Ww.....',
    '.....Ww.....',
    '............',
  ];
  return shape(name, rows, head, head, { ...HAFT, t: tie });
}

/** A short stick with a cord round its grip and a star of the stone's color at the tip. */
export function wand(name: string, wood: Ramp, gem: Ramp): SpriteDef {
  const rows = [
    '............',
    '.......d....',
    '.......d....',
    '.....cdddb..',
    '.......d....',
    '......2c....',
    '.....32.....',
    '....32......',
    '..t32.......',
    '.tt1........',
    '.t1.........',
    '............',
  ];
  return shape(name, rows, wood, gem, { t: wood[1] });
}

/** A cowl of cloth, with the dark where a face would be. */
export function hood(name: string, c: Ramp): SpriteDef {
  const rows = [
    '............',
    '.....33.....',
    '....3322....',
    '...332222...',
    '..33xxxx21..',
    '..3xxxxxx1..',
    '..3xxxxxx1..',
    '..3xxxxxx1..',
    '..32xxxx21..',
    '.3322222211.',
    '.3232222121.',
    '............',
  ];
  return shape(name, rows, c, c, { x: c[0] });
}

/** A leather cap with flaps over the ears. */
export function cap(name: string, c: Ramp): SpriteDef {
  const rows = [
    '............',
    '....3322....',
    '..33322221..',
    '.3332222221.',
    '.3322222211.',
    '.0000000000.',
    '.332....221.',
    '.332....211.',
    '.32......11.',
    '..1......1..',
    '............',
  ];
  return shape(name, rows, c);
}

/** A skirt with pleats, wide at the hem. */
export function skirt(name: string, c: Ramp): SpriteDef {
  const rows = [
    '............',
    '...000000...',
    '...332221...',
    '...323212...',
    '..33232121..',
    '..32232121..',
    '..32232121..',
    '.3322322111.',
    '.3223221211.',
    '.3223221211.',
    '..1..11..1..',
    '............',
  ];
  return shape(name, rows, c);
}

/** A band with a hole you can see through, and a stone set on top. */
export function ring(name: string, band: Ramp, gem: Ramp): SpriteDef {
  const rows = [
    '....ddcc....',
    '...ddccbb...',
    '....ccbb....',
    '...33cb22...',
    '..33....22..',
    '.33......21.',
    '.32......21.',
    '.32......11.',
    '..22....11..',
    '...222111...',
    '............',
  ];
  return shape(name, rows, band, gem);
}

/** A plain heavy band. */
export function band(name: string, c: Ramp): SpriteDef {
  const rows = [
    '............',
    '............',
    '...333322...',
    '..33222221..',
    '.332....221.',
    '.32......21.',
    '.322....221.',
    '.3332222211.',
    '..33222211..',
    '...222111...',
    '............',
  ];
  return shape(name, rows, c);
}

export const PLAIN_ICONS: readonly SpriteDef[] = [
  // Whittled from one piece, with a cord round the grip.
  shape(
    'dagger_wood',
    [
      '............',
      '.........33.',
      '........332.',
      '.......332..',
      '......332...',
      '.0...332....',
      '.10.332.....',
      '..1032......',
      '...110......',
      '..tw110.....',
      '.tw..10.....',
      '............',
    ],
    WOOD,
    WOOD,
    { t: GOLD[3], w: FIRE[1] },
  ),
  shape(
    'cap_wool',
    [
      '.....dd.....',
      '....dddc....',
      '.....cc.....',
      '...333222...',
      '..33322221..',
      '..33222221..',
      '.3322222211.',
      '.d1d1d1d1c1.',
      '.d1d1d1d1c1.',
      '............',
    ],
    ROSE,
    [41, 42, 43, 3],
  ),
  shape(
    'dish_bread',
    [
      '............',
      '............',
      '....3333....',
      '..33d33d32..',
      '.33d33d33d2.',
      '.3d33d33d22.',
      '.3333333222.',
      '.2222222221.',
      '.1222222211.',
      '..11111111..',
      '............',
    ],
    WOOD,
    GOLD,
  ),
];
