import { letterIds } from '../content/chat/letters/ids';
import { TALLY, WHOLE_FLAG } from '../content/completion/types';
import { FRAGMENTS } from '../content/lore/fragments';
import { PLACES } from '../content/lore/theory';
import { PATHS } from '../content/paths';
import { SKILLS } from '../content/skills';
import { WAYSTONES } from '../content/world/waystones';
import { getComp, type EntityId } from './kernel/entities';
import { hasFound, loreOf } from './lore';
import { deliver } from './mail';
import type { SimState } from './state';
import { dayIndexOf, localMinute } from './travelers/schedule';
import { regardNow } from './travelers/social';

/**
 * The one thing that happens when the tally is whole (POW-M10-10): a letter, from whoever thinks most of
 * the player. The page counts with lists the sim does not load, so the page says when, and the sim holds
 * it to everything it can count by itself.
 */
export function wholeTally(state: SimState, who: EntityId): void {
  const journal = getComp(state.entities, who, 'journal');
  if (!journal || journal.flags.includes(WHOLE_FLAG) || !couldBeWhole(state, who)) return;
  if (!state.clock || state.travelers.length === 0) return;
  const nowMin = localMinute(state.clock.nowMs, state.clock.tzOffsetMin);
  let best = 0;
  state.travelers.forEach((t, i) => {
    if (regardNow(t, nowMin) > regardNow(state.travelers[best]!, nowMin)) best = i;
  });
  const sent = deliver(state, {
    slot: best,
    tpl: letterIds('whole')[0]!,
    day: dayIndexOf(nowMin),
    subject: 0,
    item: '',
    qty: 0,
    coin: 0,
  });
  if (sent) journal.flags.push(WHOLE_FLAG);
}

function couldBeWhole(state: SimState, who: EntityId): boolean {
  const points = getComp(state.entities, who, 'skills')?.points ?? {};
  const earned = getComp(state.entities, who, 'paths')?.earned ?? [];
  return (
    Object.keys(SKILLS).every((id) => (points[id] ?? 0) >= TALLY.master) &&
    Object.values(PATHS).every((p) => p.hidden || earned.includes(p.id)) &&
    Object.entries(WAYSTONES).every(([region, l]) =>
      l.every((w) => state.map.waystones.includes(`${region}:${w.id}`)),
    ) &&
    FRAGMENTS.every((f) => hasFound(state, f.id)) &&
    loreOf(state).been.length === PLACES
  );
}
