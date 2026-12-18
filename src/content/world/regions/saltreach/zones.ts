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
 * their rosters (section 3) are below (POW-M8-06). Port Brine, the harbor, the Shrieking Stacks, the
 * Wyrmstair and the open sea are not zones: the sea's creatures have their own spawners (POW-M8-05).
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

/** The spawn zone of each sketch letter (section 3), with its roster. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  E: { id: 'dunes', roster: 'roster.sr_dunes' },
  d: { id: 'dunes', roster: 'roster.sr_dunes' },
  s: { id: 'salt_pans', roster: 'roster.sr_salt_pans' },
  f: { id: 'farms', roster: 'roster.sr_farms' },
  F: { id: 'farms', roster: 'roster.sr_farms' },
  b: { id: 'farms', roster: 'roster.sr_farms' },
  t: { id: 'flats', roster: 'roster.sr_flats' },
  h: { id: 'heath', roster: 'roster.sr_heath' },
  k: { id: 'cliff_top', roster: 'roster.sr_cliff_top' },
  c: { id: 'cliff_top', roster: 'roster.sr_cliff_top' },
  G: { id: 'cliff_top', roster: 'roster.sr_cliff_top' },
  L: { id: 'islands', roster: 'roster.sr_islands' },
  T: { id: 'islands', roster: 'roster.sr_islands' },
  W: { id: 'islands', roster: 'roster.sr_islands' },
  g: { id: 'islands', roster: 'roster.sr_islands' },
};
