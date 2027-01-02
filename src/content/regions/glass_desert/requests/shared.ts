import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
export { reach, use, deliver } from '../../../requests/parts';

/** What the Glass Desert's requests and quest lines share (POW-M9-07 part B). */
export const REGION = 'glass_desert';

/** Mirage has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_MIRAGE: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };
