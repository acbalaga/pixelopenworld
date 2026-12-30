import { FAR_VENT, FAR_WIND } from '../../balance/unwritten';
import type { FixtureDef } from '../fixtures';

/**
 * What the ground and the wind do by themselves out there (POW-M11-02, design/17, Six lands): vents on the
 * Warm Ground that blow on a beat, and lanes of wind on the White Fells. They come with the region's pack.
 */

/** The way a lane blows: north, east, south, west, as facings are numbered. */
export const FAR_WINDS = [0, 2, 4, 6] as const;
export type FarWind = (typeof FAR_WINDS)[number];

export const FAR_VENT_KIND = 'fixture.far_vent';
export const farWindKind = (dir: FarWind): string => `fixture.far_wind_${dir}`;

/** Tiles a lane covers, from its top left. */
export const farLane = (dir: FarWind): { w: number; h: number } =>
  dir === 0 || dir === 4
    ? { w: FAR_WIND.wide, h: FAR_WIND.long }
    : { w: FAR_WIND.long, h: FAR_WIND.wide };

export const FAR_FIXTURES: readonly FixtureDef[] = [
  {
    kind: FAR_VENT_KIND,
    type: 'vent',
    sprite: 'prop.far_vent',
    vent: { ...FAR_VENT.blow, all: true },
    warm: FAR_VENT.warm,
  },
  ...FAR_WINDS.map((dir): FixtureDef => ({
    kind: farWindKind(dir),
    type: 'gust',
    sprite: 'prop.far_wind',
    gust: { ...farLane(dir), dir },
  })),
];
