import { place as at, waysidePlaces } from '../../../people/kit';
import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';
import { WAYSIDE_SPOTS } from './ways';

const mirage = (id: string, indoors: boolean): PlaceDef => at(`mirage.${id}`, 'mirage', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    ...['smithy', 'wright', 'weaver', 'tinker', 'still', 'rune_house', 'inn'].map((id) =>
      mirage(id, true),
    ),
    ...['square', 'market', 'inn_yard', 'camel_lines'].map((id) => mirage(id, false)),
    ...Array.from({ length: 6 }, (_, k) => mirage(`home_${k + 1}`, true)),
    at('lantern_steps.lamp_room', 'lantern_steps', true),
    at('lantern_steps.hunters_room', 'lantern_steps', true),
    at('lantern_steps.upper_room', 'lantern_steps', true),
    at('lantern_steps.terrace', 'lantern_steps', false),
    at('lantern_steps.stair', 'lantern_steps', false),
    at('saltcamp.cutters_hut', 'saltcamp', true),
    at('saltcamp.weigh_hut', 'saltcamp', true),
    at('saltcamp.breeders_hut', 'saltcamp', true),
    at('saltcamp.saws', 'saltcamp', false),
    at('saltcamp.pens', 'saltcamp', false),
    at('map_hall.hall', 'map_hall', true),
    at('map_hall.tables', 'map_hall', false),
    at('oasis.gardens', 'oasis', false),
    at('oasis.gardeners_tent', 'oasis', true),
    at('buried_city.court', 'buried_city', false),
    at('buried_city.readers_tent', 'buried_city', true),
    at('burning_glass.front', 'glass_flats', false),
    at('mirror_stair.gate', 'mirror_stair', false),
    at('glass_desert.lost_camp', 'dunes', false),
    // The waysides out in the land (POW-M12-16), last so the saved place indices hold.
    ...waysidePlaces(WAYSIDE_SPOTS),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id] ?? WAYSIDE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
