import { T75 } from '../content/balance/techniques75';
import { T100 } from '../content/balance/techniques100';
import { crowned, mastered } from './combat/knowledge';
import { HUSBANDRY as H } from '../content/balance/husbandry';
import { recordManual } from './automation/rate';
import { TIME } from '../content/balance/time';
import { ANIMAL_BY_ID, ANIMAL_NAMES, eats, type AnimalDef } from '../content/husbandry/animals';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, query, type EntityId } from './kernel/entities';
import { SUBPX } from './kernel/fixed';
import { tileAhead } from './farming';
import { emit } from './kernel/events';
import { countItem, give, removeItem } from './items';
import { spendCoin } from './ledger';
import { pointsOf } from './skills';
import type { SimState } from './state';
import { validName, type Animal, type Pen } from './penState';
import { DAY_MINUTES, dayIndex } from './time';
import { hash01 } from './travelers/dice';

export {
  newHusbandry,
  newPen,
  normalHusbandry,
  validName,
  type Animal,
  type HusbandryState,
  type Pen,
  type ReadyGood,
} from './penState';

/**
 * Husbandry (POW-M6-03, design/05, design/13 section 3). Two leased pens at the reeve's field, one
 * kind of animal each, up to four animals a pen. Animals eat from the troughs once an in-game day,
 * give a good on a day they ate, and bond on good days.
 *
 * Everything runs on the world clock by one rule: a pen is settled one whole in-game day at a time
 * (`settlePen`), whenever it is read or used. A day's outcome depends only on the pen as it stood
 * and the day's index, so an offline gap and tick-by-tick stepping give the same pen.
 *
 * Never destroys: neglect lowers mood (never below `mood.floor`) and output, and nothing else. An
 * animal never dies, sickens or leaves. A lapsed lease pauses the pen with everything in place.
 * Pure: no clock, no `Math.random`.
 */

export type PenOp = 'feed' | 'water' | 'clean' | 'collect' | 'pet' | 'brush' | 'name';

/** Ticks in one in-game day, and in one lease week. */
const DAY_TICKS = DAY_MINUTES * TIME.ticksPerMinute;
export const PEN_WEEK_TICKS = DAY_TICKS * H.lease.weekDays;
/** World tick at which day 0 begins (tick 0 is part way into day 0). */
const DAY0 = -TIME.startMinute * TIME.ticksPerMinute;
const TILE = 16;
/** A pen's inside, from its fixture's tile: where its animals stand and the context button reaches. */
export const PEN_W = 5;
export const PEN_H = 4;

/** The world tick day `d` begins. */
export const dayStart = (d: number): number => DAY0 + d * DAY_TICKS;

/** The share of a whole good an animal at this mood gives, in percent (13 section 3). */
export function moodFactorPct(mood: number): number {
  const f = H.moodFactorFloorPct;
  const m = Math.max(0, Math.min(H.mood.full, mood));
  return f + Math.floor(((100 - f) * m) / H.mood.full);
}

/** Hearts 0 to 5 from good days. */
export function heartsOf(a: Animal): number {
  return H.bondDays.filter((d) => a.goodDays >= d).length;
}

/** In-game days one good takes for this animal at its hearts. */
function everyDays(def: AnimalDef, hearts: number): number {
  return def.bonus.kind === 'rate' && hearts >= H.bonusHearts ? def.bonus.everyDays : def.everyDays;
}

/** Progress one fed day adds, in `unit`s: the whole good spread over its days, times the mood. */
export function dayProgress(def: AnimalDef, mood: number, hearts: number): number {
  return Math.floor((H.unit * moodFactorPct(mood)) / 100 / everyDays(def, hearts));
}

/** Animal-days a trough holds for this pen. */
export function troughCap(p: Pen): number {
  return H.troughDays * Math.max(1, p.animals.length);
}

/** Goods waiting in the pen, counted. */
const readyCount = (p: Pen): number => p.ready.reduce((n, g) => n + g.n, 0);

function addReady(p: Pen, item: string, q: number, n: number): void {
  const g = p.ready.find((x) => x.item === item && x.q === q);
  if (g) g.n += n;
  else p.ready.push({ item, q, n });
}

/** True while the lease covers the pen. */
export const penLeased = (state: SimState, p: Pen): boolean => state.worldTick < p.paidUntil;

/** Whether the avatar has the Gentle Hand passive (Husbandry 15). */
export const gentleHand = (state: SimState, who: EntityId): boolean =>
  pointsOf(state, who, 'skill.husbandry') >= H.gentleHandAt;

/**
 * One whole in-game day `d` for pen `k`, in order: each animal eats a day of feed and water if
 * both are there, a fed animal makes progress toward its good (and its bond bonus) and gains mood,
 * an unfed one loses mood, and every animal's mood falls a little. Mood never goes below the floor.
 */
function penDay(state: SimState, k: number, p: Pen, d: number, decay: number): void {
  const M = H.mood;
  const cap =
    H.readyDays * 2 * p.animals.reduce((n, a) => n + (ANIMAL_BY_ID[a.kind]?.batch ?? 1), 0);
  p.animals.forEach((a, slot) => {
    const def = ANIMAL_BY_ID[a.kind];
    if (!def) return;
    const hearts = heartsOf(a);
    const ate = p.feed >= 1 && p.water >= 1;
    if (ate) {
      p.feed--;
      p.water--;
      a.fedAt = dayStart(d + 1) - 1;
      if (a.mood >= M.full) a.goodDays++;
      a.progress = Math.min(H.unit, a.progress + dayProgress(def, a.mood, hearts));
      if (a.progress >= H.unit && readyCount(p) < cap) {
        a.progress -= H.unit;
        const bonus = hearts >= H.bonusHearts ? def.bonus : null;
        addReady(p, def.good, bonus?.kind === 'quality' ? bonus.q : 0, def.batch);
        if (
          bonus?.kind === 'extra' &&
          hash01(state.seed, k * 8 + slot, 6303, d) * 100 < bonus.chancePct
        )
          addReady(p, bonus.item, 0, def.batch);
      }
      a.mood = Math.min(M.max, a.mood + M.fedDay);
    } else a.mood = Math.max(Math.min(a.mood, M.floor), a.mood - M.unfedDay);
    a.mood = Math.max(Math.min(a.mood, M.floor), a.mood - decay);
  });
}

/**
 * Settles every whole in-game day of pen `k` that has ended by `now` and was not settled yet. A
 * day counts only if the lease covered all of it; a day outside the lease passes with no change.
 */
export function settlePen(state: SimState, who: EntityId, k: number, now = state.worldTick): void {
  const p = state.husbandry.pens[k];
  if (!p) return;
  const last = dayIndex(now) - 1;
  if (p.day < 0 || p.animals.length === 0) {
    p.day = Math.max(p.day, last);
    return;
  }
  // Gentle Hand halves what mood loses in a day, and Kettle On halves it again (POW-M9-10 part C).
  const kept = crowned(state, who, 'skill.husbandry') ? T100.husbandry.fallPct / 100 : 1;
  const decay = Math.floor((H.mood.decay / (gentleHand(state, who) ? 2 : 1)) * kept);
  for (let d = p.day + 1; d <= last; d++)
    if (dayStart(d + 1) <= p.paidUntil) penDay(state, k, p, d, decay);
  p.day = Math.max(p.day, last);
}

/** Settles every pen. */
export function settlePens(state: SimState, who: EntityId): void {
  state.husbandry.pens.forEach((_, k) => settlePen(state, who, k));
}

const fail = (state: SimState, who: EntityId, pen: number, why: string): false => {
  emit(state.events, { type: 'penRefused', who, pen, why });
  return false;
};

const sameDay = (a: number, b: number): boolean => a >= 0 && dayIndex(a) === dayIndex(b);

/** The kinds the player keeps now, in any pen. */
export function kindsKept(state: SimState): string[] {
  return [...new Set(state.husbandry.pens.flatMap((p) => (p.animals.length ? [p.kind!] : [])))];
}

/**
 * The pen a new animal of `kind` goes to: a leased pen of that kind with room, else an empty
 * leased pen if the player may keep another kind. -1 with the reason if none.
 */
export function penFor(state: SimState, kind: string): { pen: number; why?: string } {
  const pens = state.husbandry.pens;
  const same = pens.findIndex(
    (p) => penLeased(state, p) && p.kind === kind && p.animals.length < H.perPen,
  );
  if (same >= 0) return { pen: same };
  if (pens.some((p) => p.kind === kind && p.animals.length >= H.perPen && penLeased(state, p)))
    return { pen: -1, why: 'full' };
  const kept = kindsKept(state);
  if (!kept.includes(kind) && kept.length >= H.kinds) return { pen: -1, why: 'kinds' };
  const empty = pens.findIndex((p) => penLeased(state, p) && p.animals.length === 0);
  if (empty >= 0) return { pen: empty };
  return { pen: -1, why: pens.some((p) => penLeased(state, p)) ? 'nopen' : 'lease' };
}

/** Buys one animal of `kind` into the pen `penFor` picks, paid now. */
export function buyAnimal(state: SimState, who: EntityId, kind: string): boolean {
  const def = ANIMAL_BY_ID[kind];
  const av = getComp(state.entities, who, 'avatar');
  if (!def || !av) return false;
  const { pen, why } = penFor(state, kind);
  if (pen < 0) return fail(state, who, pen, why ?? 'nopen');
  if (av.coin < def.price) return fail(state, who, pen, 'coin');
  settlePen(state, who, pen);
  const p = state.husbandry.pens[pen]!;
  spendCoin(state, who, def.price, 'animal');
  if (p.animals.length === 0) p.kind = kind;
  const n = Math.floor(
    hash01(state.seed, pen * 8 + p.animals.length, 6301, state.worldTick) * ANIMAL_NAMES.length,
  );
  p.animals.push({
    kind,
    name: ANIMAL_NAMES[n] ?? 'Clover',
    mood: H.mood.start,
    // Good Name (POW-M9-10B): it has heard of you.
    goodDays: mastered(state, who, 'skill.husbandry')
      ? (H.bondDays[T75.goodNameHearts - 1] ?? 0)
      : 0,
    progress: 0,
    fedAt: -1,
    pettedAt: -1,
    brushedAt: -1,
  });
  if (p.day < 0) p.day = dayIndex(state.worldTick) - 1;
  emit(state.events, { type: 'animalBought', who, pen, kind });
  return true;
}

/** Leases the first `pens` pens for `weeks` more weeks each, from now or from when each runs out. */
export function leasePens(state: SimState, who: EntityId, pens: number, weeks: number): boolean {
  const a = getComp(state.entities, who, 'avatar');
  if (!a || !Number.isInteger(pens) || !Number.isInteger(weeks)) return false;
  if (pens < 1 || pens > H.pens || weeks < 1 || weeks > H.lease.maxWeeks) return false;
  const cost = pens * weeks * H.lease.weekly;
  if (a.coin < cost) return false;
  spendCoin(state, who, cost, 'lease');
  for (let i = 0; i < pens; i++) {
    const p = state.husbandry.pens[i];
    if (!p) continue;
    // Days up to the old end count; the gap of a lapsed lease does not.
    settlePen(state, who, i);
    p.paidUntil = Math.max(p.paidUntil, state.worldTick) + weeks * PEN_WEEK_TICKS;
  }
  emit(state.events, { type: 'pensLeased', who, pens, weeks, coin: cost });
  return true;
}

const tended = (
  state: SimState,
  who: EntityId,
  pen: number,
  op: Exclude<PenOp, 'name'>,
  kind: string,
  slot = -1,
): true => {
  emit(state.events, { type: 'tended', who, pen, op, kind, slot });
  return true;
};

/** Fills the feed trough from the bag with what the pen's kind eats, up to its size. */
export function feed(state: SimState, who: EntityId, k: number): boolean {
  const p = state.husbandry.pens[k];
  const inv = getComp(state.entities, who, 'inventory');
  if (!p || !inv || !p.kind || p.animals.length === 0) return false;
  if (!penLeased(state, p)) return fail(state, who, k, 'lease');
  settlePen(state, who, k);
  let room = troughCap(p) - p.feed;
  if (room <= 0) return fail(state, who, k, 'troughFull');
  let put = 0;
  for (const st of inv.slots) {
    if (room <= 0) break;
    if (!st || !eats(p.kind, st.item)) continue;
    const n = Math.min(room, countItem(inv, st.item));
    if (n > 0 && removeItem(inv, st.item, n)) {
      put += n;
      room -= n;
    }
  }
  if (put === 0) return fail(state, who, k, 'nofeed');
  p.feed += put;
  return tended(state, who, k, 'feed', p.kind);
}

/** Fills the water trough with one pour of the watering can. */
export function waterPen(state: SimState, who: EntityId, k: number): boolean {
  const p = state.husbandry.pens[k];
  const inv = getComp(state.entities, who, 'inventory');
  if (!p || !inv || !p.kind || p.animals.length === 0) return false;
  if (!penLeased(state, p)) return fail(state, who, k, 'lease');
  if (countItem(inv, 'item.watering_can') < 1) return fail(state, who, k, 'can');
  if (state.farm.water <= 0) return fail(state, who, k, 'empty');
  settlePen(state, who, k);
  if (p.water >= troughCap(p)) return fail(state, who, k, 'troughFull');
  p.water = troughCap(p);
  state.farm.water--;
  return tended(state, who, k, 'water', p.kind);
}

/** Cleans the pen, once an in-game day: every animal in it is a little happier, and there is manure. */
export function clean(state: SimState, who: EntityId, k: number): boolean {
  const p = state.husbandry.pens[k];
  if (!p || !p.kind || p.animals.length === 0) return false;
  if (!penLeased(state, p)) return fail(state, who, k, 'lease');
  if (sameDay(p.cleanedAt, state.worldTick)) return fail(state, who, k, 'clean');
  settlePen(state, who, k);
  p.cleanedAt = state.worldTick;
  for (const a of p.animals) a.mood = Math.min(H.mood.max, a.mood + H.mood.clean);
  state.ledger.penCleans = (state.ledger.penCleans ?? 0) + 1;
  give(state, who, 'item.manure', H.manurePerClean, 'animal');
  return tended(state, who, k, 'clean', p.kind);
}

/** Pets or brushes one animal, each once an in-game day. */
export function touch(
  state: SimState,
  who: EntityId,
  k: number,
  slot: number,
  op: 'pet' | 'brush',
): boolean {
  const p = state.husbandry.pens[k];
  const a = p?.animals[slot];
  if (!p || !a) return false;
  if (!penLeased(state, p)) return fail(state, who, k, 'lease');
  const at = op === 'pet' ? a.pettedAt : a.brushedAt;
  if (sameDay(at, state.worldTick)) return fail(state, who, k, op);
  settlePen(state, who, k);
  a.mood = Math.min(H.mood.max, a.mood + (op === 'pet' ? H.mood.pet : H.mood.brush));
  if (op === 'pet') a.pettedAt = state.worldTick;
  else a.brushedAt = state.worldTick;
  return tended(state, who, k, op, a.kind, slot);
}

/** Takes every good waiting in the pen into the bag. A lapsed lease does not stop it: they are the player's. */
export function collect(state: SimState, who: EntityId, k: number): boolean {
  const p = state.husbandry.pens[k];
  if (!p) return false;
  settlePen(state, who, k);
  if (readyCount(p) === 0) return fail(state, who, k, 'nothing');
  const l = state.ledger;
  for (const g of p.ready) {
    give(state, who, g.item, g.n, 'animal', g.q ? { q: g.q as 1 } : {});
    l.animalGoods = (l.animalGoods ?? 0) + g.n;
  }
  const n = readyCount(p);
  recordManual(state, who, 'pens', { units: n });
  p.ready = [];
  const hearts = Math.max(0, ...p.animals.map(heartsOf));
  emit(state.events, { type: 'goodsCollected', who, pen: k, kind: p.kind ?? '', qty: n, hearts });
  return tended(state, who, k, 'collect', p.kind ?? '');
}

/** Names one animal. */
export function rename(
  state: SimState,
  who: EntityId,
  k: number,
  slot: number,
  name: string,
): boolean {
  const a = state.husbandry.pens[k]?.animals[slot];
  if (!a || !validName(name.trim())) return false;
  a.name = name.trim();
  emit(state.events, { type: 'animalNamed', who, pen: k, slot });
  return true;
}

/** A pen command from the pen sheet. */
export function penCommand(
  state: SimState,
  who: EntityId,
  c: { op: PenOp; pen: number; slot?: number; name?: string },
): boolean {
  switch (c.op) {
    case 'feed':
      return feed(state, who, c.pen);
    case 'water':
      return waterPen(state, who, c.pen);
    case 'clean':
      return clean(state, who, c.pen);
    case 'collect':
      return collect(state, who, c.pen);
    case 'pet':
    case 'brush':
      return c.slot !== undefined && touch(state, who, c.pen, c.slot, c.op);
    case 'name':
      return (
        c.slot !== undefined && c.name !== undefined && rename(state, who, c.pen, c.slot, c.name)
      );
  }
}

/** The context button on a pen: collects waiting goods, or opens the pen sheet. */
export function usePen(state: SimState, who: EntityId, k: number): void {
  const p = state.husbandry.pens[k];
  if (!p) return;
  settlePen(state, who, k);
  if (readyCount(p) > 0 && collect(state, who, k)) return;
  emit(state.events, { type: 'penOpened', who, pen: k });
}

/**
 * The pen whose inside (`PEN_W` x `PEN_H` from its fixture's tile) or fence ring holds tile (tx, ty),
 * or -1. The fence counts, so a pen can be tended from outside it, facing in.
 */
export function penAtTile(state: SimState, tx: number, ty: number): number {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (def?.type !== 'pen' || def.pen === undefined) continue;
    const p = getComp(state.entities, id, 'pos')!;
    const x0 = Math.floor(p.x / SUBPX / TILE);
    const y0 = Math.floor(p.y / SUBPX / TILE) - 1;
    if (tx >= x0 - 1 && tx <= x0 + PEN_W && ty >= y0 - 1 && ty <= y0 + PEN_H) return def.pen;
  }
  return -1;
}

/** Goods waiting in pen `k` as of now, without changing the pen (for the sheet and the marks). */
export function readyNow(state: SimState, who: EntityId, k: number): number {
  const p = state.husbandry.pens[k];
  if (!p) return 0;
  const copy = structuredClone(state.husbandry.pens);
  const saved = state.husbandry.pens;
  state.husbandry.pens = copy;
  settlePen(state, who, k);
  const n = readyCount(copy[k]!);
  state.husbandry.pens = saved;
  return n;
}

/** The context button on a pen ahead, when nothing else is in front. True if it did something. */
export function interactPen(state: SimState, who: EntityId): boolean {
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  const t = tileAhead(state, who);
  if (!t) return false;
  const k = penAtTile(state, t.tx, t.ty);
  if (k < 0) return false;
  usePen(state, who, k);
  return true;
}
