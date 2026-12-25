/**
 * Carts on the rails (POW-M8-07 part D). A station ride takes its journey by the network and sets no
 * lever. A free ride follows the levers as they stand. A cart is always at a distance along a track,
 * so it cannot leave the rails, and it stops at every dead end. Where the ground ahead is not
 * loaded yet it slows and waits.
 */
import { RAILS_BALANCE as B } from '../../content/balance/rails';
import { TECHNIQUES } from '../../content/combat/techniques';
import { railLever } from '../../content/world/rails/ironvale';
import { railRoute, railTiles, type Leg, type RailNet } from '../../content/world/rails/network';
import type { TilePoint } from '../../content/world/regions/types';
import type { Command } from '../kernel/commands';
import { MAGIC_WEAPON_SKILL } from '../../content/combat/magicSignatures';
import { strikesFar } from '../combat/magic';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { dirStep, SUBPX, type Direction } from '../kernel/fixed';
import {
  boardCart,
  feetOn,
  railFacing,
  railNet,
  railPoint,
  refuseRail,
  seatRider,
  TILE_SUB,
  worksAboard,
  type RailCart,
} from '../railRide';
import type { SimState } from '../state';
import { CHUNK_TILES } from '../world/chunk';
import { chunkKeyOfTile, objectKey } from '../world/deltas';

/** True when a junction's lever is thrown to the branch: the live lever's word, else the save's. */
export function leverThrown(state: SimState, net: RailNet, node: string): boolean {
  const at = net.nodes[node]?.lever;
  const kind = railLever(node);
  if (!at) return false;
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind) return f.open;
  }
  const d = state.deltas[chunkKeyOfTile(at.x, at.y)]?.objects[objectKey(kind, at.x, at.y)];
  return (d?.fixture as { open?: boolean } | undefined)?.open === true;
}

/** The node at the end of a length of track, going `dir`. */
const endOf = (net: RailNet, l: Leg): string => {
  const t = net.tracks[l.track];
  return (l.dir > 0 ? t?.b : t?.a) ?? '';
};

const lengthOf = (net: RailNet, track: number): number =>
  ((net.tracks[track]?.tiles.length ?? 1) - 1) * TILE_SUB;

/** Where a free cart goes on past the end of a length, by the levers. Null at a dead end. */
export function onward(state: SimState, net: RailNet, from: Leg): Leg | null {
  const node = endOf(net, from);
  const here = net.at[node] ?? [];
  const legTo = (next: string): Leg | null => {
    for (const i of here) {
      const t = net.tracks[i];
      if (t && (t.a === next || t.b === next)) return { track: i, dir: t.a === node ? 1 : -1 };
    }
    return null;
  };
  const arms = net.nodes[node]?.arms;
  if (arms) {
    const came = arms.indexOf(endOf(net, { track: from.track, dir: from.dir > 0 ? -1 : 1 }));
    const thrown = leverThrown(state, net, node);
    const to = came === 2 ? (thrown ? 0 : 1) : thrown ? 2 : came === 0 ? 1 : 0;
    return legTo(arms[to] as string);
  }
  const i = here.find((k) => k !== from.track);
  if (i === undefined) return null;
  return { track: i, dir: net.tracks[i]?.a === node ? 1 : -1 };
}

/** True when a tile's chunk is in. Without streaming (tests, fixed maps) all of it is. */
const loaded = (state: SimState, t: TilePoint): boolean =>
  !state.stream ||
  state.stream.source.chunk(Math.floor(t.x / CHUNK_TILES), Math.floor(t.y / CHUNK_TILES)) !==
    undefined;

/** How far the cart may roll before it must stand: a dead end, its station, or ground not loaded. */
function clearAhead(state: SimState, net: RailNet, r: RailCart): number {
  let leg: Leg = { track: r.track, dir: r.dir };
  let k = 0;
  let gone = r.dir > 0 ? lengthOf(net, r.track) - r.s : r.s;
  const most = B.aheadTiles * TILE_SUB;
  const tileFrom = (l: Leg, off: number): boolean => {
    // Every tile of the length from `off` tiles before its end.
    const tiles = net.tracks[l.track]?.tiles ?? [];
    for (let i = off; i >= 0; i--) {
      const t = tiles[l.dir > 0 ? tiles.length - 1 - i : i];
      if (gone - i * TILE_SUB > most) return true;
      if (t && !loaded(state, t)) {
        gone = Math.max(0, gone - (i + 1) * TILE_SUB);
        return false;
      }
    }
    return true;
  };
  if (!tileFrom(leg, Math.floor(gone / TILE_SUB))) return gone;
  while (gone < most) {
    const next = r.route ? r.route[++k] : onward(state, net, leg);
    if (!next) return gone;
    if (net.tracks[next.track]?.tunnel) return most;
    leg = next;
    const tiles = net.tracks[leg.track]?.tiles.length ?? 1;
    gone += (tiles - 1) * TILE_SUB;
    if (!tileFrom(leg, tiles - 2)) return gone;
  }
  return most;
}

/** The cart comes to the end of a length: on to the next, into a tunnel, or to a stand. */
function cross(state: SimState, net: RailNet, r: RailCart): boolean {
  const node = net.nodes[endOf(net, { track: r.track, dir: r.dir })];
  if (node?.stand) r.last = node.id;
  let next: Leg | null;
  if (r.route) {
    r.route.shift();
    next = r.route[0] ?? null;
  } else next = onward(state, net, { track: r.track, dir: r.dir });
  if (next && net.tracks[next.track]?.tunnel) {
    // Out of the far mouth, after a while in the dark.
    if (r.route) r.route.shift();
    next = r.route ? (r.route[0] ?? null) : onward(state, net, next);
    r.tunnel = B.tunnelTicks;
    if (r.rider !== null) emit(state.events, { type: 'railTunnel', who: r.rider });
  }
  if (!next) return false;
  r.track = next.track;
  r.dir = next.dir;
  r.s = next.dir > 0 ? 0 : lengthOf(net, next.track);
  return true;
}

/** Sets the rider down on a tile and leaves the cart where it stands. */
function setDown(state: SimState, r: RailCart, t: TilePoint): void {
  const p = r.rider === null ? undefined : getComp(state.entities, r.rider, 'pos');
  if (p) Object.assign(p, feetOn(t));
  r.rider = null;
  r.route = null;
  r.to = null;
  r.v = 0;
  r.braking = false;
}

/** Once per tick, after movement: rolls the cart and holds its rider on it. */
export function railSystem(state: SimState): void {
  const r = state.rail;
  if (!r) return;
  const net = railNet(state);
  if (!net) {
    state.rail = undefined;
    return;
  }
  const who = r.rider;
  if (who === null) {
    if (state.tick % 15 === 0 && offNetwork(state, net)) state.rail = undefined;
    return;
  }
  const p = isAlive(state.entities, who) ? getComp(state.entities, who, 'pos') : undefined;
  // A rider who fell, or whom something else carried off (a respawn, a Waystone), is aboard no more.
  const fell = getComp(state.entities, who, 'fighter')?.state === 'dead';
  if (!p || fell || Math.hypot(p.x - r.at.x, p.y - r.at.y) > 3 * TILE_SUB) {
    r.rider = null;
    r.route = null;
    r.to = null;
    r.v = 0;
    return;
  }
  if (r.tunnel > 0) {
    seatRider(state, net);
    if (r.tunnel > 1) r.tunnel--;
    else if (clearAhead(state, net, r) > TILE_SUB) r.tunnel = 0;
    return;
  }
  roll(state, net, r);
  if (r.rider !== null) {
    seatRider(state, net);
    const a = getComp(state.entities, who, 'avatar');
    const f = getComp(state.entities, who, 'fighter');
    if (a && f?.state === 'idle' && !f.lock) a.facing = railFacing(net, r.track, r.s, r.dir);
  }
}

function roll(state: SimState, net: RailNet, r: RailCart): void {
  const who = r.rider as EntityId;
  if (r.v === 0 && !r.route) return;
  const room = clearAhead(state, net, r);
  // The speed from which it can still stand in the room it has, with a little in hand.
  const safe = Math.floor(Math.sqrt(2 * B.brake * room * 0.8));
  const most = r.braking ? 0 : Math.min(B.topSpeed, Math.max(safe, room > 0 ? B.crawl : 0));
  r.v = r.v < most ? Math.min(most, r.v + B.accel) : Math.max(most, r.v - B.brake);
  let left = Math.min(r.v, room);
  r.roll += left;
  if (r.roll >= B.tickEvery) {
    r.roll -= B.tickEvery;
    emit(state.events, { type: 'railTick', who });
  }
  let standing = false;
  for (;;) {
    const toEnd = r.dir > 0 ? lengthOf(net, r.track) - r.s : r.s;
    const by = Math.min(left, toEnd);
    r.s += by * r.dir;
    left -= by;
    if (by < toEnd) break;
    if (!cross(state, net, r)) {
      standing = true;
      break;
    }
    if (r.tunnel > 0 || left <= 0) break;
  }
  if (standing) {
    const at = r.route ? r.to : null;
    const stand = at ? net.nodes[at]?.stand : undefined;
    r.v = 0;
    if (at && stand) {
      setDown(state, r, stand);
      emit(state.events, { type: 'railArrived', who, to: at });
    } else {
      r.route = null;
      r.braking = true;
      emit(state.events, { type: 'railStopped', who });
    }
  } else if (r.v === 0 && r.braking) {
    r.route = null;
    r.to = null;
    emit(state.events, { type: 'railStopped', who });
  }
}

/** True when nobody is near the network any more. */
function offNetwork(state: SimState, net: RailNet): boolean {
  const p = getComp(state.entities, query(state.entities, 'avatar', 'pos')[0] ?? -1, 'pos');
  if (!p) return true;
  const tx = p.x / TILE_SUB;
  const ty = p.y / TILE_SUB;
  for (const t of railTiles(net).values())
    if (Math.max(Math.abs(t.x - tx), Math.abs(t.y - ty)) <= B.leaveTiles) return false;
  return true;
}

/** True when a cart left on the line is in reach of `who`. */
export function leftCartNear(state: SimState, who: EntityId): boolean {
  const r = state.rail;
  const p = getComp(state.entities, who, 'pos');
  return (
    !!r &&
    r.rider === null &&
    !!p &&
    Math.hypot(p.x - r.at.x, p.y - r.at.y) <= (B.reachTiles * TILE_SUB) / 2
  );
}

/** Climbs back into a cart left on the line, for a free ride. True when there was one to press. */
export function boardLeftCart(state: SimState, who: EntityId): boolean {
  const r = state.rail;
  const net = railNet(state);
  if (!r || !net || !leftCartNear(state, who)) return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return true;
  if (state.taming?.mounted) {
    refuseRail(state, who, 'busy');
    return true;
  }
  r.rider = who;
  r.v = 0;
  r.braking = true;
  seatRider(state, net);
  emit(state.events, { type: 'railBoarded', who });
  return true;
}

/** The stick, aboard: sets a standing cart off along the rails. */
function steer(state: SimState, net: RailNet, r: RailCart, dir: Direction): void {
  if (r.v > 0 || r.route || r.tunnel > 0) return;
  const d = dirStep(dir);
  const len = lengthOf(net, r.track);
  const ways: Leg[] = [];
  if (r.s < len) ways.push({ track: r.track, dir: 1 });
  if (r.s > 0) ways.push({ track: r.track, dir: -1 });
  // Standing at a node, any line that meets there will do.
  if (r.s === 0 || r.s === len) {
    const t = net.tracks[r.track];
    const node = (r.s === 0 ? t?.a : t?.b) ?? '';
    for (const i of net.at[node] ?? [])
      if (i !== r.track && !net.tracks[i]?.tunnel)
        ways.push({ track: i, dir: net.tracks[i]?.a === node ? 1 : -1 });
  }
  for (const w of ways) {
    const s = w.track === r.track ? r.s : w.dir > 0 ? 0 : lengthOf(net, w.track);
    const f = dirStep(railFacing(net, w.track, s, w.dir));
    if (d.x * f.x + d.y * f.y <= 0) continue;
    r.track = w.track;
    r.dir = w.dir;
    r.s = s;
    r.braking = false;
    r.v = B.accel;
    return;
  }
}

/** The walkable tile beside the track to step off onto, or null. The two sides come first. */
export function stepOff(state: SimState, net: RailNet, r: RailCart, who: EntityId) {
  const at = railPoint(net, r.track, r.s);
  const x = Math.floor(at.x / TILE_SUB);
  const y = Math.floor(at.y / TILE_SUB);
  const rails = railTiles(net);
  const { pos, body } = state.entities.comps;
  const me = getComp(state.entities, who, 'body');
  const free = (t: TilePoint): boolean => {
    if (rails.has(`${t.x},${t.y}`) || !loaded(state, t)) return false;
    if (state.world && state.world.solidAt(t.x, t.y) !== 0) return false;
    const f = feetOn(t);
    const w = me?.w ?? 10 * SUBPX;
    const h = me?.h ?? 8 * SUBPX;
    for (const id of query(state.entities, 'pos', 'body')) {
      const b = body[id];
      const q = pos[id];
      if (id === who || !b?.solid || !q) continue;
      if (Math.abs(q.x - f.x) * 2 < w + b.w && q.y > f.y - h && f.y > q.y - b.h) return false;
    }
    return true;
  };
  const upright = railFacing(net, r.track, r.s, r.dir) % 4 === 0;
  const sides: readonly (readonly [number, number])[] = upright
    ? [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]
    : [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ];
  for (const [dx, dy] of [...sides, [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    const t = { x: x + dx, y: y + dy };
    if (free(t)) return t;
  }
  return null;
}

const slotSkill = (state: SimState, who: EntityId, slot: number): string | undefined =>
  TECHNIQUES[getComp(state.entities, who, 'fighter')?.slots[slot] ?? '']?.skill;

/** What a command does aboard a cart. True when that was all of it: the usual handling is skipped. */
export function aboardCart(state: SimState, who: EntityId, c: Command): boolean {
  const r = state.rail;
  const net = railNet(state);
  if (!r || !net || r.rider !== who) return false;
  if (c.type === 'move') {
    if (c.dir !== null) steer(state, net, r, c.dir);
    return true;
  }
  if (c.type === 'interact') {
    if (r.tunnel > 0) return true;
    if (r.v > 0 || r.route) {
      if (!r.braking) emit(state.events, { type: 'railBrake', who });
      r.braking = true;
      return true;
    }
    const t = stepOff(state, net, r, who);
    if (!t) refuseRail(state, who, 'noRoom');
    else {
      setDown(state, r, t);
      emit(state.events, { type: 'railLeft', who });
    }
    return true;
  }
  if (c.type === 'attack' || c.type === 'technique') {
    const skill = c.type === 'attack' ? MAGIC_WEAPON_SKILL : slotSkill(state, who, c.slot);
    if (skill === undefined || worksAboard(skill)) return false;
    // A weapon's own blow, and a magic weapon's signature, go by whether the weapon strikes far.
    const far = strikesFar(getComp(state.entities, who, 'combatant')?.weapon);
    if (skill === MAGIC_WEAPON_SKILL && far) return false;
    refuseRail(state, who, 'hands');
    return true;
  }
  return false;
}

/** A pick at a station's board: the cart sets off for `to` by the network. */
export function rideTo(state: SimState, who: EntityId, to: string): void {
  const net = railNet(state);
  const p = getComp(state.entities, who, 'pos');
  if (!net || !p || state.rail?.rider === who) return;
  const near = (t: TilePoint | undefined): boolean => {
    if (!t) return false;
    const f = feetOn(t);
    return Math.hypot(f.x - p.x, f.y - p.y) <= B.reachTiles * TILE_SUB;
  };
  const from = Object.values(net.nodes).find(
    (n) => n.kind === 'station' && (near(n.board) || near(n.cart)),
  );
  if (!from) return refuseRail(state, who, 'far');
  const route = net.nodes[to]?.kind === 'station' ? railRoute(net, from.id, to) : null;
  if (!route || route.length === 0) return refuseRail(state, who, 'noRoute');
  const cart = boardCart(state, who, from.id);
  const first = route[0] as Leg;
  if (!cart) return;
  cart.route = route;
  cart.to = to;
  cart.track = first.track;
  cart.dir = first.dir;
  cart.s = first.dir > 0 ? 0 : lengthOf(net, first.track);
  seatRider(state, net);
  emit(state.events, { type: 'railStarted', who, to });
}
