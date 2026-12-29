import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';

/** What Saltreach's requests and Threads share (POW-M8-06 part C2). */
export const REGION = 'saltreach';

/** Port Brine has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_BRINE: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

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

/** Come through `from` into `to` of a built dungeon (no race: the time allowed is generous). */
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
