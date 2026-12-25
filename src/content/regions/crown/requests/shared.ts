import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';

/** What the Crown's requests and quest lines share (POW-M9-08). */
export const REGION = 'crown';

/** The hermits have come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_CROWN: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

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

/** Use a site of this kind, once or in several spots. */
export const use = (
  fixture: string,
  count = 1,
  more: Omit<Extract<RequestObjective, { kind: 'use' }>, 'kind' | 'fixture' | 'count'> = {},
): RequestObjective => ({ kind: 'use', fixture, count, ...more });
