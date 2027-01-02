import { formOf } from '../forms';
import { creatureName, CREATURE_IDS } from '../../content/regionIndex';
import { PLACE_NAMES } from '../../content/chat/names';
import { HELLO_CHIPS, MEMORY_CHIPS, MEMORY_LINES, type Reply } from '../../content/chat/social';
import type { Category, Rumor } from '../../content/chat/types';
import { TALK } from '../../content/balance/chat';
import { rumorsOf } from '../../content/registry';
import { ITEMS } from '../../content/items';
import { PATHS } from '../../content/paths';
import { SKILLS } from '../../content/skills';
import { ITEM_STRINGS } from '../../content/strings/items';
import { PATH_STRINGS } from '../../content/strings/paths';
import { MEMORY_KINDS } from '../../content/travelers/types';
import { findAvatar } from '../../shared/summary';
import { query } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import { OTHER_BOARDS } from '../rankings/boards';
import { currentRegion } from '../region';
import type { SimState } from '../state';
import { PLACE_LIST, SKILL_LIST } from '../travelers/lists';
import type { TravelerIdentity } from '../travelers/types';
import type { Ctx } from './engine';

/**
 * What the parts of chat share: the offers of reply chips, who is near the player, the names a line
 * is filled with, and the pick of a line that suits its speaker. Pure reads of the sim state. It
 * imports the engine for types only, so nothing here closes an import cycle.
 */

/** What the player may answer with, per Traveler and channel, until they answer or it goes stale. */
export interface Offer {
  slot: number;
  category: Category | 'request' | 'hello' | 'duelAsk' | 'guildAsk' | 'talk';
  chips: string[];
  channel: 'local' | 'whisper';
  minute: number;
}

/**
 * Key of a Traveler's open offer in one channel. One per channel, not one per Traveler: a
 * greeting said in Local must not replace a friend request whispered a moment before, or the
 * player's answer to the request is dropped.
 */
export const offerKey = (slot: number, channel: Offer['channel']): number =>
  slot * 2 + (channel === 'whisper' ? 1 : 0);

/** Stores an offer, replacing only the same Traveler's offer in the same channel. */
export function putOffer(chat: { offers: Map<number, Offer> }, o: Offer): void {
  chat.offers.set(offerKey(o.slot, o.channel), o);
}

/** The Traveler's open offer that holds `chip`, the newest if both channels do. */
export function offerWith(
  chat: { offers: Map<number, Offer> },
  slot: number,
  chip: string,
): Offer | undefined {
  const a = chat.offers.get(offerKey(slot, 'local'));
  const b = chat.offers.get(offerKey(slot, 'whisper'));
  const has = (o: Offer | undefined): o is Offer => !!o && o.chips.includes(chip);
  if (has(a) && has(b)) return a.minute > b.minute ? a : b;
  return has(a) ? a : has(b) ? b : undefined;
}

/**
 * A line from a list that suits the speaker: their temper and their archetype. A text said lately
 * (`skip`) is passed over while another fits, so nobody repeats themselves word for word.
 */
export function pickReply(
  list: readonly Reply[],
  t: TravelerIdentity,
  d: () => number,
  skip: readonly string[] = [],
): string {
  const fit = list.filter(
    (r) =>
      (!r.temper || r.temper === t.temper) && (!r.archetype || r.archetype.includes(t.archetype)),
  );
  const fresh = fit.filter((r) => !skip.includes(r.text));
  const pool = fresh.length > 0 ? fresh : fit.length > 0 ? fit : list;
  return (pool[Math.floor(d() * pool.length)] as Reply).text;
}

// ---- Names ----

/**
 * One of these rumors, picked with one throw of the dice (0 to 1). People mostly repeat what is said
 * about the land the player is in (POW-M12-25), and now and then something from further off.
 */
export function localRumor(
  state: SimState,
  pool: readonly Rumor[],
  dice: number,
): Rumor | undefined {
  const here = rumorsOf(currentRegion(state));
  const near = pool.filter((r) => here.includes(r));
  const share = TALK.localRumors;
  if (near.length === 0 || near.length === pool.length) return pool[Math.floor(dice * pool.length)];
  return dice < share
    ? near[Math.floor((dice / share) * near.length)]
    : pool[Math.floor(((dice - share) / (1 - share)) * pool.length)];
}

export const itemName = (id: string): string | undefined => {
  const def = ITEMS[id];
  return def ? ITEM_STRINGS[def.nameKey] : undefined;
};

/** The title a Path puts over the avatar. */
export const pathTitle = (id: string): string | undefined =>
  PATH_STRINGS[PATHS[id]?.titleKey ?? ''];

export const placeName = (index: number): string | undefined =>
  PLACE_NAMES[PLACE_LIST[index] ?? ''];

/** A Traveler's best skill and its rank, to the nearest five below. */
export function topRank(
  state: SimState,
  t: TravelerIdentity,
): { skill: string; rank: number } | null {
  let best: [number, number] | null = null;
  for (const [s, p] of state.travelers[t.slot]!.build) if (!best || p > best[1]) best = [s, p];
  if (!best) return null;
  return { skill: SKILL_LIST[best[0]] as string, rank: Math.floor(best[1] / 5) * 5 };
}

export const boardIds: readonly string[] = [...SKILL_LIST, ...OTHER_BOARDS];

const boardName = (idx: number): string => {
  const id = boardIds[idx] ?? '';
  return SKILLS[id]?.name ?? id.replace(/^board\./, '');
};

/** The name a memory subject reads as in a line. */
export function subjectName(kind: number, subject: number): string {
  const k = MEMORY_KINDS[kind];
  if (k === 'foughtNear') return creatureName(CREATURE_IDS[subject] ?? '') ?? '';
  if (k === 'passedOnBoard') return boardName(subject);
  return '';
}

export function daysAgoText(day: number, today: number): string {
  const n = Math.max(0, today - day);
  return n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
}

/** The text of a memory line for a Traveler's newest memory, or null if none can be filled. */
export function memoryText(
  c: Ctx,
  slot: number,
  d: () => number,
): { text: string; chips: string[] } | null {
  const life = c.state.travelers[slot]!;
  for (let i = life.memory.length - 1; i >= 0; i--) {
    const m = life.memory[i]!;
    const kind = MEMORY_KINDS[m.kind];
    const lines = kind ? MEMORY_LINES[kind] : undefined;
    if (!lines) continue;
    const subject = subjectName(m.kind, m.subject);
    const fit = lines.filter((t) => subject !== '' || !t.includes('{memory.subject}'));
    if (fit.length === 0) continue;
    const text = (fit[Math.floor(d() * fit.length)] as string)
      .replace(/\{memory\.subject\}/g, subject)
      .replace(/\{memory\.daysAgo\}/g, daysAgoText(m.day, c.day));
    return { text, chips: [...(MEMORY_CHIPS[kind!] ?? HELLO_CHIPS)] };
  }
  return null;
}

// ---- Who is near ----

function avatarPos(state: SimState): { x: number; y: number } | null {
  const me = findAvatar(state);
  const p = me === null ? undefined : state.entities.comps.pos[me];
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX } : null;
}

/** Promoted Travelers within `px` of the player, nearest first, by slot. */
export function slotsWithin(state: SimState, px: number): { slot: number; d: number }[] {
  const me = avatarPos(state);
  if (!me || !state.crowd) return [];
  const out: { slot: number; d: number }[] = [];
  for (const [id, ent] of state.crowd.ents) {
    const p = state.entities.comps.pos[id];
    const d = p ? Math.hypot(p.x / SUBPX - me.x, p.y / SUBPX - me.y) : Infinity;
    if (d <= px) out.push({ slot: ent.slot, d });
  }
  return out.sort((a, b) => a.d - b.d || a.slot - b.slot);
}

/** Promoted Travelers within `px` of the player, by slot, in the order they were promoted. */
export function nearSlots(c: Ctx, px: number): number[] {
  // Nobody is near someone they cannot see (POW-M10-09).
  const me = findAvatar(c.state);
  if (me !== null && formOf(c.state, me)?.unseen) return [];
  const near = new Set(slotsWithin(c.state, px).map((n) => n.slot));
  return [...c.state.crowd!.ents.values()].map((e) => e.slot).filter((s) => near.has(s));
}

/** Creature brains that mean a fight is on, not a look from across a field. */
const FIGHTING: ReadonlySet<string> = new Set(['approach', 'retreat', 'burrow', 'surface']);

/** Is the player in a fight: a duel, or a live creature coming for them. */
export function playerFighting(state: SimState): boolean {
  if (state.duel) return true;
  const me = findAvatar(state);
  if (me === null) return false;
  const C = state.entities.comps;
  for (const id of query(state.entities, 'ai', 'fighter')) {
    const a = C.ai[id]!;
    if (a.target === me && FIGHTING.has(a.state) && C.fighter[id]!.state !== 'dead') return true;
  }
  return false;
}

/** An item in a sentence, for a line that must say something. */
export const itemWord = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? 'something';
};
