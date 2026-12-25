import { DAYS_PER_SEASON, SEASONS, TIME } from '../content/balance/time';
import {
  FESTIVALS,
  HARVEST_FAIR,
  SUMMER_FESTIVAL,
  WINTER_FESTIVAL,
  type FestivalDef,
} from '../content/festivals';
import { DAY_MINUTES, dayIndex } from './time';

/**
 * When festivals fall (POW-M6-10). Pure functions of the world tick: a festival is one in-game day
 * on a season's day, every in-game year, so the fair comes round every 22.4 real hours on the world
 * clock, which runs while the game is closed. Nothing here reads state, so the crowd and the
 * calendar can ask it freely.
 */
const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length;
const DAY_TICKS = DAY_MINUTES * TIME.ticksPerMinute;

/** The day of the in-game year a festival falls on, from 0. */
export const dayOfYear = (f: FestivalDef): number =>
  SEASONS.indexOf(f.season) * DAYS_PER_SEASON + (f.day - 1);

/** The festival with a baked hub that a tick falls in, or null. */
export function festivalAt(tick: number): FestivalDef | null {
  const inYear = dayIndex(tick) % YEAR_DAYS;
  return FESTIVALS.find((f) => f.baked && dayOfYear(f) === inYear) ?? null;
}

/** True while the autumn harvest fair's day is on. */
export const fairOnAt = (tick: number): boolean => festivalAt(tick) === HARVEST_FAIR;

/** True while the summer festival's day is on (POW-M8-06 C2e). */
export const summerOnAt = (tick: number): boolean => festivalAt(tick) === SUMMER_FESTIVAL;

/** True while the Long Night's day is on (POW-M9-05 part B). */
export const winterOnAt = (tick: number): boolean => festivalAt(tick) === WINTER_FESTIVAL;

/** The tick an in-game day (by index) begins. */
export const dayStartTick = (d: number): number =>
  d * DAY_TICKS - TIME.startMinute * TIME.ticksPerMinute;

/**
 * The next time a festival's day starts: its day index and start tick. A festival that is on now
 * returns today. `inMin` counts real minutes (one in-game minute is one real minute on the clock).
 */
export function nextFestival(
  tick: number,
  f: FestivalDef,
): { day: number; start: number; inMin: number; on: boolean } {
  const d0 = dayIndex(tick);
  const inYear = d0 % YEAR_DAYS;
  const t = dayOfYear(f);
  const day = inYear <= t ? d0 - inYear + t : d0 - inYear + t + YEAR_DAYS;
  const start = dayStartTick(day);
  return {
    day,
    start,
    inMin: Math.max(0, Math.ceil((start - tick) / TIME.ticksPerMinute)),
    on: day === d0,
  };
}

/** How many times a festival has come round up to and including a tick's day. */
export function timesThrough(tick: number, f: FestivalDef): number {
  const d = dayIndex(tick);
  const t = dayOfYear(f);
  return d < t ? 0 : Math.floor((d - t) / YEAR_DAYS) + 1;
}

/** How many festivals with a baked hub the world has had by a tick: the bound on fair tokens. */
export function fairsThrough(tick: number): number {
  return FESTIVALS.filter((f) => f.baked).reduce((n, f) => n + timesThrough(tick, f), 0);
}
