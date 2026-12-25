import {
  CONTESTS,
  FAIR,
  SCORING,
  SUMMER,
  WINTER,
  type Contest,
} from '../content/balance/festivals';
import { CROP_LIST } from '../content/farming/crops';
import {
  STALL_BY_ID,
  SUMMER_FESTIVAL,
  WINTER_FESTIVAL,
  type FestivalDef,
} from '../content/festivals';
import { DISHES } from '../content/items/dishes';
import { ITEMS } from '../content/items';
import { festivalAt, fairsThrough } from './fairDay';
import { giftKind, friendFair } from './friendship';
import { canHold, countItem, give, removeItem } from './items';
import { getComp, type EntityId } from './kernel/entities';
import type { Command } from './kernel/commands';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { findAvatar } from '../shared/summary';
import { dayIndex, dayPhase } from './time';
import { hash01 } from './travelers/dice';
import { inPit } from './pitBouts';
import { startSong } from './performance';
import type { SimState } from './state';

export { fairOnAt, fairsThrough, summerOnAt, winterOnAt } from './fairDay';

/**
 * The harvest fair (POW-M6-10, design/13 section 8). Four rules carry it:
 *
 * - The fair is a pure function of the world tick (`fairDay.ts`), so it comes round online or off.
 * - Six contests, each scored by a pure function of what was entered, ranked against five
 *   Travelers whose scores are a hash of the world seed, the fair day and the contest. A place pays
 *   tokens (5, 3, 2, and 1 for everyone else who entered), at most 30 in a fair.
 * - What is not claimed is not lost: entries settle when the day ends, even if the game was closed,
 *   and the stall's goods come back every fair.
 * - Tokens are a ledger currency: earned only here, spent only at the stall.
 *
 * Pure, no clock, no `Math.random`.
 */

const TOK = FAIR.tokens;
const TILE = 16;

const h32 = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** The fair day now (its day index), or null when there is no fair. */
export function fairNow(state: SimState): { day: number; fest: FestivalDef } | null {
  const fest = festivalAt(state.worldTick);
  return fest ? { day: dayIndex(state.worldTick), fest } : null;
}

/** True if a point (px) is inside Hearthford's walls. */
export function inHubPx(x: number, y: number): boolean {
  const h = FAIR.hub;
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  return tx >= h.x && ty >= h.y && tx < h.x + h.size && ty < h.y + h.size;
}

/** True if a point (px) of the hub's own region is inside a festival's hub. */
export function inFestivalHubPx(fest: FestivalDef, x: number, y: number): boolean {
  if (fest !== SUMMER_FESTIVAL && fest !== WINTER_FESTIVAL) return inHubPx(x, y);
  const h = fest === SUMMER_FESTIVAL ? SUMMER.hub : WINTER.hub;
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  return tx >= h.x && ty >= h.y && tx < h.x + h.w && ty < h.y + h.h;
}

/** The avatar's feet, px, or null. */
export function feetPx(state: SimState, who: EntityId): { x: number; y: number } | null {
  const p = getComp(state.entities, who, 'pos');
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX } : null;
}

export function inHub(state: SimState, who: EntityId): boolean {
  const p = feetPx(state, who);
  const on = fairNow(state);
  return !!p && !!on && on.fest.region === state.region && inFestivalHubPx(on.fest, p.x, p.y);
}

// ---- Scoring: every contest a pure function ----

/** What a dish earns: tier, quality, the two judges by what they like, and the Traveler by a roll. */
export function scoreCooking(
  seed: number,
  day: number,
  item: string,
  quality: number,
  judges: readonly string[] = SCORING.cooking.judges,
): { score: number; liked: string[] } {
  const C = SCORING.cooking;
  const tier = ITEMS[item]?.tier ?? 1;
  let score = tier * C.tier + quality * C.quality;
  const liked: string[] = [];
  for (const judge of judges) {
    const kind = giftKind(judge, item);
    score += C.judge[kind] ?? 0;
    if (kind === 'loved' || kind === 'liked') liked.push(judge);
  }
  if (hash01(seed, day, 90, h32(item)) < C.travelerLikes) {
    score += C.travelerPoints;
    liked.push('traveler');
  }
  return { score, liked };
}

/** What a crop earns: a giant is above every ordinary crop, the heaviest giant wins. */
export function scoreCrop(crop: {
  giant: boolean;
  weight: number;
  quality: number;
  soil: number;
  tier: number;
}): number {
  const C = SCORING.crop;
  if (crop.giant) return C.giant + crop.weight;
  return crop.quality * C.quality + crop.soil * C.soil + crop.tier * C.tier;
}

/** A giant's weight: it grows with the soil, with a roll that is a hash of where and when. */
export function giantWeight(seed: number, tick: number, plot: number, soil: number): number {
  const C = SCORING.crop;
  return Math.min(
    100,
    C.weightBase + soil * C.weightSoil + Math.floor(hash01(seed, plot, 91, tick) * C.weightRoll),
  );
}

export const scoreFishing = (cm: number): number => cm * SCORING.fishing.perCm;

export const scoreMusic = (pct: number, tier: number): number => pct + tier * SCORING.music.tier;

export const scorePit = (wins: number): number => wins * SCORING.pit.perWin;

/** The lap's score: the cap less the ticks it took. */
export const scoreRace = (ticks: number): number => Math.max(0, SCORING.race.cap - ticks);

/** The Travelers' scores in a contest on a fair day, best first. Deterministic. */
export function rivalScores(seed: number, contest: Contest, day: number): number[] {
  const R = SCORING.rival[contest]!;
  const k = CONTESTS.indexOf(contest);
  const out: number[] = [];
  for (let i = 0; i < FAIR.rivals; i++) {
    const h = hash01(seed, day, 100 + k, i);
    if (contest === 'crop' && hash01(seed, day, 120 + k, i) < (R.giantChance ?? 0))
      out.push(SCORING.crop.giant + Math.round(SCORING.crop.weightBase + h * 40));
    else if (contest === 'race')
      out.push(Math.max(0, SCORING.race.cap - Math.round(R.mean - R.spread / 2 + h * R.spread)));
    else out.push(Math.max(0, Math.round(R.mean - R.spread / 2 + h * R.spread)));
  }
  return out.sort((a, b) => b - a);
}

/** 1 for a score above every rival's; ties go to the player's rivals (the player must beat them). */
export function placeOf(score: number, rivals: readonly number[]): number {
  return 1 + rivals.filter((r) => r >= score).length;
}

/** Tokens for a place: 5, 3, 2, then 1 for entering. */
export const tokensFor = (place: number): number => TOK.place[place - 1] ?? TOK.enter;

// ---- Entries ----

const deny = (state: SimState, who: EntityId, why: string): void =>
  void emit(state.events, { type: 'fairDenied', who, why });

/** Places a contest: ranks the score, pays the tokens (within the fair's cap) and pins a ribbon. */
function place(state: SimState, who: EntityId, contest: Contest, score: number): void {
  const f = state.festival;
  const e = (f.entries[contest] ??= { score: null, place: 0 });
  if (e.place > 0) return;
  const day = f.fair >= 0 ? f.fair : dayIndex(state.worldTick);
  const p = placeOf(score, rivalScores(state.seed, contest, day));
  const t = Math.min(tokensFor(p), TOK.perFair - f.earnedFair);
  e.score = score;
  e.place = p;
  f.tokens += t;
  f.earnedFair += t;
  state.ledger.tokensEarned = (state.ledger.tokensEarned ?? 0) + t;
  if (p === 1) state.ledger.festivalWins = (state.ledger.festivalWins ?? 0) + 1;
  emit(state.events, { type: 'fairPlaced', who, contest, place: p, tokens: t, score });
  if (p === 1 && !f.ribbons.includes(contest)) {
    f.ribbons.push(contest);
    emit(state.events, { type: 'fairRibbon', who, contest });
  }
}

/** A music-stage performance finished: scored and placed. Called by Performance. */
export function placeMusic(state: SimState, who: EntityId, pct: number, tier: number): void {
  const f = state.festival;
  if (!fairNow(state)?.fest.contests.includes('music') || f.entries.music?.place) return;
  place(state, who, 'music', scoreMusic(pct, tier));
}

const dishKeys = new Set(DISHES.map((d) => `item.${d.key}`));
/** What may enter the soup contest: dishes from the pot. */
export const POT_DISHES: ReadonlySet<string> = new Set(
  DISHES.filter((d) => d.station === SCORING.soup.station).map((d) => `item.${d.key}`),
);

function enterItem(
  state: SimState,
  who: EntityId,
  contest: 'cooking' | 'crop' | 'soup',
  slot: number,
): void {
  const inv = getComp(state.entities, who, 'inventory');
  const st = inv?.slots[slot];
  if (!inv || !st) return deny(state, who, 'item');
  const f = state.festival;
  const day = f.fair;
  if (contest === 'cooking' || contest === 'soup') {
    const soup = contest === 'soup';
    if (!(soup ? POT_DISHES : dishKeys).has(st.item))
      return deny(state, who, soup ? 'pot' : 'item');
    const q = st.q ?? 0;
    const item = st.item;
    removeItem(inv, item, 1);
    f.entries[contest] = { score: null, place: 0 };
    emit(state.events, { type: 'fairEntered', who, contest });
    const judges = soup ? SCORING.soup.judges : SCORING.cooking.judges;
    place(state, who, contest, scoreCooking(state.seed, day, item, q, judges).score);
    return;
  }
  const c = CROP_LIST.find((x) => x.result === st.item);
  if (!c) return deny(state, who, 'item');
  const show = f.show && f.show.item === st.item ? f.show : null;
  const crop = {
    giant: show?.giant ?? false,
    weight: show?.weight ?? 0,
    quality: show?.quality ?? st.q ?? 0,
    soil: show?.soil ?? 0,
    tier: c.tier,
  };
  removeItem(inv, st.item, 1);
  if (show) f.show = null;
  f.entries.crop = { score: null, place: 0 };
  emit(state.events, { type: 'fairEntered', who, contest });
  place(state, who, 'crop', scoreCrop(crop));
}

/** What a festival says when it is entered from somewhere else. */
const AWAY: Readonly<Record<string, string>> = {
  'festival.summer': 'harbor',
  'festival.winter': 'highhearth',
};

/** The fair's commands: enter a contest, buy a stall good. */
export function fairCommand(
  state: SimState,
  who: EntityId,
  c: Extract<Command, { type: 'fair' }>,
): void {
  const on = fairNow(state);
  if (!on) return deny(state, who, 'day');
  if (!inHub(state, who)) return deny(state, who, AWAY[on.fest.id] ?? 'place');
  const f = state.festival;
  if (f.fair !== on.day) rollFair(state, who);
  if (c.op === 'buy') return buy(state, who, c.good ?? '', on.fest);
  const contest = CONTESTS.find((x) => x === c.contest);
  if (!contest || !on.fest.contests.includes(contest)) return deny(state, who, 'good');
  if (f.entries[contest]) return deny(state, who, 'entered');
  if (contest === 'cooking' || contest === 'crop' || contest === 'soup')
    return enterItem(state, who, contest, c.slot ?? -1);
  if (contest === 'music') {
    // The song is played on the stage; the entry is made when it is played through.
    const p = feetPx(state, who);
    const s = FAIR.stageSpot;
    if (!p || Math.abs(p.x - (s.x * TILE + 8)) > 40 || Math.abs(p.y - (s.y * TILE + 8)) > 40)
      return deny(state, who, 'stage');
    startSong(state, who, c.song ?? '', true);
    return;
  }
  if (contest === 'fishing') {
    f.entries.fishing = { score: null, place: 0 };
    f.fishBest = 0;
    emit(state.events, { type: 'fairEntered', who, contest });
    return;
  }
  if (contest === 'sledRace') {
    // Ridden out on the run itself: every clean ride until dark counts, and the best is kept.
    if (dayPhase(state.worldTick) === 'night') return deny(state, who, 'dark');
    f.entries.sledRace = { score: null, place: 0 };
    emit(state.events, { type: 'fairEntered', who, contest });
    return;
  }
  if (contest === 'pit') {
    f.entries.pit = { score: null, place: 0, bouts: 0, wins: 0 };
    emit(state.events, { type: 'fairEntered', who, contest });
    return;
  }
  if (contest === 'boatRace') {
    // The boat race: aboard a boat, at the buoy line.
    if (state.fairRun) return deny(state, who, 'busy');
    const p = feetPx(state, who);
    const B = SCORING.boatRace;
    if (!state.boats.aboard) return deny(state, who, 'aboard');
    if (
      !p ||
      Math.hypot(p.x - (B.start.x * TILE + 8), p.y - (B.start.y * TILE + 8)) > B.near * TILE
    )
      return deny(state, who, 'aboard');
    f.entries.boatRace = { score: null, place: 0 };
    state.fairRun = { who, start: state.tick, next: 0, contest: 'boatRace' };
    emit(state.events, { type: 'fairEntered', who, contest });
    emit(state.events, { type: 'fairRace', who, step: 'go', n: 0 });
    return;
  }
  // The wall race and the lanterns: stand at the line, on foot.
  if (state.fairRun) return deny(state, who, 'busy');
  const lanterns = contest === 'lanterns';
  const phase = dayPhase(state.worldTick);
  if (lanterns && phase !== 'dusk' && phase !== 'night') return deny(state, who, 'light');
  const p = feetPx(state, who);
  const R = lanterns ? SCORING.lanterns : SCORING.race;
  if (!p || Math.hypot(p.x - (R.start.x * TILE + 8), p.y - (R.start.y * TILE + 8)) > R.near * TILE)
    return deny(state, who, lanterns ? 'hearth' : 'place');
  f.entries[contest] = { score: null, place: 0 };
  state.fairRun = {
    who,
    start: state.tick,
    next: 0,
    ...(lanterns ? { contest: 'lanterns' as const } : {}),
  };
  emit(state.events, { type: 'fairEntered', who, contest });
  emit(state.events, { type: 'fairRace', who, step: 'go', n: 0 });
}

function buy(state: SimState, who: EntityId, id: string, fest: FestivalDef): void {
  const g = STALL_BY_ID[id];
  if (!g || !fest.stall.includes(id)) return deny(state, who, 'good');
  const f = state.festival;
  const cap = FAIR.limit[g.kind];
  if ((f.bought[id] ?? 0) >= cap) return deny(state, who, 'limit');
  if (f.tokens < g.tokens) return deny(state, who, 'tokens');
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || !canHold(inv, g.item, g.qty)) return deny(state, who, 'bag');
  f.tokens -= g.tokens;
  state.ledger.tokensSpent = (state.ledger.tokensSpent ?? 0) + g.tokens;
  f.bought[id] = (f.bought[id] ?? 0) + 1;
  give(state, who, g.item, g.qty, 'fair');
  emit(state.events, { type: 'fairBought', who, good: id });
}

// ---- Settling and the day's turn ----

/** Starts the records of a new fair: nothing carried over except tokens, ribbons and the show crop. */
function rollFair(state: SimState, who: EntityId): void {
  const f = state.festival;
  const on = fairNow(state);
  settle(state, who);
  f.fair = on ? on.day : -1;
  f.entries = {};
  f.earnedFair = 0;
  f.bought = {};
  f.fishBest = 0;
}

/** Places every entry still open, with the score it has (none counts as zero). Never loses tokens. */
function settle(state: SimState, who: EntityId): void {
  const f = state.festival;
  for (const c of CONTESTS) {
    const e = f.entries[c];
    if (!e || e.place > 0) continue;
    if (c === 'fishing') place(state, who, c, scoreFishing(f.fishBest));
    else if (c === 'pit') place(state, who, c, scorePit(e.wins ?? 0));
    else place(state, who, c, e.score ?? 0);
  }
  if (state.fairRun) state.fairRun = undefined;
}

/** Every tick: the fair's turn, welcome, the derby, the bracket, the race and the crop to show. */
export function festivalSystem(state: SimState): void {
  const who = findAvatar(state);
  if (who === null) return;
  const f = state.festival;
  const on = fairNow(state);
  // The fair ended (or a new one began) since the records were made, perhaps while closed.
  if (f.fair >= 0 && (!on || on.day !== f.fair)) {
    rollFair(state, who);
    emit(state.events, { type: 'fairOver', who });
  }
  if (on && f.fair !== on.day) rollFair(state, who);
  // The crop to show: the best harvested, kept until it is entered.
  for (const e of state.events.list) {
    if (e.type === 'harvested' && e.who === who) {
      const c = CROP_LIST.find((x) => x.result === e.item);
      if (!c) continue;
      const soil = state.farm.plots[e.plot]?.soil ?? 0;
      const entry = {
        item: e.item,
        quality: e.quality,
        soil,
        giant: e.giant === true,
        weight: e.giant ? giantWeight(state.seed, state.worldTick, e.plot, soil) : 0,
      };
      const better =
        !f.show ||
        scoreCrop({ ...entry, tier: c.tier }) >
          scoreCrop({
            ...f.show,
            tier: CROP_LIST.find((x) => x.result === f.show!.item)?.tier ?? 1,
          });
      if (better) f.show = entry;
    }
  }
  if (!on) return;
  if (f.attended !== on.day && inHub(state, who)) {
    f.attended = on.day;
    friendFair(state, who);
    emit(state.events, { type: 'fairAttended', who });
  }
  const derby = f.entries.fishing;
  const night = dayPhase(state.worldTick) === 'night';
  for (const e of state.events.list) {
    if (e.type === 'fishLanded' && derby && derby.place === 0 && !night && e.id === who)
      f.fishBest = Math.max(f.fishBest, e.size);
    if (e.type === 'sledRun' && e.who === who && e.run === SCORING.sledRace.run && !night) {
      const sled = f.entries.sledRace;
      if (sled && sled.place === 0)
        sled.score = Math.max(sled.score ?? 0, SCORING.sledRace.cap - e.ticks);
    }
    if (e.type === 'duelEnded') {
      const pit = f.entries.pit;
      const p = feetPx(state, who);
      if (pit && pit.place === 0 && p && inPit(p.x, p.y)) {
        pit.bouts = (pit.bouts ?? 0) + 1;
        if (e.result === 'player') pit.wins = (pit.wins ?? 0) + 1;
        emit(state.events, { type: 'fairBout', who, n: pit.bouts, result: e.result });
        if (pit.bouts >= SCORING.pit.bouts) place(state, who, 'pit', scorePit(pit.wins ?? 0));
      }
    }
  }
  if (derby && derby.place === 0 && night) place(state, who, 'fishing', scoreFishing(f.fishBest));
  const sled = f.entries.sledRace;
  if (sled && sled.place === 0 && night) place(state, who, 'sledRace', sled.score ?? 0);
  raceTick(state, who);
}

function raceTick(state: SimState, who: EntityId): void {
  const run = state.fairRun;
  if (!run || run.who !== who) return;
  const contest = run.contest ?? 'race';
  const boat = contest === 'boatRace';
  const R = SCORING[contest];
  // Round the corners and back to the line, or on to a finish of its own.
  const finish = 'finish' in R ? R.finish : R.start;
  const p = feetPx(state, who);
  const ticks = state.tick - run.start;
  if (!p || ticks > R.maxTicks || !fairNow(state) || (boat && !state.boats.aboard)) {
    state.festival.entries[contest] = state.festival.entries[contest] ?? { score: 0, place: 0 };
    state.fairRun = undefined;
    place(state, who, contest, 0);
    emit(state.events, { type: 'fairRace', who, step: 'dropped', n: 0 });
    return;
  }
  const at = (t: { x: number; y: number }): boolean =>
    Math.hypot(p.x - (t.x * TILE + 8), p.y - (t.y * TILE + 8)) <= R.near * TILE;
  if (run.next < R.corners.length) {
    if (at(R.corners[run.next]!)) {
      run.next++;
      emit(state.events, { type: 'fairRace', who, step: 'corner', n: run.next });
    }
  } else if (at(finish)) {
    state.fairRun = undefined;
    place(state, who, contest, Math.max(0, R.cap - ticks));
    emit(state.events, { type: 'fairRace', who, step: 'done', n: ticks });
  }
}

/** Fairs the world has had by now, for the integrity bound on tokens. */
export const fairsSoFar = (state: SimState): number => fairsThrough(state.worldTick);

/** Tokens in the bag of the player, for the menu. */
export const tokensHeld = (state: SimState): number => state.festival.tokens;

/** How many of a bag item the player holds, for the entry list. */
export function held(state: SimState, who: EntityId, item: string): number {
  const inv = getComp(state.entities, who, 'inventory');
  return inv ? countItem(inv, item) : 0;
}
