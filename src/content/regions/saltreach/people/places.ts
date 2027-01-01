import { place as at, waysidePlaces } from '../../../people/kit';
import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';
import { WAYSIDE_SPOTS } from './ways';

const pb = (id: string, indoors: boolean): PlaceDef => at(`portbrine.${id}`, 'portbrine', indoors);

export const PLACES: Readonly<Record<string, PlaceDef>> = Object.fromEntries(
  [
    pb('harbor_square', false),
    pb('bell_tower', true),
    pb('smithy', true),
    pb('shipwright', true),
    pb('sail_loft', true),
    pb('apothecary', true),
    pb('tinker_shed', true),
    pb('rune_house', true),
    pb('inn', true),
    pb('ledger_house', true),
    pb('market_hall', true),
    pb('quay', false),
    pb('guard_house', true),
    pb('rope_loft', false),
    ...Array.from({ length: 12 }, (_, k) => pb(`home_${k + 1}`, true)),
    at('piers.long_pier', 'piers', false),
    at('piers.quiet_hooks', 'piers', true),
    at('tideflats.shrine', 'tideflats', false),
    at('gullrock.ledge', 'gullrock', false),
    at('gullrock.house_2', 'gullrock', true),
    at('lampwick.lighthouse', 'lampwick', true),
    at('lampwick.cottage', 'lampwick', true),
    at('brinefield.yard', 'brinefield', false),
    at('brinefield.farm_1', 'brinefield', true),
    // The lost traveler's camp on the heath (POW-M8-10 part B), kept by a Traveler.
    at('saltreach.lost_camp', 'tideflats', false),
    // The waysides out in the land (POW-M12-16), last so the saved place indices hold.
    ...waysidePlaces(WAYSIDE_SPOTS),
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id] ?? WAYSIDE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
