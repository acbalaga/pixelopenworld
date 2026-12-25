/**
 * The kinds of spawner Frostspine's dungeon rooms place (POW-M9-05 part A): `spawner.fsd_<name>` holds
 * one creature on its tile, `<name>` being the creature's id without its `creature.`. The pack makes
 * the spawners (`regions/frostspine/dungeonSpawners`).
 */
export const FS_DUNGEON_SPAWNS: readonly string[] = [
  'fsd_glacier_crab',
  'fsd_ice_sprite',
  'fsd_cold_candle',
  'fsd_frozen_pilgrim',
  'fsd_cairnling',
  'fsd_snow_leopard',
  'fsd_pine_marten',
  'fsd_snow_ape',
  'fsd_drop_icicle',
];

/** Each dungeon boss's spawner in its arena. */
export const FS_BOSS_SPAWNS: readonly string[] = [
  'spawner.bs_shardback',
  'spawner.us_hearthless',
  'spawner.ts_ram_king',
  'spawner.pw_whitemane',
];
