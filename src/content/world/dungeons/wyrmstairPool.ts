/**
 * Where the Feeding Pool stands, in region tiles (POW-M8-06 part B2b). The Wyrmstair's first room
 * is the first cell of chunk row 18: a room's tiles start two in from its cell. The keepers'
 * shanty (`song.keepers_shanty`) opens its flag within a few tiles of this one.
 */
export const WYRMSTAIR_ORIGIN = { x: 0, y: 18 * 32 } as const;
export const POOL_ROOM_TILE = { x: 14, y: 5 } as const;
export const POOL_TILE = {
  x: WYRMSTAIR_ORIGIN.x + 2 + POOL_ROOM_TILE.x,
  y: WYRMSTAIR_ORIGIN.y + 2 + POOL_ROOM_TILE.y,
} as const;
/** The five fish the pool takes, each caught at its own tide and weather (regions/03 section 8). */
export const POOL_FISH = [
  'item.fish_moonfish',
  'item.fish_swordfish',
  'item.fish_tuna',
  'item.fish_octopus',
  'item.fish_pufferfish',
] as const;
