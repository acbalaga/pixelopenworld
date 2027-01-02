import type { Quality } from '../items/types';
import type { Weather } from './time';

/**
 * Farming (POW-M6-02, design/05 Farming and husbandry, design/13 section 2). Every number a crop,
 * a plot or the lease reads. Growth is on the world clock, so the same formula settles a plot
 * online and offline.
 *
 * Growth is counted in growth units: one tick at full rate is `unitsPerTick`. A crop of `days`
 * needs `days * dayTicks * unitsPerTick` units. The rates are whole numbers of units, so a long
 * step and many short ones add up to exactly the same total.
 */
export const FARMING = {
  /** The reeve's field: how many plots, and the lease per plot per in-game week, paid ahead. */
  plots: 6,
  lease: { weekly: 12, weekDays: 7, maxWeeks: 4 },
  /**
   * The Millbrook field (POW-M6-25): six more plots, `first` being the index of the first in
   * `state.farm.plots`. Better means soil, not speed: they grow on the same clock. They start at soil
   * `soilStart` and can reach `soilMax`. Leasing needs `minFarming` points: it is a step after the
   * Farming Trial, not a second start.
   */
  millbrook: {
    first: 6,
    plots: 6,
    lease: { weekly: 20, weekDays: 7, maxWeeks: 4 },
    soilStart: 2,
    soilMax: 4,
    minFarming: 15,
  },
  /**
   * The kitchen gardens of the two house plots (POW-M6-13): two plots in each yard, one tile wide
   * and two tall, `first` being the index of the first in `state.farm.plots`. House 1's are `first`
   * and `first + 1`, house 2's the next two. They need no lease: owning the house is the lease.
   */
  /** The homestead's plots (POW-M6-08): plots 16 to 39, two across and three down, no lease. */
  homestead: { first: 16, plots: 24, soilStart: 2 },
  /** The plots of claimed outposts (POW-M11-06B): 40 to 63, eight to a claim, by the homestead's rules. */
  outpost: { first: 40, perClaim: 8, plots: 24 },
  garden: { first: 12, perHouse: 2, plots: 4, tilesW: 1, tilesH: 2, soilStart: 2, soilMax: 3 },
  /** Growth units for one tick at full rate (watered, or a rain day). */
  unitsPerTick: 1000,
  /** Share of full rate an unwatered plot grows at. */
  dryRate: 0.5,
  /** Weather that waters every outdoor plot for the whole in-game day. */
  rainWeather: ['rain', 'storm'] as readonly Weather[],
  /** In-game days a watering lasts. Green Thumb (Farming 15) makes it `greenThumbPct` longer. */
  waterDays: 1,
  greenThumbPct: 25,
  /** Farming points for the Green Thumb passive (design/11, band 15). */
  greenThumbAt: 15,
  /** Fertilizer on a growing crop: this percent more growth until it is harvested. */
  fertBoost: 25,
  /** Stage thresholds in percent of full growth: seed, sprout, young, ripe. */
  stages: [0, 25, 60, 100] as readonly number[],
  /** Waterings a full watering can holds. Refilled at the well or the river. */
  canCharges: 10,
  /** Soil 0 to 3 at the reeve's field (Millbrook reaches 4). A new plot there starts here. */
  soilStart: 1,
  soilMax: 3,
  /** By soil 0 to 4: percent more yield, and the same steps added to the quality score. */
  soilYieldPct: [0, 10, 25, 40, 55] as readonly number[],
  soilQualityStep: [0, 10, 25, 40, 55] as readonly number[],
  /**
   * Units of crop a harvest gives before soil, by crop tier: a first harvest, and each regrowth
   * after. Set so four plots by hand net 50 to 120 coin an hour whatever is planted (owner,
   * 2026-12-23): a cheap crop comes in bulk, a dear one in fewer units.
   */
  yieldBase: { 1: 10, 2: 10, 3: 7, 4: 6 } as Readonly<Record<number, number>>,
  yieldRegrow: { 1: 5, 2: 4, 3: 5, 4: 3 } as Readonly<Record<number, number>>,
  /** Farming points needed to plant a crop of each tier (tier 1 is the band 0 passive). */
  tierPoints: { 1: 0, 2: 5, 3: 15, 4: 30 } as Readonly<Record<number, number>>,
  /** Giant crops (13 section 2.2): the chance four ripe plants at soil 3 merge, by Farming. */
  giant: {
    minSoil: 3,
    chancePct: 15,
    chanceHighPct: 30,
    highAt: 50,
    /** A giant holds what its plants would have given at bare soil, all of it Masterwork. */
    plants: 4,
    quality: 3 as Quality,
  },
  /** The hardest tier a crop comes in. */
  topTier: 4,
  /** Harvest XP: for each day the crop grew (scaled by its tier), and the first time for each crop. */
  xp: { base: 100, firstTime: 150 },
  /** Most harvest events a second, for the XP ceiling: one command each, like eating. */
  harvestsPerSecond: 2,
} as const;
