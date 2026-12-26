import type { RegionSpec } from './types';
import { SAMPLE_REGION } from './sample/spec';
import { DAWNMEADOW } from './dawnmeadow/spec';
import { DEV_STRESS_REGION } from './dev-stress/spec';
import { WHISPERWOOD } from './whisperwood/spec';
import { SALTREACH } from './saltreach/spec';
import { IRONVALE } from './ironvale/spec';
import { SUNKEN_MIRE } from './sunken_mire/spec';
import { FROSTSPINE } from './frostspine/spec';
import { GLASS_DESERT } from './glass_desert/spec';
import { CROWN } from './crown/spec';
import { UNDERCROFT_SPEC } from './undercroft/spec';

/** Every region spec the baker bakes, by id. The sample is a fixture for the baker's tests. */
export const REGION_SPECS: Readonly<Record<string, RegionSpec>> = Object.fromEntries(
  [
    SAMPLE_REGION,
    DEV_STRESS_REGION,
    DAWNMEADOW,
    WHISPERWOOD,
    SALTREACH,
    IRONVALE,
    SUNKEN_MIRE,
    FROSTSPINE,
    GLASS_DESERT,
    CROWN,
    UNDERCROFT_SPEC,
  ].map((r) => [r.id, r]),
);
