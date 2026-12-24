/**
 * Weather (M4-09, design/02): one kind per region per in-game day, drawn from a seeded table.
 * Pure data and one pure function, so the sim, the renderer and the tests agree.
 */
import { FROST } from '../balance/frost';
import { WEATHER, type Weather } from '../balance/time';

/** Relative weight of each kind in a region's table. A kind with no entry never occurs there. */
export type WeatherTable = Readonly<Partial<Record<Weather, number>>>;

/** Tables by region id (the baked region's id). Dawnmeadow is a gentle meadow: mostly clear, some rain and fog, a rare storm. */
export const REGION_WEATHER: Readonly<Record<string, WeatherTable>> = {
  slice: { clear: 55, rain: 25, fog: 12, storm: 8 },
  dawnmeadow: { clear: 55, rain: 25, fog: 12, storm: 8 },
  dev_stress: { clear: 30, rain: 25, fog: 15, storm: 15, snow: 5, heat: 5, sandstorm: 5 },
  sample: { clear: 40, rain: 30, fog: 15, storm: 15 },
  // Whisperwood (regions/02 section 3): fog is the most common kind, then clear, then rain.
  whisperwood: { fog: 40, clear: 30, rain: 22, storm: 8 },
  // Saltreach (regions/03 section 3): clear most often, then rain, fog and storm, with storm well
  // above Dawnmeadow's weight. No morning kind.
  saltreach: { clear: 46, rain: 20, fog: 12, storm: 22 },
  // Ironvale (POW-M8-07): clear most often, then fog, rain and storm, and a little snow. No morning
  // kind and no kind of its own.
  ironvale: { clear: 46, fog: 20, rain: 16, storm: 12, snow: 6 },
  // Sunken Mire (regions/05 section 3): fog and rain most often, then clear, then storm.
  sunken_mire: { fog: 34, rain: 32, clear: 22, storm: 12 },
  // Frostspine (regions/06 section 3): snow and clear most often, some fog. Its blizzards come on
  // snow days (`blizzardStart`).
  frostspine: { snow: 44, clear: 42, fog: 14 },
};

/**
 * A region whose mornings bring their own kind (regions/02: fog is Whisperwood's morning default).
 * On a clear day the morning kind holds from the start of the in-game day (dawn) until
 * `untilMinute` minutes into it. A day of rain or storm stays as it is.
 */
export const REGION_MORNING: Readonly<Record<string, { kind: Weather; untilMinute: number }>> = {
  // Dawn is minutes 0 to 4; the fog lifts 8 minutes into full day (four in-game hours).
  whisperwood: { kind: 'fog', untilMinute: 12 },
};

/** The weather at a minute of the day, given the day's kind: a clear morning takes the region's morning kind. */
export function withMorning(region: string, dayKind: Weather, minuteOfDay: number): Weather {
  const m = REGION_MORNING[region];
  return m && dayKind === 'clear' && minuteOfDay < m.untilMinute ? m.kind : dayKind;
}

/** The regions whose snow days can bring a blizzard (POW-M9-04). */
const BLIZZARD_REGIONS: ReadonlySet<string> = new Set(['frostspine']);

/**
 * The minute of the day a blizzard begins, or null on a day with none. A function of the world seed,
 * the region and the day, like the weather, so the bell can ring before it.
 */
export function blizzardStart(region: string, seed: number, day: number): number | null {
  if (!BLIZZARD_REGIONS.has(region) || weatherFor(region, seed, day) !== 'snow') return null;
  const B = FROST.blizzard;
  const roll = mix(seed >>> 0, hashString(`${region}.blizzard`), day);
  if (roll % 100 >= B.chancePct) return null;
  return B.from + (Math.floor(roll / 100) % (B.to - B.from + 1));
}

/** The table for a region that has none of its own. */
export const DEFAULT_WEATHER: WeatherTable = { clear: 70, rain: 20, fog: 10 };

/** A small integer hash (Murmur3 finalizer over mixed inputs). Stable across devices. */
function mix(a: number, b: number, c: number): number {
  let h = (a ^ Math.imul(b, 0x9e3779b1) ^ Math.imul(c, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** Hash of a string, for the region id. */
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * The weather of a region on an in-game day. A function of the world seed, the region and the day
 * only, so it is the same on every device and in every replay. `day` is `dayIndex(tick)`.
 */
export function weatherFor(region: string, seed: number, day: number): Weather {
  const table = REGION_WEATHER[region] ?? DEFAULT_WEATHER;
  let total = 0;
  for (const w of WEATHER) total += table[w] ?? 0;
  if (total <= 0) return 'clear';
  let roll = mix(seed >>> 0, hashString(region), day) % total;
  for (const w of WEATHER) {
    const weight = table[w] ?? 0;
    if (roll < weight) return w;
    roll -= weight;
  }
  return 'clear';
}
