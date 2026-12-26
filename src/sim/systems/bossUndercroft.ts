/**
 * What the Undercroft's bosses do besides strike (POW-M9-09, regions/09-the-undercroft): the Taproot goes under
 * and comes up by a bowl that is out, and Old Lanternjaw draws whoever is in the dark toward its light. The
 * numbers are in each `BossDef`.
 */
import { MOVEMENT } from '../../content/balance/movement';
import type { BossDef } from '../../content/creatures/bosses/types';
import { centerPx } from '../combat/center';
import { startAttack } from '../combat/fighter';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';
import { shutTap, tapOpen } from '../taps';
import type { Hands } from './bossDesert';
import { nudge } from './movement';

const TILE = 16;

const hero = (state: SimState): { id: EntityId; at: Vec } | null => {
  for (const id of query(state.entities, 'avatar', 'pos')) {
    if (getComp(state.entities, id, 'fighter')?.state === 'dead') continue;
    const at = centerPx(state, id);
    if (at) return { id, at };
  }
  return null;
};

function setUnder(state: SimState, id: EntityId, under: boolean): void {
  const body = getComp(state.entities, id, 'body');
  if (!body) return;
  if (under) body.pass = true;
  else delete body.pass;
  body.solid = !under;
}

/** The Taproot. True while it is under the floor. */
function rises(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  const r = def.rises;
  const b = getComp(state.entities, id, 'boss');
  const f = getComp(state.entities, id, 'fighter');
  const pos = getComp(state.entities, id, 'pos');
  const home = getComp(state.entities, id, 'ai')?.home;
  const pools = getComp(state.entities, id, 'pools');
  if (!r || !b || !f || !pos || !home || !pools) return false;
  if (b.under === undefined) {
    const who = hero(state);
    if (!who || len({ x: who.at.x - pos.x / SUBPX, y: who.at.y - pos.y / SUBPX }) > 260)
      return false;
    b.riseAt ??= state.tick + Math.floor(r.every / 2);
    if (state.tick < b.riseAt || f.state !== 'idle') return false;
    b.under = state.tick + r.under;
    // Where it will come up is settled as it goes, so the floor can show it.
    let least = Infinity;
    b.hole = undefined;
    r.holes.forEach((h, i) => {
      if (tapOpen(state, h.lamp)) return;
      const at = { x: home.x / SUBPX + h.at[0] * TILE, y: home.y / SUBPX + h.at[1] * TILE };
      const d = len({ x: at.x - who.at.x, y: at.y - who.at.y });
      if (d >= least) return;
      least = d;
      b.hole = i;
    });
    setUnder(state, id, true);
    emit(state.events, { type: 'burrowed', id });
    emit(state.events, { type: 'under', who: who.id, step: 'stirs' });
  }
  f.invuln = Math.max(f.invuln, 2);
  hands.hold(state, id, 3);
  if (state.tick < b.under) return true;
  // A bowl lit over the hole it had picked sends it back to look for another.
  const picked = b.hole === undefined ? undefined : r.holes[b.hole];
  if (picked && tapOpen(state, picked.lamp)) {
    const next = r.holes.findIndex((h) => !tapOpen(state, h.lamp));
    b.hole = next < 0 ? undefined : next;
    b.under = state.tick + Math.floor(r.under / 2);
    return true;
  }
  b.under = undefined;
  b.riseAt = state.tick + r.every;
  setUnder(state, id, false);
  f.invuln = 0;
  const [dx, dy] = picked?.at ?? [0, 0];
  pos.x = home.x + dx * TILE * SUBPX;
  pos.y = home.y + dy * TILE * SUBPX;
  emit(state.events, { type: 'surfaced', id });
  if (picked) {
    const me = centerPx(state, id);
    startAttack(state, id, r.attack, hero(state)?.at ?? me ?? { x: 0, y: 0 });
    return false;
  }
  // Nowhere left that is dark: it comes up in the light, and does not like it.
  hands.hurt(state, id, Math.ceil((pools.hpMax * r.hurtPct) / 100), id);
  hands.layOpen(state, id, r.opens);
  for (const h of r.holes) shutTap(state, h.lamp);
  const who = hero(state);
  if (who) emit(state.events, { type: 'under', who: who.id, step: 'caught' });
  return false;
}

/** Old Lanternjaw, while its own light is the only one: everybody drifts toward it. */
export function drawIn(state: SimState, id: EntityId, r: NonNullable<BossDef['channel']>): void {
  const me = centerPx(state, id);
  if (!r.draws || !me) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const at = centerPx(state, who);
    if (!at) continue;
    const d = { x: me.x - at.x, y: me.y - at.y };
    const l = len(d);
    if (l < 24 || l > r.draws.px) continue;
    const n = (MOVEMENT.walkSpeed * r.draws.pct) / 100;
    nudge(state, who, Math.round((d.x / l) * n), Math.round((d.y / l) * n));
  }
}

/** Everything above, once a tick for a boss that is up. True while it leaves its pattern alone. */
export const undercroftBossTurn = (
  state: SimState,
  id: EntityId,
  def: BossDef,
  hands: Hands,
): boolean => rises(state, id, def, hands);
