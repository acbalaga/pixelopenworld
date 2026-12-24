/**
 * Slick ice (POW-M9-05, regions/06-frostspine section 8, the Blue Stair). Step out on it and you go the
 * way you stepped until something stops you: a wall, a spire, bare ground, or a patch thawed to
 * meltwater. Nothing steers a slide. Transient: a load finds everyone standing.
 */
import { FROST } from '../content/balance/frost';
import { Terrain } from '../content/world/tileset';
import { facingFor } from './systems/movement';
import { dirStep, SUBPX, type Direction } from './kernel/fixed';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';
import { feetTile } from './tide';

const S = FROST.slide;
const TILE = 16 * SUBPX;
/** Ticks a slide has to last before it is heard: pushing at a wall makes no sound. */
const HEARD = 4;

export interface Slide {
  who: EntityId;
  dir: Direction;
  t: number;
}

/** True where the floor is ice to slide on now. */
export function slickAt(state: SimState, tx: number, ty: number): boolean {
  if (state.world?.terrainAt?.(tx, ty, 0) !== Terrain.SlickIce) return false;
  return !state.thawed?.some((r) => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h);
}

/** True where a patch of ice stands thawed: cold water, ankle deep. */
export const thawedAt = (state: SimState, tx: number, ty: number): boolean =>
  state.thawed?.some((r) => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) ?? false;

const toward = (v: number, to: number): number =>
  Math.max(-S.center, Math.min(S.center, Math.round(to - v)));

/** The velocity a slide gives `who` this tick, or null when their feet are their own. */
export function slideVelocity(state: SimState, who: EntityId): { x: number; y: number } | null {
  const a = getComp(state.entities, who, 'avatar');
  const p = getComp(state.entities, who, 'pos');
  const f = getComp(state.entities, who, 'fighter');
  const at = p ? feetTile(p) : null;
  if (!a || !p || !at || f?.state === 'dead' || !slickAt(state, at.x, at.y)) {
    if (state.slide?.who === who) state.slide = undefined;
    return null;
  }
  if (state.slide?.who !== who) {
    if (a.intent === null) return { x: 0, y: 0 };
    a.facing = facingFor(a.intent, a.facing);
    state.slide = { who, dir: a.facing, t: 0 };
  }
  const s = dirStep(state.slide.dir);
  // Down the middle of the lane, so a corner never catches a shoulder.
  return s.x !== 0
    ? { x: s.x * S.speed, y: toward(p.y, at.y * TILE + 12 * SUBPX) }
    : { x: toward(p.x, at.x * TILE + 8 * SUBPX), y: s.y * S.speed };
}

/** After the move: a slide that went nowhere has come up against something. */
export function slideMoved(state: SimState, who: EntityId, moved: { x: number; y: number }): void {
  const run = state.slide;
  if (!run || run.who !== who) return;
  const s = dirStep(run.dir);
  if (Math.abs(s.x !== 0 ? moved.x : moved.y) < S.speed / 2) {
    state.slide = undefined;
    const v = getComp(state.entities, who, 'vel');
    if (v) v.x = v.y = 0;
    return;
  }
  if (++run.t === HEARD) emit(state.events, { type: 'slid', who });
}
