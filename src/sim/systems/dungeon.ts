import { fixtureOpen as anyOpen } from '../fixturePresent';
import { doorFlag } from '../../content/lore/theory';
import { currentRegion } from '../region';
/**
 * Dungeon rules (M4-08) that sit on top of fixtures: breakable walls, torches and dark rooms,
 * arenas, and the Delving events. Locks and keys, plates, switches, gates, blocks, drops and
 * shortcut doors live in `fixtures.ts` beside the older pieces they extend. Persistence needs
 * nothing extra: a fixture's state is saved as a chunk delta, so solved stays solved.
 */
import { WORLD_TUNABLES as W } from '../../content/balance/world';
import { MINES_BALANCE } from '../../content/balance/mines';
import { TECHNIQUES } from '../../content/combat/techniques';
import { STATUS_BALANCE as SB } from '../../content/balance/status';
import { dungeonOfRoom, dungeonTable } from '../../content/world/dungeons';
import { FIXTURES, type HitKind, type RoomDef } from '../../content/world/fixtures';
import { roomsOf } from '../../content/world/rooms';
import { findRequest } from '../../content/registry';
import { spawnCreature } from '../combat/enemy';
import { len } from '../combat/geometry';
import { lightAt } from '../combat/fieldLight';
import { destroy, getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import { int } from '../kernel/rng';
import { applyStatus, drain } from '../statuses';
import type { SimState } from '../state';
import { currentWeather, dayPhase, minuteOfDay, tideLow } from '../time';
import { floodedAt, heightAtRow, isLowestTide } from '../tide';
import { snuffed } from '../undercroft';
import { settle } from '../roof';
import { pointsOf } from '../skills';
import { onStilts } from '../stilts';
import { ITEMS } from '../../content/items';
import { carriesFlame } from '../flame';
import { watcherOf } from '../watchers';

const TILE = 16;
/** How long a burning strand takes to light the next. */
const FUSE_TICKS = 6;

/**
 * A hit of `kind` landed at `at` (px). Every breakable wall that breaks to it within reach breaks
 * for good. Returns how many broke. Called for Stone and Ember hits by the element code, and for a
 * heavy weapon's swing by combat.
 */
export function hitFixtures(state: SimState, kind: HitKind, at: Vec): number {
  let n = 0;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || !p || def?.type !== 'breakable' || f.open || !def.breaksBy?.includes(kind)) continue;
    const c = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    if (len({ x: c.x - at.x, y: c.y - at.y }) > SB.worldHitRadius + (def.size ?? TILE) / 2)
      continue;
    f.open = true;
    if (kind === 'ember' && def.fuse) f.burn = state.worldTick + FUSE_TICKS;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = false;
    emit(state.events, { type: 'wallBroken', id, kind });
    n++;
  }
  return n;
}

/** The room containing a point (px), or null. */
function roomAtPx(rooms: readonly RoomDef[], x: number, y: number): RoomDef | null {
  const tx = Math.floor(x / SUBPX / TILE);
  const ty = Math.floor((y / SUBPX - 1) / TILE);
  for (const r of rooms) if (tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1) return r;
  return null;
}

/**
 * Whether `who` can see in the room they stand in. A room that is not dark is always lit. A dark
 * one is lit while a torch burns in it, the avatar holds a lantern in the off hand, an Ember
 * technique cast here still glows, or the avatar stands in burning ground. In the dark the renderer shows nothing but telegraph markers.
 */
export function litFor(
  state: SimState,
  who: EntityId,
  rooms: readonly RoomDef[] = roomsOf(currentRegion(state)),
): boolean {
  const p = getComp(state.entities, who, 'pos');
  const room = p ? roomAtPx(rooms, p.x, p.y) : null;
  if (!room?.dark) return true;
  if (room.deaf) return false;
  if (carriesFlame(state, who)) return true;
  // Any lantern in the off hand, the guarded one too (POW-M8-08 part B1).
  const off = getComp(state.entities, who, 'inventory')?.equipment.off?.item;
  if (off && ITEMS[off]?.gadget === 'lantern' && !snuffed(state)) return true;
  if (p && (state.emberLight?.[room.id] ?? 0) > state.tick) return true;
  if (p && lightAt(state, { x: p.x / SUBPX, y: p.y / SUBPX })) return true;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const q = getComp(state.entities, id, 'pos');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f?.open || !q || (def?.type !== 'torch' && !def?.glows)) continue;
    if (roomAtPx(rooms, q.x, q.y)?.id === room.id) return true;
  }
  return false;
}

/**
 * Casting any Ember technique lights the dark room the caster stands in for a time (POW-M8-07 part
 * C), so a lantern is not the only way. Runs after combat, on this tick's casts.
 */
export function emberLightSystem(
  state: SimState,
  rooms: readonly RoomDef[] = roomsOf(currentRegion(state)),
): void {
  for (const e of state.events.list) {
    if (e.type !== 'techniqueUsed' || TECHNIQUES[e.technique]?.skill !== 'skill.ember') continue;
    const p = getComp(state.entities, e.who, 'pos');
    const room = p && getComp(state.entities, e.who, 'avatar') ? roomAtPx(rooms, p.x, p.y) : null;
    if (room?.dark) (state.emberLight ??= {})[room.id] = state.tick + MINES_BALANCE.emberLightTicks;
  }
  for (const [id, until] of Object.entries(state.emberLight ?? {}))
    if (until <= state.tick) delete state.emberLight?.[id];
}

/** Fixtures of the given kinds within `reach` px of a point, as ids. */
function fixturesNear(
  state: SimState,
  kinds: readonly string[],
  at: Vec,
  reach: number,
): EntityId[] {
  return query(state.entities, 'fixture', 'pos').filter((id) => {
    const f = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    return (
      f !== undefined &&
      p !== undefined &&
      kinds.includes(f.kind) &&
      len({ x: p.x / SUBPX - at.x, y: p.y / SUBPX - at.y }) <= reach
    );
  });
}

function setDoors(state: SimState, ids: readonly EntityId[], open: boolean): void {
  for (const id of ids) {
    const f = getComp(state.entities, id, 'fixture');
    const body = getComp(state.entities, id, 'body');
    if (!f) continue;
    f.open = open;
    if (body) body.solid = !open;
  }
}

/** Puts `count` of a creature around the trigger, on free ground. Returns their ids. */
function spawnWave(state: SimState, at: Vec, creature: string, count: number): EntityId[] {
  const out: EntityId[] = [];
  for (let i = 0; i < count; i++) {
    for (let tries = 0; tries < 12; tries++) {
      const x = Math.round(at.x) + int(state.rng.world, -48, 49);
      const y = Math.round(at.y) + int(state.rng.world, -32, 33);
      if (
        state.world &&
        state.world.solidAt(Math.floor(x / TILE), Math.floor((y - 4) / TILE)) !== 0
      )
        continue;
      const id = spawnCreature(state, creature, x, y);
      settle(state, id);
      out.push(id);
      break;
    }
  }
  return out;
}

const alive = (state: SimState, id: EntityId): boolean =>
  isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead';

/** Arenas: the doors close when the avatar steps in, waves come one after another, the doors open when the last falls. */
function arenas(state: SimState): void {
  const avatars = query(state.entities, 'avatar', 'pos').filter((a) => alive(state, a));
  // Only the avatar's fall counts: a companion or a party member going down does not (M6-06).
  const heroDied = state.events.list.some(
    (e) => e.type === 'died' && e.team === 0 && !!state.entities.comps.avatar[e.id],
  );
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f?.arena || !def?.arena || !p) continue;
    const at = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    const doors = fixturesNear(state, def.arena.doors, at, W.arenaDoorReachPx);
    const arena = f.arena;
    if (arena.state === 'idle') {
      const near = avatars.some((a) => {
        const q = getComp(state.entities, a, 'pos');
        return q && len({ x: q.x / SUBPX - at.x, y: q.y / SUBPX - at.y }) <= def.arena!.radius;
      });
      if (!near) continue;
      arena.state = 'live';
      arena.wave = 0;
      const w = def.arena.waves[0];
      arena.foes = w ? spawnWave(state, at, w.creature, w.count) : [];
      setDoors(state, doors, false);
      emit(state.events, { type: 'arenaStarted', id, wave: 0 });
    } else if (arena.state === 'live') {
      if (heroDied) {
        // Falling in the arena resets it: the doors open and the wave is gone, to be tried again.
        for (const foe of arena.foes) removeFoe(state, foe);
        arena.state = 'idle';
        arena.foes = [];
        setDoors(state, doors, true);
        continue;
      }
      if (arena.foes.some((foe) => alive(state, foe))) continue;
      const next = def.arena.waves[arena.wave + 1];
      if (next) {
        arena.wave++;
        arena.foes = spawnWave(state, at, next.creature, next.count);
        emit(state.events, { type: 'arenaStarted', id, wave: arena.wave });
      } else {
        arena.state = 'done';
        arena.foes = [];
        f.open = true;
        setDoors(state, doors, true);
        emit(state.events, { type: 'arenaCleared', id });
      }
    }
  }
}

function removeFoe(state: SimState, id: EntityId): void {
  destroy(state.entities, id);
}

/** Journal flag for a boss brought down: `cleared:<boss id>`. */
export const BOSS_CLEARED = 'cleared:';

/** Delving events: the first entry of each dungeon room, and a dungeon cleared by its boss falling. */
function delving(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type === 'roomChanged') {
      const d = dungeonOfRoom(e.to);
      if (d) emit(state.events, { type: 'delved', who: e.who, dungeon: d, room: e.to });
    }
  }
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (e?.type !== 'bossResolved') continue;
    const dungeon = Object.values(dungeonTable()).find((d) => d.boss === e.boss);
    if (!dungeon) continue;
    for (const who of query(state.entities, 'avatar')) {
      // The boss's chest and any other `needsFlag` thing opens for those who were there.
      const flags = getComp(state.entities, who, 'journal')?.flags;
      const flag = `${BOSS_CLEARED}${e.boss}`;
      if (flags && !flags.includes(flag)) flags.push(flag);
      emit(state.events, { type: 'dungeonCleared', who, dungeon: dungeon.id });
    }
  }
}

/**
 * Tide gates stand open while the tide is out and shut while it is in. A `high` gate is the other
 * way round (the Wending's fog keeps the same clock: lifted while the tide is out, down while in).
 */
function tides(state: SimState): void {
  const low = tideLow(state.worldTick);
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const tide = f ? FIXTURES[f.kind]?.tide : undefined;
    if (!f || !tide) continue;
    const hold = FIXTURES[f.kind]?.tideHold;
    const open = (tide === 'low' ? low : !low) || (hold !== undefined && anyOpen(state, hold));
    if (f.open === open) continue;
    if (!open && someoneIn(state, id)) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
}

/**
 * Tide gates (the Tidewell): open while the water in the gate's own row is below its band (`dry`)
 * or at it (`flooded`). The row's water is the held level while the sluice holds it.
 */
function tideGates(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const rule = f ? FIXTURES[f.kind]?.tideGate : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || !rule || !p) continue;
    const ty = Math.floor((p.y / SUBPX - 1) / TILE);
    const flooded = floodedAt(heightAtRow(state, ty), rule.band ?? 0);
    const hold = FIXTURES[f.kind]?.tideHold;
    const open =
      (rule.opensWhen === 'lowest'
        ? isLowestTide(state.worldTick)
        : rule.opensWhen === 'flooded'
          ? flooded
          : !flooded) ||
      (hold !== undefined && anyOpen(state, hold));
    if (f.open === open) continue;
    if (!open && someoneIn(state, id)) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
}

/** Storm gates (the eye of the stack): open in a storm for an avatar who holds the skill. */
function stormGates(state: SimState): void {
  const storm = currentWeather(state) === 'storm';
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const rule = f ? FIXTURES[f.kind]?.stormGate : undefined;
    if (!f || !rule) continue;
    let held = false;
    for (const who of query(state.entities, 'avatar'))
      if (pointsOf(state, who, rule.skill) >= rule.rank) held = true;
    const open = storm && held;
    if (f.open === open) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
}

/** Flag gates (the landing yard): open for an avatar whose journal holds the flag. */
function flagGates(state: SimState): void {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const flag = def?.shutDoor ? doorFlag(def.shutDoor) : def?.flagGate;
    if (!f || !flag) continue;
    let open = false;
    for (const who of query(state.entities, 'avatar'))
      if (getComp(state.entities, who, 'journal')?.flags.includes(flag)) open = true;
    if (f.open === open) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    // One of the eight says nothing at all.
    if (!def?.shutDoor) emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
}

/** A sluice, and any `perVisit` switch: leaving the dungeon by any way sets it ready for the next visit. */
function sluices(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'roomChanged') continue;
    const from = dungeonOfRoom(e.from);
    if (!from || dungeonOfRoom(e.to) === from) continue;
    for (const id of query(state.entities, 'fixture')) {
      const f = getComp(state.entities, id, 'fixture');
      const def = f ? FIXTURES[f.kind] : undefined;
      if (!f || !(def?.sluice || def?.perVisit) || def.dungeon !== from) continue;
      if (def.dial) delete f.fed;
      if (!f.open) continue;
      f.open = false;
      delete f.until;
    }
  }
}

/** True while a living avatar stands in the space a fixture's body fills when it is shut. */
export function someoneIn(state: SimState, id: EntityId): boolean {
  const b = getComp(state.entities, id, 'body');
  const p = getComp(state.entities, id, 'pos');
  if (!b || !p) return false;
  return query(state.entities, 'avatar', 'pos', 'body').some((a) => {
    const q = getComp(state.entities, a, 'pos');
    const c = getComp(state.entities, a, 'body');
    return (
      q !== undefined &&
      c !== undefined &&
      Math.abs(q.x - p.x) < (b.w + c.w) / 2 &&
      q.y > p.y - b.h &&
      q.y - c.h < p.y
    );
  });
}

/** Sets light to what burns on the four tiles beside a spot: torches, briars, webs, walls that burn. */
function lightBeside(state: SimState, p: Vec): void {
  for (const [dx, dy] of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const) {
    const at = { x: p.x + dx * TILE * SUBPX, y: p.y + dy * TILE * SUBPX };
    for (const o of query(state.entities, 'fixture', 'pos')) {
      const g = getComp(state.entities, o, 'fixture');
      const q = getComp(state.entities, o, 'pos');
      const def = g ? FIXTURES[g.kind] : undefined;
      if (!g || g.open || !q || !def) continue;
      if (Math.abs(q.x - at.x) > 4 * SUBPX || Math.abs(q.y - at.y) > 4 * SUBPX) continue;
      if (def.onElement?.ember !== 'open' && !def.breaksBy?.includes('ember')) continue;
      g.open = true;
      if (def.regrows) g.until = state.worldTick + SB.brushRegrowTicks;
      if (def.fuse) g.burn = state.worldTick + FUSE_TICKS;
      const body = getComp(state.entities, o, 'body');
      if (body) body.solid = false;
      emit(
        state.events,
        def.type === 'breakable'
          ? { type: 'wallBroken', id: o, kind: 'ember' }
          : { type: 'elementWorld', id: o, element: 'ember', action: 'open' },
      );
    }
  }
}

/** Fire baskets light what stands beside them, and a burning strand lights the next one. */
function fires(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    if (!f || !p) continue;
    if (FIXTURES[f.kind]?.brazier) lightBeside(state, p);
    else if (f.burn !== undefined && f.burn <= state.worldTick) {
      delete f.burn;
      lightBeside(state, p);
    }
  }
}

/** True while somebody stands on the side of a gate that people leave by. */
export function leaving(state: SimState, id: number): boolean {
  const lets = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.lets;
  const p = getComp(state.entities, id, 'pos');
  if (!lets || !p) return false;
  const x = Math.floor(p.x / SUBPX / TILE) + lets[0];
  const y = Math.floor((p.y / SUBPX - 1) / TILE) + lets[1];
  return query(state.entities, 'avatar', 'pos').some((a) => {
    const q = getComp(state.entities, a, 'pos')!;
    return Math.floor(q.x / SUBPX / TILE) === x && Math.floor((q.y / SUBPX - 1) / TILE) === y;
  });
}

/** Gates that open only while every lamp named is out (the Quiet Rows), or every one lit (Undersnow). */
function darkGates(state: SimState): void {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const lamps = def?.allOff ?? def?.allOn;
    if (!f || !lamps) continue;
    const open = def?.allOn
      ? lamps.every((k) => anyOpen(state, k)) || leaving(state, id)
      : !lamps.some((k) => anyOpen(state, k));
    if (f.open === open || (!open && someoneIn(state, id))) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
}

/** Water gates stand open when the water is at the level they want. Low water: a sluice is on. */
function waters(state: SimState): void {
  const dregs: { x: number; y: number; w: number; h: number }[] = [];
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const w = f ? FIXTURES[f.kind]?.water : undefined;
    if (!f || !w) continue;
    // A drained channel can leave bad water standing in it (the Weir).
    const flood = FIXTURES[f.kind]?.flood;
    const p = getComp(state.entities, id, 'pos');
    if (flood?.bad && f.open && p)
      dregs.push({
        x: Math.round(p.x / SUBPX / TILE - flood.w / 2),
        y: Math.round(p.y / SUBPX / TILE) - flood.h,
        w: flood.w,
        h: flood.h,
      });
    const high = !anyOpen(state, w.sluice) || (w.basin !== undefined && anyOpen(state, w.basin));
    const open = w.when === 'high' ? high : !high;
    if (f.open === open) continue;
    // Never on top of anyone: the water waits until the channel is clear.
    if (!open && someoneIn(state, id)) continue;
    f.open = open;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = !open;
    emit(state.events, { type: open ? 'gateOpened' : 'gateClosed', id });
  }
  state.dregs = dregs.length > 0 ? dregs : undefined;
}

/**
 * How far into its cycle a vent is. Its own place in the cycle comes from where it stands, so a row of them
 * is not in step.
 */
export const ventBeat = (tick: number, p: { x: number; y: number }, period: number): number =>
  (tick + (Math.floor(p.x / 256) * 7 + Math.floor(p.y / 256) * 13)) % period;

/** Vents burst on their cycle, once, and hurt every avatar within reach. */
function vents(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const v = f ? FIXTURES[f.kind]?.vent : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!v || !p) continue;
    const t = ventBeat(state.tick, p, v.period);
    // Damped: what fed it is shut off, or what fell from it is propped.
    if ((v.damper && anyOpen(state, v.damper)) || (v.only && !anyOpen(state, v.only))) {
      f!.open = false;
      continue;
    }
    f!.open = t >= v.telegraph && t < v.telegraph + v.active;
    // The Queue's eye looks for as long as it is open, and only at whoever stirs (POW-M9-07).
    if (v.moving ? !f!.open || (t - v.telegraph) % 15 !== 0 : t !== v.telegraph) continue;
    for (const a of query(state.entities, 'avatar', 'pos')) {
      if (!alive(state, a)) continue;
      const w = getComp(state.entities, a, 'vel');
      if (v.moving && w && w.x === 0 && w.y === 0) continue;
      const q = getComp(state.entities, a, 'pos');
      if (!q || len({ x: (q.x - p.x) / SUBPX, y: (q.y - p.y) / SUBPX }) > v.radius) continue;
      drain(state, a, v.damage, id, 'hazard');
      if (v.leaves) applyStatus(state, a, v.leaves.status, id, { ticks: v.leaves.ticks });
    }
    if (!v.all) continue;
    for (const c of query(state.entities, 'fighter', 'pos')) {
      if (getComp(state.entities, c, 'avatar') || !alive(state, c)) continue;
      const q = getComp(state.entities, c, 'pos');
      if (q && len({ x: (q.x - p.x) / SUBPX, y: (q.y - p.y) / SUBPX }) <= v.radius)
        drain(state, c, v.damage, id, 'hazard');
    }
  }
}

/**
 * True once `who` has not stirred for `ticks` (POW-M9-05). Counted between two looks, so a step, a swing
 * or a turn to fight begins it again.
 */
function keptStill(state: SimState, who: EntityId, flag: string, ticks: number): boolean {
  const on = (state.still ??= {});
  const k = `${who}:${flag}`;
  const quiet = (getComp(state.entities, who, 'fighter')?.still ?? 0) >= 15;
  if (!quiet) {
    delete on[k];
    return false;
  }
  if (on[k] === undefined) {
    on[k] = state.worldTick;
    emit(state.events, { type: 'keepStill', who, ticks });
  }
  return state.worldTick - on[k] >= ticks;
}

/**
 * Someone stands where a request sent them, and it does not count yet: they are told why, once a
 * visit (POW-M9-30). A secret nobody asked for stays quiet.
 */
function tellWhy(
  state: SimState,
  who: EntityId,
  flag: string,
  why: 'skill' | 'seen',
  need?: { skill: string; points: number },
): void {
  const on = (state.still ??= {});
  const k = `${who}:${flag}:told`;
  if (on[k] !== undefined) return;
  const reqs = getComp(state.entities, who, 'journal')?.requests ?? {};
  const asked = Object.entries(reqs).some(([id, r]) => {
    const def = r.state === 'active' ? findRequest(id) : undefined;
    return def?.solutions.some((s) => {
      const o = s.steps[r.prog[s.id]?.step ?? -1];
      return o?.kind === 'flag' && o.flag === flag;
    });
  });
  if (!asked) return;
  on[k] = state.worldTick;
  emit(state.events, { type: 'vigilWait', who, why, ...need });
}

/** Secrets: standing at a vigil the right way sets its flag, once. Checked twice a second. */
function vigils(state: SimState): void {
  if (state.worldTick % 15 !== 0) return;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const s = f ? FIXTURES[f.kind]?.secret : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!s || !p) continue;
    for (const a of query(state.entities, 'avatar', 'pos')) {
      if (!alive(state, a)) continue;
      const q = getComp(state.entities, a, 'pos');
      const flags = getComp(state.entities, a, 'journal')?.flags;
      if (!q || !flags || flags.includes(s.flag)) continue;
      if (len({ x: (q.x - p.x) / SUBPX, y: (q.y - p.y) / SUBPX }) > s.radius) {
        if (state.still) {
          delete state.still[`${a}:${s.flag}`];
          delete state.still[`${a}:${s.flag}:told`];
        }
        continue;
      }
      if (s.need && pointsOf(state, a, s.need.skill) < s.need.points) {
        tellWhy(state, a, s.flag, 'skill', s.need);
        continue;
      }
      if (s.lit && !anyOpen(state, s.lit)) continue;
      if (s.still && !keptStill(state, a, s.flag, s.still)) continue;
      if (s.minutes) {
        const m = minuteOfDay(state.worldTick);
        if (m < s.minutes[0] || m >= s.minutes[1]) continue;
      }
      if (s.weather && currentWeather(state) !== s.weather) continue;
      if (s.stilts && !onStilts(state, a)) continue;
      if (s.tide === 'lowest' && !isLowestTide(state.worldTick)) continue;
      if (s.unseen && (!s.phases || s.phases.includes(dayPhase(state.worldTick)))) {
        if (watcherOf(state, a) !== null) {
          tellWhy(state, a, s.flag, 'seen');
          continue;
        }
      }
      const give = (flag: string): void => {
        if (flags.includes(flag)) return;
        flags.push(flag);
        emit(state.events, { type: 'flagSet', who: a, flag });
      };
      if (s.phases) {
        give(`${s.flag}.${dayPhase(state.worldTick)}`);
        if (s.phases.every((ph) => flags.includes(`${s.flag}.${ph}`))) give(s.flag);
      } else give(s.flag);
    }
  }
}

/** What an opened chest wakes: the urn's guardian stands up beside it. */
function wakings(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'chestOpened') continue;
    const f = getComp(state.entities, e.id, 'fixture');
    const w = f ? FIXTURES[f.kind]?.wakes : undefined;
    const p = getComp(state.entities, e.id, 'pos');
    if (!w || !p) continue;
    spawnWave(state, { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 }, w.creature, w.count);
  }
}

/** Once per tick, after the fixtures system. */
export function dungeonSystem(state: SimState): void {
  arenas(state);
  tides(state);
  tideGates(state);
  stormGates(state);
  flagGates(state);
  sluices(state);
  waters(state);
  darkGates(state);
  fires(state);
  vents(state);
  vigils(state);
  wakings(state);
  delving(state);
}
