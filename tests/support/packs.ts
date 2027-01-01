import { registerPack, type RegionPack } from '../../src/content/registry';
import { PACK as DAWNMEADOW_PACK } from '../../src/content/regions/dawnmeadow/pack';
import { PACK as IRONVALE_PACK } from '../../src/content/regions/ironvale/pack';
import { PACK as MIRE_PACK } from '../../src/content/regions/sunken_mire/pack';
import { PACK as FROST_PACK } from '../../src/content/regions/frostspine/pack';
import { PACK as DESERT_PACK } from '../../src/content/regions/glass_desert/pack';
import { PACK as CROWN_PACK } from '../../src/content/regions/crown/pack';
import { PACK as SLICE_PACK } from '../../src/content/regions/slice/pack';
import { PACK as SALTREACH_PACK } from '../../src/content/regions/saltreach/pack';
import { PACK as UNDERCROFT_PACK } from '../../src/content/regions/undercroft/pack';
import { bringLateText } from '../../src/content/late';
import { PACK as UNWRITTEN_PACK } from '../../src/content/regions/unwritten/pack';
import { bringBoards } from '../../src/platform/bounties';
import { bringFar } from '../../src/platform/far';
import { bringUnder } from '../../src/platform/under';
import { PACK as WHISPERWOOD_PACK } from '../../src/content/regions/whisperwood/pack';

/**
 * Every region pack, imported statically for tests and tools (POW-M8-00). The game itself loads a
 * pack with its region (`src/platform/world/packs.ts`, the only game module that imports one).
 */
export {
  CROWN_PACK,
  DAWNMEADOW_PACK,
  DESERT_PACK,
  FROST_PACK,
  IRONVALE_PACK,
  MIRE_PACK,
  SALTREACH_PACK,
  SLICE_PACK,
  UNDERCROFT_PACK,
  UNWRITTEN_PACK,
  WHISPERWOOD_PACK,
};

export const PACKS: readonly RegionPack[] = [
  DAWNMEADOW_PACK,
  WHISPERWOOD_PACK,
  SALTREACH_PACK,
  IRONVALE_PACK,
  MIRE_PACK,
  FROST_PACK,
  DESERT_PACK,
  CROWN_PACK,
  UNDERCROFT_PACK,
  UNWRITTEN_PACK,
  SLICE_PACK,
];

/** Registers every pack and the late text, as a game with every region loaded would have them. */
export function registerBootPacks(): void {
  bringUnder();
  bringFar();
  bringBoards();
  bringLateText();
  for (const p of PACKS) registerPack(p);
}
