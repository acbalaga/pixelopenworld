import { HOMESTEAD as HS, OUTPOST as OP } from '../../content/balance/housing';
import { CROPS } from '../../content/farming/crops';
import { ANIMAL_BY_ID } from '../../content/husbandry/animals';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { stoneKey } from '../../content/world/waystones';
import { stopAt } from '../automation/routine';
import { isRipe } from '../farming';
import { newPlot, soilStartOf } from '../farmState';
import type { FarClaim } from '../homesteadState';
import { placeHomestead, standsOn, totalCoin } from '../homestead';
import { penFor, settlePen } from '../husbandry';
import { emit } from '../kernel/events';
import { destroy, getComp, query, type EntityId } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import { earnCoin, spendCoin } from '../ledger';
import { newPen } from '../penState';
import { putBack } from '../putBack';
import { claimSite, type Site } from '../sites';
import type { ItemStack, SimState } from '../state';
import { feetTile } from '../tide';
import type { Chunk } from '../world/chunk';
import { chunkKeyOfTile } from '../world/deltas';
import { landAt } from '../world/far/place';
import { outpostIn, type Outpost } from '../world/far/outposts';
import { dematerialize } from '../world/stream';
import { clearChunk } from './clear';

/**
 * Claiming an outpost (POW-M11-06B, design/17, Outposts): its chunk is cleared, and it is built on as the
 * homestead is. A claim is made and given up standing on it. Giving one up brings back what was built and
 * what was kept there; the claim's own coin stays spent, and the land takes the place back.
 */

const claimOf = (state: SimState, id: string): FarClaim | undefined =>
  state.homestead.claims.find((c) => c.id === id);

/** The outpost whose chunk somebody stands in, if there is one. */
export function outpostHere(state: SimState, who: EntityId): Outpost | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p || state.region !== UNWRITTEN) return null;
  const t = feetTile(p);
  return outpostIn(Math.floor(t.x / 32), Math.floor(t.y / 32));
}

/** What the next claim costs, or null when as many are held as there can be. */
export const claimCoin = (state: SimState): number | null =>
  OP.claim[state.homestead.claims.length] ?? null;

/** Why the outpost somebody stands at cannot be claimed, or null. */
export function whyNotClaim(state: SimState, who: EntityId): string | null {
  const o = outpostHere(state, who);
  if (!o || claimOf(state, o.id)) return 'far';
  if (!state.map.waystones.includes(stoneKey(UNWRITTEN, o.id))) return 'broken';
  const coin = claimCoin(state);
  if (coin === null) return 'claims';
  return (getComp(state.entities, who, 'avatar')?.coin ?? 0) < coin ? 'coin' : null;
}

const deny = (state: SimState, who: EntityId, why: string): false => {
  emit(state.events, { type: 'homeDenied', who, why });
  return false;
};

/** Claims the outpost somebody stands at. */
export function claim(state: SimState, who: EntityId): boolean {
  const why = whyNotClaim(state, who);
  const o = outpostHere(state, who);
  const coin = claimCoin(state);
  if (why || !o || coin === null) return deny(state, who, why ?? 'far');
  const sets = state.homestead.claims.map((c) => c.set);
  const set = OP.claim.findIndex((_, k) => !sets.includes(k));
  spendCoin(state, who, coin, 'homestead');
  state.homestead.claims.push({
    id: o.id,
    set,
    coin,
    land: landAt(o.x, o.y),
    built: [],
    store: [],
  });
  clearNow(state, o);
  placeHomestead(state, null);
  emit(state.events, { type: 'outpostClaimed', who, outpost: o.id, cx: o.cx, cy: o.cy });
  return true;
}

/** Clears the chunk that is loaded now: what stands in it is put away and stood again without the rest. */
function clearNow(state: SimState, o: Outpost): void {
  const key = chunkKeyOfTile(o.x, o.y);
  const s = state.stream;
  if (s?.live.has(key)) {
    dematerialize(state, new Set([key]));
    s.live.delete(key);
    s.pending = true;
  }
  delete state.deltas[key];
  const chunk = s?.source.chunk(o.cx, o.cy);
  if (chunk) clearChunk(chunk);
}

/** A chunk of this land has come in: cleared, if it is claimed. */
export function clears(state: SimState, c: Chunk): void {
  const o = state.homestead.claims.length > 0 ? outpostIn(c.cx, c.cy) : null;
  if (o && claimOf(state, o.id)) clearChunk(c);
}

const siteHere = (state: SimState, who: EntityId): Site | null => {
  const o = outpostHere(state, who);
  const c = o && claimOf(state, o.id);
  return c ? claimSite(c) : null;
};

const range = ({ first, n }: { first: number; n: number }): number[] =>
  Array.from({ length: n }, (_, k) => first + k);

/** Why the claim somebody stands on cannot be given up now, or null. */
export function whyNotGiveUp(state: SimState, who: EntityId): string | null {
  const on = siteHere(state, who);
  if (!on) return 'yours';
  const ripe = range(on.plots).some((i) => isRipe(state, state.farm.plots[i]!));
  for (const k of range(on.pens)) settlePen(state, who, k);
  const goods = range(on.pens).some((k) => state.husbandry.pens[k]!.ready.length > 0);
  return ripe || goods ? 'reap' : null;
}

/** Gives up the claim somebody stands on. */
export function giveUp(state: SimState, who: EntityId): boolean {
  const why = whyNotGiveUp(state, who);
  const on = siteHere(state, who);
  if (why || !on?.claim) return deny(state, who, why ?? 'yours');
  const c = on.claim;
  const back: ItemStack[] = [];
  for (const b of on.built)
    for (const t of HS.kinds[b.kind].tiers.slice(0, b.tier))
      for (const [item, qty] of Object.entries(t.items)) back.push({ item, qty });
  for (const i of range(on.plots)) {
    const crop = state.farm.plots[i]?.crop;
    if (crop) back.push({ item: CROPS[crop]!.seed, qty: 1 });
    state.farm.plots[i] = newPlot(soilStartOf(i));
  }
  for (const k of range(on.pens)) {
    const { animals } = state.husbandry.pens[k]!;
    state.husbandry.pens[k] = newPen();
    // An animal goes to another pen of its kind, or back to who sold it.
    for (const a of animals) {
      const to = penFor(state, a.kind).pen;
      const pen = state.husbandry.pens[to];
      if (pen) {
        settlePen(state, who, to);
        pen.kind = a.kind;
        pen.animals.push(a);
      } else earnCoin(state, who, ANIMAL_BY_ID[a.kind]?.price ?? 0, 'animal');
    }
  }
  back.push(...c.store.filter((s) => s !== null));
  // Whoever works here is free again, and a caravan's goods come home.
  stopAt(state, who, c.id);
  unstand(state, on);
  state.homestead.gone += c.coin + on.built.reduce((n, b) => n + totalCoin(b), 0);
  state.homestead.claims = state.homestead.claims.filter((x) => x !== c);
  for (const s of back) putBack(state, who, s);
  emit(state.events, { type: 'outpostLeft', who, outpost: c.id });
  return true;
}

/** Takes down what was built. The ground stays clear until nobody is near. */
function unstand(state: SimState, on: Site): void {
  const stood = new Set(standsOn(on).map((w) => `${w.kind}@${w.tx},${w.ty}`));
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture')!;
    const p = getComp(state.entities, id, 'pos')!;
    const at = `${Math.floor(p.x / SUBPX / 16)},${Math.floor(p.y / SUBPX / 16) - 1}`;
    if (stood.has(`${f.kind}@${at}`)) destroy(state.entities, id);
  }
}
