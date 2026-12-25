import { currentRegion } from '../region';
/**
 * The Tactics engine (POW-M7-05, design/06 Tactics). `decide` reads the sim and returns the same
 * commands a player's input would, so replays and saves need nothing new. Pure: it changes only
 * the memory it is given. Top to bottom, every tick: the first rule whose condition holds and
 * whose action can be taken now fires; a rule that cannot act is skipped; the fixed ELSE attacks.
 */
import { AUTOMATION } from '../../content/balance/automation';
import { ATTACKS, WEAPONS } from '../../content/combat/attacks';
import { TECHNIQUES } from '../../content/combat/techniques';
import { ITEMS } from '../../content/items';
import { dungeonOfRoom } from '../../content/world/dungeons';
import { roomAt } from '../../content/world/rooms';
import type { TacticRule } from '../automationState';
import { centerPx } from '../combat/fighter';
import { techniqueCost } from '../combat/magic';
import { mealWait } from '../items';
import type { Command } from '../kernel/commands';
import { query, type EntityId } from '../kernel/entities';
import type { Direction } from '../kernel/fixed';
import { pointsOf } from '../skills';
import type { SimState } from '../state';
import { companionBody } from '../taming';

const T = AUTOMATION.tactics;
const TILE = 16;
/** Ticks between two uses of the bag (eat, drink): one bite, not the whole pack in a second. */
const USE_GAP = 30;

/** What `decide` keeps between ticks. Seeded, so a fight under Tactics replays. */
export interface TacticsMemory {
  seed: number;
  /** A `backOff` under way: the tick it ends and the way it goes. */
  backUntil: number;
  backDir: Direction | null;
  /** The last tick the bag was used. */
  lastUse: number;
  /** When each target's status was first seen, so it is read `reactionTicks` late. */
  seen: Record<string, number>;
}

export function newTacticsMemory(seed: number): TacticsMemory {
  return { seed: seed >>> 0, backUntil: -1, backDir: null, lastUse: -USE_GAP, seen: {} };
}

/** Ticks a creature is read late: 9 at Evasion 0, a tick less per 10 ranks, never under 3. */
export function reactionTicks(state: SimState, who: EntityId): number {
  const r = T.reaction;
  return Math.max(
    r.minTicks,
    r.baseTicks - Math.floor(pointsOf(state, who, 'skill.evasion') / r.perRanks),
  );
}

/** The nearest of the eight directions toward a vector (0 north, clockwise). */
export function dirToward(dx: number, dy: number): Direction {
  const a = Math.atan2(dx, -dy);
  return (((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8) as Direction;
}

const hash = (a: number, b: number, c: number): number =>
  Math.imul(Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 1, 40503) ^ c, 2246822519) >>> 0;

interface Foe {
  id: EntityId;
  x: number;
  y: number;
  d: number;
}

/** Why Tactics will not act here: in a dungeon room, or with a boss near. Null when it may. */
export function tacticsRefused(state: SimState, who: EntityId): 'dungeon' | 'boss' | null {
  const p = state.entities.comps.pos[who];
  if (!p) return 'dungeon';
  const tx = Math.floor(p.x / 256 / TILE);
  const ty = Math.floor((p.y / 256 - 1) / TILE);
  const room = roomAt(tx, ty, currentRegion(state));
  if (room && dungeonOfRoom(room.id)) return 'dungeon';
  const me = centerPx(state, who);
  if (!me) return 'dungeon';
  const lock = state.entities.comps.fighter[who]?.lock ?? null;
  if (lock !== null && state.entities.comps.boss[lock]) return 'boss';
  for (const id of query(state.entities, 'boss', 'pos')) {
    if (state.entities.alive[id] !== true) continue;
    const c = centerPx(state, id);
    if (c && Math.hypot(c.x - me.x, c.y - me.y) <= T.bossTiles * TILE) return 'boss';
  }
  return null;
}

/**
 * The commands for this tick. Empty when Tactics will not act (a dungeon room, a boss near, the
 * avatar down). Always holds a `move` (null to stand) when it acts, so the last input is not kept.
 */
export function decide(
  state: SimState,
  who: EntityId,
  rules: readonly TacticRule[],
  memory: TacticsMemory,
): Command[] {
  const f = state.entities.comps.fighter[who];
  const pools = state.entities.comps.pools[who];
  const me = centerPx(state, who);
  if (!f || !pools || !me || f.state === 'dead') return [];
  if (tacticsRefused(state, who)) return [];
  const tick = state.tick;
  const foes: Foe[] = query(state.entities, 'fighter', 'combatant', 'pos', 'ai')
    .filter(
      (id) =>
        state.entities.alive[id] === true &&
        state.entities.comps.fighter[id]?.team === 1 &&
        state.entities.comps.fighter[id]?.state !== 'dead',
    )
    .map((id) => {
      const c = centerPx(state, id)!;
      return { id, x: c.x, y: c.y, d: Math.hypot(c.x - me.x, c.y - me.y) };
    })
    .sort((a, b) => a.d - b.d || a.id - b.id);
  const nearest = foes[0] ?? null;
  const near = T.nearTiles * TILE;
  const react = reactionTicks(state, who);

  // A backOff under way runs its second out.
  if (tick < memory.backUntil && memory.backDir !== null)
    return [{ type: 'move', dir: memory.backDir }];

  const pct = (a: number, b: number): number => (b > 0 ? (a * 100) / b : 100);
  // The blow to dodge: a creature in reach winding up, seen `react` ticks late.
  const blow = foes.find((e) => {
    const fi = state.entities.comps.fighter[e.id];
    return e.d <= near && fi?.state === 'attack' && fi.atk && fi.t >= react;
  });
  const lockId = f.lock !== null && foes.some((e) => e.id === f.lock) ? f.lock : null;
  const target = lockId !== null ? foes.find((e) => e.id === lockId)! : nearest;

  const holds = (r: TacticRule): boolean => {
    const v = r.value ?? 0;
    switch (r.when) {
      case 'always':
        return true;
      case 'selfHpBelow':
        return pct(pools.hp, pools.hpMax) < v;
      case 'selfStaBelow':
        return pct(pools.sta, pools.staMax) < v;
      case 'selfFocBelow':
        return pct(pools.foc, pools.focMax) < v;
      case 'telegraphNear':
        return blow !== undefined;
      case 'targetStatus': {
        if (!target) return false;
        const st = state.entities.comps.statuses[target.id] ?? [];
        return st.some((s) => {
          const key = `${target.id}:${s.id}`;
          const first = memory.seen[key] ?? tick;
          memory.seen[key] = first;
          return tick - first >= react;
        });
      }
      case 'foesNear':
        return foes.filter((e) => e.d <= near).length >= v;
      case 'companionHpBelow': {
        const body = companionBody(state);
        const cp = body === null ? null : state.entities.comps.pools[body];
        return !!cp && pct(cp.hp, cp.hpMax) < v;
      }
      default:
        return false;
    }
  };

  const inv = state.entities.comps.inventory[who];
  const bagBest = (score: (item: string) => number): number => {
    let slot = -1;
    let best = 0;
    inv?.slots.forEach((s, i) => {
      const n = s ? score(s.item) : 0;
      if (n > best) {
        best = n;
        slot = i;
      }
    });
    return slot;
  };
  const weapon = WEAPONS[state.entities.comps.combatant[who]?.weapon ?? ''];
  const reach = Math.min(90, weapon?.reach ?? 20);
  const lockOn = (e: Foe): Command[] => (f.lock === e.id ? [] : [{ type: 'lock', x: e.x, y: e.y }]);

  /** The commands for an action, or null when it cannot be taken now. */
  const act = (a: string, slot?: number): Command[] | null => {
    switch (a) {
      case 'attack': {
        const e = target;
        if (!e) return null;
        const toward = dirToward(e.x - me.x, e.y - me.y);
        if (e.d > reach * 0.85) return [...lockOn(e), { type: 'move', dir: toward }];
        if (f.state !== 'idle') return [...lockOn(e), { type: 'move', dir: null }];
        return [...lockOn(e), { type: 'move', dir: null }, { type: 'attack' }];
      }
      case 'technique': {
        const k = slot ?? 0;
        const id = f.slots[k];
        const tech = id ? TECHNIQUES[id] : undefined;
        const e = target;
        if (!tech || tech.kind !== 'active' || !e || f.state !== 'idle') return null;
        if ((f.cooldowns[k] ?? 0) > 0) return null;
        const cost = tech.cost;
        const have = cost ? (cost.pool === 'sta' ? pools.sta : pools.foc) : 0;
        if (cost && have < techniqueCost(state, who, tech)) return null;
        const aim = dirToward(e.x - me.x, e.y - me.y);
        // Out of the technique's reach, close in first, the way a player walks into range.
        const atk = ATTACKS[tech.attack ?? ''];
        const shape = atk?.shape as { reach?: number } | undefined;
        const touch = atk?.projectile
          ? atk.projectile.speed * atk.projectile.ttl
          : (shape?.reach ?? 24) + 16;
        if (e.d > touch * 0.85) return [...lockOn(e), { type: 'move', dir: aim }];
        return [
          ...lockOn(e),
          { type: 'move', dir: null },
          { type: 'technique', slot: k, phase: 'press', aim },
        ];
      }
      case 'dodgeAway': {
        if (!blow) return null;
        const fi = state.entities.comps.fighter[blow.id]!;
        const def = ATTACKS[fi.atk!];
        if (!def || f.state !== 'idle') return null;
        // Aimed at the last frames of the wind-up, off by a seeded error of up to `react` ticks.
        const started = tick - fi.t;
        const err = (hash(memory.seed, blow.id, started) % (2 * react + 1)) - react;
        const left = def.windup - fi.t;
        if (left > 2 + err) return null;
        const toward = dirToward(blow.x - me.x, blow.y - me.y);
        return [
          { type: 'move', dir: null },
          { type: 'dodge', dir: ((toward + 2) % 8) as Direction },
        ];
      }
      case 'eat': {
        if (tick - memory.lastUse < USE_GAP || mealWait(state, who) > 0) return null;
        const k = bagBest((it) => ITEMS[it]?.food?.hp ?? 0);
        if (k < 0) return null;
        memory.lastUse = tick;
        return [
          { type: 'move', dir: null },
          { type: 'use', slot: k },
        ];
      }
      case 'drink': {
        if (tick - memory.lastUse < USE_GAP || mealWait(state, who) > 0) return null;
        const k = bagBest((it) => {
          const food = ITEMS[it]?.food;
          return food && food.hp === 0 ? food.foc : 0;
        });
        if (k < 0) return null;
        memory.lastUse = tick;
        return [
          { type: 'move', dir: null },
          { type: 'use', slot: k },
        ];
      }
      case 'feedCompanion':
        // No command feeds the companion that is out yet: the rule is skipped (Design Query, PR).
        return null;
      case 'backOff': {
        if (!nearest) return null;
        const away = dirToward(me.x - nearest.x, me.y - nearest.y);
        memory.backUntil = tick + T.backOffTicks;
        memory.backDir = away;
        return [{ type: 'move', dir: away }];
      }
      default:
        return null;
    }
  };

  for (const r of rules) {
    if (!holds(r)) continue;
    const out = act(r.act, r.slot);
    if (out) return out;
  }
  return act('attack') ?? [{ type: 'move', dir: null }];
}
