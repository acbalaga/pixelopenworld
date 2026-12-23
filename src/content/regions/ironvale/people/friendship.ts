import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Ironvale person's five hearts (POW-M8-08 part C1, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.hogg': { item: 'item.hearty_stew', qty: 1 },
  'npc.fen': { item: 'item.larch_plank', qty: 2 },
  'npc.lark': { item: 'item.thread_spool', qty: 1 },
  'npc.sabine': { item: 'item.potion_health_s', qty: 1 },
};
