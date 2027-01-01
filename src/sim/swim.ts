import { SWIM, type SwimRow } from '../content/balance/swim';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { pointsOf, addXp } from './skills';
import { formMods, modPct, pathMods, statusMods, wornMods } from './mods';
import type { SimState } from './state';
import { feetTile, strandAvatar, swimmableAt } from './tide';

export { feetTile, swimmableAt };

/**
 * Swimming (POW-M8-05 part A). The avatar swims while its feet are on Shallows or on a tidal tile
 * that is under water. Deep water stays solid and is never swum. Everything here is a pure function
 * of the state and the tick, so an offline run and an online run agree.
 */

/** The row values at `points`: straight-line between the table's anchors, held past the ends. */
export function swimRow(points: number): { speedPct: number; barSeconds: number } {
  const t: readonly SwimRow[] = SWIM.table;
  const first = t[0] as SwimRow;
  const last = t[t.length - 1] as SwimRow;
  if (points <= first.points) return first;
  if (points >= last.points) return last;
  for (let i = 1; i < t.length; i++) {
    const b = t[i] as SwimRow;
    const a = t[i - 1] as SwimRow;
    if (points <= b.points) {
      const k = (points - a.points) / (b.points - a.points);
      return {
        speedPct: a.speedPct + (b.speedPct - a.speedPct) * k,
        barSeconds: a.barSeconds + (b.barSeconds - a.barSeconds) * k,
      };
    }
  }
  return last;
}

/** Swim speed as a percent of walk speed at an Athletics point total. */
export function swimSpeedPct(points: number): number {
  return swimRow(points).speedPct;
}

/** Sim ticks a full stamina bar lasts at an Athletics point total. */
export function swimDrainTicks(points: number): number {
  return Math.round(swimRow(points).barSeconds * SWIM.ticksPerSecond);
}

/** True while the entity stands in swimmable water. */
export function isSwimming(state: SimState, who: EntityId): boolean {
  // Aboard a boat the water is under the keel, not around the body.
  if (state.boats?.aboard) return false;
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return swimmableAt(state, t.x, t.y);
}

/**
 * Stamina to drain on this tick: the bar spread evenly over the swim time, in whole points.
 * `drainPct` changes the drain (-50 halves it, so the bar lasts twice as long).
 */
export function swimDrain(staMax: number, points: number, tick: number, drainPct = 0): number {
  const total = Math.max(
    1,
    Math.round((swimDrainTicks(points) * 100) / Math.max(1, 100 + drainPct)),
  );
  const k = ((tick % total) + total) % total;
  return Math.floor((staMax * (k + 1)) / total) - Math.floor((staMax * k) / total);
}

/** Transient swim bookkeeping: the last tile swum and the tiles swum toward the next XP award. */
const trail = new WeakMap<SimState, Map<EntityId, { x: number; y: number; n: number }>>();

/**
 * Runs after movement. A swimming avatar spends stamina (which does not come back in the water),
 * earns Athletics for the distance, and drops its mount. At zero stamina it is washed ashore.
 */
export function swimSystem(state: SimState): void {
  let m = trail.get(state);
  for (const id of query(state.entities, 'avatar', 'pos', 'pools')) {
    const p = getComp(state.entities, id, 'pos');
    const pools = getComp(state.entities, id, 'pools');
    if (!p || !pools) continue;
    if (state.boats?.aboard) {
      m?.delete(id);
      // The oars and the bow wave: a sound every so often while the boat moves.
      const v = getComp(state.entities, id, 'vel');
      if (v && (v.x !== 0 || v.y !== 0) && state.tick % SWIM.boatStrokeEvery === 0)
        emit(state.events, { type: 'boatStroke', who: id });
      continue;
    }
    const tile = feetTile(p);
    if (!swimmableAt(state, tile.x, tile.y)) {
      m?.delete(id);
      continue;
    }
    if (!m) {
      m = new Map();
      trail.set(state, m);
    }
    if (state.taming?.mounted) state.taming.mounted = false;
    const points = pointsOf(state, id, 'skill.athletics');
    // Strong Stroke halves the drain (POW-M8-09 part D), and so does Long Breath (POW-M9-10A). Both
    // together quarter it.
    const pct =
      ((100 + modPct(pathMods(state, id), 'swimDrainPct')) *
        (100 +
          modPct(
            [...statusMods(state, id), ...formMods(state, id), ...wornMods(state, id)],
            'swimDrainPct',
          ))) /
        100 -
      100;
    if (pct > -100)
      pools.sta = Math.max(0, pools.sta - swimDrain(pools.staMax, points, state.tick, pct));
    pools.lastSpend = state.tick;
    const last = m.get(id);
    const v = getComp(state.entities, id, 'vel');
    if (!last) {
      m.set(id, { ...tile, n: 0 });
      emit(state.events, { type: 'swimSplash', who: id, enter: true });
    } else if (v && (v.x !== 0 || v.y !== 0) && state.tick % SWIM.splashEvery === 0)
      emit(state.events, { type: 'swimSplash', who: id, enter: false });
    if (last && (last.x !== tile.x || last.y !== tile.y)) {
      last.x = tile.x;
      last.y = tile.y;
      last.n++;
      emit(state.events, { type: 'swum', who: id });
      if (last.n >= SWIM.tilesPerXp) {
        last.n = 0;
        addXp(state, id, 'skill.athletics', SWIM.xpPerAward);
      }
    }
    if (pools.sta <= 0) {
      m.delete(id);
      strandAvatar(state, id);
    }
  }
}
