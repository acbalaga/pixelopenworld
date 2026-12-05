import { AUTOMATION as A } from '../../content/balance/automation';
import { CLAIMS } from '../../content/world/claims';
import { getComp, type EntityId } from '../kernel/entities';
import { spendCoin } from '../ledger';
import { renownIn } from '../renown';
import type { SimState } from '../state';

/**
 * Buys a gathering claim from Edda (POW-M7-04): Renown and coin, once, kept forever. Sets the
 * journal flag `claim:<id>` the talk reads. Returns true if it was bought now.
 */
export function buyClaim(state: SimState, who: EntityId, id: string): boolean {
  const def = CLAIMS[id];
  const avatar = getComp(state.entities, who, 'avatar');
  const journal = getComp(state.entities, who, 'journal');
  if (!def || !avatar || !journal || state.automation.claims[id]) return false;
  if (renownIn(state, who, 'dawnmeadow') < A.claim.renown || avatar.coin < A.claim.price)
    return false;
  spendCoin(state, who, A.claim.price, 'claim');
  state.automation.claims[id] = { id, crate: [] };
  journal.flags.push(`claim:${id}`);
  return true;
}
