import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
export { reach, deliver } from '../../../requests/parts';

/** What Whisperwood's requests and Threads share (POW-M8-03C2). */
export const REGION = 'whisperwood';

/** Mossgate has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_WOOD: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };
