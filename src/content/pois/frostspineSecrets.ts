import { FS_ICE_DOOR_FLAG } from '../world/dungeons/blueStair';
import type { FixtureDef } from '../world/fixtures';
import { FS_CARVER_YARD, FS_ICE_ROOM } from '../world/stamps/frostspinePois';

/**
 * Frostspine's secrets (POW-M9-05 part B, regions/06-frostspine section 13). The four return-visit
 * secrets are in their dungeons; the region's own six are in its pack
 * (`regions/frostspine/pois/secrets.ts`). Here are the world fixtures those place. None needs a fight.
 */

/** Top left of the ice carver's back room, and of the room in the glacier, in region tiles. */
export const FS_CARVER_YARD_AT = { x: 115, y: 205 } as const;
export const FS_ICE_ROOM_AT = { x: 42, y: 258 } as const;

export const FS_PUZZLE_SITES: readonly { kind: string; x: number; y: number }[] = [
  {
    kind: 'fixture.sec_fs_carver_door',
    x: FS_CARVER_YARD_AT.x + FS_CARVER_YARD.door.x,
    y: FS_CARVER_YARD_AT.y + FS_CARVER_YARD.door.y,
  },
  {
    kind: 'fixture.sec_fs_ice_gate',
    x: FS_ICE_ROOM_AT.x + FS_ICE_ROOM.gap.x,
    y: FS_ICE_ROOM_AT.y + FS_ICE_ROOM.gap.y,
  },
];

const chest = (id: string, loot: NonNullable<FixtureDef['loot']>, flag?: string): FixtureDef => ({
  kind: `fixture.sec_${id}_chest`,
  type: 'chest',
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...(flag ? { needsFlag: flag } : {}),
});

const vigil = (
  kind: string,
  flag: string,
  more: Omit<NonNullable<FixtureDef['secret']>, 'flag' | 'radius'> = {},
  radius = 32,
): FixtureDef => ({ kind, type: 'vigil', secret: { radius, flag, ...more } });

export const FS_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest(
    'fs_frozen_falls',
    { items: [{ item: 'item.elixir_steady', qty: 1 }], coin: 320 },
    'secret.fs_falls',
  ),
  chest(
    'fs_echo_answer',
    { items: [{ item: 'item.moonstone', qty: 1 }], coin: 300 },
    'secret.fs_echo',
  ),
  chest('fs_carver_room', { items: [{ item: 'item.blue_topaz', qty: 2 }], coin: 300 }),
  chest('fs_ice_door', { items: [{ item: 'item.froststeel_ingot', qty: 2 }], coin: 340 }),
  chest(
    'fs_last_step',
    { items: [{ item: 'item.ice_rope', qty: 2 }], coin: 320 },
    'secret.fs_last_step',
  ),
  chest(
    'fs_warm_stone',
    { items: [{ item: 'item.elixir_cold', qty: 1 }], coin: 360 },
    'secret.fs_warm_stone',
  ),
  // For an hour or so at midday the curtain drips, and can be got behind.
  vigil('fixture.sec_fs_falls_vigil', 'secret.fs_falls', { minutes: [17, 21] }),
  // The wall answers a song that is sung well.
  vigil('fixture.sec_fs_echo_vigil', 'secret.fs_echo', {
    need: { skill: 'skill.performance', points: 50 },
  }),
  // Whoever made the prints went up.
  vigil('fixture.sec_fs_last_step_vigil', 'secret.fs_last_step', {
    need: { skill: 'skill.athletics', points: 60 },
  }),
  // Sat beside, and not stirred from, while the sky does its worst.
  vigil(
    'fixture.sec_fs_warm_stone_vigil',
    'secret.fs_warm_stone',
    { weather: 'blizzard', still: 1800 },
    28,
  ),
  // The ice carver opens the back room to someone who brings a carving worth looking at.
  {
    kind: 'fixture.sec_fs_carver_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    shown: { item: 'item.pine_carving', minQ: 1 },
  },
  {
    kind: 'fixture.sec_fs_ice_gate',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    flagGate: FS_ICE_DOOR_FLAG,
  },
];
