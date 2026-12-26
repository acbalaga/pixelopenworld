/**
 * The rules of Frostspine's dungeon rooms (POW-M9-05, regions/06-frostspine section 8): ice that thaws
 * and freezes, snow that comes down when it is dug loudly, gates for the carried flame and for half of
 * the day, places that ask for stillness, and what puts a flame out.
 */
import { FROST } from '../../content/balance/frost';
import { dungeonOfRoom } from '../../content/world/dungeons';
import { FIXTURES } from '../../content/world/fixtures';
import { len } from '../combat/geometry';
import { carriesFlame, flameOut } from '../flame';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { hasStatus } from '../mods';
import { inWater } from '../mireWater';
import type { SimState } from '../state';
import { drain } from '../statuses';
import { thawedAt } from '../slide';
import { tapOpen } from '../taps';
import { feetTile } from '../tide';
import { dayPhase, weatherAt } from '../time';

const TILE = 16;

/** Patches of ice follow the brazier over them, and answer to fire and frost in between. */
function melts(state: SimState): void {
  const by = new Map<string, boolean>();
  for (const e of state.events.list) {
    if (e.type !== 'switchChanged') continue;
    const kind = getComp(state.entities, e.id, 'fixture')?.kind;
    if (kind) by.set(kind, e.on);
  }
  const out: { x: number; y: number; w: number; h: number }[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const m = f ? FIXTURES[f.kind]?.melt : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || !m || !p) continue;
    const turned = m.by === undefined ? undefined : by.get(m.by);
    if (turned !== undefined) f.open = turned;
    // Under a lens it stands thawed for as long as the light is on it (POW-M9-08).
    if (m.by !== undefined && FIXTURES[m.by]?.type === 'lens') f.open = tapOpen(state, m.by);
    if (f.open)
      out.push({
        x: Math.floor(p.x / SUBPX / TILE),
        y: Math.floor((p.y / SUBPX - 1) / TILE),
        w: m.w,
        h: m.h,
      });
  }
  state.thawed = out.length > 0 ? out : undefined;
}

/** A loud dig: the roof comes down on whoever stands near. A thaw is quiet. */
function roofs(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (e?.type !== 'wallBroken' || e.kind === 'ember') continue;
    const f = getComp(state.entities, e.id, 'fixture');
    const fall = f ? FIXTURES[f.kind]?.falls : undefined;
    const p = getComp(state.entities, e.id, 'pos');
    if (!fall || !p) continue;
    const at = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    emit(state.events, { type: 'roofFell', id: e.id, ...at, radius: fall.radius });
    for (const a of query(state.entities, 'avatar', 'pos', 'pools')) {
      const q = getComp(state.entities, a, 'pos');
      const pools = getComp(state.entities, a, 'pools');
      if (!q || !pools || getComp(state.entities, a, 'fighter')?.state === 'dead') continue;
      if (len({ x: q.x / SUBPX - at.x, y: q.y / SUBPX - at.y }) > fall.radius) continue;
      drain(state, a, Math.ceil((pools.hpMax * fall.pct) / 100), e.id, 'hazard');
      state.frost.cold = Math.min(FROST.cold.full, state.frost.cold + fall.cold);
    }
  }
}

function open(state: SimState, id: EntityId, on: boolean): void {
  const f = getComp(state.entities, id, 'fixture');
  const body = getComp(state.entities, id, 'body');
  if (!f || f.open === on) return;
  f.open = on;
  if (body) body.solid = !on;
  emit(state.events, { type: on ? 'gateOpened' : 'gateClosed', id });
}

/** True while an avatar is close enough to a gate to be asked what they carry, or to be shut in it. */
const near = (state: SimState, id: EntityId, px: number): EntityId | null => {
  const p = getComp(state.entities, id, 'pos');
  if (!p) return null;
  for (const a of query(state.entities, 'avatar', 'pos')) {
    const q = getComp(state.entities, a, 'pos');
    if (q && len({ x: (q.x - p.x) / SUBPX, y: (q.y - p.y) / SUBPX }) <= px) return a;
  }
  return null;
};

function gates(state: SimState): void {
  const phase = dayPhase(state.worldTick);
  const night = phase === 'night' || phase === 'dusk';
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || !def) continue;
    if (def.flameGate && !f.open) {
      const who = near(state, id, FROST.flame.gatePx);
      if (who !== null && carriesFlame(state, who) === (def.flameGate === 'carried'))
        open(state, id, true);
    }
    if (def.hours) {
      const on =
        night === (def.hours === 'night') ||
        (def.tideHold !== undefined && tapOpen(state, def.tideHold));
      // Never on top of anyone: it waits until the way is clear.
      if (on || near(state, id, TILE) === null) open(state, id, on);
    }
  }
}

/**
 * Water puts the flame out, and so does leaving the dungeon it was lit in, a Waystone's road, and a
 * blizzard in the open. The wind is in `gust.ts`.
 */
function flames(state: SimState): void {
  const who = state.flame;
  if (who === undefined) return;
  const p = getComp(state.entities, who, 'pos');
  const t = p ? feetTile(p) : null;
  const left = state.events.list.some(
    (e) =>
      (e.type === 'roomChanged' && e.who === who && dungeonOfRoom(e.to) === null) ||
      (e.type === 'traveled' && e.who === who),
  );
  if (
    !t ||
    left ||
    getComp(state.entities, who, 'fighter')?.state === 'dead' ||
    inWater(state, who) ||
    thawedAt(state, t.x, t.y) ||
    hasStatus(state, who, 'wet') ||
    (p !== undefined && p !== null && weatherAt(state, p.x, p.y) === 'blizzard')
  )
    flameOut(state, who);
}

/** Runs after the fixtures and the gusts, before the bosses. */
export function frostRoomsSystem(state: SimState): void {
  melts(state);
  roofs(state);
  gates(state);
  flames(state);
}
