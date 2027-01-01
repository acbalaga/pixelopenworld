import { findPlace } from '../../content/registry';
import { REQUEST_BALANCE } from '../../content/balance/requests';
import { indexedRegion } from '../../content/regionIndex';
import { roomAt } from '../../content/world/rooms';
import { ELEMENT_STATUS, isAfterEffect } from '../../content/combat/statuses';
import { TECHNIQUES } from '../../content/combat/techniques';
import { isPatrolling } from '../patrol/state';
import { TAMEABLES } from '../../content/taming';
import { FIXTURES } from '../../content/world/fixtures';
import { RECIPES } from '../../content/items/recipes';
import { TRIALS } from '../../content/skills';
import type { DuelRule, TrialObjective } from '../../content/skills/types';
import { fightId, trackFight } from '../fight';
import { countItem, removeItem } from '../items';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { SimEvent } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { currentRegion } from '../region';
import { offerTrial, passTrial } from '../skills';
import type { Inventory, SimState, TrialProgress } from '../state';
import { currentWeather, dayPhase } from '../time';
import { atPlace, watcherOf } from '../watchers';

/**
 * Trials (M3-03). A Trial is a short authored manual test that gates a rank threshold. This
 * system advances the Trials the avatar has been given, reading the tick's events, and passes
 * them. It runs before skills so a pass releases banked XP in the same tick.
 *
 * Only manual play counts (M3 rule 9). `advanceTrials` takes the acting source, and an event from
 * anything but `manual` changes nothing. M7 adds the `routine` source.
 */
export type ActingSource = 'manual' | 'routine';

/** How close the avatar must be to a fixture to touch it, px. */
const TOUCH_PX = 20;

type Objective<K extends TrialObjective['kind']> = Extract<TrialObjective, { kind: K }>;

/**
 * One objective being tracked, with its progress and what to do when it is met. Trials and
 * requests (M3-11) both track objectives this way, so the rules below are written once.
 */
export interface Tracked {
  o: TrialObjective;
  p: TrialProgress;
  done: () => void;
  /** False once something else has already met this objective, so a delivery takes nothing. */
  live?: () => boolean;
  /** The request it is a step of. A kill, a sale, a haggle or new ground counts for one (`share`). */
  job?: string;
}

/**
 * Shares out `qty` of one deed (POW-M9-31): one kill, one haggle, so many goods sold, so much new
 * ground. A Trial watches what is done and sees all of it. Requests split it, in the order they
 * stand in the list, each taking what it still wants. The ways of one request are one ask, so they
 * all see its share.
 */
function share(
  list: readonly Tracked[],
  qty: number,
  wants: (t: Tracked) => number,
  add: (t: Tracked, n: number) => void,
): void {
  let left = qty;
  let used = 0;
  let job: string | undefined;
  for (const t of list) {
    const want = wants(t);
    if (want <= 0) continue;
    if (t.job === undefined) {
      add(t, qty);
      continue;
    }
    if (t.job !== job) {
      left -= used;
      used = 0;
      job = t.job;
    }
    const n = Math.min(left, want);
    used = Math.max(used, n);
    if (n > 0) add(t, n);
  }
}

/** The Trials that are offered to `who` and not passed, as trackers. */
export function trialTrackers(state: SimState, who: EntityId): Tracked[] {
  const s = getComp(state.entities, who, 'skills');
  if (!s) return [];
  const out: Tracked[] = [];
  for (const id of [...s.offered].sort()) {
    const def = TRIALS[id];
    if (!def) continue;
    out.push({
      o: def.objective,
      p: (s.trial[id] ??= { n: 0, t0: 0 }),
      done: () => void passTrial(state, who, def.id),
    });
  }
  return out;
}

/** Whether a song sung by `who` is heard at `at`: near that place, or inside that dungeon. */
function inHearing(state: SimState, who: EntityId, at: string): boolean {
  const pos = getComp(state.entities, who, 'pos');
  if (!pos) return false;
  const tx = Math.floor(pos.x / SUBPX / 16);
  const ty = Math.floor((pos.y / SUBPX - 1) / 16);
  const region = currentRegion(state);
  const rect = findPlace(at)?.spot?.rect;
  if (!rect) return roomAt(tx, ty, region)?.id.startsWith(`${at}.`) ?? false;
  const far = REQUEST_BALANCE.songHearTiles;
  return (
    indexedRegion('place', at) === region &&
    tx >= rect.x - far &&
    tx < rect.x + rect.w + far &&
    ty >= rect.y - far &&
    ty < rect.y + rect.h + far
  );
}

function finish(t: Tracked, count: number): void {
  if (t.p.n >= count) t.done();
}

/** Resets the streak of every `inARow` or `untouched` Trial. */
function breakStreaks(list: readonly Tracked[]): void {
  for (const { o, p } of list) if (o.kind === 'defeat' && (o.inARow || o.untouched)) p.n = 0;
}

/**
 * What a hit counts as for an `only` rule: the weapon family or element it was dealt with, or the
 * element whose status is ticking (a burn is Ember's). Null for a wound or reaction that belongs
 * to no school (bleeding, poison, steam, an echo): it followed from another hit, which was judged.
 */
function damageSchool(tag: string): string | null {
  if (tag.startsWith('status.')) {
    const status = tag.slice('status.'.length);
    const own = Object.entries(ELEMENT_STATUS).find(([, s]) => s === status);
    return own ? own[0] : null;
  }
  return isAfterEffect(tag) ? null : tag;
}

function onDamageDealt(
  state: SimState,
  who: EntityId,
  e: Extract<SimEvent, { type: 'damageDealt' }>,
  list: readonly Tracked[],
): void {
  if (e.dst === who) {
    if (e.amount > 0) breakStreaks(list);
    return;
  }
  if (e.src !== who) return;
  const target = getComp(state.entities, e.dst, 'combatant');
  const dead = getComp(state.entities, e.dst, 'fighter')?.state === 'dead';
  const twists = getComp(state.entities, e.dst, 'ai')?.twists;
  const met = new Set<Tracked>();
  for (const t of list) {
    const { o, p } = t;
    if (o.kind !== 'defeat') continue;
    const by = o.only;
    const school = by ? damageSchool(e.tag) : null;
    if (by && school !== null && school !== (by.weapon ?? by.element)) {
      p.bad = [...new Set([...(p.bad ?? []), e.dst])];
    }
    if (!dead) continue;
    if (o.phases && !o.phases.includes(dayPhase(state.worldTick))) continue;
    if (o.twist && !twists?.some((w) => w === o.twist)) continue;
    const tainted = p.bad?.includes(e.dst) ?? false;
    if (p.bad) p.bad = p.bad.filter((x) => x !== e.dst);
    if (!tainted && (o.creature === undefined || target?.kind === o.creature)) met.add(t);
  }
  const count = (t: Tracked): void => {
    const { o, p } = t;
    if (o.kind !== 'defeat') return;
    if (o.withinTicks !== undefined && p.n > 0 && state.tick - p.t0 > o.withinTicks) p.n = 0;
    if (p.n === 0) p.t0 = state.tick;
    p.n++;
    finish(t, o.count);
  };
  share(list, 1, (t) => (met.has(t) ? 1 : 0), count);
}

function onGathered(
  state: SimState,
  e: Extract<SimEvent, { type: 'gathered' }>,
  list: readonly Tracked[],
): void {
  for (const t of list) {
    const { o, p } = t;
    if (o.kind !== 'gather') continue;
    if (o.item !== undefined && o.item !== e.item) continue;
    if (o.tag !== undefined && o.tag !== e.tag) continue;
    if (o.phases && !o.phases.includes(dayPhase(state.worldTick))) continue;
    p.n += e.qty;
    finish(t, o.count);
  }
}

/** A `use` objective counts each spot its fixture is used in once. */
function onFixtureUsed(
  state: SimState,
  who: EntityId,
  e: Extract<SimEvent, { type: 'fixtureUsed' }>,
  list: readonly Tracked[],
): void {
  const q = getComp(state.entities, e.id, 'pos');
  if (!q) return;
  const spot = `${Math.floor(q.x / SUBPX / 16)},${Math.floor(q.y / SUBPX / 16)}`;
  const inv = getComp(state.entities, who, 'inventory');
  for (const t of list) {
    const { o, p } = t;
    if (o.kind !== 'use' || o.fixture !== e.kind || (t.live && !t.live())) continue;
    if (o.phases && !o.phases.includes(dayPhase(state.worldTick))) continue;
    if (o.weather && !o.weather.includes(currentWeather(state))) continue;
    if (o.withinTicks !== undefined && p.n > 0 && state.tick - p.t0 > o.withinTicks) {
      p.n = 0;
      p.crops = [];
    }
    const spots = (p.crops ??= []);
    if (spots.includes(spot)) continue;
    if (o.takes && (!inv || !removeItem(inv, o.takes, 1))) continue;
    if (spots.length === 0) p.t0 = state.tick;
    spots.push(spot);
    p.n = spots.length;
    finish(t, o.count);
  }
}

/**
 * A `duel` objective (POW-M9-05 part B): the clock and a clean slate at the start, a mark in `bad`
 * for anything the rule forbids, and a count when the player wins an unmarked one.
 */
function onDuel(state: SimState, who: EntityId, e: SimEvent, list: readonly Tracked[]): void {
  for (const t of list) {
    const { o, p } = t;
    if (o.kind !== 'duel') continue;
    if (e.type === 'duelStarted') {
      p.t0 = state.tick;
      p.bad = [];
      continue;
    }
    if (p.t0 === 0) continue;
    const r = o.rule ?? {};
    if (e.type === 'duelEnded') {
      const ok =
        e.result === 'player' &&
        !p.bad?.length &&
        (r.withinTicks === undefined || state.tick - p.t0 <= r.withinTicks) &&
        (!o.phases || o.phases.includes(dayPhase(state.worldTick))) &&
        (!o.at || inHearing(state, who, o.at));
      p.t0 = 0;
      p.bad = [];
      if (ok) p.n++;
      if (ok) finish(t, o.count);
    } else if (breaksRule(who, e, r)) p.bad = [who];
  }
}

function breaksRule(who: EntityId, e: SimEvent, r: DuelRule): boolean {
  if (e.type === 'dodgeStarted') return !!r.noDodge && e.id === who;
  if (e.type === 'attackStarted')
    return !!r.noTechnique && e.id === who && e.attack.startsWith('technique.');
  if (e.type === 'techniqueUsed') return !!r.noTechnique && e.who === who;
  if (e.type !== 'damageDealt') return false;
  if (e.dst === who) return !!r.untouched && e.amount > 0;
  const school = r.only && e.src === who ? damageSchool(e.tag) : null;
  return school !== null && school !== (r.only?.weapon ?? r.only?.element);
}

/** A `perform` objective counts one action. `inOneFight` ones start over when a new fight begins. */
function perform(
  state: SimState,
  who: EntityId,
  list: readonly Tracked[],
  action: Objective<'perform'>['action'],
  attack?: string,
): void {
  const counts = ({ o }: Tracked): boolean => {
    if (o.kind !== 'perform' || o.action !== action) return false;
    if (o.onMarketDay && state.marketDay !== true) return false;
    if (o.land !== undefined && o.land !== currentRegion(state)) return false;
    if (action === 'technique') {
      // A technique with no attack of its own (a song) counts when it finishes, not when it starts.
      if (o.technique && !TECHNIQUES[o.technique]?.attack) return false;
      const want = o.technique ? TECHNIQUES[o.technique]?.attack : undefined;
      if (want ? attack !== want : !attack?.startsWith('technique.')) return false;
    }
    return true;
  };
  const met = list.filter(counts);
  if (action === 'haggle')
    share(
      met,
      1,
      () => 1,
      (t) => countInFight(state, who, t),
    );
  else for (const t of met) countInFight(state, who, t);
}

/**
 * Counts one for a perform objective. With `inOneFight`, a count from another fight starts the
 * tally again (POW-M8-09 part D: also for techniques with no attack and for songs, which counted
 * across fights before).
 */
function countInFight(state: SimState, who: EntityId, t: Tracked): void {
  const { o, p } = t;
  if (o.kind === 'perform' && o.inOneFight) {
    const f = fightId(state, who);
    if (p.t0 !== f) {
      p.n = 0;
      p.t0 = f;
    }
  }
  p.n++;
  finish(t, 'count' in o ? o.count : 1);
}

/**
 * Applies one sim event to a list of tracked objectives. Trials and requests both call this, so
 * the rules for what counts are written once.
 */
export function advanceTracked(
  state: SimState,
  who: EntityId,
  e: SimEvent,
  list: readonly Tracked[],
): void {
  onDuel(state, who, e, list);
  const here = (land: string | undefined): boolean =>
    land === undefined || land === currentRegion(state);
  switch (e.type) {
    case 'damageDealt':
      return onDamageDealt(state, who, e, list);
    case 'died':
      if (e.id === who) breakStreaks(list);
      return;
    case 'gathered':
      if (e.id === who) onGathered(state, e, list);
      return;
    case 'perfectDodge':
      if (e.id === who) perform(state, who, list, 'perfectDodge');
      return;
    case 'attackStarted':
      if (e.id === who) perform(state, who, list, 'technique', e.attack);
      return;
    case 'crafted':
      if (e.id !== who) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'craft' || o.recipe !== e.recipe || e.quality < o.minQuality) continue;
        p.n = 1;
        finish(t, 1);
      }
      return;
    case 'harvested':
      if (e.who !== who) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'harvest') continue;
        const crops = (p.crops ??= []);
        if (!crops.includes(e.crop)) crops.push(e.crop);
        // `t0` holds whether a harvest has reached the quality asked for.
        if (e.quality >= o.minQuality) p.t0 = 1;
        p.n = crops.length;
        if (p.n >= o.distinct && p.t0 === 1) t.done();
      }
      return;
    case 'goodsCollected':
      if (e.who !== who || e.hearts <= 0) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'tend' || e.hearts < o.minHearts) continue;
        const kinds = (p.crops ??= []);
        if (!kinds.includes(e.kind)) kinds.push(e.kind);
        p.n = kinds.length;
        if (p.n >= o.kinds) t.done();
      }
      return;
    case 'tamed': {
      if (e.who !== who) return;
      const cond = TAMEABLES[e.kind]?.cond.kind;
      if (!cond) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'tame') continue;
        const seen = (p.crops ??= []);
        if (!seen.includes(cond)) seen.push(cond);
        p.n = seen.length;
        if (p.n >= o.conditions) t.done();
      }
      return;
    }
    case 'ledFight':
      if (e.who !== who) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'lead') continue;
        if (e.foes < (o.foes ?? 1) || e.members < (o.members ?? 1)) continue;
        if (o.noneDown && e.downed > 0) continue;
        p.n++;
        finish(t, o.count);
      }
      return;
    case 'parried':
      if (e.who === who) perform(state, who, list, 'parry');
      return;
    case 'haggleWon':
      if (e.who === who) perform(state, who, list, 'haggle');
      return;
    case 'orderFilled':
      if (e.who === who) perform(state, who, list, 'fillOrder');
      return;
    case 'sleptOutdoors':
      if (e.who === who) perform(state, who, list, 'sleepOutdoors');
      return;
    case 'manualRead':
      if (e.who === who) perform(state, who, list, 'readManual');
      return;
    case 'revealed':
      if (e.who !== who) return;
      share(
        list,
        e.blocks,
        ({ o, p }) => (o.kind === 'explore' && here(o.land) ? o.blocks - p.n : 0),
        (t, n) => {
          t.p.n += n;
          if (t.o.kind === 'explore') finish(t, t.o.blocks);
        },
      );
      return;
    case 'creatureFed':
      if (e.who !== who) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'feed' || (o.creature !== undefined && o.creature !== e.kind)) continue;
        p.n++;
        finish(t, o.count);
      }
      return;
    case 'sold': {
      if (e.who !== who || !CRAFTED.has(e.item)) return;
      share(
        list,
        e.qty,
        ({ o, p }) => (o.kind === 'sell' && here(o.land) ? o.count - p.n : 0),
        (t, n) => {
          t.p.n += n;
          if (t.o.kind === 'sell') finish(t, t.o.count);
        },
      );
      return;
    }
    case 'tabletRead': {
      if (e.who !== who) return;
      const kind = getComp(state.entities, e.id, 'fixture')?.kind;
      for (const t of list) {
        const { o, p } = t;
        const i = o.kind === 'read' && kind ? o.fixtures.indexOf(kind) : -1;
        if (o.kind !== 'read' || i < 0) continue;
        // A bit for each different tablet, so reading one twice counts once.
        p.t0 = p.t0 | (1 << i);
        p.n = [...Array(o.fixtures.length).keys()].filter((b) => (p.t0 >> b) & 1).length;
        finish(t, o.count);
      }
      return;
    }
    case 'sledRun':
      if (e.who !== who) return;
      for (const t of list) {
        const { o, p } = t;
        if (o.kind !== 'sledRun' || (o.run !== undefined && o.run !== e.run)) continue;
        if (o.withinTicks !== undefined && e.ticks > o.withinTicks) continue;
        p.n++;
        finish(t, o.count);
      }
      return;
    case 'fixtureUsed':
      if (e.who === who) onFixtureUsed(state, who, e, list);
      return;
    case 'techniqueUsed':
      // A self technique with no attack and no song to finish (Mend) counts when it is cast.
      if (e.who !== who) return;
      for (const t of list) {
        const { o } = t;
        if (o.kind !== 'perform' || o.action !== 'technique' || o.technique !== e.technique)
          continue;
        const tech = TECHNIQUES[o.technique];
        if (!tech || tech.attack || tech.channel) continue;
        countInFight(state, who, t);
      }
      return;
    case 'perform':
      // A song finished. It counts for the objective that names it.
      if (e.who !== who) return;
      for (const t of list) {
        const { o } = t;
        if (o.kind !== 'perform') continue;
        // `song` is any song at all. A named one is a technique, or a song off the song list.
        if (o.action !== 'song' && (o.action !== 'technique' || o.technique !== e.technique))
          continue;
        if (o.technique && TECHNIQUES[o.technique]?.attack) continue;
        if (o.at && !inHearing(state, who, o.at)) continue;
        if (o.phases && !o.phases.includes(dayPhase(state.worldTick))) continue;
        if (o.weather && !o.weather.includes(currentWeather(state))) continue;
        countInFight(state, who, t);
      }
      return;
    default:
  }
}

/**
 * The event types `trialsSystem` reads, through `advanceTracked` and `reachTracked`. A system that
 * sends one must run before it (see `WORLD_SYSTEMS`).
 */
export const TRIALS_READS = [
  'damageDealt',
  'died',
  'gathered',
  'perfectDodge',
  'attackStarted',
  'crafted',
  'parried',
  'haggleWon',
  'sleptOutdoors',
  'manualRead',
  'revealed',
  'creatureFed',
  'sold',
  'tabletRead',
  'fixtureUsed',
  'techniqueUsed',
  'perform',
  'roomChanged',
  'sledRun',
  'duelStarted',
  'duelEnded',
  'dodgeStarted',
  'ledFight',
] as const satisfies readonly SimEvent['type'][];

/**
 * Applies one sim event to the Trials of `who`, if the acting source is manual.
 */
export function advanceTrials(
  state: SimState,
  who: EntityId,
  e: SimEvent,
  source: ActingSource = 'manual',
): void {
  if (source !== 'manual') return;
  advanceTracked(state, who, e, trialTrackers(state, who));
}

/** Gives the Trials a fixture offers when the avatar uses it. */
export function offerFromFixture(state: SimState, who: EntityId, kind: string): void {
  for (const def of Object.values(TRIALS))
    if ('fixture' in def.giver && def.giver.fixture === kind) offerTrial(state, who, def.id);
}

/** How many of a deliver step's item the bag holds at the quality it asks for. */
export function carriedFor(inv: Inventory, o: Objective<'deliver'>): number {
  const have = inv.slots.reduce(
    (n, st) => n + (st && st.item === o.item && (st.q ?? 0) >= (o.minQuality ?? 0) ? st.qty : 0),
    0,
  );
  return Math.min(have, countItem(inv, o.item));
}

/**
 * Turns in the `deliver` objectives whose `to` is this person: takes the items if the bag holds
 * enough of the quality asked, and meets the objective. Called when a talk starts, with everything
 * this person waits for in one list (POW-M9-30). Returns whether anything was handed over.
 */
export function deliverTracked(
  state: SimState,
  who: EntityId,
  npc: string,
  list: readonly Tracked[],
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  type Ask = Tracked & { o: Objective<'deliver'> };
  const asks = list.filter((t): t is Ask => t.o.kind === 'deliver' && t.o.to === npc);
  // Whoever wants the best piece is served first, so it does not go where a lesser one would do.
  asks.sort((a, b) => (b.o.minQuality ?? 0) - (a.o.minQuality ?? 0));
  const met = (t: Ask): boolean => (!t.live || t.live()) && carriedFor(inv, t.o) >= t.o.qty;
  const spoils = (t: Ask): boolean =>
    asks.some(
      (u) =>
        u.o.item === t.o.item &&
        u.o.qty > t.o.qty &&
        met(u) &&
        carriedFor(inv, u.o) - t.o.qty < u.o.qty,
    );
  // A small ask waits when it would break up a bigger one that the bag fills whole.
  const later = asks.filter(spoils);
  let any = false;
  for (const t of [...asks.filter((a) => !later.includes(a)), ...later]) {
    if (!met(t)) continue;
    removeItem(inv, t.o.item, t.o.qty, t.o.minQuality);
    t.done();
    any = true;
  }
  return any;
}

/** Every item a recipe makes: what counts as a crafted good. */
const CRAFTED: ReadonlySet<string> = new Set(
  Object.values(RECIPES)
    .map((r) => r.result)
    .filter((r) => r !== ''),
);

/** Carry objectives: stand at the place with the item in the right phase, and it is handed over. */
export function carryTracked(state: SimState, who: EntityId, list: readonly Tracked[]): void {
  const pos = getComp(state.entities, who, 'pos');
  const inv = getComp(state.entities, who, 'inventory');
  if (!pos || !inv) return;
  for (const t of list) {
    const o = t.o;
    if (o.kind !== 'carry' || (t.live && !t.live())) continue;
    if (o.phases && !o.phases.includes(dayPhase(state.worldTick))) continue;
    if (countItem(inv, o.item) < 1) continue;
    // Every region's map starts at the same tile, so the place counts only on its own.
    if (indexedRegion('place', o.place) !== currentRegion(state)) continue;
    if (!atPlace(state, who, o.place)) continue;
    if (o.unseen && watcherOf(state, who) !== null) continue;
    removeItem(inv, o.item, 1);
    t.done();
  }
}

/** Reach objectives: the clock starts on touching the `from` fixture, and the room must follow in time. */
export function reachTracked(
  state: SimState,
  who: EntityId,
  events: readonly SimEvent[],
  list: readonly Tracked[],
): void {
  const pos = getComp(state.entities, who, 'pos');
  if (!pos) return;
  for (const t of list) {
    const { o, p } = t;
    if (o.kind !== 'reach') continue;
    // A job that only wants the visit counts it by any door (POW-M9-30). A race keeps its start.
    if (o.anyDoor) {
      if (events.some((e) => e.type === 'roomChanged' && e.who === who && e.to === o.room))
        t.done();
      continue;
    }
    if (p.t0 > 0 && state.tick - p.t0 > o.withinTicks) p.t0 = 0;
    if (p.t0 > 0) {
      if (events.some((e) => e.type === 'roomChanged' && e.who === who && e.to === o.room))
        t.done();
      continue;
    }
    for (const id of query(state.entities, 'fixture', 'pos')) {
      if (getComp(state.entities, id, 'fixture')?.kind !== o.from || !FIXTURES[o.from]) continue;
      const q = getComp(state.entities, id, 'pos');
      if (q && Math.hypot(q.x - pos.x, q.y - pos.y) / SUBPX <= TOUCH_PX) p.t0 = state.tick;
    }
  }
}

/** Once a tick, before skills. */
export function trialsSystem(state: SimState): void {
  for (const who of query(state.entities, 'avatar', 'skills')) {
    trackFight(state, who);
    const events = [...state.events.list];
    // Patrol drives the avatar, so nothing it does is manual play (POW-M7-06).
    if (!isPatrolling(state, who)) for (const e of events) advanceTrials(state, who, e, 'manual');
    reachTracked(state, who, events, trialTrackers(state, who));
    carryTracked(state, who, trialTrackers(state, who));
  }
}
