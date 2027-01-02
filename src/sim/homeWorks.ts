import { ACTIVITIES } from '../content/automation/activities';
import { HOME_KINDS, HOMESTEAD as HS, type HomeKind } from '../content/balance/housing';
import { ANIMAL_BY_ID } from '../content/husbandry/animals';
import { STATIONS } from '../content/items/stations';
import { newPlot, soilStartOf } from './farmState';
import {
  build,
  footprint,
  placeHomestead,
  spotFor,
  stableSlots,
  standOf,
  structure,
  totalCoin,
  underfoot,
  unplan,
  unstand,
  whyNotFit,
  whyNotKind,
  type Built,
  type Planned,
} from './homestead';
import type { HomeAsk } from './homeHook';
import { penFor, settlePen } from './husbandry';
import { emit } from './kernel/events';
import { getComp, type EntityId } from './kernel/entities';
import { earnCoin } from './ledger';
import { newPen } from './penState';
import { putBack } from './putBack';
import { siteAt, siteById, siteIsHere, type Rect, type Site } from './sites';
import { pointsOf } from './skills';
import type { SimState } from './state';
import { overlap } from './systems/box';
import { maxCompanions } from './taming';
import { feetTile } from './tide';
import { placeFits, stopRoutine } from './automation/routine';

/**
 * Working on land of the player's that is not simply building (POW-M12-35): a plan of what should stand
 * there, a first layout for who would rather not draw one, and moving and taking down what stands.
 * Moving is free. Taking down gives the materials back and not the coin, as giving up an outpost does.
 * Loaded late (`homeHook.ts`). Pure: no clock, no `Math.random`.
 */

const plansOf = (state: SimState, on: Site): Planned[] =>
  (state.homestead.plan ?? []).filter((p) => p.site === on.id);

/** What stands on a site and what is planned there. */
const withPlans = (state: SimState, on: Site): (Built | Planned)[] => [
  ...on.built,
  ...plansOf(state, on),
];

/** The player's own land they stand on, or null. */
export function standingOn(state: SimState, who: EntityId): Site | null {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return null;
  const t = feetTile(p);
  return siteAt(state, t.x, t.y);
}

/** Whether the ground under a footprint is loaded, so it can be told what is in the way there. */
export function groundKnown(state: SimState, on: Site, r: Rect): boolean {
  if (!siteIsHere(state, on)) return false;
  const src = state.stream?.source;
  if (!src) return true;
  for (const [x, y] of [
    [r.x, r.y],
    [r.x + r.w - 1, r.y + r.h - 1],
  ] as const)
    if (!src.chunk(Math.floor(x / 32), Math.floor(y / 32))) return false;
  return true;
}

/** Why a structure cannot be planned at a tile, or null. Ground that is not loaded is taken on trust. */
export function whyNotPlan(
  state: SimState,
  on: Site,
  kind: string,
  x: number,
  y: number,
  station?: string,
): string | null {
  if (!(HOME_KINDS as readonly string[]).includes(kind)) return 'kind';
  const k = kind as HomeKind;
  const all = withPlans(state, on);
  const why = whyNotKind(on, k, station, all) ?? whyNotFit(state, on, k, x, y, all);
  const r = footprint({ kind: k, ...spotFor(k, x, y) });
  return why === 'ground' && !groundKnown(state, on, r) ? null : why;
}

/** Why structure `id` cannot be moved to a tile, or null. */
export function whyNotMove(
  state: SimState,
  who: EntityId,
  id: number,
  x: number,
  y: number,
): string | null {
  const at = structure(state, id);
  if (!at) return 'kind';
  const { b, on } = at;
  if (b.kind === 'waystone') return 'fixed';
  if (standingOn(state, who)?.id !== on.id) return 'stand';
  const rest = on.built.filter((o) => o !== b);
  return (
    whyNotFit(state, on, b.kind, x, y, rest, standOf(b, on)) ??
    (underfoot(state, who, b.kind, x, y) ? 'here' : null)
  );
}

/** Moves a structure. What grows or lives there, and who works there, goes with it. */
export function move(state: SimState, who: EntityId, id: number, x: number, y: number): boolean {
  const why = whyNotMove(state, who, id, x, y);
  if (why) return deny(state, who, why);
  const { b, on } = structure(state, id)!;
  unstand(state, [standOf(b, on)]);
  b.x = x;
  b.y = y;
  unplan(state, on, footprint(b));
  placeHomestead(state, null);
  emit(state.events, { type: 'homeMoved', who, id });
  return true;
}

/** The kinds that can be taken down: what there is a limit to, and nothing is kept in. */
const TAKES_DOWN: ReadonlySet<HomeKind> = new Set(['plot', 'pen', 'workshop', 'stable']);
export const canTakeDown = (kind: HomeKind): boolean => TAKES_DOWN.has(kind);

/** Why structure `id` cannot be taken down now, or null. */
export function whyNotTakeDown(state: SimState, who: EntityId, id: number): string | null {
  const at = structure(state, id);
  if (!at || !canTakeDown(at.b.kind)) return 'keeps';
  const { b, on } = at;
  if (standingOn(state, who)?.id !== on.id) return 'stand';
  if (b.kind === 'plot' && state.farm.plots[b.ref]?.crop) return 'growing';
  if (b.kind === 'pen') {
    settlePen(state, who, b.ref);
    if ((state.husbandry.pens[b.ref]?.ready.length ?? 0) > 0) return 'reap';
  }
  const room = maxCompanions(state) - stableSlots(state);
  return b.kind === 'stable' && state.taming.owned.length > room ? 'companions' : null;
}

/** Clears a pen that goes. An animal goes to another pen of its kind, or back to who sold it. */
export function emptyPen(state: SimState, who: EntityId, ref: number): void {
  const { animals } = state.husbandry.pens[ref]!;
  state.husbandry.pens[ref] = newPen();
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

/** Takes a structure down: its materials come back, its coin does not. */
export function takeDown(state: SimState, who: EntityId, id: number): boolean {
  const why = whyNotTakeDown(state, who, id);
  if (why) return deny(state, who, why);
  const { b, on } = structure(state, id)!;
  unstand(state, [standOf(b, on)]);
  on.built.splice(on.built.indexOf(b), 1);
  state.homestead.gone += totalCoin(b);
  if (b.kind === 'plot') state.farm.plots[b.ref] = newPlot(soilStartOf(b.ref));
  if (b.kind === 'pen') emptyPen(state, who, b.ref);
  // Whoever worked there and has nowhere left to is free again.
  for (const r of [...state.automation.routines]) {
    const def = ACTIVITIES[r.activity];
    if (def && r.place.startsWith(`${on.id}:`) && !placeFits(state, def, r.place))
      stopRoutine(state, who, r.id);
  }
  for (const t of HS.kinds[b.kind].tiers.slice(0, b.tier))
    for (const [item, qty] of Object.entries(t.items)) putBack(state, who, { item, qty });
  emit(state.events, { type: 'homeTakenDown', who, kind: b.kind, ...stationOf(b) });
  return true;
}

const stationOf = (b: { station?: string }): { station?: string } =>
  b.station ? { station: b.station } : {};

/** Puts a structure on the plan. */
export function plan(
  state: SimState,
  who: EntityId,
  site: string,
  kind: string,
  x: number,
  y: number,
  station?: string,
): boolean {
  const on = siteById(state, site);
  const why = on ? whyNotPlan(state, on, kind, x, y, station) : 'deed';
  if (why || !on) return deny(state, who, why ?? 'deed');
  const k = kind as HomeKind;
  const p: Planned = { site, kind: k, ...spotFor(k, x, y), ...(station ? { station } : {}) };
  (state.homestead.plan ??= []).push(p);
  return true;
}

const plannedAt = (state: SimState, site: string, x: number, y: number): Planned | undefined =>
  state.homestead.plan?.find((p) => p.site === site && p.x === x && p.y === y);

function setPlan(state: SimState, left: Planned[]): void {
  if (left.length > 0) state.homestead.plan = left;
  else delete state.homestead.plan;
}

/** Builds what is planned at a tile. It leaves the plan when it stands. */
function buildPlan(state: SimState, who: EntityId, site: string, x: number, y: number): boolean {
  const p = plannedAt(state, site, x, y);
  if (!p) return false;
  if (standingOn(state, who)?.id !== site) return deny(state, who, 'stand');
  return build(state, who, p.kind, p.x, p.y, p.station);
}

const deny = (state: SimState, who: EntityId, why: string): false => {
  emit(state.events, { type: 'homeDenied', who, why });
  return false;
};

// ---- A first layout ----

/** The workshop's first station: the one whose craft the player knows best. */
export function bestStation(state: SimState, who: EntityId): string {
  const rank = (st: string): number => pointsOf(state, who, `skill.${STATIONS[st]?.craft}`);
  return [...HS.stations].sort((a, b) => rank(b) - rank(a))[0]!;
}

/** Spots for one kind, nearest to `from` first, with a tile to walk on all round. */
function spotNear(
  state: SimState,
  on: Site,
  from: { x: number; y: number },
  w: number,
  h: number,
): { x: number; y: number } | null {
  const taken = withPlans(state, on).map(footprint);
  let best: { x: number; y: number; d: number } | null = null;
  const { area } = on;
  for (let y = area.y + 1; y + h < area.y + area.h; y++)
    for (let x = area.x + 1; x + w < area.x + area.w; x++) {
      const d = Math.abs(x + w / 2 - from.x) + Math.abs(y + h / 2 - from.y);
      if (best && d >= best.d) continue;
      const round = { x: x - 1, y: y - 1, w: w + 2, h: h + 2 };
      if (overlap(round, on.stone) || taken.some((t) => overlap(round, t))) continue;
      if (!clear(state, on, { x, y, w, h })) continue;
      best = { x, y, d };
    }
  return best;
}

/** Nothing of the land's own in the way, as far as can be told from here. */
const clear = (state: SimState, on: Site, r: Rect): boolean => {
  if (!groundKnown(state, on, r)) return true;
  for (let y = r.y; y < r.y + r.h; y++)
    for (let x = r.x; x < r.x + r.w; x++)
      if (state.world && state.world.solidAt(x, y)) return false;
  return true;
};

/** Plots laid side by side in one bed: as many as a pair of hands tends, twice. */
const BED = 4;

/**
 * Plans what the land still lacks of a good start, close together and near its Waystone: a storehouse, a
 * workshop, a bed of plots, a pen and the Waystone, as far as the site allows them.
 */
function layOut(state: SimState, who: EntityId, site: string): boolean {
  const on = siteById(state, site);
  if (!on) return false;
  const has = (kind: HomeKind): number =>
    withPlans(state, on).filter((b) => b.kind === kind).length;
  const from = { x: on.stone.x + 8, y: on.stone.y + 8 };
  const before = plansOf(state, on).length;
  const put = (kind: HomeKind, x: number, y: number, station?: string): void => {
    if (whyNotPlan(state, on, kind, x, y, station) !== null) return;
    (state.homestead.plan ??= []).push({ site, kind, x, y, ...(station ? { station } : {}) });
  };
  if (on.most.waystone > has('waystone')) {
    const at = HS.waystoneAt;
    put('waystone', at.x, at.y);
  }
  for (const kind of ['store', 'workshop', 'plot', 'pen'] as const) {
    const n = Math.min(kind === 'plot' ? BED : 1, on.most[kind]) - has(kind);
    if (n <= 0) continue;
    const { w, h } = HS.kinds[kind];
    const at = spotNear(state, on, from, w * n, h);
    if (!at) continue;
    for (let i = 0; i < n; i++)
      put(kind, at.x + i * w, at.y, kind === 'workshop' ? bestStation(state, who) : undefined);
  }
  return plansOf(state, on).length > before || deny(state, who, 'laidOut');
}

/** The commands of the page (`homeHook.ts`). What each needs was checked when it came in. */
export function homeCommand(state: SimState, who: EntityId, c: HomeAsk): boolean {
  const { id = -1, x = 0, y = 0, site = '', kind = '' } = c;
  const list = state.homestead.plan ?? [];
  switch (c.op) {
    case 'move':
      return move(state, who, id, x, y);
    case 'takeDown':
      return takeDown(state, who, id);
    case 'plan':
      return plan(state, who, site, kind, x, y, c.station);
    case 'unplan': {
      const p = plannedAt(state, site, x, y);
      setPlan(
        state,
        list.filter((o) => o !== p),
      );
      return p !== undefined;
    }
    case 'clearPlan':
      setPlan(
        state,
        list.filter((p) => p.site !== site),
      );
      return true;
    case 'layOut':
      return layOut(state, who, site);
    case 'buildPlan':
      return buildPlan(state, who, site, x, y);
    default:
      return false;
  }
}
