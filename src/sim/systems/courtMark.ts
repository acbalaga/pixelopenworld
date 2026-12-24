import { MIRE } from '../../content/balance/mire';
import { findCreature } from '../../content/registry';
import { FIXTURES } from '../../content/world/fixtures';
import { len } from '../combat/geometry';
import { setMark } from '../courtMark';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { drain } from '../statuses';

const B = MIRE.mark;

/** Gates for the marked: one opens for good when its carrier comes up to it. */
function gates(state: SimState, who: EntityId): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p || !getComp(state.entities, who, 'avatar')) return;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const q = getComp(state.entities, id, 'pos');
    if (!f || f.open || !q || !FIXTURES[f.kind]?.markGate) continue;
    if (len({ x: (q.x - p.x) / SUBPX, y: (q.y - p.y) / SUBPX }) > B.gatePx) continue;
    f.open = true;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = false;
    emit(state.events, { type: 'gateOpened', id });
  }
}

/** After combat: passes the mark with this tick's blows, opens its gates, and bites when it is time. */
export function courtMarkSystem(state: SimState): void {
  const had = state.mark?.who;
  for (const e of state.events.list) {
    if (e.type !== 'damageDealt' || e.src === e.dst || e.src < 0) continue;
    if (e.src === had && isAlive(state.entities, e.dst)) {
      setMark(state, e.dst, true);
      break;
    }
    // Sentence passed: a judge's heavy blow marks whoever it lands on.
    const kind = getComp(state.entities, e.src, 'ai')?.creature;
    if (had === undefined && e.heavy && kind && findCreature(kind)?.sentences) {
      setMark(state, e.dst);
      break;
    }
  }
  const m = state.mark;
  if (!m) return;
  const pools = getComp(state.entities, m.who, 'pools');
  if (!pools || !isAlive(state.entities, m.who) || pools.hp <= 0) {
    state.mark = undefined;
    return;
  }
  gates(state, m.who);
  if (state.tick < m.until) return;
  state.mark = undefined;
  const pct = getComp(state.entities, m.who, 'boss')
    ? B.bossPct
    : getComp(state.entities, m.who, 'avatar')
      ? B.avatarPct
      : B.creaturePct;
  emit(state.events, { type: 'mark', who: m.who, step: 'bit' });
  drain(state, m.who, Math.ceil((pools.hpMax * pct) / 100), -1, 'hazard');
}
