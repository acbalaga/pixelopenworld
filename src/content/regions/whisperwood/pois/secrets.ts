import type { SecretDef } from '../../../pois/types';
import { FOG_RING_KEY_FLAG } from '../../../world/dungeons/whisperwoodMinis';

/**
 * Whisperwood's secrets in the open (POW-M8-03C3, regions/02-whisperwood section 13). Each is a
 * chest that stays shut until a condition is met. Their chests, vigils and the woodcarver's door
 * are world fixtures (`content/pois/whisperwoodSecrets.ts`); these are the secrets themselves.
 *
 * The Fog Ring's hidden approach opens to the key from m12, which sets the same flag its vigil
 * does when the fog is down (clear weather), so either way in works.
 */
export const WW_REGION_SECRETS: readonly SecretDef[] = [
  {
    id: 'ww_glade',
    how: 'skill',
    skill: 'skill.cartography',
    chest: { x: 363, y: 251 },
    trigger: { x: 360, y: 250 },
    vigil: 'fixture.sec_ww_glade_vigil',
    flag: 'secret.ww_glade',
  },
  {
    id: 'ww_echo_chamber',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 245, y: 274 },
    trigger: { x: 237, y: 271 },
    vigil: 'fixture.sec_ww_echo_vigil',
    flag: 'secret.ww_echo',
  },
  {
    id: 'ww_falls_cave',
    how: 'skill',
    skill: 'skill.athletics',
    chest: { x: 276, y: 229 },
    trigger: { x: 277, y: 232 },
    vigil: 'fixture.sec_ww_falls_vigil',
    flag: 'secret.ww_falls',
  },
  // Behind the woodcarver's door (`WW_CARVER_DOOR`), shut till he is brought a carving.
  { id: 'ww_carver_workshop', how: 'item', chest: { x: 111, y: 207 } },
  {
    id: 'ww_fog_approach',
    how: 'vigil',
    chest: { x: 294, y: 46 },
    trigger: { x: 292, y: 55 },
    vigil: 'fixture.sec_ww_fog_vigil',
    flag: FOG_RING_KEY_FLAG,
  },
  {
    id: 'ww_gatehouse_cellar',
    how: 'skill',
    skill: 'skill.tide',
    chest: { x: 50, y: 273 },
    trigger: { x: 47, y: 271 },
    vigil: 'fixture.sec_ww_cellar_vigil',
    flag: 'secret.ww_cellar',
  },
];
