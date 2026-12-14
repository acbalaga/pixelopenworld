import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';

/**
 * Where Whisperwood's people spend their hours (POW-M8-03C, regions/02-whisperwood sections 4 and
 * 9). Mossgate's places are named for the parts of its stamp where one exists (a test holds the
 * rects to them). Each camp has a roof for foul weather: the bowyer's shed, the fisher's hut and the
 * Lodge hall. Mother Agaric's stump is hollow and lived in, so it counts as indoors. Data only.
 */
const at = (id: string, area: PlaceDef['area'], indoors: boolean): PlaceDef => ({
  id,
  area,
  indoors,
});
const moss = (id: string, indoors: boolean): PlaceDef => at(`mossgate.${id}`, 'mossgate', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    moss('root_square', false),
    moss('burl_row', false),
    moss('smithy', true),
    moss('carpentry', true),
    moss('tinker_shed', true),
    moss('tailor', true),
    moss('apothecary', true),
    moss('rune_house', true),
    moss('inn', true),
    moss('osric_counter', true),
    moss('stalls', false),
    moss('home_1', true),
    moss('home_2', true),
    moss('home_3', true),
    moss('home_4', true),
    moss('home_5', true),
    moss('home_6', true),
    moss('home_7', true),
    moss('home_8', true),
    moss('crown', false),
    moss('east_arch', false),
    at('barkhollow.sawpit', 'barkhollow', false),
    at('barkhollow.range', 'barkhollow', false),
    at('barkhollow.bowyer_shed', 'barkhollow', true),
    at('glimmerpool.jetty', 'glimmerpool', false),
    at('glimmerpool.hut', 'glimmerpool', true),
    at('lodge.hall', 'lodge', true),
    at('lodge.pens', 'lodge', false),
    at('lodge.lookout', 'lodge', false),
    at('whisperwood.root_walk', 'whisperwood', false),
    at('whisperwood.hermit_stump', 'whisperwood', true),
    at('whisperwood.eaves', 'whisperwood', false),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
