import type { FixtureDef } from '../world/fixtures';

/**
 * Where Saltreach's three Singulars happen (POW-M8-06 part C2b, regions/03 section 11). None is
 * posted, hinted or marked. Each is a plain `site` fixture, so using it sends `fixtureUsed`, and
 * the Singular's own predicates (the tide, the hour, the day) decide whether the use counts.
 * Region tiles, one step inland of a landing or on the long pier.
 */
export const SR_BOTTLE = 'fixture.sr_bottle';
export const SR_BOTTLE_BOAT = 'fixture.sr_bottle_boat';
export const SR_PIER_GULL = 'fixture.sr_pier_gull';
export const SR_GULL_LEDGE = 'fixture.sr_gull_ledge';
export const SR_KEEPER_STAIR = 'fixture.sr_keeper_stair';

export const SR_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The first bottle, on the dunes of the Twins. The other six are on three more islands.
  { kind: SR_BOTTLE, x: 336, y: 146 },
  { kind: SR_BOTTLE, x: 330, y: 147 },
  { kind: SR_BOTTLE, x: 218, y: 252 },
  { kind: SR_BOTTLE, x: 214, y: 252 },
  { kind: SR_BOTTLE, x: 309, y: 213 },
  { kind: SR_BOTTLE, x: 312, y: 213 },
  { kind: SR_BOTTLE, x: 270, y: 276 },
  { kind: SR_BOTTLE_BOAT, x: 274, y: 277 },
  // The one-legged gull on the long pier, and the ledge it leads to on Gannet Rock.
  { kind: SR_PIER_GULL, x: 243, y: 153 },
  { kind: SR_GULL_LEDGE, x: 273, y: 273 },
  // The stair under Lampwick that the lowest tide uncovers.
  { kind: SR_KEEPER_STAIR, x: 213, y: 253 },
];

export const SR_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: SR_BOTTLE, type: 'site', sprite: 'prop.crow_mound', size: 10 },
  { kind: SR_BOTTLE_BOAT, type: 'site', sprite: 'prop.post_stand', size: 12 },
  { kind: SR_PIER_GULL, type: 'site', sprite: 'prop.post_stand', size: 10 },
  { kind: SR_GULL_LEDGE, type: 'site', sprite: 'prop.rune_stone', size: 12 },
  { kind: SR_KEEPER_STAIR, type: 'site', sprite: 'prop.rune_stone', size: 12 },
];
