import {
  HOME_KINDS,
  HOMESTEAD as HS,
  type Facility,
  type HomeCost,
  type HomeKind,
} from '../content/balance/housing';
import { FARMING as F } from '../content/balance/farming';
import { FOREVER } from './housing';
import { Terrain } from '../content/world/tileset';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { countItem, removeItem } from './items';
import { fitStorage } from './storage';
import { spendCoin } from './ledger';
import { spawnFixture } from './systems/fixtures';
import { dayIndex } from './time';
import type { SimState } from './state';
import type { Built } from './homesteadState';
import { Solid } from './world/chunk';
import { chunkKeyOfTile } from './world/deltas';

export { newHomestead, normalHomestead, type Built, type HomesteadState } from './homesteadState';

/**
 * The homestead (POW-M6-08, design/05 Housing 3). Land outside town for a player who has settled the
 * Hedge Warden by any route. Edda gives the deed; after that structures are built on a tile grid
 * inside the site: farm plots and pens (the same rules as the reeve's, with no lease: building one
 * is the lease), a workshop with two stations, a storehouse that opens the shared chest, a stable and
 * one Waystone. Each structure has three tiers, the first being the build.
 *
 * What stands is the list in `state.homestead.built`. The fixtures that show it are made from that
 * list whenever their chunk is live, so a build is a few small records in the save and never a
 * grown chunk file. Costs are coin sinks in the ledger. Pure: no clock, no `Math.random`.
 */

const TILE = 16;

/** The facility tag of a structure, for Routines to target (M7). */
export const facilityOf = (kind: HomeKind): Facility => HS.kinds[kind].facility;

/** The structure of a kind, as built. */
export const builtOf = (state: SimState, kind: HomeKind): Built[] =>
  state.homestead.built.filter((b) => b.kind === kind);

/** Every structure that carries a facility tag, with its tag. */
export const facilities = (state: SimState): { id: number; facility: Facility }[] =>
  state.homestead.built.map((b) => ({ id: b.id, facility: facilityOf(b.kind) }));

/** The cost of building (tier 1) or of raising a structure to `tier`. */
export const costOf = (kind: HomeKind, tier: number): HomeCost | null =>
  HS.kinds[kind].tiers[tier - 1] ?? null;

/** Coin and the cost's materials, for the whole of a structure up to its tier. */
export function totalCoin(b: Built): number {
  let c = 0;
  for (let t = 1; t <= b.tier; t++) c += costOf(b.kind, t)?.coin ?? 0;
  return c;
}

/** The rectangle a structure takes on the grid, in region tiles. */
export function footprint(b: Pick<Built, 'kind' | 'x' | 'y'>): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const k = HS.kinds[b.kind];
  return { x: b.x, y: b.y, w: k.w, h: k.h };
}

/** The tile a structure's fixture stands on. A pen and a stable are drawn inside their ring. */
export function anchorOf(b: Pick<Built, 'kind' | 'x' | 'y'>): { tx: number; ty: number } {
  return b.kind === 'pen' || b.kind === 'stable'
    ? { tx: b.x + 1, ty: b.y + 1 }
    : { tx: b.x, ty: b.y };
}

/** The fixture kind that shows a structure. */
export function fixtureKindOf(b: Built): string {
  switch (b.kind) {
    case 'plot':
      return `fixture.home_plot_${b.ref - F.homestead.first}`;
    case 'pen':
      return `fixture.home_pen_${b.ref - 2}`;
    case 'workshop':
      return b.station ?? 'fixture.workbench';
    case 'store':
      return 'fixture.home_store';
    case 'stable':
      return 'fixture.home_stable';
    case 'waystone':
      return 'fixture.home_waystone';
  }
}

/** The four corner posts that mark the land once the deed is given. */
export function postTiles(): { tx: number; ty: number }[] {
  const s = HS.site;
  return [
    { tx: s.x, ty: s.y },
    { tx: s.x + s.w - 1, ty: s.y },
    { tx: s.x, ty: s.y + s.h - 1 },
    { tx: s.x + s.w - 1, ty: s.y + s.h - 1 },
  ];
}

const inSite = (x: number, y: number, w: number, h: number): boolean =>
  x >= HS.site.x &&
  y >= HS.site.y &&
  x + w <= HS.site.x + HS.site.w &&
  y + h <= HS.site.y + HS.site.h;

const overlap = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Edda's deed: given once the Hedge Warden is settled. Returns true if it was given now. */
export function grantDeed(state: SimState, who: EntityId): boolean {
  const flags = getComp(state.entities, who, 'journal')?.flags;
  if (state.homestead.deed || !flags?.includes(HS.bossFlag)) return false;
  state.homestead.deed = true;
  emit(state.events, { type: 'deedGiven', who });
  placeHomestead(state, null);
  return true;
}

/** True if the Hedge Warden is settled, so Edda will give the deed. */
export const deedOffered = (state: SimState, who: EntityId): boolean =>
  !state.homestead.deed && !!getComp(state.entities, who, 'journal')?.flags.includes(HS.bossFlag);

/** The index of the lowest free plot or pen in a list, or -1. */
function freeRef(state: SimState, kind: 'plot' | 'pen'): number {
  const first = kind === 'plot' ? F.homestead.first : 2;
  const n = kind === 'plot' ? F.homestead.plots : 4;
  const used = new Set(builtOf(state, kind).map((b) => b.ref));
  for (let k = 0; k < n; k++) if (!used.has(first + k)) return first + k;
  return -1;
}

/** Why a payment cannot be made, or null. */
function whyNotPay(state: SimState, who: EntityId, cost: HomeCost): string | null {
  const a = getComp(state.entities, who, 'avatar');
  const inv = getComp(state.entities, who, 'inventory');
  if (!a || !inv) return 'deed';
  if (a.coin < cost.coin) return 'coin';
  for (const [item, qty] of Object.entries(cost.items))
    if (countItem(inv, item) < qty) return 'items';
  return null;
}

function pay(state: SimState, who: EntityId, cost: HomeCost): void {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return;
  spendCoin(state, who, cost.coin, 'homestead');
  for (const [item, qty] of Object.entries(cost.items)) removeItem(inv, item, qty);
}

/** Is the ground of a footprint open: grass or dirt, nothing solid, nothing standing on it. */
function groundClear(state: SimState, r: { x: number; y: number; w: number; h: number }): boolean {
  const world = state.world;
  if (world) {
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++) {
        if (world.solidAt(x, y) !== Solid.None) return false;
        const t = world.terrainAt?.(x, y);
        if (t !== undefined && t !== Terrain.Grass && t !== Terrain.Dirt) return false;
      }
  }
  const stands = (id: EntityId): boolean => {
    const p = getComp(state.entities, id, 'pos');
    if (!p) return false;
    const tx = Math.floor(p.x / SUBPX / TILE);
    const ty = Math.floor((p.y / SUBPX - 1) / TILE);
    return tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h;
  };
  // Posts and the structures themselves are not in the way of a footprint that does not overlap them.
  for (const key of ['node', 'npc', 'fixture'] as const)
    for (const id of query(state.entities, key, 'pos')) if (stands(id)) return false;
  return true;
}

/** Why `kind` cannot be built at (x, y) now, as a string key, or null. */
export function whyNotBuild(
  state: SimState,
  who: EntityId,
  kind: string,
  x: number,
  y: number,
  station?: string,
): string | null {
  if (!state.homestead.deed) return 'deed';
  if (!(HOME_KINDS as readonly string[]).includes(kind)) return 'kind';
  const k = kind as HomeKind;
  const def = HS.kinds[k];
  if (builtOf(state, k).length >= def.max) return 'cap';
  if (k === 'workshop' && (!station || !HS.stations.includes(station))) return 'station';
  if (k === 'workshop' && builtOf(state, k).some((b) => b.station === station)) return 'station';
  const at = k === 'waystone' ? HS.waystoneAt : { x, y };
  const rect = { x: at.x, y: at.y, w: def.w, h: def.h };
  if (!inSite(rect.x, rect.y, rect.w, rect.h)) return 'site';
  for (const b of state.homestead.built) if (overlap(rect, footprint(b))) return 'blocked';
  // The Waystone's tile is kept clear of everything else.
  if (k !== 'waystone' && overlap(rect, { ...HS.waystoneAt, w: 1, h: 1 })) return 'blocked';
  if (!groundClear(state, rect)) return 'ground';
  if ((k === 'plot' || k === 'pen') && freeRef(state, k) < 0) return 'cap';
  return whyNotPay(state, who, def.tiers[0]!);
}

/** Puts the effects of a structure at its tier into the world's state. Only ever adds. */
function applyEffects(state: SimState, who: EntityId, b: Built): void {
  if (b.kind === 'plot') {
    const p = state.farm.plots[b.ref];
    if (p) {
      if (p.paidUntil < state.worldTick) p.at = state.worldTick;
      p.paidUntil = FOREVER;
    }
  } else if (b.kind === 'pen') {
    const p = state.husbandry.pens[b.ref];
    if (p) {
      p.paidUntil = FOREVER;
      p.day = Math.max(p.day, dayIndex(state.worldTick) - 1);
    }
  } else if (b.kind === 'store') {
    const store = getComp(state.entities, who, 'storage');
    if (store) fitStorage(state, store);
  }
}

/** Slots the storehouse adds to the chest at its tier, or 0. */
export function storeExtra(state: SimState): number {
  const b = builtOf(state, 'store')[0];
  return b ? (HS.tierStoreSlots[b.tier - 1] ?? 0) : 0;
}

/** Companion slots the stable gives at its tier, or 0. */
export function stableSlots(state: SimState): number {
  const b = builtOf(state, 'stable')[0];
  return b ? (HS.tierStableSlots[b.tier - 1] ?? 0) : 0;
}

/** True once the Waystone is built, so the stone can be touched and travelled to. */
export const waystoneBuilt = (state: SimState): boolean => builtOf(state, 'waystone').length > 0;

/** Builds a structure: pays the first tier, records it and stands its fixture. */
export function build(
  state: SimState,
  who: EntityId,
  kind: string,
  x: number,
  y: number,
  station?: string,
): boolean {
  const why = whyNotBuild(state, who, kind, x, y, station);
  if (why) {
    emit(state.events, { type: 'homeDenied', who, why });
    return false;
  }
  const k = kind as HomeKind;
  const at = k === 'waystone' ? HS.waystoneAt : { x, y };
  pay(state, who, HS.kinds[k].tiers[0]!);
  const b: Built = {
    id: state.homestead.next++,
    kind: k,
    x: at.x,
    y: at.y,
    tier: 1,
    ref: k === 'plot' || k === 'pen' ? freeRef(state, k) : 0,
    ...(k === 'workshop' && station ? { station } : {}),
  };
  state.homestead.built.push(b);
  applyEffects(state, who, b);
  placeHomestead(state, null);
  emit(state.events, { type: 'homeBuilt', who, id: b.id, kind: k, tier: 1 });
  return true;
}

/** Why structure `id` cannot be raised a tier, or null. */
export function whyNotUpgrade(state: SimState, who: EntityId, id: number): string | null {
  const b = state.homestead.built.find((x) => x.id === id);
  if (!b) return 'kind';
  const next = costOf(b.kind, b.tier + 1);
  if (!next) return 'top';
  return whyNotPay(state, who, next);
}

/** Raises a structure one tier: pays that tier's cost. Plots also gain a step of soil. */
export function upgrade(state: SimState, who: EntityId, id: number): boolean {
  const why = whyNotUpgrade(state, who, id);
  if (why) {
    emit(state.events, { type: 'homeDenied', who, why });
    return false;
  }
  const b = state.homestead.built.find((x) => x.id === id)!;
  pay(state, who, costOf(b.kind, b.tier + 1)!);
  b.tier++;
  applyEffects(state, who, b);
  if (b.kind === 'plot') {
    const p = state.farm.plots[b.ref];
    if (p) p.soil = Math.min(p.soil + 1, HS.tierSoilMax[b.tier - 1] ?? p.soil);
  }
  emit(state.events, { type: 'homeBuilt', who, id, kind: b.kind, tier: b.tier });
  return true;
}

/** A homestead command from the Chronicle. */
export function homesteadCommand(
  state: SimState,
  who: EntityId,
  c: {
    op: 'build' | 'upgrade';
    kind?: string;
    x?: number;
    y?: number;
    id?: number;
    station?: string;
  },
): boolean {
  if (c.op === 'build') return build(state, who, c.kind ?? '', c.x ?? 0, c.y ?? 0, c.station);
  return upgrade(state, who, c.id ?? -1);
}

/** The region the homestead's land is in. */
export const HOMESTEAD_REGION = 'dawnmeadow';

/** What should stand on the land: the posts once there is a deed, then each structure. */
function wanted(state: SimState): { kind: string; tx: number; ty: number }[] {
  const out: { kind: string; tx: number; ty: number }[] = [];
  // The land is in Dawnmeadow: in another region the same tiles are somewhere else (POW-M8-10).
  if (state.region !== undefined && state.region !== HOMESTEAD_REGION) return out;
  if (state.homestead.deed)
    for (const p of postTiles()) out.push({ kind: 'fixture.home_post', ...p });
  for (const b of state.homestead.built) out.push({ kind: fixtureKindOf(b), ...anchorOf(b) });
  return out;
}

/**
 * Stands the fixtures that belong in a chunk (`key`) or in every chunk (`null`), skipping any that
 * already stand. Called when a chunk goes live and after a build. Idempotent.
 */
export function placeHomestead(state: SimState, key: string | null): number {
  const list = wanted(state).filter((w) => key === null || chunkKeyOfTile(w.tx, w.ty) === key);
  if (list.length === 0) return 0;
  const have = new Set<string>();
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    if (f && p)
      have.add(`${f.kind}@${Math.floor(p.x / SUBPX / TILE)},${Math.floor(p.y / SUBPX / TILE) - 1}`);
  }
  let added = 0;
  for (const w of list) {
    if (have.has(`${w.kind}@${w.tx},${w.ty}`)) continue;
    // Only where its chunk is live, so a build never stands a fixture in unloaded ground.
    if (state.stream && key === null && !state.stream.live.has(chunkKeyOfTile(w.tx, w.ty)))
      continue;
    spawnFixture(state, w.kind, w.tx, w.ty);
    added++;
  }
  return added;
}

/** Without a chunk stream (tests, small maps) the fixtures are kept standing once a second. */
export function homesteadSystem(state: SimState): void {
  if (state.stream || state.tick % 30 !== 0) return;
  if (!state.homestead.deed && state.homestead.built.length === 0) return;
  placeHomestead(state, null);
}
