import { SM_YARD_AT } from '../../../pois/sunkenMireSecrets';
import type { SecretDef } from '../../../pois/types';
import { SM_YARD } from '../../../world/stamps/sunkenMirePois';

/**
 * Sunken Mire's secrets in the open (POW-M9-03 part B, regions/05-sunken-mire section 13). Each is a
 * chest that stays shut, or out of reach, until a condition is met. Their fixtures are in
 * `content/pois/sunkenMireSecrets.ts`. Nothing in the game names them.
 */
export const SM_REGION_SECRETS: readonly SecretDef[] = [
  // Under the town: a pocket of air among the stilts, by a hole in the boards.
  { id: 'sm_air_pocket', how: 'skill', skill: 'skill.athletics', chest: { x: 131, y: 182 } },
  // The frog-keeper's choir: a song at Performance 50, at dusk.
  {
    id: 'sm_frog_choir',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 226, y: 260 },
    trigger: { x: 222, y: 264 },
    vigil: 'fixture.sec_sm_frog_choir_vigil',
    flag: 'secret.sm_choir',
  },
  // Morwen's locked book: a mark she has not seen.
  { id: 'sm_locked_book', how: 'item', chest: { x: 136, y: 140 }, flag: 'secret.sm_book' },
  // The dry circle's middle, in a storm.
  {
    id: 'sm_dry_circle',
    how: 'vigil',
    chest: { x: 166, y: 334 },
    trigger: { x: 161, y: 331 },
    vigil: 'fixture.sec_sm_dry_circle_vigil',
    flag: 'secret.sm_dry_circle',
  },
  // The counting floor: its four plates in the right order.
  {
    id: 'sm_counting_floor',
    how: 'puzzle',
    chest: { x: SM_YARD_AT.x + SM_YARD.chest.x, y: SM_YARD_AT.y + SM_YARD.chest.y },
  },
  // The culvert's side room, at Delving 50.
  {
    id: 'sm_culvert_room',
    how: 'skill',
    skill: 'skill.delving',
    chest: { x: 193, y: 47 },
    trigger: { x: 190, y: 44 },
    vigil: 'fixture.sec_sm_culvert_vigil',
    flag: 'secret.sm_culvert',
  },
];
