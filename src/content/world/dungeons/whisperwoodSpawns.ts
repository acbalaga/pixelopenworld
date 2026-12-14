/**
 * The kinds of spawner Whisperwood's dungeon rooms place (POW-M8-03 part B): `spawner.wdg_<name>`
 * holds one creature on its tile. A room's group is two or three of them a few tiles apart. `<name>`
 * is the creature id without its `creature.`. Kept here, out of the region's pack, so the region's supply list can
 * name them. The pack makes the spawners (`regions/whisperwood/dungeonSpawners`).
 */
export const WW_DUNGEON_SPAWNS: readonly string[] = [
  'wdg_barkback_beetle',
  'wdg_driftgull',
  'wdg_hush_bat',
  'wdg_sinkfly',
  'wdg_sporeling',
  'wdg_fog_wolf',
  'wdg_fogcap',
  'wdg_gloom_spider',
  'wdg_hollow_owl',
  'wdg_mire_toad',
  'wdg_moss_deer',
  'wdg_nutcache_squirrel',
  'wdg_pale_crayfish',
  'wdg_root_weasel',
  'wdg_rootling',
];

/** Each dungeon boss's spawner in its arena. */
export const WW_BOSS_SPAWNS: readonly string[] = [
  'spawner.wd_mothwife',
  'spawner.sp_gloom',
  'spawner.ho_talon',
  'spawner.gc_stag',
];
