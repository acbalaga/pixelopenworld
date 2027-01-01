import { place as at, waysidePlaces } from '../../../people/kit';
import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';
import { WAYSIDE_SPOTS } from './ways';

const hhp = (id: string, indoors: boolean): PlaceDef =>
  at(`highhearth.${id}`, 'highhearth', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    ...[
      'smithy',
      'sled_shop',
      'tailor',
      'tinker',
      'apothecary',
      'rune_house',
      'bell_tower',
      'guesthouse',
      'signe_counter',
    ].map((id) => hhp(id, true)),
    ...['hearth_court', 'cloister_walk', 'pilgrim_market'].map((id) => hhp(id, false)),
    ...Array.from({ length: 7 }, (_, k) => hhp(`home_${k + 1}`, true)),
    at('snowline.pens', 'snowline', false),
    at('snowline.fire', 'snowline', false),
    at('snowline.herders_tent', 'snowline', true),
    at('snowline.second_tent', 'snowline', true),
    at('base_camp.hall', 'base_camp', true),
    at('base_camp.flagpole', 'base_camp', false),
    at('base_camp.guides_tent', 'base_camp', true),
    at('bell_court.hall', 'bell_court', true),
    at('bell_court.yard', 'bell_court', false),
    at('glacier.front', 'glacier', false),
    at('pass.gate', 'pass', false),
    // The lost Traveler's camp, round `poi.fs_lost_camp`: a Traveler keeps it.
    at('frostspine.lost_camp', 'glacier', false),
    // The waysides out in the land (POW-M12-16), last so the saved place indices hold.
    ...waysidePlaces(WAYSIDE_SPOTS),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id] ?? WAYSIDE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
