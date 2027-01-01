/** Brings the bounties with the land of a board that posts them (POW-M11-08). */
import { bountiesOf } from '../sim/far/bounty';
import { bringBounties } from '../sim/far/bountyHook';

export const bringBoards = (): void => bringBounties(bountiesOf);
