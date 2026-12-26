/** All of the Undercroft's own rules, for `platform/under` to bring (POW-M9-09). */
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { inUndercroft } from '../undercroft';
import { undercroftBossTurn } from './bosses';
import type { UnderSim } from './hook';
import { ironOn, ironSystem, pullOn } from './iron';
import { lampSystem } from './lamps';
import { useRope } from './rope';
import { sleeperWakes, stirs, useLull, useWick, wickSystem } from './sleep';
import { allEars, heardBy, soundSystem } from './sound';
import { straightSystem, twoOf, useDoor } from './straight';
import { usePan, usePile, weightOf, weightSystem } from './weight';
import { UNDERCROFT as UC } from '../../content/balance/undercroft';

/** A hand on something with a rule of its own. True when that was all there was to it. */
function use(state: SimState, who: EntityId, id: EntityId): boolean {
  const kind = getComp(state.entities, id, 'fixture')?.kind ?? '';
  const r = FIXTURES[kind]?.under;
  if (r?.is === 'pile') usePile(state, who, kind, r.most);
  else if (r?.is === 'pan') usePan(state, who, kind);
  else if (r?.is === 'again') useDoor(state, who, id, r);
  else if (r?.is === 'wick') useWick(state, who, id, r);
  else if (r?.is === 'lull') useLull(state, who, id, r);
  else return false;
  return true;
}

/** How far off something of the deep notices somebody, percent of its own reach. */
function notices(state: SimState, creature: string, by: EntityId, who: EntityId): number {
  if (allEars(creature)) return heardBy(state, by, UC.sound.loses)?.by === who ? 100 : 0;
  if (creature === 'creature.filing_swarm') return 45 + 30 * Math.min(6, ironOn(state, who));
  if (creature === 'creature.same_again') return twoOf(state, by) ? 100 : 0;
  if (creature === 'creature.dream') return stirs(state) ? 100 : 0;
  return 100;
}

export const UNDER_SIM: UnderSim = {
  system(state) {
    if (inUndercroft(state) && state.events.list.some((e) => e.type === 'roomChanged'))
      state.deep = undefined;
    lampSystem(state);
    if (!inUndercroft(state)) return;
    wickSystem(state);
    ironSystem(state);
    soundSystem(state);
    weightSystem(state);
    straightSystem(state);
  },
  bossTurn: (state, id, def, hands) =>
    undercroftBossTurn(state, id, def, hands) || sleeperWakes(state, id, def, hands),
  useRope,
  use,
  notices,
  pressed: (state, who, exact) => weightOf(state, who) === exact,
  weight: weightOf,
  pull: pullOn,
};
