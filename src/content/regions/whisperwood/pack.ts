import { emptyPack, type RegionPack } from '../../registry';
import { WHISPERWOOD_CREATURES, WHISPERWOOD_SPAWNERS } from './creatures';

/** Whisperwood's pack (POW-M8-00), tier 2: planned, no map yet. Its creatures and spawners are written. */
export const PACK: RegionPack = {
  ...emptyPack('whisperwood'),
  creatures: { defs: WHISPERWOOD_CREATURES, bosses: {}, roamers: {}, feeds: {} },
  spawners: WHISPERWOOD_SPAWNERS,
};
