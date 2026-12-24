import type { DayPhase } from '../balance/time';
import type { Season, Weather } from '../balance/time';

/** The water a fishing spot sits on (design/13 section 4). Dawnmeadow has four of the seven. */
export type Water = 'river' | 'pond' | 'marsh' | 'estuary' | 'sea' | 'hot_spring' | 'lake';
/** Dawnmeadow's four waters. The sea (POW-M8-05 part C) is Saltreach's. */
export const WATERS: readonly Water[] = ['river', 'pond', 'marsh', 'estuary'];

/** One species (design/13 section 4). Names and descriptions are the item's, in `strings/items.ts`. */
export interface FishDef {
  /** The item it lands as. */
  item: string;
  /** Where it lives. A species can live in more than one water. */
  water: readonly Water[];
  /** Its share among the fish that are biting. */
  weight: number;
  /** Length in cm, bottom and top of what a catch rolls. */
  size: readonly [number, number];
  /** 1 to 5: how narrow the band is and how hard it pulls. */
  difficulty: number;
  phases?: readonly DayPhase[];
  seasons?: readonly Season[];
  weather?: readonly Weather[];
  /** The tide it bites at: near low or near high (`tideState`). POW-M8-06 part B2b. */
  tide?: 'low' | 'high';
  /** The legendary one: never in a spot's ordinary table. Once per save. */
  legend?: true;
  /**
   * Lives only in this region's waters of its kind (POW-M8-08 part A): Ironvale's cold streams are
   * `river` water, but its fish do not bite in Dawnmeadow's river. A spot of a region-only node
   * gives only that region's fish; an ordinary spot gives none of them.
   */
  region?: string;
}

export const FISH: readonly FishDef[] = [
  { item: 'item.fish_river', water: ['river'], weight: 10, size: [12, 30], difficulty: 1 },
  {
    item: 'item.fish_silver',
    water: ['river'],
    weight: 5,
    size: [14, 32],
    difficulty: 2,
    phases: ['day'],
  },
  // Bait, and the one fish the marsh gives by day (a low-stakes call: the table has none then).
  { item: 'item.fish_minnow', water: ['river', 'marsh'], weight: 6, size: [4, 9], difficulty: 1 },
  {
    item: 'item.fish_trout',
    water: ['river'],
    weight: 4,
    size: [25, 60],
    difficulty: 2,
    phases: ['dawn', 'dusk'],
  },
  {
    item: 'item.fish_chub',
    water: ['river'],
    weight: 5,
    size: [20, 45],
    difficulty: 1,
    phases: ['day'],
  },
  {
    item: 'item.fish_perch',
    water: ['pond'],
    weight: 6,
    size: [15, 35],
    difficulty: 2,
    phases: ['day'],
  },
  { item: 'item.fish_carp', water: ['pond'], weight: 8, size: [30, 80], difficulty: 2 },
  {
    item: 'item.fish_tench',
    water: ['pond'],
    weight: 5,
    size: [25, 55],
    difficulty: 3,
    weather: ['rain'],
  },
  {
    item: 'item.fish_golden_carp',
    water: ['pond'],
    weight: 1,
    size: [35, 70],
    difficulty: 4,
    seasons: ['summer'],
    phases: ['day'],
  },
  {
    item: 'item.fish_pike',
    water: ['river'],
    weight: 2,
    size: [50, 110],
    difficulty: 3,
    phases: ['dusk', 'night'],
  },
  {
    item: 'item.fish_bog_loach',
    water: ['marsh'],
    weight: 8,
    size: [8, 18],
    difficulty: 2,
    phases: ['night'],
  },
  {
    item: 'item.fish_reed_eel',
    water: ['marsh'],
    weight: 4,
    size: [40, 90],
    difficulty: 3,
    phases: ['night'],
    weather: ['rain'],
  },
  { item: 'item.fish_flounder', water: ['estuary'], weight: 8, size: [20, 50], difficulty: 2 },
  {
    item: 'item.fish_sea_bass',
    water: ['estuary'],
    weight: 3,
    size: [35, 85],
    difficulty: 4,
    weather: ['storm'],
  },
  // The sea (POW-M8-05 part C, design/13 section 4): six of Saltreach's sixteen. The other ten
  // follow after them. Herring and sardine bite in every hour, so a sea spot never runs dry.
  { item: 'item.fish_herring', water: ['sea'], weight: 9, size: [20, 32], difficulty: 1 },
  { item: 'item.fish_sardine', water: ['sea'], weight: 8, size: [12, 22], difficulty: 1 },
  {
    item: 'item.fish_mackerel',
    water: ['sea'],
    weight: 8,
    size: [25, 45],
    difficulty: 2,
    phases: ['dawn', 'day'],
  },
  {
    item: 'item.fish_sea_bream',
    water: ['sea'],
    weight: 5,
    size: [30, 60],
    difficulty: 3,
    phases: ['day', 'dusk'],
  },
  {
    item: 'item.fish_cod',
    water: ['sea'],
    weight: 4,
    size: [50, 110],
    difficulty: 3,
    weather: ['rain', 'fog', 'storm'],
  },
  {
    item: 'item.fish_squid',
    water: ['sea'],
    weight: 4,
    size: [20, 50],
    difficulty: 3,
    phases: ['night'],
  },
  // The other ten of the sea (POW-M8-06 part A, design/13 section 4). Crab and shrimp are rod catches
  // at the pier and the shore: pots and nets are not a system yet (noted for POW-M8-09).
  {
    item: 'item.fish_red_snapper',
    water: ['sea'],
    weight: 5,
    size: [30, 75],
    difficulty: 3,
    phases: ['day'],
  },
  {
    item: 'item.fish_crab',
    water: ['sea'],
    weight: 5,
    size: [10, 26],
    difficulty: 2,
    phases: ['dawn', 'dusk'],
  },
  {
    item: 'item.fish_shrimp',
    water: ['sea'],
    weight: 6,
    size: [3, 9],
    difficulty: 1,
    phases: ['dawn', 'night'],
  },
  {
    item: 'item.fish_octopus',
    water: ['sea'],
    weight: 3,
    size: [40, 110],
    difficulty: 4,
    phases: ['night'],
    weather: ['fog'],
    tide: 'low',
  },
  {
    item: 'item.fish_tuna',
    water: ['sea'],
    weight: 3,
    size: [100, 220],
    difficulty: 4,
    weather: ['storm'],
    tide: 'high',
  },
  {
    item: 'item.fish_swordfish',
    water: ['sea'],
    weight: 1,
    size: [150, 320],
    difficulty: 5,
    phases: ['dusk'],
    weather: ['clear'],
    tide: 'high',
  },
  {
    item: 'item.fish_pufferfish',
    water: ['sea'],
    weight: 3,
    size: [15, 40],
    difficulty: 3,
    phases: ['day'],
    weather: ['clear'],
    tide: 'high',
  },
  {
    item: 'item.fish_moonfish',
    water: ['sea'],
    weight: 2,
    size: [40, 90],
    difficulty: 4,
    phases: ['night'],
    weather: ['clear'],
    tide: 'low',
  },
  {
    item: 'item.fish_sunfish',
    water: ['sea'],
    weight: 2,
    size: [100, 200],
    difficulty: 4,
    phases: ['day'],
    seasons: ['summer'],
  },
  {
    item: 'item.old_brine',
    water: ['sea'],
    weight: 0,
    size: [220, 300],
    difficulty: 5,
    phases: ['night'],
    weather: ['storm'],
    legend: true,
  },
  // Ironvale (POW-M8-08 part A, design/13 section 4). Ember carp, sulfur eel and the Furnace Koi
  // live in Cinderwell's hot springs; the rest in the region's cold streams and pools.
  {
    item: 'item.fish_char',
    water: ['river'],
    region: 'ironvale',
    weight: 8,
    size: [25, 55],
    difficulty: 2,
  },
  {
    item: 'item.fish_cave',
    water: ['river'],
    region: 'ironvale',
    weight: 5,
    size: [8, 18],
    difficulty: 2,
    phases: ['dusk', 'night'],
  },
  {
    item: 'item.fish_stonefish',
    water: ['river'],
    region: 'ironvale',
    weight: 5,
    size: [15, 32],
    difficulty: 3,
    phases: ['day'],
  },
  {
    item: 'item.fish_mountain_trout',
    water: ['river'],
    region: 'ironvale',
    weight: 6,
    size: [25, 60],
    difficulty: 3,
    phases: ['dawn', 'dusk'],
  },
  {
    item: 'item.fish_ice_perch',
    water: ['river'],
    region: 'ironvale',
    weight: 7,
    size: [15, 32],
    difficulty: 2,
    seasons: ['winter'],
  },
  { item: 'item.fish_ember_carp', water: ['hot_spring'], weight: 9, size: [20, 45], difficulty: 2 },
  {
    item: 'item.fish_sulfur_eel',
    water: ['hot_spring'],
    weight: 6,
    size: [40, 90],
    difficulty: 3,
  },
  {
    item: 'item.furnace_koi',
    water: ['hot_spring'],
    weight: 0,
    size: [70, 110],
    difficulty: 5,
    phases: ['dawn'],
    seasons: ['winter'],
    legend: true,
  },
  // Sunken Mire (POW-M9-02): the shallows and channels are `marsh` water and the deep pools `pond`
  // water, and its fish bite only at its own spots.
  {
    item: 'item.fish_mudfish',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 9,
    size: [12, 28],
    difficulty: 1,
  },
  {
    item: 'item.fish_loach',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 7,
    size: [8, 20],
    difficulty: 2,
  },
  {
    item: 'item.fish_lamprey',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 6,
    size: [25, 60],
    difficulty: 2,
    phases: ['dusk', 'night'],
  },
  {
    item: 'item.fish_fen_eel',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 6,
    size: [40, 95],
    difficulty: 3,
    phases: ['dusk', 'night'],
  },
  {
    item: 'item.fish_reed_pike',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 5,
    size: [45, 110],
    difficulty: 3,
    phases: ['dawn', 'dusk', 'day'],
  },
  {
    item: 'item.fish_lantern_bream',
    water: ['marsh'],
    region: 'sunken_mire',
    weight: 5,
    size: [18, 38],
    difficulty: 2,
    phases: ['night', 'dawn'],
  },
  {
    item: 'item.fish_black_tench',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 8,
    size: [25, 55],
    difficulty: 2,
  },
  {
    item: 'item.fish_bowfin',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 6,
    size: [40, 85],
    difficulty: 3,
    phases: ['day'],
  },
  {
    item: 'item.fish_walking_catfish',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 7,
    size: [30, 80],
    difficulty: 3,
    weather: ['rain', 'storm', 'fog'],
  },
  {
    item: 'item.fish_swamp_gar',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 4,
    size: [70, 160],
    difficulty: 4,
    phases: ['dawn', 'dusk'],
  },
  {
    item: 'item.fish_blind_carp',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 5,
    size: [35, 75],
    difficulty: 3,
    phases: ['night'],
  },
  {
    item: 'item.the_abbot',
    water: ['pond'],
    region: 'sunken_mire',
    weight: 0,
    size: [150, 230],
    difficulty: 5,
    phases: ['night'],
    weather: ['rain'],
    legend: true,
  },
  // Whisperwood (POW-M8-09 part C, design/14 section 9): Glimmerpool is `lake` water and the
  // Hushbrook `river` water, and the region's fish bite only at its own spots.
  {
    item: 'item.fish_fog_trout',
    water: ['river'],
    region: 'whisperwood',
    weight: 8,
    size: [20, 50],
    difficulty: 2,
  },
  {
    item: 'item.fish_grayling',
    water: ['river'],
    region: 'whisperwood',
    weight: 6,
    size: [25, 45],
    difficulty: 2,
    phases: ['day'],
  },
  {
    item: 'item.fish_glass_minnow',
    water: ['lake', 'river'],
    region: 'whisperwood',
    weight: 6,
    size: [4, 9],
    difficulty: 1,
  },
  {
    item: 'item.fish_root_carp',
    water: ['lake'],
    region: 'whisperwood',
    weight: 8,
    size: [30, 80],
    difficulty: 2,
  },
  {
    item: 'item.fish_mossback',
    water: ['lake'],
    region: 'whisperwood',
    weight: 6,
    size: [30, 70],
    difficulty: 2,
    phases: ['dawn', 'day'],
  },
  {
    item: 'item.fish_lantern',
    water: ['lake'],
    region: 'whisperwood',
    weight: 5,
    size: [10, 25],
    difficulty: 3,
    phases: ['night'],
  },
  {
    item: 'item.fish_shadow_pike',
    water: ['lake'],
    region: 'whisperwood',
    weight: 3,
    size: [50, 110],
    difficulty: 4,
    phases: ['dusk', 'night'],
  },
  {
    item: 'item.fogking',
    water: ['lake'],
    region: 'whisperwood',
    weight: 0,
    size: [120, 180],
    difficulty: 5,
    phases: ['dawn'],
    weather: ['fog'],
    legend: true,
  },
  {
    item: 'item.old_gnarl',
    water: ['pond'],
    weight: 0,
    size: [120, 160],
    difficulty: 5,
    phases: ['dusk'],
    seasons: ['autumn'],
    legend: true,
  },
];

export const FISH_BY_ITEM: Readonly<Record<string, FishDef>> = Object.fromEntries(
  FISH.map((f) => [f.item, f]),
);

/** The water the legend lives in is only the pond at this place. */
export const LEGEND_PLACE = 'millbrook_pond';
