import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';

/** What Sunken Mire's requests and quest lines share (POW-M9-03 part B). */
export const REGION = 'sunken_mire';

/** Stiltwater has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_STILTWATER: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

export const deliver = (
  item: string,
  qty: number,
  to: string,
  minQuality?: 1 | 2 | 3,
): RequestObjective => ({
  kind: 'deliver',
  item,
  qty,
  to,
  ...(minQuality ? { minQuality } : {}),
});

export const flag = (f: string): RequestObjective => ({ kind: 'flag', flag: f });

/** Use a site of this kind, once or in several spots. */
export const use = (
  fixture: string,
  count = 1,
  more: Omit<Extract<RequestObjective, { kind: 'use' }>, 'kind' | 'fixture' | 'count'> = {},
): RequestObjective => ({ kind: 'use', fixture, count, ...more });

/** Leave a parcel on a step after dark, with nobody looking. */
export const quietly = (item: string, place: string): RequestObjective => ({
  kind: 'carry',
  item,
  place,
  phases: ['dusk', 'night'],
  unseen: true,
});

/** Reach a dungeon room by its door from the room before it, within a minute (as Saltreach's). */
export const reach = (
  d: { roomId: (r: string) => string; portal: (a: string, b: string) => string },
  from: string,
  to: string,
): RequestObjective => ({
  kind: 'reach',
  room: d.roomId(to),
  from: d.portal(from, to),
  withinTicks: 3600,
  anyDoor: true,
});
