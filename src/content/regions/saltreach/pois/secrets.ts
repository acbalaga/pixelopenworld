import type { SecretDef } from '../../../pois/types';

/**
 * Saltreach's six secrets in the open (POW-M8-06 part C2c, regions/03 section 13). Each is a chest
 * that stays shut until a condition is met; four wake to a skill at a vigil and one to the
 * week's lowest tide. Their chests, vigils and the captain's door are world fixtures
 * (`content/pois/saltreachSecrets.ts`). The four return-visit secrets are in the dungeons.
 */
export const SR_REGION_SECRETS: readonly SecretDef[] = [
  {
    id: 'sr_stack_bells',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 263, y: 112 },
    trigger: { x: 268, y: 108 },
    vigil: 'fixture.sec_sr_stack_bells_vigil',
    flag: 'secret.sr_bells',
  },
  {
    id: 'sr_tide_door',
    how: 'vigil',
    chest: { x: 214, y: 237 },
    trigger: { x: 212, y: 240 },
    vigil: 'fixture.sec_sr_tide_door_vigil',
    flag: 'secret.sr_tide_door',
  },
  // Behind the retired captain's door (`SR_CAPTAIN_AT`), shut till he is brought a fish pie.
  { id: 'sr_captain_chart', how: 'item', chest: { x: 121, y: 169 } },
  {
    id: 'sr_twins_cove',
    how: 'skill',
    skill: 'skill.cartography',
    chest: { x: 341, y: 150 },
    trigger: { x: 338, y: 152 },
    vigil: 'fixture.sec_sr_twins_cove_vigil',
    flag: 'secret.sr_cove',
  },
  {
    id: 'sr_crystal_room',
    how: 'skill',
    skill: 'skill.mining',
    chest: { x: 54, y: 177 },
    trigger: { x: 58, y: 180 },
    vigil: 'fixture.sec_sr_crystal_room_vigil',
    flag: 'secret.sr_crystal',
  },
  {
    id: 'sr_old_floor',
    how: 'skill',
    skill: 'skill.bartering',
    chest: { x: 164, y: 180 },
    trigger: { x: 188, y: 172 },
    vigil: 'fixture.sec_sr_old_floor_vigil',
    flag: 'secret.sr_old_floor',
  },
];
