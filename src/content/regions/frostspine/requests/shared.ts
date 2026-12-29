import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';

/** What Frostspine's requests and quest lines share (POW-M9-05 part B). */
export const REGION = 'frostspine';

/** Highhearth has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_HIGHHEARTH: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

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

/** Win one duel in Bell Court's yard, kept to a rule. */
export const bout = (
  rule: NonNullable<Extract<RequestObjective, { kind: 'duel' }>['rule']> = {},
): RequestObjective => ({ kind: 'duel', count: 1, at: 'bell_court.yard', rule });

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
