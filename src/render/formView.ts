import { FORM } from '../content/forms';
import { isAlive, query } from '../sim/kernel/entities';
import { formOf, formNoticePct } from '../sim/forms';
import type { SimState } from '../sim/state';
import { feetTile } from '../sim/tide';

/** How the shapes look on the screen (POW-M10-09), and what a wolf knows. Pure. */

/** How solid someone is drawn, 0 to 1: an echo is half there, and so is a shade after dark. */
export function paleness(state: SimState, who: number, now: number): number {
  const f = formOf(state, who);
  if (f?.id === 'echo') return 0.55 + 0.1 * Math.sin(now / 700);
  return f?.id === 'shade' && formNoticePct(state, who) < 100 ? 0.6 : 1;
}

/** The tiles of creatures near enough to scent, for the small map. None but a wolf has any. */
export function scents(state: SimState, who: number): { x: number; y: number }[] {
  const p = state.entities.comps.pos[who];
  if (!p || !formOf(state, who)?.scents) return [];
  const me = feetTile(p);
  return query(state.entities, 'ai', 'pos')
    .filter((id) => isAlive(state.entities, id))
    .map((id) => feetTile(state.entities.comps.pos[id]!))
    .filter((t) => Math.hypot(t.x - me.x, t.y - me.y) <= FORM.scentTiles);
}
