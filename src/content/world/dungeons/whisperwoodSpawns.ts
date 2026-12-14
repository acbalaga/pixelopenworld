/**
 * The kinds of spawner Whisperwood's dungeon rooms place (POW-M8-03 part B): `spawner.wdg_<name>`
 * holds one creature on its tile, `spawner.wdgp_<name>` a pack of three. `<name>` is the creature
 * id without its `creature.`. Kept here, out of the region's pack, so the region's supply list can
 * name them. The pack makes the spawners (`regions/whisperwood/dungeonSpawners`).
 */
export const WW_DUNGEON_SPAWNS: readonly string[] = [
  'wdg_barkback_beetle',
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
  'wdgp_driftgull',
  'wdgp_hush_bat',
  'wdgp_sinkfly',
  'wdgp_sporeling',
];

/** Each dungeon boss's spawner in its arena. */
export const WW_BOSS_SPAWNS: readonly string[] = [
  'spawner.wd_mothwife',
  'spawner.sp_gloom',
  'spawner.ho_talon',
  'spawner.gc_stag',
];
