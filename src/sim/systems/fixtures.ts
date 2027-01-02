import { doorFlag } from '../../content/lore/theory';
import { campGateKind } from '../../content/world/camps';
import { campNow, useWell, wayShut } from '../desert';
import { crownWayShut, openIronDoor } from '../crownWays';
import { isPresent } from '../fixturePresent';
import { currentRegion } from '../region';
import { moorBoats } from '../boatMoor';
import { pointsOf } from '../skills';
import { usePiece } from '../pieces';
import { houseDoorOpen, housePlotOfDoor, payInnFee, restedBonusPct } from '../housing';
import { farSim } from '../far/hook';
import { attune, stoneOfFixture } from './waystones';
import { wakePointAt } from './singulars';
import { STATUSES } from '../../content/combat/statuses';
import { offerFromFixture } from './trials';
import { WORLD_TUNABLES as W } from '../../content/balance/world';
import { FIXTURES, type FixtureDef } from '../../content/world/fixtures';
import { roomAt } from '../../content/world/rooms';
import { getComp, query, setComp, spawn, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { dirStep, px, SUBPX } from '../kernel/fixed';
import { countItem, ensureStorage, give, removeItem } from '../items';
import { DESERT } from '../../content/balance/desert';
import { STATIONS } from '../../content/items/stations';
import { wearsAccessory } from '../accessories';
import { applyStatus } from '../statuses';
import type { SimState } from '../state';
import { overlapsSolid, type Box, type CollisionGrid } from './collision';
import { heldUp, pastLedge } from '../floors';
import { contextTarget } from './interact';
import { useRailFixture } from '../railRide';
import { ridingClimber } from '../mount';
import { fixtureOfKind, useLever } from './liftCage';
import { earnCoin } from '../ledger';
import { SLUICE_HOLD_TICKS } from '../sluice';
import { BOLT_THROWER as BOLT } from '../../content/balance/dungeons';
import { activeMods, applyMods, hasStatus } from '../mods';
import { startDive } from '../dive';
import { touchFlame } from '../flame';
import { shutTap, tapOpen } from '../taps';
import { dialAt, setDial, signOn } from '../slots';
import { otherAt } from '../mirrorRoom';
import { touchMark } from '../courtMark';
import { arriveAt, doorstepSystem, stepsInto } from '../doorstep';
import { underSim } from '../under/hook';
import { keyFits } from '../undercroft';
import { overlap } from './box';

const TILE = 16;

/** Places a fixture on a tile. Feet sit at the bottom center, so it sorts like a prop. */
export function spawnFixture(state: SimState, kind: string, tx: number, ty: number): EntityId {
  const def = FIXTURES[kind];
  if (!def) throw new Error(`unknown fixture ${kind}`);
  const id = spawn(state.entities);
  const pos = { x: px(tx * TILE + (def.half ? 0 : 8)), y: px(ty * TILE + TILE) };
  setComp(state.entities, id, 'pos', pos);
  setComp(state.entities, id, 'fixture', {
    kind,
    open: def.litAtStart === true || def.cageAtStart === true,
    home: { ...pos },
    ...(def.slot?.starts ? { open: true, fed: [def.slot.starts] } : {}),
    ...(def.arena ? { arena: { state: 'idle' as const, wave: 0, foes: [] } } : {}),
  });
  if (def.type === 'board' && def.board)
    setComp(state.entities, id, 'board', { id: def.board, day: -1, posted: [] });
  if (def.unlockedBy || def.shutDoor) {
    // Hidden portal: a solid slab in the doorway until it is unlocked.
    const slab = px(def.size ?? TILE);
    // One of the eight that has been earned stands open from the first, so nobody comes out into it shut.
    const open =
      def.shutDoor !== undefined &&
      query(state.entities, 'avatar').some((a) =>
        getComp(state.entities, a, 'journal')?.flags.includes(doorFlag(def.shutDoor!)),
      );
    if (open) getComp(state.entities, id, 'fixture')!.open = true;
    if (def.shutDoor) setComp(state.entities, id, 'interactable', { kind });
    setComp(state.entities, id, 'body', { w: slab, h: slab, solid: !open });
    return id;
  }
  // A vent that can be cooked on has nothing to bump into, but it can be used from the front.
  if (def.type === 'vent' && STATIONS[kind]) setComp(state.entities, id, 'interactable', { kind });
  if (
    def.type === 'portal' ||
    def.type === 'arrival' ||
    def.type === 'plate' ||
    def.type === 'snare' ||
    def.type === 'torch' ||
    def.type === 'arena' ||
    def.type === 'vigil' ||
    def.type === 'vent' ||
    def.type === 'firedamp' ||
    def.type === 'tilt' ||
    def.type === 'gust' ||
    def.type === 'melt' ||
    (def.type === 'mover' && !def.mover?.wall) ||
    def.type === 'plot' ||
    def.type === 'pen'
  )
    return id;
  // A channel is one body as big as its water, so a sluice moves the whole of it at once.
  if (def.type === 'flood' && def.flood) {
    const { w, h } = def.flood;
    pos.x = px(tx * TILE + (w * TILE) / 2);
    pos.y = px((ty + h) * TILE);
    setComp(state.entities, id, 'body', { w: px(w * TILE), h: px(h * TILE), solid: true });
    return id;
  }
  // A rest point has no body, so nothing is blocked by it, but it can be used from the front (M5-25).
  if (def.type === 'rest') {
    setComp(state.entities, id, 'interactable', { kind });
    return id;
  }
  const size = px(def.size ?? TILE);
  // A hidden niche is a doorway in the wall: it does not block, and it cannot be used until revealed.
  // An arena door stands open until its arena starts.
  setComp(state.entities, id, 'body', {
    w: def.box ? px(def.box[0]) : size,
    h: def.box ? px(def.box[1]) : size,
    solid:
      def.hidden !== true &&
      def.present === undefined &&
      def.arenaDoor !== true &&
      def.cageAtStart !== true &&
      def.size !== 0 &&
      !(def.type === 'decor' && !def.size),
  });
  if (def.arenaDoor) f0open(state, id);
  // Everything with a body can be used from the front. Element pieces answer to elements only.
  if (
    def.type !== 'gate' &&
    def.type !== 'lift' &&
    def.type !== 'element' &&
    def.type !== 'wall' &&
    def.type !== 'decor' &&
    def.type !== 'mover' &&
    (def.type !== 'breakable' || def.dig !== undefined || def.wetCut !== undefined) &&
    def.type !== 'beam' &&
    def.type !== 'lens' &&
    def.type !== 'molten'
  )
    setComp(state.entities, id, 'interactable', { kind });
  return id;
}

/** Marks a fixture open (a door that starts open). */
function f0open(state: SimState, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  if (f) f.open = true;
}

/**
 * Where a portal's destination fixture stands: the live fixture if its chunk is in, else the tile
 * its definition names, provided that tile's chunk has been streamed in (M4-21). Null while it has
 * not, so the avatar never lands in ground that is not there.
 */
export function portalTarget(state: SimState, kind: string): { x: number; y: number } | null {
  const live = fixtureOfKind(state, kind);
  if (live !== null) return getComp(state.entities, live, 'pos') ?? null;
  const at = FIXTURES[kind]?.at;
  if (!at) return null;
  const stream = state.stream;
  if (stream && !stream.source.chunk(Math.floor(at.x / 32), Math.floor(at.y / 32))) return null;
  return { x: px(at.x * TILE + 8), y: px(at.y * TILE + TILE) };
}

/** Fixtures that currently block, as boxes in sub-pixel units. */
function solidBodies(state: SimState, except: EntityId): Box[] {
  const out: Box[] = [];
  for (const id of query(state.entities, 'body', 'pos')) {
    if (id === except) continue;
    const b = getComp(state.entities, id, 'body');
    const p = getComp(state.entities, id, 'pos');
    if (!b || !p || !b.solid) continue;
    out.push({ x: p.x - b.w / 2, y: p.y - b.h, w: b.w, h: b.h });
  }
  return out;
}

export function roomOfPos(state: SimState, x: number, y: number): string {
  return (
    roomAt(Math.floor(x / SUBPX / TILE), Math.floor((y / SUBPX - 1) / TILE), currentRegion(state))
      ?.id ?? 'none'
  );
}

/** Puts a block back where it started. */
function resetBlock(state: SimState, id: EntityId): boolean {
  const f = getComp(state.entities, id, 'fixture');
  const p = getComp(state.entities, id, 'pos');
  if (!f || !p || (p.x === f.home.x && p.y === f.home.y)) return false;
  p.x = f.home.x;
  p.y = f.home.y;
  emit(state.events, { type: 'blockReset', id });
  return true;
}

/**
 * Sends the blocks that belong to an unsolved puzzle in `room` back to their start, and returns
 * how many moved. Runs on entering the room, on leaving it, and from the room's reset post.
 */
function resetRoom(state: SimState, room: string): number {
  let moved = 0;
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || def?.type !== 'block' || def.room !== room) continue;
    const gate = def.gate ? fixtureOfKind(state, def.gate) : null;
    const solved = gate !== null && getComp(state.entities, gate, 'fixture')?.open === true;
    if (!solved && resetBlock(state, id)) moved++;
  }
  return moved;
}

/** A reset post: the blocks of its own room, the one it stands in, go back to their start. */
function useResetPost(state: SimState, who: EntityId, id: EntityId): void {
  const p = getComp(state.entities, id, 'pos');
  if (!p) return;
  const room = roomOfPos(state, p.x, p.y);
  emit(state.events, { type: 'roomReset', who, room, count: resetRoom(state, room) });
}

function useDoor(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  if (f && def?.opensFrom && !f.open) return useShortcut(state, who, id);
  if (f && def?.opensFor && !f.open) return useOathDoor(state, who, id, def.opensFor);
  if (f && def?.shown && inv && !f.open) {
    const { item, minQ } = def.shown;
    const inHand = Object.values(inv.equipment).some((s) => s?.item === item && (s.q ?? 0) >= minQ);
    if (!inHand && countItem(inv, item, minQ) === 0) {
      emit(state.events, { type: 'doorLocked', id, who, key: item });
      return;
    }
    f.open = true;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = false;
    state.entities.comps.interactable[id] = null;
    emit(state.events, { type: 'doorOpened', id, who });
    return;
  }
  if (!f || !def?.key || !inv || f.open) return;
  if (!removeItem(inv, def.key, 1)) {
    emit(state.events, { type: 'doorLocked', id, who, key: def.key });
    return;
  }
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  state.entities.comps.interactable[id] = null;
  emit(state.events, { type: 'doorOpened', id, who });
}

/** A door that opens for a finished request or a guild's members (POW-M8-03C3), for good. */
function useOathDoor(
  state: SimState,
  who: EntityId,
  id: EntityId,
  rule: { request?: string; guild?: number },
): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f) return;
  const done =
    rule.request !== undefined &&
    getComp(state.entities, who, 'journal')?.requests[rule.request]?.state === 'done';
  const member = rule.guild !== undefined && state.guild.id === rule.guild;
  if (!done && !member) {
    emit(state.events, { type: 'doorLocked', id, who, key: rule.request ?? '' });
    return;
  }
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  state.entities.comps.interactable[id] = null;
  emit(state.events, { type: 'doorOpened', id, who });
}

/** A shortcut door opens, for good, only for an avatar standing on its open side. */
function useShortcut(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const me = getComp(state.entities, who, 'pos');
  const at = getComp(state.entities, id, 'pos');
  if (!f || !def?.opensFrom || !me || !at) return;
  // The door's centre is half a tile above its feet. Compare along the axis the side names.
  const dx = (me.x - at.x) / SUBPX;
  const dy = (me.y - (at.y - px(TILE / 2))) / SUBPX;
  const side = def.opensFrom;
  const onSide =
    (side === 'N' && dy < 0 && Math.abs(dy) >= Math.abs(dx)) ||
    (side === 'S' && dy > 0 && Math.abs(dy) >= Math.abs(dx)) ||
    (side === 'W' && dx < 0 && Math.abs(dx) > Math.abs(dy)) ||
    (side === 'E' && dx > 0 && Math.abs(dx) > Math.abs(dy));
  if (!onSide) {
    emit(state.events, { type: 'shortcutWrongSide', id, who });
    return;
  }
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  state.entities.comps.interactable[id] = null;
  emit(state.events, { type: 'doorOpened', id, who });
}

/** A switch turns on or off under the avatar's hand. A latching one stays on. */
function useSwitch(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def) return;
  if (def.under && underSim()?.use(state, who, id)) return;
  if (def.bell && !(def.needs && pointsOf(state, who, def.needs.skill) < def.needs.points))
    return ringBell(state, who, id);
  if (def.fires) return fire(state, who, id, def.fires.dir);
  if (def.markRole) return touchMark(state, who, id);
  if (def.flame) return touchFlame(state, who, id);
  if (def.rope) return underSim()?.useRope(state, who, id);
  if (def.latch && f.open) return;
  if (def.needsFlag && !getComp(state.entities, who, 'journal')?.flags.includes(def.needsFlag)) {
    emit(state.events, { type: 'doorLocked', id, who, key: def.needsFlag });
    return;
  }
  // The finish of a race counts only while its start still runs (POW-M9-05).
  if (def.race && !f.open && !tapOpen(state, def.race)) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  if (def.needs && pointsOf(state, who, def.needs.skill) < def.needs.points) {
    emit(state.events, { type: 'doorLocked', id, who, key: def.needs.skill });
    return;
  }
  // Under the wrong sign, or none, nobody is heard (POW-M9-07).
  if (def.ruled && !signOn(state, def.ruled)) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  if (def.pour || def.cloud) {
    // `systems/brew` sees to what comes of it.
    emit(state.events, { type: 'poured', id, who });
    return;
  }
  // A winch or an order board goes on to its next setting, and so does its other handle (POW-M9-08).
  if (def.dial) {
    const n = def.callsBack ? 0 : (dialAt(state, f.kind) + 1) % def.dial.length;
    setDial(state, f.kind, def.dial[n] as string);
    emit(state.events, { type: 'dialTurned', id, who, at: n });
    return;
  }
  // A handful off a post: it is the water it falls in that counts (POW-M9-09).
  if (def.sets) {
    setDial(state, def.sets.dial, def.sets.to);
    emit(state.events, { type: 'dialTurned', id, who, at: Number(def.sets.to) || 0 });
    return;
  }
  f.open = !f.open;
  if (def.twin !== undefined)
    for (const other of query(state.entities, 'fixture')) {
      const g = getComp(state.entities, other, 'fixture');
      if (g && FIXTURES[g.kind]?.twin === def.twin) g.open = f.open;
    }
  if (def.runs) {
    if (f.open) f.until = state.worldTick + def.runs;
    else delete f.until;
  }
  // The sluice holds the water for a turn from now. It latches: once a visit.
  if (def.sluice && f.open) f.until = state.worldTick + SLUICE_HOLD_TICKS;
  emit(state.events, { type: 'switchChanged', id, on: f.open });
  if (def.spends && f.open) shutTap(state, def.spends);
}

/** Digs a bank of snow by hand: quietly, for whoever has the skill (POW-M9-05, Undersnow). */
function useDig(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const dig = f ? FIXTURES[f.kind]?.dig : undefined;
  if (f && !f.open && FIXTURES[f.kind]?.wetCut) return cutWet(state, who, id);
  if (!f || !dig || f.open) return;
  if (pointsOf(state, who, dig.skill) < dig.points) {
    emit(state.events, { type: 'denied', id: who, reason: 'skill' });
    return;
  }
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  emit(state.events, { type: 'dug', who, id });
}

/**
 * Comes to a slot (POW-M9-07): puts in what is carried, takes out what it holds, or changes the one for
 * the other.
 */
function useSlot(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const slot = f ? FIXTURES[f.kind]?.slot : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  if (!f || !slot || !inv) return;
  const holds = f.fed?.[0];
  const mine = slot.takes.find((k) => k !== holds && countItem(inv, k) > 0);
  if (holds === undefined && mine === undefined) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  if (mine !== undefined) removeItem(inv, mine, 1);
  if (holds !== undefined) give(state, who, holds, 1, 'chest');
  f.fed = mine === undefined ? [] : [mine];
  f.open = mine !== undefined;
  const body = getComp(state.entities, id, 'body');
  if (body && slot.bridge) body.solid = !f.open;
  emit(state.events, {
    type: 'slotUsed',
    who,
    id,
    item: mine ?? (holds as string),
    step: mine === undefined ? 'taken' : holds === undefined ? 'put' : 'changed',
  });
}

/** Cuts a wall of salt with wet hands (POW-M9-07, the Salt Maze). */
function cutWet(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f) return;
  if (!hasStatus(state, who, 'wet')) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  emit(state.events, { type: 'wallBroken', id, kind: 'tide' });
}

/** Looses a bolt thrower's shot. It strikes creatures like an arrow and breaks a target it reaches. */
function fire(state: SimState, who: EntityId, id: EntityId, dir: 0 | 2 | 4 | 6): void {
  const f = getComp(state.entities, id, 'fixture');
  const p = getComp(state.entities, id, 'pos');
  if (!f || !p || f.open) return;
  f.open = true;
  f.until = state.worldTick + BOLT.ticks;
  const step = dirStep(dir);
  const shot = spawn(state.entities);
  setComp(state.entities, shot, 'pos', {
    x: p.x + step.x * px(TILE),
    y: p.y - px(TILE / 2) + step.y * px(TILE),
  });
  setComp(state.entities, shot, 'projectile', {
    owner: who,
    team: 0,
    vx: step.x * px(BOLT.speed),
    vy: step.y * px(BOLT.speed),
    ttl: BOLT.ttl,
    power: BOLT.power,
    mult: BOLT.mult,
    stagger: BOLT.stagger,
    knock: 0,
    element: 'physical',
    bolt: true,
  });
  emit(state.events, { type: 'switchChanged', id, on: true });
  emit(state.events, { type: 'projectileLaunched', id: shot, owner: who });
}

/** Bolt throwers draw themselves again. */
function redraw(state: SimState): void {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f?.open || !FIXTURES[f.kind]?.fires || (f.until ?? 0) > state.worldTick) continue;
    f.open = false;
    delete f.until;
    emit(state.events, { type: 'switchChanged', id, on: false });
  }
}

/**
 * The Feeding Pool (POW-M8-06 part B2): gives the water one of each fish it wants that the avatar
 * carries. It takes the fish only once it is fed, so a fish is never lost to a pool already full.
 */
function useFeedingPool(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const pool = f ? FIXTURES[f.kind]?.pool : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  if (!f || !pool || !inv || f.open) return;
  if (pointsOf(state, who, pool.skill) < pool.points) {
    emit(state.events, { type: 'denied', id: who, reason: 'skill' });
    return;
  }
  const fed = (f.fed ??= []);
  let gave = false;
  for (const fish of pool.fish) {
    if (fed.includes(fish) || !removeItem(inv, fish, 1)) continue;
    fed.push(fish);
    gave = true;
    emit(state.events, { type: 'poolFed', id, who, fish, left: pool.fish.length - fed.length });
  }
  if (!gave) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  if (fed.length >= pool.fish.length) {
    f.open = true;
  }
}

/** Climbs a ledge: Athletics and Stamina carry the avatar to the tile past it, the way they face. */
function useLedge(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const ledge = getComp(state.entities, id, 'pos');
  const pos = getComp(state.entities, who, 'pos');
  const pools = getComp(state.entities, who, 'pools');
  const a = getComp(state.entities, who, 'avatar');
  if (!def?.climb || !ledge || !pos || !pools || !a) return;
  // A climbing mount takes the ledge: no check, and the rider spends nothing.
  const goat = def.climb.mount === true && ridingClimber(state);
  if (!goat && pointsOf(state, who, def.climb.skill) < def.climb.points) {
    // Its own reason, so the toast can say the skill is too low and where to go if stuck.
    emit(state.events, { type: 'denied', id: who, reason: 'skill' });
    return;
  }
  // Cragfoot halves the cost (POW-M8-09 part D); a goat climbs for free.
  const cost = goat ? 0 : applyMods(def.climb.stamina, 'climbStaPct', activeMods(state, who));
  if (pools.sta < cost) {
    emit(state.events, { type: 'denied', id: who, reason: 'stamina' });
    return;
  }
  const to = pastLedge(state, ledge, dirStep(a.facing));
  if (!to) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  pools.sta -= cost;
  pos.x = to.x;
  pos.y = to.y;
  emit(state.events, { type: 'climbed', who, id });
}

/** Rings a bell. In turn it stays rung; out of turn it silences the whole group. */
function ringBell(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const bell = f ? FIXTURES[f.kind]?.bell : undefined;
  if (!f || !bell || f.open) return;
  const group: { id: EntityId; order: number; open: boolean }[] = [];
  for (const other of query(state.entities, 'fixture')) {
    const g = getComp(state.entities, other, 'fixture');
    const b = g ? FIXTURES[g.kind]?.bell : undefined;
    if (g && b?.group === bell.group) group.push({ id: other, order: b.order, open: g.open });
  }
  const inTurn = group.every((g) => (g.order < bell.order ? g.open : !g.open || g.id === id));
  if (inTurn) {
    f.open = true;
    emit(state.events, { type: 'switchChanged', id, on: true });
    return;
  }
  for (const g of group) {
    const h = getComp(state.entities, g.id, 'fixture');
    if (h?.open) {
      h.open = false;
      emit(state.events, { type: 'switchChanged', id: g.id, on: false });
    }
  }
  emit(state.events, { type: 'denied', id: who, reason: 'requires' });
}

function useChest(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const a = getComp(state.entities, who, 'avatar');
  if (!f || !def?.loot || f.open) return;
  // A chest a boss guards stays shut for anyone who has not brought the boss down.
  if (def.needsFlag && !getComp(state.entities, who, 'journal')?.flags.includes(def.needsFlag)) {
    emit(state.events, { type: 'doorLocked', id, who, key: def.needsFlag });
    return;
  }
  // A plain lock (POW-M9-09): a hand that knows locks, or one key of forty, once a day.
  if (def.needs && pointsOf(state, who, def.needs.skill) < def.needs.points) {
    if (!keyFits(state, who)) {
      emit(state.events, { type: 'doorLocked', id, who, key: def.needs.skill });
      return;
    }
    emit(state.events, { type: 'under', who, step: 'keyed' });
  }
  f.open = true;
  const from = def.find ? 'find' : 'chest';
  for (const l of def.loot.items) give(state, who, l.item, l.qty, from);
  if (a && def.loot.coin) earnCoin(state, who, def.loot.coin, from);
  const j = getComp(state.entities, who, 'journal');
  if (j && def.setsFlag && !j.flags.includes(def.setsFlag)) j.flags.push(def.setsFlag);
  emit(state.events, { type: 'chestOpened', id, who });
}

/** A supply stack tops up what is carried, so it never runs out and never gives more than it names. */
function useSupply(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  const item = def?.loot?.items[0]?.item;
  if (!def?.supply || !inv || !item) return;
  const have = countItem(inv, item);
  if (have >= def.supply.upTo) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return;
  }
  give(state, who, item, def.supply.upTo - have, 'chest');
}

/** Crates slide aside, for good: they stop blocking and the flag they carry is set (M5-29). */
function useSlide(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def || f.open) return;
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  const j = getComp(state.entities, who, 'journal');
  if (j && def.setsFlag && !j.flags.includes(def.setsFlag)) j.flags.push(def.setsFlag);
  emit(state.events, { type: 'slideOpened', id, who });
}

/** The bedroll opens the Rest panel: sleep, and wear or take off Paths. */
function useBed(state: SimState, who: EntityId, id: EntityId): void {
  emit(state.events, { type: 'bedOpened', id, who });
}

/** A rest point in the wild opens the camp panel: sleep there for a short Rested. */
function useRestPoint(state: SimState, who: EntityId, id: EntityId): void {
  const need = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.needsFlag;
  if (need && !getComp(state.entities, who, 'journal')?.flags.includes(need)) {
    emit(state.events, { type: 'doorLocked', id, who, key: need });
    return;
  }
  emit(state.events, { type: 'campOpened', id, who });
}

/** The rest point within reach of `who`, if any. */
export function restPointNear(state: SimState, who: EntityId): EntityId | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const def = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? ''];
    if (def?.type !== 'rest') continue;
    // A locked rest point (the ice chimney's last one) is no camp until its key is held.
    if (def.needsFlag && !getComp(state.entities, who, 'journal')?.flags.includes(def.needsFlag))
      continue;
    const q = getComp(state.entities, id, 'pos');
    if (q && Math.hypot(q.x - p.x, q.y - p.y) / SUBPX <= W.bedReachPx) return id;
  }
  return null;
}

/** The bed within reach of `who`, if any: wearing Paths and sleeping need one close by. */
export function bedNear(state: SimState, who: EntityId): EntityId | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    if (FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.type !== 'bed') continue;
    const q = getComp(state.entities, id, 'pos');
    if (q && Math.hypot(q.x - p.x, q.y - p.y) / SUBPX <= W.bedReachPx) return id;
  }
  return null;
}

/** Sleeping on the bedroll: Rested for a night's length. */
export function sleep(state: SimState, who: EntityId): boolean {
  const ok = sleepIn(state, who);
  // The boat goes home while the player sleeps (POW-M8-05 part B).
  if (ok) moorBoats(state, who);
  return ok;
}

function sleepIn(state: SimState, who: EntityId): boolean {
  const id = bedNear(state, who);
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  if (id === null) {
    // At a rest point the night is a short Rested, in a room or out of one (POW-M5-25).
    const camp = restPointNear(state, who);
    if (camp !== null) return sleepAtCamp(state, who, camp);
    return sleepOutdoors(state, who);
  }
  const bonus = restedBonusPct(state, id);
  const opts =
    bonus > 0 ? { ticks: Math.floor((STATUSES.rested.ticks * (100 + bonus)) / 100) } : {};
  if (!applyStatus(state, who, 'rested', -1, opts)) return false;
  emit(state.events, { type: 'slept', id, who });
  return true;
}

/**
 * Sleeping at a rest point: Rested for `campRestedShare` of a bedroll's length. Outdoors it is also
 * the outdoor sleep (the Survival lump); in a room, like a dungeon's rest point, it is only the rest.
 */
function sleepAtCamp(state: SimState, who: EntityId, camp: EntityId): boolean {
  const ticks = Math.floor(STATUSES.rested.ticks * W.campRestedShare);
  if (!applyStatus(state, who, 'rested', -1, { ticks })) return false;
  if (canSleepOutdoors(state, who))
    emit(state.events, { type: 'sleptOutdoors', who, wake: wakePointAt(state, who) });
  emit(state.events, { type: 'slept', id: camp, who });
  return true;
}

/**
 * Bedding down on open ground (M4-20). Not in a closed room, and not on a bedroll's account: it
 * gives no Rested of its own. The Wayfarer's Cloak makes it half a bedroll's rest. The place is
 * the wake point the avatar is at, if any, which is all a Singular reads.
 */
export function canSleepOutdoors(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p || getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  if (bedNear(state, who) !== null) return false;
  const room = roomAt(
    Math.floor(p.x / SUBPX / TILE),
    Math.floor((p.y / SUBPX - 1) / TILE),
    currentRegion(state),
  );
  return !room || !!room.outdoors;
}

function sleepOutdoors(state: SimState, who: EntityId): boolean {
  if (!canSleepOutdoors(state, who)) return false;
  if (wearsAccessory(state, who, 'item.wayfarers_cloak'))
    applyStatus(state, who, 'rested', -1, { ticks: Math.floor(STATUSES.rested.ticks / 2) });
  emit(state.events, { type: 'sleptOutdoors', who, wake: wakePointAt(state, who) });
  return true;
}

/**
 * A broken Waystone takes what it asks for, once, and is mended for good (POW-M11-06). Whether this one
 * works now. The land round one out there tells whoever touches it how hard it is.
 */
function mended(state: SimState, who: EntityId, id: EntityId): boolean {
  const f = getComp(state.entities, id, 'fixture');
  const inv = getComp(state.entities, who, 'inventory');
  const asks = f ? FIXTURES[f.kind]?.mends : undefined;
  if (!f || !inv || !asks) return true;
  farSim(state)?.tells(state, who);
  if (f.open) return true;
  const stone = stoneOfFixture(state, id) ?? '';
  const missing = asks.filter((i) => countItem(inv, i.item) < i.qty);
  emit(state.events, { type: 'stoneMend', who, id, stone, missing });
  if (missing.length > 0) return false;
  for (const i of asks) removeItem(inv, i.item, i.qty);
  f.open = true;
  return true;
}

function useWaystone(state: SimState, who: EntityId, id: EntityId): void {
  const a = getComp(state.entities, who, 'avatar');
  const p = getComp(state.entities, id, 'pos');
  const pools = getComp(state.entities, who, 'pools');
  if (!a || !p) return;
  if (!mended(state, who, id)) return;
  // Wake just south of the stone.
  a.respawn = { x: p.x, y: p.y + px(12) };
  if (pools && W.waystoneHeals) {
    pools.hp = pools.hpMax;
    pools.sta = pools.staMax;
    pools.foc = pools.focMax;
  }
  const stone = stoneOfFixture(state, id);
  if (stone) attune(state, who, currentRegion(state), stone);
  emit(state.events, { type: 'waystoneSet', id, who });
}

/** The furthest a rolling cart goes in one push, in tiles. */
const ROLL_TILES = 32;

/**
 * Pushes a block one tile along the avatar's facing, if the way is clear and not an exit. A cart
 * rolls on until the next tile is not clear.
 */
function pushBlock(state: SimState, who: EntityId, id: EntityId): void {
  const a = getComp(state.entities, who, 'avatar');
  const p = getComp(state.entities, id, 'pos');
  const f = getComp(state.entities, id, 'fixture');
  if (!a || !p) return;
  const dir = dirStep(a.facing);
  const most = f && FIXTURES[f.kind]?.rolls ? ROLL_TILES : 1;
  let moved = 0;
  while (moved < most) {
    const nx = p.x + dir.x * px(W.blockStep);
    const ny = p.y + dir.y * px(W.blockStep);
    if (!blockFits(state, id, nx, ny)) break;
    p.x = nx;
    p.y = ny;
    moved++;
  }
  if (moved > 0) emit(state.events, { type: 'blockPushed', id });
}

/** Whether a block over a drop has a hanging floor under it, with a pixel to spare at each side. */
const heldBlock = (state: SimState, w: CollisionGrid, b: Box): boolean =>
  state.floors !== undefined &&
  heldUp(state, w, { x: b.x + SUBPX, y: b.y + SUBPX, w: b.w - 2 * SUBPX, h: b.h - 2 * SUBPX });

/** Moves a block a tile over, if it fits there: the winch's hand on it (`sim/under/rope`). */
export function shiftBlock(state: SimState, id: EntityId, dx: number, dy: number): boolean {
  const p = getComp(state.entities, id, 'pos');
  if (!p || !blockFits(state, id, p.x + dx * px(TILE), p.y + dy * px(TILE))) return false;
  p.x += dx * px(TILE);
  p.y += dy * px(TILE);
  emit(state.events, { type: 'blockPushed', id });
  return true;
}

/** Whether a block may stand at a spot: clear of walls and bodies, and not by a way in or out. */
function blockFits(state: SimState, id: EntityId, nx: number, ny: number): boolean {
  const body = getComp(state.entities, id, 'body');
  if (!body) return false;
  const box: Box = { x: nx - body.w / 2, y: ny - body.h, w: body.w, h: body.h };
  // A block goes onto a floor that hangs, as anybody does (POW-M9-08).
  if (state.world && overlapsSolid(state.world, box) && !heldBlock(state, state.world, box))
    return false;
  for (const other of solidBodies(state, id)) if (overlap(box, other)) return false;
  const clear = px(W.blockPortalClear);
  for (const pid of query(state.entities, 'fixture', 'pos')) {
    const pf = getComp(state.entities, pid, 'fixture');
    const type = pf ? FIXTURES[pf.kind]?.type : undefined;
    if (type !== 'portal' && type !== 'arrival') continue;
    const pp = getComp(state.entities, pid, 'pos');
    if (!pp) continue;
    if (Math.abs(pp.x - nx) < clear && Math.abs(pp.y - body.h / 2 - (ny - body.h / 2)) < clear)
      return false;
  }
  return true;
}

/** The context button on a fixture in front of the avatar. Does nothing for anything else. */
export function interactFixture(state: SimState, who: EntityId): void {
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return;
  if (getComp(state.entities, who, 'gather')) return;
  const target = contextTarget(state, who);
  if (target === null) return;
  const f = getComp(state.entities, target, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def) return;
  offerFromFixture(state, who, f.kind);
  switch (def.type) {
    case 'door':
      return useDoor(state, who, target);
    case 'chest':
      return useChest(state, who, target);
    case 'slide':
      return useSlide(state, who, target);
    case 'well':
      useWell(state, who);
      // A trough to put your arms in (the Salt Maze, POW-M9-07).
      if (def.wets) {
        applyStatus(state, who, 'wet', who, { ticks: DESERT.rooms.wetTicks });
        emit(state.events, { type: 'handsWet', who });
      }
      return;
    case 'slot':
      return useSlot(state, who, target);
    case 'mailbox':
      emit(state.events, { type: 'mailOpened', id: target, who });
      return;
    case 'market':
      emit(state.events, { type: 'marketOpened', id: target, who });
      return;
    case 'quay': {
      // Stalls are counted north to south along the quay, so the same stall is the same number.
      const me = getComp(state.entities, target, 'pos');
      let stall = 0;
      for (const id of state.entities.comps.fixture.keys()) {
        const o = state.entities.comps.fixture[id];
        const p = state.entities.comps.pos[id];
        if (o?.kind === def.kind && p && me && (p.y < me.y || (p.y === me.y && p.x < me.x)))
          stall++;
      }
      emit(state.events, { type: 'quayOpened', id: target, who, stall });
      return;
    }
    case 'stall':
      emit(state.events, { type: 'stallOpened', id: target, who, stall: def.stall ?? -1 });
      return;
    case 'pitBoard':
      emit(state.events, { type: 'pitBoardOpened', id: target, who });
      return;
    case 'guildHall':
      emit(state.events, { type: 'guildHallOpened', id: target, who, hall: def.hall ?? 0 });
      return;
    case 'partyBoard':
      emit(state.events, { type: 'partyBoardOpened', id: target, who });
      return;
    case 'block':
      return def.rope ? underSim()?.useRope(state, who, target) : pushBlock(state, who, target);
    case 'supply':
      return useSupply(state, who, target);
    case 'lever':
      return useLever(state, who, target);
    case 'railboard':
    case 'railcart':
    case 'raillever':
      return useRailFixture(state, who, target);
    case 'resetpost':
      return useResetPost(state, who, target);
    case 'switch':
      return useSwitch(state, who, target);
    case 'breakable':
      return useDig(state, who, target);
    case 'pool':
      return useFeedingPool(state, who, target);
    case 'dive':
      startDive(state, who, target);
      return;
    case 'ledge':
      return useLedge(state, who, target);
    case 'look':
      emit(state.events, { type: 'lookedAt', id: target, who, look: def.look ?? '' });
      return;
    case 'portal':
      if (def.shutDoor && !f.open)
        emit(state.events, { type: 'lookedAt', id: target, who, look: `door_${def.shutDoor}` });
      return;
    case 'lore':
      emit(state.events, { type: 'loreRead', id: target, who, piece: def.piece ?? '' });
      return;
    case 'tablet':
      emit(state.events, { type: 'tabletRead', id: target, who });
      return;
    case 'waystone':
      return useWaystone(state, who, target);
    case 'sign':
      emit(state.events, { type: 'signRead', who, id: target, kind: f.kind });
      return;
    case 'site':
      if (def.offering) return offer(state, who, def.offering);
      if (def.turns) return void openIronDoor(state, who);
      emit(state.events, { type: 'fixtureUsed', id: target, who, kind: f.kind });
      return;
    case 'storage': {
      const store = getComp(state.entities, who, 'storage');
      if (store) ensureStorage(state, store);
      emit(state.events, { type: 'storageOpened', id: target, who });
      return;
    }
    case 'board':
      emit(state.events, { type: 'boardOpened', id: target, who, board: def.board ?? '' });
      return;
    case 'bed':
      return useBed(state, who, target);
    case 'rest':
      return useRestPoint(state, who, target);
    case 'mirror':
      emit(state.events, { type: 'mirrorOpened', id: target, who });
      return;
    case 'piece':
      return usePiece(state, who, target);
    case 'element':
      // Only a revealed niche can be opened. The rest answer to elements, not to the button.
      if (f.revealed) useChest(state, who, target);
      return;
    default:
  }
}

/** A step on one plate of a tune: down if it is next, and all of them up again if it is not. */
function stepTune(state: SimState, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const mine = f ? FIXTURES[f.kind]?.tune : undefined;
  if (!f || !mine || f.open) return;
  const down = query(state.entities, 'fixture').filter((other) => {
    const g = getComp(state.entities, other, 'fixture');
    return g?.open === true && FIXTURES[g.kind]?.tune?.group === mine.group;
  });
  const played = new Set(
    down.map((other) => FIXTURES[getComp(state.entities, other, 'fixture')!.kind]!.tune!.order),
  );
  // A second plate of a note already played says nothing.
  if (played.has(mine.order)) return;
  if (played.size === mine.order - 1 && [...played].every((n) => n < mine.order)) {
    f.open = true;
    emit(state.events, { type: 'plateChanged', id, pressed: true });
    return;
  }
  for (const other of down) {
    getComp(state.entities, other, 'fixture')!.open = false;
    emit(state.events, { type: 'plateChanged', id: other, pressed: false });
  }
}

/** Plates, gates and portals, once per tick. */
export function fixturesSystem(state: SimState): void {
  const avatars = query(state.entities, 'avatar', 'pos').filter(
    (a) => getComp(state.entities, a, 'fighter')?.state !== 'dead',
  );
  // In a room with a glass in it, what the other stands on counts too (POW-M9-07).
  const feet = avatars.flatMap((a) => {
    const p = getComp(state.entities, a, 'pos')!;
    const g = otherAt(state, p, getComp(state.entities, a, 'body')?.h ?? 0);
    return g ? [p, g] : [p];
  });
  const kindOf = (id: EntityId): (typeof FIXTURES)[string] | undefined =>
    FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? ''];
  const blocks = query(state.entities, 'fixture', 'pos').filter(
    (id) => kindOf(id)?.type === 'block',
  );
  const statues = query(state.entities, 'fixture', 'pos').filter(
    (id) => kindOf(id)?.mover?.weighs === true,
  );
  // Raised walls (Earth Wall) weigh a plate down too.
  const walls = query(state.entities, 'fixture', 'pos').filter(
    (id) => FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.type === 'wall',
  );
  const creatures = query(state.entities, 'ai', 'fighter', 'pos').filter(
    (id) => getComp(state.entities, id, 'fighter')?.state !== 'dead',
  );
  redraw(state);
  const pressedKinds = new Set<string>();
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || !def || !p) continue;
    // A switch that is on counts as a pressed plate of its own kind, and so does a lit lens or a
    // burning torch. A bolt thrower does its work with its bolt.
    if (def.type === 'switch' && f.open && !def.fires) pressedKinds.add(f.kind);
    if ((def.type === 'lens' || def.type === 'torch') && f.open) pressedKinds.add(f.kind);
    // So does a broken breakable: a target shot down in the Hollow Oak lowers its bridge.
    if (def.type === 'breakable' && f.open) pressedKinds.add(f.kind);
    if (def.type === 'plate') {
      const c = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
      const near = (e: EntityId, lift: number): boolean => {
        const q = getComp(state.entities, e, 'pos');
        return (
          q !== undefined &&
          Math.abs(q.x / SUBPX - c.x) <= W.plateRadius &&
          Math.abs(q.y / SUBPX - lift - c.y) <= W.plateRadius
        );
      };
      const stood = feet.some(
        (q) =>
          Math.abs(q.x / SUBPX - c.x) <= W.plateRadius &&
          Math.abs(q.y / SUBPX - 4 - c.y) <= W.plateRadius,
      );
      if (def.tune) {
        if (stood) stepTune(state, id);
        if (f.open) pressedKinds.add(f.kind);
        continue;
      }
      // Plates take weight. What counts is the plate's `holds`: a block alone unless it says more.
      const holds = def.holds ?? ['block'];
      const byBlock = holds.includes('block') ? blocks.find((b) => near(b, 7)) : undefined;
      const pressed =
        byBlock !== undefined ||
        (holds.includes('avatar') && stood && weighsRight(state, def, avatars)) ||
        (holds.includes('statue') && statues.some((s) => near(s, 7))) ||
        (holds.includes('creature') && creatures.some((e) => near(e, 4))) ||
        (holds.includes('wall') && walls.some((w) => near(w, 7)));
      if (pressed !== f.open) {
        f.open = pressed;
        emit(state.events, { type: 'plateChanged', id, pressed });
        if (pressed && byBlock !== undefined)
          emit(state.events, { type: 'blockSolved', id, block: byBlock });
      }
      if (pressed) pressedKinds.add(f.kind);
    }
  }
  // A gate opens when its plate or switch is on and stays open. A timed gate keeps pushing its
  // `until` forward while it is held, and the element system shuts it (waiting while anyone stands
  // in it) once `holdTicks` pass with nothing holding it.
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || def?.type !== 'gate' || !def.plate || def.arenaDoor || def.echo) continue;
    if (!pressedKinds.has(def.plate)) continue;
    if (def.holdTicks !== undefined) f.until = state.worldTick + def.holdTicks;
    if (f.open) continue;
    f.open = true;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = false;
    emit(state.events, { type: 'gateOpened', id });
  }
  // A hidden way opens for good when the creature that guards it falls.
  for (const ev of state.events.list) {
    if (ev.type !== 'died' || ev.team !== 1) continue;
    const kind = getComp(state.entities, ev.id, 'combatant')?.kind;
    if (!kind) continue;
    for (const id of query(state.entities, 'fixture')) {
      const f = getComp(state.entities, id, 'fixture');
      if (!f || f.open || FIXTURES[f.kind]?.unlockedBy !== kind) continue;
      f.open = true;
      const body = getComp(state.entities, id, 'body');
      if (body) body.solid = false;
      emit(state.events, { type: 'shortcutOpened', id });
    }
  }
  // Portals.
  doorstepSystem(state);
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || def?.type !== 'portal' || !p) continue;
    const leads = def.toCamp ? campGateKind(campNow(state).id) : def.to;
    if (!leads && !def.cross && !def.far) continue;
    if ((def.unlockedBy || def.shutDoor) && !f.open) continue;
    if (def.when && !isPresent(state, id, def)) continue;
    for (const a of avatars) {
      if (def.present && !isPresent(state, a, def)) continue;
      const q = getComp(state.entities, a, 'pos');
      if (!q) continue;
      // Just arrived here: the way back stays shut until they walk clear or mean it (POW-M8-32).
      const middle = { x: p.x, y: p.y - px(TILE / 2) };
      if (!stepsInto(state, a, middle, def.cross !== undefined)) continue;
      // A crossing into another region (POW-M8-10 part A): the game moves the world once the save
      // is written. Touched once until the move is made.
      if (def.cross) {
        if (state.crossing) continue;
        const needs = def.crossNeeds;
        const why = !needs
          ? null
          : needs === 'ford' || needs === 'glide'
            ? wayShut(state, a, needs)
            : crownWayShut(state, a, needs);
        if (why !== null && needs) {
          if (state.tick % 60 === 0)
            emit(state.events, { type: 'wayShut', who: a, way: needs, why });
          continue;
        }
        if (def.fall) fall(state, a, def.fall);
        state.crossing = { ...def.cross };
        const v = getComp(state.entities, a, 'vel');
        if (v) {
          v.x = 0;
          v.y = 0;
        }
        emit(state.events, { type: 'regionCross', who: a, ...def.cross });
        continue;
      }
      // The door of a house plot the player does not own offers it instead of opening (POW-M6-13).
      if (!houseDoorOpen(state, f.kind)) {
        emit(state.events, { type: 'houseOffered', id: a, plot: housePlotOfDoor(f.kind) });
        continue;
      }
      if (def.far) {
        takeStair(state, a, p, def.far);
        continue;
      }
      if (!leads) continue;
      const dest = FIXTURES[leads];
      const dp = portalTarget(state, leads);
      if (!dest || !dp) continue;
      // The inn room is not the player's home: the stair door takes a coin (checked after the
      // target resolves, so a missing target never costs one).
      if (!payInnFee(state, a, f.kind)) continue;
      const off = dest.arrive ?? [0, 0];
      const from = roomOfPos(state, q.x, q.y);
      q.x = dp.x + px(off[0]);
      q.y = dp.y - px(TILE / 2) + px(off[1]);
      const v = getComp(state.entities, a, 'vel');
      if (v) {
        v.x = 0;
        v.y = 0;
      }
      arriveAt(state, a);
      if (def.fall) fall(state, a, def.fall);
      movedRooms(state, a, from);
    }
  }
}

/** A stair between the Unwritten and the rooms under it (POW-M11-04): taken once the far side is loaded. */
function takeStair(
  state: SimState,
  who: EntityId,
  p: { x: number; y: number },
  way: 'down' | 'up',
): void {
  const q = getComp(state.entities, who, 'pos');
  const to = farSim(state)?.through(
    Math.floor(p.x / SUBPX / TILE),
    Math.floor((p.y / SUBPX - 1) / TILE),
    way,
  );
  if (!q || !to) return;
  const stream = state.stream;
  if (stream && !stream.source.chunk(Math.floor(to.x / 32), Math.floor(to.y / 32))) return;
  const from = roomOfPos(state, q.x, q.y);
  q.x = px(to.x * TILE + TILE / 2);
  q.y = px(to.y * TILE + 14);
  const v = getComp(state.entities, who, 'vel');
  if (v) v.x = v.y = 0;
  arriveAt(state, who);
  movedRooms(state, who, from);
}

/** A plate that wants an exact weight on it goes down for that and nothing else (the Weighing Rooms). */
const weighsRight = (state: SimState, def: FixtureDef, avatars: readonly EntityId[]): boolean => {
  const r = def.under;
  return r?.is !== 'scale' || avatars.some((a) => underSim()?.pressed(state, a, r.exact));
};

/** After a portal or a lift has moved `who` out of room `from`: resets both rooms and says so. */
export function movedRooms(state: SimState, who: EntityId, from: string): void {
  const p = getComp(state.entities, who, 'pos');
  const to = p ? roomOfPos(state, p.x, p.y) : from;
  if (to === from) return;
  // Unsolved blocks go home on the way out as well as on the way in, so a puzzle is never
  // left wedged for the next visit, and a room seen from its doorway always looks fresh.
  resetRoom(state, from);
  resetRoom(state, to);
  emit(state.events, { type: 'roomChanged', who, from, to });
}

/** A drop costs a share of maximum Health, never the last point. */
function fall(state: SimState, who: EntityId, pct: number): void {
  const pools = getComp(state.entities, who, 'pools');
  if (!pools) return;
  const amount = Math.min(pools.hp - 1, Math.ceil((pools.hpMax * pct) / 100));
  if (amount <= 0) return;
  pools.hp -= amount;
  emit(state.events, { type: 'fell', who, amount });
}

/** Gives a place all it asks for at once, or says what is still missing. */
export function offer(
  state: SimState,
  who: EntityId,
  o: NonNullable<FixtureDef['offering']>,
): void {
  const inv = getComp(state.entities, who, 'inventory');
  const j = getComp(state.entities, who, 'journal');
  if (!inv || !j || j.flags.includes(o.flag)) return;
  const missing = o.items.filter((i) => countItem(inv, i.item) < i.qty);
  if (missing.length > 0) {
    emit(state.events, { type: 'offering', who, flag: o.flag, missing });
    return;
  }
  for (const i of o.items) removeItem(inv, i.item, i.qty);
  j.flags.push(o.flag);
  emit(state.events, { type: 'offering', who, flag: o.flag, missing: [] });
}
