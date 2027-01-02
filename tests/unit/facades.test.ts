import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../src/content/sprites';
import { FRONTS, frontAt, type FrontMap } from '../../src/content/world/facades';
import { TILESET } from '../../src/content/world/tileset';

const ID: Record<string, number> = Object.fromEntries(
  Object.entries({
    p: 'tile.wall_plaster',
    w: 'tile.wall_window',
    d: 'tile.wall_door',
    t: 'tile.wall_timber',
    b: 'tile.wall_bark',
    B: 'tile.wall_bark_window',
  }).map(([k, id]) => [k, TILESET.indexOf(id) + 1]),
);
/** A front from rows of letters, with a roof over the first `roof` rows. */
const house = (rows: readonly string[], roof = 1): FrontMap => ({
  object: (x, y) => ID[rows[y]?.[x] ?? ''] ?? 0,
  roofed: (x, y) => y >= 0 && y < roof && (rows[y]?.[x] ?? '') !== '',
});

describe('house fronts', () => {
  const map = house(['ppp', 'ppp', 'ppp', 'ppp', 'wdp']);

  it('puts a window over a window, two rows up at least, and nothing but wall elsewhere', () => {
    expect(frontAt(map, 0, 1)![1]).toMatch(/^window_/);
    expect(frontAt(map, 1, 1)![1]).toBe('eave');
    expect(frontAt(map, 2, 1)![1]).toBe('eave');
    expect(frontAt(house(['pp', 'pp', 'wd']), 0, 1)![1]).toBe('eave');
  });

  it('tells the row over the door from the rows between', () => {
    expect(frontAt(map, 0, 2)![1]).toBe('mid');
    expect(frontAt(map, 0, 3)![1]).toBe('floor');
  });

  it('leaves the lowest row, what is under the roof, and a low wall as the map has them', () => {
    for (let x = 0; x < 3; x++) expect(frontAt(map, x, 4)).toBeNull();
    expect(frontAt(map, 0, 0)).toBeNull();
    expect(frontAt(house(['ttt'], 0), 1, 0)).toBeNull();
    // No roof at all: the walls of a room seen from above.
    for (let y = 0; y < 4; y++) expect(frontAt(house(['t', 't', 't', 't'], 0), 0, y)).toBeNull();
  });

  it('only adds windows to a wall whose courses run on', () => {
    const bark = house(['bb', 'bb', 'bb', 'Bb']);
    expect(frontAt(bark, 0, 1)).toEqual(['tile.wall_bark_window', 'base']);
    expect(frontAt(bark, 1, 1)).toBeNull();
  });

  it('names pictures that are baked', () => {
    const frames = new Set(
      SPRITES.flatMap((s) => Object.keys(s.frames).map((f) => `${s.id}/${f}`)),
    );
    for (const f of FRONTS) {
      for (const [id, frame] of f.window) expect(frames.has(`${id}/${frame}`), id).toBe(true);
      if (f.rows)
        for (const row of ['eave', 'mid', 'floor'])
          expect(frames.has(`${f.rows}/${row}`), `${f.rows} ${row}`).toBe(true);
    }
  });
});
