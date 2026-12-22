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
 * and their rosters (section 3) come with POW-M8-08.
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
