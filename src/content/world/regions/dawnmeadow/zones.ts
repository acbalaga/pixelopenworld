/*
 * Dawnmeadow's map sketch and spawn zones (POW-M4-04, regions/01-dawnmeadow). Apart from the spec
 * so the game can ask which zone a tile is in without loading the bake input (POW-M8-00).
 */

/** The map sketch: one letter per chunk (regions/01 section 2). */
export const CHUNKS = [
  '^^^^^^^^^^^^',
  'CCCssSssr^^^',
  'CCcsssssrm^^',
  'FFcdddsrMmm~',
  'TFFddhhrmmmE',
  'TFFdhHHrmmmE',
  'TFddhHHrmmRE',
  'FFdddhhrrRRE',
  'FdddddddrRR~',
  '~ddddddrRR~~',
  '~~dd~~~RR~~~',
  '~~~~~~~~~~~~',
];

/**
 * Spawn zones by sketch letter (regions/01 section 3). Settlements (H, M, S), the river, the pass,
 * the coast road, the cliffs and the sea have none.
 */
export const ZONE_OF: Record<string, { id: string; roster: string }> = {
  h: { id: 'commons', roster: 'roster.dm_commons' },
  m: { id: 'millbrook_fields', roster: 'roster.dm_millbrook_fields' },
  d: { id: 'hollow_downs', roster: 'roster.dm_hollow_downs' },
  R: { id: 'reedmouth', roster: 'roster.dm_reedmouth' },
  s: { id: 'stonecrop', roster: 'roster.dm_stonecrop' },
  F: { id: 'fernside', roster: 'roster.dm_fernside' },
  C: { id: 'cairnmoor', roster: 'roster.dm_cairnmoor' },
  c: { id: 'cairnmoor', roster: 'roster.dm_cairnmoor' },
};

/** Each spawn zone's roster, by zone id (POW-M7-06: Patrol fights a zone's roster). */
export const ZONE_ROSTERS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.values(ZONE_OF).map((z) => [z.id, z.roster]),
);

/** The spawn zone id (`cairnmoor`, `stonecrop`, ...) the region tile (tx, ty) falls in, or null (POW-M6-06: the moor and the crags). */
export function zoneIdAtTile(tx: number, ty: number): string | null {
  const row = CHUNKS[Math.floor(ty / 32)];
  const letter = row?.[Math.floor(tx / 32)];
  return (letter && ZONE_OF[letter]?.id) || null;
}
