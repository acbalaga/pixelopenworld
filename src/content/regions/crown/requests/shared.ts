import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
export { use, deliver } from '../../../requests/parts';

/** What the Crown's requests and quest lines share (POW-M9-08). */
export const REGION = 'crown';

/** The hermits have come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_CROWN: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };
