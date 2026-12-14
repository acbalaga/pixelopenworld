import { FRIENDSHIP } from '../balance/people';
import type { Cond, Dialogue, DialogueNode } from '../dialogue/types';
import { SEASON_KEYS, friendFlag, friendKey } from './friendship';
import type { FriendDef } from './friendshipTypes';

/**
 * Friendship (POW-M6-09), shared by every region's pack (POW-M8-03C): each person's heart events at 2 and 4 hearts, the lines that name what
 * the player did, and (for a person who can be a partner) the partner scene, the offer, the chat
 * while they share the home, and the kind way to end it. They are entries in front of the usual
 * ones, each shown once (a flag), and each ends by going on to the node the talk would have
 * started at. A partner's chat comes every talk, one line a season.
 */
export function withFriendship(
  base: Readonly<Record<string, Dialogue>>,
  friends: readonly FriendDef[],
): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  const AT = '@start';
  for (const f of friends) {
    const d = out[f.npc];
    if (!d) continue;
    const n = f.npc;
    const nodes: Record<string, DialogueNode> = { ...d.nodes };
    const entries: { if?: readonly Cond[]; node: string; friend?: true }[] = [];
    const key = (what: string): string => friendKey(n, what);
    /** A scene: lines one after the other, the first marking it seen. */
    const scene = (id: string, lines: readonly string[], flag: string): void => {
      lines.forEach((_, i) => {
        nodes[`${id}_${i}`] = {
          id: `${id}_${i}`,
          text: key(`${id}_${i}`),
          next: i + 1 < lines.length ? `${id}_${i + 1}` : AT,
          ...(i === 0 ? { do: [{ setFlag: flag }] } : {}),
        };
      });
    };
    const seen = (flag: string): Cond => ({ flag, not: true });
    const hearts = (atLeast: number): Cond => ({ hearts: { npc: n, atLeast } });
    const ev2 = friendFlag(n, 'ev2');
    const ev4 = friendFlag(n, 'ev4');
    scene('ev2', f.events[2], ev2);
    scene('ev4', f.events[4], ev4);
    entries.push({ if: [hearts(2), seen(ev2)], node: 'ev2_0', friend: true });
    entries.push({ if: [hearts(4), { flag: ev2 }, seen(ev4)], node: 'ev4_0', friend: true });
    f.deeds.forEach((dl, i) => {
      const flag = friendFlag(n, `deed${i}`);
      nodes[`deed_${i}`] = {
        id: `deed_${i}`,
        text: key(`deed_${i}`),
        do: [{ setFlag: flag }],
        next: AT,
      };
      entries.push({ if: [hearts(1), ...dl.if, seen(flag)], node: `deed_${i}`, friend: true });
    });
    const p = f.partner;
    if (p) {
      const pscene = friendFlag(n, 'pscene');
      scene('pscene', p.scene, pscene);
      entries.push({
        if: [hearts(FRIENDSHIP.partnerHearts), { flag: ev4 }, seen(pscene)],
        node: 'pscene_0',
        friend: true,
      });
      nodes['p_yes'] = { id: 'p_yes', text: key('p_yes'), next: AT };
      nodes['p_wait'] = { id: 'p_wait', text: key('p_wait'), next: AT };
      nodes['p_offer'] = {
        id: 'p_offer',
        text: key('p_offer'),
        choices: [
          {
            text: 'fr.c_yes',
            next: 'p_yes',
            if: [{ house: true }, { item: FRIENDSHIP.hearthToken, atLeast: 1 }],
            do: [{ partner: { npc: n, op: 'ask' } }],
          },
          { text: 'fr.c_yes', next: 'p_wait', if: [{ house: false }] },
          { text: 'fr.c_not_yet', next: AT },
        ],
      };
      entries.push({
        if: [
          hearts(FRIENDSHIP.partnerHearts),
          { flag: pscene },
          { partner: '*', not: true },
          { item: FRIENDSHIP.hearthToken, atLeast: 1 },
        ],
        node: 'p_offer',
        friend: true,
      });
      nodes['p_end_ask'] = {
        id: 'p_end_ask',
        text: 'fr.end_sure',
        choices: [
          { text: 'fr.c_end_yes', next: 'p_ended', do: [{ partner: { npc: n, op: 'end' } }] },
          { text: 'fr.c_end_no', next: AT },
        ],
      };
      nodes['p_ended'] = { id: 'p_ended', text: key('p_ended'), next: AT };
      for (const s of SEASON_KEYS) {
        nodes[`p_chat_${s}`] = {
          id: `p_chat_${s}`,
          text: key(`p_chat_${s}`),
          choices: [
            { text: 'fr.c_go_on', next: AT },
            { text: key('p_end_ask'), next: 'p_end_ask' },
          ],
        };
        entries.push({
          if: [{ partner: n }, { season: [s] }],
          node: `p_chat_${s}`,
          friend: true,
        });
      }
    }
    out[n] = { ...d, entries: [...entries, ...d.entries], nodes };
  }
  return out;
}
