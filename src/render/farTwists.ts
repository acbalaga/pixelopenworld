import { FAR_VENT } from '../content/balance/unwritten';
import { PALETTE } from '../content/sprites/palette';
import { FAR_VENT_KIND } from '../content/world/unwritten/fixtures';
import { FAR_TWISTS } from '../content/world/unwritten/twists';
import { SUBPX } from '../sim/kernel/fixed';
import type { SimState } from '../sim/state';
import { ventBeat } from '../sim/systems/dungeon';
import type { DrawTwists, FarPen, FarView } from './farHook';
import { Layer } from './renderer';

/**
 * The looks of the eight twists (POW-M11-03, design/17), each to be told before the fight starts, and the
 * vents of the Warm Ground, which swell before they blow.
 */

const c = (i: number): string => PALETTE[i] as string;
const DARK = c(32);
const EARTH = c(33);
const EARTH_LIT = c(34);
const PLATE = c(18);
const PLATE_LIT = c(19);
const GLOW = c(23);
const PALE = c(3);
const SACK = c(34);
const SACK_LIT = c(35);

/** A low mound of turned earth. It heaves a little: something under it is breathing. */
function mound(pen: FarPen, x: number, y: number, now: number): void {
  const up = Math.sin(now / 520) > 0.4 ? 1 : 0;
  pen.drawRect(Layer.Objects, x - 12, y - 1, 24, 2, c(0), 0.3);
  pen.drawRect(Layer.Objects, x - 11, y - 4, 22, 4, EARTH);
  pen.drawRect(Layer.Objects, x - 8, y - 6 - up, 16, 6 + up, EARTH);
  pen.drawRect(Layer.Objects, x - 7, y - 7 - up, 9, 7 + up, EARTH_LIT);
  pen.drawRect(Layer.Objects, x - 3, y - 5 - up, 1, 5 + up, DARK);
  pen.drawRect(Layer.Objects, x + 3, y - 4, 4, 4, DARK);
  pen.drawRect(Layer.Objects, x + 4, y - 4, 3, 4, EARTH);
}

/** Plates of stone over the front of it: that way round, a blow does little. */
function plates(pen: FarPen, x: number, y: number, tall: number, facing: number): void {
  const step = Math.max(4, Math.round(tall / 5));
  if (facing === 0) return;
  for (let i = 0; i < 3; i++) {
    const across = facing === 4;
    const px = across ? x + (i - 1) * 6 - 3 : x + (facing === 2 ? 5 : -10) + (i === 1 ? 1 : 0);
    const py = across ? y - Math.round(tall * 0.36) + (i === 1 ? 1 : 0) : y - 2 - (i + 1) * step;
    pen.drawRect(Layer.Overhead, px - 1, py - 1, 7, 7, c(0));
    pen.drawRect(Layer.Overhead, px, py, 5, 5, PLATE);
    pen.drawRect(Layer.Overhead, px, py, 5, 2, PLATE_LIT);
  }
}

/** A line of motes to the other of the pair while it is near enough to cover this one's back. */
function tie(pen: FarPen, state: SimState, id: number, x: number, y: number, tall: number): void {
  const { ai, pos, fighter } = state.entities.comps;
  const spawner = ai[id]?.spawner ?? -1;
  if (spawner < 0) return;
  // Each pair is tied once, by the one with the lower number.
  for (let other = id + 1; other < state.entities.capacity; other++) {
    const p = pos[other];
    if (!state.entities.alive[other] || ai[other]?.spawner !== spawner || !p) continue;
    if (fighter[other]?.state === 'dead') continue;
    const dx = p.x / SUBPX - x;
    const dy = p.y / SUBPX - y;
    if (Math.hypot(dx, dy) > (FAR_TWISTS.paired.twinPx ?? 0)) continue;
    for (let i = 1; i < 6; i++)
      pen.drawRect(
        Layer.Overhead,
        Math.round(x + (dx * i) / 6) - 1,
        Math.round(y - tall / 2 + (dy * i) / 6) - 1,
        2,
        2,
        PALE,
        0.85,
      );
  }
}

const drawTwists: DrawTwists = (pen, state, id, twists, { x, y, tall, facing }, now) => {
  const ai = state.entities.comps.ai[id];
  const has = (t: (typeof twists)[number]): boolean => twists.includes(t);
  if (ai?.state === 'buried') {
    mound(pen, x, y, now);
    return { scale: 1, hidden: true };
  }
  const scale = has('old') ? (FAR_TWISTS.old.sizePct ?? 100) / 100 : 1;
  if (state.entities.comps.fighter[id]?.state === 'dead') return { scale, hidden: false };
  if (has('bright')) {
    const r = FAR_TWISTS.bright.lightPx ?? 0;
    pen.drawLight(Layer.Grade, x, y - tall / 2, r * (1 + 0.04 * Math.sin(now / 260)), GLOW, 0.34);
  }
  if (has('paired')) tie(pen, state, id, x, y, tall);
  if (has('shelled')) plates(pen, x, y, tall, facing);
  if (has('loud')) {
    // Two short arcs off either side of its head, over and over: it can't keep quiet.
    const k = (now % 1100) / 1100;
    const out = 7 + Math.round(8 * k);
    const top = y - Math.round(tall) + 4;
    for (const s of [-1, 1]) {
      const px = x + s * out - (s < 0 ? 1 : 0);
      pen.drawRect(Layer.Overhead, px, top, 2, 5, PALE, 1 - k);
      pen.drawRect(Layer.Overhead, px - s, top - 2, 2, 2, PALE, 1 - k);
      pen.drawRect(Layer.Overhead, px - s, top + 5, 2, 2, PALE, 1 - k);
    }
  }
  if (has('restless')) {
    // It never lets the dust under it settle.
    const k = (now % 420) / 420;
    for (const s of [-1, 1])
      pen.drawRect(
        Layer.Detail,
        x + s * (5 + Math.round(7 * k)) - 1,
        y - 1 - Math.round(3 * k),
        3,
        2,
        PALE,
        0.7 * (1 - k),
      );
  }
  if (has('thieving')) {
    // Somebody else's bag, over its back.
    const side = facing === 2 ? -1 : 1;
    const bx = x + side * 5;
    const by = y - Math.round(tall * 0.52);
    pen.drawRect(Layer.Overhead, bx - 4, by - 1, 8, 8, c(0));
    pen.drawRect(Layer.Overhead, bx - 3, by, 6, 6, SACK);
    pen.drawRect(Layer.Overhead, bx - 3, by, 3, 3, SACK_LIT);
    pen.drawRect(Layer.Overhead, bx - 1, by - 3, 3, 3, c(0));
    pen.drawRect(Layer.Overhead, bx, by - 2, 1, 2, SACK_LIT);
  }
  return { scale, hidden: false };
};

/** The ground swells for a second, a ring closing on the vent, and then the steam goes up. */
function drawGround(pen: FarPen, state: SimState, now: number): void {
  const { fixture, pos } = state.entities.comps;
  const V = FAR_VENT.blow;
  for (const id of fixture.keys()) {
    const p = pos[id];
    if (fixture[id]?.kind !== FAR_VENT_KIND || !p) continue;
    const x = Math.round(p.x / SUBPX);
    const y = Math.round(p.y / SUBPX) - 6;
    const t = ventBeat(state.tick, p, V.period);
    if (t < V.telegraph) {
      const k = t / V.telegraph;
      const r = V.radius * (1.2 - 0.2 * k);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const dot = k > 0.7 ? 3 : 2;
        pen.drawRect(
          Layer.Detail,
          Math.round(x + Math.cos(a) * r) - 1,
          Math.round(y + Math.sin(a) * r * 0.7) - 1,
          dot,
          2,
          k > 0.7 ? PALE : GLOW,
          0.35 + 0.6 * k,
        );
      }
    } else if (t < V.telegraph + V.active) {
      const k = (t - V.telegraph) / V.active;
      for (let i = 0; i < 9; i++) {
        // A column that climbs and spreads: the puffs near the vent are small and thick, the high ones thin.
        const high = ((i + 1) / 9) * Math.min(1, 0.35 + k);
        const w = 4 + Math.round(high * 9) + (i % 3);
        const side = Math.round(Math.sin(i * 2.4 + now / 130) * (1 + high * 8));
        const at = { x: x + side - (w >> 1), y: y - Math.round(high * 46) };
        const alpha = 0.7 * (1 - 0.6 * high) * (1 - k * k);
        pen.drawRect(Layer.Overhead, at.x + 1, at.y, w - 2, w, PALE, alpha);
        pen.drawRect(Layer.Overhead, at.x, at.y + 1, w, w - 2, PALE, alpha);
      }
    }
  }
}

export const FAR_VIEW: FarView = { twists: drawTwists, ground: drawGround };
