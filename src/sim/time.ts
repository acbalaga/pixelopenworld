import { currentRegion } from './region';
import {
  DAYS_PER_SEASON,
  SEASONS,
  TIME,
  type DayPhase,
  type Season,
  type Weather,
} from '../content/balance/time';
import { TIDE } from '../content/balance/dungeons';
import { LANTERN_BALANCE } from '../content/balance/lanterns';
import { roomAt } from '../content/world/rooms';
import { DESERT } from '../content/balance/desert';
import { FROST } from '../content/balance/frost';
import { blizzardStart, sandstormStart, weatherFor, withMorning } from '../content/world/weather';
import { farSky } from '../content/world/unwritten/region';
import { farLandNow } from './far/hook';
import type { SimState } from './state';

const CYCLE_MIN = TIME.phases.reduce((n, p) => n + p.minutes, 0);

/** Which part of the in-game day a tick falls in. Pure function of the tick count. */
export function dayPhase(tick: number): DayPhase {
  const cycleTicks = CYCLE_MIN * TIME.ticksPerMinute;
  const t = (tick + TIME.startMinute * TIME.ticksPerMinute) % cycleTicks;
  let end = 0;
  for (const p of TIME.phases) {
    end += p.minutes * TIME.ticksPerMinute;
    if (t < end) return p.phase;
  }
  return TIME.phases[0].phase;
}

/** The minute of the in-game day (0 up to the length of the day) a tick falls on. Day 1 starts at 0. */
export function minuteOfDay(tick: number): number {
  const cycleTicks = CYCLE_MIN * TIME.ticksPerMinute;
  return (
    (((tick + TIME.startMinute * TIME.ticksPerMinute) % cycleTicks) / TIME.ticksPerMinute) %
    CYCLE_MIN
  );
}

/** Minutes in one in-game day. */
export const DAY_MINUTES = CYCLE_MIN;

/**
 * Ticks in one in-game day. It lives here, a leaf module, so modules that need it while they load
 * (`POT_TICKS` in pieces.ts) never wait on the farming module's import cycle.
 */
export const DAY_TICKS = DAY_MINUTES * TIME.ticksPerMinute;

/** The in-game day a tick falls in. A new day begins at dawn. Shops restock on it. */
export function dayIndex(tick: number): number {
  const cycleTicks = CYCLE_MIN * TIME.ticksPerMinute;
  return Math.floor((tick + TIME.startMinute * TIME.ticksPerMinute) / cycleTicks);
}

/** The in-game week a tick falls in. A week begins at dawn of every seventh day. */
export function weekOf(tick: number): number {
  return Math.floor(dayIndex(tick) / LANTERN_BALANCE.weekDays);
}

/** The season a tick falls in: seven in-game days each, four seasons a year. */
export function seasonOf(tick: number): Season {
  const cycleTicks = CYCLE_MIN * TIME.ticksPerMinute;
  const day = Math.floor((tick + TIME.startMinute * TIME.ticksPerMinute) / cycleTicks);
  return SEASONS[Math.floor(day / DAYS_PER_SEASON) % SEASONS.length] as Season;
}

/**
 * Where we are in the day: the phase, how far through it (0 to 1), and the phase before it.
 * Pure function of the tick, like `dayPhase`.
 */
export function phaseProgress(tick: number): { phase: DayPhase; t: number; prev: DayPhase } {
  const cycleTicks = CYCLE_MIN * TIME.ticksPerMinute;
  const t = (tick + TIME.startMinute * TIME.ticksPerMinute) % cycleTicks;
  let start = 0;
  for (let i = 0; i < TIME.phases.length; i++) {
    const p = TIME.phases[i] as (typeof TIME.phases)[number];
    const len = p.minutes * TIME.ticksPerMinute;
    if (t < start + len) {
      const prev = TIME.phases[(i + TIME.phases.length - 1) % TIME.phases.length] as typeof p;
      return { phase: p.phase, t: (t - start) / len, prev: prev.phase };
    }
    start += len;
  }
  return { phase: TIME.phases[0].phase, t: 0, prev: TIME.phases[3].phase };
}

/** The day of the season (1 to 7), the season, and the year (from 1) of a tick. */
export function calendarOf(tick: number): { day: number; season: Season; year: number } {
  const d = dayIndex(tick);
  const inYear = DAYS_PER_SEASON * SEASONS.length;
  return {
    day: (d % DAYS_PER_SEASON) + 1,
    season: SEASONS[Math.floor(d / DAYS_PER_SEASON) % SEASONS.length] as Season,
    year: Math.floor(d / inYear) + 1,
  };
}

/** The weather of the region at a tick: the day's kind, with the region's morning kind on a clear morning. */
export function weatherOn(state: SimState, tick: number): Weather {
  if (state.weatherOverride) return state.weatherOverride;
  const land = farLandNow(state);
  const region = land ? farSky(land) : currentRegion(state);
  const minute = minuteOfDay(tick);
  const start = blizzardStart(region, state.seed, dayIndex(tick));
  if (start !== null && minute >= start && minute < start + FROST.blizzard.minutes)
    return 'blizzard';
  const sand = sandstormStart(region, state.seed, dayIndex(tick));
  if (sand !== null && minute >= sand && minute < sand + DESERT.storm.minutes) return 'sandstorm';
  return withMorning(region, weatherFor(region, state.seed, dayIndex(tick)), minute);
}

/** The weather in the region now. */
export function currentWeather(state: SimState): Weather {
  return weatherOn(state, state.worldTick);
}

/**
 * The weather a unit at a position feels (sub-pixel units): the region's, outdoors, and clear in
 * any room that is not under open sky (caves, dungeons, houses).
 */
export function weatherAt(state: SimState, x: number, y: number): Weather {
  const room = roomAt(
    Math.floor(x / 256 / 16),
    Math.floor((y / 256 - 1) / 16),
    currentRegion(state),
  );
  return room && !room.outdoors ? 'clear' : currentWeather(state);
}

/**
 * The world tick for a trusted wall time: how many sim ticks of in-game time have passed since
 * `epochMs`. The platform passes `trustedNow` in, the sim never reads a clock. Before the epoch
 * (a save from the future of a corrected clock) it is 0.
 */
export function worldTickAt(trustedNowMs: number, epochMs: number): number {
  const ms = trustedNowMs - epochMs;
  return ms > 0 ? Math.floor((ms * TIME.ticksPerMinute) / 60_000) : 0;
}

/** True while the tide is out (POW-M4-11): the first `lowMinutes` of every `periodMinutes`. */
export function tideLow(tick: number): boolean {
  return minuteOfDay(tick) % TIDE.periodMinutes < TIDE.lowMinutes;
}
