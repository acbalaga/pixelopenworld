import { fill } from '../../content/strings/skills';
import { LATE } from '../../content/strings/late';
import { FAR_MAP_STRINGS, FAR_PAGE_STRINGS as P } from '../../content/strings/unwritten';
import { clueId, CLUES, handmadeId, HANDMADE, TRAILS } from '../../content/world/unwritten/ids';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { FAR_WAYS, farLanding } from '../../content/world/unwritten/ways';
import type { SimState } from '../../sim/state';
import { attunedIn } from '../../sim/systems/waystones';
import { stoneIn, stoneName } from '../../sim/waystoneAt';
import { awayTo } from './mapTags';

const ALONE = HANDMADE - TRAILS * (CLUES + 1);

/** Which stop of which trail a handmade place is, or null for one that stands alone. */
const stopOf = (n: number): { trail: number; stop: number } | null =>
  n < ALONE
    ? null
    : { trail: Math.floor((n - ALONE) / (CLUES + 1)), stop: (n - ALONE) % (CLUES + 1) };

/** What a place that can be found out there is called, or null for one with no name (yet). */
export function placeName(id: string): string | null {
  const m = /^m\.(\d+)$/.exec(id);
  if (!m) return stoneName(UNWRITTEN, id);
  const n = Number(m[1]);
  const at = stopOf(n);
  const name = at ? LATE.far?.trails[at.trail]?.stops[at.stop] : LATE.far?.alone[n];
  return name ?? null;
}

/** A clue as it is read: the trail it is on, which of the three it is, and its words. Null for no clue. */
export function clueOf(id: string): { title: string; text: string } | null {
  const m = /^c\.(\d+)\.(\d+)$/.exec(id);
  const [trail, n] = [Number(m?.[1]), Number(m?.[2])];
  const t = m ? LATE.far?.trails[trail] : undefined;
  const text = LATE.far?.clue(trail, n);
  return t && text ? { title: fill(P.clue, { trail: t.name, n: n + 1, of: CLUES }), text } : null;
}

export interface FarPage {
  /** How far past the edge anybody has been, in words. */
  furthest: string;
  /** Each trail begun, with the clues read of it in their order, and its end once it is found. */
  trails: { name: string; clues: { n: number; text: string }[]; end: string }[];
  /** Everything found, by name, and how to walk back to it. */
  places: { id: string; name: string; from: string }[];
}

/** The Chronicle's page of the Unwritten: only what the player has read and seen there. */
export function farPage(state: SimState): FarPage | null {
  const far = state.far;
  if (!far || (far.furthest === 0 && far.seen.length === 0 && far.read.length === 0)) return null;
  const trails = Array.from({ length: TRAILS }, (_, trail) => {
    const end = handmadeId(ALONE + trail * (CLUES + 1) + CLUES);
    const clues = Array.from({ length: CLUES }, (_, n) => ({ n, id: clueId(trail, n) }))
      .filter((c) => far.read.includes(c.id))
      .map((c) => ({ n: c.n + 1, text: clueOf(c.id)?.text ?? '' }));
    const found = far.seen.includes(end) ? fill(P.end, { name: placeName(end) ?? '' }) : '';
    return { name: LATE.far?.trails[trail]?.name ?? '', clues, end: found };
  }).filter((t) => t.clues.length > 0 || t.end !== '');
  const known = [
    ...FAR_WAYS.map((w) => ({ ...farLanding(w), name: lower(FAR_MAP_STRINGS.ways[w.id]) })),
    ...attunedIn(state, UNWRITTEN).flatMap((id) => {
      const o = stoneIn(UNWRITTEN, id);
      return o ? [{ x: o.x, y: o.y, name: stoneName(UNWRITTEN, id) ?? '' }] : [];
    }),
  ];
  const places = far.seen.flatMap((id) => {
    const at = LATE.far?.at(id) ?? stoneIn(UNWRITTEN, id);
    const name = placeName(id);
    if (!at || !name) return [];
    const off = (k: { x: number; y: number }): number => Math.hypot(k.x - at.x, k.y - at.y);
    const near = [...known].sort((a, b) => off(a) - off(b))[0]!;
    const away = awayTo(near, at);
    const from =
      (away.far ?? 0) < 3 ? P.mended : fill(P.from, { away: away.text, place: near.name });
    return [{ id, name: name.replace(/^the /, 'The '), from }];
  });
  return {
    furthest: far.furthest > 0 ? fill(P.furthest, { n: far.furthest * 32 }) : P.atEdge,
    trails,
    places,
  };
}
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
