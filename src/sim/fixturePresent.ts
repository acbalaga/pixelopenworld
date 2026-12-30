import type { FixtureDef } from '../content/world/fixtures';
import { campOn } from '../content/world/camps';
import { sandSet } from '../content/world/weather';
import { getComp, query, type EntityId } from './kernel/entities';
import type { SimState } from './state';
import { currentWeather, dayIndex, dayPhase, minuteOfDay } from './time';

/**
 * Whether a fixture that is only there at times is there just now: for this avatar (`present`,
 * POW-M9-05 part B), or for everyone (`when`, POW-M9-06).
 */
export function isPresent(state: SimState, who: EntityId, def: FixtureDef): boolean {
  if (def.when) {
    const w = def.when;
    const day = dayIndex(state.worldTick);
    if ('camp' in w) return campOn(day).id === w.camp;
    if ('sand' in w)
      return sandSet(state.region ?? '', state.seed, day, minuteOfDay(state.worldTick)) === w.sand;
    const sky = currentWeather(state);
    return dayPhase(state.worldTick) === 'day' && (sky === 'clear' || sky === 'heat');
  }
  if (!def.present) return true;
  const journal = getComp(state.entities, who, 'journal');
  if ('request' in def.present) return journal?.requests[def.present.request]?.state === 'done';
  if ('undone' in def.present) return journal?.requests[def.present.undone]?.state !== 'done';
  const flags = journal?.flags ?? [];
  const { from, until } = def.present;
  return (
    (from === undefined || flags.includes(from)) && !(until !== undefined && flags.includes(until))
  );
}

/** True if a fixture of this kind stands open (broken, switched on, pressed, filled). */
export function fixtureOpen(state: SimState, kind: string): boolean {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind && f.open) return true;
  }
  return false;
}
