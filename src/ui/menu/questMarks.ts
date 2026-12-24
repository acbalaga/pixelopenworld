import { MAP_PLACES, REQUEST_BOARD_PLACES } from '../../content/world/mapPlaces';
import { builtDungeonsOf } from '../../content/world/dungeons/registry';
import { INDEX_REGIONS, creatureName, indexed, indexedRegion } from '../../content/regionIndex';
import { findPerson, findPlace, findRequest, findSpawner } from '../../content/registry';
import type { RequestDef, RequestObjective } from '../../content/requests/types';
import { TRIALS } from '../../content/skills';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { pluralName } from '../../content/strings/plural';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { fill } from '../../content/strings/skills';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { placeOf } from '../../sim/people';
import type { RequestRecord, SimState } from '../../sim/state';
import { slotFor } from '../../sim/systems/schedule';
import { currentWeather, dayPhase } from '../../sim/time';
import type { MapContext, RequestMark } from './mapModel';

/**
 * Where each request under way goes next, for the map (POW-M8-30, Fred's playtest of 2026-12-24:
 * "Show on map" for quest markers). It used to be only the places a request's own words name, which
 * left three requests in four with nothing to show. Now each has a mark:
 *
 * - ready to hand in: whoever asked for it;
 * - under way: the places its words name, or what the next step is about: the person to bring a
 *   thing to or talk to, the way into the dungeon, or the nearest ground the creature keeps to;
 * - a step that is a search (a flag, a tablet to read, ground to walk) gives nothing away: the mark
 *   is on whoever asked, who can say it again.
 *
 * Pure: it reads the state and content, and the interface alone uses it.
 */

/** A tile on the map with a name, and the key its mark goes by. */
export interface Goal {
  placeId: string;
  name: string;
  x: number;
  y: number;
}
/** A goal on this region's map, or the name of the region it is in when that is another one. */
export type Found = { goals: Goal[] } | { region: string };

const at = (g: Goal | null): Found | null => (g ? { goals: [g] } : null);
const regionName = (id: string): string => INDEX_REGIONS.find((r) => r.id === id)?.name ?? id;

/** Where a person is now, by their schedule. Null for one with no place of their own. */
export function personGoal(state: SimState, npc: string, region: string): Found | null {
  // The index has everyone; the content of a region that is not loaded would throw.
  const def = indexed('npc', npc);
  if (!def) return null;
  if (def.region !== region) return { region: regionName(def.region) };
  const person = findPerson(npc);
  if (!person) return null;
  const place = placeOf(person, dayPhase(state.worldTick), currentWeather(state));
  const tile = slotFor(npc, place) ?? slotFor(npc, person.home) ?? slotFor(npc, person.work);
  return at(tile ? { placeId: npc, name: def.name, x: tile[0], y: tile[1] } : null);
}

function boardGoal(board: string, ctx: MapContext): Found | null {
  const town = REQUEST_BOARD_PLACES[board];
  if (!town) return null;
  if (town.region !== ctx.region) return { region: regionName(town.region) };
  const p = MAP_PLACES[town.region]?.find((x) => x.id === town.place);
  return at(p ? { placeId: board, name: T[`${board}.name`] ?? board, x: p.x, y: p.y } : null);
}

const giverGoal = (state: SimState, def: RequestDef, ctx: MapContext): Found | null =>
  'npc' in def.giver
    ? personGoal(state, def.giver.npc, ctx.region)
    : boardGoal(def.giver.board, ctx);

/** The way into a dungeon from the open land. */
function mouthGoal(dungeon: string, name: string, region: string): Found | null {
  const d = builtDungeonsOf(region).find((x) => x.def.id === dungeon);
  return at(d ? { placeId: `way.${dungeon}`, name, ...d.spec.mouth.at } : null);
}

/** Creatures met below ground, by region: the first dungeon that holds the most of each. */
const below = new Map<string, ReadonlyMap<string, string>>();
function dungeonOf(region: string, creature: string): string | undefined {
  let known = below.get(region);
  if (!known) {
    const most = new Map<string, { dungeon: string; n: number }>();
    for (const d of builtDungeonsOf(region)) {
      const here = new Map<string, number>();
      for (const st of d.stamps)
        for (const o of st.objects ?? []) {
          const sp = findSpawner(o.kind);
          if (sp) here.set(sp.creature, (here.get(sp.creature) ?? 0) + sp.cap);
        }
      for (const [c, n] of here)
        if (n > (most.get(c)?.n ?? 0)) most.set(c, { dungeon: d.def.id, n });
    }
    known = new Map([...most].map(([c, m]) => [c, m.dungeon]));
    below.set(region, known);
  }
  return known.get(creature);
}

/**
 * The nearest ground to `from` where the creature is met, or the way into the dungeon it keeps to.
 * Covered ground counts: the asker has told the player of it (design/02), and the fog stays.
 */
function creatureGoal(
  creature: string,
  ctx: MapContext,
  from: { x: number; y: number },
  phases: readonly string[] | undefined,
): Found | null {
  const what = pluralName(creatureName(creature) ?? '');
  const night = phases?.every((p) => p === 'dusk' || p === 'night') ?? false;
  let best: { x: number; y: number; when: string; far: number } | null = null;
  for (const t of (ctx.grounds?.[creature] ?? '').split(';')) {
    const m = /^(\d+),(\d+)([dn]?)$/.exec(t);
    if (!m || (night && m[3] === 'd')) continue;
    const x = Number(m[1]);
    const y = Number(m[2]);
    const far = Math.hypot(x - from.x, y - from.y);
    if (!best || far < best.far) best = { x, y, when: m[3] ?? '', far };
  }
  if (best) {
    const name = best.when === 'n' ? S.askNight : best.when === 'd' ? S.askDay : '{what}';
    return at({ placeId: creature, name: fill(name, { what }), x: best.x, y: best.y });
  }
  const dungeon = dungeonOf(ctx.region, creature);
  return dungeon ? mouthGoal(dungeon, fill(S.askBelow, { what }), ctx.region) : null;
}

const dungeonIn = (id: string): string => id.split('.').slice(0, 2).join('.');

/** A named spot: a dungeon by its way in, or a place of the region's own. */
function spotGoal(id: string, ctx: MapContext): Found | null {
  if (id.startsWith('dungeon.')) return mouthGoal(dungeonIn(id), S.askWayIn, ctx.region);
  const home = indexedRegion('place', id);
  if (home && home !== ctx.region) return { region: regionName(home) };
  const p = findPlace(id);
  const s = p?.spot?.slots[0] ?? (p?.spot ? [p.spot.rect.x, p.spot.rect.y] : null);
  return at(s ? { placeId: `at.${id}`, name: S.askThere, x: s[0]!, y: s[1]! } : null);
}

/** What one step is about, or null for a step that is a search or can be done anywhere. */
export function stepGoal(
  state: SimState,
  o: RequestObjective,
  ctx: MapContext,
  from: { x: number; y: number },
): Found | null {
  switch (o.kind) {
    case 'defeat':
    case 'feed':
      return o.creature
        ? creatureGoal(o.creature, ctx, from, 'phases' in o ? o.phases : undefined)
        : null;
    case 'deliver':
      return o.to.startsWith('board.') ? boardGoal(o.to, ctx) : personGoal(state, o.to, ctx.region);
    case 'talk':
      return personGoal(state, o.npc, ctx.region);
    case 'reach':
      return spotGoal(o.room, ctx);
    case 'carry':
      return spotGoal(o.place, ctx);
    case 'perform':
      return o.at ? spotGoal(o.at, ctx) : null;
    default:
      return null;
  }
}

/** The step the player is on: that of the way furthest along, as the Chronicle shows it. */
function stepNow(def: RequestDef, rec: RequestRecord): RequestObjective | undefined {
  const done = (id: string): number => rec.prog[id]?.step ?? 0;
  const way = [...def.solutions].sort((a, b) => done(b.id) - done(a.id))[0];
  return way?.steps[done(way.id)];
}

/** The places a request's own words name, on this region's map. */
function namedGoals(def: RequestDef, ctx: MapContext): Goal[] {
  const out: Goal[] = [];
  for (const placeId of def.marks ?? []) {
    // A landmark carries its own name on the map, so a request may mark it by its landmark id.
    const p =
      (MAP_PLACES[ctx.region] ?? []).find((x) => x.id === placeId) ??
      ctx.landmarks.find((x) => x.id === placeId);
    const name =
      S.named[placeId as keyof typeof S.named] ?? S.landmarks[placeId as keyof typeof S.landmarks];
    if (p && name) out.push({ placeId, name, x: p.x, y: p.y });
  }
  return out;
}

/** The region of a place a request names on another region's map, or null. */
function namedElsewhere(def: RequestDef): string | null {
  for (const id of def.marks ?? [])
    for (const [region, list] of Object.entries(MAP_PLACES))
      if (list.some((p) => p.id === id)) return regionName(region);
  return null;
}

/** Where one request goes next. Null only when nobody and nothing about it can be placed. */
export function requestGoal(
  state: SimState,
  id: string,
  rec: RequestRecord,
  ctx: MapContext,
): Found | null {
  const def = findRequest(id) ?? rec.gen;
  if (!def || rec.state === 'done') return null;
  const giver = giverGoal(state, def, ctx);
  if (rec.state === 'ready') return giver;
  const named = namedGoals(def, ctx);
  if (named.length > 0) return { goals: named };
  const away = namedElsewhere(def);
  if (away) return { region: away };
  // From where it was asked, so the mark stays put while the player walks.
  const from = giver && 'goals' in giver ? giver.goals[0]! : { x: 0, y: 0 };
  // A creature of the asker's region is not looked for on another region's map.
  const step = stepNow(def, rec);
  const elsewhere = def.region !== ctx.region && step && step.kind !== 'deliver';
  if (elsewhere && step.kind !== 'talk') return { region: regionName(def.region) };
  return (step ? stepGoal(state, step, ctx, from) : null) ?? giver;
}

/** Where a Trial under way goes next, or null for one that can be done anywhere. */
export function trialGoal(state: SimState, id: string, ctx: MapContext): Found | null {
  const t = TRIALS[id];
  if (!t) return null;
  const giver = 'npc' in t.giver ? personGoal(state, t.giver.npc, ctx.region) : null;
  const from = giver && 'goals' in giver ? giver.goals[0]! : { x: 0, y: 0 };
  return stepGoal(state, t.objective, ctx, from) ?? giver;
}

/**
 * Every request under way as marks on this region's map, one a place, each with the requests it is
 * for. Ground not yet uncovered stays covered: only the spot itself is marked.
 */
export function requestMarks(state: SimState, who: EntityId, ctx: MapContext): RequestMark[] {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return [];
  const byPlace = new Map<string, RequestMark>();
  for (const [id, rec] of Object.entries(j.requests)) {
    const found = requestGoal(state, id, rec, ctx);
    if (!found || !('goals' in found)) continue;
    const def = (findRequest(id) ?? rec.gen)!;
    const title = fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {});
    for (const g of found.goals) {
      const m = byPlace.get(g.placeId) ?? { ...g, requests: [], ids: [] };
      m.requests.push(title);
      m.ids.push(id);
      byPlace.set(g.placeId, m);
    }
  }
  return [...byPlace.values()].sort((a, b) => a.placeId.localeCompare(b.placeId));
}
