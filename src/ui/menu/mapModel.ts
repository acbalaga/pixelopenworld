/**
 * What the Map tab and the minimap show, as plain data (POW-M4-06). No DOM. The rules live here
 * so they are tested: a landmark appears only once its block is uncovered, a rumor mark sits off
 * its true spot by an amount Cartography shrinks and goes away when the real place is found, and
 * a wake point is never marked.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { RUMORS } from '../../content/world/rumors';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { SUBPX } from '../../sim/kernel/fixed';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import { NO_REGION } from '../../sim/systems/map';
import { FARMING } from '../../content/balance/farming';
import { REQUESTS } from '../../content/requests';
import { MAP_PLACES } from '../../content/world/mapPlaces';
import { requestLog } from '../../sim/requestLog';
import { attunedIn, travelBlock, travelCost, type TravelBlock } from '../../sim/systems/waystones';
import {
  BLOCKS_PER_CHUNK,
  blockOf,
  countRevealed,
  countRevealedIn,
  isRevealed,
  rumorMark,
  type Fog,
} from '../../sim/world/fog';

/** A named spot in tiles. */
export interface Spot {
  id: string;
  x: number;
  y: number;
}

/** What the game knows about the region on screen, from its manifest. Wake points are not part of it. */
export interface MapContext {
  region: string;
  regionName: string;
  chunks: { w: number; h: number };
  landmarks: readonly Spot[];
  waystones: readonly Spot[];
  /** Reachable ground from the bake (POW-M6-29). Without it the percent divides by every block. */
  reachable?: Fog;
  reachableBlocks?: number;
}

export type PlaceKind = 'landmark' | 'waystone' | 'rumor' | 'request';

export interface PlaceView {
  key: string;
  kind: PlaceKind;
  name: string;
  /** Where it is drawn, in world tiles. For a rumor this is the mark, not the true spot. */
  x: number;
  y: number;
  /** A found named place: its area, a circle of `r` tiles, drawn when it is chosen (POW-M6-28). */
  area?: { r: number };
  /** The titles of accepted requests that mark this place. */
  requests?: string[];
}

export interface StoneView {
  id: string;
  name: string;
  attuned: boolean;
  /** Why travel there is refused now, or null. A stone not yet attuned is `unattuned`. */
  block: TravelBlock | null;
  /** Coin the trip costs from where the avatar stands. */
  cost: number;
}

export interface NoteView {
  id: number;
  x: number;
  y: number;
  text: string;
}

export interface MapView {
  region: string;
  regionName: string;
  /** The avatar's tile, or null if there is no avatar. */
  player: { x: number; y: number } | null;
  /** Percent of the region's ground uncovered, 0 to 100. */
  percent: number;
  /** Blocks uncovered, so a view can tell when the picture changed. */
  revealed: number;
  places: PlaceView[];
  /** Waystones attuned, with whether travel is possible now (M4-07). */
  stones: StoneView[];
  notes: NoteView[];
  /** Cartography points, for the rumor precision line. */
  points: number;
}

const TILE = 16;

/** Percent of the ground uncovered: 0 when none, at least 1 once any is, at most 100. */
const percentOf = (n: number, total: number): number =>
  total === 0 ? 0 : Math.min(100, n === 0 ? 0 : Math.max(1, Math.floor((n * 100) / total)));

/** The percent of the region uncovered, for the Rankings and anything else that needs only that. */
export function mapPercentOf(state: SimState, ctx: MapContext): number {
  return progressOf(state.map.fog[ctx.region] ?? {}, ctx).percent;
}

/**
 * Blocks counted and the percent. With the bake's reachable set only blocks in it count, so
 * 100% can be reached; lake and sea blocks the reveal disc touches are drawn but not counted.
 */
function progressOf(fog: Fog, ctx: MapContext): { n: number; percent: number } {
  if (ctx.reachable && ctx.reachableBlocks) {
    const n = countRevealedIn(fog, ctx.reachable);
    return { n, percent: percentOf(n, ctx.reachableBlocks) };
  }
  const total = ctx.chunks.w * ctx.chunks.h * BLOCKS_PER_CHUNK * BLOCKS_PER_CHUNK;
  const n = countRevealed(fog);
  return { n, percent: percentOf(n, total) };
}

/** True once any plot of the Millbrook field has ever been leased. */
export function millbrookLeased(state: SimState): boolean {
  return state.farm.plots.slice(FARMING.plots).some((p) => p.paidUntil > 0);
}

/**
 * Map places the requests in hand name, with the titles of those requests (POW-M6-28). A request
 * in hand is active or ready; done and dropped ones mark nothing.
 */
export function markedPlaces(state: SimState, who: EntityId): Map<string, string[]> {
  const marked = new Map<string, string[]>();
  const log = getComp(state.entities, who, 'journal');
  // The titles come from the request log, which hands the interface text only.
  const titles = new Map(requestLog(state, who).map((r) => [r.id, r.title]));
  for (const [rid, rec] of Object.entries(log?.requests ?? {})) {
    if (rec.state !== 'active' && rec.state !== 'ready') continue;
    const def = REQUESTS[rid] ?? rec.gen;
    if (!def) continue;
    for (const pid of def.marks ?? []) {
      const list = marked.get(pid) ?? [];
      list.push(titles.get(rid) ?? rid);
      marked.set(pid, list);
    }
  }
  return marked;
}

/** Tiles of the marks to draw on the minimap: where requests in hand send the player. */
export function requestMarkTiles(
  state: SimState,
  who: EntityId,
  region: string,
): { x: number; y: number }[] {
  const marked = markedPlaces(state, who);
  return (MAP_PLACES[region] ?? [])
    .filter((p) => marked.has(p.id) && !p.hidden)
    .map((p) => ({ x: p.x, y: p.y }));
}

export function mapView(state: SimState, who: EntityId, ctx: MapContext): MapView {
  const fog = state.map.fog[ctx.region] ?? {};
  const pos = getComp(state.entities, who, 'pos');
  const points = pointsOf(state, who, 'skill.cartography');
  const seen = (x: number, y: number): boolean => isRevealed(fog, blockOf(x), blockOf(y));

  const places: PlaceView[] = [];
  const marked = markedPlaces(state, who);
  for (const l of ctx.landmarks)
    if (seen(l.x, l.y) && l.id in S.landmarks)
      places.push({
        key: `landmark.${l.id}`,
        kind: 'landmark',
        name: S.landmarks[l.id as keyof typeof S.landmarks],
        x: l.x,
        y: l.y,
      });
  for (const m of MAP_PLACES[ctx.region] ?? [])
    if (seen(m.x, m.y) && m.id in S.named)
      places.push({
        key: `place.${m.id}`,
        kind: 'landmark',
        // The Millbrook field is named once Edda has leased it to you (POW-M6-25).
        name:
          m.id === 'millbrook_fields' && millbrookLeased(state)
            ? S.leasedField
            : S.named[m.id as keyof typeof S.named],
        x: m.x,
        y: m.y,
        // A found named place can be chosen and its area outlined (POW-M6-28). Never a hidden one.
        ...(m.hidden ? {} : { area: { r: m.r } }),
        ...(marked.has(m.id) ? { requests: marked.get(m.id) as string[] } : {}),
      });
  for (const m of MAP_PLACES[ctx.region] ?? []) {
    const titles = marked.get(m.id);
    if (!titles || m.hidden || !(m.id in S.named)) continue;
    places.push({
      key: `mark.${m.id}`,
      kind: 'request',
      name: S.named[m.id as keyof typeof S.named],
      x: m.x,
      y: m.y,
      requests: titles,
    });
  }
  for (const w of ctx.waystones)
    if (seen(w.x, w.y) && w.id in S.waystones)
      places.push({
        key: `waystone.${w.id}`,
        kind: 'waystone',
        name: S.waystones[w.id as keyof typeof S.waystones],
        x: w.x,
        y: w.y,
      });
  for (const id of state.map.rumors) {
    const r = RUMORS[id];
    // Heard of in this region, and not found yet: once the real place is uncovered the mark goes.
    if (!r || r.region !== ctx.region || seen(r.x, r.y)) continue;
    const m = rumorMark(state.seed, id, r.x, r.y, points);
    places.push({
      key: id,
      kind: 'rumor',
      name: S.rumors[id as keyof typeof S.rumors] ?? id,
      x: m.x,
      y: m.y,
    });
  }

  // Attuned stones, in the order they were touched. The game loads the ground around a stone
  // before it sends the command, so a stone that is only still loading counts as open.
  const stones: StoneView[] = [];
  for (const id of attunedIn(state, ctx.region)) {
    if (!(id in S.waystones)) continue;
    const b = travelBlock(state, who, id);
    stones.push({
      id,
      name: S.waystones[id as keyof typeof S.waystones],
      attuned: true,
      block: b === 'loading' ? null : b,
      cost: travelCost(state, who, id),
    });
  }

  const n = countRevealed(fog);
  const { percent } = progressOf(fog, ctx);
  return {
    region: ctx.region,
    regionName: ctx.regionName,
    player: pos
      ? { x: Math.floor(pos.x / SUBPX / TILE), y: Math.floor((pos.y / SUBPX - 1) / TILE) }
      : null,
    percent,
    revealed: n,
    places,
    stones,
    notes: state.map.notes.map((x) => ({ ...x })),
    points,
  };
}

/** The region the sim is playing, for callers that have no manifest. */
export function regionOf(state: SimState): string {
  return state.region ?? NO_REGION;
}

/** True if another note fits. */
export function canAddNote(state: SimState): boolean {
  return state.map.notes.length < MAP_BALANCE.notes.max;
}
