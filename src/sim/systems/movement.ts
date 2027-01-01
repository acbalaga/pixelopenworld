import { FORM } from '../../content/forms';
import { formOf, thinGrid } from '../forms';
import { FROST } from '../../content/balance/frost';
import { MOVEMENT as M } from '../../content/balance/movement';
import { mountSpeed } from '../mount';
import { COMBAT } from '../../content/balance/combat';
import { dirStep, facingFor, type Direction } from '../kernel/fixed';
import { getComp, query } from '../kernel/entities';
import type { SimState } from '../state';
import { moveBoxSolid, type Box, type CollisionGrid } from './collision';
import { Solid } from '../world/chunk';
import { Terrain } from '../../content/world/tileset';
import { guardWalkPct } from '../combat/guard';
import { applyMods, hasStatus, modPct, passiveMods, pathMods, statusMods, wornMods } from '../mods';
import { isSwimming, swimSpeedPct } from '../swim';
import { isRiding } from '../railRide';
import { inWater, wadePct } from '../mireWater';
import { onStilts } from '../stilts';
import { isDiving } from '../dive';
import { climbPct, hasSpikes, isClimbing } from '../climb';
import { slideMoved, slideVelocity } from '../slide';
import { dunePct } from '../desert';
import { moveWithOther } from '../mirrorRoom';
import { floorMove, noDrops } from '../floors';
import { underRoof } from '../roof';
import { driftMove } from '../stones';
import { isSledding, sledMoved, sledVelocity, snowPct } from '../sled';
import { boatGrid, seaCreatureGrid } from '../boatMoor';
import { BOATS_BALANCE } from '../../content/balance/boats';
import { pointsOf } from '../skills';
import { outOfWall } from '../walledIn';

/** Target velocity for a direction at a cardinal speed. Diagonals use 1/sqrt(2), so they are not faster. */
export function targetVelocity(dir: Direction | null, speed: number): { x: number; y: number } {
  if (dir === null) return { x: 0, y: 0 };
  const s = dirStep(dir);
  const k = s.x !== 0 && s.y !== 0 ? Math.round((speed * M.diagonal256) / 256) : speed;
  return { x: s.x * k, y: s.y * k };
}

/** Moves `v` toward `target`. Speeding up uses `accel`, slowing down or stopping uses `decel`. */
function ramp(v: number, target: number, accel: number, decel: number): number {
  const step = Math.abs(target) < Math.abs(v) || Math.sign(target) !== Math.sign(v) ? decel : accel;
  if (Math.abs(target - v) <= step) return target;
  return v + Math.sign(target - v) * step;
}

/** A grid with nothing in it, for bodies that pass over or under the tiles. */
const NO_TILES = { solidAt: (): number => 0 };

const LAND_GRIDS = new WeakMap<object, CollisionGrid>();

/** The world as a land creature sees it: the shallows read as water. Cached per world. */
function landGrid(w: CollisionGrid): CollisionGrid {
  let g = LAND_GRIDS.get(w);
  if (!g) {
    g = {
      solidAt: (tx, ty) => {
        const t = w.terrainAt?.(tx, ty, 0);
        if (t === Terrain.Shallows) return Solid.Water;
        // Nothing but a climber goes up a wall (POW-M9-04).
        return t === Terrain.Holds || t === Terrain.IceHolds ? Solid.Full : w.solidAt(tx, ty);
      },
    };
    LAND_GRIDS.set(w, g);
  }
  return g;
}

const ASHORE_GRIDS = new WeakMap<object, CollisionGrid>();

/** The world as somebody out of breath on dry land sees it: all water is shut (POW-M9-28). */
function ashoreGrid(w: CollisionGrid): CollisionGrid {
  let g = ASHORE_GRIDS.get(w);
  if (!g) {
    g = {
      ...amphibiousGrid(w),
      solidAt: (tx, ty) =>
        w.terrainAt?.(tx, ty, 0) === Terrain.Shallows ? Solid.Water : w.solidAt(tx, ty),
    };
    ASHORE_GRIDS.set(w, g);
  }
  return g;
}

const NO_SPIKES_GRIDS = new WeakMap<object, CollisionGrid>();

/** The world as someone with no ice spikes sees it: an ice wall is a wall (POW-M9-04). */
function noSpikesGrid(w: CollisionGrid): CollisionGrid {
  let g = NO_SPIKES_GRIDS.get(w);
  if (!g) {
    g = {
      solidAt: (tx, ty) =>
        w.terrainAt?.(tx, ty, 0) === Terrain.IceHolds ? Solid.Full : w.solidAt(tx, ty),
    };
    NO_SPIKES_GRIDS.set(w, g);
  }
  return g;
}

const AMPHIBIOUS_GRIDS = new WeakMap<object, CollisionGrid>();

/**
 * The world as a swimmer sees it, the avatar or an amphibious creature: the tide's flooding does not
 * stop it, walls and the deep do. The world itself reads a flooded tile as shut, which held whoever
 * swam there to the one tile they were on (POW-M9-28).
 */
function amphibiousGrid(w: CollisionGrid): CollisionGrid {
  let g = AMPHIBIOUS_GRIDS.get(w);
  if (!g) {
    g = {
      solidAt: (tx, ty) => w.lowSolidAt?.(tx, ty) ?? w.solidAt(tx, ty),
      ...(w.terrainAt ? { terrainAt: (tx, ty, f) => w.terrainAt!(tx, ty, f) } : {}),
      ...(w.objectAt ? { objectAt: (tx, ty) => w.objectAt!(tx, ty) } : {}),
    };
    AMPHIBIOUS_GRIDS.set(w, g);
  }
  return g;
}

const MIRE_GRIDS = { wade: new WeakMap<object, CollisionGrid>(), deep: new WeakMap() };

/** True where a creature of the Mire's water can be: any of its water, or only the deep (POW-M9-02). */
export function mirePassable(w: CollisionGrid, kind: 'wade' | 'deep', tx: number, ty: number) {
  const t = w.terrainAt?.(tx, ty, 0);
  return t === Terrain.BlackWater
    ? w.solidAt(tx, ty) !== Solid.Full
    : kind === 'wade' && (t === Terrain.Wade || t === Terrain.Murk) && w.solidAt(tx, ty) === 0;
}

/** The world as a creature of the Mire's water sees it: everything but its water is a wall. */
function mireGrid(w: CollisionGrid, kind: 'wade' | 'deep'): CollisionGrid {
  let g = MIRE_GRIDS[kind].get(w) as CollisionGrid | undefined;
  if (!g) {
    g = { solidAt: (tx, ty) => (mirePassable(w, kind, tx, ty) ? 0 : Solid.Full) };
    MIRE_GRIDS[kind].set(w, g);
  }
  return g;
}

/** Solid bodies other than `self`, as boxes in sub-pixel units. */
function solidBoxes(state: SimState, self: number): Box[] {
  const out: Box[] = [];
  const { pos, body } = state.entities.comps;
  for (const id of query(state.entities, 'pos', 'body')) {
    const b = body[id];
    const p = pos[id];
    if (id === self || !b || !p || !b.solid) continue;
    out.push({ x: p.x - (b.w >> 1), y: p.y - b.h, w: b.w, h: b.h });
  }
  return out;
}

/**
 * Moves an entity's body by (dx, dy) sub-pixels with tile and solid-body collision. Returns the
 * distance actually moved. Used by walking, dodges, dashes, knockback and creature movement.
 */
export function nudge(
  state: SimState,
  id: number,
  dx: number,
  dy: number,
): { x: number; y: number } {
  const p = getComp(state.entities, id, 'pos');
  const b = getComp(state.entities, id, 'body');
  if (!p || !b || (dx === 0 && dy === 0)) return { x: 0, y: 0 };
  const from: Box = { x: p.x - (b.w >> 1), y: p.y - b.h, w: b.w, h: b.h };
  // Bodies that pass (flyers, a burrower underground) ignore tiles out of doors, but still push on bodies.
  // Land creatures never wade into the shallows; the avatar and fellow walkers (who swim) may.
  const world =
    state.world && b.sea
      ? seaCreatureGrid(state.world, state.region ?? '')
      : state.world && b.mire
        ? mireGrid(state.world, b.mire)
        : state.world && b.amphibious
          ? amphibiousGrid(state.world)
          : state.world && !getComp(state.entities, id, 'avatar')
            ? landGrid(state.world)
            : state.world && state.boats?.aboard
              ? boatGrid(state.world, state.region ?? '', state.boats.aboard)
              : state.world && state.region === 'frostspine' && !hasSpikes(state, id)
                ? noSpikesGrid(state.world)
                : state.world;
  const form = formOf(state, id);
  // The avatar on foot: water the tide brought is swum, as the shallows are. Not by somebody still
  // winded, or a stick held toward the sea would have it wash them up again and again.
  const walker = world === state.world ? getComp(state.entities, id, 'avatar') : undefined;
  const swum =
    world && walker
      ? walker.winded && !isSwimming(state, id)
        ? ashoreGrid(world)
        : amphibiousGrid(world)
      : world;
  const met = !world
    ? world
    : form?.noSwim
      ? landGrid(world)
      : form?.passesThin
        ? thinGrid(swum!, state.world!)
        : swum;
  // Under a roof there is no going over a wall or under one: only water and drops are crossed there.
  const grid = b.pass
    ? state.world && underRoof(state, id)
      ? noDrops(state.world)
      : NO_TILES
    : met;
  const others = grid ? solidBoxes(state, id) : [];
  // Where another of you walks behind the glass, neither goes where the other cannot (POW-M9-07).
  const both =
    grid && getComp(state.entities, id, 'avatar')
      ? moveWithOther(state, grid, from, dx, dy, others)
      : null;
  // Over the Crown's drift the edge of the land is a step, a leap or a fall (POW-M9-08).
  const hung = grid && !b.pass ? floorMove(state, grid, from, dx, dy, others) : null;
  const aloft =
    !hung && grid && state.region === 'crown' && !b.pass && getComp(state.entities, id, 'avatar')
      ? driftMove(state, id, grid, from, dx, dy, others)
      : null;
  const to = grid
    ? (hung ?? aloft ?? both ?? moveBoxSolid(grid, from, dx, dy, others))
    : { ...from, x: from.x + dx, y: from.y + dy };
  p.x = to.x + (b.w >> 1);
  p.y = to.y + b.h;
  return { x: to.x - from.x, y: to.y - from.y };
}

/**
 * Avatar movement: sprint state, velocity ramps, collision against tiles and solid bodies,
 * facing. Runs after commands are applied, so a stick change moves the avatar the same tick.
 * The avatar's combat state shapes it: dodges and dashes override the velocity, swinging slows
 * it, being hurt or dead stops it, and a hit pause freezes it.
 */
export function movementSystem(state: SimState): void {
  const e = state.entities;
  for (const id of query(e, 'avatar', 'pos', 'vel', 'body', 'pools')) {
    const a = getComp(e, id, 'avatar');
    const v = getComp(e, id, 'vel');
    const pools = getComp(e, id, 'pools');
    const f = getComp(e, id, 'fighter');
    if (!a || !v || !pools) continue;
    if (f && f.hitstop > 0) continue;
    // A cart carries its rider (POW-M8-07 part D): `railSystem` moves them.
    // A diver is under the water until `diveSystem` brings them up (POW-M9-02).
    if (isRiding(state, id) || isDiving(state, id) || state.drift?.fall !== undefined) {
      a.sprinting = false;
      a.fullTicks = 0;
      continue;
    }

    const boatTier = state.boats?.aboard ?? null;
    const boat = boatTier ? BOATS_BALANCE[boatTier] : null;
    const swimming = isSwimming(state, id);
    a.fullTicks = a.intent !== null && a.full ? a.fullTicks + 1 : 0;
    const sprint =
      !swimming &&
      !boat &&
      !onStilts(state, id) &&
      !inWater(state, id) &&
      !isClimbing(state, id) &&
      !isSledding(state, id) &&
      state.slide?.who !== id &&
      a.fullTicks >= M.sprintHoldTicks &&
      !a.winded &&
      pools.sta > 0 &&
      (!f || f.state === 'idle');
    if (sprint) {
      a.sprinting = true;
      pools.sta = Math.max(
        0,
        pools.sta -
          applyMods(M.sprintDrain, 'sprintPct', [...pathMods(state, id), ...wornMods(state, id)]),
      );
      pools.lastSpend = state.tick;
      if (pools.sta === 0) {
        a.winded = true;
        a.sprinting = false;
      }
    } else {
      a.sprinting = false;
      if (a.winded && pools.sta >= M.sprintResume) a.winded = false;
    }

    const state_ = f?.state ?? 'idle';
    const forced = state_ === 'dodge' || (state_ === 'attack' && (f?.dv.x !== 0 || f?.dv.y !== 0));
    const sled = isSledding(state, id);
    // On slick ice nobody's feet are their own, whatever else they are at (POW-M9-05).
    const slip = sled ? null : slideVelocity(state, id);
    if (slip) {
      v.x = slip.x;
      v.y = slip.y;
    } else if (sled) {
      const s = sledVelocity(state, id, v, a.intent);
      v.x = s.x;
      v.y = s.y;
    } else if (forced && f) {
      v.x = f.dv.x;
      v.y = f.dv.y;
    } else {
      const frozen =
        state_ === 'hurt' ||
        state_ === 'stagger' ||
        state_ === 'dead' ||
        hasStatus(state, id, 'rooted');
      const swing = state_ === 'attack' ? COMBAT.attackMoveFactor : guardWalkPct(state, id);
      const base = a.sprinting ? Math.round((M.walkSpeed * M.sprintFactor256) / 256) : M.walkSpeed;
      // Sea Legs: boats a little faster (POW-M8-09 part D).
      const ride = boat
        ? Math.round((boat.topSpeed * (100 + modPct(pathMods(state, id), 'boatSpeedPct'))) / 100)
        : swimming
          ? Math.round(
              (M.walkSpeed *
                swimSpeedPct(pointsOf(state, id, 'skill.athletics')) *
                (formOf(state, id)?.id === 'tide' ? FORM.swimPct : 100)) /
                10_000,
            )
          : mountSpeed(state, id);
      const speed = applyMods(
        Math.round(
          (((ride ?? base) * swing) / 100) *
            (boat || swimming ? 1 : wadePct(state, id) / 100) *
            (climbPct(state, id) / 100) *
            (snowPct(state, id, a.intent) / 100) *
            (dunePct(state, id) / 100),
        ),
        'moveSpeed',
        [...statusMods(state, id), ...(boat ? [] : passiveMods(state, id))],
      );
      const t = frozen ? { x: 0, y: 0 } : targetVelocity(a.intent, speed);
      const accel = Math.ceil(speed / (boat?.accelTicks ?? M.accelTicks));
      const decel = Math.ceil(
        (boat ? boat.topSpeed : M.walkSpeed) / (boat?.coastTicks ?? M.decelTicks),
      );
      // Both axes moving means a diagonal: scale the steps so the speed ramps no faster than a cardinal.
      const diag = (t.x !== 0 && t.y !== 0) || (v.x !== 0 && v.y !== 0);
      const k = (n: number): number => (diag ? Math.ceil((n * M.diagonal256) / 256) : n);
      v.x = ramp(v.x, t.x, k(accel), k(decel));
      v.y = ramp(v.y, t.y, k(accel), k(decel));
      if (a.intent !== null && !frozen && !f?.lock) a.facing = facingFor(a.intent, a.facing);
    }

    if (v.x === 0 && v.y === 0) {
      if (sled) sledMoved(state, id, false);
      continue;
    }
    const moved = nudge(state, id, v.x, v.y);
    if (moved.x === 0 && moved.y === 0 && !boat && !swimming && outOfWall(state, id)) continue;
    if (slip) {
      slideMoved(state, id, moved);
      continue;
    }
    // A blocked axis loses its speed, so pushing into a wall does not store momentum.
    if (moved.x !== v.x) v.x = 0;
    const stopped = moved.y !== v.y && Math.abs(v.y) > FROST.sled.min;
    if (moved.y !== v.y) v.y = 0;
    if (sled) sledMoved(state, id, stopped);
  }
}
