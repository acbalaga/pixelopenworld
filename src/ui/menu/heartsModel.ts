/**
 * What the Hearts page shows (POW-M6-09): everyone the player has met, their hearts, the next
 * thing the hearts unlock (named, not hidden), whether their help can be claimed, and the partner.
 * Pure: it reads the state and nothing else.
 */
import { FRIENDSHIP as F } from '../../content/balance/people';
import { NPCS } from '../../content/dialogue';
import { PEOPLE } from '../../content/people';
import { FRIENDS } from '../../content/people/friendship';
import { HEART_STRINGS as H } from '../../content/strings/hearts';
import { heartsOf, helpReady } from '../../sim/friendship';
import type { SimState } from '../../sim/state';

export interface HeartRow {
  npc: string;
  name: string;
  hearts: number;
  /** "2 of 5 hearts". */
  label: string;
  /** What the next threshold gives, or the line that says there is nothing more. */
  next: string;
  helpReady: boolean;
}

export interface HeartsView {
  rows: HeartRow[];
  partner: string | null;
  basket: number;
}

const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

export function heartsView(state: SimState): HeartsView {
  const f = state.friends;
  const rows: HeartRow[] = [];
  for (const npc of Object.keys(PEOPLE)) {
    if ((f.points[npc] ?? 0) <= 0 && f.talked[npc] === undefined) continue;
    const hearts = heartsOf(state, npc);
    const nextU = FRIENDS[npc]?.unlocks.find((u) => u.at > hearts);
    rows.push({
      npc,
      name: NPCS[npc]?.name ?? npc,
      hearts,
      label: fill(H.hearts, { n: hearts }),
      next: nextU ? fill(H.next, { n: nextU.at, line: nextU.line }) : H.all,
      helpReady: helpReady(state, npc),
    });
  }
  const partner = f.partner ? (NPCS[f.partner]?.name ?? f.partner) : null;
  return { rows, partner, basket: f.basket.reduce((n, b) => n + b.qty, 0) };
}

export const heartsMax = F.heartAt.length;
