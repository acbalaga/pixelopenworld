import { MAP_PLACES, REQUEST_BOARD_PLACES } from '../../content/world/mapPlaces';
import { builtDungeonsOf } from '../../content/world/dungeons/loaded';
import { INDEX_REGIONS, creatureName, indexed, indexedRegion } from '../../content/regionIndex';
import { MAP_BALANCE } from '../../content/balance/map';
import { CROPS } from '../../content/farming/crops';
import type { CreatureDef } from '../../content/creatures/types';
import { NODES, RECIPES } from '../../content/items/recipes';
import { sellerOf } from '../../content/items/recipeSellers';
import { STATIONS } from '../../content/items/stations';
import type { RecipeDef } from '../../content/items/types';
import {
  creatureTable,
  derived,
  findPerson,
  findPlace,
  findRequest,
  findSpawner,
  shopTable,
} from '../../content/registry';
import type { RequestDef, RequestObjective } from '../../content/requests/types';
import { TRIALS } from '../../content/skills';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { ITEM_STRINGS } from '../../content/strings/items';
import { MINE_STRINGS } from '../../content/strings/mines';
import { pluralName } from '../../content/strings/plural';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { fill } from '../../content/strings/skills';
import { TAMEABLES } from '../../content/taming';
import { FIXTURES } from '../../content/world/fixtures';
import { roomAt } from '../../content/world/rooms';
import { minesOf } from '../../content/world/mines/registry';
import {
  FLAG_DUNGEON,
  FROM_ELSEWHERE,
  LOST_THINGS,
  spotOfFixture,
  spotsOfFixture,
  spotsOfFlag,
  type RequestSpot,
} from '../../content/world/requestSpots';
import { runMid, SLED_RUNS } from '../../content/world/sledRuns';
import { landFor, pastBench } from '../../sim/benchReach';
import { countItem } from '../../sim/items';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { placeOf } from '../../sim/people';
import { knowsRecipe } from '../../sim/recipesKnown';
import type { RequestRecord, SimState } from '../../sim/state';
import { openSteps } from '../../sim/systems/requestSteps';
import { slotFor } from '../../sim/systems/schedule';
import { currentWeather, dayPhase } from '../../sim/time';
import { CHUNK_TILES } from '../../sim/world/chunk';
import { BLOCKS_PER_CHUNK, countRevealedIn, isRevealed } from '../../sim/world/fog';
import { parseChunkKey } from '../../sim/world/window';
import { landEnd } from './mapGround';
import type { MapContext, RequestMark } from './mapModel';

type Spot = { x: number; y: number };

/**
 * Where each request under way goes next, for the map (POW-M8-30, Fred's playtest of 2026-12-24:
 * "Show on map" for quest markers; POW-M8-31, his playtest the same day: it "shows the quest givers
 * not the place where the quest can be completed"). The mark is where the step gets done:
 *
 * - ready to hand in: whoever asked for it;
 * - a thing to bring that is not in the bag yet: where it is found, sold or made, and once it is,
 *   whoever wants it;
 * - a fight, a person, a dungeon, a craft, a sale: the nearest place for it;
 * - a search (an old camp, a stray pony): a circle to look in, never the spot itself;
 * - ground to walk: the nearest that is not on the map yet;
 * - a thing that can be done wherever the player is: no mark, and the page says so.
 *
 * The asker is marked under way only when the step is done with them (`requestGoal`). Pure: it
 * reads the state and content, and the interface alone uses it.
 */

/** A tile on the map with a name, and the key its mark goes by. */
export interface Goal {
  placeId: string;
  name: string;
  x: number;
  y: number;
  /** A circle to search, in tiles round the middle. Absent for a place that is known. */
  r?: number;
}
/**
 * Goals on this region's map, or the name of the region the place is in when that is another one,
 * or a thing that can be done anywhere.
 */
export type Found = { goals: Goal[] } | { region: string } | { anywhere: 'here' | 'outdoors' };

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
  const p = 'at' in town ? town.at : MAP_PLACES[town.region]?.find((x) => x.id === town.place);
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
const below = derived(() => new Map<string, ReadonlyMap<string, string>>());
function dungeonOf(region: string, creature: string): string | undefined {
  let known = below().get(region);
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
    below().set(region, known);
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
  if (dungeon) return mouthGoal(dungeon, fill(S.askBelow, { what }), ctx.region);
  // It lives in another region altogether: Hearthford asks after something in the Undercroft (POW-M9-09).
  const home = indexedRegion('creature', creature);
  return home && home !== ctx.region ? { region: regionName(home) } : null;
}

const dungeonIn = (id: string): string => id.split('.').slice(0, 2).join('.');

/** A named spot: a dungeon or a mine by its way in, or a place of the region's own. */
function spotGoal(id: string, ctx: MapContext): Found | null {
  if (id.startsWith('dungeon.')) return mouthGoal(dungeonIn(id), S.askWayIn, ctx.region);
  if (id.startsWith('mine.')) {
    const m = minesOf(ctx.region).find((x) => x.def.id === dungeonIn(id));
    return at(m ? { placeId: `way.${m.def.id}`, name: S.askWayIn, ...m.spec.mouth.at } : null);
  }
  const home = indexedRegion('place', id);
  if (home && home !== ctx.region) return { region: regionName(home) };
  const p = findPlace(id);
  const s = p?.spot?.slots[0] ?? (p?.spot ? [p.spot.rect.x, p.spot.rect.y] : null);
  return at(s ? { placeId: `at.${id}`, name: S.askThere, x: s[0]!, y: s[1]! } : null);
}

/** Marks from the manifest's table: creatures, nodes and stations, the nearest to `from`. */
function nearest(
  ctx: MapContext,
  kinds: Iterable<string>,
  from: { x: number; y: number },
): { kind: string; x: number; y: number } | null {
  let best: { kind: string; x: number; y: number; far: number } | null = null;
  for (const kind of kinds)
    for (const t of (ctx.grounds?.[kind] ?? '').split(';')) {
      const m = /^(\d+),(\d+)/.exec(t);
      if (!m) continue;
      const x = Number(m[1]);
      const y = Number(m[2]);
      const far = Math.hypot(x - from.x, y - from.y);
      if (!best || far < best.far) best = { kind, x, y, far };
    }
  return best;
}

const itemName = (item: string): string => ITEM_STRINGS[`${item}.name`] ?? item;

/** The nearest node that gives an item, or that belongs to a kind of work. */
function nodeGoal(ctx: MapContext, from: Spot, by: { item?: string; tag?: string }): Found | null {
  const kinds = Object.values(NODES).filter((n) =>
    by.item ? n.yields.some((y) => y.item === by.item) : n.tag === by.tag,
  );
  // The kind that gives most of it, before one that gives it now and then.
  const share = (n: (typeof kinds)[number]): number =>
    (n.yields.find((y) => y.item === by.item)?.weight ?? 0) /
    n.yields.reduce((t, y) => t + y.weight, 0);
  const main = by.item ? kinds.filter((n) => share(n) >= 0.25) : kinds;
  const ids = (l: typeof kinds): string[] => l.map((n) => n.id);
  const g = nearest(ctx, ids(main), from) ?? nearest(ctx, ids(kinds), from);
  if (!g) return null;
  const what = by.item ? itemName(by.item) : (S.work[by.tag as keyof typeof S.work] ?? '');
  return at({
    placeId: `get.${by.item ?? by.tag}`,
    name: by.item ? fill(S.askGather, { what }) : what,
    x: g.x,
    y: g.y,
  });
}

/** The keeper in this region who sells an item, or with none named, the nearest who trades at all. */
function shopGoal(state: SimState, ctx: MapContext, from: Spot, item?: string): Found | null {
  let best: { g: Goal; far: number } | null = null;
  for (const shop of Object.values(shopTable())) {
    if (shop.region !== ctx.region || (item && !shop.stock.some((l) => l.item === item))) continue;
    const f = personGoal(state, shop.npc, ctx.region);
    if (!f || !('goals' in f)) continue;
    const g = f.goals[0]!;
    const far = Math.hypot(g.x - from.x, g.y - from.y);
    if (!best || far < best.far) best = { g, far };
  }
  if (!best) return null;
  const { g } = best;
  return at({
    ...g,
    placeId: item ? `buy.${item}` : g.placeId,
    name: item
      ? fill(S.askShop, { who: g.name, what: itemName(item) })
      : fill(S.askCounter, { who: g.name }),
  });
}

/** The stations of this region that can make any of these recipes (POW-M9-23). */
const benchesFor = (ctx: MapContext, recipes: readonly RecipeDef[]): string[] => {
  const kinds = new Set(recipes.filter((r) => !pastBench(ctx.region, r)).map((r) => r.station));
  return Object.keys(STATIONS).filter((k) => STATIONS[k]!.serves.some((s) => kinds.has(s)));
};

/** Where the first of these recipes that coin buys is sold. */
function learnGoal(state: SimState, ctx: MapContext, recipes: readonly RecipeDef[]): Found | null {
  const npc = recipes.map(sellerOf).find((n) => n !== null);
  return npc ? personGoal(state, npc, ctx.region) : null;
}

/** The nearest station where an item is made. */
function makeGoal(
  state: SimState,
  who: EntityId,
  ctx: MapContext,
  from: Spot,
  item: string,
): Found | null {
  const all = Object.values(RECIPES).filter((r) => r.result === item);
  const known = all.filter((r) => knowsRecipe(state, who, r.id));
  // None of its recipes is learned: a bench of this land that can make it, to find it there by trying
  // (POW-M12-15), or else whoever sells one.
  const made = known.length > 0 ? known : all;
  if (known.length === 0 && !nearest(ctx, benchesFor(ctx, all), from))
    return learnGoal(state, ctx, all);
  const g = nearest(ctx, benchesFor(ctx, made), from);
  return at(
    g
      ? {
          placeId: `make.${item}`,
          name: fill(S.askMake, { what: itemName(item) }),
          x: g.x,
          y: g.y,
        }
      : null,
  );
}

/** The way down to a node that stands only below ground: a mine first, then a dungeon. */
function belowGoal(ctx: MapContext, from: Spot, by: { item?: string; tag?: string }): Found | null {
  const gives = (kind: string): boolean => {
    const n = NODES[kind];
    return !!n && (by.item ? n.yields.some((y) => y.item === by.item) : n.tag === by.tag);
  };
  const what = by.item ? itemName(by.item) : (S.work[by.tag as keyof typeof S.work] ?? '');
  for (const list of [minesOf(ctx.region), builtDungeonsOf(ctx.region)]) {
    const best = list
      .filter((d) => d.stamps.some((st) => (st.objects ?? []).some((o) => gives(o.kind))))
      .map((d) => ({ d, far: Math.hypot(d.spec.mouth.at.x - from.x, d.spec.mouth.at.y - from.y) }))
      .sort((x, y) => x.far - y.far)[0];
    if (best)
      return at({
        placeId: `way.${best.d.def.id}`,
        name: fill(S.askBelow, { what }),
        ...best.d.spec.mouth.at,
      });
  }
  return null;
}

/** A creature of this region that drops an item, where it is met: in the open, or below ground. */
function dropGoal(ctx: MapContext, from: Spot, item: string, open: boolean): Found | null {
  const chance = (c: CreatureDef): number =>
    Math.max(
      0,
      ...(c.drops ?? []).flatMap((d) => ('item' in d && d.item === item ? [d.chance] : [])),
    );
  const by = Object.values(creatureTable())
    .filter(
      (c) =>
        indexedRegion('creature', c.id) === ctx.region &&
        chance(c) >= (open ? GOOD_DROP : 1) &&
        (!open || ctx.grounds?.[c.id] !== undefined),
    )
    .sort((a, b) => chance(b) - chance(a));
  for (const c of by) {
    const g = creatureGoal(c.id, ctx, from, undefined);
    if (g) return g;
  }
  return null;
}
/** Percent: a creature worth hunting for a thing. */
const GOOD_DROP = 20;

/** The fields and pens of a region, or the region that has them. */
function fieldGoal(ctx: MapContext): Found {
  const p = MAP_PLACES[ctx.region]?.find((x) => x.id === FIELDS[ctx.region]);
  return p
    ? { goals: [{ placeId: 'fields', name: S.askField, x: p.x, y: p.y }] }
    : { region: regionName('dawnmeadow') };
}

/** The keeper who sells the seed of a crop, or for one whose seed is the Market's, the fields. */
function seedGoal(state: SimState, ctx: MapContext, from: Spot, item: string): Found | null {
  const crop = Object.values(CROPS).find((c) => c.result === item);
  return crop ? (shopGoal(state, ctx, from, crop.seed) ?? fieldGoal(ctx)) : null;
}

/** Where to get a thing: from the ground, off a creature, over a counter, or at a station. */
function itemGoal(
  state: SimState,
  who: EntityId,
  ctx: MapContext,
  from: Spot,
  item: string,
  minQuality = 0,
): Found | null {
  const made = (): Found | null => makeGoal(state, who, ctx, from, item);
  const away = FROM_ELSEWHERE[item];
  return (
    nodeGoal(ctx, from, { item }) ??
    belowGoal(ctx, from, { item }) ??
    // A shop sells plain work: a Fine piece is made.
    (minQuality > 0 ? made() : null) ??
    dropGoal(ctx, from, item, true) ??
    shopGoal(state, ctx, from, item) ??
    made() ??
    seedGoal(state, ctx, from, item) ??
    dropGoal(ctx, from, item, false) ??
    (away && away !== ctx.region ? { region: regionName(away) } : null) ??
    partGoal(ctx, from, item)
  );
}

/** In a region with no bench for a thing, where the first of what it is made of is found. */
function partGoal(ctx: MapContext, from: Spot, item: string): Found | null {
  const r = Object.values(RECIPES).find((x) => x.result === item);
  for (const g of r?.ingredients ?? []) {
    const found = nodeGoal(ctx, from, { item: g.item }) ?? dropGoal(ctx, from, g.item, true);
    if (found) return found;
  }
  return null;
}

/** Any creature that can be fought, nearest first. After dark, one that is out then. */
function foeGoal(ctx: MapContext, from: Spot, phases: readonly string[] | undefined): Found | null {
  const kinds = Object.keys(ctx.grounds ?? {}).filter((k) => k.startsWith('creature.'));
  const night = phases?.every((p) => p === 'dusk' || p === 'night') ?? false;
  const out = night
    ? kinds.filter((k) => ctx.grounds![k]!.split(';').some((t) => !t.endsWith('d')))
    : kinds;
  const g = nearest(ctx, out, from);
  return at(g ? { placeId: 'foes', name: S.askFoes, x: g.x, y: g.y } : null);
}

/** The nearest creature a hand can tame. */
function tameGoal(ctx: MapContext, from: Spot): Found | null {
  const g = nearest(ctx, Object.keys(TAMEABLES), from);
  const what = g ? (creatureName(g.kind) ?? '') : '';
  return at(g ? { placeId: 'tame', name: fill(S.askTame, { what }), x: g.x, y: g.y } : null);
}

/** The nearest land that can be walked to and is not on the map yet. */
function newGround(state: SimState, ctx: MapContext, from: Spot): Found | null {
  const fog = state.map.fog[ctx.region] ?? {};
  const land = ctx.reachable?.fog;
  if (!land) return null;
  const end = landEnd(ctx.region);
  let best: { x: number; y: number; far: number } | null = null;
  for (const key of Object.keys(land)) {
    const c = parseChunkKey(key);
    if (!c || c.cy * CHUNK_TILES >= end) continue;
    for (let ly = 0; ly < BLOCKS_PER_CHUNK; ly++)
      for (let lx = 0; lx < BLOCKS_PER_CHUNK; lx++) {
        const bx = c.cx * BLOCKS_PER_CHUNK + lx;
        const by = c.cy * BLOCKS_PER_CHUNK + ly;
        const x = bx * MAP_BALANCE.blockTiles + 2;
        const y = by * MAP_BALANCE.blockTiles + 2;
        const far = Math.hypot(x - from.x, y - from.y);
        if ((best && far >= best.far) || !isRevealed(land, bx, by) || isRevealed(fog, bx, by))
          continue;
        best = { x, y, far };
      }
  }
  return at(best ? { placeId: 'new', name: S.askNew, x: best.x, y: best.y } : null);
}

/** Whether a map of one land asks for more than is left of it to find (POW-M9-25). */
const nearlyWhole = (
  state: SimState,
  o: Extract<RequestObjective, { kind: 'explore' }>,
  { region, reachable }: MapContext,
): boolean =>
  o.land === region &&
  !!reachable &&
  reachable.count - countRevealedIn(state.map.fog[region] ?? {}, reachable.fog) < o.blocks;

/** The dungeon of a region that holds a fixture, sets a flag or keeps a boss. */
const holds = derived(() => new Map<string, ReadonlyMap<string, string>>());
function dungeonHolding(region: string, key: string): string | undefined {
  let known = holds().get(region);
  if (!known) {
    const m = new Map<string, string>();
    for (const d of builtDungeonsOf(region)) {
      const add = (k: string | undefined): void => {
        if (k && !m.has(k)) m.set(k, d.def.id);
      };
      if (d.def.boss) add(`cleared:${d.def.boss}`);
      const here = new Set(d.stamps.flatMap((s) => (s.objects ?? []).map((o) => o.kind)));
      for (const kind of here) {
        add(kind);
        add(FIXTURES[kind]?.setsFlag);
        add(FIXTURES[kind]?.secret?.flag);
      }
    }
    holds().set(region, (known = m));
  }
  return known.get(key);
}
const holdingGoal = (region: string, key: string): Found | null => {
  const d = dungeonHolding(region, key) ?? FLAG_DUNGEON[key];
  return d ? mouthGoal(d, S.askWayIn, region) : null;
};

const spotGoals = (list: readonly RequestSpot[], ctx: MapContext): Found | null => {
  if (list.length === 0) return null;
  if (list[0]!.region !== ctx.region) return { region: regionName(list[0]!.region) };
  return {
    goals: list.map((s) => ({
      placeId: s.id,
      name: s.r ? S.askSearch : S.askThere,
      x: s.x,
      y: s.y,
      ...(s.r ? { r: s.r } : {}),
    })),
  };
};

/** Every place in a list that is not found yet, in one answer. */
function together(list: readonly (Found | null)[]): Found | null {
  const goals = new Map<string, Goal>();
  for (const f of list) if (f && 'goals' in f) for (const g of f.goals) goals.set(g.placeId, g);
  return goals.size > 0 ? { goals: [...goals.values()] } : (list.find((f) => f !== null) ?? null);
}

function flagGoal(state: SimState, who: EntityId, flag: string, ctx: MapContext): Found | null {
  // A thing below, with the way down to it: whichever of them is in the region the map shows.
  const spots = spotsOfFlag(flag);
  const here = spots.filter((s) => s.region === ctx.region);
  const open = spotGoals(here.length > 0 ? here : spots, ctx);
  if (open) return open;
  // The first goods in a leased shaft's crate: the way down to the shafts the player holds.
  if (flag.startsWith('claimYield:')) {
    const j = getComp(state.entities, who, 'journal');
    const mine = minesOf(ctx.region).filter((m) => j?.flags.includes(`claim:${m.mine}`));
    if (mine.length > 0)
      return {
        goals: mine.map((m) => ({
          placeId: `way.${m.def.id}`,
          name: MINE_STRINGS.names[m.mine] ?? S.askWayIn,
          ...m.spec.mouth.at,
        })),
      };
  }
  return holdingGoal(ctx.region, flag);
}

/** The top of a sled run: the one asked for, or the nearest. */
function runGoal(ctx: MapContext, from: { x: number; y: number }, run?: string): Found | null {
  const tops = SLED_RUNS.filter((r) => !run || r.id === run).map((r) => ({
    region: r.region,
    goal: { placeId: `run.${r.id}`, name: r.name, x: r.x + runMid(r, 0), y: r.y + 1 },
  }));
  const here = tops.filter((t) => t.region === ctx.region).map((t) => t.goal);
  if (here.length === 0) return tops[0] ? { region: regionName(tops[0].region) } : null;
  const far = (g: { x: number; y: number }): number => Math.hypot(g.x - from.x, g.y - from.y);
  return at(here.reduce((a, b) => (far(b) < far(a) ? b : a)));
}

/** The objective of a step, with what is known of it: nothing but the state and the content. */
export function stepGoal(
  state: SimState,
  who: EntityId,
  o: RequestObjective,
  ctx: MapContext,
  from: { x: number; y: number },
  prog?: { t0: number; crops?: string[] },
): Found | null {
  switch (o.kind) {
    case 'defeat':
      return o.creature
        ? creatureGoal(o.creature, ctx, from, o.phases)
        : foeGoal(ctx, from, o.phases);
    case 'feed':
      return o.creature ? creatureGoal(o.creature, ctx, from, undefined) : tameGoal(ctx, from);
    case 'tame':
      return tameGoal(ctx, from);
    case 'deliver': {
      const to = o.to.startsWith('board.')
        ? boardGoal(o.to, ctx)
        : personGoal(state, o.to, ctx.region);
      if (carried(state, who, o)) return to;
      return itemGoal(state, who, ctx, from, o.item, o.minQuality) ?? to;
    }
    case 'gather': {
      const away = o.item ? FROM_ELSEWHERE[o.item] : undefined;
      return (
        nodeGoal(ctx, from, o) ??
        belowGoal(ctx, from, o) ??
        (away && away !== ctx.region ? { region: regionName(away) } : null)
      );
    }
    case 'craft': {
      const r = RECIPES[o.recipe];
      if (!r) return null;
      // Not learned: found at a bench of this land (POW-M12-15), or bought when it has none for it.
      if (!knowsRecipe(state, who, r.id) && !nearest(ctx, benchesFor(ctx, [r]), from))
        return learnGoal(state, ctx, [r]);
      // Past this region's benches: the first land that has one for it.
      if (pastBench(ctx.region, r)) return { region: regionName(landFor(r)) };
      if (r.result) return makeGoal(state, who, ctx, from, r.result);
      const g = nearest(ctx, benchesFor(ctx, [r]), from);
      return at(g ? { placeId: `at.${r.station}`, name: S.askThere, x: g.x, y: g.y } : null);
    }
    case 'lead':
      return foeGoal(ctx, from, undefined);
    case 'sell':
      return shopGoal(state, ctx, from);
    case 'harvest':
    case 'tend':
      return fieldGoal(ctx);
    case 'read':
      return together(
        o.fixtures
          .filter((_f, i) => !((prog?.t0 ?? 0) & (1 << i)))
          .map((f) => {
            const s = spotOfFixture(f);
            return s ? spotGoals([s], ctx) : holdingGoal(ctx.region, f);
          }),
      );
    case 'use': {
      const left = spotsOfFixture(o.fixture).filter((s) => !prog?.crops?.includes(s.tile));
      const [first] = left;
      if (!first) return null;
      // One in a dungeon is marked by the way in.
      const [x, y] = first.tile.split(',').map(Number) as [number, number];
      const room = roomAt(x, y, first.region)?.id;
      return room?.startsWith('dungeon.') && first.region === ctx.region
        ? mouthGoal(dungeonIn(room), S.askWayIn, ctx.region)
        : spotGoals(left, ctx);
    }
    case 'explore':
      return newGround(state, ctx, from);
    case 'talk':
      return personGoal(state, o.npc, ctx.region);
    case 'reach':
      return spotGoal(o.room, ctx);
    case 'carry':
      return spotGoal(o.place, ctx);
    case 'duel':
      return o.at ? spotGoal(o.at, ctx) : { anywhere: 'here' };
    case 'sledRun':
      return runGoal(ctx, from, o.run);
    case 'perform':
      if (o.at) return spotGoal(o.at, ctx);
      if (o.action === 'haggle' || o.action === 'fillOrder') return shopGoal(state, ctx, from);
      if (o.action === 'parry' || o.action === 'perfectDodge') return foeGoal(ctx, from, undefined);
      return { anywhere: o.action === 'sleepOutdoors' ? 'outdoors' : 'here' };
    case 'flag':
      return flagGoal(state, who, o.flag, ctx);
  }
}

/** True once the bag holds what a delivery asks for. */
const carried = (
  state: SimState,
  who: EntityId,
  o: Extract<RequestObjective, { kind: 'deliver' }>,
): boolean => {
  const inv = getComp(state.entities, who, 'inventory');
  return !!inv && countItem(inv, o.item, o.minQuality ?? 0) >= o.qty;
};

/** Where crops and pens are tended, by region: a place's id in `mapPlaces`. */
const FIELDS: Readonly<Record<string, string>> = {
  dawnmeadow: 'reeve_field',
  saltreach: 'brinefield',
};

/**
 * The steps the player is on, and their progress: those of the way furthest along, as the Chronicle
 * shows it, or of two as far, the one whose goods are in the bag already. More than one where the
 * order is the player's to choose (POW-M9-31).
 */
function stepNow(
  state: SimState,
  who: EntityId,
  def: RequestDef,
  rec: RequestRecord,
): { open: RequestObjective[]; prog: { t0: number; crops?: string[] } | undefined } | null {
  const done = (id: string): number => rec.prog[id]?.step ?? 0;
  const has = (w: RequestDef['solutions'][number]): number => {
    const o = w.steps[done(w.id)];
    return Number(o?.kind === 'deliver' && carried(state, who, o));
  };
  const way = [...def.solutions].sort((a, b) => done(b.id) - done(a.id) || has(b) - has(a))[0];
  if (!way) return null;
  const prog = rec.prog[way.id] ?? { step: 0, p: { n: 0, t0: 0 } };
  return { open: openSteps(way, prog).map((i) => way.steps[i]!), prog: prog.p };
}

/** The places a request's own words name, on this region's map. */
function namedGoals(def: RequestDef, ctx: MapContext): Goal[] {
  const out: Goal[] = [];
  for (const placeId of def.marks ?? []) {
    // A dungeon by its way in.
    const mouth = placeId.startsWith('dungeon.') && mouthGoal(placeId, S.askWayIn, ctx.region);
    if (mouth && 'goals' in mouth) out.push(...mouth.goals);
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
  who: EntityId,
  id: string,
  rec: RequestRecord,
  ctx: MapContext,
): Found | null {
  const def = findRequest(id) ?? rec.gen;
  if (!def || rec.state === 'done') return null;
  const giver = giverGoal(state, def, ctx);
  if (rec.state === 'ready') return giver;
  const step = stepNow(state, who, def, rec);
  const open = step?.open ?? [];
  // Any of several people: each who stands on this map, or else the way to the first.
  if (open.length > 1)
    return together(open.map((o) => openGoal(state, who, id, def, ctx, giver, o, step?.prog)));
  return openGoal(state, who, id, def, ctx, giver, open[0], step?.prog);
}

/** Where one step of a request goes next. */
function openGoal(
  state: SimState,
  who: EntityId,
  id: string,
  def: RequestDef,
  ctx: MapContext,
  giver: Found | null,
  o: RequestObjective | undefined,
  prog: { t0: number; crops?: string[] } | undefined,
): Found | null {
  // From where it was asked, so the mark stays put while the player walks.
  const from = giver && 'goals' in giver ? giver.goals[0]! : { x: 0, y: 0 };
  // Goods in the bag go to whoever wants them, wherever the asker's words say to look for them.
  if (o?.kind === 'deliver') {
    if (carried(state, who, o)) return stepGoal(state, who, o, ctx, from) ?? giver;
    const to = stepTarget(state, o, ctx);
    const found = itemGoal(state, who, ctx, from, o.item, o.minQuality);
    // A place the words name is where to look, unless it is only where the goods are to go.
    const look = namedGoals(def, ctx).filter((g) => !to || !holdsTile(ctx.region, g.placeId, to));
    if (look.length > 0) return { goals: look };
    if (found) return found;
  }
  const lost = LOST_THINGS[id];
  if (lost) return spotGoals(lost, ctx);
  // What counts in one land only is not looked for in another.
  const land = o && 'land' in o ? o.land : undefined;
  if (land && land !== ctx.region) return { region: regionName(land) };
  // Less of the land left than the step asks for: what is left is the way on, wherever it is.
  const last = o?.kind === 'explore' && nearlyWhole(state, o, ctx) && newGround(state, ctx, from);
  if (last) return last;
  const named = namedGoals(def, ctx);
  if (named.length > 0) return { goals: named };
  const away = namedElsewhere(def);
  if (away) return { region: away };
  // A thing of the asker's region is not looked for on another region's map.
  const elsewhere = !land && def.region !== ctx.region && o && o.kind !== 'deliver';
  if (elsewhere && o.kind !== 'talk') return { region: regionName(def.region) };
  return (o ? stepGoal(state, who, o, ctx, from, prog) : null) ?? giver;
}

/** Whoever a delivery goes to, as a tile on this map. */
function stepTarget(
  state: SimState,
  o: Extract<RequestObjective, { kind: 'deliver' }>,
  ctx: MapContext,
): Goal | null {
  const f = o.to.startsWith('board.') ? boardGoal(o.to, ctx) : personGoal(state, o.to, ctx.region);
  return f && 'goals' in f ? f.goals[0]! : null;
}
const holdsTile = (region: string, place: string, t: { x: number; y: number }): boolean => {
  const p = MAP_PLACES[region]?.find((x) => x.id === place);
  return !!p && Math.max(Math.abs(t.x - p.x), Math.abs(t.y - p.y)) <= p.r + 2;
};

/** Where a Trial under way goes next. */
export function trialGoal(
  state: SimState,
  who: EntityId,
  id: string,
  ctx: MapContext,
): Found | null {
  const t = TRIALS[id];
  if (!t) return null;
  const giver = 'npc' in t.giver ? personGoal(state, t.giver.npc, ctx.region) : null;
  const from = giver && 'goals' in giver ? giver.goals[0]! : { x: 0, y: 0 };
  const prog = getComp(state.entities, who, 'skills')?.trial[id];
  return stepGoal(state, who, t.objective, ctx, from, prog) ?? giver;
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
    const found = requestGoal(state, who, id, rec, ctx);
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
