/**
 * Frostspine's chunk sketch (regions/06-frostspine section 2), one letter a chunk, 12 x 12.
 *
 * ^ cliffs (a true wall), # the world's edge, H Highhearth (3 x 3 chunks, x 5 to 7, y 5 to 7), r the
 * Lantern Road, p the high pasture, f the cloud pines, S Snowline, L Base Camp, t the glacier, T the
 * Blue Stair, v avalanche valley, V Undersnow, g the broken crags, G the Thousand Steps, c the
 * Ledgewalk, C Bell Court, s the snowfields, w the White, B the frozen beacon, i the summit slopes,
 * I the summit, P the Pilgrims' Way and, three rows south of it,
 * the mule track to the Crown, and 1 to 3 where the ways in come out (the Highgate yard, the
 * ice chimney's top, the deep rail mouth).
 */
export const CHUNKS: readonly string[] = [
  '############',
  '#wwiiiwwww^^',
  '#wwiIiwwBww^',
  '^ggiiisssww^',
  '^gGgrrrsscc^',
  'PrrrrHHHrrC^',
  '^tttrHHHrcc^',
  '^tTtrHHHrvv^',
  'PttfrrrrrvV^',
  '^ffffLrppvv^',
  '^^fSffrpp^^^',
  '^^3^^1r2^^^^',
];

/** The spawn zone of each sketch letter (section 3), with its roster. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  p: { id: 'high_pasture', roster: 'roster.fs_pasture' },
  '2': { id: 'high_pasture', roster: 'roster.fs_pasture' },
  f: { id: 'cloud_pines', roster: 'roster.fs_pines' },
  S: { id: 'cloud_pines', roster: 'roster.fs_pines' },
  '3': { id: 'cloud_pines', roster: 'roster.fs_pines' },
  t: { id: 'glacier', roster: 'roster.fs_glacier' },
  T: { id: 'glacier', roster: 'roster.fs_glacier' },
  v: { id: 'avalanche_valley', roster: 'roster.fs_valley' },
  V: { id: 'avalanche_valley', roster: 'roster.fs_valley' },
  s: { id: 'snowfields', roster: 'roster.fs_valley' },
  g: { id: 'broken_crags', roster: 'roster.fs_crags' },
  G: { id: 'broken_crags', roster: 'roster.fs_crags' },
  c: { id: 'ledgewalk', roster: 'roster.fs_crags' },
  C: { id: 'ledgewalk', roster: 'roster.fs_crags' },
  w: { id: 'the_white', roster: 'roster.fs_white' },
  B: { id: 'the_white', roster: 'roster.fs_white' },
  i: { id: 'summit_slopes', roster: 'roster.fs_white' },
  I: { id: 'summit_slopes', roster: 'roster.fs_white' },
};
