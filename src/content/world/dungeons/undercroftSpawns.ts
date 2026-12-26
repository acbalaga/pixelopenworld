/**
 * The kinds of spawner the Undercroft's rooms place (POW-M9-09): `spawner.ucd_<name>` holds one creature on its
 * tile, `<name>` being the creature's id without its `creature.`. Some are old acquaintances from the lands
 * above. The pack makes the spawners (`regions/undercroft/spawners`).
 */
export const UC_DUNGEON_SPAWNS: readonly string[] = [
  'ucd_wreck_rat',
  'ucd_cave_shrieker',
  'ucd_cellar_cat',
  'ucd_rootling',
  'ucd_tunnel_crawler',
  'ucd_glowworm_grub',
  'ucd_snuffer',
  'ucd_glass_eel',
  'ucd_pale_diver',
  'ucd_lodger',
];

export const UC_BOSS_SPAWNS: readonly string[] = ['spawner.uc_taproot', 'spawner.uc_lanternjaw'];
