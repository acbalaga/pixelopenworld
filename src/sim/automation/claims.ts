import { AUTOMATION as A } from '../../content/balance/automation';
import { CLAIMS, claimRegion } from '../../content/world/claims';
import { getComp, type EntityId } from '../kernel/entities';
import { spendCoin } from '../ledger';
import { renownIn } from '../renown';
import type { SimState } from '../state';

/** What a claim costs, in coin and in its region's Renown. */
export function claimPrice(id: string): { coin: number; renown: number } | null {
  const def = CLAIMS[id];
  return def ? { coin: def.price ?? A.claim.price, renown: def.renown ?? A.claim.renown } : null;
}

/**
 * Buys a gathering claim from its seller (POW-M7-04; by region and seller since POW-M8-08 part C1):
 * Edda's in Dawnmeadow, Greta's shafts in Ironvale. Renown in the claim's own region and coin, once,
 * kept forever. Sets the journal flag `claim:<id>` the talk reads, and `claimed:<region>` for the
 * region's first. Returns true if it was bought now.
 */
export function buyClaim(state: SimState, who: EntityId, id: string): boolean {
  const def = CLAIMS[id];
  const cost = claimPrice(id);
  const avatar = getComp(state.entities, who, 'avatar');
  const journal = getComp(state.entities, who, 'journal');
  if (!def || !cost || !avatar || !journal || state.automation.claims[id]) return false;
  if (renownIn(state, who, claimRegion(def)) < cost.renown || avatar.coin < cost.coin) return false;
  spendCoin(state, who, cost.coin, 'claim');
  state.automation.claims[id] = { id, crate: [] };
  journal.flags.push(`claim:${id}`);
  // The first claim in a region opens Thread stages that ask for one (POW-M8-08 part C2, t1).
  const region = `claimed:${claimRegion(def)}`;
  if (!journal.flags.includes(region)) journal.flags.push(region);
  return true;
}
