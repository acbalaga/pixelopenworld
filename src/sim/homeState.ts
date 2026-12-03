import { STARTER_PIECES } from '../content/furniture/pieces';

/**
 * The saved shape of the player's rooms (POW-M6-07). Kept apart from `home.ts` so the state module
 * can build and load it without pulling in the rules.
 */

/** One piece standing in a room. Saved. */
export interface Placed {
  /** The piece id (`straw_bed`). */
  piece: string;
  /** Top left of its footprint on the room's floor grid. A wall piece has y -1. */
  x: number;
  y: number;
  /** Quarter turns, 0 to 3. Wall pieces and rugs of a square footprint are never turned. */
  rot: number;
  /** The fixture entity that stands for it. 0 until the first tick has made it. */
  e: number;
  /** A planter: the tick its herb began to grow. */
  t?: number;
}

/** Every room the player has furnished, by interior id. Saved. */
export interface HomeState {
  rooms: Record<string, Placed[]>;
  /** The house plot the player owns (1 or 2), or 0 for none. One house per player, kept forever. */
  house: number;
  /** The tick the next visit is due, or 0 until the player is first at home. */
  nextVisit: number;
  /** The friend who is visiting now, or null. */
  visit: Visit | null;
}

/**
 * A Traveler at Friend or better, visiting the player's house. Lines are stored as a template and
 * the piece it names, so the text is the UI's and the sim keeps only what was said about what.
 */
export interface Visit {
  /** The Traveler's slot. */
  slot: number;
  /** The tick the visit began and the tick it ends. */
  from: number;
  until: number;
  /** The floor tile the visitor stands on. */
  at: { x: number; y: number };
  lines: { t: number; piece: string }[];
  /** How many of the lines are said. */
  said: number;
}

/** The inn room as it begins: the straw bed along the back wall and the small chest by it. */
export function innStart(): Placed[] {
  const at: Record<string, [number, number]> = { straw_bed: [3, 0], small_chest: [2, 0] };
  return STARTER_PIECES.map((piece) => ({
    piece,
    x: (at[piece] as [number, number])[0],
    y: (at[piece] as [number, number])[1],
    rot: 0,
    e: 0,
  }));
}

export function newHome(): HomeState {
  return { rooms: { 'interior.inn_room': innStart() }, house: 0, nextVisit: 0, visit: null };
}

/** A loaded home, or a new one if the save has none. Pieces the player stored stay stored. */
export function normalHome(raw: HomeState | undefined): HomeState {
  if (!raw || typeof raw.rooms !== 'object' || raw.rooms === null) return newHome();
  const rooms: Record<string, Placed[]> = {};
  for (const [id, list] of Object.entries(raw.rooms))
    rooms[id] = Array.isArray(list)
      ? list.map((p) => ({ ...p, e: p.e ?? 0, rot: p.rot ?? 0 }))
      : [];
  const house = Number.isInteger(raw.house) && raw.house >= 0 && raw.house <= 2 ? raw.house : 0;
  const nextVisit = Number.isSafeInteger(raw.nextVisit) && raw.nextVisit >= 0 ? raw.nextVisit : 0;
  const v = raw.visit;
  const visit =
    v && Number.isInteger(v.slot) && Array.isArray(v.lines) && v.at && Number.isInteger(v.until)
      ? v
      : null;
  return { rooms, house, nextVisit, visit };
}
