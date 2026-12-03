import { FRIENDSHIP as F } from '../content/balance/people';
import { FRIEND_DEFS, type HelpKind } from '../content/people/friends';
import { SCENES } from '../content/people/scenes';
import { applyStatus } from './statuses';
import { STATUSES } from '../content/combat/statuses';
import { PEOPLE } from '../content/people';
import { countItem, learnRecipe, removeItem } from './items';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { DAY_TICKS, settle } from './farming';
import { gardenPlot, ownedHouse } from './housing';
import { dayIndex } from './time';
import { isFriend, tierNow } from './travelers/social';
import { identitiesOf } from './travelers/generate';
import { localMinute } from './travelers/schedule';
import { TIME } from '../content/balance/time';
import { near } from './trade';
import type { SimState } from './state';
import { FARMING as FM } from '../content/balance/farming';

/**
 * Friendship (POW-M6-09, design/13 section 7). Points per person with five hearts; gifts, talks,
 * finished requests and the festival add to them, nothing takes them away but a gift they dislike,
 * and they never decay. Heart events, unlocks, help and the partner are read from the points.
 * Pure: no clock, no `Math.random`, no DOM.
 */

/** The home a partner shares, and the day their routine last ran. */
export interface Partner {
  /** A person's NPC id, or `traveler:<slot>` for a Close Friend Traveler. */
  id: string;
  /** What they are called. */
  name: string;
  /** The in-game day the routine last ran. */
  routineDay: number;
  /** The in-game day they moved in. */
  since: number;
}

export interface FriendState {
  /** Points by person. */
  pts: Record<string, number>;
  /** The in-game day of the last talk and the last gift, by person. */
  talked: Record<string, number>;
  gifted: Record<string, number>;
  /** People the avatar has talked to. */
  met: string[];
  /** Heart events seen, by scene id. */
  seen: string[];
  /** Unlocks that have fired, as `<npc>@<heart>`. */
  fired: string[];
  /** The in-game day a person's help was last used, by person. */
  helped: Record<string, number>;
  /** The festival day points were last paid for, or -1. */
  fair: number;
  partner: Partner | null;
}

/** A save from before friendship, and a new game. */
export function newFriends(): FriendState {
  return {
    pts: {},
    talked: {},
    gifted: {},
    met: [],
    seen: [],
    fired: [],
    helped: {},
    fair: -1,
    partner: null,
  };
}

const rec = (v: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (v && typeof v === 'object')
    for (const [k, n] of Object.entries(v)) if (Number.isFinite(n)) out[k] = n as number;
  return out;
};
const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : [];

/** Fills in what a saved state lacks. */
export function normalFriends(raw: Partial<FriendState> | undefined): FriendState {
  const base = newFriends();
  if (!raw) return base;
  const p = raw.partner;
  return {
    pts: rec(raw.pts),
    talked: rec(raw.talked),
    gifted: rec(raw.gifted),
    met: list(raw.met),
    seen: list(raw.seen),
    fired: list(raw.fired),
    helped: rec(raw.helped),
    fair: Number.isFinite(raw.fair) ? (raw.fair as number) : -1,
    partner:
      p && typeof p.id === 'string'
        ? {
            id: p.id,
            name: typeof p.name === 'string' ? p.name : p.id,
            routineDay: Number.isFinite(p.routineDay) ? p.routineDay : -1,
            since: Number.isFinite(p.since) ? p.since : 0,
          }
        : null,
  };
}

/** Hearts from points: 0 to 5. */
export function heartsFor(pts: number): number {
  let h = 0;
  for (const t of F.hearts) if (pts >= t) h++;
  return h;
}

/** Hearts a person is at. */
export const heartsOf = (state: SimState, npc: string): number =>
  heartsFor(state.friends.pts[npc] ?? 0);

/** Points to the next heart, or null at five. */
export function nextHeartAt(state: SimState, npc: string): number | null {
  const h = heartsOf(state, npc);
  return F.hearts[h] ?? null;
}

const today = (state: SimState): number => dayIndex(state.worldTick);

/** How a gift lands: loved, liked, disliked, or neutral. */
export type GiftKind = 'loved' | 'liked' | 'neutral' | 'disliked';

export function giftKind(npc: string, item: string): GiftKind {
  const d = FRIEND_DEFS[npc];
  if (!d) return 'neutral';
  if (d.loved.includes(item)) return 'loved';
  if (d.liked.includes(item)) return 'liked';
  if (d.disliked.includes(item)) return 'disliked';
  return 'neutral';
}

/** Adds (or takes) points, and fires what the new hearts unlock. */
export function addPoints(state: SimState, who: EntityId, npc: string, n: number): void {
  if (!FRIEND_DEFS[npc]) return;
  const before = heartsOf(state, npc);
  const f = state.friends;
  f.pts[npc] = Math.max(0, (f.pts[npc] ?? 0) + n);
  const now = heartsOf(state, npc);
  if (now > before) {
    emit(state.events, { type: 'heartsUp', who, npc, hearts: now });
    fireUnlocks(state, who, npc);
  }
}

/** Fires each unlock the person's hearts have reached and that has not fired. */
function fireUnlocks(state: SimState, who: EntityId, npc: string): void {
  const d = FRIEND_DEFS[npc];
  if (!d) return;
  const h = heartsOf(state, npc);
  for (const level of [1, 3, 5] as const) {
    const key = `${npc}@${level}`;
    if (h < level || state.friends.fired.includes(key)) continue;
    state.friends.fired.push(key);
    if (level === 3 && d.recipe) learnRecipe(state, who, d.recipe);
    emit(state.events, { type: 'friendUnlock', who, npc, level });
  }
}

/** A talk with a person: once per in-game day adds points, and they count as met. */
export function onTalkTo(state: SimState, who: EntityId, npc: string): void {
  if (!FRIEND_DEFS[npc]) return;
  const f = state.friends;
  if (!f.met.includes(npc)) f.met.push(npc);
  if (f.talked[npc] === today(state)) return;
  f.talked[npc] = today(state);
  addPoints(state, who, npc, F.talk);
}

/** A request the person gave was finished. */
export function onRequestDone(state: SimState, who: EntityId, giver: string): void {
  addPoints(state, who, giver, F.request);
}

/** The festival (POW-M6-10 sends this): everyone who is here has a few points more, once per festival. */
export function onFestival(state: SimState, who: EntityId, day: number): void {
  if (state.friends.fair >= day) return;
  state.friends.fair = day;
  for (const npc of Object.keys(FRIEND_DEFS)) addPoints(state, who, npc, F.fair);
}

/** Why a gift cannot be given now, or null. */
export function whyNoGift(
  state: SimState,
  who: EntityId,
  npc: string,
  item: string,
): string | null {
  if (!FRIEND_DEFS[npc]) return 'person';
  if (!near(state, who, npc) && !atHome(state, npc)) return 'range';
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || countItem(inv, item) < F.giftQty) return 'bag';
  if (item === 'item.coin') return 'bag';
  if (state.friends.gifted[npc] === today(state)) return 'today';
  return null;
}

/** Gives a gift: one item leaves the Bag and the person answers in kind. */
export function giveGift(state: SimState, who: EntityId, npc: string, item: string): boolean {
  const why = whyNoGift(state, who, npc, item);
  if (why) {
    emit(state.events, { type: 'giftDenied', who, npc, reason: why });
    return false;
  }
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  removeItem(inv, item, F.giftQty);
  state.friends.gifted[npc] = today(state);
  if (!state.friends.met.includes(npc)) state.friends.met.push(npc);
  const kind = giftKind(npc, item);
  emit(state.events, { type: 'gifted', who, npc, item, kind });
  addPoints(state, who, npc, F.gift[kind]);
  return true;
}

// ---------------------------------------------------------------------------------------------
// Heart events

/** Scenes whose heart threshold is reached and that have not been seen. */
export function pendingScene(state: SimState, id: string): boolean {
  const s = SCENES[id];
  if (!s || state.friends.seen.includes(id)) return false;
  return heartsOf(state, s.npc) >= s.hearts && sceneOpen(state, s.npc, id);
}

/** A partner scene waits for the partner conditions: nobody else is the partner yet. */
function sceneOpen(state: SimState, npc: string, id: string): boolean {
  if (!SCENES[id]?.partner) return true;
  const d = FRIEND_DEFS[npc];
  return d?.partner === true && state.friends.partner === null;
}

/** Marks a heart event seen. */
export function seeScene(state: SimState, who: EntityId, id: string): void {
  const s = SCENES[id];
  if (!s || state.friends.seen.includes(id)) return;
  state.friends.seen.push(id);
  emit(state.events, { type: 'sceneSeen', who, npc: s.npc, scene: id });
}

// ---------------------------------------------------------------------------------------------
// Help (heart 5)

const periodDays = (kind: HelpKind): number => {
  if (kind === 'clerk') return F.helpDays.week;
  return F.helpDays.day;
};

/** True if the person's help is unlocked (five hearts). */
export const helpUnlocked = (state: SimState, npc: string): boolean =>
  FRIEND_DEFS[npc] !== undefined && heartsOf(state, npc) >= 5;

/** True if the person's help can be used now: unlocked and not used within its period. */
export function helpReady(state: SimState, npc: string): boolean {
  const d = FRIEND_DEFS[npc];
  if (!d || !helpUnlocked(state, npc)) return false;
  const last = state.friends.helped[npc];
  return last === undefined || today(state) - last >= periodDays(d.help.kind);
}

/** Spends the help for its period. */
export function useHelp(state: SimState, npc: string): void {
  state.friends.helped[npc] = today(state);
}

/**
 * Asks for the person's help. The services that wait on a different system (a free repair, a minded
 * stall, a cheaper shop, a free milling) are read there, with `helpReady`; the others act here.
 */
export function askHelp(state: SimState, who: EntityId, npc: string): boolean {
  const d = FRIEND_DEFS[npc];
  if (!d || !helpReady(state, npc) || (!near(state, who, npc) && !atHome(state, npc))) return false;
  if (d.help.kind === 'rested') {
    if (!applyStatus(state, who, 'rested', -1, { ticks: restedTicks() })) return false;
    useHelp(state, npc);
    emit(state.events, { type: 'helped', who, npc, kind: 'rested' });
    return true;
  }
  if (d.help.kind === 'clerk') {
    const sh = state.shop;
    if (!sh.license) {
      emit(state.events, { type: 'giftDenied', who, npc, reason: 'license' });
      return false;
    }
    sh.clerk = Math.max(sh.clerk, today(state));
    useHelp(state, npc);
    emit(state.events, { type: 'helped', who, npc, kind: 'clerk' });
    return true;
  }
  return false;
}

const restedTicks = (): number => Math.floor((STATUSES.rested.ticks * F.partner.restedPct) / 100);

/** The percent off a person's shop: heart 1, and a little more at heart 5 from the help. */
export function friendDiscountPct(state: SimState, npc: string): number {
  const h = heartsOf(state, npc);
  const d = FRIEND_DEFS[npc];
  if (!d) return 0;
  return (h >= 1 ? F.discountPct : 0) + (h >= 5 && d.help.kind === 'price' ? F.helpDiscountPct : 0);
}

/** The most a friend can take off, for the integrity bound. */
export const MAX_DISCOUNT_PCT = F.discountPct + F.helpDiscountPct;

/** True if the repair is free today: the person is at five hearts and has not mended for free today. */
export function freeRepair(state: SimState, npc: string): boolean {
  const d = FRIEND_DEFS[npc];
  return d?.help.kind === 'repair' && helpReady(state, npc);
}

// ---------------------------------------------------------------------------------------------
// The partner

/** True if a person is at home with the player: their partner, here in the house. */
export const atHome = (state: SimState, npc: string): boolean =>
  state.friends.partner?.id === npc && ownedHouse(state) > 0;

/** True if this person could become a partner now: flagged, five hearts, the scene seen. */
export function canBePartner(state: SimState, npc: string): boolean {
  const d = FRIEND_DEFS[npc];
  if (!d?.partner || state.friends.partner !== null) return false;
  return heartsOf(state, npc) >= 5;
}

/** Why a person cannot be asked to share a home now, or null. */
export function whyNoPartner(state: SimState, who: EntityId, npc: string): string | null {
  if (!canBePartner(state, npc)) return 'not';
  if (!near(state, who, npc)) return 'range';
  const scene = Object.values(SCENES).find((s) => s.npc === npc && s.partner);
  if (scene && !state.friends.seen.includes(scene.id)) return 'scene';
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || countItem(inv, F.token) < 1) return 'token';
  return null;
}

/**
 * Asks someone to share the home. With a house, the token is spent and they move in. Without one,
 * they say they would like a home together and wait: nothing is spent.
 */
export function askPartner(state: SimState, who: EntityId, npc: string): boolean {
  const why = whyNoPartner(state, who, npc);
  if (why) {
    emit(state.events, { type: 'giftDenied', who, npc, reason: why });
    return false;
  }
  if (ownedHouse(state) === 0) {
    emit(state.events, { type: 'partnerWaits', who, npc });
    return false;
  }
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return false;
  removeItem(inv, F.token, 1);
  state.friends.partner = {
    id: npc,
    name: npc,
    routineDay: today(state),
    since: today(state),
  };
  emit(state.events, { type: 'partnerMoved', who, npc });
  return true;
}

/**
 * A Close Friend Traveler (design/07, 13 section 7) asked to share the home. Travelers carry no
 * quests, so any who is a friend at the top regard tier is eligible. Same terms as a person.
 */
export function askTravelerPartner(state: SimState, who: EntityId, slot: number): boolean {
  const life = state.travelers[slot];
  const id = `traveler:${slot}`;
  const deny = (reason: string): boolean => {
    emit(state.events, { type: 'giftDenied', who, npc: id, reason });
    return false;
  };
  if (!life || state.friends.partner !== null) return deny('not');
  const now = state.clock ? localMinute(state.clock.nowMs, state.clock.tzOffsetMin) : life.lastSeen;
  if (!isFriend(life) || tierNow(life, now) < 3) return deny('not');
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || countItem(inv, F.token) < 1) return deny('token');
  if (ownedHouse(state) === 0) {
    emit(state.events, { type: 'partnerWaits', who, npc: id });
    return false;
  }
  removeItem(inv, F.token, 1);
  const name = identitiesOf(state.seed)[slot]?.handle ?? id;
  state.friends.partner = { id, name, routineDay: today(state), since: today(state) };
  emit(state.events, { type: 'partnerMoved', who, npc: id });
  return true;
}

/** Ends it kindly. Hearts and everything else stay as they are. */
export function endPartner(state: SimState, who: EntityId): boolean {
  const p = state.friends.partner;
  if (!p) return false;
  state.friends.partner = null;
  emit(state.events, { type: 'partnerParted', who, npc: p.id });
  return true;
}

/** The tick a day begins at (day 0 begins before tick 0, part way through the clock's cycle). */
const dayStart = (day: number): number => day * DAY_TICKS - TIME.startMinute * TIME.ticksPerMinute;

/**
 * Once a tick: the partner's routine, once per in-game day, from the dawn after they move in. They
 * water the kitchen garden (each missed day, so a long gap away still counts), and on the day the
 * player is here they give a morning gift (Rested for a while) and a few words. With no house
 * there is no routine: it never runs.
 */
export function partnerSystem(state: SimState): void {
  const p = state.friends.partner;
  if (!p || ownedHouse(state) === 0) return;
  const now = today(state);
  if (p.routineDay >= now) return;
  const from = Math.max(p.routineDay + 1, now - F.partner.catchUpDays);
  for (let day = from; day <= now; day++) waterGarden(state, ownedHouse(state), dayStart(day));
  p.routineDay = now;
  const who = query(state.entities, 'avatar', 'pos')[0];
  if (who === undefined) return;
  if (applyStatus(state, who, 'rested', -1, { ticks: restedTicks() }))
    emit(state.events, { type: 'partnerGift', who, npc: p.id });
  emit(state.events, { type: 'partnerSays', who, npc: p.id, line: now % 6 });
}

/** Waters both kitchen garden plots of the house, as of `at`. */
function waterGarden(state: SimState, house: number, at: number): void {
  for (let k = 0; k < FM.garden.perHouse; k++) {
    const p = state.farm.plots[gardenPlot(house, k)];
    if (!p || !p.crop || state.worldTick >= p.paidUntil) continue;
    settle(state, p, Math.min(at, state.worldTick));
    p.watered = at;
    p.wetFor = DAY_TICKS;
  }
}

/** Every person the player has the hearts page for: met, in a fixed order. */
export function metPeople(state: SimState): string[] {
  return Object.keys(PEOPLE).filter((n) => state.friends.met.includes(n));
}

/** A friendship command from the talk sheet. */
export function heartCommand(
  state: SimState,
  who: EntityId,
  c: {
    op: 'gift' | 'help' | 'ask' | 'part' | 'askTraveler';
    npc?: string;
    item?: string;
    slot?: number;
  },
): void {
  if (c.op === 'part') endPartner(state, who);
  else if (c.op === 'gift' && c.npc && c.item) giveGift(state, who, c.npc, c.item);
  else if (c.op === 'help' && c.npc) askHelp(state, who, c.npc);
  else if (c.op === 'ask' && c.npc) askPartner(state, who, c.npc);
  else if (c.op === 'askTraveler' && c.slot !== undefined) askTravelerPartner(state, who, c.slot);
}
