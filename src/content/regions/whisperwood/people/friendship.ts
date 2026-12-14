import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Whisperwood person's five hearts (POW-M8-03C, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.pim': { item: 'item.oak_plank', qty: 1 },
  'npc.wynn': { item: 'item.thread_spool', qty: 1 },
  'npc.hale': { item: 'item.fish_trout', qty: 1 },
  'npc.tansy': { item: 'item.mushroom_soup', qty: 1 },
};
