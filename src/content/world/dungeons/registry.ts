/**
 * Every region's dungeons, whether or not their region is loaded: for tools and tests. The game reads
 * `./loaded` instead, so a region's rooms are downloaded with its pack (POW-M9-08).
 */
import { BUILT_DUNGEONS } from './dawnmeadow';
import { SALTREACH_MAIN_DUNGEONS } from './saltreach';
import { SR_MINIS } from './saltreachMinis';
import { WHISPERWOOD_MAIN_DUNGEONS } from './whisperwood';
import { WW_MINIS } from './whisperwoodMinis';
import { IRONVALE_MAIN_DUNGEONS } from './ironvale';
import { IV_MINIS } from './ironvaleMinis';
import { SUNKEN_MIRE_MAIN_DUNGEONS } from './sunkenMire';
import { SM_MINIS } from './sunkenMireMinis';
import { FROSTSPINE_MAIN_DUNGEONS } from './frostspine';
import { FS_MINIS } from './frostspineMinis';
import { GLASS_DESERT_MAIN_DUNGEONS } from './glassDesert';
import { GD_MINIS } from './glassDesertMinis';
import { CROWN_MAIN_DUNGEONS } from './crown';
import { CR_MINIS } from './crownMinis';
import { UNDERCROFT_BUILT } from './undercroft';

export { BUILT_DUNGEONS };

/** Whisperwood's dungeons (POW-M8-03 part B): the four, then the mini-dungeons. */
export const WHISPERWOOD_BUILT = [...WHISPERWOOD_MAIN_DUNGEONS, ...WW_MINIS] as const;

/** Saltreach's dungeons (POW-M8-06 part B1): the Tidewell and the Wreck of the Merrow so far. */
export const SALTREACH_BUILT = [...SALTREACH_MAIN_DUNGEONS, ...SR_MINIS] as const;

/** Ironvale's dungeons (POW-M8-08 part B1): Number Nine and the Switchyard so far. */
export const IRONVALE_BUILT = [...IRONVALE_MAIN_DUNGEONS, ...IV_MINIS] as const;

/** Sunken Mire's dungeons (POW-M9-03 part A): the four, then the mini-dungeons. */
export const SUNKEN_MIRE_BUILT = [...SUNKEN_MIRE_MAIN_DUNGEONS, ...SM_MINIS] as const;

/** Frostspine's dungeons (POW-M9-05 part A): the four, then the mini-dungeons. */
export const FROSTSPINE_BUILT = [...FROSTSPINE_MAIN_DUNGEONS, ...FS_MINIS] as const;

/** The Glass Desert's dungeons (POW-M9-07 part A): the four, then the mini-dungeons. */
export const GLASS_DESERT_BUILT = [...GLASS_DESERT_MAIN_DUNGEONS, ...GD_MINIS] as const;

/** The Crown's dungeons (POW-M9-08 part B): the four, then the mini-dungeons. */
export const CROWN_BUILT = [...CROWN_MAIN_DUNGEONS, ...CR_MINIS] as const;

export { UNDERCROFT_BUILT };

/** Every built dungeon of every region. */
export const ALL_BUILT_DUNGEONS = [
  ...BUILT_DUNGEONS,
  ...WHISPERWOOD_BUILT,
  ...SALTREACH_BUILT,
  ...IRONVALE_BUILT,
  ...SUNKEN_MIRE_BUILT,
  ...FROSTSPINE_BUILT,
  ...GLASS_DESERT_BUILT,
  ...CROWN_BUILT,
  ...UNDERCROFT_BUILT,
] as const;
