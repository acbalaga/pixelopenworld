/**
 * The kinds of spawner the Undercroft's rooms place (POW-M9-09): `spawner.ucd_<name>` holds one creature on its
 * tile, `<name>` being the creature's id without its `creature.`. Some are old acquaintances from the lands
 * above. The pack makes the spawners (`regions/undercroft/spawners`).
 */
export const UC_DUNGEON_SPAWNS: readonly string[] = [
  'ucd_cellar_rat',
  'ucd_vault_shrieker',
  'ucd_cellar_cat',
  'ucd_rootlet',
  'ucd_root_crawler',
  'ucd_lamp_grub',
  'ucd_snuffer',
  'ucd_glass_eel',
  'ucd_night_porter',
  'ucd_lodger',
  'ucd_filing_swarm',
  'ucd_listener',
  'ucd_chorister',
  'ucd_same_again',
  'ucd_dream',
];

export const UC_BOSS_SPAWNS: readonly string[] = [
  'spawner.uc_taproot',
  'spawner.uc_lanternjaw',
  'spawner.uc_lodestone',
  'spawner.uc_weigher',
  'spawner.uc_sleeper',
];
