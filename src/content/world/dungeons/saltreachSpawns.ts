/**
 * The kinds of spawner Saltreach's dungeon rooms place (POW-M8-06 part B1): `spawner.sdg_<name>`
 * holds one creature on its tile in a dry room, and `spawner.sdw_<name>` the same in a room the
 * tide floods, where it spawns only while the water is out. `<name>` is the creature id without
 * its `creature.`. The pack makes the spawners (`regions/saltreach/dungeonSpawners`).
 */
export const SR_DUNGEON_SPAWNS: readonly string[] = [
  'sdg_saltcrab',
  'sdg_cave_shrieker',
  'sdg_barnacle_brute',
  'sdg_wreck_rat',
  'sdg_drowned_sailor',
  'sdg_gull_raider',
  'sdg_storm_petrel',
  'sdg_razorbeak',
  'sdw_saltcrab',
  'sdw_brine_slug',
  'sdw_coral_crawler',
  'sdw_drowned_sailor',
];

/** Each dungeon boss's spawner in its arena. */
export const SR_BOSS_SPAWNS: readonly string[] = [
  'spawner.tdw_crab',
  'spawner.mr_captain',
  'spawner.sk_queen',
  'spawner.wy_coil',
];
