import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';

/**
 * Where Frostspine's people spend their hours (POW-M9-05 part B, regions/06-frostspine sections 4 and
 * 9). Highhearth's places are named for the parts of its stamp; the smaller places have the few their
 * people need. Every workshop, cell and tent is a roof for foul weather. Data only.
 */
const at = (id: string, area: PlaceDef['area'], indoors: boolean): PlaceDef => ({
  id,
  area,
  indoors,
});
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
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
