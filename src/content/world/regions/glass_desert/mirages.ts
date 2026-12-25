import type { Placement } from '../types';

/**
 * Where the desert shows what isn't there (POW-M9-06, regions/07 "Rules of the desert"): open ground
 * off the road, by day. Each is gone before anybody can lay a hand on it, and throws no shadow.
 */
const at = (what: 'well' | 'chest' | 'traveler' | 'palms', x: number, y: number): Placement => ({
  kind: `fixture.gd_mirage_${what}`,
  x,
  y,
});

export const GLASS_DESERT_MIRAGES: readonly Placement[] = [
  at('well', 56, 45),
  at('chest', 211, 45),
  at('traveler', 250, 82),
  at('palms', 52, 109),
  at('well', 83, 103),
  at('chest', 87, 153),
  at('traveler', 241, 135),
  at('palms', 264, 139),
  at('well', 122, 176),
  at('chest', 279, 186),
  at('traveler', 267, 205),
  at('palms', 71, 248),
  at('well', 101, 243),
  at('chest', 274, 240),
  at('traveler', 38, 281),
  at('palms', 57, 310),
  at('well', 120, 295),
  at('chest', 215, 313),
  at('traveler', 265, 312),
  at('palms', 294, 306),
  at('well', 86, 339),
  at('chest', 262, 79),
  at('traveler', 276, 117),
  at('palms', 307, 101),
  at('well', 327, 101),
  at('chest', 334, 135),
];
