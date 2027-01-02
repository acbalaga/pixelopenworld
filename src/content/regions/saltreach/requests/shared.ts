import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
export { reach, deliver } from '../../../requests/parts';

/** What Saltreach's requests and Threads share (POW-M8-06 part C2). */
export const REGION = 'saltreach';

/** Port Brine has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_BRINE: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };
