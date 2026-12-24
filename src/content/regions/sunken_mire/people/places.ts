import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';

/**
 * Where Sunken Mire's people spend their hours (POW-M9-03 part B, regions/05-sunken-mire sections 4
 * and 9). Stiltwater's places are named for the parts of its stamp; the smaller places have the few
 * their people need. Every workshop and home is a roof for foul weather. Data only.
 */
const at = (id: string, area: PlaceDef['area'], indoors: boolean): PlaceDef => ({
  id,
  area,
  indoors,
});
const st = (id: string, indoors: boolean): PlaceDef =>
  at(`stiltwater.${id}`, 'stiltwater', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    st('lamp_deck', false),
    st('smithy', true),
    st('stilt_shop', true),
    st('tailor', true),
    st('tinker', true),
    st('rune_house', true),
    st('apothecary', true),
    st('healers_house', true),
    st('inn', true),
    st('petra_counter', true),
    st('punt_market', false),
    ...Array.from({ length: 8 }, (_, k) => st(`home_${k + 1}`, true)),
    at('lowlight.boards', 'lowlight', false),
    at('lowlight.jetty', 'lowlight', false),
    at('lowlight.lamp_house', 'lowlight', true),
    at('lowlight.eel_loft', 'lowlight', true),
    at('lowlight.fishers_house', 'lowlight', true),
    at('peatcut.stacks', 'peatcut', false),
    at('peatcut.kiln', 'peatcut', false),
    at('peatcut.warm_hut', 'peatcut', true),
    at('halfway.hall', 'halfway', true),
    at('halfway.deck', 'halfway', false),
    at('weir.gatehouse', 'weir', true),
    at('weir.steps', 'weir', false),
    at('last_posts.hut', 'last_posts', true),
    at('last_posts.planks', 'last_posts', false),
    // The lost traveler's camp, round `poi.sm_lost_camp`: a Traveler keeps it.
    at('sunken_mire.lost_camp', 'peatcut', false),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
