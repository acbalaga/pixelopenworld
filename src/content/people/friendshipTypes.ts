import type { Cond } from '../dialogue/types';
import type { Season } from '../balance/time';

/** How often a help can be claimed. */
export type HelpEvery = 'day' | 'week' | 'season';

/**
 * A heart 5 help (design/13 section 7): small and bounded. `item` hands over goods, `repair` mends
 * one carried or worn item free (at the smith), `clerk` minds the player's stall for a day.
 */
export type HelpDef =
  | { kind: 'item'; item: string; qty: number; every: HelpEvery }
  | { kind: 'repair'; every: 'day' }
  | { kind: 'clerk'; every: 'week' };

/** What a threshold gives. One line says it, on the Hearts page and when it fires. */
export interface UnlockDef {
  at: 1 | 3 | 5;
  line: string;
  /** Heart 1 only: the person's shop takes 5% off. */
  discount?: true;
  /** A small gift of goods, or a recipe, once. */
  grant?: { item: string; qty: number } | { recipe: string };
  /** Heart 5 only. */
  help?: HelpDef;
}

/** A line that names something the player did. Said once, the first talk after it is true. */
export interface DeedLine {
  if: readonly Cond[];
  line: string;
}

/** The partner scene and the partner's few spoken lines. Present only for a person with `partner: true`. */
export interface PartnerText {
  /** The third heart event, at five hearts. 4 to 8 lines. */
  scene: readonly string[];
  /** Said when the player has a hearth token and the person is not yet a partner. */
  offer: string;
  /** Said when they move in. */
  yes: string;
  /** Said when the player has no house: they would like a home together, and wait. */
  wait: string;
  /** One chat line per season, said on a talk while they share the home. */
  chat: Readonly<Record<Season, string>>;
  /** Said when the player asks to end it, and the reply that follows. */
  endAsk: string;
  ended: string;
}

export interface FriendDef {
  npc: string;
  /** What they say to a gift, by how they take it. */
  reply: { loved: string; liked: string; neutral: string; disliked: string };
  unlocks: readonly [UnlockDef, UnlockDef, UnlockDef];
  /** At least two. */
  deeds: readonly DeedLine[];
  /** The scenes at 2 and 4 hearts: 4 to 8 lines each. */
  events: { 2: readonly string[]; 4: readonly string[] };
  partner?: PartnerText;
}
