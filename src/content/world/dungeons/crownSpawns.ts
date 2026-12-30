/**
 * The kinds of spawner the Crown's dungeon rooms place (POW-M9-08 part B): `spawner.crd_<name>` holds one
 * creature on its tile, `<name>` being the creature's id without its `creature.`. The pack makes the
 * spawners (`content/creatures/dungeonSpawners`).
 */
export const CR_DUNGEON_SPAWNS: readonly string[] = [
  'crd_loose_stone',
  'crd_rift_hawk',
  'crd_gargoyle',
  'crd_footman',
  'crd_guest',
  'crd_grapnel',
  'crd_topiary_stag',
  'crd_bark_drake',
  'crd_spark_swarm',
  'crd_lantern_owl',
];

/** Each dungeon boss's spawner in its arena. */
export const CR_BOSS_SPAWNS: readonly string[] = [
  'spawner.kp_gate_stone',
  'spawner.eg_drillmaster',
  'spawner.le_chamberlain',
  'spawner.hs_regent',
];
