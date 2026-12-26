/**
 * The Glass Desert's chunk sketch (regions/07-glass-desert), one letter a chunk, 12 x 12.
 *
 * ^ red cliffs (a true wall), # the world's edge, 1 to 3 the wells Mirage stands at in turn, r the
 * Drover's Line, d dunes, o the oasis, g the glass flats, G the Burning Glass, b the buried city, B
 * the House of Rules, s the salt pan, S the Hourglass, k the red canyons, K the Folded Map's hall, h
 * the shade cliffs, H Lantern Steps, P the Mirror Stair and, under it, the ledge the caravans took to the Crown, and W the way in from the Weir.
 */
export const CHUNKS: readonly string[] = [
  '############',
  '#ddkkkdddgg^',
  '#dKkkkddgGg^',
  '#ddkkk3dggg^',
  '#sddrrrddggP',
  '#SsdrbbbdggP',
  '#ssdrbBbddh^',
  '#sddrbbbdhH^',
  '#dd2rrrrrhh^',
  '#ddddoddddh^',
  '#^ddo1oddd^^',
  '^^^^^W^^^^^^',
];

const zone = (id: string, roster: string): { id: string; roster: string } => ({
  id,
  roster: `roster.gd_${roster}`,
});

/** The spawn zone of each sketch letter, with its roster. The road, the wells and the ways in have none. */
export const ZONE_OF: Readonly<Record<string, { id: string; roster: string }>> = {
  d: zone('dunes', 'dunes'),
  o: zone('oasis', 'oasis'),
  s: zone('salt_pan', 'salt'),
  S: zone('salt_pan', 'salt'),
  k: zone('red_canyons', 'canyon'),
  K: zone('red_canyons', 'canyon'),
  g: zone('glass_flats', 'glass'),
  G: zone('glass_flats', 'glass'),
  b: zone('buried_city', 'city'),
  B: zone('buried_city', 'city'),
  h: zone('shade_cliffs', 'cliffs'),
  H: zone('shade_cliffs', 'cliffs'),
};
