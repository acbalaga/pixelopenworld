import { rootshod } from './undercroft';
import { COOKING } from '../content/balance/cooking';
import { ITEMS } from '../content/items';
import { STATUS_BALANCE as B } from '../content/balance/status';
import { STATUS_PRIORITY, STATUSES, type StatusId } from '../content/combat/statuses';
import { fell, healthAfter } from './combat/fighter';
import { dotOf, wholeOf } from './dot';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState, StatusEntry } from './state';
import { activeMods, applyMods, hasStatus, modAdd, modPct, statusesOf } from './mods';
import { recomputePools } from './skills';

/**
 * Statuses (M3-09). One set of rules for every unit, avatar or creature: a `statuses` list of
 * `{ id, until, src }`, applied and cleared here, with their effects read through `mods.ts`.
 */

export { hasStatus, statusesOf };

function alive(state: SimState, who: EntityId): boolean {
  if (!state.entities.alive[who]) return false;
  const f = getComp(state.entities, who, 'fighter');
  return f ? f.state !== 'dead' : getComp(state.entities, who, 'pools') !== undefined;
}

/**
 * Puts a status on a unit. `src` is the entity that caused it, or -1. A Hexed unit takes longer
 * statuses by `hexedExtendPct`. Applying one it already has refreshes the timer, or does nothing
 * for a status that does not stack. Returns false when nothing changed.
 */
export function applyStatus(
  state: SimState,
  who: EntityId,
  id: StatusId,
  src: number = -1,
  opts: { ticks?: number; item?: string } = {},
): boolean {
  const def = STATUSES[id];
  if (!def || !alive(state, who)) return false;
  // Cold Blood: the cold does not take.
  if (id === 'chilled' && modAdd(activeMods(state, who), 'chillProof') > 0) return false;
  // Rootwalkers: roots and webs know their own (POW-M9-09).
  if (id === 'rooted' && rootshod(state, who)) return false;
  let ticks = opts.ticks ?? def.ticks;
  // Tidecaller: Wet put on others lasts longer.
  if (id === 'wet' && src >= 0 && src !== who)
    ticks = applyMods(ticks, 'wetTicksPct', activeMods(state, src));
  // Deep Roots: a good rest lasts.
  if (id === 'rested') ticks = applyMods(ticks, 'restedPct', activeMods(state, who));
  if (id !== 'hexed' && hasStatus(state, who, 'hexed'))
    ticks = Math.floor((ticks * (100 + B.hexedExtendPct)) / 100);
  let list = getComp(state.entities, who, 'statuses');
  if (!list) {
    list = [];
    state.entities.comps.statuses[who] = list;
  }
  const have = list.find((s) => s.id === id);
  const dot = dotOf(state, who, id, src);
  if (have) {
    if (def.stacks === 'none') return false;
    have.until = state.tick + ticks;
    have.src = src;
    if (dot !== undefined) have.dot = dot;
    else delete have.dot;
    if (opts.item !== undefined) have.item = opts.item;
  } else {
    const entry: StatusEntry = { id, until: state.tick + ticks, src };
    if (dot !== undefined) entry.dot = dot;
    if (opts.item !== undefined) entry.item = opts.item;
    list.push(entry);
  }
  emit(state.events, {
    type: 'statusApplied',
    id: who,
    status: id,
    src,
    refreshed: have !== undefined,
  });
  recomputePools(state, who);
  return true;
}

/** Removes a status. Returns false if the unit did not have it. */
export function clearStatus(
  state: SimState,
  who: EntityId,
  id: StatusId,
  how: 'expired' | 'cleared' = 'cleared',
): boolean {
  const list = getComp(state.entities, who, 'statuses');
  const i = list ? list.findIndex((s) => s.id === id) : -1;
  if (!list || i < 0) return false;
  list.splice(i, 1);
  if (list.length === 0) state.entities.comps.statuses[who] = null;
  emit(state.events, { type: 'statusEnded', id: who, status: id, how });
  recomputePools(state, who);
  return true;
}

/** The statuses to draw: at most `maxShown`, in the fixed priority order. */
export function visibleStatuses(list: readonly StatusEntry[]): StatusEntry[] {
  const rank = (id: string): number => {
    const i = STATUS_PRIORITY.indexOf(id as StatusId);
    return i < 0 ? STATUS_PRIORITY.length : i;
  };
  return [...list].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, B.maxShown);
}

/** Health lost to a status, a cloud or a reaction. No knockback and no stagger. May kill. */
export function drain(
  state: SimState,
  dst: EntityId,
  amount: number,
  src: number,
  tag: string,
): void {
  const pools = getComp(state.entities, dst, 'pools');
  if (!pools || !alive(state, dst) || amount <= 0) return;
  const after = pools.hp - amount;
  // The same floor a direct hit has: nobody falls in a duel or under Patrol.
  pools.hp = healthAfter(state, dst, after);
  pools.lastCombat = state.tick;
  emit(state.events, {
    type: 'damageDealt',
    src,
    dst,
    amount,
    crit: false,
    bonus: false,
    heavy: false,
    tag,
  });
  if (pools.hp === 0) fell(state, dst, src, tag);
}

/** The status a dish gives, and for how long: what comes out of an oven runs beside a meal (POW-M9-23). */
export const mealOf = (item: string): { id: 'fed' | 'baked'; ticks: number } | null => {
  const f = ITEMS[item]?.food;
  if (!f?.fed) return null;
  return f.bake
    ? { id: 'baked', ticks: Math.floor((f.fed.ticks * COOKING.bake.ticksPct) / 100) }
    : { id: 'fed', ticks: f.fed.ticks };
};

/** What a fall does not take: what was eaten, drunk or slept off. */
const KEPT_IN_DEATH: ReadonlySet<string> = new Set(['fed', 'baked', 'rested', 'elixir']);

/** Expiry, damage over time, and the Staggered mirror of a broken stagger bar. Once per tick. */
export function statusSystem(state: SimState): void {
  // A stagger break shows as the Staggered status for as long as the unit is helpless.
  for (const e of state.events.list) {
    if (e.type === 'staggerBreak')
      applyStatus(state, e.id, 'staggered', -1, { ticks: B.staggered.ticks });
  }
  for (const who of query(state.entities, 'statuses')) {
    const list = getComp(state.entities, who, 'statuses');
    if (!list) continue;
    // Hiding ends with a strike or a blow taken.
    if (hasStatus(state, who, 'hidden')) {
      const fi = getComp(state.entities, who, 'fighter');
      const hurt = state.events.list.some((e) => e.type === 'damageDealt' && e.dst === who);
      if (fi && ((fi.state === 'attack' && fi.atk !== null) || hurt))
        clearStatus(state, who, 'hidden');
    }
    const dead = getComp(state.entities, who, 'fighter')?.state === 'dead';
    for (const st of [...list]) {
      const def = STATUSES[st.id as StatusId];
      if (dead && !KEPT_IN_DEATH.has(st.id)) {
        clearStatus(state, who, st.id as StatusId);
        continue;
      }
      if (!def) {
        // An id the build does not know: drop it rather than carry it.
        clearStatus(state, who, st.id as StatusId);
        continue;
      }
      if (state.tick >= st.until) {
        clearStatus(state, who, def.id, 'expired');
        if (def.id === 'fed' || def.id === 'baked')
          emit(state.events, { type: 'fedEnded', id: who, item: st.item ?? '' });
        continue;
      }
      const te = def.tickEffect;
      if (te && state.tick % te.every === 0) {
        const bite = state.tick / te.every;
        if (te.damage) {
          const n = st.dot === undefined ? te.damage : wholeOf(st.dot, bite);
          drain(state, who, n, st.src, `status.${def.id}`);
        }
        if (te.heal) {
          // A bell makes what its wearer mends worth more (POW-M12-20).
          const more = 100 + (st.src >= 0 ? modPct(activeMods(state, st.src), 'healPct') : 0);
          const pools = getComp(state.entities, who, 'pools');
          const before = pools?.hp ?? 0;
          if (pools) pools.hp = Math.min(pools.hpMax, pools.hp + wholeOf(te.heal * more, bite));
          if (pools && pools.hp > before)
            emit(state.events, {
              type: 'healed',
              id: who,
              src: st.src,
              amount: pools.hp - before,
              tag: def.id,
            });
        }
      }
    }
  }
}
