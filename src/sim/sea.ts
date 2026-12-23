import { modAdd, pathMods } from './mods';
import { BOATS_BALANCE } from '../content/balance/boats';
import { SEA } from '../content/balance/sea';
import { hazardAt } from '../content/sea';
import { DOCK_BY_ID, SEA_CROSSING } from '../content/boats';
import { boatPassable, damageHull, hazardStops, seaZoneAt, zoneRefuses } from './boatMoor';
import { getComp, query } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { currentWeather } from './time';

/**
 * The sea under a boat (POW-M8-05 part C): the soft wall at the edge of the water a tier may sail,
 * rocks and reefs that hit the hull and stop the boat, and the storm that wears a Sloop's hull on
 * open sea. The wall and the hazards themselves are in the boat's collision grid
 * (`boatMoor.boatGrid`); this reads what the boat pressed against and says so.
 */
const marks = new WeakMap<SimState, { hit: number; line: number; storm: number }>();

function marksOf(state: SimState): { hit: number; line: number; storm: number } {
  let m = marks.get(state);
  if (!m) marks.set(state, (m = { hit: -1e9, line: -1e9, storm: -1e9 }));
  return m;
}

const sign = (n: number): number => (n > 0 ? 1 : n < 0 ? -1 : 0);

export function seaSystem(state: SimState): void {
  const tier = state.boats?.aboard;
  const w = state.world;
  if (!tier || !w || state.region === undefined) return;
  const region = state.region;
  for (const who of query(state.entities, 'avatar', 'pos', 'vel')) {
    const p = getComp(state.entities, who, 'pos');
    const v = getComp(state.entities, who, 'vel');
    if (!p || !v) continue;
    const m = marksOf(state);
    // Out past Saltreach's west sea edge: the boat crosses to Driftwood Cove (POW-M8-10 part A).
    if (region === SEA_CROSSING.region && !state.crossing) {
      const tx = Math.floor(p.x / SUBPX / 16);
      const cove = DOCK_BY_ID[SEA_CROSSING.to];
      if (tx <= SEA_CROSSING.edgeX && cove) {
        const boat = { tier, berth: cove.id };
        state.crossing = { region: cove.region, x: cove.x, y: cove.y, boat };
        v.x = 0;
        v.y = 0;
        emit(state.events, {
          type: 'regionCross',
          who,
          region: cove.region,
          x: cove.x,
          y: cove.y,
          boat,
        });
        continue;
      }
    }
    // What the boat is pressing against: the tile a few pixels on in the way it is steering.
    const dx = sign(v.x);
    const dy = sign(v.y);
    if (dx !== 0 || dy !== 0) {
      const tx = Math.floor((p.x / SUBPX + dx * 9) / 16);
      const ty = Math.floor((p.y / SUBPX - 1 + dy * 9) / 16);
      const h = hazardAt(region, tx, ty);
      if (h && hazardStops(w, region, tx, ty) && state.tick - m.hit >= SEA.hazard.cooldown) {
        m.hit = state.tick;
        emit(state.events, { type: 'seaHazard', who, kind: h.kind });
        damageHull(state, who, SEA.hazard[h.kind]);
        if (state.boats.aboard === null) return;
      } else if (
        boatPassable(w, tx, ty) &&
        zoneRefuses(w, region, tier, tx, ty) &&
        state.tick - m.line >= SEA.softWall.lineEvery
      ) {
        m.line = state.tick;
        emit(state.events, { type: 'boatTurnedBack', who, tier });
      }
    }
    // A storm on open sea wears a hull that is not built for it.
    // Stormchaser: storms do not wear the hull (POW-M8-09 part D).
    const loss = modAdd(pathMods(state, who), 'stormProof') > 0 ? 0 : SEA.storm.loss[tier];
    if (loss > 0 && state.tick - m.storm >= SEA.storm.every) {
      const tx = Math.floor(p.x / SUBPX / 16);
      const ty = Math.floor((p.y / SUBPX - 1) / 16);
      if (seaZoneAt(w, region, tx, ty) === 'open' && currentWeather(state) === 'storm') {
        m.storm = state.tick;
        emit(state.events, { type: 'seaStorm', who, tier });
        damageHull(state, who, loss);
      }
    }
  }
}

/** True when a tier of boat may sail the tile (the sea zone and the hazards). For tools and tests. */
export function boatMaySail(
  state: SimState,
  tier: keyof typeof BOATS_BALANCE,
  tx: number,
  ty: number,
): boolean {
  const w = state.world;
  if (!w || state.region === undefined) return false;
  return (
    boatPassable(w, tx, ty) &&
    !hazardStops(w, state.region, tx, ty) &&
    !zoneRefuses(w, state.region, tier, tx, ty)
  );
}
