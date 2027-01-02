import { MAP_STRINGS as S } from '../../content/strings/map';
import { fill } from '../../content/strings/skills';
import { TIDE_STRINGS } from '../../content/strings/tide';
import { NOTE_TAGS, TOWNS, type TagGlyph } from '../../content/world/mapTags';
import { HUB_STONES, WAYSTONES, stoneKey } from '../../content/world/waystones';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { stoneIn, stoneName } from '../../sim/waystoneAt';
import { landEnd } from './mapGround';
import type { MapView, StoneView } from './mapModel';

/**
 * What stands on the map, as one list of tags (POW-M8-29): each with its kind, its name, how far
 * off it is, and what can be done with it. Also where names fit on the picture, and what a tap
 * lands on. Pure: no DOM, so the rules are tested.
 */

export type TagKind = 'town' | 'place' | 'stone' | 'own' | 'ask' | 'note' | 'rumor';
export const TAG_KINDS: readonly TagKind[] = [
  'town',
  'place',
  'stone',
  'own',
  'ask',
  'note',
  'rumor',
];

export interface MapTag {
  key: string;
  kind: TagKind;
  /** The whole name, for the card and the lists. */
  name: string;
  /** The name as drawn on the picture. Empty for one that would only repeat another. */
  short: string;
  x: number;
  y: number;
  /** A circle to search round it, in tiles, for a thing nobody can place exactly (POW-M8-31). */
  r?: number;
  /** Steps from the player, and which way, or null with no player on the map. */
  far: number | null;
  away: string;
  /** Titles of the requests under way that name it. */
  requests: string[];
  /** An attuned Waystone's travel, or null. */
  stone: StoneView | null;
  /** The note's id, for a note. */
  note: number | null;
  /** The little picture of a ready-made tag. */
  glyph: TagGlyph | null;
}

/** The picture of a note whose words are a ready-made tag, whatever the case. */
export function glyphOf(text: string): TagGlyph | null {
  const t = text.trim().toLowerCase();
  return NOTE_TAGS.find((n) => S.tags[n.id].toLowerCase() === t)?.glyph ?? null;
}

/** "42 steps north-east" from the player to a tile. */
export function awayTo(
  from: { x: number; y: number } | null,
  to: { x: number; y: number },
): { far: number | null; text: string } {
  if (!from) return { far: null, text: '' };
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const far = Math.round(Math.hypot(dx, dy));
  if (far < 3) return { far, text: S.hereNow };
  const at = ((Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) % 8) + 8) % 8;
  return { far, text: fill(S.away, { n: far, dir: S.dirs[at]! }) };
}

/**
 * "You are 42 steps south of Harbor Square.": a tile told from the nearest Waystone the player has
 * touched in this region, or from its hub's before the first one (POW-M9-28). Nothing below ground.
 */
export function whereAbouts(
  at: { x: number; y: number },
  region: string,
  attuned: readonly string[],
): string {
  const all = WAYSTONES[region] ?? [];
  const met =
    region === UNWRITTEN
      ? attuned.flatMap((k) => {
          const [r, id] = k.split(':') as [string, string];
          return (r === region && stoneIn(region, id)) || [];
        })
      : all.filter((w) => attuned.includes(stoneKey(region, w.id)));
  const from = (met.length > 0 ? met : all.filter((w) => w.id === HUB_STONES[region])).sort(
    (a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y),
  )[0];
  const name = from && stoneName(region, from.id);
  if (!from || !name || at.y >= landEnd(region)) return '';
  const away = awayTo(from, at);
  return (away.far ?? 0) < 3
    ? ''
    : fill(TIDE_STRINGS.where, { away: away.text, place: name.replace(/ Waystone$/, '') });
}

/**
 * Where the way to a tile starts: the player, or the door they came in by when they are inside
 * and the tile is not (POW-M8-31). Rooms below ground stand far from their doors on the grid.
 */
export function awayFrom(
  v: Pick<MapView, 'player' | 'outside' | 'region'>,
  to: { x: number; y: number },
): { x: number; y: number } | null {
  return v.outside && to.y < landEnd(v.region) ? v.outside : v.player;
}

/** Everything marked, nearest first. */
export function tagsOf(v: MapView): MapTag[] {
  const out: MapTag[] = [];
  const add = (t: Pick<MapTag, 'key' | 'kind' | 'name' | 'x' | 'y'> & Partial<MapTag>): MapTag => {
    const a = awayTo(awayFrom(v, t), t);
    const tag: MapTag = {
      short: t.name,
      far: a.far,
      away: a.text,
      requests: [],
      stone: null,
      note: null,
      glyph: null,
      ...t,
    };
    out.push(tag);
    return tag;
  };
  const named = new Set(v.places.map((p) => p.placeId).filter((x) => x !== undefined));
  for (const p of v.places) {
    const id = p.placeId ?? p.key.slice(p.key.indexOf('.') + 1);
    const asked = v.marks.find((m) => m.placeId === id)?.requests ?? [];
    if (p.kind === 'waystone')
      add({
        key: p.key,
        kind: 'stone',
        name: p.name,
        // "Hearthford" stands beside its stone already.
        short: named.has(id) ? '' : p.name.replace(/ Waystone$/, ''),
        x: p.x,
        y: p.y,
        stone: v.stones.find((s) => s.id === id && !s.region) ?? null,
      });
    else
      add({
        key: p.key,
        kind: p.kind === 'landmark' ? (TOWNS.has(id) ? 'town' : 'place') : p.kind,
        name: p.name,
        x: p.x,
        y: p.y,
        requests: asked,
      });
  }
  // A place a request names is on the map before its ground is uncovered.
  for (const m of v.marks) {
    const at = out.find((t) => t.key === `place.${m.placeId}` || t.key === `landmark.${m.placeId}`);
    if (!at)
      add({
        key: `ask.${m.placeId}`,
        kind: 'ask',
        name: m.name,
        x: m.x,
        y: m.y,
        ...(m.r ? { r: m.r } : {}),
        requests: m.requests,
      });
  }
  for (const n of v.notes)
    add({
      key: `note.${n.id}`,
      kind: 'note',
      name: n.text,
      x: n.x,
      y: n.y,
      note: n.id,
      glyph: glyphOf(n.text),
    });
  return out.sort((a, b) => (a.far ?? 0) - (b.far ?? 0) || a.name.localeCompare(b.name));
}

/** True when a tag shows with these kinds switched off. A place a request names shows as either. */
export function tagShown(t: MapTag, off: ReadonlySet<string>): boolean {
  if (t.requests.length > 0 && !off.has('ask')) return true;
  return !off.has(t.kind);
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const hits = (a: Box, b: Box): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const RANK: Record<TagKind, number> = {
  ask: 0,
  town: 1,
  stone: 2,
  place: 3,
  own: 4,
  note: 5,
  rumor: 6,
};

/**
 * Which names fit on the picture and where: the ones that matter most first, each under its mark,
 * or over it, or to a side, wherever it covers no other name, no mark, and stays inside. Towns and
 * places a request names may cover a mark if they must. A name with no room is left out, and comes
 * back as the player zooms in.
 */
export function placeNames(
  tags: readonly { tag: MapTag; x: number; y: number }[],
  o: { w: number; h: number; r: number; line: number; measure: (s: string) => number },
): { text: string; box: Box; tag: MapTag }[] {
  const marks: Box[] = tags.map((t) => ({ x: t.x - o.r, y: t.y - o.r, w: o.r * 2, h: o.r * 2 }));
  const out: { text: string; box: Box; tag: MapTag }[] = [];
  const order = tags
    .map((t, i) => ({ ...t, i }))
    .filter((t) => t.tag.short !== '')
    .sort(
      (a, b) =>
        RANK[a.tag.requests.length > 0 ? 'ask' : a.tag.kind] -
          RANK[b.tag.requests.length > 0 ? 'ask' : b.tag.kind] ||
        (a.tag.far ?? 0) - (b.tag.far ?? 0),
    );
  const gap = 2;
  for (const t of order) {
    const w = Math.ceil(o.measure(t.tag.short)) + 6;
    const h = o.line;
    const spots: Box[] = [
      { x: t.x - w / 2, y: t.y + o.r + gap, w, h },
      { x: t.x - w / 2, y: t.y - o.r - gap - h, w, h },
      { x: t.x + o.r + gap, y: t.y - h / 2, w, h },
      { x: t.x - o.r - gap - w, y: t.y - h / 2, w, h },
    ];
    const free = spots.filter(
      (b) =>
        b.x >= 0 &&
        b.y >= 0 &&
        b.x + b.w <= o.w &&
        b.y + b.h <= o.h &&
        !out.some((p) => hits(p.box, b)),
    );
    const clear = free.find((b) => !marks.some((m, i) => i !== t.i && hits(m, b)));
    // A town, or a place a request names, is worth covering a lesser mark for.
    const must = t.tag.kind === 'town' || t.tag.requests.length > 0;
    const box = clear ?? (must ? free[0] : undefined);
    if (box) out.push({ text: t.tag.short, box, tag: t.tag });
  }
  return out;
}

/** The mark a tap lands on: the nearest within a finger's reach, or null. */
export function tagAt<T extends { x: number; y: number }>(
  marks: readonly T[],
  x: number,
  y: number,
  reach = 22,
): T | null {
  let best: T | null = null;
  let d = reach;
  for (const m of marks) {
    const n = Math.hypot(m.x - x, m.y - y);
    if (n <= d) {
      best = m;
      d = n;
    }
  }
  return best;
}

// ---- The place the small map points to. A setting, not part of the save. ----

/** This close to the place, the small map has done its job and stops pointing. */
export const TRACK_DONE_TILES = 5;

export interface Track {
  region: string;
  x: number;
  y: number;
  name: string;
}
export const trackText = (t: Track): string => `${t.region}|${t.x}|${t.y}|${t.name}`.slice(0, 120);

export function readTrack(s: string | undefined): Track | null {
  const [region, x, y, ...name] = (s ?? '').split('|');
  const nx = Number(x);
  const ny = Number(y);
  if (!region || name.length === 0 || !Number.isInteger(nx) || !Number.isInteger(ny)) return null;
  return { region, x: nx, y: ny, name: name.join('|') };
}
