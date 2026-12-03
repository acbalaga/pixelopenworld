import type { Choice, Cond, Dialogue, DialogueNode } from '../dialogue/types';
import { FRIEND_DEFS } from './friends';
import { PARTNER_LINES } from './partners';
import { SCENE_LIST } from './scenes';

/**
 * The friendship text, and how it joins each person's dialogue (POW-M6-09). A heart event is a chain
 * of nodes that a talk starts at once its hearts are reached (and its phase, if it names one). A deed
 * line is one node, said once, that a talk starts at once the deed is done. Gift answers, unlock lines,
 * help and partner lines are looked up by key by the sheet and the notices.
 */

const strings: Record<string, string> = {};

export const giftKey = (npc: string, kind: string): string => `friends.${npc}.gift.${kind}`;
export const unlockKey = (npc: string, level: number): string => `friends.${npc}.unlock.${level}`;
export const helpKey = (npc: string, what: 'ask' | 'done'): string => `friends.${npc}.help.${what}`;
export const partnerKey = (npc: string, what: string): string => `friends.${npc}.partner.${what}`;

for (const d of Object.values(FRIEND_DEFS)) {
  for (const k of ['loved', 'liked', 'neutral', 'disliked'] as const)
    strings[giftKey(d.npc, k)] = d.gifts[k];
  for (const l of [1, 3, 5] as const) strings[unlockKey(d.npc, l)] = d.unlocks[l];
  strings[helpKey(d.npc, 'ask')] = d.help.ask;
  strings[helpKey(d.npc, 'done')] = d.help.done;
  d.deeds.forEach((e, i) => (strings[`friends.${d.npc}.deed.${i}`] = e.text));
  const p = PARTNER_LINES[d.npc];
  if (p) {
    strings[partnerKey(d.npc, 'wait')] = p.wait;
    strings[partnerKey(d.npc, 'moved')] = p.moved;
    strings[partnerKey(d.npc, 'parted')] = p.parted;
    strings[partnerKey(d.npc, 'gift')] = p.gift;
    p.says.forEach((s, i) => (strings[partnerKey(d.npc, `says.${i}`)] = s));
  }
}
for (const s of SCENE_LIST) s.lines.forEach((t, i) => (strings[`friends.${s.id}.${i}`] = t));

/** Every string the friendship content uses, for the dialogue string table. */
export const FRIEND_STRINGS: Readonly<Record<string, string>> = strings;

/** The node id of the first line of a heart event. */
export const sceneNode = (id: string, i = 0): string => `fs.${id}.${i}`;

/** Adds heart events and deed lines to each person's dialogue. */
export function withFriends(base: Readonly<Record<string, Dialogue>>): Record<string, Dialogue> {
  const out: Record<string, Dialogue> = { ...base };
  for (const d of Object.values(FRIEND_DEFS)) {
    const dlg = base[d.npc];
    if (!dlg) continue;
    const nodes: Record<string, DialogueNode> = { ...dlg.nodes };
    const lead: { if?: readonly Cond[]; node: string }[] = [];
    // Later hearts first: a person with two events waiting plays the deeper one.
    const mine = SCENE_LIST.filter((s) => s.npc === d.npc).sort((a, b) => b.hearts - a.hearts);
    for (const s of mine) {
      s.lines.forEach((_, i) => {
        const last = i === s.lines.length - 1;
        nodes[sceneNode(s.id, i)] = {
          id: sceneNode(s.id, i),
          text: `friends.${s.id}.${i}`,
          next: last ? null : sceneNode(s.id, i + 1),
          ...(last ? { do: [{ seeScene: s.id }] } : {}),
        };
      });
      lead.push({
        if: [{ scene: s.id }, ...(s.phases ? [{ phase: [...s.phases] } as Cond] : [])],
        node: sceneNode(s.id),
      });
    }
    // A deed line goes on to where the talk would have started.
    const after = dlg.entries[dlg.entries.length - 1]?.node ?? null;
    d.deeds.forEach((e, i) => {
      const flag = `friend.deed.${d.npc}.${i}`;
      nodes[`fd.${i}`] = {
        id: `fd.${i}`,
        text: `friends.${d.npc}.deed.${i}`,
        next: after,
        do: [{ setFlag: flag }],
      };
      lead.push({ if: [...e.if, { flag, not: true }], node: `fd.${i}` });
    });
    // A report that hands a request in always comes first: a heart event or a deed line never
    // stands between a finished job and the person who is owed it.
    let at = dlg.entries.findIndex((e) => !(e.if ?? []).some((c) => 'request' in c));
    if (at < 0) at = dlg.entries.length;
    out[d.npc] = {
      ...dlg,
      entries: [...dlg.entries.slice(0, at), ...lead, ...dlg.entries.slice(at)],
      nodes,
    };
  }
  return out;
}

/** Keeps `Choice` imported for the shape of the menu a UI may add later. */
export type FriendChoice = Choice;
