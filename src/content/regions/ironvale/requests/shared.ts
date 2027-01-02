import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
export { reach, flag, deliver } from '../../../requests/parts';

/** What Ironvale's requests and Threads share (POW-M8-08 part C2). */
export const REGION = 'ironvale';

/** Anvil Rest has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_ANVIL: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };
