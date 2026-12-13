import { byId, emptyPack, type RegionPack } from '../../registry';
import { ROOMS } from '../../world/rooms';
import { SAMPLE_BOSS } from './boss';

/**
 * The slice's pack (POW-M8-00): the first test map (`world/slice-map.ts`, baked by the tools), with
 * its square and cave rooms and the sample boss the boss tests fight. A developer and test region:
 * `platform/world/packs.ts` loads it only in dev, test and e2e builds, so a production build never
 * contains it (`tools/check-packs.ts`).
 */
export const PACK: RegionPack = {
  ...emptyPack('slice'),
  creatures: { defs: {}, bosses: byId([SAMPLE_BOSS]), roamers: {}, feeds: {} },
  rooms: ROOMS,
};
