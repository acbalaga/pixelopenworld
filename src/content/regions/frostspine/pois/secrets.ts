import { FS_CARVER_YARD_AT, FS_ICE_ROOM_AT } from '../../../pois/frostspineSecrets';
import { FS_ICE_DOOR_FLAG } from '../../../world/dungeons/blueStair';
import type { SecretDef } from '../../../pois/types';
import { FS_CARVER_YARD, FS_ICE_ROOM } from '../../../world/stamps/frostspinePois';

/**
 * Frostspine's secrets in the open (POW-M9-05 part B, regions/06-frostspine section 13). Each is a
 * chest that stays shut, or out of reach, until a condition is met. Their fixtures are in
 * `content/pois/frostspineSecrets.ts`. Nothing in the game names them.
 */
export const FS_REGION_SECRETS: readonly SecretDef[] = [
  // The spring behind the frozen falls: at noon, while it thaws.
  {
    id: 'fs_frozen_falls',
    how: 'noon',
    chest: { x: 120, y: 105 },
    trigger: { x: 120, y: 107 },
    vigil: 'fixture.sec_fs_falls_vigil',
    flag: 'secret.fs_falls',
  },
  // The echo wall's answer: a song at Performance 50.
  {
    id: 'fs_echo_answer',
    how: 'skill',
    skill: 'skill.performance',
    chest: { x: 47, y: 73 },
    trigger: { x: 44, y: 72 },
    vigil: 'fixture.sec_fs_echo_vigil',
    flag: 'secret.fs_echo',
  },
  // The ice carver's back room: a Fine carving.
  {
    id: 'fs_carver_room',
    how: 'item',
    skill: 'skill.woodworking',
    chest: {
      x: FS_CARVER_YARD_AT.x + FS_CARVER_YARD.chest.x,
      y: FS_CARVER_YARD_AT.y + FS_CARVER_YARD.chest.y,
    },
  },
  // The door in the glacier: melted from the inside, by way of the Blue Stair.
  {
    id: 'fs_ice_door',
    how: 'puzzle',
    chest: { x: FS_ICE_ROOM_AT.x + FS_ICE_ROOM.chest.x, y: FS_ICE_ROOM_AT.y + FS_ICE_ROOM.chest.y },
    flag: FS_ICE_DOOR_FLAG,
  },
  // Where the footprints stop: up, at Athletics 60.
  {
    id: 'fs_last_step',
    how: 'skill',
    skill: 'skill.athletics',
    chest: { x: 200, y: 67 },
    trigger: { x: 202, y: 68 },
    vigil: 'fixture.sec_fs_last_step_vigil',
    flag: 'secret.fs_last_step',
  },
  // The warm stone, through a blizzard.
  {
    id: 'fs_warm_stone',
    how: 'vigil',
    chest: { x: 136, y: 265 },
    trigger: { x: 133, y: 264 },
    vigil: 'fixture.sec_fs_warm_stone_vigil',
    flag: 'secret.fs_warm_stone',
  },
];
