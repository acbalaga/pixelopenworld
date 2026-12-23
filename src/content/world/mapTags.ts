/**
 * How the map tags things (POW-M8-29): which named places are towns, so their names are drawn
 * first, and the ready-made tags a player can leave with one tap. A tag is an ordinary note: its
 * little picture comes from its text, so nothing new is saved.
 */

/** Places people live in. Their names show on the map from the farthest zoom. */
export const TOWNS: ReadonlySet<string> = new Set([
  'hearthford',
  'millbrook',
  'reedmouth',
  'stonecrop',
  'mossgate',
  'barkhollow',
  'port_brine',
  'gullrock',
  'lampwick',
  'anvil_rest',
  'copperbottom',
  'cinderwell',
  'oathhold',
]);

/** A 7 x 7 picture, `#` for ink. */
export type TagGlyph = readonly string[];

export interface NoteTag {
  id: 'herbs' | 'ore' | 'wood' | 'fish' | 'chest' | 'danger' | 'back';
  glyph: TagGlyph;
}

export const NOTE_TAGS: readonly NoteTag[] = [
  {
    id: 'herbs',
    glyph: ['...#...', '.#.#.#.', '.##.##.', '..###..', '.#.#.#.', '..###..', '...#...'],
  },
  {
    id: 'ore',
    glyph: ['.......', '..##...', '.####..', '.#####.', '#######', '#######', '.#####.'],
  },
  {
    id: 'wood',
    glyph: ['...#...', '..###..', '.#####.', '..###..', '.#####.', '#######', '...#...'],
  },
  {
    id: 'fish',
    glyph: ['.......', '.###..#', '#####.#', '#.#####', '#####.#', '.###..#', '.......'],
  },
  {
    id: 'chest',
    glyph: ['.......', '.#####.', '#######', '###.###', '#######', '#######', '.......'],
  },
  {
    id: 'danger',
    glyph: ['.#####.', '#######', '#..#..#', '#######', '.##.##.', '.#####.', '.#.#.#.'],
  },
  {
    id: 'back',
    glyph: ['...#...', '..##...', '.######', '..##..#', '...#..#', '......#', '..#####'],
  },
];
