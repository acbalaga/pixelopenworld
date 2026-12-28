/**
 * The Crown's chunk sketch (POW-M9-08, regions/08-the-crown), one letter a chunk, 12 x 12.
 *
 * ^ the scarp (a true wall), d open sky, s the storm rim, t the hanging terraces, w the crownwood, r
 * the King's Road, c the Cold Forge's square, g the gilded halls, o the outer courts, u the lower
 * streets, G and F the ways in from the Glass Desert and Frostspine, L the caravan ledge, M the mule
 * track, and I the back of Ironvale's iron door.
 */
export const CHUNKS: readonly string[] = [
  '^^^^ddddd^^^',
  '^sssdddddss^',
  '^sssdddddss^',
  '^ssdddddddw^',
  '^ttddddddrrF',
  '^tttdddddrw^',
  'Grrrrccrrrw^',
  '^ttrgccgrwwM',
  '^toorccroww^',
  'Looorrrroow^',
  '^uuoooooouuI',
  '^^^^^^^^^^^^',
];

const zone = (id: string, roster: string): { id: string; roster: string } => ({
  id,
  roster: `roster.cr_${roster}`,
});

/** The spawn zone of each sketch letter, with its roster. The camp and the ways in have none. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  s: zone('storm_rim', 'rim'),
  t: zone('terraces', 'terraces'),
  w: zone('crownwood', 'wood'),
  o: zone('courts', 'courts'),
  g: zone('gilded_halls', 'courts'),
  u: zone('lower_streets', 'courts'),
  r: zone('verge', 'verge'),
};

/** Strips of the land's edge over the drift, where its creatures come ashore. They win over the chunks. */
export const DRIFT_RIM: readonly { id: string; x0: number; y0: number; x1: number; y1: number }[] =
  [
    { id: 'drift_rim_nw', x0: 98, y0: 34, x1: 127, y1: 92 },
    { id: 'drift_rim_w', x0: 66, y0: 100, x1: 95, y1: 156 },
    { id: 'drift_rim_ne', x0: 288, y0: 34, x1: 316, y1: 92 },
  ];
