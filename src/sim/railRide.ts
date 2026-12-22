import { FIXTURES } from '../content/world/fixtures';
import { railsOf, type Leg, type RailNet } from '../content/world/rails/network';
import type { TilePoint } from '../content/world/regions/types';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import type { SimState } from './state';
import { isSwimming } from './swim';

/**
 * The cart that is out on the rails (POW-M8-07 part D): what the save, the commands and the fixtures
 * need of it, apart from the system that moves it (`systems/rails.ts`) so nothing is imported in a
 * circle. One cart is out at a time and every other waits at its depot. None of it is saved: a save
 * made aboard puts the rider on foot at the last station or stop, with every cart home.
 */
export interface RailCart {
  /** The node whose waiting cart this is. */
  depot: string;
  /** The track it stands on, how far along it from end `a` in sub-pixels, and the way it faces. */
  track: number;
  s: number;
  dir: 1 | -1;
  v: number;
  /** Null for a cart left on the line. */
  rider: EntityId | null;
  /** A station ride's journey, the current length first. Null on a free ride. */
  route: Leg[] | null;
  to: string | null;
  /** The last station or stop passed. */
  last: string;
  braking: boolean;
  /** Ticks of dark left between a tunnel's mouths. */
  tunnel: number;
  /** Rolled since the last tick of the rails. */
  roll: number;
  /** Where the rider was put, to notice when something else has moved them. */
  at: { x: number; y: number };
}

/** Sub-pixels in a tile. */
export const TILE_SUB = 16 * SUBPX;

export const railNet = (state: SimState): RailNet | undefined => railsOf(state.region ?? '');

/** True while `who` is aboard a cart. */
export const isRiding = (state: SimState, who: EntityId): boolean => state.rail?.rider === who;

const ABOARD_SKILLS: ReadonlySet<string> = new Set(
  ['archery', 'ember', 'tide', 'gale', 'stone', 'hexing', 'mending'].map((k) => `skill.${k}`),
);

/** True for the ranged and magic skills: the only ones worked from a cart. */
export const worksAboard = (skill: string): boolean => ABOARD_SKILLS.has(skill);

/** Where a save made aboard stands the rider: by the last station or stop. Null when nobody rides. */
export function railResume(state: SimState): { who: EntityId; x: number; y: number } | null {
  const r = state.rail;
  const t = r ? railNet(state)?.nodes[r.last]?.stand : undefined;
  if (!r || r.rider === null || !t) return null;
  return { who: r.rider, ...feetOn(t) };
}

/** Feet on a tile, as a respawn stands. */
export const feetOn = (t: TilePoint): { x: number; y: number } => ({
  x: (t.x * 16 + 8) * SUBPX,
  y: (t.y * 16 + 15) * SUBPX,
});

/** The point on a track `s` along it. */
export function railPoint(net: RailNet, track: number, s: number): { x: number; y: number } {
  const tiles = net.tracks[track]?.tiles ?? [];
  const i = Math.min(Math.floor(s / TILE_SUB), tiles.length - 2);
  const p = tiles[i] as TilePoint;
  const q = tiles[i + 1] as TilePoint;
  const k = s - i * TILE_SUB;
  return {
    x: (p.x * 16 + 8) * SUBPX + (q.x - p.x) * k,
    y: (p.y * 16 + 14) * SUBPX + (q.y - p.y) * k,
  };
}

/** The way a cart faces, as a facing: 0 north, 2 east, 4 south, 6 west. */
export function railFacing(net: RailNet, track: number, s: number, dir: 1 | -1): 0 | 2 | 4 | 6 {
  const tiles = net.tracks[track]?.tiles ?? [];
  const at = dir > 0 ? Math.floor(s / TILE_SUB) : Math.ceil(s / TILE_SUB) - 1;
  const i = Math.max(0, Math.min(at, tiles.length - 2));
  const p = tiles[i] as TilePoint;
  const q = tiles[i + 1] as TilePoint;
  const dx = (q.x - p.x) * dir;
  const dy = (q.y - p.y) * dir;
  return dy < 0 ? 0 : dx > 0 ? 2 : dy > 0 ? 4 : 6;
}

export const refuseRail = (state: SimState, who: EntityId, reason: string): void =>
  emit(state.events, { type: 'railRefused', who, reason });

const dead = (state: SimState, who: EntityId): boolean =>
  getComp(state.entities, who, 'fighter')?.state !== 'idle';

/** Puts `who` in a cart. A cart left out by someone goes home first: one is out at a time. */
export function boardCart(state: SimState, who: EntityId, depot: string): RailCart | null {
  const net = railNet(state);
  const track = net?.at[depot]?.[0];
  if (!net || track === undefined) return null;
  if (dead(state, who) || state.taming?.mounted || isSwimming(state, who)) {
    refuseRail(state, who, 'busy');
    return null;
  }
  const t = net.tracks[track];
  if (!t) return null;
  const s = t.a === depot ? 0 : (t.tiles.length - 1) * TILE_SUB;
  state.rail = {
    depot,
    track,
    s,
    dir: s === 0 ? 1 : -1,
    v: 0,
    rider: who,
    route: null,
    to: null,
    last: depot,
    braking: false,
    tunnel: 0,
    roll: 0,
    at: { x: 0, y: 0 },
  };
  seatRider(state, net);
  return state.rail;
}

/** Holds the rider on the cart. */
export function seatRider(state: SimState, net: RailNet): void {
  const r = state.rail;
  if (!r) return;
  r.at = railPoint(net, r.track, r.s);
  if (r.rider === null) return;
  const p = getComp(state.entities, r.rider, 'pos');
  const v = getComp(state.entities, r.rider, 'vel');
  const a = getComp(state.entities, r.rider, 'avatar');
  if (p) {
    p.x = r.at.x;
    p.y = r.at.y;
  }
  if (v) {
    v.x = 0;
    v.y = 0;
  }
  if (a) {
    a.intent = null;
    a.full = false;
  }
}

/** A press on a station's board, a waiting cart or a switch lever. */
export function useRailFixture(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const node = def?.rail ? railNet(state)?.nodes[def.rail] : undefined;
  if (!f || !def || !node) return;
  if (def.type === 'raillever') {
    f.open = !f.open;
    emit(state.events, { type: 'railLever', id, who, branch: f.open });
  } else if (node.kind === 'station') {
    emit(state.events, { type: 'railSheet', who, station: node.id });
  } else if (boardCart(state, who, node.id)) emit(state.events, { type: 'railBoarded', who });
}
