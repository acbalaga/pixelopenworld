import type { FriendDef } from '../../../people/friendshipTypes';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';

/**
 * The text and unlock data for every Sunken Mire person's five hearts (POW-M9-03 part B, design/13
 * section 7). The likes are on the person in `./people`. Text only here: nothing explains anything
 * about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.tam': { item: 'item.reed_cord', qty: 2 },
  'npc.ivo': { item: 'item.hearty_stew', qty: 1 },
  'npc.roz': { item: 'item.fish_fen_eel', qty: 1 },
  'npc.petra': { item: 'item.salt', qty: 3 },
};
