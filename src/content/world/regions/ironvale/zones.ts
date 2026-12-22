/**
 * Ironvale's chunk sketch (regions/04-ironvale section 2), one letter a chunk, 12 x 12.
 *
 * ^ peaks and scarps (true walls but for P), P the Highgate pass, p the high pass approach, f the
 * Fells, O Oathhold, x the old works, q quarries, Q the Quarry Cut, m mine heads, N Number Nine, K
 * Copperbottom, w hot springs, C Cinderwell, F the Forge of Ash, A Anvil Rest (3 x 3 chunks, x 4 to
 * 6, y 4 to 6), r rail yards, S the Switchyard, g the gorge, l lower hills, 1 the top of the
 * Wyrmstair.
 *
 * Anvil Rest is drawn on the chunks x 4 to 6, y 4 to 6, so its footprint is whole chunks: a few of
 * the sketch's A and r cells sit one cell off (the region doc says "chunks, rough"). The spawn zones
 * and their rosters (section 3) are below (POW-M8-08 part A). Anvil Rest, the Switchyard, the
 * dungeons' chunks, the peaks and the pass are not zones.
 */
export const CHUNKS: readonly string[] = [
  '^^^^^P^^^^^^',
  '^xxffppffOf^',
  '^xqqffpffff^',
  '^qqQmmfwwCF^',
  '^qmmAAArwww^',
  '^mNmAAArrrf^',
  '^mmKAAArSrf^',
  '^gmmrrrrrff^',
  '^ggllllllff^',
  '^^glllllll^^',
  '^^^llllll^^^',
  '^^^^^^1^^^^^',
];

/** The spawn zone of each sketch letter (section 3), with its roster. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  l: { id: 'lower_hills', roster: 'roster.iv_lower_hills' },
  '1': { id: 'lower_hills', roster: 'roster.iv_lower_hills' },
  r: { id: 'rail_yards', roster: 'roster.iv_rail_yards' },
  m: { id: 'mine_heads', roster: 'roster.iv_mine_heads' },
  K: { id: 'mine_heads', roster: 'roster.iv_mine_heads' },
  N: { id: 'mine_heads', roster: 'roster.iv_mine_heads' },
  q: { id: 'quarries', roster: 'roster.iv_quarries' },
  Q: { id: 'quarries', roster: 'roster.iv_quarries' },
  w: { id: 'hot_springs', roster: 'roster.iv_hot_springs' },
  C: { id: 'hot_springs', roster: 'roster.iv_hot_springs' },
  F: { id: 'hot_springs', roster: 'roster.iv_hot_springs' },
  f: { id: 'fells', roster: 'roster.iv_fells' },
  O: { id: 'fells', roster: 'roster.iv_fells' },
  x: { id: 'old_works', roster: 'roster.iv_old_works' },
  g: { id: 'old_works', roster: 'roster.iv_old_works' },
  p: { id: 'high_pass', roster: 'roster.iv_high_pass' },
};
