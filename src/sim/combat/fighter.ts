import { formOf } from '../forms';
import { drillTakePct } from '../bossDrill';
import { atPeace, fireTakePct } from '../bossFires';
import { coatSaves } from '../deepPieces';
import { weighsPct } from '../under/hook';
import { patrolFloor } from '../patrol/state';
import { stepDown } from '../stilts';
import { duelFloor } from '../duel';
import {
  activeMods,
  applyMods,
  hasStatus,
  modAdd,
  formMods,
  modPct,
  pathMods,
  statusMods,
} from '../mods';
import { MAGIC } from '../../content/balance/magic';
import { MINES_BALANCE } from '../../content/balance/mines';
import { MIRE } from '../../content/balance/mire';
import { COMBAT as C } from '../../content/balance/combat';
import { TECHNIQUE_BALANCE as TB } from '../../content/balance/techniques';
import { STATUS_BALANCE as SB } from '../../content/balance/status';
import { ATTACKS, type AttackDef } from '../../content/combat/attacks';
import { emit } from '../kernel/events';
import { getComp, query, type EntityId } from '../kernel/entities';
import { dirStep, SUBPX, type Vec } from '../kernel/fixed';
import { nextU32 } from '../kernel/rng';
import type { Fighter, Pools, SimState } from '../state';
import { centerPx } from './center';
import { computeDamage } from './damage';
import { damageHull, isAboard } from '../boatMoor';
import { SEA } from '../../content/balance/sea';
import { provoke } from './temperament';
import { blocking, facingOf, hitAngle256 } from './guard';
import { farSim } from '../far/hook';
import { breaksGuard, knockPx, propertyPct, refundOf, staggerPoints } from './properties';
import { inShape, len } from './geometry';
import { crownedPct } from './crownedPct';
import { mastered } from './knowledge';
import { blowSchool, magicRank, rankFor, spellPower } from './magic';
import { recordKill } from '../ledger';
import { hasArrows } from '../quiver';
import { isTravelerEntity } from '../travelers/kind';
import { isPartyEnt } from '../party';
import { elementPct } from '../weatherEffects';
import { findCreature } from '../../content/registry';
import { Solid } from '../world/chunk';

/** A fresh set of pools at full. */
export function newPools(tick: number): Pools {
  return {
    hp: C.pools.hpMax,
    hpMax: C.pools.hpMax,
    sta: C.pools.staMax,
    staMax: C.pools.staMax,
    foc: C.pools.focMax,
    focMax: C.pools.focMax,
    lastCombat: tick - C.pools.hpRegenDelay,
    lastSpend: tick - C.pools.staRegenDelay,
  };
}

/** A fighter at rest on `team`, with technique slots. */
export function newFighter(team: 0 | 1, slots: (string | null)[] = []): Fighter {
  return {
    team,
    state: 'idle',
    t: 0,
    atk: null,
    hit: [],
    combo: 0,
    queued: false,
    aim: { x: 0, y: 1 },
    hitstop: 0,
    invuln: 0,
    dodgeStart: -1000,
    dv: { x: 0, y: 0 },
    gap: 0,
    lock: null,
    scheme: 'flow',
    aiming: -1,
    slots: [slots[0] ?? null, slots[1] ?? null, slots[2] ?? null, slots[3] ?? null],
    cooldowns: [0, 0, 0, 0],
    casting: null,
    deadT: 0,
    guard: false,
    guardT: 0,
    still: 0,
  };
}

/** Feet position in whole px. */
export function pxPos(state: SimState, id: EntityId): Vec | null {
  const p = getComp(state.entities, id, 'pos');
  return p ? { x: Math.round(p.x / SUBPX), y: Math.round(p.y / SUBPX) } : null;
}

export { centerPx };

/** Half size of a body in px, for hit tests. */
export function radiusOf(state: SimState, id: EntityId): number {
  const b = getComp(state.entities, id, 'body');
  return b ? Math.max(b.w, b.h) / 2 / SUBPX : 4;
}

/** Fighters on the side opposite `team` that can still be hit, ascending id. */
export function foes(state: SimState, team: 0 | 1): EntityId[] {
  const out: EntityId[] = [];
  const fighters = state.entities.comps.fighter;
  for (let id = 0; id < fighters.length; id++) {
    const f = fighters[id];
    if (f && state.entities.alive[id] && f.team !== team && f.state !== 'dead') out.push(id);
  }
  return out;
}

/** True if a fed creature is calm now: it starts nothing, and Flow's auto swing leaves it be (M4-05). */
export function isCalm(state: SimState, id: EntityId): boolean {
  const until = getComp(state.entities, id, 'ai')?.calmUntil;
  // A boss at peace among its fires is let be as well (the Whitemane, POW-M9-05).
  return (until !== undefined && state.worldTick < until) || atPeace(state, id);
}

/**
 * Nearest foe inside `reach` px and the arc around `facing` (cos * 256), or null. `skip` leaves
 * out foes the caller does not want (a calm creature is not a target for an automatic swing).
 */
export function nearestInArc(
  state: SimState,
  who: EntityId,
  facing: Vec,
  reach: number,
  cos256: number,
  skip?: (id: EntityId) => boolean,
): EntityId | null {
  const f = getComp(state.entities, who, 'fighter');
  const me = centerPx(state, who);
  if (!f || !me) return null;
  let best: EntityId | null = null;
  let bestD = Infinity;
  for (const id of foes(state, f.team)) {
    if (skip?.(id)) continue;
    const c = centerPx(state, id);
    if (!c) continue;
    const d = { x: c.x - me.x, y: c.y - me.y };
    const dist = len(d);
    if (dist > reach + radiusOf(state, id)) continue;
    if (dist > 0 && (d.x * facing.x + d.y * facing.y) / (dist * len(facing)) < cos256 / 256)
      continue;
    if (dist < bestD) {
      best = id;
      bestD = dist;
    }
  }
  return best;
}

/** Stamina one blocked hit costs: the guard's cost, less for the Bulwark Path. */
export function blockCost(state: SimState, who: EntityId): number {
  return applyMods(C.guard.cost, 'blockStaPct', activeMods(state, who));
}

/** Spends from a pool if there is enough. Returns false (and emits a denial) if not. */
export function spend(
  state: SimState,
  who: EntityId,
  pool: 'sta' | 'foc',
  amount: number,
): boolean {
  const p = getComp(state.entities, who, 'pools');
  if (!p) return false;
  if (p[pool] < amount) {
    emit(state.events, { type: 'denied', id: who, reason: pool === 'sta' ? 'stamina' : 'focus' });
    return false;
  }
  p[pool] -= amount;
  if (pool === 'sta') p.lastSpend = state.tick;
  return true;
}

/**
 * Starts an attack. `aimAt` is a world point in px to face (a lock or a creature's target);
 * without it the aim is the facing direction. Returns false if the cost cannot be paid.
 * Callers are responsible for checking the fighter can act.
 */
/** True for a creature of living gas (the Firedamp). */
function isGas(state: SimState, who: EntityId): boolean {
  const ai = getComp(state.entities, who, 'ai');
  return ai !== undefined && findCreature(ai.creature)?.gas === true;
}

/** True for a creature that keeps to its round, stone in front (the Sexton). */
function isTreader(state: SimState, id: EntityId): boolean {
  const ai = getComp(state.entities, id, 'ai');
  return ai !== undefined && findCreature(ai.creature)?.treads === true;
}

/** True for a creature of cooling slag (the Slag Golem). */
export function isSlag(state: SimState, who: EntityId): boolean {
  const ai = getComp(state.entities, who, 'ai');
  return ai !== undefined && findCreature(ai.creature)?.slag === true;
}

/** True while a creature of living gas hangs over a water tile. */
export function overWater(state: SimState, who: EntityId): boolean {
  if (!isGas(state, who)) return false;
  const p = getComp(state.entities, who, 'pos');
  if (!p || !state.world) return false;
  const t = 16 * SUBPX;
  return state.world.solidAt(Math.floor(p.x / t), Math.floor((p.y - 1) / t)) === Solid.Water;
}

export function startAttack(
  state: SimState,
  who: EntityId,
  attackId: string,
  aimAt: Vec | null,
  technique: string | null = null,
): boolean {
  const f = getComp(state.entities, who, 'fighter');
  const def = ATTACKS[attackId];
  if (!f || !def) return false;
  // Dazed units cannot start an attack or a technique.
  if (hasStatus(state, who, 'dazed')) return false;
  // A swap in combat locks every attack for a moment.
  if (state.tick < (f.lockUntil ?? 0)) return false;
  // A bow with an empty quiver cannot shoot, and says so once (POW-M6-32).
  if (def.family === 'archery' && def.projectile && !hasArrows(state, who)) return false;
  // Living gas cannot catch over water (POW-M8-08 part B1, the Firedamp).
  if (overWater(state, who)) return false;
  const me = centerPx(state, who);
  const av = getComp(state.entities, who, 'avatar');
  let aim: Vec | null = null;
  if (aimAt && me && (aimAt.x !== me.x || aimAt.y !== me.y))
    aim = { x: aimAt.x - me.x, y: aimAt.y - me.y };
  if (!aim) aim = av ? dirStep(av.facing) : f.aim;
  f.aim = aim;
  f.state = 'attack';
  // The tick count is bumped later this same tick, so -1 makes the windup exactly `windup` ticks
  // from the tick that started it to the first active tick.
  f.t = -1;
  f.atk = attackId;
  f.hit = [];
  f.queued = false;
  f.gap = 0;
  f.casting = technique;
  if (av && aimAt) av.facing = cardinalOf(aim, av.facing);
  emit(state.events, { type: 'attackStarted', id: who, attack: attackId });
  return true;
}

/** Cardinal facing (0 N, 2 E, 4 S, 6 W) closest to a vector. Ties keep `keep`. */
export function cardinalOf(v: Vec, keep: number = 4): 0 | 2 | 4 | 6 {
  if (Math.abs(v.x) === Math.abs(v.y)) return keep === 0 || keep === 2 || keep === 6 ? keep : 4;
  return Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 2 : 6) : v.y > 0 ? 4 : 0;
}

/** What a hit carries from its source. Projectiles fill this in themselves. */
export interface HitInfo {
  src: number;
  /** Where the hit came from, px, for knockback direction. */
  from: Vec;
  power: number;
  rank: number;
  mult: number;
  stagger: number;
  knock: number;
  element: number;
  heavy: boolean;
  /** Weapon family or element, for skill XP. */
  tag: string;
  /** The element the hit carries, and whether it applies the element's status. */
  elem?: string;
  applies?: boolean;
  /** Draws the target in instead of pushing it away. */
  pull?: boolean;
  /** Percent of the damage that heals the attacker. */
  drain?: number;
  /** Focus the blow gives its attacker back, in tenths (a rod, POW-M9-18). */
  focBack?: number;
  /** A critical hit whatever the roll. */
  crit?: boolean;
  /** Count the target as staggered for the damage bonus. */
  asStaggered?: boolean;
  /** Statuses the hit puts on the target (POW-M8-09B), applied by `thirdBandSystem`. */
  inflict?: readonly { status: string; ticks?: number; staggeredPct?: number }[];
}

/** The melee families Counter Grip can catch: a blow struck in reach, not a bolt or an arrow. */
const MELEE = new Set(['blades', 'heavy', 'polearms', 'unarmed', 'creature', 'shield']);

/** Takes one status entry off a unit without the status module (which imports this one). */
function dropStatus(state: SimState, who: EntityId, id: string): void {
  const list = getComp(state.entities, who, 'statuses');
  const i = list ? list.findIndex((s) => s.id === id) : -1;
  if (list && i >= 0) list.splice(i, 1);
}

/** The least Health damage may leave: 1 in a duel, or for the avatar under Patrol. Else 0. */
export const healthFloor = (state: SimState, id: EntityId, after: number): number =>
  Math.max(0, duelFloor(state, id), patrolFloor(state, id, after));

/** True for a member of a party whose leader has Well Led and is standing. */
function ledWell(state: SimState, id: EntityId): boolean {
  if (!state.party || !isPartyEnt(state, id)) return false;
  const lead = query(state.entities, 'avatar', 'fighter')[0];
  return (
    lead !== undefined &&
    getComp(state.entities, lead, 'fighter')?.state !== 'dead' &&
    mastered(state, lead, 'skill.leadership')
  );
}

/**
 * The Health a unit is left with after a loss. Second Breath (POW-M9-10B) holds through the one
 * blow that would have felled its bearer, and is spent by it.
 */
export function healthAfter(state: SimState, id: EntityId, after: number): number {
  const left = Math.max(healthFloor(state, id, after), after);
  // Well Led: a party member is never felled while their leader stands.
  if (left <= 0 && ledWell(state, id)) return 1;
  // Yesterday's Coat: once a day, back where they stood three seconds ago (POW-M9-09).
  if (left > 0 || !hasStatus(state, id, 'second_breath'))
    return left > 0 ? left : (coatSaves(state, id) ?? left);
  dropStatus(state, id, 'second_breath');
  emit(state.events, { type: 'secondBreath', who: id });
  return 1;
}

/** Applies one hit to `dst`: i-frames, perfect dodge, damage, stagger, knockback, hit pause, death. */
export function dealDamage(state: SimState, dst: EntityId, h: HitInfo): void {
  const e = state.entities;
  const f = getComp(e, dst, 'fighter');
  const pools = getComp(e, dst, 'pools');
  const cb = getComp(e, dst, 'combatant');
  if (!f || !pools || f.state === 'dead') return;
  // Nothing reaches a diver (POW-M9-02).
  if (state.dive?.who === dst) return;

  if (f.invuln > 0) {
    emit(state.events, { type: 'dodged', src: h.src, dst });
    if (
      f.state === 'dodge' &&
      state.tick - f.dodgeStart <=
        C.dodge.perfectWindow + modAdd(activeMods(state, dst), 'perfectWindow')
    ) {
      emit(state.events, { type: 'perfectDodge', id: dst, src: h.src });
      // Good timing pays the dodge back, once however many blows it slips.
      const back = state.dodgeSpent?.[dst] ?? 0;
      if (back > 0) {
        pools.sta = Math.min(pools.staMax, pools.sta + back);
        state.dodgeSpent![dst] = 0;
      }
    }
    return;
  }

  // Aboard a boat, what a creature lands goes to the hull, not the person (POW-M8-05 part C).
  if (h.src !== dst && isAboard(state) && getComp(e, dst, 'avatar')) {
    const raw = computeDamage(h.power, h.mult, h.rank, 0, h.element, {
      crit: false,
      staggered: false,
      pct: 100,
    });
    damageHull(state, dst, Math.max(1, Math.floor((raw * SEA.hullHitPct) / 100)));
    return;
  }

  const wasStaggered = f.state === 'stagger';
  const mid = centerPx(state, dst) ?? { x: 0, y: 0 };

  // Counter Grip (POW-M8-09B): a melee blow taken in the stance is caught. No damage; the attacker
  // is thrown back and Dazed (`thirdBandSystem` reads `caught`).
  if (h.src !== dst && MELEE.has(h.tag) && hasStatus(state, dst, 'gripping')) {
    dropStatus(state, dst, 'gripping');
    const sp = getComp(e, h.src, 'pos');
    const sm = centerPx(state, h.src);
    if (sp && sm) {
      const dx = sm.x - mid.x;
      const dy = sm.y - mid.y;
      const l = len({ x: dx, y: dy }) || 1;
      const per = (TB.counterGrip.throwPx * SUBPX) / C.knockTicks;
      e.comps.knock[h.src] = {
        x: Math.round((dx / l) * per),
        y: Math.round((dy / l) * per),
        ttl: C.knockTicks,
      };
    }
    const sf = getComp(e, h.src, 'fighter');
    if (sf && sf.state === 'attack') {
      sf.state = 'idle';
      sf.t = 0;
      sf.atk = null;
      sf.dv = { x: 0, y: 0 };
    }
    pools.lastCombat = state.tick;
    emit(state.events, { type: 'caught', who: dst, src: h.src });
    return;
  }
  // Hold the Line (POW-M9-10B): a melee blow on a planted point is turned, and goes back with
  // `masterySystem`, which reads `turned`.
  if (h.src !== dst && MELEE.has(h.tag) && hasStatus(state, dst, 'planted')) {
    const atk = getComp(e, h.src, 'fighter')?.atk;
    pools.lastCombat = state.tick;
    emit(state.events, {
      type: 'turned',
      who: dst,
      src: h.src,
      power: h.power,
      mult: h.mult,
      charge: !!atk && ATTACKS[atk]?.dash !== undefined,
    });
    return;
  }
  // Stoneskin (POW-M8-09B): the hit is absorbed whole while it has hits left.
  if (h.src !== dst && hasStatus(state, dst, 'stoneskin')) {
    const entry = getComp(e, dst, 'statuses')?.find((s) => s.id === 'stoneskin');
    const left = (entry?.n ?? TB.stoneskin.hits) - 1;
    if (entry) entry.n = left;
    if (left <= 0) dropStatus(state, dst, 'stoneskin');
    pools.lastCombat = state.tick;
    emit(state.events, { type: 'absorbed', who: dst, src: h.src, left: Math.max(0, left) });
    return;
  }

  // A raised guard turns a frontal hit: a parry if it was raised just before, a guard break from
  // a heavy weapon, else a block that costs Stamina. With no Stamina left it fails.
  let through = 100;
  let blocked = false;
  if (
    blocking(state, dst) &&
    hitAngle256(facingOf(state, dst), mid, h.from) >= C.guard.frontCos256
  ) {
    if (f.guardT <= C.guard.parryWindow) {
      parry(state, dst, h);
      return;
    }
    if (breaksGuard(h.tag)) {
      f.guard = false;
      emit(state.events, { type: 'guardBroken', who: dst });
    } else if (pools.sta >= blockCost(state, dst)) {
      pools.sta -= blockCost(state, dst);
      pools.lastSpend = state.tick;
      blocked = true;
      through = C.guard.takenPct;
    } else {
      f.guard = false;
      emit(state.events, { type: 'guardBroken', who: dst });
    }
  }

  const roll =
    nextU32(state.rng.combat) % 100 <
    C.crit.chancePct + modAdd(activeMods(state, h.src), 'critPct');
  // Riposte (POW-M8-09B): the first attack in the window after a perfect dodge is a crit.
  const riposte = h.src !== dst && hasStatus(state, h.src, 'riposte');
  if (riposte) dropStatus(state, h.src, 'riposte');
  const crit = roll || h.crit === true || riposte;
  // Pestward: more damage to creatures of a tier. The mod's `arg` is the tier.
  const tierPct = 100 + modPct(activeMods(state, h.src), 'tierDamagePct', String(cb?.tier ?? 0));
  // A quiver: arrows hit harder. The mod's `arg` is the weapon family.
  const familyPct = 100 + modPct(activeMods(state, h.src), 'familyPct', h.tag);
  const prop = Math.floor(
    (propertyPct(state, dst, h.tag, mid, h.from, wasStaggered) * tierPct * familyPct) / 10_000,
  );
  const defense = Math.max(
    SB.defenseFloor,
    applyMods(cb?.defense ?? 0, 'defense', [...statusMods(state, dst), ...formMods(state, dst)]),
  );
  let amount = computeDamage(h.power, h.mult, h.rank, defense, h.element, {
    crit,
    staggered: wasStaggered || h.asStaggered === true,
    pct: Math.floor((prop * through) / 100),
  });
  // Weather feeds some elements and damps others where the target stands (M4-09).
  if (h.elem && amount > 0) {
    const at = getComp(e, dst, 'pos');
    if (at)
      amount = Math.max(1, Math.floor((amount * elementPct(state, h.elem, at.x, at.y)) / 100));
  }
  // Fire is worst for whoever is made of water (POW-M10-09).
  const wet = h.elem === 'ember' ? formOf(state, dst)?.firePct : undefined;
  if (wet && amount > 0) amount = Math.floor((amount * wet) / 100);
  // A Grandmaster's blows, and a blow on one (POW-M9-10 part C).
  const friend = state.companionRt?.ent === h.src;
  const lead =
    friend || (state.party && isPartyEnt(state, h.src))
      ? query(e, 'avatar', 'fighter')[0]
      : undefined;
  const worth =
    crownedPct(state, h, dst, friend ? undefined : lead) +
    // Beast Warden, and a whistle (POW-M12-20): a companion hits harder.
    (friend && lead !== undefined ? modPct(activeMods(state, lead), 'companionPct') : 0);
  if (amount > 0 && worth !== 100) amount = Math.max(1, Math.floor((amount * worth) / 100));
  // Slag turns most of a blow while hot, and cracks while wet (POW-M8-08 part B2a).
  if (amount > 0 && isSlag(state, dst)) {
    const pct = hasStatus(state, dst, 'wet')
      ? MINES_BALANCE.slag.quenchedTakePct
      : MINES_BALANCE.slag.hotTakePct;
    amount = Math.max(1, Math.floor((amount * pct) / 100));
  }
  // The Sexton's stone turns a blow from ahead; from behind it lands whole (POW-M9-03 part A).
  if (amount > 0 && isTreader(state, dst) && hitAngle256(facingOf(state, dst), mid, h.from) >= 0)
    amount = Math.max(1, Math.floor((amount * MIRE.sexton.frontPct) / 100));
  // Shell in front, or another at its back (POW-M11-03).
  const twisted = farSim(state)?.takes(state, dst, h.from, wasStaggered) ?? 100;
  if (amount > 0 && twisted !== 100) amount = Math.max(1, Math.floor((amount * twisted) / 100));
  // Frostspine's bosses are hurt most beside a fire that burns (POW-M9-05).
  if (amount > 0) {
    // The Drillmaster least while your own statues stand by it (POW-M9-08).
    // The Weigher lands as hard as whoever it lands on is heavy (POW-M9-09).
    const pct = Math.round(
      (fireTakePct(state, dst) * drillTakePct(state, dst) * weighsPct(state, h.src, dst)) / 10000,
    );
    if (pct !== 100) amount = Math.max(1, Math.floor((amount * pct) / 100));
  }
  // Living gas takes an Ember hit as fuel (POW-M8-08 part B1): what it would lose, it gains.
  if (h.elem === 'ember' && amount > 0 && isGas(state, dst)) {
    pools.hp = Math.min(pools.hpMax, pools.hp + amount);
    emit(state.events, { type: 'gasFed', id: dst, amount });
    return;
  }
  // In a duel neither side can fall (M5-12): health stops at 1 for the two of them.
  // Under Patrol (POW-M7-06) the avatar never falls: it is left at 1 and Patrol stops.
  const after = pools.hp - amount;
  pools.hp = healthAfter(state, dst, after);
  if (h.src !== dst) provoke(state, dst, h.src);
  pools.lastCombat = state.tick;
  const srcPools = getComp(e, h.src, 'pools');
  if (srcPools) srcPools.lastCombat = state.tick;
  emit(state.events, {
    type: 'damageDealt',
    src: h.src,
    dst,
    amount,
    crit,
    bonus: wasStaggered,
    heavy: h.heavy,
    tag: h.tag,
    ...(h.elem ? { elem: h.elem, applies: h.applies === true } : {}),
    ...(h.inflict && !blocked ? { inflict: h.inflict } : {}),
  });
  if (blocked) emit(state.events, { type: 'blocked', who: dst, src: h.src, amount });
  // A blow knocks whoever is on stilts off them (POW-M9-02).
  if (h.src !== dst && h.src >= 0) stepDown(state, dst, true);
  // Drain: the caster is healed for a share of what the hit did.
  if (h.drain && srcPools && h.src !== dst) {
    const back = Math.floor((amount * h.drain) / 100);
    const before = srcPools.hp;
    srcPools.hp = Math.min(srcPools.hpMax, srcPools.hp + back);
    if (srcPools.hp > before)
      emit(state.events, {
        type: 'healed',
        id: h.src,
        src: h.src,
        amount: srcPools.hp - before,
        tag: 'drain',
      });
  }
  // Every unarmed hit gives some Stamina back.
  const refund = refundOf(h.tag);
  if (srcPools && refund > 0) srcPools.sta = Math.min(srcPools.staMax, srcPools.sta + refund);

  // Spellblade: so does every blow of a weapon in the hand.
  if (srcPools && h.src !== dst && MELEE.has(h.tag) && getComp(e, h.src, 'avatar')) {
    const back = modAdd(activeMods(state, h.src), 'strikeFocus');
    if (back > 0) srcPools.foc = Math.min(srcPools.focMax, srcPools.foc + back);
  }

  // A rod's own blow gives some Focus back.
  if (srcPools && h.focBack) srcPools.foc = Math.min(srcPools.focMax, srcPools.foc + h.focBack);

  // Knockback away from the source, spread over a few ticks. A block takes half of it.
  const pos = getComp(e, dst, 'pos');
  if (pos && h.knock > 0) {
    // Centers, not feet, so a hit from the same row pushes straight back.
    const m = centerPx(state, dst) ?? { x: pos.x / SUBPX, y: pos.y / SUBPX };
    let dx = m.x - h.from.x;
    let dy = m.y - h.from.y;
    const l = len({ x: dx, y: dy });
    if (l === 0) {
      dx = 0;
      dy = 1;
    } else {
      dx /= l;
      dy /= l;
    }
    // A pull stops short of the caster's feet instead of carrying through them.
    const dist = h.pull ? Math.min(h.knock, Math.max(0, l - 12)) : knockPx(h.tag, h.knock, l);
    if (h.pull) {
      dx = -dx;
      dy = -dy;
    }
    const per = ((blocked ? dist >> 1 : dist) * SUBPX) / C.knockTicks;
    const k = getComp(e, dst, 'knock');
    const add = { x: Math.round(dx * per), y: Math.round(dy * per) };
    e.comps.knock[dst] = k
      ? { x: k.x + add.x, y: k.y + add.y, ttl: C.knockTicks }
      : { ...add, ttl: C.knockTicks };
  }

  // Hit pause on both sides.
  const bonus = h.heavy ? C.hitstop.heavyBonus : 0;
  // A steady player keeps moving: neither the stun nor the pause of a blow stops them again yet.
  const steady = f.team === 0 && state.tick < (state.steady?.[dst] ?? 0);
  if (!steady) f.hitstop = Math.max(f.hitstop, C.hitstop.target + bonus);
  const sf = getComp(e, h.src, 'fighter');
  if (sf) sf.hitstop = Math.max(sf.hitstop, C.hitstop.attacker + bonus);

  if (pools.hp === 0) {
    fell(state, dst, h.src, h.tag);
    return;
  }
  if (blocked) return;
  // A bracer puts more weight behind a blow struck by hand, not behind a spell or an arrow.
  const weight = MELEE.has(h.tag) ? 100 + modPct(activeMods(state, h.src), 'staggerPct') : 100;
  fillStagger(state, dst, Math.floor((staggerPoints(h.tag, h.stagger) * weight) / 100));
  const hurt = f.team === 0 ? C.hurtTicks.player : C.hurtTicks.enemy;
  if (hurt > 0 && f.state !== 'stagger' && !steady) {
    (state.steady ??= {})[dst] = state.tick + hurt + C.stunGuard;
    f.state = 'hurt';
    f.t = 0;
    f.atk = null;
    f.dv = { x: 0, y: 0 };
  }
}

/** Adds to a fighter's stagger bar. A full bar breaks into the helpless state. */
function fillStagger(state: SimState, id: EntityId, points: number): void {
  const f = getComp(state.entities, id, 'fighter');
  const stagger = getComp(state.entities, id, 'stagger');
  if (!f || !stagger || f.state === 'dead') return;
  const was = f.state === 'stagger';
  stagger.cur += points;
  stagger.lastHit = state.tick;
  if (!was && stagger.cur >= stagger.max) {
    stagger.cur = 0;
    f.state = 'stagger';
    f.t = 0;
    f.atk = null;
    f.dv = { x: 0, y: 0 };
    emit(state.events, { type: 'staggerBreak', id });
  }
}

/** A hit met a guard raised just before it: no damage, and the attacker is thrown off balance. */
function parry(state: SimState, dst: EntityId, h: HitInfo): void {
  const e = state.entities;
  const f = getComp(e, dst, 'fighter');
  const pools = getComp(e, dst, 'pools');
  if (!f || !pools) return;
  pools.lastCombat = state.tick;
  const srcPools = getComp(e, h.src, 'pools');
  if (srcPools) srcPools.lastCombat = state.tick;
  emit(state.events, { type: 'parried', who: dst, src: h.src });
  f.hitstop = Math.max(f.hitstop, C.hitstop.target);
  const sf = getComp(e, h.src, 'fighter');
  if (sf) {
    sf.hitstop = Math.max(sf.hitstop, C.hitstop.attacker);
    // The swing is over: a parried attacker is open, whether or not it has a stagger bar.
    if (sf.state === 'attack') {
      sf.state = 'idle';
      sf.t = 0;
      sf.atk = null;
      sf.dv = { x: 0, y: 0 };
    }
  }
  fillStagger(state, h.src, C.guard.parryStagger);
}

/** Moves a fighter to the dead state. Echo and respawn are handled by the combat system. */
export function kill(state: SimState, id: EntityId): void {
  const f = getComp(state.entities, id, 'fighter');
  if (!f) return;
  f.state = 'dead';
  f.t = 0;
  f.deadT = 0;
  f.atk = null;
  f.dv = { x: 0, y: 0 };
  f.lock = null;
  const ai = getComp(state.entities, id, 'ai');
  if (f.team === 1 && !ai?.noLoot) {
    const kind = getComp(state.entities, id, 'combatant')?.kind;
    if (kind) recordKill(state, kind);
    // Whatever falls while Patrol drives is a Patrol kill: common loot only, counted apart.
    const p = state.automation.patrol;
    if (kind && ai && p.zone !== null) {
      ai.patrol = true;
      p.autoKills[kind] = (p.autoKills[kind] ?? 0) + 1;
    }
  }
  emit(state.events, { type: 'died', id, team: f.team });
}

/**
 * Kills `dst` and credits `src`, for a blow and for what follows one (a burn, poison, an echo, a
 * reaction): loot, the party's shares, guild goals and events all read `killed`.
 */
export function fell(state: SimState, dst: EntityId, src: number, tag: string): void {
  const team = getComp(state.entities, dst, 'fighter')?.team;
  const ai = getComp(state.entities, dst, 'ai');
  // A Traveler's kill is theirs, unless they are in the player's party: then the player's share
  // drops as it would solo (M5-07), and the Travelers' shares are rolled by the party.
  if (team === 1 && ai && isTravelerEntity(state, src) && !isPartyEnt(state, src)) ai.noLoot = true;
  kill(state, dst);
  const kind = getComp(state.entities, dst, 'combatant')?.kind;
  // A Patrol kill feeds no request, Trial, deed or guild count (POW-M7-06).
  if (kind && team === 1 && !getComp(state.entities, dst, 'ai')?.patrol)
    emit(state.events, { type: 'killed', src, dst, kind, tag });
  // Red Ledger: every foe gives a little Health back.
  const p =
    team === 1 && getComp(state.entities, src, 'avatar') && getComp(state.entities, src, 'pools');
  if (p) p.hp = Math.min(p.hpMax, p.hp + modAdd(pathMods(state, src), 'killHp'));
}

/** Resolves the active frames of `who`'s attack: finds targets in the shape and hits them. */
export function resolveSwing(state: SimState, who: EntityId, def: AttackDef, lastHit = true): void {
  const f = getComp(state.entities, who, 'fighter');
  const cb = getComp(state.entities, who, 'combatant');
  const me = centerPx(state, who);
  if (!f || !cb || !me) return;
  if (def.shape.kind === 'line' && def.shape.reach === 0) return;
  const hits: { id: number; dist: number }[] = [];
  for (const id of foes(state, f.team)) {
    if (f.hit.includes(id)) continue;
    const c = centerPx(state, id);
    if (!c) continue;
    const d = { x: c.x - me.x, y: c.y - me.y };
    if (inShape(def.shape, f.aim, d, radiusOf(state, id))) hits.push({ id, dist: len(d) });
  }
  if (hits.length === 0) return;
  hits.sort((a, b) => a.dist - b.dist || a.id - b.id);
  const chosen = def.pierce ? hits : hits.slice(0, f.hit.length === 0 ? 1 : 0);
  // A spell, or a rod's own sweep, is as strong as its caster is in its school (POW-M9-18).
  const magic = def.family === 'magic';
  const blow = magic && !def.element;
  const power = magic ? spellPower(state, who, cb.power) : cb.power;
  const rank = blow ? magicRank(state, who) : rankFor(state, who, def.element);
  for (const { id } of chosen) {
    f.hit.push(id);
    // Cyclone draws in only what is small enough; the rest it only strikes.
    const big =
      def.pullMaxBodyPx !== undefined &&
      Math.max(
        (getComp(state.entities, id, 'body')?.w ?? 0) / SUBPX,
        (getComp(state.entities, id, 'body')?.h ?? 0) / SUBPX,
      ) > def.pullMaxBodyPx;
    dealDamage(state, id, {
      src: who,
      from: me,
      power,
      rank,
      mult: def.mult,
      stagger: def.stagger,
      knock: big ? 0 : def.knock,
      element: 100,
      heavy: def.heavy === true,
      // A spell pays XP to its element, a blow to its weapon family.
      tag: def.element ?? (blow ? blowSchool(state, who) : def.family),
      ...(def.element ? { elem: def.element, applies: def.applies === true } : {}),
      ...(def.pull ? { pull: true } : {}),
      ...(def.drain ? { drain: def.drain } : {}),
      ...(def.crit ? { crit: true } : {}),
      ...(def.lastHitStaggers && lastHit ? { asStaggered: true } : {}),
      ...(def.inflict ? { inflict: def.inflict } : {}),
      ...(def.focBack && f.hit.length <= (def.focBackMax ?? MAGIC.rod.maxTargets)
        ? { focBack: def.focBack }
        : {}),
    });
  }
}
