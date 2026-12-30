/**
 * The kinds of spawner Ironvale's dungeon rooms place (POW-M8-08 part B1): `spawner.ivd_<name>`
 * holds one creature on its tile, and `spawner.ivr_<name>` holds one that rides the cart on the
 * track it stands on from the moment it is made (the Switchyard's riders), and `spawner.ivu_<name>`
 * one that moves only while no one looks at it (the Stone Sentinels, part B2c). `<name>` is the creature
 * id without its `creature.`. The pack makes the spawners (`content/creatures/dungeonSpawners`).
 */
export const IV_DUNGEON_SPAWNS: readonly string[] = [
  'ivd_tunnel_crawler',
  'ivd_deep_shrieker',
  'ivd_tunnel_rat',
  'ivd_soot_bat',
  'ivr_tunnel_rat',
  'ivr_tunnel_crawler',
  // The Forge of Ash (part B2a).
  'ivd_ember_sprite',
  'ivd_furnace_toad',
  // The Highgate (part B2b).
  'ivd_gravel_golem',
  // The mini-dungeons (part B2c). The Stone Sentinels are watching statues.
  'ivd_rock_beetle',
  'ivd_ashhawk',
  'ivd_glowworm_grub',
  'ivd_sulfur_slime',
  'ivd_crag_bear',
  'ivd_scree_snake',
  'ivu_stone_sentinel',
];

/** Each dungeon boss's spawner in its arena. */
export const IV_BOSS_SPAWNS: readonly string[] = [
  'spawner.nn_firedamp',
  'spawner.sy_clatterjaw',
  'spawner.fa_slag_golem',
  'spawner.hg_gatekeeper',
];
