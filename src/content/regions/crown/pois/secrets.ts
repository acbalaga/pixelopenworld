import { CR_COOK_YARD_AT } from '../../../pois/crownSecrets';
import type { SecretDef } from '../../../pois/types';
import { CR_COOK_YARD } from '../../../pois/yards';

/**
 * The Crown's secrets in the open (POW-M9-08, regions/08-the-crown). Each is a chest that stays shut, or
 * out of reach, until a condition is met. Their fixtures are in `content/pois/crownSecrets.ts`. Nothing
 * in the game names them.
 */
export const CR_REGION_SECRETS: readonly SecretDef[] = [
  // The stair to nowhere: at noon.
  {
    id: 'cr_sun_stair',
    how: 'noon',
    chest: { x: 118, y: 234 },
    trigger: { x: 116, y: 234 },
    vigil: 'fixture.sec_cr_sun_stair_vigil',
    flag: 'secret.cr_sun_stair',
  },
  // The plinth with nothing on it: Stone 60.
  {
    id: 'cr_lone_plinth',
    how: 'skill',
    skill: 'skill.stone',
    chest: { x: 88, y: 232 },
    trigger: { x: 86, y: 232 },
    vigil: 'fixture.sec_cr_lone_plinth_vigil',
    flag: 'secret.cr_lone_plinth',
  },
  // Two rows of armor waiting for somebody: Leadership 60.
  {
    id: 'cr_empty_parade',
    how: 'skill',
    skill: 'skill.leadership',
    chest: { x: 143, y: 294 },
    trigger: { x: 140, y: 293 },
    vigil: 'fixture.sec_cr_empty_parade_vigil',
    flag: 'secret.cr_empty_parade',
  },
  // The last cook's yard: a Fine omelette.
  {
    id: 'cr_cook_yard',
    how: 'item',
    skill: 'skill.cooking',
    chest: {
      x: CR_COOK_YARD_AT.x + CR_COOK_YARD.chest.x,
      y: CR_COOK_YARD_AT.y + CR_COOK_YARD.chest.y,
    },
  },
  // The four weather vanes, through a storm.
  {
    id: 'cr_weather_vanes',
    how: 'vigil',
    chest: { x: 103, y: 46 },
    trigger: { x: 103, y: 43 },
    vigil: 'fixture.sec_cr_weather_vanes_vigil',
    flag: 'secret.cr_weather_vanes',
  },
  // The kennel with a gilt lock: Taming 60.
  {
    id: 'cr_locked_kennel',
    how: 'skill',
    skill: 'skill.taming',
    chest: { x: 288, y: 233 },
    trigger: { x: 286, y: 232 },
    vigil: 'fixture.sec_cr_locked_kennel_vigil',
    flag: 'secret.cr_locked_kennel',
  },
];
