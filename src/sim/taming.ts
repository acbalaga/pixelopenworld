import { findCreature, poiTable, secretList } from '../content/registry';
import { TAMING as T } from '../content/balance/taming';
import { ATTACKS } from '../content/combat/attacks';
import { COMPANION_NAMES, TAMEABLES, type CompanionRole, type TameCond } from '../content/taming';
import { FIXTURES } from '../content/world/fixtures';
import { zoneIdAtTile } from '../content/world/regions/dawnmeadow/zones';
import { findAvatar } from '../shared/summary';
import { WHITE_FAWN_FLAG } from '../content/pois/whisperwoodSingularSites';
import { centerPx, foes, newFighter, nearestInArc, startAttack } from './combat/fighter';
import { destroy, getComp, isAlive, setComp, spawn, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { dirStep, px, SUBPX, type Vec } from './kernel/fixed';
import { stableSlots } from './homestead';
import { ridingClimber } from './mount';
import { mastered } from './combat/knowledge';
import { clearOfWalls, inRock } from './roof';
import { pointsOf } from './skills';
import type { SimState } from './state';
import { contextTarget } from './systems/interact';
import { nudge } from './systems/movement';
import { bondHearts, validCompanionName, type Companion } from './tamingState';
import { tideState } from './tide';
import { currentWeather, dayIndex, dayPhase, weatherAt } from './time';

export { bondHearts, newTaming, normalTaming, validCompanionName } from './tamingState';
export type { Companion, TamingState } from './tamingState';

/**
 * Taming, companions and mounts (POW-M6-06, design/05, design/13 section 5).
 *
 * - **Taming.** Hold out the favorite food to a calm creature in front of the hand (`beginTame`),
 *   then press once as a sweep passes its middle (`pressTame`). The conditions of 13 section 5 are
 *   checked here, in the sim (`tameBlock`). A failed try lets the creature run and never attacks;
 *   at Taming 15 (Soft Voice) it stays instead. The food is spent either way.
 * - **Companions.** One is out at a time, the rest wait in the inn yard's stable. A companion is
 *   never destroyed: a fight can down it, and it gets up after the fight. Its body is made from the
 *   saved record when it is out and is never saved (`companion:<id>` bodies are stripped on save).
 * - **Roles.** fight (Vanguard or Striker, with the creature's own attacks), carry (+Bag slots),
 *   gather (an extra roll at nodes worked nearby), ride (a mount, `mount.ts`), sniff (points at a
 *   find nearby, once per area per day).
 *
 * Pure: no clock, no `Math.random`. Rolls come from the loot stream.
 */

/** Session only: the body and what it is up to. */
export interface CompanionRt {
  ent: EntityId;
  cid: number;
  /** Tick the next swing may start, and the cooldown of each of the creature's attacks. */
  nextSwing: number;
  cooldowns: number[];
  /** Tick it went down, or -1 while standing. */
  downAt: number;
  /** Tick of the last fight seen near the player. */
  fightAt: number;
  /** The last thing a sniff pointed at, for the screen. */
  point?: { x: number; y: number; what: string; until: number };
}

const TILE = 16;

/** The companion that is out, or null. */
export function activeCompanion(state: SimState): Companion | null {
  const t = state.taming;
  return t.active < 0 ? null : (t.owned.find((c) => c.id === t.active) ?? null);
}

/** Companions that can be kept: one out, the inn's stable and the homestead's (POW-M6-08). */
export function maxCompanions(state: SimState): number {
  return 1 + T.stable.inn + Math.min(T.stable.homestead, stableSlots(state));
}

/** Bag slots the companion that is out adds (a carrier). */
export function carrySlots(state: SimState): number {
  const c = activeCompanion(state);
  return c && c.role === 'carry' ? T.carrySlots : 0;
}

// ---------------------------------------------------------------- taming

/** True while a creature is calm enough to be tried: on its feet, not mid-strike, not after anyone. */
function calm(state: SimState, id: EntityId, cond: TameCond): boolean {
  const ai = getComp(state.entities, id, 'ai');
  const f = getComp(state.entities, id, 'fighter');
  if (!ai || !f || f.state !== 'idle') return false;
  if (state.worldTick < (ai.calmUntil ?? 0)) return true;
  // A weakened ram has been hit on purpose: it may be fleeing or standing off, never striking.
  if (cond.kind === 'weakened') return ai.state !== 'burrow' && ai.state !== 'surface';
  return ai.target === null && (ai.state === 'idle' || ai.state === 'wander');
}

/** Region tile of an entity. */
function tileOf(state: SimState, id: EntityId): { x: number; y: number } | null {
  const c = centerPx(state, id);
  return c ? { x: Math.floor(c.x / TILE), y: Math.floor(c.y / TILE) } : null;
}

/** Near a vista (a high place), within `highSpotTiles`. */
export function onHighSpot(state: SimState, who: EntityId): boolean {
  const t = tileOf(state, who);
  if (!t || state.region !== 'dawnmeadow') return false;
  return Object.values(poiTable()).some(
    (p) => p.kind === 'vista' && Math.hypot(p.x - t.x, p.y - t.y) <= T.highSpotTiles,
  );
}

/**
 * Why the creature cannot be tamed now, as a string key, or null if it can. Checked when a try
 * begins and again when the press lands, so nothing slips in between.
 */
export function tameBlock(state: SimState, who: EntityId, id: EntityId): string | null {
  const ai = getComp(state.entities, id, 'ai');
  const def = ai ? TAMEABLES[ai.creature] : undefined;
  const pools = getComp(state.entities, id, 'pools');
  const me = findAvatar(state) === who;
  if (!ai || !def || !pools || !me) return 'notTameable';
  if (pointsOf(state, who, 'skill.taming') < def.minRank) return 'rank';
  if (state.taming.owned.length >= maxCompanions(state)) return 'stableFull';
  const c = def.cond;
  if (!calm(state, id, c)) return 'notCalm';
  const av = getComp(state.entities, who, 'avatar');
  const phase = dayPhase(state.worldTick);
  switch (c.kind) {
    case 'notHurtToday':
      return state.taming.hurt[ai.creature] === dayIndex(state.worldTick) ? 'hurtToday' : null;
    case 'dawn':
      return phase === 'dawn' ? null : 'notDawn';
    case 'duskNotSprinting':
      if (phase !== 'dusk' && phase !== 'night') return 'notDusk';
      return av?.sprinting ? 'sprinting' : null;
    case 'weakened':
      return pools.hp * 100 <= pools.hpMax * T.weakenedPct ? null : 'notWeak';
    case 'moorWeather': {
      const p = getComp(state.entities, who, 'pos');
      const w = p ? weatherAt(state, p.x, p.y) : 'clear';
      if (w !== 'fog' && w !== 'rain') return 'notWet';
      const t = tileOf(state, who);
      return t && state.region === 'dawnmeadow' && zoneIdAtTile(t.x, t.y) === 'cairnmoor'
        ? null
        : 'notMoor';
    }
    case 'motherAway': {
      const me2 = centerPx(state, id);
      if (!me2) return 'notTameable';
      return kinNear(state, me2, c.mother) ? 'motherNear' : null;
    }
    case 'burrow': {
      if (phase !== 'dawn') return 'notDawn';
      const here = centerPx(state, id);
      if (!here) return 'notTameable';
      const home = { x: ai.home.x / SUBPX, y: ai.home.y / SUBPX };
      return Math.hypot(here.x - home.x, here.y - home.y) <= T.mole.burrowPx ? null : 'notBurrow';
    }
    case 'highClear': {
      const p = getComp(state.entities, who, 'pos');
      if ((p ? weatherAt(state, p.x, p.y) : currentWeather(state)) !== 'clear') return 'notClear';
      return onHighSpot(state, who) ? null : 'notHigh';
    }
    case 'phase':
      return c.phases.includes(phase) ? null : c.why;
    case 'weather': {
      const p = getComp(state.entities, who, 'pos');
      const w = p ? weatherAt(state, p.x, p.y) : currentWeather(state);
      return c.weathers.includes(w) ? null : c.why;
    }
    case 'lowTide':
      return tideState(state.worldTick) === 'low' ? null : 'notLowTide';
    case 'den': {
      const here = centerPx(state, id);
      if (!here) return 'notTameable';
      const home = { x: ai.home.x / SUBPX, y: ai.home.y / SUBPX };
      if (Math.hypot(here.x - home.x, here.y - home.y) > T.denPx) return 'notDen';
      return kinNear(state, here, c.mother) ? 'motherNear' : null;
    }
  }
}

/** True when a living creature of `kind` stands within `motherPx` of `at`. */
function kinNear(state: SimState, at: { x: number; y: number }, kind: string): boolean {
  for (const [other, oai] of state.entities.comps.ai.entries()) {
    if (oai?.creature !== kind || !isAlive(state.entities, other)) continue;
    const o = centerPx(state, other);
    if (o && Math.hypot(o.x - at.x, o.y - at.y) <= T.motherPx) return true;
  }
  return false;
}

/** The tameable creature in front of the hand, one that `item` is the favorite food of. */
export function tameTarget(state: SimState, who: EntityId, item: string): EntityId | null {
  const a = getComp(state.entities, who, 'avatar');
  const f = getComp(state.entities, who, 'fighter');
  if (!a || !f || f.state !== 'idle' || !centerPx(state, who)) return null;
  const id = nearestInArc(state, who, dirStep(a.facing), T.reachPx, 128);
  const ai = id === null ? undefined : getComp(state.entities, id, 'ai');
  return id !== null && ai && TAMEABLES[ai.creature]?.food === item ? id : null;
}

/** Holds out the food in bag slot `slot`. Starts the sweep. False if nothing in reach will take it. */
export function beginTame(state: SimState, who: EntityId, slot: number): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const stack = inv?.slots[slot];
  if (!inv || !stack || state.tameTry) return false;
  const id = tameTarget(state, who, stack.item);
  const ai = id === null ? undefined : getComp(state.entities, id, 'ai');
  if (id === null || !ai) return false;
  const why = tameBlock(state, who, id);
  if (why) {
    emit(state.events, { type: 'tameDenied', who, kind: ai.creature, why });
    return false;
  }
  state.tameTry = { who, id, item: stack.item, start: state.tick };
  // It stays put and watches the hand.
  ai.calmUntil = state.worldTick + T.sweep.lapseTicks;
  ai.target = null;
  ai.state = 'idle';
  emit(state.events, { type: 'tameStarted', who, id, kind: ai.creature });
  return true;
}

/** Where the sweep is, 0 to 1, out and back. 0.5 is the middle. */
export function sweepAt(state: SimState): number | null {
  const t = state.tameTry;
  if (!t) return null;
  const S = T.sweep.sweepTicks;
  const x = (state.tick - t.start) % (2 * S);
  return x < S ? x / S : (2 * S - x) / S;
}

/** True when a press at the sweep position lands. */
export const lands = (pos: number): boolean => Math.abs(pos - 0.5) * 100 <= T.sweep.windowPct / 2;

function nameFor(state: SimState): string {
  const used = new Set(state.taming.owned.map((c) => c.name));
  const first = (state.taming.next - 1) % COMPANION_NAMES.length;
  for (let i = 0; i < COMPANION_NAMES.length; i++) {
    const n = COMPANION_NAMES[(first + i) % COMPANION_NAMES.length] as string;
    if (!used.has(n)) return n;
  }
  return `${COMPANION_NAMES[first] as string} ${state.taming.next}`;
}

/** The press. Lands the try or lets the creature go. */
export function pressTame(state: SimState, who: EntityId): void {
  const t = state.tameTry;
  if (!t || t.who !== who) return;
  const pos = sweepAt(state) ?? 0;
  state.tameTry = undefined;
  const inv = getComp(state.entities, who, 'inventory');
  const ai = getComp(state.entities, t.id, 'ai');
  if (!inv || !ai || !isAlive(state.entities, t.id)) return;
  const kind = ai.creature;
  const def = TAMEABLES[kind];
  // The hand is held out for the whole sweep: the condition must still stand when it lands.
  const why = tameBlock(state, who, t.id);
  if (!def || why) {
    emit(state.events, { type: 'tameDenied', who, kind, why: why ?? 'notTameable' });
    return;
  }
  // The food is eaten whether or not the try lands.
  const slot = inv.slots.findIndex((s) => s?.item === t.item);
  if (slot < 0) return;
  const stack = inv.slots[slot]!;
  stack.qty--;
  if (stack.qty === 0) inv.slots[slot] = null;
  if (!lands(pos)) {
    const soft = pointsOf(state, who, 'skill.taming') >= T.softVoiceRank;
    if (!soft) {
      // It runs and notices nothing for a while. It never turns on the hand that fed it.
      ai.target = who;
      ai.provoked = false;
      ai.state = 'flee';
      ai.t = 0;
      ai.calmUntil = state.worldTick + T.fleeTicks;
    }
    emit(state.events, { type: 'tameFailed', who, id: t.id, kind, fled: !soft });
    return;
  }
  const need = def.cond.kind === 'burrow' ? T.mole.feeds : 1;
  ai.tameFeeds = (ai.tameFeeds ?? 0) + 1;
  if (ai.tameFeeds < need) {
    ai.calmUntil = state.worldTick + T.fleeTicks;
    emit(state.events, { type: 'tameFed', who, id: t.id, kind, fed: ai.tameFeeds, need });
    return;
  }
  const tm = state.taming;
  const c: Companion = {
    id: tm.next++,
    kind,
    name: nameFor(state),
    goodDays: 0,
    role: def.roles[0] as CompanionRole,
    countedDay: -1,
  };
  tm.owned.push(c);
  const mine = getComp(state.entities, who, 'fighter');
  if (mine?.lock === t.id) mine.lock = null;
  destroy(state.entities, t.id);
  emit(state.events, { type: 'tamed', who, kind, companion: c.id });
}

/** A try that ran past its sweep with no press lapses: nothing is spent. */
function lapse(state: SimState): void {
  const t = state.tameTry;
  if (!t) return;
  const gone = !isAlive(state.entities, t.id);
  if (gone || state.tick - t.start >= T.sweep.lapseTicks) state.tameTry = undefined;
}

/** Notes the player hurting a creature, for the hare's condition. */
function noteHurt(state: SimState): void {
  const me = findAvatar(state);
  if (me === null) return;
  for (const e of state.events.list) {
    if (e.type !== 'damageDealt' || e.src !== me) continue;
    const kind = getComp(state.entities, e.dst, 'combatant')?.kind;
    if (kind && TAMEABLES[kind]) state.taming.hurt[kind] = dayIndex(state.worldTick);
  }
}

// ------------------------------------------------------------ companions

export type CompanionOp = 'out' | 'away' | 'name' | 'role' | 'mount' | 'dismount' | 'second';

/** Applies one companion action by the player. Returns false if it did nothing. */
export function companionCommand(
  state: SimState,
  who: EntityId,
  c: { op: CompanionOp; id?: number; name?: string; role?: CompanionRole },
): boolean {
  if (findAvatar(state) !== who) return false;
  const tm = state.taming;
  // A carrier's pack is shed only when empty, so a change that would lose items is refused whole.
  const snap = structuredClone({ owned: tm.owned, active: tm.active, mounted: tm.mounted });
  if (!runCompanion(state, who, c)) return false;
  if (!syncPack(state, who)) {
    tm.owned = snap.owned;
    tm.active = snap.active;
    tm.mounted = snap.mounted;
    emit(state.events, { type: 'tameDenied', who, kind: '', why: 'packFull' });
    return false;
  }
  return true;
}

/**
 * Grows or sheds the Bag to match the carrying companion that is out. Growing always works.
 * Shedding takes only the empty slots at the end and returns false, changing nothing, if one holds an item.
 */
export function syncPack(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return true;
  const tm = state.taming;
  const want = carrySlots(state);
  if (want > tm.pack) {
    for (let i = tm.pack; i < want; i++) inv.slots.push(null);
    tm.pack = want;
  } else if (want < tm.pack) {
    const drop = tm.pack - want;
    if (inv.slots.slice(inv.slots.length - drop).some((s) => s !== null)) return false;
    inv.slots.length -= drop;
    tm.pack = want;
  }
  return true;
}

function runCompanion(
  state: SimState,
  who: EntityId,
  c: { op: CompanionOp; id?: number; name?: string; role?: CompanionRole },
): boolean {
  const tm = state.taming;
  const f = getComp(state.entities, who, 'fighter');
  if (c.op === 'dismount') return setMounted(state, who, false);
  if (c.op === 'mount') {
    const a = activeCompanion(state);
    return (
      !!a &&
      TAMEABLES[a.kind]?.mount === true &&
      f?.state === 'idle' &&
      setMounted(state, who, true)
    );
  }
  if (c.op === 'away') {
    if (tm.active < 0) return false;
    setMounted(state, who, false);
    emit(state.events, { type: 'companionOut', who, companion: tm.active, out: false });
    tm.active = -1;
    return true;
  }
  const target = tm.owned.find((o) => o.id === c.id);
  if (!target) return false;
  // Two at Heel (POW-M9-10B): a second one comes along, or stays behind again.
  if (c.op === 'second') {
    if (tm.second === target.id) {
      delete tm.second;
      return true;
    }
    const at = state.automation.workers.find((x) => x.companion === target.id);
    if (tm.active === target.id || at || !mastered(state, who, 'skill.taming')) {
      emit(state.events, { type: 'tameDenied', who, kind: target.kind, why: 'atWork' });
      return false;
    }
    tm.second = target.id;
    return true;
  }
  if (c.op === 'out') {
    if (tm.active === target.id) return false;
    if (tm.second === target.id) delete tm.second;
    // One body: a companion on a Routine stays at it, and one only signed up for work leaves the
    // list of workers to come along (POW-M8-29).
    const au = state.automation;
    const w = au.workers.find((x) => x.companion === target.id);
    if (w && au.routines.some((r) => r.worker === w.id)) {
      emit(state.events, { type: 'tameDenied', who, kind: target.kind, why: 'atWork' });
      return false;
    }
    if (w) au.workers = au.workers.filter((x) => x !== w);
    if (tm.active >= 0) {
      setMounted(state, who, false);
      emit(state.events, { type: 'companionOut', who, companion: tm.active, out: false });
    }
    tm.active = target.id;
    emit(state.events, { type: 'companionOut', who, companion: target.id, out: true });
    return true;
  }
  if (c.op === 'name') {
    const n = c.name?.trim() ?? '';
    if (!validCompanionName(n)) return false;
    target.name = n;
    return true;
  }
  if (c.op === 'role') {
    if (!c.role || !TAMEABLES[target.kind]?.roles.includes(c.role)) return false;
    if (target.role === c.role) return false;
    if (tm.mounted && tm.active === target.id) setMounted(state, who, false);
    target.role = c.role;
    return true;
  }
  return false;
}

function setMounted(state: SimState, who: EntityId, on: boolean): boolean {
  const tm = state.taming;
  const c = activeCompanion(state);
  if (tm.mounted === on) return false;
  if (on && !(c && c.role === 'ride')) return false;
  tm.mounted = on;
  if (c) emit(state.events, { type: 'mounted', who, companion: c.id, on });
  return true;
}

/** The context button on your own companion: mount it, or get down. True if it did either. */
export function interactCompanion(state: SimState, who: EntityId): boolean {
  if (state.taming.mounted) {
    // A climbing mount in front of a ledge it can take: the press is for the ledge (POW-M8-09 part C).
    if (ridingClimber(state) && climbLedgeAhead(state, who)) return false;
    return companionCommand(state, who, { op: 'dismount' });
  }
  const t = contextTarget(state, who);
  const c = activeCompanion(state);
  if (t === null || t !== companionBody(state) || !c || c.role !== 'ride') return false;
  return companionCommand(state, who, { op: 'mount' });
}

/** True when the thing in front of the hand is a ledge a climbing mount takes. */
function climbLedgeAhead(state: SimState, who: EntityId): boolean {
  const t = contextTarget(state, who);
  const f = t === null ? undefined : getComp(state.entities, t, 'fixture');
  return f !== undefined && FIXTURES[f.kind]?.climb?.mount === true;
}

/** Hearts of the companion that is out, 0 to 5. */
export const heartsOfCompanion = (c: Companion): number => bondHearts(c.goodDays);

/** Competence, 0 to 1, a companion adds to the party scale (`partyScale.ts`). */
export function companionCompetence(state: SimState): number {
  const c = activeCompanion(state);
  return c ? (T.competence[heartsOfCompanion(c)] ?? 0) : 0;
}

const rtOf = (state: SimState): CompanionRt | undefined => state.companionRt;

/** The body of the companion that is out, if it stands in the world now. */
export function companionBody(state: SimState): EntityId | null {
  const rt = rtOf(state);
  return rt && isAlive(state.entities, rt.ent) ? rt.ent : null;
}

/** The sprite of the White Fawn's Moss Deer (POW-M8-10). */
export const WHITE_DEER_SPRITE = 'creature.moss_deer_white';

/**
 * Once the White Fawn is done, the first Moss Deer the player owns (the lowest id, so it is the
 * same deer every day) is white. Nothing is saved for it: the Singular's flag says it all.
 */
export function companionSprite(state: SimState, c: Companion): string {
  const base = findCreature(c.kind)?.sprite ?? c.kind;
  if (c.kind !== 'creature.moss_deer') return base;
  const me = findAvatar(state);
  const flags = me === null ? undefined : getComp(state.entities, me, 'journal')?.flags;
  if (!flags?.includes(WHITE_FAWN_FLAG)) return base;
  const first = state.taming.owned.find((o) => o.kind === 'creature.moss_deer');
  return first?.id === c.id ? WHITE_DEER_SPRITE : base;
}

/** Every body to draw: the sprite and the entity. For the renderer. */
export function companionDrawList(state: SimState): { id: EntityId; sprite: string }[] {
  const rt = rtOf(state);
  const c = activeCompanion(state);
  const out: { id: EntityId; sprite: string }[] = [];
  if (rt && c && isAlive(state.entities, rt.ent))
    out.push({ id: rt.ent, sprite: companionSprite(state, c) });
  const second = secondCompanion(state);
  const sr = state.secondRt;
  if (sr && second && isAlive(state.entities, sr.ent))
    out.push({ id: sr.ent, sprite: companionSprite(state, second) });
  return out;
}

function spawnBody(state: SimState, c: Companion, at: { x: number; y: number }): EntityId {
  const def = findCreature(c.kind)!;
  const k = (T.strengthPct[heartsOfCompanion(c)] ?? 100) / 100;
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x: px(at.x), y: px(at.y) });
  setComp(state.entities, id, 'vel', { x: 0, y: 0 });
  setComp(state.entities, id, 'body', { w: px(def.bodyW), h: px(def.bodyH), solid: false });
  const hp = Math.max(1, Math.round(def.hp * k));
  setComp(state.entities, id, 'pools', {
    hp,
    hpMax: hp,
    sta: 1000,
    staMax: 1000,
    foc: 1000,
    focMax: 1000,
    lastCombat: state.tick,
    lastSpend: state.tick,
  });
  setComp(state.entities, id, 'fighter', newFighter(0));
  setComp(state.entities, id, 'combatant', {
    weapon: 'claws',
    power: Math.max(1, Math.round(def.power * k)),
    defense: Math.round(def.defense * k),
    skillRank: 0,
    name: c.name,
    kind: def.id,
    tier: def.tier,
  });
  setComp(state.entities, id, 'stagger', { cur: 0, max: def.staggerMax, lastHit: -1000 });
  setComp(state.entities, id, 'interactable', { kind: `companion:${c.id}` });
  return id;
}

function standUp(state: SimState, id: EntityId): void {
  const f = getComp(state.entities, id, 'fighter');
  const pools = getComp(state.entities, id, 'pools');
  if (!f || !pools) return;
  f.state = 'idle';
  f.t = 0;
  f.deadT = 0;
  f.atk = null;
  f.invuln = 0;
  pools.hp = Math.max(1, Math.round((pools.hpMax * T.revive.pct) / 100));
}

/** The companion's fight: nearest foe the player has locked, or any creature near the player. */
function foeFor(state: SimState, me: EntityId, here: { x: number; y: number }): EntityId | null {
  const lock = getComp(state.entities, me, 'fighter')?.lock ?? null;
  if (lock !== null && isAlive(state.entities, lock)) return lock;
  let best: EntityId | null = null;
  let bestD: number = T.fight.fightPx;
  for (const id of foes(state, 0)) {
    if (!getComp(state.entities, id, 'ai')) continue;
    const c = centerPx(state, id);
    if (!c) continue;
    const d = Math.hypot(c.x - here.x, c.y - here.y);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  }
  return best;
}

function stepTo(state: SimState, id: EntityId, g: { x: number; y: number }, run: boolean): void {
  const here = centerPx(state, id);
  if (!here) return;
  const dx = g.x - here.x;
  const dy = g.y - here.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= 2) return;
  const speed = run ? 1000 : 640;
  const step = Math.min(speed, dist * SUBPX);
  nudge(state, id, Math.round((dx / dist) * step), Math.round((dy / dist) * step));
}

/** A fight role: stand where the stance says, and strike with the creature's own attack. */
function fight(state: SimState, c: Companion, rt: CompanionRt, me: EntityId): void {
  const id = rt.ent;
  const f = getComp(state.entities, id, 'fighter');
  const def = TAMEABLES[c.kind];
  const cdef = findCreature(c.kind);
  const here = centerPx(state, id);
  const mp = centerPx(state, me);
  if (!f || !def || !cdef || !here || !mp || f.state !== 'idle') return;
  const foe = foeFor(state, me, mp);
  const tp = foe === null ? null : centerPx(state, foe);
  for (let i = 0; i < rt.cooldowns.length; i++) if ((rt.cooldowns[i] ?? 0) > 0) rt.cooldowns[i]!--;
  if (foe === null || !tp) {
    const d = Math.hypot(mp.x - here.x, mp.y - here.y);
    if (d > T.fight.followPx) stepTo(state, id, mp, d > 64);
    return;
  }
  rt.fightAt = state.tick;
  // Vanguard stands between the player and the foe, Striker comes from the side.
  const dx = tp.x - mp.x;
  const dy = tp.y - mp.y;
  const l = Math.hypot(dx, dy) || 1;
  const spot =
    def.stance === 'vanguard'
      ? { x: mp.x + (dx / l) * 24, y: mp.y + (dy / l) * 24 }
      : { x: tp.x + (-dy / l) * 18, y: tp.y + (dx / l) * 18 };
  const d = Math.hypot(tp.x - here.x, tp.y - here.y);
  const pick = cdef.attacks.findIndex(
    (a, i) => (rt.cooldowns[i] ?? 0) <= 0 && d <= a.range + T.fight.reachPad,
  );
  if (pick >= 0 && state.tick >= rt.nextSwing) {
    const a = cdef.attacks[pick]!;
    if (startAttack(state, id, a.attack, tp)) {
      rt.cooldowns[pick] = a.cooldown + (ATTACKS[a.attack]?.recover ?? 0);
      rt.nextSwing = state.tick + T.fight.swingGapTicks;
    }
    return;
  }
  stepTo(state, id, spot, true);
}

/** What it points at: the nearest secret chest within range, once per area per day. */
function sniff(state: SimState, c: Companion, rt: CompanionRt, me: EntityId): void {
  if (state.region !== 'dawnmeadow' || rt.point) return;
  const mt = tileOf(state, me);
  if (!mt) return;
  const day = dayIndex(state.worldTick);
  const area = `${Math.floor(mt.x / 32)},${Math.floor(mt.y / 32)}`;
  if (state.taming.sniffed[area] === day) return;
  const range = T.sniff.rangePx / TILE;
  let best: { x: number; y: number; id: string } | null = null;
  let bestD = range;
  for (const s of secretList()) {
    const d = Math.hypot(s.chest.x - mt.x, s.chest.y - mt.y);
    if (d <= bestD) {
      bestD = d;
      best = { x: s.chest.x, y: s.chest.y, id: s.id };
    }
  }
  if (!best) return;
  state.taming.sniffed[area] = day;
  rt.point = { x: best.x, y: best.y, what: best.id, until: state.worldTick + 600 };
  emit(state.events, {
    type: 'sniffed',
    who: me,
    companion: c.id,
    x: best.x,
    y: best.y,
    what: best.id,
  });
}

/** The second companion that comes along, or null (Two at Heel). */
export function secondCompanion(state: SimState): Companion | null {
  const id = state.taming.second;
  return id === undefined ? null : (state.taming.owned.find((c) => c.id === id) ?? null);
}

/** Stands a companion `dx`, `dy` px from the player's middle, or where the player is if that is in a wall. */
function putBeside(state: SimState, id: EntityId, mp: Vec, dx: number, dy: number): void {
  const pos = getComp(state.entities, id, 'pos');
  const body = getComp(state.entities, id, 'body');
  if (!pos || !body) return;
  const at = { x: px(mp.x + dx), y: px(mp.y + dy) };
  const to = clearOfWalls(
    state,
    inRock(state, at, body) ? { x: px(mp.x), y: px(mp.y + 4) } : at,
    body,
  );
  pos.x = to.x;
  pos.y = to.y;
}

/** Its body: it follows, takes no blow and strikes none, and is never saved. */
function secondAtHeel(state: SimState, me: EntityId | null): void {
  const c = me !== null && mastered(state, me, 'skill.taming') ? secondCompanion(state) : null;
  const rt = state.secondRt;
  if (rt && (!c || rt.cid !== c.id || !isAlive(state.entities, rt.ent))) {
    if (isAlive(state.entities, rt.ent)) destroy(state.entities, rt.ent);
    state.secondRt = undefined;
  }
  const mp = me === null ? null : centerPx(state, me);
  if (!c || !mp) return;
  if (!state.secondRt) {
    const def = findCreature(c.kind);
    if (!def) return;
    const id = spawn(state.entities);
    setComp(state.entities, id, 'pos', { x: px(mp.x - 16), y: px(mp.y + 12) });
    setComp(state.entities, id, 'vel', { x: 0, y: 0 });
    setComp(state.entities, id, 'body', { w: px(def.bodyW), h: px(def.bodyH), solid: false });
    setComp(state.entities, id, 'interactable', { kind: 'companion:second' });
    putBeside(state, id, mp, -16, 12);
    state.secondRt = { ent: id, cid: c.id };
  }
  const id = state.secondRt!.ent;
  const here = centerPx(state, id);
  const pos = getComp(state.entities, id, 'pos');
  if (!here || !pos) return;
  const d = Math.hypot(mp.x - here.x, mp.y - here.y);
  if (d > T.fight.catchUpPx) {
    putBeside(state, id, mp, -16, 12);
  } else if (d > T.fight.followPx + 14) stepTo(state, id, mp, d > 72);
}

/** Runs each tick: the sweep, the hurt memory, and the companion's body and work. */
export function tamingSystem(state: SimState): void {
  lapse(state);
  noteHurt(state);
  const me = findAvatar(state);
  secondAtHeel(state, me);
  const c = activeCompanion(state);
  let rt = rtOf(state);
  // The body follows the record: made when one is out, removed when none is.
  if (rt && (!c || rt.cid !== c.id || !isAlive(state.entities, rt.ent))) {
    if (isAlive(state.entities, rt.ent)) destroy(state.entities, rt.ent);
    rt = state.companionRt = undefined;
  }
  if (me === null || !c) return;
  const mp = centerPx(state, me);
  if (!mp) return;
  const today = dayIndex(state.worldTick);
  if (c.countedDay !== today) {
    c.countedDay = today;
    const before = heartsOfCompanion(c);
    c.goodDays++;
    const after = heartsOfCompanion(c);
    if (after > before)
      emit(state.events, { type: 'companionBond', who: me, companion: c.id, hearts: after });
  }
  if (!rt) {
    const def = findCreature(c.kind);
    if (!def) return;
    const ent = spawnBody(state, c, { x: mp.x + 14, y: mp.y + 10 });
    putBeside(state, ent, mp, 14, 10);
    rt = state.companionRt = {
      ent,
      cid: c.id,
      nextSwing: 0,
      cooldowns: def.attacks.map(() => 0),
      downAt: -1,
      fightAt: -1000,
    };
  }
  const f = getComp(state.entities, rt.ent, 'fighter');
  const pos = getComp(state.entities, rt.ent, 'pos');
  const here = centerPx(state, rt.ent);
  if (!f || !pos || !here) return;
  if (rt.point && state.worldTick >= rt.point.until) delete rt.point;
  // A rider carries it: the body sits under the rider and takes no part.
  if (state.taming.mounted) {
    pos.x = px(mp.x);
    pos.y = px(mp.y + 2);
    return;
  }
  if (f.state === 'dead') {
    if (rt.downAt < 0) {
      rt.downAt = state.tick;
      emit(state.events, { type: 'companionDown', id: rt.ent, companion: c.id });
    }
    // Up once the fight is over, or at once when left far behind.
    const quiet = state.tick - Math.max(rt.fightAt, rt.downAt) >= T.revive.ticks;
    if (quiet || Math.hypot(mp.x - here.x, mp.y - here.y) > T.fight.catchUpPx) {
      standUp(state, rt.ent);
      rt.downAt = -1;
      emit(state.events, { type: 'companionUp', id: rt.ent, companion: c.id });
    }
    return;
  }
  if (Math.hypot(mp.x - here.x, mp.y - here.y) > T.fight.catchUpPx) {
    putBeside(state, rt.ent, mp, 14, 10);
    return;
  }
  if (c.role === 'fight') fight(state, c, rt, me);
  else {
    const d = Math.hypot(mp.x - here.x, mp.y - here.y);
    if (d > T.fight.followPx) stepTo(state, rt.ent, mp, d > 64);
    if (c.role === 'sniff') sniff(state, c, rt, me);
  }
}

/**
 * Extra yield at a node the player worked, from a gather companion standing near it. The roll is on
 * the loot stream so a replay matches. Returns 0 or 1.
 */
export function gatherBonus(
  state: SimState,
  node: EntityId,
  tag: string,
  roll: (pct: number) => boolean,
): number {
  const helps = (x: Companion | null): x is Companion =>
    x?.role === 'gather' && TAMEABLES[x.kind]?.gathers?.includes(tag) === true;
  const first = activeCompanion(state);
  // The second at heel lends a hand when the first does not (Two at Heel).
  const c = helps(first) ? first : state.secondRt ? secondCompanion(state) : null;
  if (!helps(c)) return 0;
  const body = c === first ? companionBody(state) : (state.secondRt?.ent ?? null);
  const at = centerPx(state, node);
  const mine = body === null ? null : centerPx(state, body);
  if (!at || !mine || Math.hypot(at.x - mine.x, at.y - mine.y) > T.gather.nearPx) return 0;
  const pct = heartsOfCompanion(c) >= 3 ? T.gather.hearts3Pct : T.gather.chancePct;
  return roll(pct) ? 1 : 0;
}
