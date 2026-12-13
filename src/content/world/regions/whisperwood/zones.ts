/**
 * Whisperwood's chunk sketch (regions/02-whisperwood section 2), one letter a chunk, 12 x 12.
 *
 * ^ cliffs and the Greyfell scarp (a true wall), o old wood, w deep wood, W the Wending's wood,
 * L the Wardens' Lodge, g Glimmerpool (the lake), G the Glimmerpool camp, b Barkhollow woods,
 * B the Barkhollow camp, r the Root Walk round Mossgate, M Mossgate, e the Eaves, h the Hollow Oak,
 * S Spinner's Deep, s the Sinks, P the Greywater Causeway, c the Fern ledge, D Driftwood Cove,
 * d shore, ~ sea, and 1 to 3 where the routes from Dawnmeadow come out (the climb, the Thornwall
 * road, the badger tunnels).
 *
 * The zones and their rosters (section 3) are below (POW-M8-03). Mossgate, the Lodge, the Hollow
 * Oak, Spinner's Deep and the Fern ledge are places, not zones: nothing spawns there from a roster.
 */
export const CHUNKS: readonly string[] = [
  '^^^^^^^^^^^^',
  '^ooLLoowww^^',
  '^ooLooWWwwc^',
  '^oggooWWeec1',
  '^bgGorreeee2',
  '^bBbrMMMeee2',
  '~bbbrMMMhhe3',
  '~ssbrMMMhSee',
  '~PsssroooSe~',
  '~~sssroooo~~',
  '~~~sDddo~~~~',
  '~~~~~~~~~~~~',
];

/** The spawn zone of each sketch letter (section 3), with its roster. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  e: { id: 'eaves', roster: 'roster.ww_eaves' },
  '1': { id: 'eaves', roster: 'roster.ww_eaves' },
  '2': { id: 'eaves', roster: 'roster.ww_eaves' },
  '3': { id: 'eaves', roster: 'roster.ww_eaves' },
  r: { id: 'root_walk', roster: 'roster.ww_root_walk' },
  b: { id: 'barkhollow', roster: 'roster.ww_barkhollow' },
  B: { id: 'barkhollow', roster: 'roster.ww_barkhollow' },
  g: { id: 'glimmerpool', roster: 'roster.ww_glimmerpool' },
  G: { id: 'glimmerpool', roster: 'roster.ww_glimmerpool' },
  o: { id: 'old_wood', roster: 'roster.ww_old_wood' },
  w: { id: 'deep_wood', roster: 'roster.ww_deep_wood' },
  W: { id: 'deep_wood', roster: 'roster.ww_deep_wood' },
  s: { id: 'sinks', roster: 'roster.ww_sinks' },
  P: { id: 'sinks', roster: 'roster.ww_sinks' },
  d: { id: 'shore', roster: 'roster.ww_shore' },
  D: { id: 'shore', roster: 'roster.ww_shore' },
};
