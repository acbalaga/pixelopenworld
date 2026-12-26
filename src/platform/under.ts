/**
 * Brings the code that only the Undercroft needs (POW-M9-09): its rooms' rules, its bosses' turns, what it draws
 * and what it says. `platform/world/packs` loads this with the region's pack, before the pack is
 * registered, so the region is never entered without it. Tests and tools bring it with every pack.
 */
import { bringUnderView } from '../render/under/hook';
import { deepFrame, drawDeaf, drawOver } from '../render/under/deep';
import { drawUndercroft } from '../render/under/view';
import { UNDER_SIM } from '../sim/under';
import { bringUnderSim } from '../sim/under/hook';
import { underLine } from '../ui/under/lines';

export function bringUnder(): void {
  bringUnderSim(UNDER_SIM);
  bringUnderView({
    draw: drawUndercroft,
    frame: deepFrame,
    dark: drawDeaf,
    over: drawOver,
    says: underLine,
  });
}
