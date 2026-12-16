/**
 * Saltreach's chunk sketch (regions/03-saltreach section 2), one letter a chunk, 12 x 12.
 *
 * ^ foothill cliffs (a true wall but for P), P the Wyrmstair pass, h heath, k cliff top, G
 * Gullrock, c cliffs and sea stacks, S the Shrieking Stacks, f Brinefield farms, F Brinefield,
 * b town fields, B Port Brine (3 x 3 chunks, x 4 to 6, y 3 to 5), H the harbor (piers over the
 * sea), s salt pans, d dunes, t tide flats, L Lampwick Isle, T the Twins, W Wreck Isle, g Gannet
 * Rock, E the coast road from Dawnmeadow, ~ sea.
 *
 * Port Brine is drawn on the chunks x 4 to 6 so its footprint is whole chunks: the sketch's B and H
 * cells sit one cell off in rows 3 to 5 (the region doc says "chunks, rough"). The spawn zones and
 * their rosters (section 3) come with POW-M8-06: nothing spawns here yet.
 */
export const CHUNKS: readonly string[] = [
  '^^^^^^P^^^^^',
  '^hhkkkkGk^~~',
  'hhffkkccc~~~',
  'hfFfBBBbS~~~',
  'EffsBBBH~~T~',
  'EsssBBBH~~~~',
  'Eddsstt~~W~~',
  'EdddttL~~~~~',
  '~dd~~~~~g~~~',
  '~~~~~~~~~~~~',
  '~~~~~~~~~~~~',
  '~~~~~~~~~~~~',
];
