import { DEEPS_BUILT } from './deeps';
import { MINIS } from './minis';
import { ROOTWAY_BUILT } from './rootway';
import { THORNWALL_BUILT } from './thornwall';
import { UNDERMILL_BUILT } from './undermill';

/**
 * Every dungeon built with `defineDungeon`, in Dawnmeadow: the Rootway, then the mini-dungeons. They
 * are always loaded, because Dawnmeadow is where a game starts. Other regions' come with their pack
 * (`./loaded`).
 */
export const BUILT_DUNGEONS = [
  ROOTWAY_BUILT,
  UNDERMILL_BUILT,
  DEEPS_BUILT,
  THORNWALL_BUILT,
  ...MINIS,
] as const;
