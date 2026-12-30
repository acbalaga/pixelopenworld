/**
 * Brings the code that only the Unwritten needs (POW-M11-02): its lands' rules and its creatures' twists.
 * `platform/world/packs` loads this with the region's pack, before the pack is registered, so the region is
 * never entered without it. Tests and tools bring it with every pack.
 */
import { FAR_SIM } from '../sim/far';
import { bringFarSim } from '../sim/far/hook';

export function bringFar(): void {
  bringFarSim(FAR_SIM);
}
