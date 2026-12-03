import type { Season } from '../balance/time';
import { FRIENDS_A } from './friendshipA';
import { FRIENDS_B } from './friendshipB';
import type { FriendDef, UnlockDef } from './friendshipTypes';

export type * from './friendshipTypes';

/**
 * The text and unlock data for every named person's five hearts (POW-M6-09, design/13 section 7).
 * The rules and numbers are in `sim/friendship.ts` and `balance/people.ts`; the likes are on the
 * person in `people/index.ts`. Text only here: nothing explains anything about the hidden layer.
 */
export const FRIEND_LIST: readonly FriendDef[] = [...FRIENDS_A, ...FRIENDS_B];

export const FRIENDS: Readonly<Record<string, FriendDef>> = Object.fromEntries(
  FRIEND_LIST.map((f) => [f.npc, f]),
);

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.carpenter': { item: 'item.oak_plank', qty: 1 },
  'npc.tinker': { item: 'item.spark_flint', qty: 1 },
};

export const SEASON_KEYS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** `npc.shopkeeper` becomes `shopkeeper`. */
export const slugOf = (npc: string): string => npc.replace(/^npc\./, '');

/** The flag a heart event, a deed line or the partner scene sets when it has been shown. */
export const friendFlag = (npc: string, what: string): string => `fr.${slugOf(npc)}.${what}`;

/** The string key of a line of the friendship content. */
export const friendKey = (npc: string, what: string): string => `fr.${slugOf(npc)}.${what}`;

/** The unlock of a person at a threshold, if there is one. */
export const unlockAt = (npc: string, at: number): UnlockDef | undefined =>
  FRIENDS[npc]?.unlocks.find((u) => u.at === at);

/** Every string of the friendship content by its key, for the dialogue string table. */
export function friendStrings(): Record<string, string> {
  const out: Record<string, string> = {
    'fr.c_go_on': 'Go on.',
    'fr.c_yes': 'Yes. I would like us to share a home.',
    'fr.c_not_yet': 'Not just yet.',
    'fr.c_end_yes': 'Yes. I am sure.',
    'fr.c_end_no': 'No. Forget I asked.',
    'fr.end_sure':
      'If that is what you want, I will listen. Nothing is lost, and we stay friends. Are you sure?',
  };
  for (const f of FRIEND_LIST) {
    const n = f.npc;
    for (const k of ['loved', 'liked', 'neutral', 'disliked'] as const)
      out[friendKey(n, `gift_${k}`)] = f.reply[k];
    f.unlocks.forEach((u) => (out[friendKey(n, `unlock_${u.at}`)] = u.line));
    f.deeds.forEach((d, i) => (out[friendKey(n, `deed_${i}`)] = d.line));
    for (const h of [2, 4] as const)
      f.events[h].forEach((t, i) => (out[friendKey(n, `ev${h}_${i}`)] = t));
    const p = f.partner;
    if (p) {
      p.scene.forEach((t, i) => (out[friendKey(n, `pscene_${i}`)] = t));
      out[friendKey(n, 'p_offer')] = p.offer;
      out[friendKey(n, 'p_yes')] = p.yes;
      out[friendKey(n, 'p_wait')] = p.wait;
      for (const s of SEASON_KEYS) out[friendKey(n, `p_chat_${s}`)] = p.chat[s];
      out[friendKey(n, 'p_end_ask')] = p.endAsk;
      out[friendKey(n, 'p_ended')] = p.ended;
    }
  }
  return out;
}
