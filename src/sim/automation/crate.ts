import { CLAIMS, claimRegion } from '../../content/world/claims';
import { addStack } from '../items';
import { emit } from '../kernel/events';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { storeOf } from './places';

/**
 * A claim's crate, stocked by hand (POW-M7-20). Standing anywhere inside a claim you own, a stack
 * moves between the bag and the crate whole, as at the storehouse chest. This is how a pick, an
 * axe, feed and fuel reach the workers there; before it, nothing could, and every Routine at a
 * claim stopped waiting for a tool.
 */

/** The bought claim whose rectangle the avatar stands in, or null. */
export function claimAt(state: SimState, who: EntityId): string | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  const tx = Math.floor(p.x / 256 / 16);
  const ty = Math.floor(p.y / 256 / 16);
  for (const id of Object.keys(state.automation.claims)) {
    const c = CLAIMS[id];
    // A claim stands in its own region: Ironvale's shafts share tile numbers with Dawnmeadow. The
    // slice (the developer and test map) is laid out as Dawnmeadow.
    const here = !state.region || state.region === 'slice' ? 'dawnmeadow' : state.region;
    if (!c || claimRegion(c) !== here) continue;
    if (tx >= c.x0 && tx <= c.x1 && ty >= c.y0 && ty <= c.y1) return id;
  }
  return null;
}

/** Moves the stack in bag slot `slot` into the crate (`in`), or crate slot `slot` into the bag. */
export function moveCrate(
  state: SimState,
  who: EntityId,
  claim: string,
  dir: 'in' | 'out',
  slot: number,
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || claimAt(state, who) !== claim) return false;
  const crate = storeOf(state, who, `claim:${claim}`);
  if (!crate) return false;
  const from = dir === 'in' ? inv.slots : crate;
  const to = dir === 'in' ? crate : inv.slots;
  const stack = from[slot];
  if (!stack) return false;
  const left = addStack(to, stack);
  const moved = stack.qty - left;
  if (moved === 0) return false;
  if (left === 0) from[slot] = null;
  else stack.qty = left;
  emit(state.events, { type: 'storageMoved', who, item: stack.item, qty: moved, dir });
  return true;
}
