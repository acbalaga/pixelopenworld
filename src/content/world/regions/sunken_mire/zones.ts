/**
 * Sunken Mire's chunk sketch (regions/05-sunken-mire section 2), one letter a chunk, 12 x 12.
 *
 * ^ cliffs (a true wall), P the Weir, w the Weir pools, u the straight ruins, V the Quiet Rows,
 * a the alder swamp, B the drowned bell tower, d the drowned wood, e the eel shallows, r the
 * Duckwalk, S Stiltwater (3 x 3 chunks, x 4 to 6, y 4 to 6), k the peat fields, K Peatcut, h the
 * lantern reeds, H Lowlight, q the quaking bog, Q the Bog Court, t the Still marsh, T the Still,
 * L Halfway House, x the Last Posts, # the Grey Bank (the world's edge), ~ open sea, and 1 to 3
 * where the ways in come out (the causeway, the Reedwalk, the boat).
 */
export const CHUNKS: readonly string[] = [
  '^^^^^P^^^^^^',
  '^uuuwwwaa^^^',
  '#uVuwwwaBae^',
  '#uuurrrrrre1',
  '#kkrSSSddee2',
  '#KkrSSSddde~',
  '#kkrSSSrdd~~',
  '#qqrrrrrHr~~',
  '#qQqtttrhh3~',
  '#xqqtTtLh~~~',
  '#xxxttt~~~~~',
  '#####~~~~~~~',
];

/** The spawn zone of each sketch letter (section 3), with its roster. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  e: { id: 'eel_shallows', roster: 'roster.sm_shallows' },
  h: { id: 'lantern_reeds', roster: 'roster.sm_shallows' },
  H: { id: 'lantern_reeds', roster: 'roster.sm_shallows' },
  '1': { id: 'eel_shallows', roster: 'roster.sm_shallows' },
  '2': { id: 'eel_shallows', roster: 'roster.sm_shallows' },
  '3': { id: 'lantern_reeds', roster: 'roster.sm_shallows' },
  d: { id: 'drowned_wood', roster: 'roster.sm_drowned_wood' },
  a: { id: 'alder_swamp', roster: 'roster.sm_drowned_wood' },
  B: { id: 'alder_swamp', roster: 'roster.sm_drowned_wood' },
  k: { id: 'peat_fields', roster: 'roster.sm_peat_fields' },
  K: { id: 'peat_fields', roster: 'roster.sm_peat_fields' },
  t: { id: 'still_marsh', roster: 'roster.sm_still_marsh' },
  T: { id: 'still_marsh', roster: 'roster.sm_still_marsh' },
  q: { id: 'quaking_bog', roster: 'roster.sm_quaking_bog' },
  Q: { id: 'quaking_bog', roster: 'roster.sm_quaking_bog' },
  x: { id: 'last_posts', roster: 'roster.sm_quaking_bog' },
  u: { id: 'straight_ruins', roster: 'roster.sm_straight_ruins' },
  V: { id: 'straight_ruins', roster: 'roster.sm_straight_ruins' },
  w: { id: 'weir_pools', roster: 'roster.sm_weir_pools' },
};
