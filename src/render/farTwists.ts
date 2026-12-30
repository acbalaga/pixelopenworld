import { FAR_VENT } from '../content/balance/unwritten';
import { PALETTE } from '../content/sprites/palette';
import { FAR_VENT_KIND } from '../content/world/unwritten/fixtures';
import { FAR_ROOM, isBelow, slotOf } from '../content/world/unwritten/slot';
import { THEME_BY_ID } from '../content/world/dungeons/themes';
import { FAR_THEME } from '../content/world/unwritten/rooms';
import { FAR_FIXTURE } from '../content/world/unwritten/finds';
import { FAR_TWISTS } from '../content/world/unwritten/twists';
import { SUBPX } from '../sim/kernel/fixed';
import type { SimState } from '../sim/state';
import { ventBeat } from '../sim/systems/dungeon';
import { dungeonIn } from '../sim/world/far/below';
import type { FxRoom } from './dungeonFx';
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

/** A thin column over a fire that is still warm: it leans as it climbs, and shows over the trees. */
function drawSmoke(pen: FarPen, x: number, y: number, now: number): void {
  const PUFFS = 14;
  for (let i = 0; i < PUFFS; i++) {
    const k = (i + (now % 900) / 900) / PUFFS;
    const w = 3 + Math.round(k * 7);
    const lean = Math.round(k * k * 26 + Math.sin(now / 900 + k * 5) * 3 * k);
    pen.drawRect(
      Layer.Overhead,
      x + lean - (w >> 1),
      y - 6 - Math.round(k * 150),
      ...([w, w, PALE, 0.42 * (1 - k)] as const),
    );
  }
}

/** A lamp on a long rope from a leaning pole. The wind never lets it hang still. */
function drawLamp(pen: FarPen, x: number, y: number, now: number): void {
  for (let k = 0; k < 44; k++)
    pen.drawRect(Layer.Overhead, x - 12 + (k >> 2), y + 6 - k, 2, 1, EARTH);
  const swing = Math.sin(now / 900) * 13;
  const [tx, ty] = [x - 1, y - 38];
  for (let k = 0; k < 24; k++)
    pen.drawRect(Layer.Overhead, tx + Math.round((swing * k) / 24), ty + k, 1, 1, PALE, 0.8);
  const lx = tx + Math.round(swing);
  pen.drawRect(Layer.Overhead, lx - 3, ty + 23, 7, 8, c(0));
  pen.drawRect(Layer.Overhead, lx - 2, ty + 24, 5, 6, GLOW);
  pen.drawRect(Layer.Overhead, lx - 1, ty + 25, 2, 3, PALE);
  pen.drawLight(Layer.Grade, lx, ty + 27, 76, GLOW, 0.5);
}

/** Five birds that keep circling one spot: something is down there. */
function drawBirds(pen: FarPen, x: number, y: number, now: number): void {
  for (let i = 0; i < 5; i++) {
    const a = now / (2600 + i * 260) + i * 1.3;
    const bx = x + Math.round(Math.cos(a) * (26 + i * 7));
    const by = y - 66 - i * 5 + Math.round(Math.sin(a) * 12);
    // The wings beat now and then, and are held out for the rest of the way round.
    const flap = Math.floor(now / 140 + i * 3) % 12 < 4 ? Math.floor(now / 140) % 2 : 0;
    pen.drawRect(Layer.Overhead, bx - 1, by, 2, 2, c(0));
    for (const s of [-1, 1])
      pen.drawRect(Layer.Overhead, bx + s * 3 - 1, by - 1 + flap * 2, 3, 1, c(0));
  }
}

/** The ground swells for a second, a ring closing on the vent, and then the steam goes up. */
function drawGround(pen: FarPen, state: SimState, now: number): void {
  const { fixture, pos } = state.entities.comps;
  const V = FAR_VENT.blow;
  for (const id of fixture.keys()) {
    const p = pos[id];
    const kind = fixture[id]?.kind;
    if (!p) continue;
    const x = Math.round(p.x / SUBPX);
    const y = Math.round(p.y / SUBPX) - 6;
    if (kind === FAR_FIXTURE.smoke) drawSmoke(pen, x, y, now);
    if (kind === FAR_FIXTURE.birds) drawBirds(pen, x, y, now);
    if (kind === FAR_FIXTURE.lamp) drawLamp(pen, x, y, now);
    if (kind !== FAR_VENT_KIND) continue;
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

/** What stops a line of studs on a floor. */
const WALLS: ReadonlySet<string> = new Set(['#', 'O', '~', '_']);
/** The dungeon last drawn: the player is only ever in one. */
let below: { key: string; room: FxRoom } | null = null;

function roomBelow(tx: number, ty: number): FxRoom | undefined {
  if (!isBelow(ty)) return undefined;
  const slot = slotOf(tx, ty);
  const key = `${FAR_ROOM}.${slot.gx}.${slot.gy}`;
  if (below?.key === key) return below.room;
  const d = dungeonIn(slot);
  const theme = d && THEME_BY_ID.get(FAR_THEME[d.land]);
  if (!d || !theme) return undefined;
  const room = { id: key, theme, map: d.layout.rows, solid: WALLS, x0: d.x, y0: d.y };
  below = { key, room };
  return room;
}

export const FAR_VIEW: FarView = { twists: drawTwists, ground: drawGround, room: roomBelow };
