/**
 * What the Glass Desert's dungeon rooms show (POW-M9-07): the other you in the glass, the Noon Lion as five
 * of itself or only in the glass, the signs on their hooks, the queue shuffling up, and the shade once a
 * sail is hauled over the noon room. All of it is read from the sim's state, so none of it is saved.
 */
import { findBoss } from '../content/registry';
import { FIXTURES } from '../content/world/fixtures';
import { currentRegion } from '../sim/region';
import { roomAt } from '../content/world/rooms';
import { getComp, type EntityId } from '../sim/kernel/entities';
import { SUBPX } from '../sim/kernel/fixed';
import { otherAt } from '../sim/mirrorRoom';
import type { SimState } from '../sim/state';
import { feetTile } from '../sim/tide';
import { tapOpen } from '../sim/taps';
import type { FxPen } from './dungeonFx';
import { Layer } from './renderer';

const TILE = 16;
type Facing = 0 | 2 | 4 | 6;
const ACROSS: Readonly<Record<number, Facing>> = { 0: 0, 2: 6, 4: 4, 6: 2 };
const OVER: Readonly<Record<number, Facing>> = { 0: 4, 2: 2, 4: 0, 6: 6 };

/** Where somebody shows in the glass of the room they are in, in px, and which way they face there. */
export function inTheGlass(
  state: SimState,
  id: EntityId,
  facing: number,
): { x: number; y: number; facing: Facing } | null {
  const p = getComp(state.entities, id, 'pos');
  if (!p || state.region !== 'glass_desert') return null;
  const t = feetTile(p);
  const room = roomAt(t.x, t.y, currentRegion(state));
  const m = room?.mirror;
  if (!room || !m) return null;
  if (m.view && m.row !== undefined) {
    // A glass across the back of the room: the whole floor shows in the strip behind it.
    const top = (room.y0 + m.row) * TILE;
    const foot = top + TILE;
    const deep = (room.y1 - 1) * TILE - foot;
    const y = Math.round(p.y / SUBPX);
    if (y < foot) return null;
    const shown = (m.row - 1) * TILE;
    return {
      x: Math.round(p.x / SUBPX),
      y: Math.round(top - ((y - foot) * shown) / Math.max(1, deep)) + 2,
      facing: OVER[facing] ?? 4,
    };
  }
  const o = otherAt(state, p, getComp(state.entities, id, 'body')?.h ?? 0);
  if (!o) return null;
  const across = m.col !== undefined || m.flip ? (ACROSS[facing] ?? 4) : (facing as Facing);
  return {
    x: Math.round(o.x / SUBPX),
    y: Math.round(o.y / SUBPX),
    facing: m.row !== undefined || m.flip ? (OVER[across] ?? 4) : across,
  };
}

/**
 * What the view follows in a room with a glass across it: the middle of the two of you, so both are seen,
 * or null where the view is too short for that and follows you.
 */
export function betweenTheTwo(
  state: SimState,
  who: EntityId,
  shows: (tall: number) => boolean,
): number | null {
  const p = getComp(state.entities, who, 'pos');
  const g = p && inTheGlass(state, who, 0);
  if (!p || !g) return null;
  const t = feetTile(p);
  const room = roomAt(t.x, t.y, currentRegion(state));
  if (room?.mirror?.view || !shows((room!.y1 - room!.y0 - 1) * TILE)) return null;
  return (p.y / SUBPX + g.y) / 2;
}

/** How a boss shows in the phase it is in: as five, or only in the glass. */
export function bossShows(state: SimState, id: EntityId): 'five' | 'glass' | undefined {
  const b = getComp(state.entities, id, 'boss');
  if (!b || getComp(state.entities, id, 'fighter')?.state === 'dead') return undefined;
  return findBoss(b.id)?.phases[b.phase]?.shows;
}

/** The px a waiting clerk has shuffled up: they move while the eye is shut, and stop when it opens. */
export function shuffle(eyeOpen: boolean, at: number, now: number): number {
  return eyeOpen ? 0 : Math.round(Math.abs(Math.sin(now / 260 + at)) * 3);
}

/** The sign a hook holds, as the sprite that hangs on it. */
export const signSprite = (item: string | undefined): string | undefined =>
  item?.startsWith('item.rule_') ? `prop.hr_sign_${item.slice('item.rule_'.length)}` : undefined;

/** Over the noon room: the light the lion lies in, or the shade of three sails. */
export function drawNoonRoom(pen: FxPen, state: SimState, who: EntityId, now: number): void {
  const p = getComp(state.entities, who, 'pos');
  if (!p || state.region !== 'glass_desert') return;
  const t = feetTile(p);
  const room = roomAt(t.x, t.y, currentRegion(state));
  if (!room?.mirror?.view) return;
  const top = (room.y0 + (room.mirror.row ?? 0) + 1) * TILE;
  const w = (room.x1 - room.x0) * TILE;
  if (tapOpen(state, 'fixture.ms_winch')) {
    pen.rect(Layer.Overhead, room.x0 * TILE, top, w, room.y1 * TILE - top, '#1f2f6b', 0.3);
    return;
  }
  for (const [id, b] of state.entities.comps.boss.entries()) {
    const at = b ? getComp(state.entities, id, 'pos') : undefined;
    const def = b ? findBoss(b.id) : undefined;
    if (!b || !at || !def?.basks?.phases.includes(b.phase) || b.basked) continue;
    const k = 0.34 + 0.06 * Math.sin(now / 300);
    const x = Math.round(at.x / SUBPX);
    const y = Math.round(at.y / SUBPX);
    pen.light(Layer.Overhead, x, y - 8, 44, '#ffd96a', k);
    pen.rect(Layer.Overhead, x - 14, y - 96, 28, 92, '#ffe9a8', 0.16, 'lighter');
  }
}

/** True for a fixture drawn by its own rule here, with what to draw for it. */
export function desertFixture(
  state: SimState,
  id: EntityId,
  now: number,
): { sprite: string; dx: number } | undefined {
  const f = getComp(state.entities, id, 'fixture');
  const sprite = f ? FIXTURES[f.kind]?.sprite : undefined;
  if (sprite === 'prop.gd_queue_clerk')
    return { sprite, dx: shuffle(tapOpen(state, 'fixture.gm5_eye'), id, now) };
  // One jar of the forty: its lid goes up and down.
  if (sprite === 'prop.gd_jar_breathing' && !f?.open && Math.floor(now / 900) % 3 === 0)
    return { sprite: 'fx.gd_jar_breath', dx: 0 };
  return undefined;
}
