/**
 * Patrol's walker (POW-M7-06). While Patrol runs and the player gives no input, it walks the
 * avatar to the nearest critter or common of the zone (A* over the collision grid, bounded),
 * lets the saved Tactics set fight it through `decide`, then picks up what fell. Any input sends
 * `patrol off` first, so the player's own move follows in the same tick. Like Tactics Assist it is
 * pure: it reads the sim, keeps only its own memory, and its commands are a player's commands.
 */
import { AUTOMATION } from '../../content/balance/automation';
import { COMBAT } from '../../content/balance/combat';
import { PATROL_ZONES } from '../../content/automation/patrol';
import { roleOf } from '../../content/creatures/roles';
import { centerPx } from '../combat/fighter';
import type { Command } from '../kernel/commands';
import { query, type EntityId } from '../kernel/entities';
import { SUBPX, type Direction } from '../kernel/fixed';
import type { SimState } from '../state';
import { inAFight } from '../tactics/assist';
import { decide, dirToward, newTacticsMemory, type TacticsMemory } from '../tactics/decide';
import { findPath, type Tile } from '../travelers/path';
import { zoneAt } from './requirements';
import { isNight } from './rules';

/**
 * Commands that change plans and lists, never what the body does: writing rules, minding workers,
 * marking the map or tidying the Bag from the Menu leaves Patrol and Tactics Assist at work
 * (POW-M8-29: saving a rule used to stop the Patrol it was written for).
 */
const PAPERWORK: ReadonlySet<Command['type']> = new Set([
  'hint',
  'scheme',
  'tactics',
  'work',
  'tidyBag',
  'quiverPin',
  'noteAdd',
  'noteRemove',
  'pinRequest',
]);

/**
 * Whether the player's commands this tick take control back from Patrol. A hint (posted when the
 * Menu opens), a control-scheme sync and a release (a move with no direction, the guard let go)
 * are not the player acting, so they leave Patrol running.
 */
export function takesControl(cmds: readonly Command[]): boolean {
  return cmds.some((c) => {
    if (PAPERWORK.has(c.type)) return false;
    if (c.type === 'move' && c.dir === null) return false;
    if (c.type === 'guard' && !c.on) return false;
    return true;
  });
}

const P = AUTOMATION.patrol;
const TILE = 16;
/** Close enough to a path point to take the next one, in px. */
const ARRIVE_PX = 4;
/** Ticks with no progress before a goal is given up for a while. */
const STUCK_TICKS = 45;
const SKIP_TICKS = 600;
/**
 * A fight where neither the avatar moves nor the foe loses Health for this long has stalled (a
 * fence or a ledge between them): Patrol leaves that foe for `SKIP_TICKS` and goes on.
 */
const STALL_TICKS = 150;
/** Ticks a fight may stand held at the zone's edge before Patrol leaves that foe be. */
const HOLD_TICKS = 60;
/** Within this many px of its foe, Patrol lets the Tactics set step in itself. */
const CLOSE_PX = 28;
/** Fewest ticks between two path searches. */
const REPATH_TICKS = 15;

interface Goal {
  id: EntityId;
  x: number;
  y: number;
}

/** How far ahead a step is checked against the zone's edge, in px. */
const EDGE_PX = 6;
/** One step of each of the eight directions (0 north, clockwise). */
const STEP: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];

type Pt = { x: number; y: number };

const tileOf = (x: number, y: number): Tile => ({
  x: Math.floor(x / TILE),
  y: Math.floor((y - 1) / TILE),
});

/** The middle of each square of a zone, in px, west to east and north to south. */
function waypoints(state: SimState, zone: string): Pt[] {
  const out: Pt[] = [];
  for (let ty = 16; ty < 12 * 32; ty += 32)
    for (let tx = 16; tx < 12 * 32; tx += 32)
      if (zoneAt(state, tx, ty) === zone) out.push({ x: tx * TILE + 8, y: ty * TILE + 8 });
  return out;
}

/**
 * The last guard before Patrol's commands go out: a step that would put the avatar's feet outside
 * the zone is held, and a dodge (which carries it `COMBAT.dodge.distance` px, three tiles) that
 * would land outside is turned to the nearest direction that lands inside, or dropped. Leaving
 * stops Patrol, so without this the set's `dodgeAway` and a walk that aims the body's middle at a
 * tile on the edge (the feet sit lower) stopped it.
 */
export function stayIn(state: SimState, who: EntityId, zone: string, out: Command[]): Command[] {
  const pos = state.entities.comps.pos[who];
  if (!pos) return out;
  const fx = pos.x / SUBPX;
  const fy = pos.y / SUBPX;
  const inside = (dir: number, dist: number): boolean => {
    const [dx, dy] = STEP[dir]!;
    const k = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
    const x = fx + dx * dist * k;
    const y = fy + dy * dist * k;
    return zoneAt(state, Math.floor(x / TILE), Math.floor((y - 1) / TILE)) === zone;
  };
  const lands = (dir: number): boolean =>
    inside(dir, COMBAT.dodge.distance / 2 + EDGE_PX) &&
    inside(dir, COMBAT.dodge.distance + EDGE_PX);
  const res: Command[] = [];
  for (const c of out) {
    if (c.type === 'move' && c.dir !== null && !inside(c.dir, EDGE_PX)) {
      res.push({ type: 'move', dir: null });
      continue;
    }
    if (c.type !== 'dodge') {
      res.push(c);
      continue;
    }
    // A dodge with no direction goes the way the avatar faces.
    const dir = c.dir ?? state.entities.comps.avatar[who]?.facing ?? 0;
    const turn = [0, 1, -1, 2, -2, 3, -3, 4]
      .map((n) => ((dir + n + 8) % 8) as Direction)
      .find((d) => lands(d));
    if (turn !== undefined) res.push({ ...c, dir: turn });
  }
  return res;
}

export class PatrolDriver {
  private memory: TacticsMemory;
  private goal: EntityId | null = null;
  private path: Tile[] = [];
  private pi = 0;
  private goalTile = '';
  private pathedAt = -REPATH_TICKS;
  private stuck = 0;
  private last = { x: 0, y: 0 };
  private skip = new Map<EntityId, number>();
  private moving = false;
  private wp = 0;
  /** Ticks in a row a fight's step was held at the zone's edge, and until when to let it be. */
  private held = 0;
  private edgeCalm = 0;
  /** The foe being fought, its Health and where the avatar stood when either last changed. */
  private stall = { id: -1, hp: -1, x: 0, y: 0, since: 0 };

  constructor(seed: number) {
    this.memory = newTacticsMemory(seed);
  }

  /** True while Patrol is the one moving the avatar. */
  get acting(): boolean {
    return this.moving;
  }

  /**
   * One tick. `input` is whether the player gave any input this tick. Returns the commands to send
   * ahead of the player's: `patrol off` on input, Patrol's own moves otherwise, none when it is off.
   */
  step(state: SimState, who: EntityId, input: boolean): Command[] {
    const p = state.automation.patrol;
    if (p.zone === null) return this.release();
    if (input) {
      this.reset();
      return [{ type: 'patrol', on: false }];
    }
    this.moving = true;
    const me = centerPx(state, who);
    if (!me) return [{ type: 'move', dir: null }];
    return stayIn(state, who, p.zone, this.drive(state, who, p.zone, me));
  }

  /** One tick's moves while Patrol runs, before a dodge is kept inside the zone. */
  private drive(state: SimState, who: EntityId, zone: string, me: Pt): Command[] {
    const p = { zone };
    const foe = this.zoneFight(state, who, p.zone, me);
    if (foe && this.stalled(state, foe, me)) {
      this.skip.set(foe.id, state.tick + SKIP_TICKS);
      return [{ type: 'move', dir: null }];
    }
    if (foe) {
      const out = decide(state, who, state.automation.tactics.rules, this.memory);
      if (out.length === 0) return [{ type: 'move', dir: null }];
      // Out of reach, the set only steps straight at the foe; Patrol walks round what is between.
      const onlyMove = out.every((c) => c.type === 'move' || c.type === 'lock');
      if (onlyMove && Math.hypot(foe.x - me.x, foe.y - me.y) > CLOSE_PX)
        return [
          ...out.filter((c) => c.type === 'lock'),
          { type: 'move', dir: this.walk(state, me, foe) },
        ];
      this.goal = null;
      return this.keepIn(state, p.zone, me, out);
    }
    const g =
      this.pickup(state, me) ?? this.prey(state, p.zone, me) ?? this.roam(state, p.zone, me);
    if (!g) {
      this.goal = null;
      return [{ type: 'move', dir: null }];
    }
    return [{ type: 'move', dir: this.walk(state, me, g) }];
  }

  /**
   * With nothing to fight in sight, the next waypoint of the zone: the middle of each of its
   * squares in turn, so Patrol covers the whole zone and not only where it started.
   */
  private roam(state: SimState, zone: string, me: Pt): Goal | null {
    const pts = waypoints(state, zone);
    for (let n = 0; n < pts.length; n++) {
      const i = (this.wp + n) % pts.length;
      const w = pts[i]!;
      const id = -1 - i;
      if (this.skipped(state, id)) continue;
      if (Math.hypot(w.x - me.x, w.y - me.y) <= TILE * 2) {
        this.wp = (i + 1) % pts.length;
        continue;
      }
      this.wp = i;
      return { id, x: w.x, y: w.y };
    }
    return null;
  }

  /**
   * A fight Patrol takes: a living foe within `nearTiles` that stands in the zone or is coming at
   * the avatar. A creature outside the zone that leaves the avatar alone is not Patrol's to chase.
   */
  private zoneFight(state: SimState, who: EntityId, zone: string, me: Pt): Goal | null {
    if (!inAFight(state, who)) return null;
    const near = AUTOMATION.tactics.nearTiles * TILE;
    let best: Goal | null = null;
    let bestD = Infinity;
    for (const id of query(state.entities, 'fighter', 'pos', 'ai')) {
      const f = state.entities.comps.fighter[id];
      if (state.entities.alive[id] !== true || f?.team !== 1 || f.state === 'dead') continue;
      if (this.skipped(state, id)) continue;
      const c = centerPx(state, id);
      const d = c ? Math.hypot(c.x - me.x, c.y - me.y) : Infinity;
      if (!c || d > near || d >= bestD) continue;
      const t = tileOf(c.x, c.y);
      const inZone = zoneAt(state, t.x, t.y) === zone;
      // A foe outside coming at the avatar is fought, until holding at the edge proves it out of reach.
      const coming = state.entities.comps.ai[id]?.target === who && state.tick >= this.edgeCalm;
      if (inZone || coming) {
        best = { id, x: c.x, y: c.y };
        bestD = d;
      }
    }
    return best;
  }

  /** Holds a fight's step that would take the avatar out of the zone, which would stop Patrol. */
  private keepIn(state: SimState, zone: string, me: Pt, out: Command[]): Command[] {
    let held = false;
    const res = out.map((c): Command => {
      if (c.type !== 'move' || c.dir === null) return c;
      const [dx, dy] = STEP[c.dir]!;
      const t = tileOf(me.x + dx * EDGE_PX, me.y + dy * EDGE_PX);
      if (zoneAt(state, t.x, t.y) === zone) return c;
      held = true;
      return { type: 'move', dir: null };
    });
    this.held = held ? this.held + 1 : 0;
    if (this.held >= HOLD_TICKS) {
      this.held = 0;
      this.edgeCalm = state.tick + SKIP_TICKS;
    }
    return res;
  }

  /** The nearest drop within `pickupTiles`: pickups slide in once the avatar is close. */
  private pickup(state: SimState, me: Pt): Goal | null {
    let best: Goal | null = null;
    let bestD = P.pickupTiles * TILE;
    for (const id of query(state.entities, 'pickup', 'pos')) {
      if (this.skipped(state, id)) continue;
      const q = state.entities.comps.pos[id]!;
      const x = q.x / SUBPX;
      const y = q.y / SUBPX;
      const d = Math.hypot(x - me.x, y - me.y);
      if (d < bestD) {
        bestD = d;
        best = { id, x, y };
      }
    }
    return best;
  }

  /** The nearest critter or common of the zone's list for the hour, inside the zone. */
  private prey(state: SimState, zone: string, me: Pt): Goal | null {
    const z = PATROL_ZONES[zone];
    if (!z) return null;
    const list = isNight(state) && z.night ? z.night : z.day;
    let best: Goal | null = null;
    let bestD = P.searchTiles * TILE;
    for (const id of query(state.entities, 'fighter', 'combatant', 'pos', 'ai')) {
      const f = state.entities.comps.fighter[id];
      if (state.entities.alive[id] !== true || f?.team !== 1 || f.state === 'dead') continue;
      const kind = state.entities.comps.combatant[id]?.kind ?? '';
      const role = roleOf(kind);
      if (!list.includes(kind) || (role !== 'critter' && role !== 'common')) continue;
      if (this.skipped(state, id)) continue;
      const c = centerPx(state, id);
      if (!c) continue;
      const t = tileOf(c.x, c.y);
      if (zoneAt(state, t.x, t.y) !== zone) continue;
      const d = Math.hypot(c.x - me.x, c.y - me.y);
      if (d < bestD || (d === bestD && best && id < best.id)) {
        bestD = d;
        best = { id, x: c.x, y: c.y };
      }
    }
    return best;
  }

  /** The way to step toward a goal: along a bounded A* path, re-searched as the goal moves. */
  private walk(state: SimState, me: Pt, g: Goal): Direction | null {
    const tick = state.tick;
    const to = tileOf(g.x, g.y);
    const key = `${to.x},${to.y}`;
    if (this.goal !== g.id) {
      this.goal = g.id;
      this.stuck = 0;
      this.goalTile = '';
      this.last = { ...me };
    }
    if (key !== this.goalTile && tick - this.pathedAt >= REPATH_TICKS) {
      this.goalTile = key;
      this.pathedAt = tick;
      this.pi = 0;
      const found =
        (state.world && findPath(state.world, tileOf(me.x, me.y), to, P.pathBudget)) || [];
      // A way that leaves the zone would stop Patrol: that creature is out of reach for now.
      const zone = state.automation.patrol.zone;
      this.path = found.every((t) => zoneAt(state, t.x, t.y) === zone) ? found : [];
      if (state.world && this.path.length === 0) {
        this.skip.set(g.id, tick + SKIP_TICKS);
        this.goal = null;
        return null;
      }
    }
    let tx = g.x;
    let ty = g.y;
    while (this.pi < this.path.length) {
      const t = this.path[this.pi]!;
      const cx = t.x * TILE + 8;
      const cy = t.y * TILE + 8;
      if (Math.hypot(cx - me.x, cy - me.y) <= ARRIVE_PX) this.pi++;
      else {
        tx = cx;
        ty = cy;
        break;
      }
    }
    if (Math.hypot(me.x - this.last.x, me.y - this.last.y) < 0.3) this.stuck++;
    else this.stuck = 0;
    this.last = { ...me };
    if (this.stuck >= STUCK_TICKS) {
      this.skip.set(g.id, tick + SKIP_TICKS);
      this.goal = null;
      this.stuck = 0;
      return null;
    }
    if (Math.hypot(tx - me.x, ty - me.y) < 1) return null;
    return dirToward(tx - me.x, ty - me.y);
  }

  /** True once a fight with `foe` has gone `STALL_TICKS` with no step and no blow landing. */
  private stalled(state: SimState, foe: Goal, me: Pt): boolean {
    const hp = state.entities.comps.pools[foe.id]?.hp ?? -1;
    const st = this.stall;
    if (st.id !== foe.id || st.hp !== hp || Math.hypot(me.x - st.x, me.y - st.y) > TILE / 2) {
      this.stall = { id: foe.id, hp, x: me.x, y: me.y, since: state.tick };
      return false;
    }
    return state.tick - st.since >= STALL_TICKS;
  }

  private skipped(state: SimState, id: EntityId): boolean {
    const until = this.skip.get(id);
    if (until === undefined) return false;
    if (state.tick < until) return true;
    this.skip.delete(id);
    return false;
  }

  private reset(): void {
    this.goal = null;
    this.path = [];
    this.pi = 0;
    this.goalTile = '';
    this.stuck = 0;
    this.moving = false;
  }

  /** Patrol is off: stop the avatar once if Patrol was the one moving it. */
  private release(): Command[] {
    const was = this.moving;
    this.reset();
    this.skip.clear();
    return was ? [{ type: 'move', dir: null }] : [];
  }
}
