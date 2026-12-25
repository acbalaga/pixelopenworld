import { MINIS } from './minis';
import { ROOTWAY_BUILT } from './rootway';
import { DEEPS_BUILT } from './deeps';
import { THORNWALL_BUILT } from './thornwall';
import { UNDERMILL_BUILT } from './undermill';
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

/** Every dungeon built with `defineDungeon`, in Dawnmeadow: the Rootway, then the mini-dungeons. */
export const BUILT_DUNGEONS = [
  ROOTWAY_BUILT,
  UNDERMILL_BUILT,
  DEEPS_BUILT,
  THORNWALL_BUILT,
  ...MINIS,
] as const;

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

/** Every built dungeon of every region. */
export const ALL_BUILT_DUNGEONS = [
  ...BUILT_DUNGEONS,
  ...WHISPERWOOD_BUILT,
  ...SALTREACH_BUILT,
  ...IRONVALE_BUILT,
  ...SUNKEN_MIRE_BUILT,
  ...FROSTSPINE_BUILT,
  ...GLASS_DESERT_BUILT,
] as const;

/** A region's built dungeons. */
export function builtDungeonsOf(region: string): readonly (typeof ALL_BUILT_DUNGEONS)[number][] {
  if (region === 'dawnmeadow') return BUILT_DUNGEONS;
  if (region === 'whisperwood') return WHISPERWOOD_BUILT;
  if (region === 'saltreach') return SALTREACH_BUILT;
  if (region === 'ironvale') return IRONVALE_BUILT;
  if (region === 'sunken_mire') return SUNKEN_MIRE_BUILT;
  if (region === 'frostspine') return FROSTSPINE_BUILT;
  if (region === 'glass_desert') return GLASS_DESERT_BUILT;
  return [];
}
