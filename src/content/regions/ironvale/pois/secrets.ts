import type { SecretDef } from '../../../pois/types';
import { IV_ENGINEER_AT, IV_GORGE_AT, IV_PIT_AT } from '../../../pois/ironvaleSecrets';
import { IV_YARD } from '../../../world/stamps/ironvalePois';

/**
 * Ironvale's secrets in the open (POW-M8-08 part C2, regions/04-ironvale section 13). Each is a
 * chest that stays shut until a condition is met: three wake to a skill at a vigil, one waits
 * behind the retired engineer's door, one behind the gate of the rail turntable's pit, and one
 * behind the gorge door. Their
 * fixtures are in `content/pois/ironvaleSecrets.ts`. The gorge door opens with the key from the
 * Switchyard's lost terminus.
 */
export const IV_REGION_SECRETS: readonly SecretDef[] = [
  // The steam organ's hidden pipe: its tune played at Performance 30.
  {
    id: 'iv_steam_organ',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 346, y: 150 },
    trigger: { x: 344, y: 152 },
    vigil: 'fixture.sec_iv_steam_organ_vigil',
    flag: 'secret.iv_organ',
  },
  // The face in the vein, mined at Mining 40 without breaking it.
  {
    id: 'iv_face_vein',
    how: 'skill',
    skill: 'skill.mining',
    chest: { x: 50, y: 170 },
    trigger: { x: 48, y: 172 },
    vigil: 'fixture.sec_iv_face_vein_vigil',
    flag: 'secret.iv_face',
  },
  // The engineer's workshop: bring him good brass and he lets you in.
  {
    id: 'iv_engineer_workshop',
    how: 'item',
    chest: { x: IV_ENGINEER_AT.x + IV_YARD.chest.x, y: IV_ENGINEER_AT.y + IV_YARD.chest.y },
  },
  // The prospector's best spot: followed at dawn without being seen.
  {
    id: 'iv_prospector_spot',
    how: 'skill',
    skill: 'skill.stealth',
    chest: { x: 82, y: 248 },
    trigger: { x: 80, y: 248 },
    vigil: 'fixture.sec_iv_prospector_spot_vigil',
    flag: 'secret.iv_prospector',
  },
  // The rail turntable's pit: the four tracks turned in the canteen bells' order.
  {
    id: 'iv_turntable_pit',
    how: 'puzzle',
    chest: { x: IV_PIT_AT.x + IV_YARD.chest.x, y: IV_PIT_AT.y + IV_YARD.chest.y },
  },
  // The gorge door: the key from the Switchyard's lost terminus opens it.
  {
    id: 'iv_gorge_door',
    how: 'item',
    chest: { x: IV_GORGE_AT.x + IV_YARD.chest.x, y: IV_GORGE_AT.y + IV_YARD.chest.y },
  },
];
