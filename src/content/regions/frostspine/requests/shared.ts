import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';
export { reach, flag, use, deliver } from '../../../requests/parts';

/** What Frostspine's requests and quest lines share (POW-M9-05 part B). */
export const REGION = 'frostspine';

/** Highhearth has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_HIGHHEARTH: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

/** Win one duel in Bell Court's yard, kept to a rule. */
export const bout = (
  rule: NonNullable<Extract<RequestObjective, { kind: 'duel' }>['rule']> = {},
): RequestObjective => ({ kind: 'duel', count: 1, at: 'bell_court.yard', rule });
