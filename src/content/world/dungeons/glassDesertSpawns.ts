/**
 * The kinds of spawner the Glass Desert's dungeon rooms place (POW-M9-07 part A): `spawner.gdd_<name>`
 * holds one creature on its tile, `<name>` being the creature's id without its `creature.`. The pack makes
 * the spawners (`regions/glass_desert/dungeonSpawners`).
 */
export const GD_DUNGEON_SPAWNS: readonly string[] = [
  'gdd_glass_sentry',
  'gdd_ink_blot',
  'gdd_dust_clerk',
  'gdd_antlion',
  'gdd_salt_golem',
  'gdd_moon_jackal',
  'gdd_cinder_vulture',
  'gdd_mirrorfly',
  'gdd_glass_scorpion',
];

/** Each dungeon boss's spawner in its arena. */
export const GD_BOSS_SPAWNS: readonly string[] = [
  'spawner.bg_lens',
  'spawner.hr_recorder',
  'spawner.hg7_grinder',
  'spawner.ms_noon_lion',
];
