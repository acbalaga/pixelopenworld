import { AUTOMATION } from '../../content/balance/automation';
import { PATROL_ZONES } from '../../content/automation/patrol';
import { roleOf } from '../../content/creatures/roles';
import { findAvatar } from '../../shared/summary';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { dayPhase } from '../time';
import { stopPatrol } from './state';
import { whyNotPatrol, zoneHere } from './requirements';

const P = AUTOMATION.patrol;

/** Starts Patrol in the zone the avatar stands in, or says which requirement is missing. */
export function startPatrol(state: SimState, who: EntityId): boolean {
  const miss = whyNotPatrol(state, who);
  const zone = zoneHere(state, who);
  if (miss || !zone) {
    const why = miss ?? { why: 'zone' };
    emit(state.events, { type: 'patrolRefused', who, ...why });
    return false;
  }
  const p = state.automation.patrol;
  p.zone = zone;
  p.stop = null;
  p.low = 0;
  emit(state.events, { type: 'patrolStarted', who, zone });
  return true;
}

/** Is it the night half of the day, when a roster's night list spawns? */
export const isNight = (state: SimState): boolean => {
  const ph = dayPhase(state.worldTick);
  return ph === 'dusk' || ph === 'night';
};

/** An elite, miniboss or boss within `threatTiles` of the avatar. */
function threatNear(state: SimState, who: EntityId): boolean {
  const me = getComp(state.entities, who, 'pos');
  if (!me) return false;
  const r = P.threatTiles * 16 * 256;
  for (const id of query(state.entities, 'fighter', 'combatant', 'pos')) {
    const f = getComp(state.entities, id, 'fighter');
    if (!f || f.team !== 1 || f.state === 'dead') continue;
    const kind = getComp(state.entities, id, 'combatant')?.kind ?? '';
    const role = roleOf(kind);
    const big = role === 'elite' || role === 'miniboss' || role === 'boss';
    if (!big && !getComp(state.entities, id, 'boss')) continue;
    const p = getComp(state.entities, id, 'pos');
    if (p && Math.hypot(p.x - me.x, p.y - me.y) <= r) return true;
  }
  return false;
}

/** The bag has no empty slot. */
function bagFull(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  return !!inv && inv.slots.every((s) => s !== null);
}

/** Why Patrol must stop now, or null. Checked every tick while it runs. */
export function patrolStopWhy(state: SimState, who: EntityId): string | null {
  const p = state.automation.patrol;
  if (state.automation.sleep) return 'asleep';
  if (getComp(state.entities, who, 'fighter')?.state === 'dead') return 'hurt';
  if (zoneHere(state, who) !== p.zone) return 'left';
  if (isNight(state) && PATROL_ZONES[p.zone ?? '']?.night === null) return 'night';
  if (threatNear(state, who)) return 'threat';
  if (bagFull(state, who)) return 'bagFull';
  const pools = getComp(state.entities, who, 'pools');
  if (pools && pools.hp * 100 < P.stopHpPct * pools.hpMax) {
    p.low++;
    if (p.low >= P.lowTicks) return 'lowHealth';
  } else p.low = 0;
  return null;
}

/**
 * Patrol's rules while it runs online (POW-M7-06): counts its time and stops it, with a reason, on
 * leaving the zone, sleeping, a threat near, a full bag, night with no night list, or Health that
 * stays low after the set's own eating. The moves come from `PatrolDriver`, as input does.
 */
export function patrolSystem(state: SimState): void {
  const p = state.automation.patrol;
  if (p.zone === null) return;
  const who = findAvatar(state);
  if (who === null) return;
  p.ticks++;
  const why = patrolStopWhy(state, who);
  if (why) stopPatrol(state, who, why);
}
