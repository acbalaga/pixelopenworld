/**
 * Online Patrol on the baked Dawnmeadow (POW-M7-06): a character who meets every requirement,
 * stood in a zone, with `PatrolDriver` walking and fighting as it does in the game. Used by the
 * `--patrol` rates run (walk time between kills) and by the online/offline agreement test.
 */
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { PATROL_ZONES } from '../../src/content/automation/patrol';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { zoneAt } from '../../src/sim/patrol/requirements';
import { PatrolDriver } from '../../src/sim/patrol/drive';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { newStream } from '../../src/sim/world/stream';
import { CHUNK_TILES } from '../../src/sim/world/chunk';
import { BUILDS } from './builds';
import { dress } from './harness';
import { defaultSet } from './tactics';
import { loadDawnmeadow, walkable, type Loaded } from '../endurance-bot/world';

let baked: Loaded | null = null;

const feet = (s: SimState, me: number): [number, number] => {
  const p = s.entities.comps.pos[me]!;
  return [Math.floor(p.x / 256 / 16), Math.floor((p.y / 256 - 1) / 16)];
};
const map = (): Loaded => (baked ??= loadDawnmeadow());

/** A walkable tile of the zone, nearest the middle of its first sketch chunk. */
export function zoneStart(zone: string): { x: number; y: number } {
  const L = map();
  const s = createDemoState(1, 0, 'slice');
  s.region = 'dawnmeadow';
  let best: { x: number; y: number; d: number } | null = null;
  for (let cy = 0; cy < L.h / CHUNK_TILES; cy++)
    for (let cx = 0; cx < L.w / CHUNK_TILES; cx++) {
      const mx = cx * CHUNK_TILES + 16;
      const my = cy * CHUNK_TILES + 16;
      if (zoneAt(s, mx, my) !== zone) continue;
      for (let r = 0; r < 16 && !best; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            const x = mx + dx;
            const y = my + dy;
            if (zoneAt(s, x, y) === zone && walkable(L.grid, x, y)) {
              const d = Math.hypot(dx, dy);
              if (!best || d < best.d) best = { x, y, d };
            }
          }
      if (best) return best;
    }
  throw new Error(`no walkable tile in ${zone}`);
}

/** A character who may Patrol `zone`, stood in it on the baked map, at par for tier 1. */
export function patrolGame(zone: string, seed: number): { s: SimState; me: number } {
  const L = map();
  const s = createDemoState(seed, 0, 'slice');
  s.region = 'dawnmeadow';
  s.world = L.grid;
  s.stream = newStream(L.grid, true);
  const t = zoneStart(zone);
  const f = feetAt(t.x, t.y);
  const me = createAvatar(s, f.x, f.y, 'Patrol_1');
  const build = BUILDS[0]!;
  dress(s, me, build, 1, SKILLS_BALANCE.challenge.parRank[1] as number);
  s.entities.comps.journal[me]!.flags.push(HOMESTEAD.bossFlag);
  for (const c of PATROL_ZONES[zone]!.all) s.ledger.kills[c] = 10;
  s.automation.tactics.rules = defaultSet(build);
  return { s, me };
}

export interface OnlineRun {
  kills: number;
  /** Goods the Patrol kills dropped (the ledger's `patrol` source), and coin picked up. */
  items: Record<string, number>;
  coin: number;
  /** Ticks Patrol ran. */
  ticks: number;
  /**
   * Ticks from each kill to the avatar's first blow on its next creature: the walk between fights.
   * A blow, not a lock, marks the next fight, since the default (flow) controls fight unlocked.
   */
  walks: number[];
  /** Stops and their reasons. */
  stops: Record<string, number>;
  /** Kills by creature. */
  mix: Record<string, number>;
}

/**
 * Runs `ticks` sim ticks from world tick `from` with Patrol on. A stop is noted and Patrol started
 * again `gap` ticks later (healed, bag emptied), so the run measures the walking, not the stops.
 */
export function runOnline(
  s: SimState,
  me: number,
  zone: string,
  ticks: number,
  from = 0,
  driver = new PatrolDriver(s.seed),
  gap = 30,
): OnlineRun {
  const out: OnlineRun = {
    kills: 0,
    items: {},
    coin: 0,
    ticks: 0,
    walks: [],
    stops: {},
    mix: {},
  };
  let hitFrom = -1;
  const inv = s.entities.comps.inventory[me]!;
  let off = 0;
  const coin0 = s.ledger.coinEarned['patrol'] ?? 0;
  const made0 = { ...(s.ledger.itemsMade['patrol'] ?? {}) };
  for (let i = 0; i < ticks; i++) {
    const cmds = driver.step(s, me, false);
    if (s.automation.patrol.zone === null && ++off >= gap) {
      off = 0;
      const pools = s.entities.comps.pools[me]!;
      pools.hp = pools.hpMax;
      for (let k = 0; k < inv.slots.length; k++)
        if (inv.slots[k] && inv.slots[k]!.item !== 'item.dish_bread') inv.slots[k] = null;
      // Back into the zone if a knock or a chase took the avatar out.
      if (zoneAt(s, ...feet(s, me)) !== zone) {
        const t = zoneStart(zone);
        const f = feetAt(t.x, t.y);
        s.entities.comps.pos[me] = { x: f.x, y: f.y };
      }
      cmds.push({ type: 'patrol', on: true });
    }
    stepWorld(s, me, { commands: cmds, worldTick: from + i });
    if (s.automation.patrol.zone !== null) out.ticks++;
    for (const e of s.events.list) {
      if (e.type === 'patrolStopped') out.stops[e.why] = (out.stops[e.why] ?? 0) + 1;
      const ai = e.type === 'died' ? s.entities.comps.ai[e.id] : undefined;
      if (e.type === 'died' && e.team === 1 && ai?.patrol) {
        out.kills++;
        out.mix[ai.creature] = (out.mix[ai.creature] ?? 0) + 1;
        hitFrom = s.tick;
      } else if (hitFrom >= 0 && e.type === 'damageDealt' && e.src === me && e.amount > 0) {
        // The fallen creature cannot be hit (its id may already be a new creature's).
        out.walks.push(s.tick - hitFrom);
        hitFrom = -1;
      }
    }
  }
  for (const [item, n] of Object.entries(s.ledger.itemsMade['patrol'] ?? {}))
    out.items[item] = n - (made0[item] ?? 0);
  out.coin = (s.ledger.coinEarned['patrol'] ?? 0) - coin0;
  return out;
}
