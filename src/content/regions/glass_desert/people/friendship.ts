import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Glass Desert person's five hearts (POW-M9-07 part B, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.senna': { item: 'item.night_bloom_tea', qty: 1 },
  'npc.leda': { item: 'item.salt_coal', qty: 2 },
  'npc.haddon': { item: 'item.glass_resin', qty: 1 },
  'npc.farrow': { item: 'item.salt', qty: 4 },
};
