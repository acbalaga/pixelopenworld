import { FAR_FOE as F, FAR_VENT } from '../../content/balance/unwritten';
import { findCreature } from '../../content/registry';
import { FAR_VENT_KIND } from '../../content/world/unwritten/fixtures';
import { FAR_FOES, FOE_LANDS, foeOf, type FoeDef } from '../../content/world/unwritten/foes';
import { SIGN_LOOK } from '../../content/world/unwritten/ids';
import type { FarLand } from '../../content/world/unwritten/lands';
import type { SpawnerDef } from '../../content/creatures/types';
import { centerPx } from '../combat/fighter';
import { len } from '../combat/geometry';
import { newFarState } from '../farState';
import { give, rollDrops } from '../items';
import { destroy, getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import { earnCoin } from '../ledger';
import type { Ai, SimState } from '../state';
import { feetTile } from '../tide';
import { dayIndex } from '../time';
import type { Chunk } from '../world/chunk';
import { lairOf, setLair, setSign } from '../world/far/lairs';
import { eighth } from '../world/far/places';

/**
 * The six great foes (POW-M11-08, design/17, Reasons to go). Each is met in its den, in a fight or with its
 * own way past it. Settled either way, it is gone for a week and then keeps to another den.
 */

const settledOf = (state: SimState, land: FarLand): number => state.far?.foes?.[land]?.n ?? 0;

/** Whether a land's foe can be met today. */
export function isDue(state: SimState, land: FarLand): boolean {
  const was = state.far?.foes?.[land];
  return !was || was.n === 0 || dayIndex(state.worldTick) - was.day >= F.days;
}

/** A chunk has come in: a foe's den is given to it, and its signs are laid round it. */
export function foesIn(state: SimState, c: Chunk): void {
  for (const land of FOE_LANDS) {
    if (!isDue(state, land)) continue;
    const n = settledOf(state, land);
    const s = lairOf(land, n);
    const d = Math.max(Math.abs(s.cx - c.cx), Math.abs(s.cy - c.cy));
    if (d === 0) setLair(c, land, n);
    else if (d <= F.signs) setSign(c, land, n);
  }
}

/** Whether a spawner keeps a foe that is not there any more. */
export function absent(state: SimState, def: SpawnerDef, at: Vec): boolean {
  const foe = foeOf(def.creature);
  if (!foe) return false;
  if (!isDue(state, foe.land)) return true;
  const s = lairOf(foe.land, settledOf(state, foe.land));
  const t = feetTile(at);
  return Math.floor(t.x / 32) !== s.cx || Math.floor(t.y / 32) !== s.cy;
}

const inReach = (state: SimState, id: EntityId, who: EntityId, px: number = F.near): boolean => {
  const [a, b] = [centerPx(state, id), centerPx(state, who)];
  return a !== null && b !== null && len({ x: a.x - b.x, y: a.y - b.y }) <= px;
};

/** It has been settled: what it leaves is the player's, and it is not met again for a while. */
function settle(state: SimState, who: EntityId, foe: FoeDef, how: 'fight' | 'past'): void {
  const far = (state.far ??= newFarState());
  const n = settledOf(state, foe.land);
  (far.foes ??= {})[foe.land] = { n: n + 1, day: dayIndex(state.worldTick) };
  const first = n === 0;
  // What it would have dropped, it leaves. In a fight it has dropped it already.
  if (how === 'past')
    for (const d of rollDrops(state.rng.loot, findCreature(foe.creature)?.drops ?? []))
      if (d.item === 'item.coin') earnCoin(state, who, d.qty, 'find');
      else give(state, who, d.item, d.qty, 'find');
  if (first) give(state, who, foe.piece, 1, 'find');
  emit(state.events, { type: 'foeSettled', who, land: foe.land, how, first });
}

/** How far somebody has got with a foe's other way, and whether that settles it. */
function pastDone(state: SimState, id: EntityId, ai: Ai, foe: FoeDef, who: EntityId): boolean {
  const { past } = foe;
  const f = getComp(state.entities, who, 'fighter');
  const pools = getComp(state.entities, id, 'pools');
  if (!f || !pools || f.state === 'dead') return false;
  if (past.kind === 'give') {
    for (const e of [...state.events.list]) {
      if (e.type !== 'itemDropped' || e.who !== who || !past.items.includes(e.item)) continue;
      if (!inReach(state, id, who)) continue;
      const pk = getComp(state.entities, e.pickup, 'pickup');
      if (!pk) continue;
      // It takes what it wants and leaves the rest lying there.
      const took = Math.min(pk.qty, past.qty - (ai.past ?? 0));
      pk.qty -= took;
      if (pk.qty <= 0) destroy(state.entities, e.pickup);
      ai.past = (ai.past ?? 0) + took;
      if (ai.past >= past.qty) return true;
      emit(state.events, { type: 'foeTook', who, land: foe.land, left: past.qty - ai.past });
    }
    return false;
  }
  if (past.kind === 'still') return f.still >= past.ticks && inReach(state, id, who);
  if (past.kind === 'outlast') {
    // It is no game once it has been struck in earnest, or once nobody is playing.
    const whole = pools.hp * 100 >= pools.hpMax * F.scratched;
    const on = ai.target === who && ai.state !== 'warn' && whole;
    ai.past = on ? (ai.past ?? 0) + 1 : 0;
    return ai.past >= past.ticks;
  }
  if (past.kind === 'bath') return onVent(state, id) && inReach(state, id, who);
  return false;
}

/** Whether it stands on a vent that is blowing. */
function onVent(state: SimState, id: EntityId): boolean {
  const me = centerPx(state, id);
  if (!me) return false;
  return query(state.entities, 'fixture', 'pos').some((v) => {
    const f = getComp(state.entities, v, 'fixture');
    const p = getComp(state.entities, v, 'pos');
    if (!f?.open || f.kind !== FAR_VENT_KIND || !p) return false;
    return len({ x: p.x / SUBPX - me.x, y: p.y / SUBPX - me.y }) <= FAR_VENT.blow.radius;
  });
}

const each = (state: SimState, run: (id: EntityId, ai: Ai, foe: FoeDef) => void): void => {
  for (const id of query(state.entities, 'ai', 'pos')) {
    const ai = getComp(state.entities, id, 'ai');
    const foe = ai ? foeOf(ai.creature) : null;
    if (ai && foe && ai.leave === undefined) run(id, ai, foe);
  }
};

/** It has had what it wanted, and goes. */
function goes(state: SimState, ai: Ai, foe: FoeDef, who: EntityId): void {
  ai.leave = F.leave;
  ai.target = null;
  settle(state, who, foe, 'past');
}

/** Once a tick: whether any of them has been settled. */
export function foesSystem(state: SimState): void {
  const who = query(state.entities, 'avatar', 'pos')[0];
  if (who === undefined) return;
  for (const e of state.events.list) {
    if (e.type !== 'lookedAt' || !e.look.startsWith(SIGN_LOOK)) continue;
    const land = e.look.slice(SIGN_LOOK.length).split('.')[0] as FarLand;
    if (land in FAR_FOES) hears(state, land);
  }
  each(state, (id, ai, foe) => {
    if (getComp(state.entities, id, 'fighter')?.state === 'dead') {
      ai.leave = 0;
      settle(state, who, foe, 'fight');
    } else if (pastDone(state, id, ai, foe, who)) goes(state, ai, foe, who);
  });
}

/** Somebody has played a song to its end. */
export function heard(state: SimState, who: EntityId): void {
  each(state, (id, ai, foe) => {
    if (foe.past.kind !== 'song' || !inReach(state, id, who, F.hears)) return;
    if (getComp(state.entities, id, 'fighter')?.state !== 'dead') goes(state, ai, foe, who);
  });
}

/** One that is on its way: nothing touches it, and then it is gone. True when that was all of its turn. */
export function leaving(state: SimState, id: EntityId, ai: Ai): boolean {
  if (ai.leave === undefined) return false;
  const f = getComp(state.entities, id, 'fighter');
  const v = getComp(state.entities, id, 'vel');
  if (f) f.invuln = Math.max(f.invuln, 2);
  if (v) v.x = v.y = 0;
  if (--ai.leave > 0) return true;
  emit(state.events, { type: 'foeGone', id });
  destroy(state.entities, id);
  return true;
}

/** Whether somebody has stood so still that one that sees only what moves has lost them. */
export const unseen = (state: SimState, by: EntityId, who: EntityId): boolean =>
  foeOf(getComp(state.entities, by, 'ai')?.creature ?? '')?.past.kind === 'still' &&
  (getComp(state.entities, who, 'fighter')?.still ?? 0) >= F.unseen;

/** Notes down that one was heard of: at a Waystone, or by a sign of it. */
function hears(state: SimState, land: FarLand): void {
  const far = (state.far ??= newFarState());
  (far.foes ??= {})[land] ??= { n: 0, day: dayIndex(state.worldTick) };
}

/** What a mended Waystone hears of the nearest of them: which, which way and how far off in steps. */
export function hearFoe(state: SimState, who: EntityId): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return;
  const t = feetTile(p);
  const near = FOE_LANDS.filter((land) => isDue(state, land))
    .map((land) => {
      const s = lairOf(land, settledOf(state, land));
      return { land, dx: s.x - t.x, dy: s.y - t.y };
    })
    .map((l) => ({ ...l, far: Math.max(Math.abs(l.dx), Math.abs(l.dy)) }))
    .filter((l) => l.far <= F.heard * 32)
    .sort((a, b) => a.far - b.far)[0];
  if (!near) return;
  hears(state, near.land);
  emit(state.events, {
    ...{ type: 'foeHeard', who, land: near.land },
    ...{ dir: eighth(near.dx, near.dy), steps: near.far },
  });
}
