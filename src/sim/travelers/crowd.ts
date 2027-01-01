import { ODD } from '../../content/lore/oddities';
import { atRest } from '../oddities';
import { findCreature, hasPack } from '../../content/registry';
import { indexed, indexedRegion } from '../../content/regionIndex';
import { crowdPlaces, placeIfLoaded, placeRegion, regionOn, campKept } from './regions';
import {
  LOST_CAMPS,
  TRAVEL_REGION_MINUTES,
  TRAVEL_STONE_MINUTES,
  CAMP,
  ABSTRACT_TICKS,
  ACTIVITY_MINUTES,
  ACTIVITY_WEIGHTS,
  BEHAVIOR,
  ENTITY,
  FIGHT_AREAS,
  GATHER_PLACES,
  OUTCOME,
  OUTING,
  PHASE_FACTORS,
  PIT,
  PROGRESS,
  SOCIAL_PLACES,
  STATION_PLACES,
  TOWN_PULL,
  TRADE_PLACE,
  TRAVEL_DEFAULT_MINUTES,
  TRAVEL_MIN_MINUTES,
  TRAVEL_TILES_PER_MINUTE,
  TRAVELER_COUNT,
  WEATHER_FACTORS,
  YARD,
  type Choice,
} from '../../content/balance/travelers';
import { FAIR, WINTER } from '../../content/balance/festivals';
import { COAST_HOOKS } from '../../content/balance/quay';
import { fairOnAt, summerOnAt, winterOnAt } from '../fairDay';
import { ITEMS } from '../../content/items';
import { WORKERS } from '../../content/balance/automation';
import { NODES, RECIPES, TIER34_NODES } from '../../content/items/recipes';
import { TIER34_ITEMS } from '../../content/items/tier34';
import { TIER56_ITEMS } from '../../content/items/tier56';
import { TIER78_ITEMS } from '../../content/items/tier78';
import { OFF_HAND_ITEMS } from '../../content/items/offHand';
import { ACCESSORY_RECIPES } from '../../content/items/accessories';
import { VENOM_RECIPES } from '../../content/items/venoms';
import { AMMO_ITEMS } from '../../content/items/ammo';
import { FURNITURE_ITEMS, PATTERN_BOOK_ITEMS } from '../../content/items/furniture';
import { FARMING_ITEMS } from '../../content/items/farming';
import { DISH_ITEMS } from '../../content/items/dishes';
import { ACTIVITIES } from '../../content/travelers/types';
import { chance, int, next, pick, weighted } from '../kernel/rng';
import { buyPrice, sellPrice } from '../economy';
import { emit } from '../kernel/events';
import type { ClockInput } from '../kernel/scheduler';
import type { SimState } from '../state';
import { dayPhase, weatherOn } from '../time';
import { identitiesOf } from './generate';
import { placeIdx, skillIdx } from './lists';
import { outingPull, outingShare, playerInTown, townPull } from './near';
import { pitOpen } from './pit';
import { memberOf, partyHoldsOnline } from '../party';
import { GUILD } from '../../content/balance/guilds';
import { GUILDS } from '../../content/travelers/guilds';
import { hash01 } from './dice';

import { catchUp, expectedPoints, playHoursOf, type AwayEvent } from './progress';
import { dayIndexOf, localMinute, MIN_PER_DAY, sessionsFor, type Session } from './schedule';
import { tripBetween, wayMinutes } from './ways';
import type { TravelerIdentity, TravelerLife } from './types';
import {
  entityTick,
  logoutEntity,
  promoteSystem,
  type Shimmer,
  type TravelerEnt,
} from './entities';

/**
 * The crowd while unseen (POW-M5-03, design/12 3.2 and 3.3). Real time reaches the sim as a
 * {@link ClockInput}. Each in-game minute, every Traveler whose session covers the local time is
 * online, and an online Traveler that is not promoted to an entity (M5-04) does one abstract
 * step: walk a route, or work, and bank the outcome. Nothing here reads a clock or `Math.random`.
 */

export type { ClockInput };

/** What an online, unpromoted Traveler is doing. Transient: derived again after a load. */
export interface Doing {
  kind: (typeof ACTIVITIES)[number];
  /** Place index the activity happens at. */
  place: number;
  /** Minutes of the activity left, and minutes of walking left before it starts. */
  left: number;
  eta: number;
  /** The place the trip began at, and the minutes it takes in all (0 if there was no trip). */
  from: number;
  total: number;
  /** Skill index it trains, or -1. */
  skill: number;
  /** Already sent indoors by the weather, so it is not sent again. */
  sheltered?: true;
  /** An outing (POW-M12-16): out at one of the land's `abroad` places. */
  out?: true;
  /** Node id, creature id or recipe id, or `buy:<item>:<qty>` or `sell` for trade. */
  thing: string;
}

export interface Crowd {
  seed: number;
  online: Uint8Array;
  promoted: Uint8Array;
  doing: (Doing | null)[];
  /** Goods each Traveler carries, by item id. Not saved: a load starts them light. */
  stock: Record<string, number>[];
  /** Sessions of the cached real day and the one before it, by slot. */
  day: number;
  today: Session[][];
  yesterday: Session[][];
  lastMinute: number;
  /** Promoted Travelers (M5-04): entity id to its behavior state, and slot to entity id (-1 none). */
  ents: Map<number, TravelerEnt>;
  entOf: Int32Array;
  /** Slots that just logged in and have not been promoted yet, so their arrival shimmers. */
  justIn: Set<number>;
  /** Login and logout shimmers in progress. */
  fx: Shimmer[];
  caughtUp: boolean;
  /** What the login catch-up found. */
  away: AwayEvent[];
}

export function newCrowd(seed: number): Crowd {
  return {
    seed,
    online: new Uint8Array(TRAVELER_COUNT),
    promoted: new Uint8Array(TRAVELER_COUNT),
    doing: Array.from({ length: TRAVELER_COUNT }, () => null),
    stock: Array.from({ length: TRAVELER_COUNT }, () => ({})),
    day: Number.NaN,
    today: [],
    yesterday: [],
    lastMinute: -1,
    ents: new Map(),
    entOf: new Int32Array(TRAVELER_COUNT).fill(-1),
    justIn: new Set(),
    fx: [],
    caughtUp: false,
    away: [],
  };
}

const DAY_MS = 86_400_000;

/** Real days since the save began, from the clock. */
export const realDaysOf = (c: ClockInput): number => Math.max(0, (c.nowMs - c.epochMs) / DAY_MS);

/** The crowd, made on first use. */
export function crowdOf(state: SimState): Crowd {
  return (state.crowd ??= newCrowd(state.seed));
}

/** Number of Travelers online now. */
export function onlineCount(crowd: Crowd): number {
  let n = 0;
  for (let i = 0; i < crowd.online.length; i++) n += crowd.online[i] ?? 0;
  return n;
}

function loadSessions(crowd: Crowd, ids: readonly TravelerIdentity[], day: number): void {
  if (crowd.day === day) return;
  crowd.today = ids.map((t) => sessionsFor(crowd.seed, t, day));
  crowd.yesterday = ids.map((t) => sessionsFor(crowd.seed, t, day - 1));
  crowd.day = day;
}

function inSession(crowd: Crowd, slot: number, minute: number): boolean {
  // One of them has never been seen to leave (POW-M10-06).
  if (slot === ODD.mira.slot) return true;
  for (const s of crowd.today[slot] ?? []) if (minute >= s.start && minute < s.end) return true;
  for (const s of crowd.yesterday[slot] ?? [])
    if (s.end > MIN_PER_DAY && minute + MIN_PER_DAY >= s.start && minute + MIN_PER_DAY < s.end)
      return true;
  return false;
}

const actIdx = (k: Doing['kind']): number => ACTIVITIES.indexOf(k);

// ---- Routes ----

const centerOf = (place: number): { x: number; y: number } | null => {
  const def = placeIfLoaded(place);
  const spot = def?.spot as { rect?: { x: number; y: number; w: number; h: number } } | undefined;
  const r = spot?.rect;
  return r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null;
};

/**
 * Minutes to walk between two places, from their spots, or a default when either has none. Between
 * regions it is a trip of its own (POW-M8-10 part B).
 */
export function routeMinutes(from: number, to: number): number {
  if (from === to) return 0;
  const ra = placeRegion(from);
  const rb = placeRegion(to);
  if (ra && rb && ra !== rb) return TRAVEL_REGION_MINUTES;
  const trip = tripBetween(from, to);
  if (trip === 'stone') return TRAVEL_STONE_MINUTES;
  if (trip && trip !== 'near') return Math.max(TRAVEL_MIN_MINUTES, wayMinutes(trip));
  const a = centerOf(from);
  const b = centerOf(to);
  if (!a || !b) return TRAVEL_DEFAULT_MINUTES;
  const tiles = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  return Math.max(TRAVEL_MIN_MINUTES, Math.ceil(tiles / TRAVEL_TILES_PER_MINUTE));
}

// ---- Choosing ----

// Hay by the pens (POW-M6-33) is for the player: no new Traveler activity, so they do not cut it.
// The tier 3 and 4 nodes and materials (POW-M8-09 part A) wait for the crowd across four regions
// (POW-M8-10 part B): no new Traveler activity before then.
const LATE_NODES = new Set(TIER34_NODES);
const nodeIds = Object.keys(NODES).filter((id) => id !== 'node.hay_meadow' && !LATE_NODES.has(id));
const nodeSkill = (id: string): number => skillIdx(`skill.${NODES[id]!.tag}`);
const gatherSkills = new Set(nodeIds.map(nodeSkill).filter((i) => i >= 0));
/**
 * The nodes a region's crowd works (POW-M8-10 part B): Dawnmeadow's as before; elsewhere every node
 * up to the region's tier whose skill the region has a place for, its own tier's among them.
 */
const REGION_NODES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  [
    'whisperwood',
    'saltreach',
    'ironvale',
    'sunken_mire',
    'frostspine',
    'glass_desert',
    'crown',
    'undercroft',
  ].map((region) => {
    const rc = crowdPlaces(region);
    return [
      region,
      Object.keys(NODES).filter(
        (id) =>
          id !== 'node.hay_meadow' &&
          NODES[id]!.tier <= rc.tier &&
          rc.gather[`skill.${NODES[id]!.tag}`] !== undefined,
      ),
    ];
  }),
);
const nodesOf = (region: string): readonly string[] => REGION_NODES[region] ?? nodeIds;
// Travelers craft the recipe set they had before M6. They do not farm (POW-M6-02: no new
// Traveler activity), so the field's tools and compost are not theirs to make, and the dishes of
// POW-M6-04 stay out of their pool until their crafting is tuned for them.
const NEWER = new Set(
  [...FARMING_ITEMS, ...DISH_ITEMS, ...FURNITURE_ITEMS, ...PATTERN_BOOK_ITEMS].map((i) => i.id),
);
// Thread spun from rabbit wool (POW-M6-33) is new in M6 too: Travelers do not make it.
NEWER.add('item.thread_spool');
// Golem parts (POW-M7-03) are the player's to build, not the Travelers'.
for (const part of WORKERS.golemParts) NEWER.add(part);
// The hanging lantern (POW-M8-02) is Whisperwood's: Travelers do not make it.
NEWER.add('item.hanging_lantern');
for (const i of TIER34_ITEMS) NEWER.add(i.id);
// Tiers 5 to 8 (POW-M9-10) wait for their regions.
for (const i of [...TIER56_ITEMS, ...TIER78_ITEMS]) NEWER.add(i.id);
for (const i of AMMO_ITEMS) if (i.tier >= 5) NEWER.add(i.id);
// Nor do they make the off-hand pieces (POW-M9-22), which run to tier 8.
for (const i of OFF_HAND_ITEMS) NEWER.add(i.id);
// Nor accessories and poisons (POW-M12-20), which run to tier 8 too.
for (const r of [...ACCESSORY_RECIPES, ...VENOM_RECIPES]) NEWER.add(r.result);
/** What Travelers craft. */
export const craftRecipes = Object.values(RECIPES).filter(
  (r) => !r.enchant && r.result !== '' && !NEWER.has(r.result),
);
const ARMS = new Set(
  ['blades', 'heavy_arms', 'polearms', 'archery', 'unarmed', 'shieldcraft', 'evasion'].map((s) =>
    skillIdx(`skill.${s}`),
  ),
);

function weightsNow(state: SimState, t: TravelerIdentity): [Choice, number][] {
  const base = ACTIVITY_WEIGHTS[t.archetype];
  const phase = PHASE_FACTORS[dayPhase(state.worldTick)] ?? {};
  const weather = WEATHER_FACTORS[weatherOn(state, state.worldTick)] ?? {};
  return (Object.keys(base) as Choice[]).map((c) => [
    c,
    base[c] * (phase[c] ?? 1) * (weather[c] ?? 1),
  ]);
}

function tierOf(life: TravelerLife): number {
  let top = 0;
  for (const [, p] of life.build) top = Math.max(top, p);
  return 1 + Math.floor(top / 20);
}

/** Item ids a node of each skill yields, so a Traveler that is short of one can go and get it. */
const nodesYielding = (item: string, region: string): string[] =>
  nodesOf(region).filter((id) => NODES[id]!.yields.some((y) => y.item === item));

function pickMinutes(state: SimState, c: Choice): number {
  const [lo, hi] = ACTIVITY_MINUTES[c];
  return int(state.rng.travelers, lo, hi);
}

const gatherDoing = (node: string, minutes: number, region: string): Doing => {
  const skill = nodeSkill(node);
  const gather = region === 'dawnmeadow' ? GATHER_PLACES : crowdPlaces(region).gather;
  const place = placeIdx(gather[`skill.${NODES[node]!.tag}`] ?? 'millbrook.fields');
  return { kind: 'gather', place, left: minutes, eta: 0, from: 0, total: 0, skill, thing: node };
};

/**
 * A camp this Traveler goes to for a `social` or `afk` choice, or null. Only at dusk and night, and
 * never in rain or a storm. Rolls on the travelers stream only when a camp is possible, so the
 * rest of the day is unchanged.
 */
function campFor(state: SimState, crowd: Crowd, t: TravelerIdentity): string | null {
  if (CAMP.places.length === 0) return null;
  if (!CAMP.phases.includes(dayPhase(state.worldTick))) return null;
  if (CAMP.noWeather.includes(weatherOn(state, state.worldTick))) return null;
  const r = state.rng.travelers;
  if (!chance(r, CAMP.chance[t.archetype])) return null;
  const open = CAMP.places.filter((id) => {
    const at = placeIdx(id);
    let n = 0;
    for (let i = 0; i < crowd.doing.length; i++)
      if (i !== t.slot && crowd.online[i] && crowd.doing[i]?.place === at) n++;
    return n < CAMP.max;
  });
  if (open.length === 0) return null;
  // The one the player is by draws most of them.
  return weighted(
    r,
    open.map((id) => [id, outingPull(state, 'dawnmeadow', placeIdx(id))] as const),
  );
}

/**
 * An outing in place of what was chosen (POW-M12-16), or null: the same kind of thing, out at one of
 * the land's `abroad` places. Its dice are a hash, so the travelers stream is as it was without one.
 */
function outing(
  state: SimState,
  crowd: Crowd,
  t: TravelerIdentity,
  region: string,
  choice: Choice,
  tier: number,
): Doing | null {
  const at = crowdPlaces(region).abroad;
  if (at.length === 0) return null;
  // Whoever keeps a lost traveler's camp rests there.
  if ((choice === 'social' || choice === 'afk') && campKept(t)) return null;
  const wet = BEHAVIOR.shelterWeather.includes(weatherOn(state, state.worldTick)) ? OUTING.wet : 1;
  const odds =
    OUTING.chance[t.archetype] * OUTING.choice[choice] * wet * outingShare(state, region);
  if (hash01(crowd.seed, t.slot, 813, state.tick) >= odds) return null;
  const mine = (id: string): boolean =>
    NODES[id]!.tier <= tier && t.focus.includes(`skill.${NODES[id]!.tag}`);
  const bound = new Map<number, number>();
  crowd.doing.forEach((d, i) => {
    if (d && crowd.online[i] && i !== t.slot) bound.set(d.place, (bound.get(d.place) ?? 0) + 1);
  });
  const open = at.flatMap((a) => {
    const place = placeIdx(a.place);
    if ((bound.get(place) ?? 0) >= OUTING.max) return [];
    const node = choice === 'gather' ? a.nodes?.find(mine) : undefined;
    if (choice === 'fight' ? !a.creature : choice === 'gather' && !node) return [];
    return [{ place, creature: a.creature, node, odds: outingPull(state, region, place) }];
  });
  let x = hash01(crowd.seed, t.slot, 814, state.tick) * open.reduce((n, o) => n + o.odds, 0);
  const to = open.find((o) => (x -= o.odds) < 0);
  if (!to) return null;
  const [lo, hi] = OUTING.minutes;
  const arms = t.focus.map((f) => skillIdx(f)).filter((i) => ARMS.has(i));
  return {
    kind: choice as 'fight' | 'gather' | 'social' | 'afk',
    place: to.place,
    left: lo + Math.floor(hash01(crowd.seed, t.slot, 815, state.tick) * (hi - lo + 1)),
    eta: 0,
    from: 0,
    total: 0,
    skill: to.node ? nodeSkill(to.node) : choice === 'fight' ? (arms[0] ?? -1) : -1,
    out: true,
    thing: to.node ?? (choice === 'fight' ? to.creature! : ''),
  };
}

/** Company for an outing: up to two who are free and stand at the same place set out together. */
function bringCompany(state: SimState, crowd: Crowd, t: TravelerIdentity, d: Doing): void {
  if (hash01(crowd.seed, t.slot, 816, state.tick) >= OUTING.band) return;
  const here = state.travelers[t.slot]!.place;
  let room: number = OUTING.bandMax;
  for (const o of identitiesOf(crowd.seed)) {
    if (room === 0) return;
    const now = crowd.doing[o.slot];
    if (o.slot === t.slot || !crowd.online[o.slot] || !now || now.eta > 0) continue;
    if ((now.kind !== 'social' && now.kind !== 'afk') || now.out || now.place !== here) continue;
    if (memberOf(state, o.slot) || campKept(o) || o.slot === ODD.mira.slot) continue;
    const fights = d.kind === 'fight';
    crowd.doing[o.slot] = {
      ...d,
      kind: fights ? 'fight' : 'social',
      skill: fights ? (o.focus.map((f) => skillIdx(f)).find((i) => ARMS.has(i)) ?? -1) : -1,
      thing: fights ? d.thing : '',
    };
    state.travelers[o.slot]!.activity = actIdx(d.eta > 0 ? 'travel' : fights ? 'fight' : 'social');
    room--;
  }
}

/** Where one of them is at dusk, whatever else there was to do. */
function atThePier(now: Doing | null): Doing {
  const place = placeIdx(ODD.mira.place);
  if (now?.place === place && now.eta === 0) return now;
  return { kind: 'social', place, left: 1, eta: 0, from: place, total: 0, skill: -1, thing: '' };
}

/** Picks the next thing for an online Traveler. Pure in the state and the travelers stream. */
export function chooseNext(state: SimState, crowd: Crowd, t: TravelerIdentity): Doing {
  const r = state.rng.travelers;
  const life = state.travelers[t.slot]!;
  const tier = tierOf(life);
  let choice = weighted(r, weightsNow(state, t));
  const stock = crowd.stock[t.slot]!;
  const here = life.place;
  // The region they play in today, and its places (POW-M8-10 part B). Dawnmeadow's are the
  // tables they always were, so the Dawnmeadow crowd chooses exactly as before.
  const region = regionOn(crowd.seed, t, crowd.day);
  const places = crowdPlaces(region);
  const home = region === 'dawnmeadow';

  const trip = outing(state, crowd, t, region, choice, tier);
  if (trip) return trip;
  // With the player in town, part of those who would leave it for work stay for the company.
  if (
    (choice === 'gather' || choice === 'fight') &&
    playerInTown(state, region) &&
    hash01(crowd.seed, t.slot, 818, state.tick) < TOWN_PULL.stay
  )
    choice = 'social';
  if (choice === 'craft') {
    const stations = home ? STATION_PLACES : places.station;
    const craftable = craftRecipes.filter(
      (rc) =>
        rc.tier <= tier && t.focus.some((f) => f === `skill.${rc.craft}`) && stations[rc.station],
    );
    if (craftable.length === 0) choice = 'gather';
    else {
      const rc = pick(r, craftable);
      const missing = rc.ingredients.find((i) => (stock[i.item] ?? 0) < i.qty);
      if (!missing) {
        return {
          kind: 'craft',
          place: placeIdx(stations[rc.station]!),
          left: pickMinutes(state, 'craft'),
          eta: 0,
          from: 0,
          total: 0,
          skill: skillIdx(`skill.${rc.craft}`),
          thing: rc.id,
        };
      }
      // Short of something: buy it, or go and gather it, before crafting.
      const need = missing.qty - (stock[missing.item] ?? 0);
      const sources = nodesYielding(missing.item, region);
      const cost = buyPrice(missing.item) * need;
      const canBuy = life.coin >= cost && ITEMS[missing.item] !== undefined;
      if (sources.length > 0 && (!canBuy || !chance(r, OUTCOME.buyInstead)))
        return gatherDoing(pick(r, sources), pickMinutes(state, 'gather'), region);
      if (canBuy)
        return {
          kind: 'trade',
          place: placeIdx(home ? TRADE_PLACE : places.trade),
          left: pickMinutes(state, 'trade'),
          eta: 0,
          from: 0,
          total: 0,
          skill: -1,
          thing: `buy:${missing.item}:${need}`,
        };
      choice = 'social';
    }
  }
  if (choice === 'gather') {
    const pool = nodesOf(region);
    const skills = home ? gatherSkills : new Set(pool.map(nodeSkill).filter((i) => i >= 0));
    const mine = t.focus.map((f) => skillIdx(f)).filter((i) => skills.has(i));
    const skill = mine.length > 0 ? pick(r, mine) : pick(r, [...skills]);
    const nodes = pool.filter((id) => nodeSkill(id) === skill && NODES[id]!.tier <= tier);
    if (nodes.length > 0) return gatherDoing(pick(r, nodes), pickMinutes(state, 'gather'), region);
    choice = 'social';
  }
  if (choice === 'fight') {
    const area = pick(r, home ? FIGHT_AREAS : places.fight);
    const arms = t.focus.map((f) => skillIdx(f)).filter((i) => ARMS.has(i));
    return {
      kind: 'fight',
      place: placeIdx(area.place),
      left: pickMinutes(state, 'fight'),
      eta: 0,
      from: 0,
      total: 0,
      skill: arms.length > 0 ? pick(r, arms) : -1,
      thing: area.creature,
    };
  }
  if (choice === 'trade') {
    const has = Object.keys(stock).some((i) => (stock[i] ?? 0) > 0 && sellPrice(i) > 0);
    if (has)
      return {
        kind: 'trade',
        place: placeIdx(home ? TRADE_PLACE : places.trade),
        left: pickMinutes(state, 'trade'),
        eta: 0,
        from: 0,
        total: 0,
        skill: -1,
        thing: 'sell',
      };
    choice = 'social';
  }
  // The keeper of a lost traveler's camp spends most idle and social stretches there.
  const kept = campKept(t);
  if (
    kept &&
    (choice === 'afk' || choice === 'social') &&
    hash01(crowd.seed, t.slot, 809, state.tick >> 11) <
      (Object.values(LOST_CAMPS).find((c) => c.place === kept)?.chance ?? 0)
  )
    return {
      kind: choice,
      place: placeIdx(kept),
      left: pickMinutes(state, choice),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  if (choice === 'afk') {
    const camp = home ? campFor(state, crowd, t) : null;
    return {
      kind: 'afk',
      place: camp ? placeIdx(camp) : here,
      left: pickMinutes(state, 'afk'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  }
  const camp = home ? campFor(state, crowd, t) : null;
  if (camp)
    return {
      kind: 'social',
      place: placeIdx(camp),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // New and casual players sometimes pick a fight with the dummy in the guard yard.
  const yard = home ? (YARD.chance[t.archetype] ?? 0) : 0;
  if (yard > 0 && chance(r, yard))
    return {
      kind: 'social',
      place: placeIdx(YARD.place),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // Once the player has found the Pit, a Traveler who likes a duel may spend a stretch there.
  if (
    home &&
    pitOpen(state) &&
    (t.temper === 'bold' || PIT.guilds.includes(life.guild) || PIT.handles.includes(t.handle)) &&
    chance(r, PIT.chance)
  )
    return {
      kind: 'social',
      place: placeIdx(PIT.place),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // On fair day the square draws the crowd (POW-M6-10): `festivalPull` of their social stretches.
  if (
    home &&
    fairOnAt(state.worldTick) &&
    hash01(crowd.seed, t.slot, 804, state.tick >> 11) < FAIR.festivalPull
  )
    return {
      kind: 'social',
      place: placeIdx('hearthford.square'),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // On the summer festival the harbor square draws the crowd.
  if (
    (home || region === COAST_HOOKS.region) &&
    hasPack(COAST_HOOKS.region) &&
    summerOnAt(state.worldTick) &&
    hash01(crowd.seed, t.slot, 806, state.tick >> 11) < FAIR.festivalPull
  )
    return {
      kind: 'social',
      place: placeIdx(COAST_HOOKS.seaPlace),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // On the Long Night the Hearth Court does (POW-M9-05 part B).
  if (
    region === 'frostspine' &&
    winterOnAt(state.worldTick) &&
    hash01(crowd.seed, t.slot, 807, state.tick >> 11) < FAIR.festivalPull
  )
    return {
      kind: 'social',
      place: placeIdx(WINTER.place),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // On a market day part of the crowd goes to Port Brine's Market Hall, and Travelers who fish
  // spend the dawn by the harbor (POW-M8-06 C2e). Dice on the seed and the hour.
  if (
    (home || region === COAST_HOOKS.region) &&
    hasPack(COAST_HOOKS.region) &&
    state.marketDay === true &&
    hash01(crowd.seed, t.slot, 805, state.tick >> 11) < COAST_HOOKS.marketDayPull
  )
    return {
      kind: 'social',
      place: placeIdx(COAST_HOOKS.marketPlace),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  if (
    (home || region === COAST_HOOKS.region) &&
    hasPack(COAST_HOOKS.region) &&
    t.focus.includes('skill.fishing') &&
    dayPhase(state.worldTick) === COAST_HOOKS.seaFishPhase &&
    hash01(crowd.seed, t.slot, 806, state.tick >> 11) < COAST_HOOKS.seaFishPull
  )
    return {
      kind: 'social',
      place: placeIdx(COAST_HOOKS.seaPlace),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  // Guildmates keep to their hall now and then: two halls in Hearthford, the inn's back room for the
  // rest (M5-08). Dice on the seed and the hour, so the crowd's stream is untouched.
  if (life.guild !== 0 && hash01(crowd.seed, t.slot, 803, state.tick >> 11) < GUILD.hallChance) {
    // A hall in the region they are in (POW-M8-10 part B: all four M8 halls stand); away from it,
    // the inn's back room in Hearthford or the inn elsewhere.
    const hall = places.halls[life.guild] ?? (home ? 'hearthford.inn_back_room' : places.inn);
    return {
      kind: 'social',
      place: placeIdx(hall),
      left: pickMinutes(state, 'social'),
      eta: 0,
      from: 0,
      total: 0,
      skill: -1,
      thing: '',
    };
  }
  // At night the inn pulls more of the crowd.
  const night = dayPhase(state.worldTick) === 'night';
  const social = home ? SOCIAL_PLACES : places.social;
  const nightFactor = (pl: string): number =>
    home ? (BEHAVIOR.nightPlaceFactor[pl] ?? 1) : pl === places.inn ? 3 : 1;
  const spot = weighted(
    r,
    social.map(
      ([pl, w], k) =>
        [
          pl,
          w *
            (night ? nightFactor(pl) : 1) *
            townPull(state, region, pl) *
            // A guild has a corner it favors, so guildmates tend to be found together.
            (life.guild !== 0 && life.guild % social.length === k ? BEHAVIOR.guildPlaceBias : 1),
        ] as const,
    ),
  );
  return {
    kind: 'social',
    place: placeIdx(spot),
    left: pickMinutes(state, 'social'),
    eta: 0,
    from: 0,
    total: 0,
    skill: -1,
    thing: '',
  };
}

// ---- Outcomes ----

function nudge(state: SimState, clock: ClockInput, t: TravelerIdentity, skill: number): void {
  if (skill < 0) return;
  const k = t.focus.findIndex((f) => skillIdx(f) === skill);
  if (k < 0) return;
  const life = state.travelers[t.slot]!;
  const entry = life.build.find(([s]) => s === skill);
  const have = entry ? entry[1] : 0;
  const want = expectedPoints(t, k, playHoursOf(state.tick), realDaysOf(clock));
  if (have >= want || !chance(state.rng.travelers, PROGRESS.nudgePerMinute)) return;
  if (entry) entry[1] = have + 1;
  else {
    life.build.push([skill, 1]);
    life.build.sort((a, b) => a[0] - b[0]);
  }
  if ((have + 1) % PROGRESS.pointsPerRank === 0)
    emit(state.events, {
      type: 'travelerRankUp',
      slot: t.slot,
      skill: t.focus[k]!,
      points: have + 1,
    });
}

const indexedFoe = (
  id: string,
):
  | { tier: number; drops: readonly { item: string; chance: number; min: number; max: number }[] }
  | undefined => {
  const e = indexed('creature', id);
  return e ? { tier: e.tier, drops: [] } : undefined;
};

function addStock(stock: Record<string, number>, item: string, qty: number): void {
  stock[item] = Math.min(OUTCOME.stockCap, (stock[item] ?? 0) + qty);
}

function weightedYield(state: SimState, node: string): string {
  return weighted(
    state.rng.travelers,
    NODES[node]!.yields.map((y) => [y.item, y.weight] as const),
  );
}

function work(
  state: SimState,
  crowd: Crowd,
  clock: ClockInput,
  t: TravelerIdentity,
  d: Doing,
  real: boolean,
): void {
  const life = state.travelers[t.slot]!;
  const stock = crowd.stock[t.slot]!;
  const r = state.rng.travelers;
  const phase = d.left;
  switch (d.kind) {
    case 'gather': {
      if (phase % OUTCOME.gatherEvery !== 0) break;
      addStock(stock, weightedYield(state, d.thing), int(r, 1, OUTCOME.gatherQty));
      nudge(state, clock, t, d.skill);
      break;
    }
    case 'fight': {
      if (phase % OUTCOME.fightEvery !== 0) break;
      // A creature of a region whose pack is not loaded is known only by its index entry
      // (POW-M8-10 part B): the kill pays its coin and drops nothing.
      const where = indexedRegion('creature', d.thing);
      const c =
        where !== undefined && !hasPack(where) ? indexedFoe(d.thing) : findCreature(d.thing);
      if (!c) break;
      life.coin = Math.min(
        PROGRESS.coinCap,
        life.coin + int(r, OUTCOME.coinPerKill[0], OUTCOME.coinPerKill[1]) * c.tier,
      );
      for (const dr of c.drops) {
        if (next(r) * 100 >= dr.chance) continue;
        const qty = int(r, dr.min, dr.max);
        if (dr.item === 'item.coin') {
          life.coin = Math.min(PROGRESS.coinCap, life.coin + qty);
          continue;
        }
        addStock(stock, dr.item, qty);
        if (dr.chance <= OUTCOME.notableDropPct)
          emit(state.events, {
            type: 'travelerLooted',
            slot: t.slot,
            item: dr.item,
            qty,
            creature: d.thing,
            chance: dr.chance,
          });
      }
      nudge(state, clock, t, d.skill);
      // A promoted Traveler can really fall in a fight, so the roll does not apply to it. The die is
      // still cast, so the stream is the same whether or not the Traveler is on screen.
      const fell = chance(r, OUTCOME.deathChance * c.tier);
      if (!real && fell) {
        life.coin -= Math.floor((life.coin * OUTCOME.deathCoinPct) / 100);
        emit(state.events, {
          type: 'travelerDied',
          slot: t.slot,
          creature: d.thing,
          place: life.place,
        });
        // Back to the Waystone in the square of the region they fell in, and a new choice.
        life.place = placeIdx(crowdPlaces(placeRegion(life.place) ?? 'dawnmeadow').square);
        crowd.doing[t.slot] = null;
      }
      break;
    }
    case 'craft': {
      if (phase % OUTCOME.craftEvery !== 0) break;
      const rc = RECIPES[d.thing];
      if (!rc) break;
      if (rc.ingredients.some((i) => (stock[i.item] ?? 0) < i.qty)) {
        d.left = 0;
        break;
      }
      for (const i of rc.ingredients) stock[i.item] = (stock[i.item] ?? 0) - i.qty;
      addStock(stock, rc.result, rc.qty);
      emit(state.events, {
        type: 'travelerCrafted',
        slot: t.slot,
        item: rc.result,
        qty: rc.qty,
        recipe: rc.id,
      });
      nudge(state, clock, t, d.skill);
      break;
    }
    case 'trade': {
      if (phase !== Math.max(1, d.left)) break;
      trade(state, crowd, t, d);
      break;
    }
    default:
      break;
  }
}

/** Sells goods to the shop price model (never the player's economy), or buys an ingredient. */
function trade(state: SimState, crowd: Crowd, t: TravelerIdentity, d: Doing): void {
  const life = state.travelers[t.slot]!;
  const stock = crowd.stock[t.slot]!;
  if (d.thing.startsWith('buy:')) {
    const [, item, qty] = d.thing.split(':') as [string, string, string];
    const n = Number(qty);
    const cost = buyPrice(item) * n;
    if (life.coin >= cost) {
      life.coin -= cost;
      addStock(stock, item, n);
    }
    d.thing = 'done';
    return;
  }
  if (d.thing !== 'sell') return;
  for (const item of Object.keys(stock).sort()) {
    const have = stock[item] ?? 0;
    const price = sellPrice(item);
    if (have <= 0 || price <= 0) continue;
    // A Traveler keeps what its own crafts need and sells the rest.
    const keep = craftRecipes.some(
      (rc) => rc.ingredients.some((i) => i.item === item) && t.focus.includes(`skill.${rc.craft}`),
    )
      ? 4
      : 0;
    const sold = have - keep;
    if (sold <= 0) continue;
    stock[item] = keep;
    const gain = Math.floor((price * sold * OUTCOME.sellPct) / 100);
    life.coin = Math.min(PROGRESS.coinCap, life.coin + gain);
    emit(state.events, { type: 'travelerSold', slot: t.slot, item, qty: sold, price });
  }
  d.thing = 'done';
}

// ---- The tick ----

/** A Traveler who crafts arrives with a few of the inputs for its first recipes, once. */
function packStock(crowd: Crowd, t: TravelerIdentity): void {
  const stock = crowd.stock[t.slot]!;
  if (Object.keys(stock).length > 0) return;
  for (const rc of craftRecipes)
    if (rc.tier === 1 && t.focus.includes(`skill.${rc.craft}`))
      for (const i of rc.ingredients) stock[i.item] = (stock[i.item] ?? 0) + i.qty * 2;
}

function login(state: SimState, crowd: Crowd, t: TravelerIdentity): void {
  packStock(crowd, t);
  // Now and then a Traveler moves to another guild (M5-08). Decided by dice on the seed, the slot and
  // the real day, so a reload never changes it and the crowd's stream is untouched.
  const life = state.travelers[t.slot]!;
  if (hash01(crowd.seed, t.slot, 801, crowd.day) < GUILD.switchPerDay) {
    const to = 1 + Math.floor(hash01(crowd.seed, t.slot, 802, crowd.day) * GUILDS.length);
    if (to !== life.guild) {
      life.guild = to;
      emit(state.events, { type: 'travelerSwitchedGuild', slot: t.slot, guild: to });
    }
  }
  // A Traveler who plays in another region today logs in at its square (POW-M8-10 part B: the move
  // home, and a day away), or out in it, as one who logged out there would (POW-M12-16). Those who were
  // in it last time come back where they left.
  const region = regionOn(crowd.seed, t, crowd.day);
  if (placeRegion(life.place) !== region) {
    const { square, abroad } = crowdPlaces(region);
    const away = hash01(crowd.seed, t.slot, 817, crowd.day) / OUTING.start;
    life.place = placeIdx(abroad[Math.floor(away * abroad.length)]?.place ?? square);
  }
  crowd.online[t.slot] = 1;
  crowd.justIn.add(t.slot);
  crowd.doing[t.slot] = null;
  emit(state.events, {
    type: 'travelerLoggedIn',
    slot: t.slot,
    place: state.travelers[t.slot]!.place,
  });
}

function logout(state: SimState, crowd: Crowd, t: TravelerIdentity): void {
  logoutEntity(state, crowd, t.slot);
  crowd.online[t.slot] = 0;
  crowd.justIn.delete(t.slot);
  crowd.doing[t.slot] = null;
  const life = state.travelers[t.slot]!;
  life.activity = actIdx('afk');
  emit(state.events, { type: 'travelerLoggedOut', slot: t.slot, place: life.place });
}

/** One abstract step for an online, unpromoted Traveler. */
function stepTraveler(
  state: SimState,
  crowd: Crowd,
  clock: ClockInput,
  t: TravelerIdentity,
  real = false,
): void {
  const life = state.travelers[t.slot]!;
  let d = crowd.doing[t.slot] ?? null;
  if (!d || (d.eta === 0 && d.left <= 0)) {
    d = chooseNext(state, crowd, t);
    d.eta = routeMinutes(life.place, d.place);
    d.from = life.place;
    d.total = d.eta;
    crowd.doing[t.slot] = d;
    life.activity = actIdx(d.eta > 0 ? 'travel' : d.kind);
    life.subject = d.skill < 0 ? 0 : d.skill;
    if (d.out && d.eta > 0) bringCompany(state, crowd, t, d);
  }
  // Rain, a storm or snow sends anyone who is only idling indoors. Out in the land a fire will do.
  if (
    d.eta === 0 &&
    !(d.out && placeIfLoaded(d.place)?.spot?.focus) &&
    (d.kind === 'social' || d.kind === 'afk') &&
    !d.sheltered &&
    BEHAVIOR.shelterWeather.includes(weatherOn(state, state.worldTick)) &&
    !placeIfLoaded(d.place)?.indoors
  ) {
    const region = placeRegion(d.place) ?? 'dawnmeadow';
    d.place = placeIdx(
      weighted(
        state.rng.travelers,
        region === 'dawnmeadow' ? BEHAVIOR.shelterPlaces : crowdPlaces(region).shelter,
      ),
    );
    d.sheltered = true;
    d.from = life.place;
    d.eta = routeMinutes(life.place, d.place);
    d.total = d.eta;
    life.activity = actIdx(d.eta > 0 ? 'travel' : d.kind);
  }
  if (d.eta > 0) {
    d.eta--;
    if (d.eta === 0) {
      life.place = d.place;
      life.activity = actIdx(d.kind);
      emit(state.events, { type: 'travelerArrived', slot: t.slot, place: d.place });
    }
    return;
  }
  life.place = d.place;
  work(state, crowd, clock, t, d, real);
  d.left--;
}

/** Brings every life to its expected value on the first tick with a clock (the login pass). */
function loginCatchUp(state: SimState, crowd: Crowd, clock: ClockInput): void {
  crowd.away = catchUp(state.seed, state.travelers, playHoursOf(state.tick), realDaysOf(clock));
  crowd.caughtUp = true;
  emit(state.events, { type: 'travelersAway', away: crowd.away });
}

/**
 * The crowd system. Does nothing until the platform gives the sim a clock, so demos and tests
 * that pass none are untouched. Runs the abstract tick once per in-game minute.
 */
export function travelersSystem(state: SimState): void {
  const clock = state.clock;
  if (!clock) return;
  const crowd = crowdOf(state);
  if (!crowd.caughtUp) loginCatchUp(state, crowd, clock);
  // Entities move every tick, and promotion is checked a few times a second.
  if (state.worldTick % ENTITY.checkTicks === 0) promoteSystem(state, crowd);
  entityTick(state, crowd);
  const minute = Math.floor(state.worldTick / ABSTRACT_TICKS);
  if (minute === crowd.lastMinute) return;
  crowd.lastMinute = minute;
  const ids = identitiesOf(crowd.seed);
  const local = localMinute(clock.nowMs, clock.tzOffsetMin);
  const day = dayIndexOf(local);
  loadSessions(crowd, ids, day);
  const m = local - day * MIN_PER_DAY;
  for (const t of ids) {
    const on = inSession(crowd, t.slot, m) && !atRest(state, t.slot);
    const was = crowd.online[t.slot] === 1;
    if (on && !was) login(state, crowd, t);
    else if (!on && was) {
      // A party member gives notice and sees the fight out before going (M5-07).
      if (partyHoldsOnline(state, t.slot)) continue;
      logout(state, crowd, t);
    }
    if (!on) continue;
    // A party member's minutes are the party's: no abstract step.
    if (memberOf(state, t.slot)) continue;
    if (t.slot === ODD.mira.slot && dayPhase(state.worldTick) === 'dusk') {
      crowd.doing[t.slot] = atThePier(crowd.doing[t.slot] ?? null);
      if (!crowd.promoted[t.slot]) state.travelers[t.slot]!.place = placeIdx(ODD.mira.place);
      continue;
    }
    if (!crowd.promoted[t.slot]) stepTraveler(state, crowd, clock, t);
    else if ((crowd.entOf[t.slot] ?? -1) >= 0) stepTraveler(state, crowd, clock, t, true);
  }
}
