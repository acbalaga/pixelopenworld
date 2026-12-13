import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Dawnmeadow person's five hearts (POW-M6-09, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.carpenter': { item: 'item.oak_plank', qty: 1 },
  'npc.tinker': { item: 'item.spark_flint', qty: 1 },
};
