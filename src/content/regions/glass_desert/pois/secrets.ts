import { GD_POTTER_YARD_AT } from '../../../pois/glassDesertSecrets';
import type { SecretDef } from '../../../pois/types';
import { GD_POTTER_YARD } from '../../../pois/yards';

/**
 * The Glass Desert's secrets in the open (POW-M9-07 part B, regions/07-glass-desert). Each is a chest
 * that stays shut, or out of reach, until a condition is met. Their fixtures are in
 * `content/pois/glassDesertSecrets.ts`. Nothing in the game names them.
 */
export const GD_REGION_SECRETS: readonly SecretDef[] = [
  // The broken sundial: at noon.
  {
    id: 'gd_sundial',
    how: 'noon',
    chest: { x: 106, y: 178 },
    trigger: { x: 104, y: 178 },
    vigil: 'fixture.sec_gd_sundial_vigil',
    flag: 'secret.gd_sundial',
  },
  // The door with no house: Deciphering 60.
  {
    id: 'gd_lone_door',
    how: 'skill',
    skill: 'skill.deciphering',
    chest: { x: 60, y: 284 },
    trigger: { x: 58, y: 285 },
    vigil: 'fixture.sec_gd_lone_door_vigil',
    flag: 'secret.gd_door',
  },
  // The potter's yard: a Fine bowl of stew.
  {
    id: 'gd_potter_yard',
    how: 'item',
    skill: 'skill.cooking',
    chest: {
      x: GD_POTTER_YARD_AT.x + GD_POTTER_YARD.chest.x,
      y: GD_POTTER_YARD_AT.y + GD_POTTER_YARD.chest.y,
    },
  },
  // The chair in the dunes, through a sandstorm.
  {
    id: 'gd_storm_chair',
    how: 'vigil',
    chest: { x: 264, y: 251 },
    trigger: { x: 262, y: 251 },
    vigil: 'fixture.sec_gd_storm_chair_vigil',
    flag: 'secret.gd_storm_chair',
  },
  // The glass shrine: Enchanting 55.
  {
    id: 'gd_glass_shrine',
    how: 'skill',
    skill: 'skill.enchanting',
    chest: { x: 300, y: 177 },
    trigger: { x: 298, y: 177 },
    vigil: 'fixture.sec_gd_glass_shrine_vigil',
    flag: 'secret.gd_glass_shrine',
  },
  // The ringing glasses: Performance 60.
  {
    id: 'gd_glasses_tune',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 332, y: 181 },
    trigger: { x: 330, y: 181 },
    vigil: 'fixture.sec_gd_glasses_tune_vigil',
    flag: 'secret.gd_tune',
  },
];
