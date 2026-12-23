import type { PlaceDef } from '../../../people/placeTypes';
import { PLACE_SPOTS } from './placeSpots';

/**
 * Where Saltreach's people spend their hours (POW-M8-06 part C1, regions/03-saltreach sections 4 and
 * 9). Port Brine's places are named for the parts of its stamp where one exists (a test holds the
 * rects to them). The shrine, Gullrock, Lampwick and Brinefield each have the few places their
 * people need. Every workshop and home is a roof for foul weather. Data only.
 */
const at = (id: string, area: PlaceDef['area'], indoors: boolean): PlaceDef => ({
  id,
  area,
  indoors,
});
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
  ].map((p) => {
    const spot = PLACE_SPOTS[p.id];
    return [p.id, spot ? { ...p, spot } : p];
  }),
);
