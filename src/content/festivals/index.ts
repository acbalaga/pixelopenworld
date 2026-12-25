import type { FestivalDef, StallGood } from './types';

export { SONGS, SONG_BY_ID, INSTRUMENT_ITEMS } from './songs';
export type { FestivalDef, StallGood, SongDef, Instrument, SongEffect, StallKind } from './types';

/**
 * Stall goods of the autumn fair (design/13 section 8): seeds for pumpkin and honeyvine, six fair
 * furniture pieces and a hat. Prices are in fair tokens; at most 30 are earned in a fair, so the
 * whole stall is not buyable in one go.
 */
export const STALL_GOODS: readonly StallGood[] = [
  { id: 'good.pumpkin', item: 'item.seed_pumpkin', kind: 'seed', tokens: 2, qty: 4 },
  { id: 'good.honeyvine', item: 'item.seed_honeyvine', kind: 'seed', tokens: 2, qty: 4 },
  { id: 'good.bunting', item: 'item.furn_bunting', kind: 'furniture', tokens: 3, qty: 1 },
  { id: 'good.scarecrow', item: 'item.furn_scarecrow', kind: 'furniture', tokens: 6, qty: 1 },
  { id: 'good.wreath', item: 'item.furn_harvest_wreath', kind: 'furniture', tokens: 4, qty: 1 },
  {
    id: 'good.lantern_string',
    item: 'item.furn_lantern_string',
    kind: 'furniture',
    tokens: 4,
    qty: 1,
  },
  { id: 'good.hay_seat', item: 'item.furn_hay_seat', kind: 'furniture', tokens: 5, qty: 1 },
  { id: 'good.pumpkin_lamp', item: 'item.furn_pumpkin_lamp', kind: 'furniture', tokens: 5, qty: 1 },
  { id: 'good.hat', item: 'item.fair_hat', kind: 'hat', tokens: 8, qty: 1 },
];

export const STALL_BY_ID: Readonly<Record<string, StallGood>> = Object.fromEntries(
  STALL_GOODS.map((g) => [g.id, g]),
);

/**
 * The four festivals, one a season: the harvest fair in Hearthford, the summer festival in Port Brine
 * and the Long Night in Highhearth. The spring festival's hub is not baked yet: the calendar names it
 * and nothing happens until the hub exists.
 */
export const FESTIVALS: readonly FestivalDef[] = [
  {
    id: 'festival.spring',
    season: 'spring',
    day: 4,
    hub: 'hub.spring',
    region: null,
    baked: false,
    name: 'festival.spring',
    contests: [],
    stall: [],
  },
  {
    id: 'festival.summer',
    season: 'summer',
    day: 4,
    hub: 'portbrine',
    region: 'saltreach',
    baked: true,
    name: 'festival.summer',
    contests: ['fishing', 'boatRace'],
    stall: [],
  },
  {
    id: 'festival.harvest',
    season: 'autumn',
    day: 4,
    hub: 'hearthford',
    region: 'dawnmeadow',
    baked: true,
    name: 'festival.harvest',
    contests: ['cooking', 'crop', 'fishing', 'music', 'pit', 'race'],
    stall: STALL_GOODS.map((g) => g.id),
  },
  {
    id: 'festival.winter',
    season: 'winter',
    day: 4,
    hub: 'highhearth',
    region: 'frostspine',
    baked: true,
    name: 'festival.winter',
    contests: ['sledRace', 'soup', 'lanterns'],
    stall: [],
  },
];

export const HARVEST_FAIR: FestivalDef = FESTIVALS.find((f) => f.id === 'festival.harvest')!;
export const SUMMER_FESTIVAL: FestivalDef = FESTIVALS.find((f) => f.id === 'festival.summer')!;
export const WINTER_FESTIVAL: FestivalDef = FESTIVALS.find((f) => f.id === 'festival.winter')!;
