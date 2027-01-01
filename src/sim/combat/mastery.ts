import { COMBAT as C } from '../../content/balance/combat';
import { T75 } from '../../content/balance/techniques75';
import { ATTACKS } from '../../content/combat/attacks';
import { TECHNIQUES, type TechniqueDef } from '../../content/combat/techniques';
import { findCreature } from '../../content/registry';
import { SKILLS } from '../../content/skills';
import { elementHitsWorld } from '../elements';
import { fightId } from '../fight';
import {
  destroy,
  getComp,
  isAlive,
  query,
  setComp,
  spawn,
  type EntityId,
} from '../kernel/entities';
import { emit } from '../kernel/events';
import { dirStep, px, SUBPX, type Vec } from '../kernel/fixed';
import { isPartyEnt } from '../party';
import { takeArrows, tierDamagePct } from '../quiver';
import type { SimState } from '../state';
import { applyStatus, clearStatus, hasStatus } from '../statuses';
import { isGreatFoe } from '../greatFoe';
import { loseTrack } from '../systems/ai';
import { spawnFixture } from '../systems/fixtures';
import { nudge } from '../systems/movement';
import {
  centerPx,
  dealDamage,
  foes,
  nearestInArc,
  newFighter,
  startAttack,
  type HitInfo,
} from './fighter';
import { inShape, len } from './geometry';
import { mastered } from './knowledge';
import { rankFor, spellPower } from './magic';
import type { MasteryRt } from './masteryMarks';
import { castsShadow, inHand, skystepLanding } from './masteryReady';

/**
 * The rank 75 techniques of a fight (POW-M9-10B, design/16 section 5): what each does when it goes
 * off, and what lasts. Whether one can go off at all is `masteryReady.ts`.
 */
const TILE = 16;
const rt = (state: SimState): MasteryRt => (state.mastery ??= {});

const near = (state: SimState, id: EntityId, at: Vec, r: number): boolean => {
  const c = centerPx(state, id);
  return !!c && len({ x: c.x - at.x, y: c.y - at.y }) <= r;
};

/** The caster's friends in a fight: party members and a tamed companion. */
function friends(state: SimState, who: EntityId): EntityId[] {
  const out: EntityId[] = [];
  for (const id of state.crowd?.ents.keys() ?? []) if (isPartyEnt(state, id)) out.push(id);
  const c = state.companionRt?.ent;
  if (c !== undefined && c !== who && isAlive(state.entities, c)) out.push(c);
  return out;
}

/** Where a circle is set: on the foe locked, on the nearest ahead, or `ahead` px in front. */
function spot(state: SimState, who: EntityId, ahead: number): Vec | null {
  const me = centerPx(state, who);
  const a = getComp(state.entities, who, 'avatar');
  const f = getComp(state.entities, who, 'fighter');
  if (!me || !a || !f) return null;
  const d = dirStep(a.facing);
  const foe = f.lock ?? nearestInArc(state, who, d, 160, 0);
  const at = foe === null ? null : centerPx(state, foe);
  return at ?? { x: me.x + d.x * ahead, y: me.y + d.y * ahead };
}

function cloudAt(
  state: SimState,
  who: EntityId,
  at: Vec,
  kind: string,
  radius: number,
  ticks: number,
  pct?: number,
): EntityId {
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x: Math.round(at.x * SUBPX), y: Math.round(at.y * SUBPX) });
  setComp(state.entities, id, 'cloud', {
    kind,
    until: state.tick + ticks,
    radius,
    src: who,
    ...(pct === undefined ? {} : { pct }),
  });
  return id;
}

/**
 * One hit of a technique by `who`, with its weapon's power. A spell has the rank of its school and
 * what worn gear adds, as every other spell does (POW-M9-18).
 */
function strike(
  state: SimState,
  who: EntityId,
  dst: EntityId,
  from: Vec,
  h: Partial<HitInfo> & { mult: number; tag: string },
): void {
  const cb = getComp(state.entities, who, 'combatant');
  if (!cb) return;
  const spell = SKILLS[`skill.${h.tag}`]?.family === 'magic';
  dealDamage(state, dst, {
    src: who,
    from,
    power: spell ? spellPower(state, who, cb.power) : cb.power,
    rank: rankFor(state, who, h.tag),
    stagger: 0,
    knock: 0,
    element: 100,
    heavy: false,
    ...h,
  });
}

// ---- The cast ----

function skystep(state: SimState, who: EntityId): void {
  const to = skystepLanding(state, who);
  const p = getComp(state.entities, who, 'pos');
  const f = getComp(state.entities, who, 'fighter');
  if (!to || !p || !f) return;
  const m = rt(state);
  const on = m.leap && m.leap.who === who && state.tick <= m.leap.until ? m.leap.n : 0;
  m.leap = {
    who,
    n: on >= T75.skystep.leaps ? 1 : on + 1,
    until: state.tick + T75.skystep.windowTicks,
  };
  p.x = to.x;
  p.y = to.y;
  f.invuln = Math.max(f.invuln, T75.skystep.iframes);
  emit(state.events, { type: 'vaulted', who });
}

/** Open Hand: the foe flies into the nearest other one, or a short way off with none near. */
function openHand(state: SimState, who: EntityId): void {
  const O = T75.openHand;
  const id = inHand(state, who);
  const me = centerPx(state, who);
  const at = id === null ? null : centerPx(state, id);
  if (id === null || !me || !at) return;
  const hit = { mult: O.mult, stagger: O.stagger, tag: 'unarmed' };
  if (isGreatFoe(state, id)) return strike(state, who, id, me, hit);
  let other: EntityId | null = null;
  let best: number = O.findPx;
  for (const o of foes(state, getComp(state.entities, who, 'fighter')?.team ?? 0)) {
    const c = o === id ? null : centerPx(state, o);
    const d = c ? len({ x: c.x - at.x, y: c.y - at.y }) : Infinity;
    if (d < best) {
      best = d;
      other = o;
    }
  }
  const to = other === null ? null : centerPx(state, other);
  const away = to
    ? { x: to.x - at.x, y: to.y - at.y }
    : { x: at.x - me.x || 0, y: at.y - me.y || (at.x === me.x ? 1 : 0) };
  const l = len(away) || 1;
  const dist = to ? Math.max(0, l - 8) : O.straightPx;
  strike(state, who, id, me, hit);
  if (isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead') {
    const per = (dist * SUBPX) / C.knockTicks;
    setComp(state.entities, id, 'knock', {
      x: Math.round((away.x / l) * per),
      y: Math.round((away.y / l) * per),
      ttl: C.knockTicks,
    });
    applyStatus(state, id, 'dazed', who, { ticks: O.dazedTicks });
  }
  if (other !== null) {
    strike(state, who, other, at, { ...hit, knock: 8 });
    applyStatus(state, other, 'dazed', who, { ticks: O.dazedTicks });
  }
}

/** Spring Tide puts out what burns round the caster: ground, people and whatever a splash quenches. */
function quench(state: SimState, who: EntityId): void {
  const me = centerPx(state, who);
  if (!me) return;
  const r = T75.tide.radius;
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (c?.kind === 'fire' && p && len({ x: p.x / SUBPX - me.x, y: p.y / SUBPX - me.y }) <= r)
      destroy(state.entities, id);
  }
  for (const id of [who, ...friends(state, who)])
    if (near(state, id, me, r)) clearStatus(state, id, 'burning');
  for (const [out, n] of [
    [0, 1],
    [r * 0.45, 6],
    [r * 0.9, 12],
  ] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      elementHitsWorld(state, 'tide', {
        x: me.x + Math.round(Math.cos(a) * out),
        y: me.y + Math.round(Math.sin(a) * out),
      });
    }
}

function standingStones(state: SimState, who: EntityId): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return;
  const m = rt(state);
  m.stones ??= [];
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    const x = p.x + dx * T75.stones.out * SUBPX;
    const y = p.y + dy * T75.stones.out * SUBPX;
    // One that would rise in a wall or on water does not.
    if (
      state.world &&
      state.world.solidAt(Math.floor(x / SUBPX / TILE), Math.floor((y / SUBPX - 1) / TILE)) !== 0
    )
      continue;
    const id = spawnFixture(state, 'fixture.standing_stone', 0, 0);
    const pos = getComp(state.entities, id, 'pos');
    const fx = getComp(state.entities, id, 'fixture');
    if (!pos || !fx) continue;
    pos.x = x;
    pos.y = y;
    fx.home = { ...pos };
    fx.temp = true;
    fx.until = state.worldTick + T75.stones.ticks;
    m.stones.push({ id, who });
  }
}

/** The shadow of the last common creature beaten: its body, its blows, and the caster's side. */
function borrowShadow(state: SimState, who: EntityId): void {
  const m = rt(state);
  const def = m.beaten ? findCreature(m.beaten) : undefined;
  const p = getComp(state.entities, who, 'pos');
  if (!def || !p) return;
  if (m.shadow) endShadow(state);
  const S = T75.shadow;
  const id = spawn(state.entities);
  const hp = Math.max(1, Math.round((def.hp * S.hpPct) / 100));
  setComp(state.entities, id, 'pos', { x: p.x + px(12), y: p.y + px(4) });
  setComp(state.entities, id, 'vel', { x: 0, y: 0 });
  setComp(state.entities, id, 'body', { w: px(def.bodyW), h: px(def.bodyH), solid: false });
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
    power: Math.max(1, Math.round((def.power * S.powerPct) / 100)),
    defense: def.defense,
    skillRank: rankFor(state, who, 'hexing'),
    name: def.id,
    kind: def.id,
    tier: def.tier,
  });
  setComp(state.entities, id, 'stagger', { cur: 0, max: def.staggerMax, lastHit: -1000 });
  // Session only, as a companion's body is: a save never holds it, and it crosses with the avatar.
  setComp(state.entities, id, 'interactable', { kind: SHADOW_KIND });
  m.shadow = {
    ent: id,
    kind: def.id,
    who,
    until: state.tick + S.ticks,
    nextSwing: 0,
    cooldowns: def.attacks.map(() => 0),
  };
}

export const SHADOW_KIND = 'companion:shadow';

function endShadow(state: SimState): void {
  const s = state.mastery?.shadow;
  if (!s) return;
  if (isAlive(state.entities, s.ent)) destroy(state.entities, s.ent);
  delete state.mastery!.shadow;
}

/** Starts a rank 75 technique. Its cost is paid. */
function castMastery(state: SimState, who: EntityId, t: TechniqueDef): void {
  for (const e of t.effects ?? []) {
    if (e.kind === 'skystep') skystep(state, who);
    else if (e.kind === 'openHand') openHand(state, who);
    else if (e.kind === 'springTide') quench(state, who);
    else if (e.kind === 'standingStones') standingStones(state, who);
    else if (e.kind === 'borrowedShadow') borrowShadow(state, who);
    else if (e.kind === 'arrowfall') {
      const A = T75.arrowfall;
      const at = spot(state, who, A.ahead);
      const got = takeArrows(state, who, A.arrows);
      // Fewer arrows, a lighter rain.
      if (at && got.taken > 0)
        cloudAt(
          state,
          who,
          at,
          'arrowfall',
          A.radius,
          A.ticks,
          Math.floor((tierDamagePct(got.tier) * got.taken) / A.arrows),
        );
    } else if (e.kind === 'gatehouse') {
      const me = centerPx(state, who);
      const a = getComp(state.entities, who, 'avatar');
      const G = T75.gatehouse;
      if (!me || !a) continue;
      const d = dirStep(a.facing);
      cloudAt(
        state,
        who,
        { x: me.x + d.x * G.ahead, y: me.y + d.y * G.ahead },
        'gatehouse',
        G.radius,
        G.ticks,
      );
    } else if (e.kind === 'fallingStar') {
      const at = spot(state, who, T75.star.ahead);
      if (at) cloudAt(state, who, at, 'star', T75.star.radius, T75.star.fallTicks);
    } else if (e.kind === 'secondBreath') {
      const me = centerPx(state, who);
      for (const id of [who, ...friends(state, who)])
        if (id === who || (me && near(state, id, me, T75.breath.radius)))
          applyStatus(state, id, 'second_breath', who);
    } else if (e.kind === 'vanish') {
      rt(state).vanished = fightId(state, who);
      applyStatus(state, who, 'hidden', who, { ticks: T75.vanish.ticks });
      for (const id of query(state.entities, 'ai', 'pos'))
        if (getComp(state.entities, id, 'ai')?.target === who) loseTrack(state, id);
    }
  }
}

// ---- What lasts ----

function leaveDouble(state: SimState, who: EntityId): void {
  const m = rt(state);
  const A = T75.afterimage;
  const me = centerPx(state, who);
  if (!me || state.tick < (m.doubleRest ?? 0)) return;
  const ids = query(state.entities, 'ai', 'pos').filter(
    (id) =>
      getComp(state.entities, id, 'ai')?.target === who &&
      !isGreatFoe(state, id) &&
      near(state, id, me, A.radius),
  );
  if (ids.length === 0) return;
  m.doubleRest = state.tick + A.restTicks;
  m.double = { x: me.x, y: me.y, until: state.tick + A.ticks, from: who, ids };
  cloudAt(state, who, me, 'double', 10, A.ticks);
}

/** A stone that a blow reaches bursts over the foes of whoever raised it. */
function stones(state: SimState): void {
  const m = state.mastery;
  if (!m?.stones?.length) return;
  const S = T75.stones;
  const blows: { at: Vec; aim: Vec; shape: (typeof ATTACKS)[string]['shape'] }[] = [];
  for (const id of query(state.entities, 'fighter', 'pos')) {
    const f = getComp(state.entities, id, 'fighter');
    const def = f?.state === 'attack' && f.atk ? ATTACKS[f.atk] : undefined;
    const at = centerPx(state, id);
    // On its first active tick: a swing breaks what it reaches once.
    if (def && at && f && f.t === def.windup && !(def.shape.kind === 'line' && !def.shape.reach))
      blows.push({ at, aim: f.aim, shape: def.shape });
  }
  m.stones = m.stones.filter((s) => {
    const p = isAlive(state.entities, s.id) ? getComp(state.entities, s.id, 'pos') : undefined;
    if (!p) return false;
    const at = { x: p.x / SUBPX, y: p.y / SUBPX - 6 };
    if (!blows.some((b) => inShape(b.shape, b.aim, { x: at.x - b.at.x, y: at.y - b.at.y }, 6)))
      return true;
    destroy(state.entities, s.id);
    emit(state.events, { type: 'mastery', who: s.who, what: 'stone', ...at });
    for (const foe of foes(state, 0))
      if (near(state, foe, at, S.radius))
        strike(state, s.who, foe, at, {
          mult: S.mult,
          stagger: S.stagger,
          knock: S.knock,
          tag: 'stone',
          elem: 'stone',
        });
    return false;
  });
}

function shadow(state: SimState): void {
  const s = state.mastery?.shadow;
  if (!s) return;
  const f = getComp(state.entities, s.ent, 'fighter');
  const def = findCreature(s.kind);
  const mine = centerPx(state, s.who);
  const here = centerPx(state, s.ent);
  if (!f || !def || !mine || !here || f.state === 'dead' || state.tick >= s.until)
    return endShadow(state);
  for (let i = 0; i < s.cooldowns.length; i++) if ((s.cooldowns[i] ?? 0) > 0) s.cooldowns[i]!--;
  if (f.state !== 'idle') return;
  // Too far behind (a door, a leap): it is where its caster is again.
  if (len({ x: mine.x - here.x, y: mine.y - here.y }) > 220) {
    const p = getComp(state.entities, s.ent, 'pos')!;
    const q = getComp(state.entities, s.who, 'pos')!;
    p.x = q.x;
    p.y = q.y;
    return;
  }
  let foe = getComp(state.entities, s.who, 'fighter')?.lock ?? null;
  if (foe === null) {
    let best: number = T75.shadow.fightPx;
    for (const id of foes(state, 0)) {
      const c = getComp(state.entities, id, 'ai') ? centerPx(state, id) : null;
      const d = c ? len({ x: c.x - mine.x, y: c.y - mine.y }) : Infinity;
      if (d < best) {
        best = d;
        foe = id;
      }
    }
  }
  const at = foe === null ? null : centerPx(state, foe);
  const d = at ? len({ x: at.x - here.x, y: at.y - here.y }) : Infinity;
  const pick = def.attacks.findIndex(
    (a, i) => (a.phase ?? 0) === 0 && (s.cooldowns[i] ?? 0) <= 0 && d <= a.range + 4,
  );
  if (at && pick >= 0 && state.tick >= s.nextSwing) {
    const a = def.attacks[pick]!;
    if (startAttack(state, s.ent, a.attack, at)) {
      s.cooldowns[pick] = a.cooldown;
      s.nextSwing = state.tick + 24;
    }
    return;
  }
  const to = at ?? mine;
  const gap = len({ x: to.x - here.x, y: to.y - here.y });
  if (gap <= (at ? 14 : 26)) return;
  const step = Math.min(900, gap * SUBPX);
  nudge(
    state,
    s.ent,
    Math.round(((to.x - here.x) / gap) * step),
    Math.round(((to.y - here.y) / gap) * step),
  );
}

/** Thousand Cuts: the next cut follows by itself while Stamina lasts and a foe is near. */
function thousandCuts(state: SimState, who: EntityId): void {
  if (!hasStatus(state, who, 'cutting')) return;
  const f = getComp(state.entities, who, 'fighter');
  const pools = getComp(state.entities, who, 'pools');
  const id = 'technique.blades_thousand_cuts';
  if (!f || !pools) return;
  if (f.state === 'attack' && f.atk === id) return;
  const me = centerPx(state, who);
  let foe: EntityId | null = null;
  if (f.state === 'idle' && me && pools.sta >= T75.thousand.perCut) {
    const reach = T75.thousand.reachPx;
    foe =
      f.lock !== null && near(state, f.lock, me, reach)
        ? f.lock
        : nearestInArc(state, who, f.aim, reach, -256);
  }
  const at = foe === null ? null : centerPx(state, foe);
  if (!at || !startAttack(state, who, id, at, id)) return void clearStatus(state, who, 'cutting');
  pools.sta -= T75.thousand.perCut;
  pools.lastSpend = state.tick;
}

/** Hold the Line: the blow goes back to whoever struck it, twice over from a charge. */
function turnBack(
  state: SimState,
  e: { who: number; src: number; power: number; mult: number; charge: boolean },
): void {
  const H = T75.hold;
  const me = centerPx(state, e.who);
  const cb = getComp(state.entities, e.who, 'combatant');
  if (!me || !cb || !isAlive(state.entities, e.src)) return;
  const own = Math.floor((e.power * e.mult) / 100);
  const mine = Math.floor((cb.power * H.mult) / 100);
  dealDamage(state, e.src, {
    src: e.who,
    from: me,
    power: Math.max(own, mine),
    rank: cb.skillRank,
    mult: e.charge ? H.chargePct : 100,
    stagger: H.stagger * (e.charge ? 2 : 1),
    knock: 20,
    element: 100,
    heavy: true,
    tag: 'polearms',
  });
}

/** What the clouds of the band do: arrows coming down, a star landing. */
function clouds(state: SimState): void {
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (!c || !p) continue;
    const at = { x: p.x / SUBPX, y: p.y / SUBPX };
    if (c.kind === 'arrowfall') {
      const A = T75.arrowfall;
      if ((c.until - state.tick) % A.every !== 0) continue;
      for (const foe of foes(state, 0))
        if (near(state, foe, at, c.radius + 4))
          strike(state, c.src, foe, at, {
            mult: Math.floor((A.mult * (c.pct ?? 100)) / 100),
            stagger: 6,
            knock: 1,
            tag: 'archery',
          });
    } else if (c.kind === 'star' && c.until === state.tick + 1) {
      const S = T75.star;
      emit(state.events, { type: 'mastery', who: c.src, what: 'star', ...at });
      for (const foe of foes(state, 0))
        if (near(state, foe, at, S.radius + 4))
          strike(state, c.src, foe, at, {
            mult: S.mult,
            stagger: S.stagger,
            knock: S.knock,
            heavy: true,
            tag: 'ember',
            elem: 'ember',
            applies: true,
          });
      elementHitsWorld(state, 'ember', at);
      cloudAt(state, c.src, at, 'fire', S.radius - 10, S.fireTicks);
    }
  }
}

/** The Whole Room ends: the lift, longer for every Traveler who joined in. */
function wholeRoom(state: SimState, who: EntityId): void {
  const R = T75.room;
  const me = centerPx(state, who);
  if (!me) return;
  const party = new Set(friends(state, who));
  let joined = 0;
  for (const id of state.crowd?.ents.keys() ?? [])
    if (!party.has(id) && near(state, id, me, R.radius)) joined++;
  const ticks = R.ticks + Math.min(joined, R.maxTravelers) * R.perTraveler;
  for (const id of [who, ...party])
    if (id === who || near(state, id, me, R.radius))
      applyStatus(state, id, 'encore', who, { ticks });
}

/** Runs after everything that lands a blow this tick, and before statuses run out. */
export function masterySystem(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (!e) continue;
    if (e.type === 'techniqueUsed') {
      const t = TECHNIQUES[e.technique];
      if (t?.band === 75) castMastery(state, e.who, t);
    } else if (e.type === 'dodgeStarted') {
      if (getComp(state.entities, e.id, 'avatar') && mastered(state, e.id, 'skill.evasion'))
        leaveDouble(state, e.id);
    } else if (e.type === 'damageDealt') {
      if (e.src !== e.dst && hasStatus(state, e.dst, 'cutting') && e.amount > 0)
        clearStatus(state, e.dst, 'cutting');
    } else if (e.type === 'turned') turnBack(state, e);
    else if (e.type === 'killed') {
      if (
        getComp(state.entities, e.src, 'avatar') &&
        !isGreatFoe(state, e.dst) &&
        castsShadow(e.kind)
      )
        rt(state).beaten = e.kind;
    } else if (e.type === 'perform' && e.technique === 'technique.performance_whole_room')
      wholeRoom(state, e.who);
  }
  for (const who of query(state.entities, 'avatar', 'fighter')) {
    thousandCuts(state, who);
    // The point is planted: a step lifts it.
    const v = getComp(state.entities, who, 'vel');
    if (v && (v.x !== 0 || v.y !== 0) && hasStatus(state, who, 'planted'))
      clearStatus(state, who, 'planted');
  }
  clouds(state);
  stones(state);
  shadow(state);
  const d = state.mastery?.double;
  if (d && state.tick >= d.until) delete state.mastery!.double;
}
