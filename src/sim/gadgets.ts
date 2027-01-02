import { CONSUMABLES56 } from '../content/balance/consumables56';
import { ITEMS } from '../content/items';
import { EQUIP_SLOTS, type ItemDef } from '../content/items/types';
import { centerPx, nearestInArc } from './combat/fighter';
import { len } from './combat/geometry';
import { elementHitsUnit, elementHitsWorld } from './elements';
import { destroy, getComp, query, setComp, spawn, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { dirStep, SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { applyStatus } from './statuses';
import { restOf } from './combat/knowledge';
import { hasStatus } from './mods';
import { isGreatFoe } from './greatFoe';
import { loseTrack, scare } from './systems/ai';
import { spawnFixture } from './systems/fixtures';
import { hangLantern } from './lanterns';
import { cleansePool, useStilts } from './mire';
import { useHandWarmer } from './cold';
import { useSled } from './sled';
import { drinkSkin } from './desert';
import { callStone } from './stones';
import { arriveAt } from './doorstep';
import { pastLedge } from './floors';
import { nudge } from './systems/movement';
import { ringListener } from './deepPieces';
import { rockBetween, tileOf } from './undercroft';
import { UNDERCROFT as UC } from '../content/balance/undercroft';
import { FIXTURES } from '../content/world/fixtures';

/**
 * Gadgets (M3-14): the Use button on an item with a `gadget` does its one thing and uses it up.
 * The tile ahead is the point 16 px along the avatar's facing.
 */

/** How long a bolted creature runs, a placed snare lasts, and the effect numbers. */
const GADGET = {
  smokeTicks: 90,
  bellRadius: 64,
  bellMaxTier: 1,
  /** The hand bell's hearing, px, and ticks between rings. */
  hushRadius: 96,
  hushRestTicks: 900,
  gritTicks: 30,
  gritRange: 80,
  repairPct: 30,
  snareTicks: 1800,
  snareRoot: 90,
  snareTrigger: 8,
  /** Reach of the element gadgets on a creature, px. */
  strikeRadius: 12,
} as const;

/** The point on the tile ahead of the avatar, in px. */
function ahead(state: SimState, who: EntityId): Vec | null {
  const a = getComp(state.entities, who, 'avatar');
  const me = centerPx(state, who);
  if (!a || !me) return null;
  const d = dirStep(a.facing);
  return { x: me.x + d.x * 16, y: me.y + d.y * 16 };
}

/**
 * Bombs (POW-M9-10A): a thrown flask breaks at the nearest foe ahead, or a short way off when
 * there is none, and does one thing there. Only foes are chilled, dazed or thrown off the scent:
 * townsfolk, Travelers and the thrower's own party never are. Fire is the one that burns whoever
 * threw it too, as Fire Field does. What the flasks of tiers 7 and 8 do is in `bombs78.ts`, which
 * reads `bombBroke`.
 */
const B = CONSUMABLES56.bomb;

/** Where a throw lands (px): on the foe, or `empty` px ahead, short of the first wall. */
function landing(state: SimState, who: EntityId): Vec | null {
  const a = getComp(state.entities, who, 'avatar');
  const me = centerPx(state, who);
  if (!a || !me) return null;
  const d = dirStep(a.facing);
  const foe = nearestInArc(state, who, d, B.range, 0);
  const at = foe === null ? null : centerPx(state, foe);
  if (at) return at;
  const l = len(d);
  const point = (n: number): Vec => ({ x: me.x + (d.x / l) * n, y: me.y + (d.y / l) * n });
  for (let n = 8; n <= B.empty; n += 8) {
    const p = point(n);
    if (state.world && state.world.solidAt(Math.floor(p.x / 16), Math.floor(p.y / 16)) === 1)
      return point(n - 8);
  }
  return point(B.empty);
}

/** A cloud where the flask broke. Frost and flash last a moment and only show. */
function cloud(state: SimState, who: EntityId, kind: string, at: Vec, r: number, t: number): void {
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x: Math.round(at.x * SUBPX), y: Math.round(at.y * SUBPX) });
  setComp(state.entities, id, 'cloud', { kind, until: state.tick + t, radius: r, src: who });
}

/** Living creatures (and a duel's rival) within `r` px of a point. */
function foesNear(state: SimState, who: EntityId, at: Vec, r: number): EntityId[] {
  const team = getComp(state.entities, who, 'fighter')?.team ?? 0;
  return query(state.entities, 'fighter', 'pos').filter((id) => {
    const f = getComp(state.entities, id, 'fighter');
    const c = centerPx(state, id);
    return (
      !!f &&
      !!c &&
      f.team !== team &&
      f.state !== 'dead' &&
      len({ x: c.x - at.x, y: c.y - at.y }) <= r
    );
  });
}

/** Throws a flask. False, using nothing, when it has nowhere to go. */
function throwBomb(state: SimState, who: EntityId, kind: NonNullable<ItemDef['bomb']>): boolean {
  const at = landing(state, who);
  if (!at) return false;
  if (kind === 'fire') {
    cloud(state, who, 'fire', at, B.fire.radius, B.fire.ticks);
    elementHitsWorld(state, 'ember', at);
  } else if (kind === 'smoke') {
    cloud(state, who, 'smoke', at, B.smoke.radius, B.smoke.ticks);
    for (const id of foesNear(state, who, at, B.smoke.radius)) loseTrack(state, id);
  } else if (kind === 'frost') {
    cloud(state, who, 'frost', at, B.frost.radius, B.frost.showTicks);
    for (const id of foesNear(state, who, at, B.frost.radius)) {
      if (hasStatus(state, id, 'wet'))
        applyStatus(state, id, 'rooted', who, { ticks: B.frost.rootTicks });
      applyStatus(state, id, 'chilled', who, { ticks: B.frost.chillTicks });
    }
  } else if (kind === 'flash') {
    cloud(state, who, 'flash', at, B.flash.radius, B.flash.showTicks);
    for (const id of foesNear(state, who, at, B.flash.radius))
      applyStatus(state, id, 'dazed', who, {
        ticks: isGreatFoe(state, id) ? B.flash.greatTicks : B.flash.dazeTicks,
      });
  }
  emit(state.events, { type: 'bombBroke', who, kind, x: at.x, y: at.y });
  return true;
}

/**
 * The hand bell (POW-M9-03 part B, The Bell Below): creatures in hearing lose track of the ringer, as
 * in smoke. A great foe pays it no mind. It rests between rings, and is never used up.
 */
function hush(state: SimState, who: EntityId, item: string): boolean {
  const me = centerPx(state, who);
  if (!me) return false;
  if (state.tick < (state.bellRest ?? 0)) {
    emit(state.events, { type: 'denied', id: who, reason: 'cooldown' });
    return true;
  }
  state.bellRest = state.tick + restOf(state, who, GADGET.hushRestTicks);
  for (const id of foesNear(state, who, me, GADGET.hushRadius))
    if (!isGreatFoe(state, id)) loseTrack(state, id);
  emit(state.events, { type: 'gadgetUsed', who, item, gadget: 'hush' });
  return true;
}

/** The Long Rope, thrown ahead: up the ledge in front, or something small to your feet. */
function throwLine(state: SimState, who: EntityId): boolean {
  const me = centerPx(state, who);
  const p = getComp(state.entities, who, 'pos');
  const facing = getComp(state.entities, who, 'avatar')?.facing;
  if (!me || !p || facing === undefined) return false;
  if (state.tick < (state.lineRest ?? 0)) {
    emit(state.events, { type: 'denied', id: who, reason: 'cooldown' });
    return true;
  }
  const d = dirStep(facing);
  const l = Math.hypot(d.x, d.y);
  const ahead = (at: Vec): number | null => {
    const v = { x: at.x - me.x, y: at.y - me.y };
    const on = (v.x * d.x + v.y * d.y) / l;
    const off = Math.abs(v.x * d.y - v.y * d.x) / l;
    return on > 0 && on <= UC.line.px && off <= 16 ? on : null;
  };
  const used = (): true => {
    state.lineRest = state.tick + restOf(state, who, UC.line.rest);
    emit(state.events, { type: 'gadgetUsed', who, item: 'item.long_rope', gadget: 'line' });
    return true;
  };
  // A ledge, square on: it takes you where climbing it would.
  for (const id of query(state.entities, 'fixture', 'pos')) {
    if (!FIXTURES[getComp(state.entities, id, 'fixture')!.kind]?.climb || (d.x && d.y)) continue;
    const q = getComp(state.entities, id, 'pos')!;
    if (ahead(tileOf(q)) === null) continue;
    const to = pastLedge(state, q, d);
    if (!to) continue;
    p.x = to.x;
    p.y = to.y;
    arriveAt(state, who);
    emit(state.events, { type: 'climbed', who, id });
    return used();
  }
  let best: EntityId | null = null;
  let least = Infinity;
  for (const id of query(state.entities, 'fighter', 'ai', 'pos')) {
    const f = getComp(state.entities, id, 'fighter')!;
    const at = centerPx(state, id);
    if (f.team === 0 || f.state === 'dead' || !at || isGreatFoe(state, id)) continue;
    if ((getComp(state.entities, id, 'body')?.w ?? 0) > UC.line.bodyW * SUBPX) continue;
    const on = ahead(at);
    if (on === null || on >= least || rockBetween(state, me, at)) continue;
    least = on;
    best = id;
  }
  if (best === null) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return true;
  }
  const pull = Math.max(0, least - 20) * SUBPX;
  nudge(state, best, Math.round((-d.x / l) * pull), Math.round((-d.y / l) * pull));
  applyStatus(state, best, 'dazed', who, { ticks: 20 });
  return used();
}

/** Uses a gadget from a bag slot. Returns false, using nothing, if it is not one or cannot be used now. */
export function useGadget(state: SimState, who: EntityId, slot: number): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const f = getComp(state.entities, who, 'fighter');
  const stack = inv?.slots[slot];
  const kind = stack ? ITEMS[stack.item]?.gadget : undefined;
  if (!inv || !stack || !f || !kind || kind === 'lantern' || f.state === 'dead') return false;
  // Smoke is for getting out of a fight; the rest need a free hand.
  const escape = kind === 'smoke' || ITEMS[stack.item]?.bomb === 'smoke';
  if (!escape && f.state !== 'idle') return false;
  const at = ahead(state, who);
  const me = centerPx(state, who);
  if (!at || !me) return false;
  const item = stack.item;
  // A hanging lantern (POW-M8-02) goes on the tree trunk ahead and is used up there.
  if (kind === 'hang') return hangLantern(state, who, slot);
  // Stilts go up and down and are never used up (POW-M9-02).
  if (kind === 'stilts') return useStilts(state, who);
  // The hand warmer and the sled are kept too (POW-M9-04).
  if (kind === 'warm') return useHandWarmer(state, who);
  if (kind === 'skin') return drinkSkin(state, who);
  if (kind === 'caller') return callStone(state, who);
  if (kind === 'sled') return useSled(state, who);
  if (kind === 'line') return throwLine(state, who);
  if (kind === 'heed') return ringListener(state, who, stack.item);
  if (kind === 'hush') return hush(state, who, stack.item);

  if (kind === 'cleanse') {
    if (!cleansePool(state, who)) return false;
  } else if (kind === 'bomb') {
    const bomb = ITEMS[item]?.bomb;
    if (!bomb || !throwBomb(state, who, bomb)) return false;
  } else if (kind === 'spark' || kind === 'flask') {
    const element = kind === 'spark' ? 'ember' : 'tide';
    elementHitsWorld(state, element, at);
    for (const id of query(state.entities, 'fighter', 'pos')) {
      const c = centerPx(state, id);
      if (id === who || !c || getComp(state.entities, id, 'fighter')?.state === 'dead') continue;
      if (len({ x: c.x - at.x, y: c.y - at.y }) <= GADGET.strikeRadius)
        elementHitsUnit(state, id, element, who, true);
    }
  } else if (kind === 'coat') {
    applyStatus(state, who, 'envenomed', who, { ticks: ITEMS[item]?.coat?.ticks ?? 0, item });
  } else if (kind === 'smoke') {
    applyStatus(state, who, 'hidden', who, { ticks: GADGET.smokeTicks });
  } else if (kind === 'bell') {
    for (const id of query(state.entities, 'fighter', 'combatant', 'pos')) {
      const g = getComp(state.entities, id, 'fighter');
      const cb = getComp(state.entities, id, 'combatant');
      const c = centerPx(state, id);
      if (!g || !cb || !c || g.team === 0 || g.state === 'dead' || cb.tier > GADGET.bellMaxTier)
        continue;
      if (len({ x: c.x - me.x, y: c.y - me.y }) <= GADGET.bellRadius) scare(state, id, who);
    }
  } else if (kind === 'repair') {
    for (const s of EQUIP_SLOTS) {
      const w = inv.equipment[s];
      const max = w ? ITEMS[w.item]?.durability : undefined;
      if (w && max !== undefined)
        w.dur = Math.min(max, (w.dur ?? max) + Math.ceil((max * GADGET.repairPct) / 100));
    }
  } else if (kind === 'snare') {
    const id = spawnFixture(state, 'fixture.snare', 0, 0);
    const pos = getComp(state.entities, id, 'pos');
    const fx = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, who, 'pos');
    const a = getComp(state.entities, who, 'avatar');
    if (!pos || !fx || !p || !a) return false;
    const d = dirStep(a.facing);
    pos.x = p.x + d.x * 16 * SUBPX;
    pos.y = p.y + d.y * 16 * SUBPX;
    fx.home = { ...pos };
    fx.temp = true;
    fx.until = state.worldTick + GADGET.snareTicks;
  } else if (kind === 'grit') {
    const a = getComp(state.entities, who, 'avatar');
    const target = a ? nearestInArc(state, who, dirStep(a.facing), GADGET.gritRange, 0) : null;
    if (target !== null) applyStatus(state, target, 'dazed', who, { ticks: GADGET.gritTicks });
  }

  stack.qty--;
  if (stack.qty === 0) inv.slots[slot] = null;
  emit(state.events, { type: 'gadgetUsed', who, item, gadget: kind });
  return true;
}

/** A snare roots the first creature to step on it, then is gone. */
export function snareSystem(state: SimState): void {
  const foes = query(state.entities, 'fighter', 'pos').filter((id) => {
    const f = getComp(state.entities, id, 'fighter');
    return f !== undefined && f.team === 1 && f.state !== 'dead';
  });
  if (foes.length === 0) return;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const fx = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    if (fx?.kind !== 'fixture.snare' || !p) continue;
    for (const foe of foes) {
      const c = getComp(state.entities, foe, 'pos');
      if (!c || Math.hypot(c.x - p.x, c.y - p.y) / SUBPX > GADGET.snareTrigger) continue;
      applyStatus(state, foe, 'rooted', -1, { ticks: GADGET.snareRoot });
      emit(state.events, { type: 'snareSprung', id, foe });
      destroy(state.entities, id);
      break;
    }
  }
}
