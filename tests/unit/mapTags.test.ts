import { describe, expect, it } from 'vitest';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { stoneKey } from '../../src/content/world/waystones';
import { NOTE_TAGS, TOWNS } from '../../src/content/world/mapTags';
import { cleanNoteText } from '../../src/sim/kernel/commands';
import { trackPoint } from '../../src/ui/dom/minimap';
import type { MapView } from '../../src/ui/menu/mapModel';
import {
  awayTo,
  glyphOf,
  placeNames,
  readTrack,
  tagAt,
  tagShown,
  tagsOf,
  trackText,
  whereAbouts,
  type MapTag,
} from '../../src/ui/menu/mapTags';

const view = (o: Partial<MapView> = {}): MapView => ({
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  player: { x: 100, y: 100 },
  outside: null,
  percent: 10,
  revealed: 5,
  own: [],
  places: [
    { key: 'place.quarry', placeId: 'quarry', kind: 'landmark', name: 'The quarry', x: 100, y: 40 },
    {
      key: 'place.hearthford',
      placeId: 'hearthford',
      kind: 'landmark',
      name: 'Hearthford',
      x: 110,
      y: 100,
    },
    { key: 'waystone.hearthford', kind: 'waystone', name: 'Hearthford Waystone', x: 112, y: 101 },
    { key: 'waystone.fernside', kind: 'waystone', name: 'Fernside Waystone', x: 20, y: 100 },
    { key: 'rumor.x', kind: 'rumor', name: 'Sails', x: 200, y: 200 },
  ],
  marks: [
    {
      placeId: 'quarry',
      name: 'The quarry',
      x: 100,
      y: 40,
      requests: ['Oil for the lamps'],
      ids: [],
    },
    { placeId: 'barn', name: 'The barn', x: 180, y: 100, requests: ['Hay'], ids: [] },
  ],
  stones: [{ id: 'hearthford', name: 'Hearthford Waystone', attuned: true, block: null, cost: 4 }],
  notes: [
    { id: 7, x: 101, y: 100, text: 'herbs' },
    { id: 8, x: 100, y: 150, text: 'good fishing' },
  ],
  sheet: null,
  points: 0,
  edges: [],
  tides: '',
  ...o,
});

describe('map tags (POW-M8-29)', () => {
  it('lists everything marked once, nearest first, with how far and which way', () => {
    const t = tagsOf(view());
    expect(t.map((x) => x.key)).toEqual([
      'note.7',
      'place.hearthford',
      'waystone.hearthford',
      'note.8',
      'place.quarry',
      'waystone.fernside',
      'ask.barn',
      'rumor.x',
    ]);
    const by = (k: string): MapTag => t.find((x) => x.key === k)!;
    expect(by('place.quarry')).toMatchObject({
      kind: 'place',
      away: '60 steps north',
      requests: ['Oil for the lamps'],
    });
    expect(by('place.hearthford').kind).toBe('town');
    expect(by('ask.barn')).toMatchObject({ kind: 'ask', away: '80 steps east' });
    // A stone in a named town would say the name twice on the picture.
    expect(by('waystone.hearthford').short).toBe('');
    expect(by('waystone.hearthford').stone!.cost).toBe(4);
    expect(by('waystone.fernside').short).toBe('Fernside');
    expect(by('waystone.fernside').stone).toBeNull();
    expect(by('note.7').glyph).not.toBeNull();
    expect(by('note.8').glyph).toBeNull();
  });

  it('says which way in eight words, and says so when the player stands there', () => {
    const at = { x: 0, y: 0 };
    expect(awayTo(at, { x: 30, y: -30 }).text).toBe('42 steps north-east');
    expect(awayTo(at, { x: -10, y: 0 }).text).toBe('10 steps west');
    expect(awayTo(at, { x: 0, y: 10 }).text).toBe('10 steps south');
    expect(awayTo(at, { x: 1, y: 1 }).text).toBe(MAP_STRINGS.hereNow);
    expect(awayTo(null, at)).toEqual({ far: null, text: '' });
  });

  it('hides a kind that is switched off, but keeps a place a request names', () => {
    const t = tagsOf(view());
    const shown = (off: string[]) => t.filter((x) => tagShown(x, new Set(off))).map((x) => x.key);
    expect(shown(['note'])).not.toContain('note.7');
    expect(shown(['place'])).toContain('place.quarry');
    expect(shown(['place', 'ask'])).not.toContain('place.quarry');
    expect(shown(['ask'])).toContain('place.quarry');
  });

  it('places names so none covers another, towns first, and leaves out what does not fit', () => {
    const v = view();
    const o = { w: 300, h: 300, r: 6, line: 14, measure: (s: string) => s.length * 6 };
    const spread = tagsOf(v).map((tag) => ({ tag, x: tag.x * 1.3, y: tag.y * 1.3 }));
    const names = placeNames(spread, o);
    expect(names.length).toBeGreaterThan(3);
    for (const [i, a] of names.entries()) {
      expect(a.box.x).toBeGreaterThanOrEqual(0);
      expect(a.box.x + a.box.w).toBeLessThanOrEqual(o.w);
      for (const b of names.slice(i + 1))
        expect(
          a.box.x < b.box.x + b.box.w &&
            b.box.x < a.box.x + a.box.w &&
            a.box.y < b.box.y + b.box.h &&
            b.box.y < a.box.y + a.box.h,
        ).toBe(false);
    }
    // All in one spot: the request's place is named, then the town if it still can be.
    const heap = tagsOf(v).map((tag, i) => ({ tag, x: 150 + (i % 2), y: 150 }));
    const few = placeNames(heap, o);
    expect(few.length).toBeLessThan(heap.length);
    expect(few[0]!.tag.requests.length).toBeGreaterThan(0);
    expect(few.some((n) => n.text === 'Hearthford')).toBe(true);
  });

  it('lands a tap on the nearest mark within a finger, or on none', () => {
    const marks = [
      { x: 10, y: 10 },
      { x: 30, y: 10 },
    ];
    expect(tagAt(marks, 24, 12)).toBe(marks[1]);
    expect(tagAt(marks, 100, 100)).toBeNull();
  });

  it('has ready-made tags that are plain notes with their own pictures', () => {
    const seen = new Set<string>();
    for (const n of NOTE_TAGS) {
      const text = MAP_STRINGS.tags[n.id];
      expect(cleanNoteText(text)).toBe(text);
      expect(glyphOf(text)).toBe(n.glyph);
      expect(n.glyph).toHaveLength(7);
      for (const row of n.glyph) expect(row).toMatch(/^[.#]{7}$/);
      seen.add(n.glyph.join());
    }
    expect(seen.size).toBe(NOTE_TAGS.length);
    expect(glyphOf('my camp')).toBeNull();
  });

  it('knows every town by a named place', () => {
    const ids = new Set(Object.values(MAP_PLACES).flatMap((l) => l.map((p) => p.id)));
    for (const t of TOWNS) expect(ids.has(t), t).toBe(true);
  });

  it('keeps what the small map points to in a line of text, and refuses a bad one', () => {
    const t = { region: 'ironvale', x: 12, y: 340, name: 'Here | there' };
    expect(readTrack(trackText(t))).toEqual(t);
    for (const bad of [undefined, '', 'x', 'a|b|c|d', 'a|1|2']) expect(readTrack(bad)).toBeNull();
  });

  it('points from the edge of the small map to a place outside it', () => {
    expect(trackPoint({ x: 110, y: 100 }, { x: 100, y: 100 })).toEqual({
      x: 29,
      y: 24,
      edge: false,
    });
    const far = trackPoint({ x: 100, y: -900 }, { x: 100, y: 100 });
    expect(far.edge).toBe(true);
    expect(far.x).toBe(24);
    expect(far.y).toBeGreaterThanOrEqual(3);
    expect(far.y).toBeLessThan(24);
  });
});

describe('where the sea set the player down (POW-M9-28)', () => {
  it('is told from the nearest Waystone touched, or from the hub before the first', () => {
    expect(whereAbouts({ x: 188, y: 186 }, 'saltreach', [])).toBe(
      'You are 42 steps south of Harbor Square.',
    );
    const met = [stoneKey('saltreach', 'lampwick'), stoneKey('saltreach', 'harbor_square')];
    expect(whereAbouts({ x: 206, y: 250 }, 'saltreach', met)).toMatch(
      /^You are 6 steps west of Lampwick/,
    );
  });

  it('is left unsaid beside the stone, below ground, and in a land with none', () => {
    expect(whereAbouts({ x: 188, y: 145 }, 'saltreach', [])).toBe('');
    expect(whereAbouts({ x: 10, y: 390 }, 'saltreach', [])).toBe('');
    expect(whereAbouts({ x: 1, y: 1 }, 'nowhere', [])).toBe('');
  });
});
