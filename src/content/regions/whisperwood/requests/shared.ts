import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';

/** What Whisperwood's requests and Threads share (POW-M8-03C2). */
export const REGION = 'whisperwood';

/** Mossgate has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_WOOD: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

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

/** Come through `from` into `room` of a built dungeon (no race: the time allowed is generous). */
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
