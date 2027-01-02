import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import type { Cond } from '../../../dialogue/types';
import type { RequestObjective } from '../../../requests/types';
export { reach, flag, use, deliver } from '../../../requests/parts';

/** What Sunken Mire's requests and quest lines share (POW-M9-03 part B). */
export const REGION = 'sunken_mire';

/** Stiltwater has come to know the player: enough Renown here for the far and weighty jobs. */
export const KNOWN_STILTWATER: Cond = { renown: { region: REGION, atLeast: RB.knownTownRenown } };

/** Leave a parcel on a step after dark, with nobody looking. */
export const quietly = (item: string, place: string): RequestObjective => ({
  kind: 'carry',
  item,
  place,
  phases: ['dusk', 'night'],
  unseen: true,
});
