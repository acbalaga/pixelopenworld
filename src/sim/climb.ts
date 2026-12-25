import { FROST } from '../content/balance/frost';
import { T75 } from '../content/balance/techniques75';
import { Terrain } from '../content/world/tileset';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { mastered } from './combat/knowledge';
import { activeMods, modAdd } from './mods';
import { addXp, pointsOf } from './skills';
import type { SimState } from './state';
import { feetTile } from './tide';

/**
 * Climbing (POW-M9-04, regions/06-frostspine section 3). A marked wall is ground made of holds: the
 * avatar climbs on Stamina from one resting ledge to the next, less at higher Athletics. Run out and
 * it slides to the last ledge, unhurt. An ice wall needs ice spikes in the bag. Transient: where the
 * last ledge was is never saved, and a save made on a wall reads the wall as its ledge.
 */
const C = FROST.climb;

/** The row of the climbing table at `points`, straight-line between its anchors. */
export function climbRow(points: number): { speedPct: number; barSeconds: number } {
  const t = C.table;
  let a: (typeof t)[number] = t[0];
  for (const b of t) {
    if (points <= b.points) {
      const span = b.points - a.points;
      const k = span === 0 ? 0 : (points - a.points) / span;
      return {
        speedPct: a.speedPct + (b.speedPct - a.speedPct) * Math.max(0, k),
        barSeconds: a.barSeconds + (b.barSeconds - a.barSeconds) * Math.max(0, k),
      };
    }
    a = b;
  }
  return a;
}

const isHold = (t: number | undefined): boolean => t === Terrain.Holds || t === Terrain.IceHolds;

/** True where the tile is a wall to climb. */
export const holdsAt = (state: SimState, tx: number, ty: number): boolean =>
  isHold(state.world?.terrainAt?.(tx, ty, 0));

/** True while `who` is on a wall. */
export function isClimbing(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return holdsAt(state, t.x, t.y);
}

/** Percent of walk speed `who` moves at because of a wall underfoot: 100 off one. */
export const climbPct = (state: SimState, who: EntityId): number =>
  isClimbing(state, who) ? climbRow(pointsOf(state, who, 'skill.athletics')).speedPct : 100;

/** True while the bag holds what an ice wall asks for. */
export function hasSpikes(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  return inv?.slots.some((s) => s?.item === 'item.ice_spikes') ?? false;
}

/** Transient climbing notes: the last ledge stood on, and tiles climbed toward the next award. */
interface Climb {
  ledge: { x: number; y: number } | null;
  at: { x: number; y: number };
  n: number;
  spent: number;
  /** The one rest away from a ledge has been taken since the last ledge. */
  rested?: boolean;
}
const notes = new WeakMap<SimState, Map<EntityId, Climb>>();

/** Runs after movement: a climber spends Stamina, earns Athletics, and slides back when it is gone. */
export function climbSystem(state: SimState): void {
  let m = notes.get(state);
  if (!m) notes.set(state, (m = new Map()));
  for (const id of query(state.entities, 'avatar', 'pos', 'pools')) {
    const p = getComp(state.entities, id, 'pos');
    const pools = getComp(state.entities, id, 'pools');
    if (!p || !pools) continue;
    const t = feetTile(p);
    let c = m.get(id);
    if (!holdsAt(state, t.x, t.y)) {
      // A ledge, or any ground beside the wall: this is where a slip ends.
      m.set(id, { ledge: { x: p.x, y: p.y }, at: t, n: c?.n ?? 0, spent: 0 });
      continue;
    }
    if (!c) m.set(id, (c = { ledge: null, at: t, n: 0, spent: 0 }));
    if (state.taming?.mounted) state.taming.mounted = false;
    const v = getComp(state.entities, id, 'vel');
    const moving = !!v && (v.x !== 0 || v.y !== 0);
    const bar = climbRow(pointsOf(state, id, 'skill.athletics')).barSeconds * 30;
    c.spent += (pools.staMax / bar) * (moving ? 1 : C.stillPct / 100);
    const whole = Math.floor(c.spent);
    c.spent -= whole;
    pools.sta = Math.max(0, pools.sta - whole);
    pools.lastSpend = state.tick;
    if (c.at.x !== t.x || c.at.y !== t.y) {
      c.at = t;
      c.n++;
      if (c.n >= C.tilesPerXp) {
        c.n = 0;
        addXp(state, id, 'skill.athletics', C.xpPerAward);
      }
    }
    if (pools.sta > 0) continue;
    // No Ledge Needed (POW-M9-10B): once between two ledges, a breath caught on the holds.
    if (!c.rested && mastered(state, id, 'skill.athletics')) {
      c.rested = true;
      pools.sta = Math.floor((pools.staMax * T75.wallRestPct) / 100);
      emit(state.events, { type: 'mastery', who: id, what: 'wallRest', x: t.x * 16, y: t.y * 16 });
      continue;
    }
    // Out of breath: down to the last ledge. With none known (a save made on the wall) hold on here.
    if (c.ledge) {
      p.x = c.ledge.x;
      p.y = c.ledge.y;
      if (v) v.x = v.y = 0;
      emit(state.events, { type: 'slipped', who: id });
    }
    // Light Foot (POW-M9-10B): the slip costs nothing, and the climber is up again at once.
    pools.sta =
      modAdd(activeMods(state, id), 'fallProof') > 0
        ? pools.staMax
        : Math.min(pools.staMax, C.slipStamina);
  }
}
