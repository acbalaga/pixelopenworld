import { findFriend, findPartnerGift, findPerson, peopleTable } from '../content/registry';
import { indexed, indexedRegion } from '../content/regionIndex';
/**
 * Friendship (POW-M6-09, design/13 section 7): five hearts for each named person, gifts, heart
 * events, unlocks, help at five hearts, and a partner who shares the house. Everything here runs
 * on the world clock (`worldTick`), reads no `Date` and no random: a day is a day whether the game
 * was open or not. The numbers are in `balance/people.ts`, the people and their likes in
 * `content/people`, the words in `content/people/friendship*`.
 */
import { FRIENDSHIP as F } from '../content/balance/people';
import { friendFlag, type HelpDef, type UnlockDef } from '../content/people/friendship';
import { ITEMS } from '../content/items';
import { TRIALS } from '../content/skills';
import { modPct, pathMods } from './mods';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { waterFree } from './farming';
import { countItem, give, learnRecipe, removeItem } from './items';
import type { SimState } from './state';
import { dayIndex } from './time';
import { near } from './trade';

/** The saved friendship record. */
export interface FriendState {
  /** Points by person (npc id). Never decay. */
  points: Record<string, number>;
  /** The in-game day of the last talk, gift, and request point, by person. */
  talked: Record<string, number>;
  gifted: Record<string, number>;
  asked: Record<string, number>;
  /** Unlocks that have fired, as `<npc>:<heart>`. Each fires once. */
  fired: string[];
  /** The in-game day a help was last claimed, by person. */
  helped: Record<string, number>;
  /** The partner's npc id, or null. */
  partner: string | null;
  /** The last in-game day the partner's routine was settled. */
  routineDay: number;
  /** The partner's gifts waiting to be collected. */
  basket: { item: string; qty: number }[];
}

export function newFriends(): FriendState {
  return {
    points: {},
    talked: {},
    gifted: {},
    asked: {},
    fired: [],
    helped: {},
    partner: null,
    routineDay: -1,
    basket: [],
  };
}

const rec = (v: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (v && typeof v === 'object')
    for (const [k, n] of Object.entries(v as Record<string, unknown>))
      if (indexed('npc', k) && typeof n === 'number' && Number.isFinite(n) && n >= 0)
        out[k] = Math.floor(n);
  return out;
};

/**
 * A loaded record, made safe: unknown people and bad numbers are dropped, nothing else is lost.
 * Known is known to the index, which has every region: only the packs of the region being played
 * are loaded, so going by those forgot everyone met elsewhere on each load (POW-M8-30).
 */
export function normalFriends(raw: Partial<FriendState> | undefined): FriendState {
  const f = newFriends();
  if (!raw) return f;
  f.points = rec(raw.points);
  f.talked = rec(raw.talked);
  f.gifted = rec(raw.gifted);
  f.asked = rec(raw.asked);
  f.helped = rec(raw.helped);
  if (Array.isArray(raw.fired))
    f.fired = raw.fired.filter((x): x is string => typeof x === 'string');
  if (typeof raw.partner === 'string' && indexed('npc', raw.partner)) {
    // Someone whose region is not loaded is taken at the save's word.
    const p = findPerson(raw.partner);
    if (!p || p.partner) f.partner = raw.partner;
  }
  if (typeof raw.routineDay === 'number' && Number.isFinite(raw.routineDay))
    f.routineDay = Math.floor(raw.routineDay);
  if (Array.isArray(raw.basket))
    f.basket = raw.basket
      .filter(
        (b) =>
          b && typeof b.item === 'string' && ITEMS[b.item] && Number.isInteger(b.qty) && b.qty > 0,
      )
      .slice(0, F.basketMax)
      .map((b) => ({ item: b.item, qty: b.qty }));
  return f;
}

/** Hearts for a number of points: how many thresholds it has reached, 0 to 5. */
export function heartsOfPoints(points: number): number {
  let n = 0;
  for (const t of F.heartAt) if (points >= t) n++;
  return n;
}

export const heartsOf = (state: SimState, npc: string): number =>
  heartsOfPoints(state.friends.points[npc] ?? 0);

const today = (state: SimState): number => dayIndex(state.worldTick);

/** How a person takes an item: loved, liked, disliked, or neutral. */
export function giftKind(npc: string, item: string): 'loved' | 'liked' | 'neutral' | 'disliked' {
  const p = findPerson(npc);
  if (!p) return 'neutral';
  if (p.loved.includes(item)) return 'loved';
  if (p.liked.includes(item)) return 'liked';
  if (p.disliked.includes(item)) return 'disliked';
  return 'neutral';
}

/** The unlock that fires when a person reaches `at` hearts, applied once. */
function fireUnlock(state: SimState, who: EntityId, npc: string, u: UnlockDef): void {
  const key = `${npc}:${u.at}`;
  if (state.friends.fired.includes(key)) return;
  state.friends.fired.push(key);
  const g = u.grant;
  if (g) {
    if ('recipe' in g) learnRecipe(state, who, g.recipe);
    else give(state, who, g.item, g.qty, 'dialogue');
  }
  emit(state.events, { type: 'friendUnlock', who, npc, at: u.at });
}

/**
 * Creature-keepers (POW-M8-09 part D): the people who give the Taming and Husbandry Trials, in every
 * region. Read from the Trial table, so a new region's keepers count without a list to keep.
 */
let KEEPERS: ReadonlySet<string> | null = null;
export function isKeeper(npc: string): boolean {
  KEEPERS ??= new Set(
    Object.values(TRIALS)
      .filter((t) => t.skill === 'skill.taming' || t.skill === 'skill.husbandry')
      .flatMap((t) => ('npc' in t.giver ? [t.giver.npc] : [])),
  );
  return KEEPERS.has(npc);
}

/** Adds points (a loss never takes a person under 0) and fires every unlock the new hearts reach. */
export function addPoints(state: SimState, who: EntityId, npc: string, n: number): void {
  if (!findPerson(npc) || n === 0) return;
  // Peacemaker: gains with creature-keepers doubled (POW-M8-09 part D). Losses are not.
  if (n > 0 && isKeeper(npc))
    n = Math.floor((n * (100 + modPct(pathMods(state, who), 'keeperFriendPct'))) / 100);
  // Open Hand: people warm to you faster.
  if (n > 0) n = Math.floor((n * (100 + modPct(pathMods(state, who), 'friendPct'))) / 100);
  const f = state.friends;
  const before = heartsOfPoints(f.points[npc] ?? 0);
  f.points[npc] = Math.max(0, (f.points[npc] ?? 0) + n);
  const after = heartsOfPoints(f.points[npc]!);
  if (after > before) emit(state.events, { type: 'heartsUp', who, npc, hearts: after });
  for (const u of findFriend(npc)?.unlocks ?? []) if (after >= u.at) fireUnlock(state, who, npc, u);
}

/** A talk: the first of the in-game day gives a few points. Called when a talk begins. */
export function friendTalk(state: SimState, who: EntityId, npc: string): void {
  if (!findPerson(npc)) return;
  const d = today(state);
  if (state.friends.talked[npc] === d) return;
  state.friends.talked[npc] = d;
  addPoints(state, who, npc, F.talk);
}

/** A finished request of theirs: points, at most once per in-game day per person. */
export function friendRequest(state: SimState, who: EntityId, npc: string): void {
  if (!findPerson(npc)) return;
  const d = today(state);
  if (state.friends.asked[npc] === d) return;
  state.friends.asked[npc] = d;
  addPoints(state, who, npc, F.request);
}

/** Showing up at the festival (POW-M6-10 calls this once per fair): points with everyone of its region. */
export function friendFair(state: SimState, who: EntityId): void {
  // The people of the region the fair is held in (POW-M8-03C): another region's people are not there.
  for (const npc of Object.keys(peopleTable()))
    if (indexedRegion('npc', npc) === state.region) addPoints(state, who, npc, F.fair);
}

/** Why a gift did not go. */
export type GiftDenied = 'range' | 'today' | 'item' | 'person';

/** Gives one of the bag slot's item. The person must be in talking range, once per person per day. */
export function giveGift(state: SimState, who: EntityId, npc: string, slot: number): void {
  const deny = (reason: GiftDenied): void =>
    void emit(state.events, { type: 'friendDenied', who, npc, reason });
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || !findPerson(npc)) return deny('person');
  if (!near(state, who, npc)) return deny('range');
  const d = today(state);
  if (state.friends.gifted[npc] === d) return deny('today');
  const st = inv.slots[slot];
  // A thing with no value is a keepsake or a quest item, never a gift.
  if (!st || (ITEMS[st.item]?.value ?? 0) <= 0) return deny('item');
  const kind = giftKind(npc, st.item);
  const item = st.item;
  st.qty -= 1;
  if (st.qty <= 0) inv.slots[slot] = null;
  state.friends.gifted[npc] = d;
  emit(state.events, { type: 'giftGiven', who, npc, item, kind });
  addPoints(state, who, npc, F.gift[kind]);
}

// ---- Prices and help ----

/** Percent off the shop of a person: 5 from their first heart, if the unlock says so. */
export function friendDiscountPct(state: SimState, npc: string): number {
  const u = findFriend(npc)?.unlocks.find((x) => x.discount);
  return u && heartsOf(state, npc) >= u.at ? F.discountPct : 0;
}

/** A price after the person's discount, never below 1. */
export function friendPrice(state: SimState, npc: string, price: number): number {
  const pct = friendDiscountPct(state, npc);
  return pct === 0 ? price : Math.max(1, Math.ceil((price * (100 - pct)) / 100));
}

/** The help a person offers once they are at five hearts, or undefined. */
export function helpOf(state: SimState, npc: string): HelpDef | undefined {
  const u = findFriend(npc)?.unlocks.find((x) => x.help);
  return u && heartsOf(state, npc) >= u.at ? u.help : undefined;
}

/** True if the person's help is free to claim now: their period since the last claim has passed. */
export function helpReady(state: SimState, npc: string): boolean {
  const h = helpOf(state, npc);
  if (!h) return false;
  const last = state.friends.helped[npc];
  return last === undefined || today(state) - last >= F.helpDays[h.every];
}

/** Claims an `item` or `clerk` help. A `repair` help is used where the repair is, see `takeFreeMend`. */
export function claimHelp(state: SimState, who: EntityId, npc: string): void {
  const deny = (reason: GiftDenied | 'already'): void =>
    void emit(state.events, { type: 'friendDenied', who, npc, reason });
  const h = helpOf(state, npc);
  if (!h || h.kind === 'repair') return deny('person');
  if (!near(state, who, npc)) return deny('range');
  if (!helpReady(state, npc)) return deny('already');
  const d = today(state);
  if (h.kind === 'clerk') {
    if (state.shop.clerk >= d) return deny('already');
    state.shop.clerk = d;
  } else give(state, who, h.item, h.qty, 'dialogue');
  state.friends.helped[npc] = d;
  emit(state.events, { type: 'helpGiven', who, npc });
}

/** The smith's free repair: true, and used up for the day, if a mend here is on the house. */
export function takeFreeMend(state: SimState, npc: string): boolean {
  const h = helpOf(state, npc);
  if (h?.kind !== 'repair' || !helpReady(state, npc)) return false;
  state.friends.helped[npc] = today(state);
  return true;
}

// ---- The partner ----

/**
 * Asks a person to move in, or ends it. An ask needs a person flagged `partner`, five hearts, the
 * partner scene seen, a house, no other partner and a hearth token in the bag, which it takes.
 * Ending loses nothing: the basket stays, the hearts stay.
 */
export function setPartner(
  state: SimState,
  who: EntityId,
  npc: string,
  op: 'ask' | 'end',
): boolean {
  const f = state.friends;
  if (op === 'end') {
    if (f.partner !== npc) return false;
    f.partner = null;
    emit(state.events, { type: 'partnerChanged', who, npc, partner: false });
    return true;
  }
  const j = getComp(state.entities, who, 'journal');
  const inv = getComp(state.entities, who, 'inventory');
  if (!findPerson(npc)?.partner || !j || !inv || f.partner) return false;
  if (heartsOf(state, npc) < F.partnerHearts) return false;
  if (!j.flags.includes(friendFlag(npc, 'pscene'))) return false;
  if (state.home.house === 0) return false;
  if (countItem(inv, F.hearthToken) < 1) return false;
  removeItem(inv, F.hearthToken, 1);
  f.partner = npc;
  f.routineDay = today(state);
  emit(state.events, { type: 'partnerChanged', who, npc, partner: true });
  return true;
}

/** Takes a waiting gift from the basket into the bag, or says the bag is full. */
export function collectBasket(state: SimState, who: EntityId): void {
  const f = state.friends;
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return;
  const left: typeof f.basket = [];
  for (const b of f.basket) {
    const before = countItem(inv, b.item);
    give(state, who, b.item, b.qty, 'dialogue');
    const got = countItem(inv, b.item) - before;
    if (got < b.qty) left.push({ item: b.item, qty: b.qty - got });
  }
  f.basket = left;
}

/**
 * The partner's routine, once per in-game day on the world clock: a morning gift in the basket and
 * the kitchen garden watered. Without a house nothing runs and no days are owed. A long gap settles
 * the days it spanned, up to a limit, and the garden is watered once for the latest of them.
 */
export function friendSystem(state: SimState): void {
  const f = state.friends;
  if (!f.partner) return;
  const d = today(state);
  if (f.routineDay >= d) return;
  if (state.home.house === 0) {
    f.routineDay = d;
    return;
  }
  const days = Math.min(d - f.routineDay, F.partnerCatchUpDays);
  const gift = findPartnerGift(f.partner);
  for (let i = 0; i < days && gift; i++) {
    const have = f.basket.find((b) => b.item === gift.item);
    if (have) have.qty += gift.qty;
    else if (f.basket.length < F.basketMax) f.basket.push({ ...gift });
  }
  for (const b of f.basket) b.qty = Math.min(b.qty, 99);
  waterFree(state, state.home.house);
  f.routineDay = d;
  emit(state.events, { type: 'partnerRoutine', npc: f.partner, days });
}
