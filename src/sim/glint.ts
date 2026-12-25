import { CONSUMABLES78 } from '../content/balance/consumables78';
import { T75 } from '../content/balance/techniques75';
import { NODES } from '../content/items/recipes';
import { FIXTURES } from '../content/world/fixtures';
import { centerPx } from './combat/center';
import { getComp, query, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import { activeMods, modAdd } from './mods';
import type { SimState } from './state';

/**
 * What glints for the player (POW-M9-10B): hidden things while a Clear Eye elixir is at work, and
 * veins after a clean strike by a hand with Deep Ring. It only shows; it opens and finds nothing.
 */
export interface Glint {
  x: number;
  y: number;
  kind: 'hidden' | 'vein';
}

/** True for a fixture somebody hid: a chest still shut, a niche not yet seen, a wall that breaks. */
function hidden(state: SimState, id: EntityId): boolean {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def || f.open) return false;
  if (def.type === 'chest' || def.type === 'breakable') return true;
  return def.type === 'element' && !f.revealed && !!def.loot;
}

/** Feet positions, in px, of what glints for `who` now. */
export function glints(state: SimState, who: EntityId): Glint[] {
  const me = centerPx(state, who);
  if (!me) return [];
  const out: Glint[] = [];
  const within = (id: EntityId, r: number): { x: number; y: number } | null => {
    const p = getComp(state.entities, id, 'pos');
    if (!p) return null;
    const at = { x: Math.round(p.x / SUBPX), y: Math.round(p.y / SUBPX) };
    return Math.hypot(at.x - me.x, at.y - me.y) <= r ? at : null;
  };
  if (modAdd(activeMods(state, who), 'glint') > 0)
    for (const id of query(state.entities, 'fixture', 'pos')) {
      const at = hidden(state, id) ? within(id, CONSUMABLES78.glint.radius) : null;
      if (at) out.push({ ...at, kind: 'hidden' });
    }
  if (state.tick < (state.ring ?? 0))
    for (const id of query(state.entities, 'node', 'pos')) {
      const n = getComp(state.entities, id, 'node');
      if (!n || state.worldTick < n.readyAt || NODES[n.kind]?.tag !== 'mining') continue;
      const at = within(id, T75.deepRing.radius);
      if (at) out.push({ ...at, kind: 'vein' });
    }
  return out;
}
