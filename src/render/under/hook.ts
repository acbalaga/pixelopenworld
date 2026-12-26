/**
 * What the Undercroft shows comes with its region (POW-M9-09): `platform/under` brings it with the region's
 * pack, so the first download does not carry it. Until then there is nothing down there to draw.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import type { SimEvent } from '../../sim/kernel/events';
import { SUBPX, type Vec } from '../../sim/kernel/fixed';
import type { SimState } from '../../sim/state';
import type { FxPen } from '../dungeonFx';
import { Layer } from '../renderer';

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface UnderView {
  /** Over the floor and under everybody on it. `at` is the hand of whoever is playing, px. */
  draw(pen: FxPen, state: SimState, at: Vec, now: number): void;
  /** The frame of a fixture that shows more than whether it is on. */
  frame(state: SimState, id: EntityId, frame: string): string;
  /**
   * The dark of a room where nothing is seen but what is heard, over everybody. True when this is one. `at`
   * is whoever is playing, px.
   */
  dark(pen: FxPen, state: SimState, view: View, at: Vec, longer: boolean): boolean;
  /** Something over whoever is about, once everybody is drawn: a door that gives itself away. */
  over(pen: FxPen, state: SimState, now: number, hint: boolean): void;
  /** What an event says to `who`, if it says anything down there. */
  says(state: SimState, e: SimEvent, who: EntityId): string | undefined;
}

let view: UnderView | null = null;
export const bringUnderView = (v: UnderView): void => {
  view = v;
};
export const underView = (): UnderView | null => view;

/** Where the light in a jar is now: the fish go round whoever carries it, and never quite the same way. */
export const jarLight = (now: number): { x: number; y: number } => ({
  x: Math.round(Math.sin(now / 900) * 12 + Math.sin(now / 370) * 3),
  y: Math.round(Math.cos(now / 900) * 7),
});

/** True while a boss is under the floor and not to be drawn. */
export const isUnder = (state: SimState, id: EntityId): boolean =>
  getComp(state.entities, id, 'boss')?.under !== undefined;

/** What the Listener's Bell shows (POW-M9-09): everything alive nearby, walls or no walls, as a small cold flame. */
export function drawHeed(pen: FxPen, state: SimState, at: Vec, now: number): void {
  const left = (state.heed ?? 0) - state.tick;
  if (left <= 0) return;
  const k = Math.min(1, left / 20);
  const { ai, pos, fighter, body } = state.entities.comps;
  for (const id of ai.keys()) {
    const p = pos[id];
    if (!ai[id] || !p || fighter[id]?.state === 'dead') continue;
    const x = Math.round(p.x / SUBPX);
    const y = Math.round((p.y - (body[id]?.h ?? 0) / 2) / SUBPX);
    if (Math.hypot(x - at.x, y - at.y) > UC.bell.px) continue;
    const beat = Math.sin(now / 160 + id);
    pen.light(Layer.Overhead, x, y, 13 + 2 * beat, '#b59be8', 0.45 * k);
    pen.rect(Layer.Overhead, x - 1, y - 4, 2, 7, '#e8dcff', 0.9 * k);
    pen.rect(Layer.Overhead, x - 3, y - 1, 6, 2, '#e8dcff', 0.9 * k);
  }
}
