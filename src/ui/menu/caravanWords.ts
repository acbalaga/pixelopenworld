import { CARAVANS } from '../../content/balance/caravans';
import { CARAVAN_STRINGS as S } from '../../content/strings/caravans';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { fill } from '../../shared/text';
import { townOf } from '../../sim/automation/caravan';
import type { Trip } from '../../sim/automationState';
import type { SimEvent } from '../../sim/kernel/events';
import { stoneName } from '../../sim/waystoneAt';

/** An end of a caravan's route in words (POW-M11-09): the town's name, or the outpost's. */
export function endName(end: string): string {
  const region = townOf(end);
  return region === null ? (stoneName(UNWRITTEN, end) ?? end) : (S.towns[region] ?? region);
}

export const routeText = (t: Trip): string =>
  fill(S.job, { from: endName(t.from), to: endName(t.to) });

/** What a worker's card says of a caravan that waits, and how to get it going. Null while it does not. */
export function caravanFix(t: Trip, reason: string | undefined): string | null {
  const ends = { from: endName(t.from), to: endName(t.to) };
  if (reason === 'short') return fill(S.fix.short, ends);
  if (reason === 'load') return fill(townOf(t.from) ? S.fix.loadTown : S.fix.load, ends);
  return null;
}

/** Why a caravan cannot go, in words. */
export const denied = (why: string): string => fill(S.denied[why] ?? '', { n: CARAVANS.bartering });

/** The line a caravan gets on screen when it comes to the end of its road, or cannot be sent. */
export function caravanToast(e: SimEvent, who: number): string | null {
  if (e.type === 'caravanDenied' && e.who === who) return denied(e.why) || null;
  if (e.type !== 'caravanIn' || e.who !== who) return null;
  const line = townOf(e.to) === null ? S.unloaded : e.coin > 0 ? S.sold : S.nothing;
  return fill(line, { to: endName(e.to), coin: e.coin });
}
