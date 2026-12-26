/**
 * What the Undercroft shows (POW-M9-09): a rope paid out along the floor, the light the shoal gives, where the
 * Taproot is under the ground, and the light a jar or a lantern throws round whoever carries it. All of it
 * is read from the sim's state, so none of it is saved.
 */
import { findBoss } from '../content/registry';
import { FIXTURES } from '../content/world/fixtures';
import { getComp, type EntityId } from '../sim/kernel/entities';
import { SUBPX, type Vec } from '../sim/kernel/fixed';
import type { SimState } from '../sim/state';
import { inUndercroft } from '../sim/undercroft';
import type { FxPen } from './dungeonFx';
import { Layer } from './renderer';

const TILE = 16;
const ROPE = '#d9b382';
const ROPE_SHADE = '#5a3a26';

/** A line of rope from point to point, twisted light and dark, with its shadow under it. */
function drawRope(pen: FxPen, pts: readonly Vec[]): void {
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2));
    for (let k = 0; k < steps; k++, n++) {
      const x = Math.round(a.x + ((b.x - a.x) * k) / steps);
      const y = Math.round(a.y + ((b.y - a.y) * k) / steps);
      pen.rect(Layer.Detail, x, y + 1, 2, 2, ROPE_SHADE, 0.7);
      pen.rect(Layer.Detail, x, y, 2, 1, n % 3 === 0 ? '#a9794f' : ROPE);
    }
  }
}

/** Where the light in a jar is now: the fish go round whoever carries it, and never quite the same way. */
export const jarLight = (now: number): { x: number; y: number } => ({
  x: Math.round(Math.sin(now / 900) * 12 + Math.sin(now / 370) * 3),
  y: Math.round(Math.cos(now / 900) * 7),
});

/** True while a boss is under the floor and not to be drawn. */
export const isUnder = (state: SimState, id: EntityId): boolean =>
  getComp(state.entities, id, 'boss')?.under !== undefined;

/** Over the floor and under everybody on it. `at` is the hand of whoever is playing, px. */
export function drawUndercroft(pen: FxPen, state: SimState, at: Vec, now: number): void {
  if (!inUndercroft(state)) return;
  for (const t of state.tied ?? []) drawRope(pen, t);
  if (state.rope) drawRope(pen, [...state.rope.pts, { x: at.x, y: at.y }]);
  let dark = false;
  for (const [id, b] of state.entities.comps.boss.entries()) {
    if (!b) continue;
    if (b.id === 'boss.lanternjaw' && b.chanUntil !== undefined) dark = true;
    const home = getComp(state.entities, id, 'ai')?.home;
    const hole = b.hole === undefined ? undefined : findBoss(b.id)?.rises?.holes[b.hole];
    if (b.under === undefined || !home) continue;
    // The ground over it: heaped up, and not keeping still.
    const [dx, dy] = hole?.at ?? [0, 0];
    const x = Math.round(home.x / SUBPX) + dx * TILE;
    const y = Math.round(home.y / SUBPX) + dy * TILE;
    const beat = Math.floor(now / 90);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 12 + ((i * 7 + beat) % 5);
      const px = Math.round(x + Math.cos(a) * r);
      const py = Math.round(y - 4 + Math.sin(a) * r * 0.6);
      pen.rect(Layer.Detail, px - 2, py - 1, 4, 3, i % 2 ? '#7a4a2c' : '#5a3a26');
      pen.rect(Layer.Detail, px - 2, py - 1, 3, 1, '#b0764a');
    }
  }
  if (dark) return;
  for (const [id, f] of state.entities.comps.fixture.entries()) {
    if (!f || FIXTURES[f.kind]?.sprite !== 'prop.uc_shoal') continue;
    const p = getComp(state.entities, id, 'pos');
    if (!p) continue;
    const x = Math.round(p.x / SUBPX);
    const y = Math.round(p.y / SUBPX) - 6;
    pen.light(Layer.Grade, x, y, 62 + 3 * Math.sin(now / 300), '#8fe3d8', 0.34);
    pen.light(Layer.Grade, x, y, 26, '#e8fff8', 0.3);
  }
}
