import type { Season } from '../balance/time';
import type { FriendDef } from './friendshipTypes';

export type * from './friendshipTypes';

/**
 * Friendship keys and text helpers (POW-M6-09, design/13 section 7). The rules and numbers are in
 * `sim/friendship.ts` and `balance/people.ts`. Each person's five hearts of text is region content
 * (POW-M8-00): Dawnmeadow's is in its pack (`regions/dawnmeadow/people/friendship.ts`), and its
 * strings come with the pack. Nothing here explains anything about the hidden layer.
 */

export const SEASON_KEYS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** `npc.shopkeeper` becomes `shopkeeper`. */
export const slugOf = (npc: string): string => npc.replace(/^npc\./, '');

/** The flag a heart event, a deed line or the partner scene sets when it has been shown. */
export const friendFlag = (npc: string, what: string): string => `fr.${slugOf(npc)}.${what}`;

/** The string key of a line of the friendship content. */
export const friendKey = (npc: string, what: string): string => `fr.${slugOf(npc)}.${what}`;

/** The choices every person's friendship talk shares, for the dialogue string table. */
export const FRIEND_BASE_STRINGS: Readonly<Record<string, string>> = {
  'fr.c_go_on': 'Go on.',
  'fr.c_yes': 'Yes. I would like us to share a home.',
  'fr.c_not_yet': 'Not just yet.',
  'fr.c_end_yes': 'Yes. I am sure.',
  'fr.c_end_no': 'No. Forget I asked.',
  'fr.end_sure':
    'If that is what you want, I will listen. Nothing is lost, and we stay friends. Are you sure?',
};

/** Every string of a region's friendship content by its key, for its pack's dialogue strings. */
export function friendStrings(list: readonly FriendDef[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of list) {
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
