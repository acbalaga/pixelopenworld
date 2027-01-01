import { waysidePlaces } from '../../../people/kit';
import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';
import { WAYSIDE_SPOTS } from './ways';

/**
 * Where the Crown's hermits spend their hours, and where Travelers are to be found (POW-M9-08,
 * regions/08-the-crown). A tent and a tower are each a roof. Data only.
 */
const at = (id: string, area: PlaceDef['area'], indoors = false): PlaceDef => ({
  id,
  area,
  indoors,
});

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    at('west_gate.guardroom', 'west_gate', true),
    at('west_gate.post', 'west_gate'),
    at('first_camp.tent', 'first_camp', true),
    at('first_camp.tents', 'first_camp', true),
    at('first_camp.fire', 'first_camp'),
    at('cold_forge.square', 'cold_forge'),
    at('woodwards_lodge.house', 'woodwards_lodge', true),
    at('woodwards_lodge.stacks', 'woodwards_lodge'),
    at('lightning_house.tower', 'lightning_house', true),
    at('lightning_house.pens', 'lightning_house'),
    at('leaning_wall.tent', 'leaning_wall', true),
    at('leaning_wall.wall', 'leaning_wall'),
    at('hesters_stone.house', 'hesters_stone', true),
    at('hesters_stone.garden', 'hesters_stone'),
    at('garrison.court', 'crown_courts'),
    at('long_evening.lawn', 'crown_courts'),
    at('crown_arcade.stalls', 'crown_courts'),
    at('lower_streets.saddlers', 'lower_streets'),
    // The waysides out in the land (POW-M12-16), last so the saved place indices hold.
    ...waysidePlaces(WAYSIDE_SPOTS),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id] ?? WAYSIDE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
