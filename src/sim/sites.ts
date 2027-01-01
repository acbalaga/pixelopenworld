import { FARMING as F } from '../content/balance/farming';
import { HUSBANDRY as H } from '../content/balance/husbandry';
import { HOMESTEAD as HS, OUTPOST as OP, type HomeKind } from '../content/balance/housing';
import { UNWRITTEN } from '../content/world/unwritten/region';
import type { Built, FarClaim } from './homesteadState';
import type { SimState } from './state';
import { CHUNK_TILES } from './world/chunk';
import { outpostById } from './world/far/outposts';

/**
 * Land the player builds on (POW-M11-06B): the homestead first, then each claimed outpost. One set of rules
 * builds on all of it (`homestead.ts`); a site says where it lies, how much it holds and which plots and
 * pens are its own.
 */
export interface Site {
  /** `homestead`, or the id of the outpost. */
  id: string;
  region: string;
  /** The land, in tiles of its region. */
  area: Rect;
  /** What is kept clear for its Waystone. */
  stone: Rect;
  built: Built[];
  most: Readonly<Record<HomeKind, number>>;
  /** The first of its plots in `state.farm.plots` and of its pens in `state.husbandry.pens`. */
  plots: { first: number; n: number };
  pens: { first: number; n: number };
  /** The claim, for an outpost. */
  claim?: FarClaim;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const HOME_SITE = 'homestead';
/** The chest of an outpost's storehouse. */
export const OUTPOST_STORE = 'fixture.far_store';

/** The region the homestead's land is in. */
export const HOMESTEAD_REGION = 'dawnmeadow';

const HOME_MOST = Object.fromEntries(
  Object.entries(HS.kinds).map(([kind, def]) => [kind, def.max]),
) as Record<HomeKind, number>;

export const homeSite = (state: SimState): Site => ({
  id: HOME_SITE,
  region: HOMESTEAD_REGION,
  area: HS.site,
  stone: { ...HS.waystoneAt, w: 1, h: 1 },
  built: state.homestead.built,
  most: HOME_MOST,
  plots: { first: F.homestead.first, n: F.homestead.plots },
  pens: { first: H.homestead.first, n: H.homestead.count },
});

/** The land of a claim: its outpost's chunk, but for the edge. Null for an id that names no outpost. */
export function claimArea(id: string): Rect | null {
  const o = outpostById(id);
  if (!o) return null;
  const m = OP.margin;
  const w = CHUNK_TILES - 2 * m;
  return { x: o.cx * CHUNK_TILES + m, y: o.cy * CHUNK_TILES + m, w, h: w };
}

export function claimSite(claim: FarClaim): Site | null {
  const area = claimArea(claim.id);
  const o = outpostById(claim.id);
  if (!area || !o) return null;
  return {
    id: claim.id,
    region: UNWRITTEN,
    area,
    // Whoever travels here is set down below it.
    stone: { x: o.x - 1, y: o.y - 1, w: 3, h: 4 },
    built: claim.built,
    most: OP.most,
    plots: { first: F.outpost.first + claim.set * F.outpost.perClaim, n: F.outpost.perClaim },
    pens: { first: H.outpost.first + claim.set * H.outpost.perClaim, n: H.outpost.perClaim },
    claim,
  };
}

/** Everything the player has to build on: the homestead once there is a deed, then the claims in order. */
export const sitesOf = (state: SimState): Site[] => [
  ...(state.homestead.deed || state.homestead.built.length > 0 ? [homeSite(state)] : []),
  ...state.homestead.claims.flatMap((c) => claimSite(c) ?? []),
];

export const siteById = (state: SimState, id: string): Site | null =>
  sitesOf(state).find((s) => s.id === id) ?? null;

const within = (r: Rect, x: number, y: number): boolean =>
  x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;

/** Whether a site is on the map that is loaded. The developer's map is laid out as Dawnmeadow. */
export const siteIsHere = (state: SimState, s: Site): boolean => {
  const at = !state.region || state.region === 'slice' ? HOMESTEAD_REGION : state.region;
  return s.region === at;
};

/** The land of the player's that a tile of this region is on. */
export const siteAt = (state: SimState, x: number, y: number): Site | null =>
  sitesOf(state).find((s) => siteIsHere(state, s) && within(s.area, x, y)) ?? null;

/** What a structure is called as a place of work: `homestead:plot`, or `o.3,-2:plot` at an outpost. */
export const workPlace = (site: string, kind: HomeKind): string => `${site}:${kind}`;

/** The site a place of work is on, and the part of it, or null for another kind of place. */
export function siteOfPlace(state: SimState, place: string): { site: Site; kind: string } | null {
  const at = place.lastIndexOf(':');
  const site = at < 0 ? null : siteById(state, place.slice(0, at));
  return site && { site, kind: place.slice(at + 1) };
}

/** The structure a plot or a pen is, wherever it was built. */
export const builtAs = (state: SimState, kind: 'plot' | 'pen', ref: number): Built | undefined =>
  sitesOf(state)
    .flatMap((s) => s.built)
    .find((b) => b.kind === kind && b.ref === ref);
