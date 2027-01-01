import { place as at, waysidePlaces } from '../../../people/kit';
import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';
import { WAYSIDE_SPOTS } from './ways';

const ar = (id: string, indoors: boolean): PlaceDef => at(`anvilrest.${id}`, 'anvilrest', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    ar('stamp_square', false),
    ar('great_forge', true),
    ar('apothecary', true),
    ar('tailor', true),
    ar('carpentry', true),
    ar('brass_union_works', true),
    ar('brass_union_hall', true),
    ar('rune_house', true),
    ar('inn', true),
    ar('marta_counter', true),
    ar('assay_office', true),
    ar('mayors_house', true),
    ...Array.from({ length: 10 }, (_, k) => ar(`home_${k + 1}`, true)),
    at('yards.switch_tower', 'yards', true),
    at('yards.cart_depot', 'yards', true),
    at('copperbottom.yard', 'copperbottom', false),
    at('copperbottom.canteen', 'copperbottom', true),
    ...Array.from({ length: 5 }, (_, k) => at(`copperbottom.hut_${k + 1}`, 'copperbottom', true)),
    at('cinderwell.smelters', 'cinderwell', true),
    at('cinderwell.bathhouse', 'cinderwell', true),
    at('cinderwell.bathhouse_2', 'cinderwell', true),
    at('oathhold.yard', 'oathhold', false),
    at('oathhold.muster', 'oathhold', false),
    at('oathhold.hall', 'oathhold', true),
    at('oathhold.barracks', 'oathhold', true),
    at('oathhold.armory', 'oathhold', true),
    at('quarry.cut', 'quarry', false),
    at('fells.pony_pens', 'fells', false),
    // The lost traveler's camp (POW-M8-10 part B), kept by a Traveler.
    at('ironvale.lost_camp', 'fells', false),
    // The waysides out in the land (POW-M12-16), last so the saved place indices hold.
    ...waysidePlaces(WAYSIDE_SPOTS),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id] ?? WAYSIDE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
