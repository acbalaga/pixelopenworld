import type { SecretDef } from '../../../pois/types';

/**
 * Dawnmeadow's secrets in the open world (POW-M4-11, regions/01-dawnmeadow section 13). Each is a
 * chest that stays shut until a condition is met. Their chests, vigils and the bee door are world
 * fixtures (`content/pois/secrets.ts`); these are the secrets themselves, in Dawnmeadow's pack.
 */
export const REGION_SECRETS: readonly SecretDef[] = [
  { id: 'hedge_maze_centre', how: 'patience', chest: { x: 142, y: 128 } },
  {
    id: 'sundial_door',
    how: 'noon',
    chest: { x: 207, y: 239 },
    trigger: { x: 201, y: 239 },
    vigil: 'fixture.sec_sundial_vigil',
    flag: 'secret.sundial',
  },
  {
    id: 'bell_stone',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 109, y: 201 },
    trigger: { x: 107, y: 201 },
    vigil: 'fixture.sec_bell_vigil',
    flag: 'secret.bell_stone',
  },
  {
    id: 'lark_spring_grotto',
    how: 'skill',
    skill: 'skill.athletics',
    chest: { x: 280, y: 47 },
    trigger: { x: 278, y: 45 },
    vigil: 'fixture.sec_lark_vigil',
    flag: 'secret.lark_grotto',
  },
  { id: 'beekeepers_back_garden', how: 'item', chest: { x: 305, y: 140 } },
  {
    id: 'painters_last_canvas',
    how: 'vigil',
    chest: { x: 68, y: 40 },
    trigger: { x: 66, y: 38 },
    vigil: 'fixture.sec_painter_vigil',
    flag: 'secret.painter',
  },
];
