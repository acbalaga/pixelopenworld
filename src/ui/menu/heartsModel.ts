import { FRIENDSHIP as F } from '../../content/balance/people';
import { NPCS, SHOPS } from '../../content/dialogue';
import { DIALOGUE_STRINGS } from '../../content/strings/dialogue';
import { PEOPLE } from '../../content/people';
import { giftKey, helpKey, partnerKey, unlockKey } from '../../content/people/dialogue';
import { FRIEND_DEFS } from '../../content/people/friends';
import { RECIPES } from '../../content/items/recipes';
import { HEART_STRINGS as H } from '../../content/strings/hearts';
import type { SimEvent } from '../../sim/kernel/events';
import { heartsOf, metPeople } from '../../sim/friendship';
import type { SimState } from '../../sim/state';
import { recipeName } from './recipeModel';

/** One person on the Hearts page. */
export interface HeartRow {
  npc: string;
  name: string;
  role: string;
  hearts: number;
  points: string;
  /** The next unlock, named, or the line that says there is none. */
  next: string;
  partner: boolean;
}

const fill = (t: string, v: Record<string, string>): string =>
  Object.entries(v).reduce((s, [k, x]) => s.split(`{${k}}`).join(x), t);

/** What heart `level` opens for a person, in words. */
export function unlockName(npc: string, level: 1 | 3 | 5): string {
  const d = FRIEND_DEFS[npc];
  if (!d) return '';
  if (level === 1) {
    const shop = Object.values(SHOPS).some((s) => s.npc === npc);
    return shop ? fill(H.unlockNames.shopPct, { n: String(F.discountPct) }) : H.unlockNames.welcome;
  }
  if (level === 3) {
    const r = d.recipe ? RECIPES[d.recipe] : undefined;
    return r ? fill(H.unlockNames.recipe, { recipe: recipeName(r) }) : H.unlockNames.welcome;
  }
  return fill(H.unlockNames.help, { help: d.help.ask });
}

/** Everyone the avatar has met, in the order of the people list, with their hearts and next unlock. */
export function heartsView(state: SimState): { rows: HeartRow[] } {
  const rows = metPeople(state).map((npc): HeartRow => {
    const hearts = heartsOf(state, npc);
    const level = ([1, 3, 5] as const).find((l) => l > hearts);
    return {
      npc,
      name: NPCS[npc]?.name ?? npc,
      role: PEOPLE[npc]?.role ?? '',
      hearts,
      points: fill(H.points, { n: String(state.friends.pts[npc] ?? 0) }),
      next:
        level === undefined
          ? H.allUnlocked
          : fill(H.next, { level: String(level), what: unlockName(npc, level) }),
      partner: state.friends.partner?.id === npc,
    };
  });
  return { rows };
}

const text = (key: string): string => DIALOGUE_STRINGS[key] ?? key;

/** The words a friendship event gets, or null. `who` is the player's avatar. */
export function heartNotice(
  e: SimEvent,
  state: SimState,
  who: number,
): { text: string; key: string } | null {
  if (!('who' in e) || e.who !== who) return null;
  const name = (id: string): string =>
    NPCS[id]?.name ?? (state.friends.partner?.id === id ? state.friends.partner.name : id);
  const traveler = (id: string): boolean => id.startsWith('traveler:');
  switch (e.type) {
    case 'heartsUp':
      return {
        text: fill(H.notice.heartsUp, { name: name(e.npc), n: String(e.hearts) }),
        key: `hearts.${e.npc}`,
      };
    case 'friendUnlock':
      return {
        text: fill(H.notice.unlock, { name: name(e.npc), line: text(unlockKey(e.npc, e.level)) }),
        key: `unlock.${e.npc}.${e.level}`,
      };
    case 'helped':
      return { text: text(helpKey(e.npc, 'done')), key: `help.${e.npc}` };
    case 'giftDenied': {
      const t =
        (H.gift as Record<string, string>)[e.reason] ?? (H.ask as Record<string, string>)[e.reason];
      return t ? { text: t, key: 'gift.denied' } : null;
    }
    case 'partnerWaits':
      return {
        text: traveler(e.npc)
          ? fill(H.traveler.wait, { name: name(e.npc) })
          : text(partnerKey(e.npc, 'wait')),
        key: 'partner.waits',
      };
    case 'partnerMoved':
      return {
        text: traveler(e.npc)
          ? fill(H.traveler.moved, { name: name(e.npc) })
          : text(partnerKey(e.npc, 'moved')),
        key: 'partner.moved',
      };
    case 'partnerParted':
      return {
        text: traveler(e.npc)
          ? fill(H.traveler.parted, { name: name(e.npc) })
          : text(partnerKey(e.npc, 'parted')),
        key: 'partner.parted',
      };
    case 'partnerGift':
      return {
        text: traveler(e.npc)
          ? fill(H.traveler.gift, { name: name(e.npc) })
          : text(partnerKey(e.npc, 'gift')),
        key: 'partner.gift',
      };
    case 'partnerSays':
      return {
        text: traveler(e.npc)
          ? fill(H.traveler.says[e.line] ?? '', { name: name(e.npc) })
          : `${name(e.npc)}: ${text(partnerKey(e.npc, `says.${e.line}`))}`,
        key: 'partner.says',
      };
    default:
      return null;
  }
}

/** How a person answers a gift, as the line they say. */
export const giftLine = (npc: string, kind: string): string => text(giftKey(npc, kind));
