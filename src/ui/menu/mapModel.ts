import { findMapRumor, findRequest } from '../../content/registry';
/**
 * What the Map tab and the minimap show, as plain data (POW-M4-06). No DOM. The rules live here
 * so they are tested: a landmark appears only once its block is uncovered, a rumor mark sits off
 * its true spot by an amount Cartography shrinks and goes away when the real place is found, and
 * a wake point is never marked.
 */
import { FARMING } from '../../content/balance/farming';
import { MAP_BALANCE } from '../../content/balance/map';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { SUBPX } from '../../sim/kernel/fixed';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import { currentRegion } from '../../sim/region';
import { HOMESTEAD_PLACE, MAP_PLACES } from '../../content/world/mapPlaces';
import { deedOffered } from '../../sim/homestead';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { fill } from '../../content/strings/skills';
import {
  acrossBlock,
  acrossCost,
  attunedIn,
  travelBlock,
  travelCost,
  type TravelBlock,
} from '../../sim/systems/waystones';
import { INDEX_REGIONS } from '../../content/regionIndex';
import {
  BLOCKS_PER_CHUNK,
  blockOf,
  countRevealed,
  countRevealedIn,
  isRevealed,
  rumorMark,
  type Fog,
} from '../../sim/world/fog';

import { mineSheet, type MineSheet } from './mineSheet';
import { clockView } from './model';
import { modAdd, pathMods } from '../../sim/mods';
import { nextTurns } from '../../sim/tide';
import { TIDE_STRINGS } from '../../content/strings/tide';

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
  /** The blocks that can be walked to. The percent counts and divides by these only (POW-M6-29). */
  reachable?: { count: number; fog: Record<string, string> };
}

export type PlaceKind = 'landmark' | 'waystone' | 'rumor';

export interface PlaceView {
  key: string;
  /** The id in `mapPlaces`, for a named place the player can tap. Absent for the rest. */
  placeId?: string;
  kind: PlaceKind;
  name: string;
  /** Where it is drawn, in world tiles. For a rumor this is the mark, not the true spot. */
  x: number;
  y: number;
}

/** A place a request under way names. It shows at the place's own spot, whether or not it is uncovered. */
export interface RequestMark {
  placeId: string;
  name: string;
  x: number;
  y: number;
  /** Titles of the requests under way that name it. */
  requests: string[];
}

/** What the map shows for a tapped place (POW-M6-28). */
export interface Highlight {
  key: string;
  name: string;
  /** The outline, in tiles. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Titles of the requests under way that name the place. */
  requests: string[];
}

export interface StoneView {
  id: string;
  name: string;
  attuned: boolean;
  /** Why travel there is refused now, or null. A stone not yet attuned is `unattuned`. */
  block: TravelBlock | null;
  /** Coin the trip costs from where the avatar stands. */
  cost: number;
  /** The region it stands in, when not the one the map shows (POW-M8-10 part A). */
  region?: string;
  /** That region's name, for the line under the stone. */
  regionName?: string;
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
  /** Places named by a request under way (POW-M6-28), seen or not, with the requests' titles. */
  marks: RequestMark[];
  /** Waystones attuned, with whether travel is possible now (M4-07). */
  stones: StoneView[];
  notes: NoteView[];
  /** The mine level the avatar is on (POW-M8-07 part C), or null above ground. */
  sheet: MineSheet | null;
  /** Cartography points, for the rumor precision line. */
  points: number;
  /** The next tides as a line (Tidewatcher, POW-M8-09 part D), or empty. */
  tides: string;
}

const TILE = 16;

/** Percent of the ground uncovered: 0 when none, at least 1 once any is, at most 100. */
const percentOf = (n: number, total: number): number =>
  total === 0 ? 0 : Math.min(100, n === 0 ? 0 : Math.max(1, Math.floor((n * 100) / total)));

/** The percent of the region uncovered, for the Rankings and anything else that needs only that. */
export function mapPercentOf(state: SimState, ctx: MapContext): number {
  return percentCounted(state.map.fog[ctx.region] ?? {}, ctx);
}

/** The percent for a fog: only reachable blocks count when the manifest lists them. */
function percentCounted(fog: Fog, ctx: MapContext): number {
  if (ctx.reachable) return percentOf(countRevealedIn(fog, ctx.reachable.fog), ctx.reachable.count);
  const total = ctx.chunks.w * ctx.chunks.h * BLOCKS_PER_CHUNK * BLOCKS_PER_CHUNK;
  return percentOf(countRevealed(fog), total);
}

/** True once any plot of the Millbrook field is leased (POW-M6-25), so the map names it as the player's. */
const millbrookLeased = (state: SimState): boolean =>
  state.farm.plots
    .slice(FARMING.millbrook.first, FARMING.millbrook.first + FARMING.millbrook.plots)
    .some((p) => state.worldTick < p.paidUntil);

/**
 * The places named by requests the avatar has accepted and not finished. A request without `marks`
 * adds nothing. Only the place's spot is marked: no ground around it is drawn.
 */
export function requestMarks(state: SimState, who: EntityId, ctx: MapContext): RequestMark[] {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return [];
  const places = MAP_PLACES[ctx.region] ?? [];
  const byPlace = new Map<string, RequestMark>();
  for (const [id, rec] of Object.entries(j.requests)) {
    if (rec.state === 'done') continue;
    const def = findRequest(id) ?? rec.gen;
    if (!def) continue;
    for (const placeId of def.marks ?? []) {
      // A landmark carries its own name on the map, so a request may mark it by its landmark id.
      const p = places.find((x) => x.id === placeId) ?? ctx.landmarks.find((x) => x.id === placeId);
      const name =
        S.named[placeId as keyof typeof S.named] ??
        S.landmarks[placeId as keyof typeof S.landmarks];
      if (!p || !name) continue;
      const title = fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {});
      const m = byPlace.get(placeId) ?? {
        placeId,
        name,
        x: p.x,
        y: p.y,
        requests: [],
      };
      m.requests.push(title);
      byPlace.set(placeId, m);
    }
  }
  return [...byPlace.values()].sort((a, b) => a.placeId.localeCompare(b.placeId));
}

/**
 * Taps a place label. Only a place in the view (uncovered) can be tapped, so ground the player has
 * not found cannot be pointed at. Returns what to outline, or null for a place that is not in the
 * view. Tapping the place already highlighted is the caller's second tap, which clears it.
 */
export function highlightOf(view: MapView, ctx: MapContext, key: string): Highlight | null {
  const p = view.places.find((x) => x.key === key);
  if (!p?.placeId) return null;
  const def =
    p.placeId === HOMESTEAD_PLACE.id
      ? HOMESTEAD_PLACE
      : (MAP_PLACES[ctx.region] ?? []).find((x) => x.id === p.placeId);
  if (!def) return null;
  const marked = view.marks.find((m) => m.placeId === p.placeId);
  return {
    key,
    name: p.name,
    x0: def.x - def.r,
    y0: def.y - def.r,
    x1: def.x + def.r,
    y1: def.y + def.r,
    requests: marked?.requests ?? [],
  };
}

export function mapView(state: SimState, who: EntityId, ctx: MapContext): MapView {
  const fog = state.map.fog[ctx.region] ?? {};
  const pos = getComp(state.entities, who, 'pos');
  const points = pointsOf(state, who, 'skill.cartography');
  const seen = (x: number, y: number): boolean => isRevealed(fog, blockOf(x), blockOf(y));

  const places: PlaceView[] = [];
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
        placeId: m.id,
        kind: 'landmark',
        name:
          m.id === 'millbrook_fields' && millbrookLeased(state)
            ? S.millbrookLeased
            : S.named[m.id as keyof typeof S.named],
        x: m.x,
        y: m.y,
      });
  // The homestead land, shown uncovered or not once its deed is on offer (POW-M8-10).
  if (ctx.region === HOMESTEAD_PLACE.region && (state.homestead.deed || deedOffered(state, who)))
    places.push({
      key: `place.${HOMESTEAD_PLACE.id}`,
      placeId: HOMESTEAD_PLACE.id,
      kind: 'landmark',
      name: state.homestead.deed ? S.homesteadOwned : S.homesteadOffered,
      x: HOMESTEAD_PLACE.x,
      y: HOMESTEAD_PLACE.y,
    });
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
    const r = findMapRumor(id);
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
  // Then the stones attuned in other regions, region by region: a trip there crosses (POW-M8-10).
  for (const r of INDEX_REGIONS) {
    if (r.id === ctx.region) continue;
    for (const id of attunedIn(state, r.id)) {
      if (!(id in S.waystones)) continue;
      stones.push({
        id,
        name: S.waystones[id as keyof typeof S.waystones],
        attuned: true,
        block: acrossBlock(state, who, r.id, id),
        cost: acrossCost(),
        region: r.id,
        regionName: r.name,
      });
    }
  }

  const player = pos
    ? { x: Math.floor(pos.x / SUBPX / TILE), y: Math.floor((pos.y / SUBPX - 1) / TILE) }
    : null;
  return {
    region: ctx.region,
    regionName: ctx.regionName,
    player,
    sheet: player ? mineSheet(ctx.region, fog, player.x, player.y) : null,
    percent: percentCounted(fog, ctx),
    revealed: countRevealed(fog),
    places,
    marks: requestMarks(state, who, ctx),
    stones,
    // A note stands on the map of the region it was left in (POW-M8-10).
    notes: state.map.notes
      .filter((n) => (n.region ?? 'dawnmeadow') === ctx.region)
      .map((x) => ({ ...x })),
    points,
    tides: tideLine(state, who, ctx.region),
  };
}

/** The next tides, for a Tidewatcher in a region with tides (Saltreach). Empty otherwise. */
function tideLine(state: SimState, who: EntityId, region: string): string {
  const n = modAdd(pathMods(state, who), 'tideForecast');
  if (n <= 0 || region !== 'saltreach') return '';
  return nextTurns(state.worldTick, n)
    .map((t) => TIDE_STRINGS.board[t.kind].replace('{time}', clockView(t.tick).hhmm))
    .join(' ');
}

/** The region the sim is playing, for callers that have no manifest. */
export function regionOf(state: SimState): string {
  return currentRegion(state);
}

/** True if another note fits. */
export function canAddNote(state: SimState): boolean {
  return state.map.notes.length < MAP_BALANCE.notes.max;
}
