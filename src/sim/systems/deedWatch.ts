import { GOALS } from '../../content/balance/guilds';
import { PATHS_BALANCE as B } from '../../content/balance/paths';
import { DEED_LIST, ORE_ITEMS, type DeedWatch } from '../../content/paths/deeds';
import { CLAIMS, claimRegion } from '../../content/world/claims';
import { mineRoomsOf } from '../../content/world/mines/registry';
import { CHUNKS as WHISPERWOOD_CHUNKS } from '../../content/world/regions/whisperwood/zones';
import { CHUNK_TILES } from '../world/chunk';
import { SUBPX } from '../kernel/fixed';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimEvent } from '../kernel/events';
import { priceOf } from '../market';
import { currentRegion } from '../region';
import { currentWeather, weatherAt, weekOf } from '../time';
import { isFlooded, isLowestTide, tideBandOf } from '../tide';
import type { Deeds, SimState } from '../state';

/**
 * The watchers behind `watch` deeds (POW-M8-09 part D): what the M8 Paths count that no one event
 * says. Each reads the state and this tick's events, and only ever adds. Runs from the deed system,
 * so nothing counts while Patrol drives the avatar.
 */

/** The Brass Union's guild id (content/travelers/guilds). */
const BRASS_UNION = 2;

const add = (d: Deeds, id: string, n = 1): void => {
  if (n > 0) d.counts[id] = (d.counts[id] ?? 0) + n;
};
const name = (d: Deeds, id: string, v: string): void => {
  const set = (d.distinct[id] ??= []);
  if (!set.includes(v)) set.push(v);
};
/** Raises a count to a total kept elsewhere (a ledger, the claims). It never goes down. */
const atLeast = (d: Deeds, id: string, n: number): void => {
  if (n > (d.counts[id] ?? 0)) d.counts[id] = n;
};

/** The deepest level of every mine, by mine id, in a region. */
const DEEPEST = new Map<string, Map<string, number>>();
function deepest(region: string): Map<string, number> {
  let m = DEEPEST.get(region);
  if (!m) {
    m = new Map();
    for (const r of mineRoomsOf(region)) m.set(r.mine, Math.max(m.get(r.mine) ?? 0, r.level));
    DEEPEST.set(region, m);
  }
  return m;
}

/** Where a crossing of the deep wood began (chunk), per state. Not saved: a reload starts over. */
const crossing = new WeakMap<SimState, Map<EntityId, { cx: number; cy: number }>>();

/** True if the region tile is in Whisperwood's deep wood (the `w` and `W` chunks of the sketch). */
function inDeepWood(tx: number, ty: number): boolean {
  const row = WHISPERWOOD_CHUNKS[Math.floor(ty / CHUNK_TILES)];
  const c = row?.[Math.floor(tx / CHUNK_TILES)];
  return c === 'w' || c === 'W';
}

/** The last foe a spell landed on, and when. Not saved: it holds for two seconds. */
const spelled = new WeakMap<SimState, { dst: EntityId; at: number }>();

type Watcher = (state: SimState, who: EntityId, d: Deeds, id: string) => void;

const WATCHERS: Readonly<Record<DeedWatch, Watcher>> = {
  // Aboard and under way: the time a boat moves with you on it.
  sailing(state, who, d, id) {
    const v = getComp(state.entities, who, 'vel');
    if (state.boats?.aboard && v && (v.x !== 0 || v.y !== 0)) add(d, id);
  },
  // Outdoors in a storm: the weather the avatar's own spot feels. A deck is outdoors.
  stormOutdoors(state, who, d, id) {
    const p = getComp(state.entities, who, 'pos');
    if (p && weatherAt(state, p.x, p.y) === 'storm') add(d, id);
  },
  stormAtSea(state, _who, d, id) {
    if (state.boats?.aboard && currentWeather(state) === 'storm') add(d, id);
  },
  // The first entry of a room on a mine's lowest level names that mine.
  mineBottom(state, who, d, id) {
    const region = currentRegion(state);
    for (const e of state.events.list) {
      if (e.type !== 'roomChanged' || e.who !== who) continue;
      const room = mineRoomsOf(region).find((r) => r.id === e.to);
      if (room && room.level >= (deepest(region).get(room.mine) ?? Infinity))
        name(d, id, room.mine);
    }
  },
  // Standing on dry flats (a tidal tile, not under water) in the hour about the week's lowest low.
  lowestTide(state, who, d, id) {
    if (!isLowestTide(state.worldTick)) return;
    const p = getComp(state.entities, who, 'pos');
    if (!p) return;
    const tx = Math.floor(p.x / SUBPX / 16);
    const ty = Math.floor((p.y / SUBPX - 1) / 16);
    if (tideBandOf(state, tx, ty) > 0 && !isFlooded(state, tx, ty))
      name(d, id, String(weekOf(state.worldTick)));
  },
  // Shafts are Ironvale's claims; a claim is kept forever.
  shaftsClaimed(state, _who, d, id) {
    let n = 0;
    for (const c of Object.keys(state.automation.claims))
      if (CLAIMS[c] && claimRegion(CLAIMS[c]) === 'ironvale') n++;
    atLeast(d, id, n);
  },
  // Ore Routines have made, online and offline alike, from the ledger.
  routineOre(state, _who, d, id) {
    const made = state.ledger.itemsMade.routine ?? {};
    let n = 0;
    for (const ore of ORE_ITEMS) n += made[ore] ?? 0;
    atLeast(d, id, n);
  },
  // Ore mined by hand while no Routine of the avatar's is running.
  handOre(state, who, d, id) {
    if (state.automation.routines.some((r) => r.state === 'running')) return;
    for (const e of state.events.list)
      if (e.type === 'gathered' && e.id === who && ORE_ITEMS.includes(e.item)) add(d, id, e.qty);
  },
  // A quality commission's pay taken, as a member of the Brass Union.
  commissions(state, _who, d, id) {
    if (state.guild.id !== BRASS_UNION) return;
    for (const e of state.events.list) {
      if (e.type !== 'guildGoalDone') continue;
      const def = (GOALS[BRASS_UNION] ?? []).find((g) => g.id === e.goal);
      if ((def?.minQuality ?? 0) > 0) add(d, id);
    }
  },
  // One of the player's own orders bought from a seller under the going price, once per order.
  ordersUnder(state, _who, d, id) {
    for (const e of state.events.list)
      if (e.type === 'orderBought' && e.qty > 0 && e.coin < priceOf(state, e.item) * e.qty)
        name(d, id, String(e.id));
  },
  // A spell of the avatar's lands, and a blade of theirs right after it, on the same foe.
  spellStrike(state, who, d, id) {
    for (const e of state.events.list) {
      if (e.type !== 'damageDealt' || e.src !== who || e.dst === who) continue;
      if (e.elem) spelled.set(state, { dst: e.dst, at: state.tick });
      else if (e.tag === 'blades') {
        const s = spelled.get(state);
        if (s?.dst !== e.dst || state.tick - s.at > B.last.spellWindow) continue;
        spelled.delete(state);
        add(d, id);
      }
    }
  },
  // Into Whisperwood's deep wood in fog and out again, far enough from where it began. The map's
  // being closed is the UI's to know, not the sim's: the sim counts the crossing alone.
  fogCrossing(state, who, d, id) {
    if (currentRegion(state) !== 'whisperwood') return;
    const p = getComp(state.entities, who, 'pos');
    if (!p) return;
    const tx = Math.floor(p.x / SUBPX / 16);
    const ty = Math.floor((p.y / SUBPX - 1) / 16);
    let m = crossing.get(state);
    if (!m) crossing.set(state, (m = new Map()));
    const fog = currentWeather(state) === 'fog';
    const at = { cx: Math.floor(tx / CHUNK_TILES), cy: Math.floor(ty / CHUNK_TILES) };
    const began = m.get(who);
    if (!fog) {
      m.delete(who);
      return;
    }
    if (inDeepWood(tx, ty)) {
      if (!began) m.set(who, at);
      return;
    }
    if (!began) return;
    m.delete(who);
    if (Math.max(Math.abs(at.cx - began.cx), Math.abs(at.cy - began.cy)) >= B.fogwalker.chunks)
      add(d, id);
  },
};

/** Runs every `watch` deed's watcher for one avatar, once a tick. */
export function watchDeeds(state: SimState, who: EntityId, d: Deeds): void {
  for (const def of DEED_LIST) if (def.watch) WATCHERS[def.watch](state, who, d, def.id);
}

/** The watchers there are, for the check that every `watch` deed has one. */
export const DEED_WATCHERS: readonly string[] = Object.keys(WATCHERS);

/** For tests: the events a watcher reads, so none of them is a type nothing emits. */
export const WATCHED_EVENTS: readonly SimEvent['type'][] = [
  'roomChanged',
  'gathered',
  'guildGoalDone',
  'orderBought',
  'damageDealt',
];
