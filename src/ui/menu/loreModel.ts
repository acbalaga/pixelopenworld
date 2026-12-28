import { LORE } from '../../content/balance/lore';
import { FRAGMENT_BY_ID, inScript, type FragmentDef } from '../../content/lore/fragments';
import { strokesOf } from '../../content/lore/glyphs';
import { LATE } from '../../content/strings/late';
import type { EntityId } from '../../sim/kernel/entities';
import { loreOf } from '../../sim/lore';
import type { SimState } from '../../sim/state';
import { TIME } from '../../content/balance/time';

/**
 * Reading what was found (POW-M10-02, 03). Everything here starts from the found pieces, so a text the
 * player has not found cannot come out of it.
 */
export interface FoundPiece {
  def: FragmentDef;
  text: string;
  place: string;
  /** The first tick of the day it was found, for a date. */
  tick: number;
}

const dayTicks = TIME.phases.reduce((n, p) => n + p.minutes, 0) * TIME.ticksPerMinute;

/** Every piece found, in the order they were. */
export const foundPieces = (state: SimState): FoundPiece[] =>
  loreOf(state).found.map((f) => ({
    def: FRAGMENT_BY_ID[f.id]!,
    text: LATE.lore[f.id] ?? '',
    place: LATE.lorePlaces[f.id] ?? '',
    tick: f.day * dayTicks,
  }));

/** One mark the player has met: what it stands for, how often it was seen, and whether it is read. */
export interface MarkRow {
  /** Its place in the order the marks were met, from 1. The only name shown for an unread one. */
  n: number;
  char: string;
  seen: number;
  known: boolean;
  /** What the player wrote down for it, if they did. */
  note: string | null;
}

const isNumeral = (c: string): boolean => c >= '0' && c <= '9';

/** How often a mark has to be seen before it is known, by the reader's Deciphering. */
export const seenNeeded = (char: string, points: number): number =>
  isNumeral(char)
    ? Math.max(LORE.numeralLeast, Math.round(LORE.numeralSeen - points * LORE.numeralPerPoint))
    : Math.max(LORE.letterLeast, Math.round(LORE.letterSeen - points * LORE.perPoint));

/** The marks met so far, in the order they were met. */
export function marksMet(state: SimState, who: EntityId): MarkRow[] {
  const points = state.entities.comps.skills[who]?.points['skill.deciphering'] ?? 0;
  const key = loreOf(state).key;
  const seen = new Map<string, number>();
  for (const p of foundPieces(state)) {
    if (!inScript(p.def)) continue;
    for (const c of p.text.toLowerCase()) if (strokesOf(c)) seen.set(c, (seen.get(c) ?? 0) + 1);
  }
  // Whoever has read the chart has every mark written down, met in the world or not.
  for (const c of Object.keys(key)) if (!seen.has(c)) seen.set(c, 0);
  return [...seen].map(([char, n], i) => ({
    n: i + 1,
    char,
    seen: n,
    // A right note reads the mark at once, with no skill at all. A wrong one stays a note.
    known: n >= seenNeeded(char, points) || key[char] === char,
    note: key[char] ?? null,
  }));
}

/** A letter of a piece as it can be shown. */
export type Shown =
  | { is: 'text'; c: string }
  /** The player's own note over a mark. */
  | { is: 'note'; c: string }
  | { is: 'mark'; char: string; n: number };

/** A text in the old script as this reader sees it, word by word. A new line is a word of its own. */
export function readScript(text: string, marks: readonly MarkRow[]): Shown[][] {
  const by = new Map(marks.map((m) => [m.char, m]));
  return text.split(/ |(?<=\n)|(?=\n)/).map((word) =>
    [...word].map((c): Shown => {
      const char = c.toLowerCase();
      if (!strokesOf(char)) return { is: 'text', c };
      const m = by.get(char);
      if (m?.known) return { is: 'text', c };
      if (m?.note) return { is: 'note', c: m.note };
      return { is: 'mark', char, n: m?.n ?? 0 };
    }),
  );
}
