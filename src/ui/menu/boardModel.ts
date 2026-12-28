import { BOARD } from '../../content/lore/theory';
import { FRAGMENTS } from '../../content/lore/fragments';
import { LORE_S } from '../../content/strings/lorePage';
import { loreOf } from '../../sim/lore';
import type { SimState } from '../../sim/state';
import { foundPieces, type FoundPiece } from './loreModel';

/**
 * The player's own piles of found writing (POW-M10-05). It says what is on each and nothing about whether it
 * is right: there is no such field here to show by mistake.
 */
export interface PileRow {
  index: number;
  name: string;
  tag: string | null;
  count: string;
}

const count = (n: number): string =>
  n === 0 ? LORE_S.empty : n === 1 ? LORE_S.one : LORE_S.many.replace('{n}', String(n));

export const piles = (state: SimState): PileRow[] =>
  loreOf(state).board.map((g, index) => ({
    index,
    name: LORE_S.group.replace('{n}', String(index + 1)),
    tag: LORE_S.tags[g.tag] ?? null,
    count: count(g.cards.length),
  }));

export const canStartPile = (state: SimState): boolean =>
  loreOf(state).board.length < BOARD.groups && loreOf(state).found.length > 0;

export interface PileView extends PileRow {
  on: FoundPiece[];
  /** Every other found piece, newest first, so what was just found is at hand. */
  off: FoundPiece[];
  full: boolean;
  tagIndex: number;
}

export function pileView(state: SimState, index: number): PileView | null {
  const g = loreOf(state).board[index];
  const row = piles(state)[index];
  if (!g || !row) return null;
  const all = foundPieces(state);
  return {
    ...row,
    on: g.cards.flatMap((id) => all.filter((p) => p.def.id === id)),
    off: all.filter((p) => !g.cards.includes(p.def.id)).reverse(),
    full: g.cards.length >= BOARD.cards,
    tagIndex: g.tag,
  };
}

/** The rooms behind the doors that the player has stood in, by name, and how much there is to find once one has. */
export function roomsSeen(state: SimState): { names: string[]; found: string | null } {
  const lore = loreOf(state);
  const n = lore.found.filter((f) => !f.id.startsWith('s_')).length;
  return {
    names: lore.been.map((k) => LORE_S.rooms[k - 1]!),
    found:
      lore.been.length > 0
        ? LORE_S.countOf.replace('{n}', String(n)).replace('{all}', String(FRAGMENTS.length))
        : null,
  };
}
