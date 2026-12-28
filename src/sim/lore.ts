import { FRAGMENT_BY_ID, inScript } from '../content/lore/fragments';
import { SCRIPT_CHARS } from '../content/lore/glyphs';
import { emit } from './kernel/events';
import { getComp } from './kernel/entities';
import type { SimState } from './state';
import { dayIndex } from './time';

/**
 * Old writing that was found (POW-M10-02, design/08 "Delivery rules"): which pieces, in the order they
 * were found, on what day, and what the player has written down for each mark of the old script. What the
 * pieces say is content and is never copied into a save, and nothing here adds anything up.
 */
export interface LoreState {
  found: { id: string; day: number }[];
  /** The player's own reading of a mark, by the letter it stands for. A wrong one is kept as written. */
  key: Record<string, string>;
}

export const newLore = (): LoreState => ({ found: [], key: {} });

/** What was found, or nothing yet. */
export const loreOf = (state: SimState): LoreState => state.lore ?? newLore();

export const hasFound = (state: SimState, id: string): boolean =>
  loreOf(state).found.some((f) => f.id === id);

/** Reads a saved state's part, keeping only what still exists. */
export function normalLore(raw: LoreState | undefined): LoreState | undefined {
  if (!raw) return undefined;
  const seen = new Set<string>();
  return {
    found: (raw.found ?? []).filter(
      (f) => FRAGMENT_BY_ID[f.id] !== undefined && !seen.has(f.id) && seen.add(f.id),
    ),
    key: Object.fromEntries(
      Object.entries(raw.key ?? {}).filter(([a, b]) => isMark(a) && isMark(b)),
    ),
  };
}

export const isMark = (c: unknown): c is string =>
  typeof c === 'string' && SCRIPT_CHARS.includes(c);

/** Keeps each piece the first time it is read. Runs after the fixtures, on what they sent. */
export function loreSystem(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (e?.type !== 'loreRead' || !getComp(state.entities, e.who, 'avatar')) continue;
    const def = FRAGMENT_BY_ID[e.piece];
    if (!def || hasFound(state, e.piece)) continue;
    (state.lore ??= newLore()).found.push({ id: e.piece, day: dayIndex(state.worldTick) });
    emit(state.events, { type: 'loreFound', who: e.who, piece: e.piece });
    // The old script teaches whoever reads it, the first time.
    if (inScript(def)) emit(state.events, { type: 'tabletRead', id: e.id, who: e.who });
  }
}

/** Writes down what the player takes a mark to be, or rubs it out. */
export function setMark(state: SimState, mark: string, as: string | null): void {
  const lore = (state.lore ??= newLore());
  if (as === null) delete lore.key[mark];
  else lore.key[mark] = as;
}
