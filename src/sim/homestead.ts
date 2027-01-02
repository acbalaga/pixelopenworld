import {
  HOME_KINDS,
  HOMESTEAD as HS,
  type Facility,
  type HomeCost,
  type HomeKind,
} from '../content/balance/housing';
import { FOREVER } from './housing';
import { CLAIMS, claimCrate, claimOffer, claimRegion } from '../content/world/claims';
import { Terrain } from '../content/world/tileset';
import { destroy, getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { countItem, removeItem } from './items';
import { fitStorage } from './storage';
import { spendCoin } from './ledger';
import { spawnFixture } from './systems/fixtures';
import { attune } from './systems/waystones';
import { dayIndex } from './time';
import type { Inventory, SimState } from './state';
import type { Built } from './homesteadState';
import { farSim } from './far/hook';
import { homeWorks, type HomeOp } from './homeHook';
import {
  HOMESTEAD_REGION,
  homeSite,
  OUTPOST_STORE,
  siteAt,
  siteIsHere,
  sitesOf,
  type Rect,
  type Site,
} from './sites';
import { Solid } from './world/chunk';
import { chunkKeyOfTile } from './world/deltas';
import { overlap } from './systems/box';

export {
  newHomestead,
  normalHomestead,
  type Built,
  type HomesteadState,
  type Planned,
} from './homesteadState';
export { HOMESTEAD_REGION } from './sites';

/**
 * The homestead (POW-M6-08, design/05 Housing 3). Land outside town for a player who has settled the
 * Hedge Warden by any route. Edda gives the deed; after that structures are built on a tile grid
 * inside the site: farm plots and pens (the same rules as the reeve's, with no lease: building one
 * is the lease), a workshop with two stations, a storehouse that opens the shared chest, a stable and
 * one Waystone. Each structure has three tiers, the first being the build. A claimed outpost of the
 * Unwritten (POW-M11-06B) is built on by the same rules, with fewer of each: `sites.ts` lists the land.
 *
 * What stands is the list in `state.homestead.built`, and in each claim's. The fixtures that show it are made from that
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
export function footprint(b: Pick<Built, 'kind' | 'x' | 'y'>): Rect {
  const k = HS.kinds[b.kind];
  return { x: b.x, y: b.y, w: k.w, h: k.h };
}

/**
 * The tile a structure's fixture stands on. A pen's is the first inside its rail. A storehouse and a
 * stable are houses: theirs is under the door, in the bottom row (POW-M12-35).
 */
export function anchorOf(b: Pick<Built, 'kind' | 'x' | 'y'>): { tx: number; ty: number } {
  if (b.kind === 'pen') return { tx: b.x + 1, ty: b.y + 1 };
  const { w, h } = HS.kinds[b.kind];
  return b.kind === 'store' || b.kind === 'stable'
    ? { tx: b.x + w / 2, ty: b.y + h - 1 }
    : { tx: b.x, ty: b.y };
}

/** The fixture kind that shows a structure. */
export function fixtureKindOf(b: Built, on: Site): string {
  const far = on.claim !== undefined;
  // The outposts' are numbered through, a set to each claim.
  const n = (first: number): number =>
    b.ref - first + (on.claim?.set ?? 0) * on[`${b.kind as 'plot' | 'pen'}s`].n;
  switch (b.kind) {
    case 'plot':
      return `fixture.${far ? 'far' : 'home'}_plot_${n(on.plots.first)}`;
    case 'pen':
      return `fixture.${far ? 'far' : 'home'}_pen_${n(on.pens.first)}`;
    case 'workshop':
      return b.station ?? 'fixture.workbench';
    case 'store':
      return far ? OUTPOST_STORE : 'fixture.home_store';
    case 'stable':
      return 'fixture.home_stable';
    case 'waystone':
      return 'fixture.home_waystone';
  }
}

/** The four corner posts that mark the land once it is the player's. */
export function postTiles(s: Rect = HS.site): { tx: number; ty: number }[] {
  return [
    { tx: s.x, ty: s.y },
    { tx: s.x + s.w - 1, ty: s.y },
    { tx: s.x, ty: s.y + s.h - 1 },
    { tx: s.x + s.w - 1, ty: s.y + s.h - 1 },
  ];
}

const inside = (r: Rect, s: Rect): boolean =>
  r.x >= s.x && r.y >= s.y && r.x + r.w <= s.x + s.w && r.y + r.h <= s.y + s.h;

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

/** The index of the lowest free plot or pen of a site, or -1. */
function freeRef(on: Site, kind: 'plot' | 'pen'): number {
  const { first, n } = kind === 'plot' ? on.plots : on.pens;
  const used = new Set(on.built.filter((b) => b.kind === kind).map((b) => b.ref));
  for (let k = 0; k < n; k++) if (!used.has(first + k)) return first + k;
  return -1;
}

/**
 * What a build on a site draws on: the bag first, then the chest the homestead shares, or an outpost's own
 * storehouse (POW-M12-35).
 */
function stockOf(state: SimState, who: EntityId, on: Site): Inventory[] {
  const bag = getComp(state.entities, who, 'inventory');
  const store = on.claim ? { slots: on.claim.store } : getComp(state.entities, who, 'storage');
  return [bag, store].flatMap((s) => (s ? [s as Inventory] : []));
}

/** How many of an item there are to build with on a site. */
export const heldFor = (state: SimState, who: EntityId, on: Site, item: string): number =>
  stockOf(state, who, on).reduce((n, s) => n + countItem(s, item), 0);

/** Why a payment cannot be made, or null. */
function whyNotPay(state: SimState, who: EntityId, cost: HomeCost, on: Site): string | null {
  const a = getComp(state.entities, who, 'avatar');
  if (!a) return 'deed';
  if (a.coin < cost.coin) return 'coin';
  for (const [item, qty] of Object.entries(cost.items))
    if (heldFor(state, who, on, item) < qty) return 'items';
  return null;
}

function pay(state: SimState, who: EntityId, cost: HomeCost, on: Site): void {
  spendCoin(state, who, cost.coin, 'homestead');
  for (const [item, qty] of Object.entries(cost.items)) {
    let left = qty;
    for (const s of stockOf(state, who, on)) {
      const n = Math.min(left, countItem(s, item));
      if (n > 0) removeItem(s, item, n);
      left -= n;
    }
  }
}

/**
 * Is the ground of a footprint open: nothing solid, nothing standing on it, and grass or dirt at the
 * homestead. The ground of a claim was cleared, whatever it is.
 */
function groundClear(state: SimState, r: Rect, on: Site, own?: Stand): boolean {
  const world = state.world;
  if (world) {
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++) {
        if (world.solidAt(x, y) !== Solid.None) return false;
        if (on.claim) continue;
        const t = world.terrainAt?.(x, y);
        if (t !== undefined && t !== Terrain.Grass && t !== Terrain.Dirt) return false;
      }
  }
  const stands = (id: EntityId): boolean => {
    const p = getComp(state.entities, id, 'pos');
    if (!p) return false;
    const tx = Math.floor(p.x / SUBPX / TILE);
    const ty = Math.floor((p.y / SUBPX - 1) / TILE);
    if (own && tx === own.tx && ty === own.ty) return false;
    return tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h;
  };
  // Posts and the structures themselves are not in the way of a footprint that does not overlap them.
  for (const key of ['node', 'npc', 'fixture'] as const)
    for (const id of query(state.entities, key, 'pos')) if (stands(id)) return false;
  return true;
}

/** Where a structure stands when it is built at a tile: the Waystone has one place of its own. */
export const spotFor = (kind: HomeKind, x: number, y: number): { x: number; y: number } =>
  kind === 'waystone' ? HS.waystoneAt : { x, y };

/** Why there can be no more of a kind on a site, `built` being what stands there, or null. */
export function whyNotKind(
  on: Site,
  kind: HomeKind,
  station: string | undefined,
  built: readonly Pick<Built, 'kind' | 'station'>[] = on.built,
): string | null {
  const have = built.filter((b) => b.kind === kind);
  if (have.length >= on.most[kind]) return 'cap';
  if (kind !== 'workshop') return null;
  if (!station || !HS.stations.includes(station)) return 'station';
  return have.some((b) => b.station === station) ? 'station' : null;
}

/**
 * Why a structure does not fit at a tile of a site, or null. `built` is what is in its way there, and
 * `own` what shows it now, when it only moves.
 */
export function whyNotFit(
  state: SimState,
  on: Site,
  kind: HomeKind,
  x: number,
  y: number,
  built: readonly Pick<Built, 'kind' | 'x' | 'y'>[] = on.built,
  own?: Stand,
): string | null {
  const rect = footprint({ kind, ...spotFor(kind, x, y) });
  if (!inside(rect, on.area)) return 'site';
  if (built.some((b) => overlap(rect, footprint(b)))) return 'blocked';
  if (kind !== 'waystone' && overlap(rect, on.stone)) return 'stone';
  return groundClear(state, rect, on, own) ? null : 'ground';
}

/** Whether the player stands where something solid would go. Plots and pens are walked on. */
export function underfoot(
  state: SimState,
  who: EntityId,
  kind: HomeKind,
  x: number,
  y: number,
): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p || kind === 'plot' || kind === 'pen') return false;
  const r = footprint({ kind, ...spotFor(kind, x, y) });
  const [px, py] = [p.x / SUBPX, p.y / SUBPX];
  // Half the width and the depth of the player's feet.
  return (
    px + 6 > r.x * 16 && px - 6 < (r.x + r.w) * 16 && py > r.y * 16 && py - 6 < (r.y + r.h) * 16
  );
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
  const on = buildSite(state, x, y);
  if (!on) return sitesOf(state).length > 0 ? 'site' : 'deed';
  if (!(HOME_KINDS as readonly string[]).includes(kind)) return 'kind';
  const k = kind as HomeKind;
  return (
    whyNotKind(on, k, station) ??
    whyNotFit(state, on, k, x, y) ??
    ((k === 'plot' || k === 'pen') && freeRef(on, k) < 0 ? 'cap' : null) ??
    (underfoot(state, who, k, x, y) ? 'here' : null) ??
    whyNotPay(state, who, HS.kinds[k].tiers[0]!, on)
  );
}

/** The land a build at a tile goes on. Without a deed there is none, and off the land the homestead answers. */
function buildSite(state: SimState, x: number, y: number): Site | null {
  const on = siteAt(state, x, y);
  if (on) return on;
  const home = homeSite(state);
  return state.homestead.deed && siteIsHere(state, home) ? home : null;
}

/** Puts the effects of a structure at its tier into the world's state. Only ever adds. */
function applyEffects(state: SimState, who: EntityId, b: Built, on: Site): void {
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
  } else if (b.kind === 'store' && on.claim) {
    while (on.claim.store.length < (HS.tierStoreSlots[b.tier - 1] ?? 0)) on.claim.store.push(null);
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

export function stableSlots(state: SimState): number {
  const b = builtOf(state, 'stable')[0];
  return b ? (HS.tierStableSlots[b.tier - 1] ?? 0) : 0;
}

/** Takes out of the plan what a structure now stands on. */
export function unplan(state: SimState, on: Site, r: Rect): void {
  const { plan } = state.homestead;
  const left = plan?.filter((p) => p.site !== on.id || !overlap(r, footprint(p)));
  if (left?.length) state.homestead.plan = left;
  else delete state.homestead.plan;
}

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
  const on = buildSite(state, x, y)!;
  const at = spotFor(k, x, y);
  pay(state, who, HS.kinds[k].tiers[0]!, on);
  const b: Built = {
    id: state.homestead.next++,
    kind: k,
    x: at.x,
    y: at.y,
    tier: 1,
    ref: k === 'plot' || k === 'pen' ? freeRef(on, k) : 0,
    ...(k === 'workshop' && station ? { station } : {}),
  };
  on.built.push(b);
  unplan(state, on, footprint(b));
  applyEffects(state, who, b, on);
  placeHomestead(state, null);
  if (k === 'waystone') attune(state, who, on.region, on.id);
  emit(state.events, { type: 'homeBuilt', who, id: b.id, kind: k, tier: 1 });
  return true;
}

/** A structure by its id, and the land it stands on. */
export function structure(state: SimState, id: number): { b: Built; on: Site } | null {
  for (const on of sitesOf(state)) {
    const b = on.built.find((x) => x.id === id);
    if (b) return { b, on };
  }
  return null;
}

/** Why structure `id` cannot be raised a tier, or null. */
export function whyNotUpgrade(state: SimState, who: EntityId, id: number): string | null {
  const at = structure(state, id);
  if (!at) return 'kind';
  const { b, on } = at;
  const next = costOf(b.kind, b.tier + 1);
  if (!next) return 'top';
  return whyNotPay(state, who, next, on);
}

/** Raises a structure one tier: pays that tier's cost. Plots also gain a step of soil. */
export function upgrade(state: SimState, who: EntityId, id: number): boolean {
  const why = whyNotUpgrade(state, who, id);
  if (why) {
    emit(state.events, { type: 'homeDenied', who, why });
    return false;
  }
  const { b, on } = structure(state, id)!;
  pay(state, who, costOf(b.kind, b.tier + 1)!, on);
  b.tier++;
  applyEffects(state, who, b, on);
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
    op: HomeOp;
    kind?: string;
    x?: number;
    y?: number;
    id?: number;
    station?: string;
  },
): boolean {
  if (c.op === 'build') return build(state, who, c.kind ?? '', c.x ?? 0, c.y ?? 0, c.station);
  if (c.op === 'upgrade') return upgrade(state, who, c.id ?? -1);
  if (c.op !== 'claim' && c.op !== 'giveUp') return homeWorks()?.(state, who, c) ?? false;
  // A claim is made and given up standing on it, by the land's own rules (`sim/far/claims`).
  const claims = farSim(state)?.claims;
  return (c.op === 'claim' ? claims?.claim(state, who) : claims?.giveUp(state, who)) ?? false;
}

/** A fixture and the tile it stands on. */
export interface Stand {
  kind: string;
  tx: number;
  ty: number;
}

/** What shows a structure, and where. */
export const standOf = (b: Built, on: Site): Stand => ({
  kind: fixtureKindOf(b, on),
  ...anchorOf(b),
});

/** What should stand on a site: the posts once it is the player's, then each structure. */
export const standsOn = (on: Site): Stand[] => [
  ...postTiles(on.area).map((p) => ({ kind: 'fixture.home_post', ...p })),
  ...on.built.map((b) => standOf(b, on)),
];

/** At each site open to a claim: its crate once it is the player's, and a sign until then. */
const claimStands = (state: SimState): Stand[] =>
  state.region === HOMESTEAD_REGION
    ? Object.values(CLAIMS)
        .filter((c) => claimRegion(c) === HOMESTEAD_REGION)
        .map(({ id, at: [tx, ty] }) => ({
          kind: state.automation.claims[id] ? claimCrate(id) : claimOffer(id),
          tx,
          ty,
        }))
    : [];

/** What should stand of the player's in the region that is loaded. */
const wanted = (state: SimState): Stand[] => [
  ...sitesOf(state)
    .filter((on) => siteIsHere(state, on))
    .flatMap(standsOn),
  ...claimStands(state),
];

/** The tile a fixture stands on. */
const tileOf = (p: { x: number; y: number }): { tx: number; ty: number } => ({
  tx: Math.floor(p.x / SUBPX / TILE),
  ty: Math.floor(p.y / SUBPX / TILE) - 1,
});
const markOf = (w: Stand): string => `${w.kind}@${w.tx},${w.ty}`;

/** The fixtures that stand only on land of the player's. A workshop's station stands elsewhere too. */
const OWN = /^fixture\.(home|far_(plot|pen|store))/;

/**
 * Stands the fixtures that belong in a chunk (`key`) or in every chunk (`null`), skipping any that
 * already stand, and takes away any the land no longer has there. Called when a chunk goes live and
 * after a build. Idempotent.
 */
export function placeHomestead(state: SimState, key: string | null): number {
  const all = wanted(state);
  if (all.length === 0) return 0;
  const want = new Set(all.map(markOf));
  const have = new Set<string>();
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const { kind } = getComp(state.entities, id, 'fixture')!;
    const mark = markOf({ kind, ...tileOf(getComp(state.entities, id, 'pos')!) });
    if (OWN.test(kind) && !want.has(mark)) destroy(state.entities, id);
    else have.add(mark);
  }
  let added = 0;
  for (const w of all) {
    const chunk = chunkKeyOfTile(w.tx, w.ty);
    // Only where its chunk is live, so a build never stands a fixture in unloaded ground.
    const live = key === null ? !state.stream || state.stream.live.has(chunk) : chunk === key;
    if (!live || have.has(markOf(w))) continue;
    spawnFixture(state, w.kind, w.tx, w.ty);
    added++;
  }
  return added;
}

/** Takes away fixtures that stood for something of the player's, before it stands elsewhere or not at all. */
export function unstand(state: SimState, gone: readonly Stand[]): void {
  const marks = new Set(gone.map(markOf));
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const { kind } = getComp(state.entities, id, 'fixture')!;
    if (marks.has(markOf({ kind, ...tileOf(getComp(state.entities, id, 'pos')!) })))
      destroy(state.entities, id);
  }
}

/** Without a chunk stream (tests, small maps) the fixtures are kept standing once a second. */
export function homesteadSystem(state: SimState): void {
  if (state.stream || state.tick % 30 !== 0) return;
  if (sitesOf(state).length === 0) return;
  placeHomestead(state, null);
}
