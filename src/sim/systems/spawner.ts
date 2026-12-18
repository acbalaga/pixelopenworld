import { Terrain } from '../../content/world/tileset';
import { findCreature, findSpawner } from '../../content/registry';
import { boatPassable } from '../boatMoor';
import { SPAWNS } from '../../content/balance/world';
import { spawnCreature } from '../combat/enemy';
import { spawnBoss } from './boss';
import { destroy, getComp, query, setComp, spawn, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px, SUBPX } from '../kernel/fixed';
import { int } from '../kernel/rng';
import type { SimState } from '../state';
import { frozenAt } from '../world/stream';
import { currentWeather, dayIndex, dayPhase } from '../time';
import { lowWindow } from '../tide';
import { spawnTicks } from '../weatherEffects';

/** Places a spawner at a position in whole px. It fills to its cap on the first tick. */
export function createSpawner(state: SimState, kind: string, xPx: number, yPx: number): EntityId {
  const def = findSpawner(kind);
  if (!def) throw new Error(`unknown spawner ${kind}`);
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x: px(xPx), y: px(yPx) });
  setComp(state.entities, id, 'spawner', { kind, timer: def.respawn, members: [] });
  return id;
}

/**
 * Keeps each spawner at its population cap. Gone members are dropped from the list. Below the
 * cap, a new creature appears after the respawn time, at a free spot near the spawner.
 */
export function spawnerSystem(state: SimState): void {
  for (const id of query(state.entities, 'spawner', 'pos')) {
    const sp = getComp(state.entities, id, 'spawner');
    const p = getComp(state.entities, id, 'pos');
    const def = sp ? findSpawner(sp.kind) : undefined;
    if (!sp || !p || !def || frozenAt(state, p.x, p.y)) continue;
    const had = sp.members.length;
    sp.members = sp.members.filter((m) => state.entities.alive[m] === true);
    if (def.daily) {
      // A fallen creature counts as gone at once, so the day it died on is the day it is marked.
      sp.members = sp.members.filter((m) => state.entities.comps.fighter[m]?.state !== 'dead');
      // A daily spawner's crew is gone for the rest of the day it fell on.
      const today = dayIndex(state.worldTick);
      if (had > 0 && sp.members.length === 0 && sp.clearedDay === undefined) sp.clearedDay = today;
      if (sp.clearedDay !== undefined && today <= sp.clearedDay) continue;
    }
    if (def.when || def.weather || def.tide) {
      const phase = dayPhase(state.worldTick);
      const now = phase === 'dusk' || phase === 'night' ? 'night' : 'day';
      // A storm spawner (the Coilback's) is out of its hours when the weather is not a storm.
      const stormy = def.weather === undefined || currentWeather(state) === 'storm';
      // A tide spawner (Kingclaw's) is out of its hours at high tide: it has dug in.
      const dry = def.tide === undefined || lowWindow(state.worldTick) !== null;
      if ((def.when !== undefined && now !== def.when) || !stormy || !dry) {
        // Out of its hours: members not in a fight go to ground, and none come until its hours.
        sp.members = sp.members.filter((m) => {
          const ai = state.entities.comps.ai[m];
          if (ai && ai.target !== null) return true;
          if (state.entities.comps.fighter[m]?.state === 'dead') return true;
          destroy(state.entities, m);
          return false;
        });
        sp.timer = def.respawn;
        continue;
      }
    }
    if (sp.members.length >= def.cap) {
      sp.timer = 0;
      continue;
    }
    sp.timer += spawnTicks(state, p.x, p.y);
    if (sp.timer < def.respawn) continue;
    for (let tries = 0; tries < 8; tries++) {
      const x =
        Math.round(p.x / SUBPX) +
        (def.radius > 0 ? int(state.rng.world, -def.radius, def.radius + 1) : 0);
      const y =
        Math.round(p.y / SUBPX) +
        (def.radius > 0 ? int(state.rng.world, -def.radius, def.radius + 1) : 0);
      const tx = Math.floor(x / 16);
      const ty = Math.floor((y - 4) / 16);
      if (findCreature(def.creature)?.habitat === 'sea') {
        // A sea creature appears on water, in the shallows or deep, and never on land (POW-M8-05 part C).
        if (state.world && !boatPassable(state.world, tx, ty)) continue;
      } else {
        // An amphibious creature (the Sea Hag's Crab) also stands where the tide has flooded.
        const solid = findCreature(def.creature)?.amphibious
          ? (state.world as { lowSolidAt?: (x: number, y: number) => number } | null)?.lowSolidAt?.(
              tx,
              ty,
            )
          : undefined;
        if (state.world && (solid ?? state.world.solidAt(tx, ty)) !== 0) continue;
        // Land creatures stay out of the shallows (POW-M8-05).
        if (state.world?.terrainAt?.(tx, ty, 0) === Terrain.Shallows) continue;
      }
      const c = def.boss
        ? spawnBoss(state, def.boss, x, y, id)
        : spawnCreature(state, def.creature, x, y, id);
      if (def.step) applyStep(state, c, def.step);
      sp.members.push(c);
      sp.timer = 0;
      delete sp.clearedDay;
      emit(state.events, { type: 'spawned', id: c, creature: def.creature });
      break;
    }
  }
}

/** Scales a zone creature's Health and Power by its step (balance/world.ts `SPAWNS.steps`). */
export function applyStep(state: SimState, id: EntityId, step: keyof typeof SPAWNS.steps): void {
  const m = SPAWNS.steps[step];
  const pools = state.entities.comps.pools[id];
  const cb = state.entities.comps.combatant[id];
  if (pools) {
    pools.hpMax = Math.round((pools.hpMax * m.hpPct) / 100);
    pools.hp = pools.hpMax;
  }
  if (cb) cb.power = Math.round((cb.power * m.powerPct) / 100);
}

/** Removes a spawner and its creatures. */
export function removeSpawner(state: SimState, id: EntityId): void {
  const sp = getComp(state.entities, id, 'spawner');
  for (const m of sp?.members ?? []) destroy(state.entities, m);
  destroy(state.entities, id);
}
