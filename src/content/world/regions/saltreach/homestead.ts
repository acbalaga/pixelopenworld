import { FARMING } from '../../../balance/farming';
import { BRINEFIELD_PLOTS } from '../../stamps/saltreach';

/**
 * The Saltreach homestead plot (POW-M8-06 part C1, regions/03 section 4): Brinefield's six leased
 * plots, open to lease after Farming 15 on the same terms as Millbrook's (`FARMING.millbrook`). The
 * site is data: the save holds one set of leased plots and one homestead with no region, so wiring
 * the six plots into the farm state waits on a design decision (see the POW-M8-06C1 PR). A test
 * keeps the land as the stamp lays it out so the site is still free when that lands.
 */
export const SALTREACH_HOMESTEAD_SITE = {
  region: 'saltreach',
  /** Six 3 x 3 plots, three across and two down, in Brinefield stamp tiles (top left of each). */
  plots: BRINEFIELD_PLOTS,
  /** The Farming points a lease needs, the same step after the Farming Trial as Millbrook's. */
  minFarming: FARMING.millbrook.minFarming,
  /** Brinefield's Waystone stands at the well, in the yard between the farms. */
  waystone: 'brinefield',
} as const;
