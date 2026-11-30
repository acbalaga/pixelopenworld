/**
 * Named places the map marks once the player has uncovered their ground (G6a playtest: quests sent
 * people to the mill, the farms and the quarry, and the map did not say where those were). Tiles are
 * in the region's own coordinates, at the middle of each place, and come from the stamps in the
 * region spec. Names are in `strings/map.ts` under `named`. A place is only ever drawn after the
 * block under it is uncovered, so a quest still sends the player out to find it.
 */
export interface MapPlace {
  id: string;
  x: number;
  y: number;
  /** Half the width of the place's area in tiles. The highlight outlines a circle this big (POW-M6-28). */
  r: number;
  /** A place of the hidden layer: never marked or highlighted. None today. */
  hidden?: true;
}

export const MAP_PLACES: Readonly<Record<string, readonly MapPlace[]>> = {
  dawnmeadow: [
    { id: 'hearthford', x: 192, y: 192, r: 34 },
    { id: 'reeve_field', x: 227, y: 202, r: 10 },
    { id: 'millbrook', x: 284, y: 110, r: 22 },
    { id: 'mill', x: 278, y: 112, r: 6 },
    { id: 'farm_one', x: 293, y: 99, r: 8 },
    { id: 'farm_two', x: 293, y: 120, r: 8 },
    { id: 'millbrook_fields', x: 293, y: 105, r: 9 },
    { id: 'barn', x: 279, y: 121, r: 6 },
    { id: 'reedmouth', x: 308, y: 245, r: 14 },
    { id: 'stonecrop', x: 177, y: 47, r: 14 },
    { id: 'quarry', x: 195, y: 35, r: 12 },
  ],
};
