/**
 * Slots (POW-M9-07): a hook that holds a sign, or a gap that holds a plank. What it
 * holds is in the fixture's `fed`, which is saved with it.
 */
import { FIXTURES } from '../content/world/fixtures';
import { getComp, query } from './kernel/entities';
import type { SimState } from './state';

/** True while a hook of this kind holds this sign. */
export const signOn = (state: SimState, rule: { hook: string; sign: string }): boolean =>
  query(state.entities, 'fixture').some((id) => {
    const f = getComp(state.entities, id, 'fixture');
    return f?.kind === rule.hook && (f.fed?.[0] ?? FIXTURES[rule.hook]?.dial?.[0]) === rule.sign;
  });

/** Which of its settings a dial stands at, by number, from 0 (POW-M9-08). */
export function dialAt(state: SimState, kind: string): number {
  const dial = FIXTURES[kind]?.dial;
  if (!dial) return 0;
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind) return Math.max(0, dial.indexOf(f.fed?.[0] ?? (dial[0] as string)));
  }
  return 0;
}

/** Turns a dial to a setting, wherever its other handles are. True when that changed anything. */
export function setDial(state: SimState, kind: string, to: string): boolean {
  const twin = FIXTURES[kind]?.twin;
  let turned = false;
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || !def?.dial || (f.kind !== kind && (twin === undefined || def.twin !== twin)))
      continue;
    if ((f.fed?.[0] ?? def.dial[0]) === to) continue;
    f.fed = [to];
    turned = true;
  }
  return turned;
}
