import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/**
 * True while one press is all that is asked of the player: a swing at a node, a line in the water, a
 * hand held out to a creature, a song (POW-M12-15). A press anywhere then does what the context
 * button does. A fish being reeled in is held, not pressed, and a craft's step has rules of its own.
 */
export function pressPlays(state: SimState, who: EntityId): boolean {
  const g = getComp(state.entities, who, 'gather');
  if (g) return g.fish?.phase !== 'reel';
  return state.tameTry?.who === who || state.stage?.who === who;
}
