import { FAR, FAR_ODD as O } from '../../content/balance/unwritten';
import { ODD_PASSERS } from '../../content/world/unwritten/odd';
import { newFarState } from '../farState';
import { getComp, query } from '../kernel/entities';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { dayIndex } from '../time';
import type { Chunk } from '../world/chunk';
import { h32 } from '../world/fill/roll';
import { hasLeaf, layOdd, oddIn, oddMark, type OddSpot } from '../world/far/odd';

/** A few odd spots far out (POW-M11-05): which of its two pictures each has, and who stops by. */

const PASS = 611;

/** One that was come to stays as it was. The others go by the day it is. */
const formOf = (state: SimState, s: OddSpot): number =>
  state.far?.odd?.[s.id] ?? (state.lore?.keeper ? 1 : 0);

/** A chunk has come in: what is there is laid on it. */
export function oddsIn(state: SimState, c: Chunk): void {
  const s = oddIn(c.cx, c.cy);
  if (!s) return;
  const form = formOf(state, s);
  layOdd(c, s, form, form === 1 && state.lore?.keeper?.answer === 'keep' && hasLeaf(s));
}

/** The nearest one within so many chunks of the player. */
function beside(state: SimState, r: number): OddSpot | null {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (!p) return null;
  const t = feetTile(p);
  const [cx, cy] = [Math.floor(t.x / 32), Math.floor(t.y / 32)];
  for (let d = 0; d <= r; d++)
    for (let j = -d; j <= d; j++)
      for (let i = -d; i <= d; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue;
        const s = oddIn(cx + i, cy + j);
        if (s) return s;
      }
  return null;
}

/** Writes down how one stood when the player came by it. */
export function keepOdd(state: SimState): void {
  const s = beside(state, 1);
  if (!s || state.far?.odd?.[s.id] !== undefined) return;
  ((state.far ??= newFarState()).odd ??= {})[s.id] = formOf(state, s);
}

/** Whoever has stopped by one near the player today: who, where they stand and what they say. */
export function passer(
  state: SimState,
): { slot: number; x: number; y: number; line: string } | null {
  const s = beside(state, O.passReach);
  if (!s) return null;
  const roll = h32(
    (state.seed + FAR.seed) | 0,
    s.cx * 4096 + s.cy,
    dayIndex(state.worldTick),
    PASS,
  );
  if (roll % 100 >= O.passPct) return null;
  const who = ODD_PASSERS[Math.floor(roll / 100) % ODD_PASSERS.length]!;
  const at = oddMark(s, formOf(state, s), '@');
  return at ? { slot: who.slot, line: who.line, x: at.x * 16 + 8, y: at.y * 16 + 14 } : null;
}
