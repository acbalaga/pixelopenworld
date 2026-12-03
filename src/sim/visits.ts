import { HOUSING as H } from '../content/balance/housing';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import { TIME } from '../content/balance/time';
import { HOUSES } from '../content/world/interiors';
import { DAY_TICKS } from './farming';
import { interiorOf, whyNot } from './home';
import type { Placed } from './homeState';
import { isOwnHouse } from './housing';
import { query } from './kernel/entities';
import { emit } from './kernel/events';
import { int } from './kernel/rng';
import type { SimState } from './state';
import { friendSlots } from './travelers/social';

/**
 * Friends visiting the house (POW-M6-13, design/05 Housing). A Traveler at Friend or better calls
 * about once an in-game week while the player is at home, stays a few minutes and says one to three
 * lines, each naming a piece that is in the room. The sim keeps which template was said about which
 * piece, and the UI turns it into text, so a line can only ever name a placed piece.
 */

/** How many line templates there are. The UI has one text for each. */
export const VISIT_TEMPLATES = 8;

export const VISIT_TICKS = H.visit.minutes * TIME.ticksPerMinute;

/** The free floor tile nearest the middle of a room, where the visitor stands. */
function standing(state: SimState, room: (typeof HOUSES)[number], list: readonly Placed[]) {
  const stool = PIECE_BY_ID['stool']!;
  let best: { x: number; y: number } | null = null;
  let bestD = Infinity;
  for (let y = 0; y < room.h; y++)
    for (let x = 0; x < room.w; x++) {
      if (whyNot(room, stool, x, y, 0, list) !== null) continue;
      const d = Math.abs(x - (room.w - 1) / 2) + Math.abs(y - (room.h - 1) / 2);
      if (d < bestD) {
        bestD = d;
        best = { x, y };
      }
    }
  return best;
}

/** Once a tick: begins, runs and ends visits. */
export function visitSystem(state: SimState): void {
  const h = state.home;
  if (h.house === 0) return;
  const who = query(state.entities, 'avatar', 'pos')[0];
  if (who === undefined) return;
  const room = interiorOf(state, who);
  const home = room !== null && isOwnHouse(state, room.id);
  const v = h.visit;
  if (v) {
    if (!home || state.tick >= v.until) {
      h.visit = null;
      return;
    }
    // The lines are spread over the visit, the first soon after they arrive.
    const span = Math.floor((v.until - v.from) / (v.lines.length + 1));
    while (v.said < v.lines.length && state.tick >= v.from + span * (v.said + 1)) {
      const line = v.lines[v.said]!;
      v.said++;
      emit(state.events, { type: 'visitorSays', who, slot: v.slot, t: line.t, piece: line.piece });
    }
    return;
  }
  if (!home || !room) return;
  if (h.nextVisit === 0) {
    h.nextVisit = state.tick + DAY_TICKS;
    return;
  }
  if (state.tick < h.nextVisit) return;
  const list = (h.rooms[room.id] ?? []).filter((o) => PIECE_BY_ID[o.piece]);
  const friends = friendSlots(state);
  const at = standing(state, room, list);
  // Nobody to visit, nothing to talk about, or nowhere to stand: look again tomorrow.
  if (friends.length === 0 || list.length === 0 || !at) {
    h.nextVisit = state.tick + DAY_TICKS;
    return;
  }
  const rng = state.rng.world;
  const slot = friends[int(rng, 0, friends.length - 1)]!;
  const n = Math.min(int(rng, H.visit.lines[0], H.visit.lines[1]), list.length);
  const pool = [...list];
  const lines: { t: number; piece: string }[] = [];
  for (let i = 0; i < n; i++) {
    const o = pool.splice(int(rng, 0, pool.length - 1), 1)[0]!;
    lines.push({ t: int(rng, 0, VISIT_TEMPLATES - 1), piece: o.piece });
  }
  h.visit = { slot, from: state.tick, until: state.tick + VISIT_TICKS, at, lines, said: 0 };
  // About a week, give or take a day, so visits do not fall on the same hour.
  h.nextVisit = state.tick + H.visit.everyDays * DAY_TICKS + int(rng, -DAY_TICKS, DAY_TICKS);
  emit(state.events, { type: 'visitorArrived', who, slot });
}

/** Where the visitor stands, as a foot point in pixels, or null. */
export function visitorSpot(state: SimState): { slot: number; x: number; y: number } | null {
  const v = state.home.visit;
  const room = HOUSES[state.home.house - 1];
  if (!v || !room) return null;
  return {
    slot: v.slot,
    x: (room.floorOrigin.x + v.at.x) * 16 + 8,
    y: (room.floorOrigin.y + v.at.y) * 16 + 14,
  };
}
