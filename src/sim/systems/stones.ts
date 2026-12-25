import { CROWN } from '../../content/balance/crown';
import { DRIFT_STONES } from '../../content/world/drift';
import { roomAt } from '../../content/world/rooms';
import { TILESET } from '../../content/world/tileset';
import { arriveAt } from '../doorstep';
import { countItem } from '../items';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { activeMods, modAdd } from '../mods';
import type { SimState } from '../state';
import { applyStatus, drain } from '../statuses';
import {
  driftOf,
  flyCalled,
  groundNear,
  held,
  inDrift,
  landingUnder,
  reachOf,
  stoneNow,
  stoneUnder,
} from '../stones';
import { feetTile } from '../tide';
import { currentWeather } from '../time';
import { movedRooms, roomOfPos } from './fixtures';

const D = CROWN.drift;
const S = CROWN.storm;
const TILE = 16 * SUBPX;

/** Before anybody walks: the stones move on, and carry whoever stands on one. */
export function stonesSystem(state: SimState): void {
  if (!inDrift(state)) {
    if (state.drift) state.drift = undefined;
    return;
  }
  const fresh = state.drift === undefined;
  const d = driftOf(state);
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  const on = p && d.fall === undefined ? stoneUnder(state, p.x, p.y) : null;
  const before = on ? stoneNow(state, on) : null;
  d.clock++;
  // The world's own clock is the timetable; ours only keeps the stones from stuttering with it.
  if (!on && Math.abs(d.clock - state.worldTick) > D.resync) d.clock = state.worldTick;
  flyCalled(d);
  if (p && fresh) d.edge = { x: p.x, y: p.y };
  if (!p || who === undefined) return;
  if (on && before) {
    const now = stoneNow(state, on);
    p.x += now.x - before.x;
    p.y += now.y - before.y;
    if (d.on !== on.id) emit(state.events, { type: 'stoneRide', who, stone: on.id });
  }
  d.on = on?.id ?? null;
  // A load, a Waystone or a partner's portal can leave them over nothing: the nearest ground, for free.
  if (fresh && !held(state, p.x, p.y)) {
    const g = groundNear(state, p.x, p.y);
    if (g) {
      p.x = g.x;
      p.y = g.y;
      d.edge = { ...g };
    }
  }
}

/** After everybody has walked: who has nothing under them, and what comes of it. */
export function fallSystem(state: SimState): void {
  if (!inDrift(state)) return;
  const d = driftOf(state);
  storm(state);
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos');
    const f = getComp(state.entities, who, 'fighter');
    if (!p) continue;
    friends(state, who, p);
    if (d.fall !== undefined) {
      if (++d.fall >= D.fallTicks) land(state, who, p);
      continue;
    }
    if (f?.state === 'dead') continue;
    if (held(state, p.x, p.y)) {
      if (getComp(state.entities, who, 'avatar')?.intent === null) d.push = 0;
      d.air = 0;
      d.edge = { x: p.x, y: p.y };
      continue;
    }
    d.air++;
    const v = getComp(state.entities, who, 'vel');
    const still = !v || (v.x === 0 && v.y === 0);
    const far =
      Math.hypot(p.x - d.edge.x, p.y - d.edge.y) > (reachOf(state, who) + D.slack) * SUBPX;
    const busy = f?.state === 'dodge' || (f?.state === 'attack' && (f.dv.x !== 0 || f.dv.y !== 0));
    if (busy) continue;
    if (far || still || d.push >= D.pushTicks || d.air > D.airTicks) {
      d.fall = 0;
      if (v) v.x = v.y = 0;
      emit(state.events, { type: 'tumbled', who });
    }
  }
}

/** The end of a fall: the streets, a tenth of Health, and a stair close by. */
function land(state: SimState, who: EntityId, p: { x: number; y: number }): void {
  const d = driftOf(state);
  const from = roomOfPos(state, p.x, p.y);
  const at = landingUnder(d.edge.x, d.edge.y);
  p.x = at.x;
  p.y = at.y;
  d.fall = undefined;
  d.air = d.push = 0;
  d.edge = { ...at };
  arriveAt(state, who);
  const pools = getComp(state.entities, who, 'pools');
  if (pools) {
    const soft = modAdd(activeMods(state, who), 'fallProof') > 0;
    const worn = Object.values(getComp(state.entities, who, 'inventory')?.equipment ?? {});
    const pct = worn.some((s) => s?.item === D.shoes.item)
      ? (D.fallPct * D.shoes.pct) / 100
      : D.fallPct;
    const amount = soft
      ? 0
      : Math.max(0, Math.min(pools.hp - 1, Math.ceil((pools.hpMax * pct) / 100)));
    pools.hp -= amount;
    emit(state.events, { type: 'fell', who, amount });
  }
  movedRooms(state, who, from);
}

/** Companions and party members ride along: one with nothing under it comes to the avatar's side. */
function friends(state: SimState, who: EntityId, p: { x: number; y: number }): void {
  if (driftOf(state).on === null && driftOf(state).air === 0) return;
  const ids = [state.companionRt?.ent, state.secondRt?.ent, ...partyBodies(state)];
  ids.forEach((id, i) => {
    if (id === undefined || id === who || !isAlive(state.entities, id)) return;
    const q = getComp(state.entities, id, 'pos');
    if (!q || held(state, q.x, q.y)) return;
    q.x = p.x + (i % 2 ? 8 : -8) * SUBPX;
    q.y = p.y - 2 * SUBPX;
    if (!held(state, q.x, q.y)) q.x = p.x;
  });
}

const partyBodies = (state: SimState): EntityId[] =>
  (state.party?.members ?? []).flatMap((m) => {
    const id = state.crowd?.entOf[m.slot];
    return id === undefined || id < 0 ? [] : [id];
  });

// ---- Storms

/** Tiles tall enough that lightning would sooner have them. */
const TALL: ReadonlySet<number> = new Set(
  TILESET.flatMap((t, i) =>
    /^tile\.(storm_spire_|lightning_rod|lightning_house)/.test(t) ? [i + 1] : [],
  ),
);

/** A small integer hash, so a storm falls the same way in every replay. */
function mix(a: number, b: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 13), 0x27d4eb2d);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Lightning goes for the tallest thing near: a spire or a rod within reach takes it, and otherwise the
 * ground shows where it is coming down, and whoever stays there wears it.
 */
function storm(state: SimState): void {
  if (state.bolt && state.tick >= state.bolt.at) strike(state);
  if (currentWeather(state) !== 'storm' || state.bolt) return;
  if (state.tick % S.everyTicks !== 0) return;
  if (mix(state.seed, Math.floor(state.tick / S.everyTicks)) % 100 >= S.chancePct) return;
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  const w = state.world;
  if (!p || !w || state.region === undefined) return;
  const t = feetTile(p);
  if (roomAt(t.x, t.y, state.region)?.outdoors !== true) return;
  let at: { x: number; y: number } | null = null;
  let bd: number = S.draws + 1;
  for (let dy = -S.draws; dy <= S.draws; dy++)
    for (let dx = -S.draws; dx <= S.draws; dx++) {
      const n = Math.hypot(dx, dy);
      if (n >= bd || !TALL.has(w.objectAt?.(t.x + dx, t.y + dy) ?? 0)) continue;
      bd = n;
      at = { x: (t.x + dx) * 16 + 8, y: (t.y + dy) * 16 + 14 };
    }
  state.bolt = {
    x: at?.x ?? Math.round(p.x / SUBPX),
    y: at?.y ?? Math.round(p.y / SUBPX),
    at: state.tick + S.warnTicks,
    drawn: at !== null,
  };
  emit(state.events, { type: 'boltComing', x: state.bolt.x, y: state.bolt.y, drawn: at !== null });
}

function strike(state: SimState): void {
  const b = state.bolt;
  state.bolt = undefined;
  if (!b) return;
  emit(state.events, { type: 'boltStruck', x: b.x, y: b.y, drawn: b.drawn });
  if (b.drawn) return;
  for (const who of query(state.entities, 'avatar', 'pos', 'pools')) {
    const p = getComp(state.entities, who, 'pos');
    const pools = getComp(state.entities, who, 'pools');
    if (!p || !pools || Math.hypot(p.x / SUBPX - b.x, p.y / SUBPX - b.y) > S.radius) continue;
    const inv = getComp(state.entities, who, 'inventory');
    if (inv && countItem(inv, S.jar) > 0) continue;
    drain(state, who, Math.ceil((pools.hpMax * S.hurtPct) / 100), -1, 'hazard');
    applyStatus(state, who, 'dazed', who, { ticks: S.dazeTicks });
  }
}

/** The stones, for the renderer: each with where it is now, sub-pixels. */
export const stonesNow = (
  state: SimState,
): { id: string; look: 0 | 1; w: number; h: number; x: number; y: number }[] =>
  inDrift(state)
    ? DRIFT_STONES.map((s) => {
        const at = stoneNow(state, s);
        return { id: s.id, look: s.look, w: s.w, h: s.h, x: at.x, y: at.y };
      })
    : [];

/** Tiles to a sub-pixel, for tests. */
export const STONE_TILE = TILE;
