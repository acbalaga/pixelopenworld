import { FAIR } from '../content/balance/festival';
import { DAYS_PER_SEASON, SEASONS, TIME } from '../content/balance/time';
import { FRIEND_DEFS } from '../content/people/friends';
import { CONTEST_IDS, FESTIVALS, type ContestId, type FestivalDef } from '../content/festivals';
import { ITEMS } from '../content/items';
import { dayIndex, DAY_MINUTES } from './time';
import type { Inventory, SimState } from './state';

/**
 * Festivals (POW-M6-10, design/13 section 8). When one is on is a pure function of the world tick:
 * nothing about it is stored, so it runs while the game is closed and a missed fair costs nothing.
 * What is stored is what the player did at it: entries, tokens, ribbons and what was bought.
 * Pure: no clock, no `Math.random`, no DOM.
 */

const DAY_TICKS = DAY_MINUTES * TIME.ticksPerMinute;
const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length;

/** A festival that is on, or the next one. `year` counts from 1. */
export interface FairTime {
  def: FestivalDef;
  year: number;
  start: number;
  end: number;
}

/** The first tick of an in-game day (the inverse of `dayIndex`). */
export const dayStartTick = (day: number): number =>
  day * DAY_TICKS - TIME.startMinute * TIME.ticksPerMinute;

/** The festival `def` in `year` (from 1): its start and end tick. */
export function fairIn(def: FestivalDef, year: number): FairTime {
  const day =
    (year - 1) * YEAR_DAYS + SEASONS.indexOf(def.season) * DAYS_PER_SEASON + (def.day - 1);
  const start = dayStartTick(day);
  return { def, year, start, end: start + DAY_TICKS };
}

/** The baked festival that is on at this tick, or null. */
export function fairNow(tick: number): FairTime | null {
  const d = dayIndex(tick);
  const year = Math.floor(d / YEAR_DAYS) + 1;
  for (const def of FESTIVALS) {
    if (!def.baked) continue;
    const f = fairIn(def, year);
    if (tick >= f.start && tick < f.end) return f;
  }
  return null;
}

/** The next festival to start after this tick, baked or not: the calendar names all four. */
export function fairNext(tick: number): FairTime {
  const year = Math.floor(dayIndex(tick) / YEAR_DAYS) + 1;
  let best: FairTime | null = null;
  for (const y of [year, year + 1])
    for (const def of FESTIVALS) {
      const f = fairIn(def, y);
      if (f.start > tick && (!best || f.start < best.start)) best = f;
    }
  return best as FairTime;
}

/** What the player did at the fairs. */
export interface Entry {
  /** The score, the place (1 to rivals + 1) and the tokens it paid. */
  score: number;
  place: number;
  tokens: number;
}

export interface FairState {
  /** The fair year the entries and the token count below belong to, or 0. */
  year: number;
  entries: Partial<Record<ContestId, Entry>>;
  /** Fair tokens held, and earned in `year`. */
  tokens: number;
  earnedYear: number;
  /** Ribbons won, as `<year>:<contest>:<place>`. Cosmetic. */
  ribbons: string[];
  /** The fair year each stall good was last bought in. A good returns every fair. */
  bought: Record<string, number>;
  /** The biggest fish landed in the derby this fair, in cm. */
  derby: number;
  /** The year the player showed up (the festival friendship points were paid for). */
  attended: number;
  /** Giants the player has entered in a contest (never more than the giants harvested). */
  giantsUsed: number;
  /** Pit bracket: bouts fought and won this fair, while the bracket is open. */
  pit: { open: boolean; fought: number; won: number; hp: number };
  /** Race: the tick the lap began and the next marker to reach, while a lap runs. */
  race: { start: number; next: number } | null;
  /** Songs the player knows, and the tips taken: the day they were last taken and the sum. */
  songs: string[];
  tipDay: number;
  tipped: number;
}

export function newFair(): FairState {
  return {
    year: 0,
    entries: {},
    tokens: 0,
    earnedYear: 0,
    ribbons: [],
    bought: {},
    derby: 0,
    attended: 0,
    giantsUsed: 0,
    pit: { open: false, fought: 0, won: 0, hp: 0 },
    race: null,
    songs: [],
    tipDay: -1,
    tipped: 0,
  };
}

/** A save from before the fair has none. */
export function normalFair(raw: Partial<FairState> | undefined): FairState {
  const f = newFair();
  return raw ? { ...f, ...raw } : f;
}

/** Moves the fair state to the fair that is on, dropping last fair's entries. Idempotent. */
export function freshen(state: SimState, year: number): FairState {
  const f = state.fair;
  if (f.year !== year) {
    f.year = year;
    f.entries = {};
    f.earnedYear = 0;
    f.derby = 0;
    f.pit = { open: false, fought: 0, won: 0, hp: 0 };
    f.race = null;
  }
  return f;
}

/** The fair year if the autumn fair is on at this world tick, else 0. */
export const fairYearNow = (state: SimState): number => fairNow(state.worldTick)?.year ?? 0;

// ---- Scoring: pure ----

/** A small stable hash to roll the rivals and the Traveler judge without a stream. */
export function hash32(...parts: number[]): number {
  let h = 0x811c9dc5;
  for (const p of parts) {
    h ^= p >>> 0;
    h = Math.imul(h, 0x01000193) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  }
  return h >>> 0;
}

const contestNo = (c: ContestId): number => CONTEST_IDS.indexOf(c) + 1;

/** The rivals' scores in a contest this year, high to low. Same seed, same year, same scores. */
export function rivalScores(seed: number, year: number, contest: ContestId): number[] {
  const [lo, hi] = FAIR.rivalRange[contest];
  const out: number[] = [];
  for (let i = 0; i < FAIR.rivals; i++)
    out.push(lo + (hash32(seed, year, contestNo(contest), i) % (hi - lo + 1)));
  return out.sort((a, b) => b - a);
}

/** The place a score takes among the rivals: 1 is first. A tie goes to the player. */
export function placeOf(score: number, rivals: readonly number[]): number {
  return 1 + rivals.filter((r) => r > score).length;
}

/** Tokens for a place: 5, 3, 2 for the first three, and 1 for entering. */
export const tokensFor = (place: number): number =>
  FAIR.tokens.place[place - 1] ?? FAIR.tokens.enter;

/** Does a judge like a dish? The two named judges by their lists, the Traveler by the year's draw. */
export function judgeLikes(
  seed: number,
  year: number,
  judge: string | null,
  item: string,
): boolean {
  if (judge === null) return hash32(seed, year, 77, item.length, item.charCodeAt(5) || 0) % 3 !== 0;
  const f = FRIEND_DEFS[judge];
  return !!f && (f.loved.includes(item) || f.liked.includes(item));
}

/** The cooking score: the dish's tier and quality, and each judge who likes it. */
export function cookingScore(tier: number, q: number, likes: number): number {
  const C = FAIR.cooking;
  return tier * C.perTier + q * C.perQuality + likes * C.perJudge;
}

/** The largest-crop score. A giant always scores above every plain crop. */
export function cropScore(tier: number, q: number, giantWeight: number | null): number {
  const C = FAIR.crop;
  if (giantWeight !== null) return C.giantFloor + giantWeight;
  return Math.min(C.giantFloor - 1, q * C.perQuality + tier * C.perTier);
}

/** The weight of the giant a player enters: rolled from the seed, the year and which giant it is. */
export function giantWeight(seed: number, year: number, n: number): number {
  const [lo, hi] = FAIR.crop.giantWeight as [number, number];
  return lo + (hash32(seed, year, 9, n) % (hi - lo + 1));
}

/** The music score: how many beats landed (0 to 1) and the song's tier. */
export function musicScore(accuracy: number, tier: number): number {
  const a = Math.max(0, Math.min(1, accuracy));
  return Math.round(a * FAIR.music.perAccuracy) + tier * FAIR.music.perTier;
}

/** The pit bracket score: bouts won and the health left, in percent, summed over the three. */
export function pitScore(won: number, hpPctSum: number): number {
  return won * FAIR.pit.perWin + Math.round(hpPctSum * FAIR.pit.perHealthPct);
}

/** The race score: a lap that takes fewer ticks scores more. */
export function raceScore(ticks: number): number {
  return Math.max(0, FAIR.race.ceilingTicks - ticks);
}

// ---- Tokens and entries ----

/** Pays tokens, never past `perFairMax` in one fair. Returns what was paid. */
export function payTokens(state: SimState, n: number): number {
  const f = state.fair;
  const room = Math.max(0, FAIR.tokens.perFairMax - f.earnedYear);
  const paid = Math.min(n, room);
  f.tokens += paid;
  f.earnedYear += paid;
  const l = state.ledger;
  l.fairTokensEarned = (l.fairTokensEarned ?? 0) + paid;
  return paid;
}

/** Records a scored entry: the place among the rivals, the tokens, the ribbon. Once per contest a fair. */
export function settleEntry(state: SimState, contest: ContestId, score: number): Entry | null {
  const fair = fairNow(state.worldTick);
  if (!fair) return null;
  const f = freshen(state, fair.year);
  if (f.entries[contest]) return null;
  const place = placeOf(score, rivalScores(state.seed, fair.year, contest));
  const tokens = payTokens(state, tokensFor(place));
  const entry: Entry = { score, place, tokens };
  f.entries[contest] = entry;
  emit(state.events, { type: 'fairResult', contest, place, tokens });
  if (place <= FAIR.tokens.place.length) f.ribbons.push(`${fair.year}:${contest}:${place}`);
  return entry;
}

/** Why a good cannot be bought now, or null. */
export function whyNoGood(state: SimState, item: string): string | null {
  const price = FAIR.stall[item];
  const fair = fairNow(state.worldTick);
  if (price === undefined) return 'unknown';
  if (!fair) return 'closed';
  if (state.fair.bought[item] === fair.year) return 'sold';
  if (state.fair.tokens < price) return 'tokens';
  return null;
}

/** Whether an item is one the fair stall sells. */
export const isFairGood = (item: string): boolean =>
  FAIR.stall[item] !== undefined && !!ITEMS[item];

// ---- Actions ----
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { give, removeItem } from './items';
import { onFestival } from './friendship';
import { earnedTally } from './festivalLedger';
import { dayPhase } from './time';
import { findAvatar } from '../shared/summary';

/** Counts the player's showing up at the fair, once per fair: friendship points follow. */
export function attend(state: SimState, who: EntityId): boolean {
  const fair = fairNow(state.worldTick);
  if (!fair || state.fair.attended === fair.year) return false;
  freshen(state, fair.year);
  state.fair.attended = fair.year;
  onFestival(state, who, fair.year);
  emit(state.events, { type: 'fairAttended', year: fair.year });
  return true;
}

/** Buys one fair good for tokens. A good returns every fair. */
export function buyGood(state: SimState, who: EntityId, item: string): boolean {
  if (whyNoGood(state, item)) return false;
  const fair = fairNow(state.worldTick) as FairTime;
  const price = FAIR.stall[item] as number;
  freshen(state, fair.year);
  state.fair.tokens -= price;
  state.fair.bought[item] = fair.year;
  const l = state.ledger;
  l.fairTokensSpent = (l.fairTokensSpent ?? 0) + price;
  earnedTally(l, item, 1);
  give(state, who, item, 1, 'fair');
  emit(state.events, { type: 'fairBought', item });
  return true;
}

const HUB_JUDGES = FAIR.cooking.judges;

/** Enters the dish in a bag slot in the cooking contest. The dish is spent. */
export function enterCooking(state: SimState, who: EntityId, slot: number): Entry | null {
  const fair = fairNow(state.worldTick);
  const inv = getComp(state.entities, who, 'inventory');
  const st = inv?.slots[slot];
  if (!fair || !inv || !st) return null;
  if (freshen(state, fair.year).entries.cooking) return null;
  const def = ITEMS[st.item];
  if (!def || !def.food) return null;
  const likes = [...HUB_JUDGES, null].filter((j) =>
    judgeLikes(state.seed, fair.year, j, st.item),
  ).length;
  const score = cookingScore(def.tier, st.q ?? 0, likes);
  removeOne(inv, slot);
  return settleEntry(state, 'cooking', score);
}

/** Enters the crop in a bag slot. A Masterwork crop takes a giant the player has grown, if any. */
export function enterCrop(state: SimState, who: EntityId, slot: number): Entry | null {
  const fair = fairNow(state.worldTick);
  const inv = getComp(state.entities, who, 'inventory');
  const st = inv?.slots[slot];
  if (!fair || !inv || !st) return null;
  if (freshen(state, fair.year).entries.crop) return null;
  const def = ITEMS[st.item];
  if (!def || !isCropItem(st.item)) return null;
  const grown = state.ledger.giants ?? 0;
  const giant = st.q === 3 && state.fair.giantsUsed < grown;
  if (giant) state.fair.giantsUsed++;
  const w = giant ? giantWeight(state.seed, fair.year, state.fair.giantsUsed) : null;
  const score = cropScore(def.tier, st.q ?? 0, w);
  removeOne(inv, slot);
  return settleEntry(state, 'crop', score);
}

function removeOne(inv: Inventory, slot: number): void {
  const st = inv.slots[slot];
  if (!st) return;
  st.qty -= 1;
  if (st.qty <= 0) inv.slots[slot] = null;
}

import { CROP_BY_RESULT } from '../content/farming/crops';
const isCropItem = (item: string): boolean => !!CROP_BY_RESULT[item];

/** A fish landed: during the day of the fair, from dawn to dusk, the biggest counts for the derby. */
export function onFishLanded(state: SimState, size: number): void {
  const fair = fairNow(state.worldTick);
  if (!fair || dayPhase(state.worldTick) === 'night') return;
  const f = freshen(state, fair.year);
  if (f.entries.fishing) return;
  if (size > f.derby) f.derby = size;
}

/** Weighs in the derby's biggest fish, once the day has turned to dusk or night. */
export function claimDerby(state: SimState): Entry | null {
  const fair = fairNow(state.worldTick);
  if (!fair) return null;
  const f = freshen(state, fair.year);
  const phase = dayPhase(state.worldTick);
  if (f.entries.fishing || f.derby <= 0 || (phase !== 'dusk' && phase !== 'night')) return null;
  return settleEntry(state, 'fishing', f.derby);
}

/** Enters the music stage with a song's tier and the share of beats landed. */
export function enterMusic(state: SimState, accuracy: number, tier: number): Entry | null {
  return settleEntry(state, 'music', musicScore(accuracy, tier));
}

/** Opens the pit bracket: three bouts in the Pit hall. */
export function openPit(state: SimState): boolean {
  const fair = fairNow(state.worldTick);
  if (!fair) return false;
  const f = freshen(state, fair.year);
  if (f.entries.pit || f.pit.open) return false;
  f.pit = { open: true, fought: 0, won: 0, hp: 0 };
  return true;
}

/** A Pit duel ended. With the bracket open it counts: the win and the health left, in percent. */
export function fairBout(
  state: SimState,
  result: 'player' | 'traveler' | 'draw',
  hpPct: number,
): void {
  const f = state.fair;
  if (!f.pit.open || !fairNow(state.worldTick)) return;
  f.pit.fought++;
  if (result === 'player') f.pit.won++;
  f.pit.hp += Math.max(0, Math.min(100, hpPct));
  if (f.pit.fought >= FAIR.pit.bouts) {
    f.pit.open = false;
    settleEntry(state, 'pit', pitScore(f.pit.won, f.pit.hp));
  }
}

// The lap of Hearthford's wall: the start line in the west, then the four corners, then home.
export const RACE_MARKS: readonly { x: number; y: number }[] = [
  { x: 167, y: 167 },
  { x: 216, y: 167 },
  { x: 216, y: 216 },
  { x: 167, y: 216 },
  { x: 167, y: 192 },
];
const MARK_R = 3;

/** Begins a lap at the start line. */
export function startRace(state: SimState): boolean {
  const fair = fairNow(state.worldTick);
  if (!fair) return false;
  const f = freshen(state, fair.year);
  if (f.entries.race || f.race) return false;
  f.race = { start: state.worldTick, next: 0 };
  return true;
}

/** Checks the runner against the next marker once a tick. The last marker ends the lap. */
export function raceSystem(state: SimState, who: EntityId): void {
  const f = state.fair.race;
  if (!f) return;
  if (!fairNow(state.worldTick)) {
    state.fair.race = null;
    return;
  }
  const p = getComp(state.entities, who, 'pos');
  if (!p) return;
  const m = RACE_MARKS[f.next] as { x: number; y: number };
  const dx = p.x / SUBPX / 16 - m.x;
  const dy = p.y / SUBPX / 16 - m.y;
  if (dx * dx + dy * dy > MARK_R * MARK_R) return;
  f.next++;
  if (f.next >= RACE_MARKS.length) {
    state.fair.race = null;
    settleEntry(state, 'race', raceScore(state.worldTick - f.start));
  }
}

/** The town of Hearthford in world tiles: standing in it on fair day is showing up. */
const TOWN = { x: 164, y: 164, size: 56 };

/** Once a tick: the lap's markers, and showing up. */
export function fairSystem(state: SimState): void {
  if (!state.fair.race && fairNow(state.worldTick) === null) return;
  const me = findAvatar(state);
  if (me === null) return;
  raceSystem(state, me);
  const p = getComp(state.entities, me, 'pos');
  if (!p) return;
  const x = p.x / SUBPX / 16 - TOWN.x;
  const y = p.y / SUBPX / 16 - TOWN.y;
  if (x >= 0 && y >= 0 && x < TOWN.size && y < TOWN.size) attend(state, me);
}

/** The player's fair commands. */
export function fairCommand(
  state: SimState,
  who: EntityId,
  c: Extract<import('./kernel/commands').Command, { type: 'fair' }>,
): void {
  const here = fairNow(state.worldTick);
  if (c.op === 'buy' && c.item) buyGood(state, who, c.item);
  else if (!here) return;
  else if (c.op === 'enter' && c.slot !== undefined && c.contest === 'cooking')
    enterCooking(state, who, c.slot);
  else if (c.op === 'enter' && c.slot !== undefined && c.contest === 'crop')
    enterCrop(state, who, c.slot);
  else if (c.op === 'claim') claimDerby(state);
  else if (c.op === 'race') startRace(state);
  else if (c.op === 'pit') openPit(state);
}
