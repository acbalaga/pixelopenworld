/** Helpers for a region's people files. */
import type { DayPhase } from '../balance/time';
import type { PlaceDef, PlaceSpot } from './placeTypes';
import { FOUL, type ScheduleSlot } from './index';

const ALL: readonly DayPhase[] = ['dawn', 'day', 'dusk', 'night'];

/** Keeps to one roof at every hour. */
export const stays = (place: string): ScheduleSlot[] => [{ phases: ALL, place }];

/** Out of doors at the hours given, home otherwise, and home whenever the weather turns. */
export function outAt(home: string, out: readonly [readonly DayPhase[], string][]): ScheduleSlot[] {
  return [
    { phases: ALL, weather: FOUL, place: home },
    ...out.map(([phases, place]) => ({ phases, place })),
    { phases: ALL, place: home },
  ];
}

/**
 * Works at `work` through dawn and day, goes home at dusk and stays there. Indoors in foul weather: at
 * `foul` by day, and at home at dusk when the dusk place has no roof.
 */
export const dayWorkerOf =
  (places: Readonly<Record<string, PlaceDef>>) =>
  (work: string, home: string, o: { foul?: string; dusk?: string } = {}): ScheduleSlot[] => [
    ...(o.foul ? [{ phases: ['dawn', 'day'] as const, weather: FOUL, place: o.foul }] : []),
    { phases: ['dawn', 'day'], place: work },
    ...(o.dusk && !places[o.dusk]?.indoors
      ? [{ phases: ['dusk'] as const, weather: FOUL, place: home }]
      : []),
    { phases: ['dusk'], place: o.dusk ?? home },
    { phases: ['night'], place: home },
  ];

/** A named place in an area, under a roof or not. */
export const place = (id: string, area: PlaceDef['area'], indoors: boolean): PlaceDef => ({
  id,
  area,
  indoors,
});

/** The waysides of a land as places, in the order of their spots. */
export const waysidePlaces = (spots: Readonly<Record<string, PlaceSpot>>): PlaceDef[] =>
  Object.keys(spots).map((id) => place(id, 'wayside', false));

/** A place from a rectangle and slots in a stamp's own tiles. */
export const spot = (
  o: { x: number; y: number },
  r: readonly [number, number, number, number],
  s: readonly (readonly [number, number])[],
): PlaceSpot => ({
  rect: { x: o.x + r[0], y: o.y + r[1], w: r[2], h: r[3] },
  slots: s.map(([x, y]) => [o.x + x, o.y + y] as const),
});
