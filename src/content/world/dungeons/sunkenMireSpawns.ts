/**
 * The kinds of spawner Sunken Mire's dungeon rooms place (POW-M9-03 part A): `spawner.smd_<name>`
 * holds one creature on its tile, `<name>` being the creature's id without its `creature.`. The
 * Quiet Rows' and mini-dungeon 11's Sentries each walk a round of their own (`SM_ROUND_SPAWNS`).
 * The pack makes the spawners (`regions/sunken_mire/dungeonSpawners`).
 */
export const SM_DUNGEON_SPAWNS: readonly string[] = [
  'smd_vat_slime',
  'smd_peatman',
  'smd_reed_mantis',
  'smd_rot_toad',
  'smd_blackleech',
  'smd_snapback',
  'smd_bog_adder',
  'smd_pale_diver',
  'smd_hexcap',
];

/** Row Sentries on a round: the spawner, and the round it walks (`content/world/rounds`). */
export const SM_ROUND_SPAWNS: readonly { kind: string; round: string }[] = [...'abcdefgh'].map(
  (k) => ({ kind: `spawner.sm_round_${k}`, round: `round.${k}` }),
);

/** Each dungeon boss's spawner in its arena. */
export const SM_BOSS_SPAWNS: readonly string[] = [
  'spawner.st_old_proof',
  'spawner.bc_peat_judge',
  'spawner.qr_sexton',
  'spawner.wr_grey_heron',
];
