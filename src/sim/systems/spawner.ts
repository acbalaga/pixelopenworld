import { Terrain } from '../../content/world/tileset';
import { findCreature, findSpawner } from '../../content/registry';
import { boatPassable } from '../boatMoor';
import { mirePassable } from './movement';
import { SPAWNS } from '../../content/balance/world';
import { spawnCreature } from '../combat/enemy';
import { spawnBoss } from './boss';
import { destroy, getComp, query, setComp, spawn, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px, SUBPX } from '../kernel/fixed';
import { int } from '../kernel/rng';
import type { SimState, Spawner } from '../state';
import type { SpawnerDef } from '../../content/creatures/types';
import { frozenAt } from '../world/stream';
import { currentWeather, dayIndex, dayPhase } from '../time';
import { lowWindow } from '../tide';
import { spawnTicks } from '../weatherEffects';
import { keptOff } from '../undercroft';
import { settle } from '../roof';
import { farSim } from '../far/hook';

/**
 * Places a spawner at a position in whole px. The first creature comes on the first tick, and the
 * whole crew at once for a daily spawner.
 */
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
 *
 * A daily spawner's crew comes all together, and nobody joins it until the next dawn. It used to
 * come one at a time, a respawn time apart, so whoever put the first one down inside that time had
 * cleared the crew for the day: the Inn Cellar held two rats of its six (POW-M8-30).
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
    if (def.far && farSim(state)?.absent(state, def, p)) continue;
    sp.timer += spawnTicks(state, p.x, p.y);
    if (sp.timer < def.respawn) continue;
    if (!def.daily) spawnOne(state, id, sp, p, def);
    else if (sp.members.length === 0)
      for (let n = 0; n < def.cap; n++) spawnOne(state, id, sp, p, def);
  }
}

/** Adds one creature at a free spot near the spawner: a few random tries, then its own tile. */
function spawnOne(
  state: SimState,
  id: EntityId,
  sp: Spawner,
  p: { x: number; y: number },
  def: SpawnerDef,
): void {
  const TRIES = 8;
  for (let tries = 0; tries <= TRIES; tries++) {
    const reach = tries < TRIES ? def.radius : 0;
    // Without a reach every try is the same tile.
    if (def.radius === 0 && tries > 0) return;
    const x = Math.round(p.x / SUBPX) + (reach > 0 ? int(state.rng.world, -reach, reach + 1) : 0);
    const y = Math.round(p.y / SUBPX) + (reach > 0 ? int(state.rng.world, -reach, reach + 1) : 0);
    if (!openFor(state, def.creature, Math.floor(x / 16), Math.floor((y - 4) / 16))) continue;
    // Nothing of the dark comes back to where a lamp is lit (POW-M9-09).
    if (keptOff(state, def.creature, { x, y: y - 8 })) return;
    const c = def.boss
      ? spawnBoss(state, def.boss, x, y, id)
      : spawnCreature(state, def.creature, x, y, id);
    if (def.step) applyStep(state, c, def.step);
    if (def.far) farSim(state)?.dress(state, c, def.far);
    settle(state, c);
    sp.members.push(c);
    sp.timer = 0;
    delete sp.clearedDay;
    emit(state.events, { type: 'spawned', id: c, creature: def.creature });
    return;
  }
}

/** True if a creature of this kind can stand on the tile now. */
function openFor(state: SimState, creature: string, tx: number, ty: number): boolean {
  if (!state.world) return true;
  const def = findCreature(creature);
  // A sea creature appears on water, in the shallows or deep, and never on land (POW-M8-05 part C).
  if (def?.habitat === 'sea') return boatPassable(state.world, tx, ty);
  // One of the Mire's water creatures appears in its water (POW-M9-02).
  if (def?.habitat) return mirePassable(state.world, def.habitat, tx, ty);
  // An amphibious creature (the Sea Hag's Crab) also stands where the tide has flooded.
  const low = def?.amphibious
    ? (state.world as { lowSolidAt?: (x: number, y: number) => number }).lowSolidAt?.(tx, ty)
    : undefined;
  if ((low ?? state.world.solidAt(tx, ty)) !== 0) return false;
  // Land creatures stay out of the shallows (POW-M8-05).
  return state.world.terrainAt?.(tx, ty, 0) !== Terrain.Shallows;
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
