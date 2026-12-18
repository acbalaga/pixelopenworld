import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Saltreach person's five hearts (POW-M8-06 part C1, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.dagny': { item: 'item.fish_pie', qty: 1 },
  'npc.perrin': { item: 'item.thread_spool', qty: 1 },
  'npc.sprat': { item: 'item.rope', qty: 1 },
  'npc.iona': { item: 'item.iron_ingot', qty: 1 },
};
