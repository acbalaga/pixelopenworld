import { FAR, FAR_SITES as S } from '../../../content/balance/unwritten';
import { OUTPOST_NAMES as N, TRACK_OUTPOSTS } from '../../../content/world/unwritten/names';
import type { FarWayId } from '../../../content/world/unwritten/ways';
import { h32 } from '../fill/roll';
import { ashore, farDistance, LANDINGS, nearLanding, trackAt, trackStray } from './edge';

/**
 * The outposts (POW-M11-06, design/17): one to a cell of a lattice, in no pattern, the same for everybody.
 * The four cells the old tracks end in have theirs at the end of the track. An outpost's id is its cell, and
 * everything else about it is worked out from that, on any map: `stones.ts` asks for a stone's place here.
 */
export interface Outpost {
  id: string;
  /** Its cell. */
  ox: number;
  oy: number;
  /** The chunk it stands in. The whole of it fits in one. */
  cx: number;
  cy: number;
  /** The tile of its Waystone, and which of the ruined forms it has. */
  x: number;
  y: number;
  form: number;
  name: string;
  /** The way out whose track ends here. */
  way?: FarWayId;
}

const { seed, footprint: F } = FAR;
const SALT = { spot: 301, form: 302, first: 303, second: 304 } as const;
const T = 32;
/** The eight forms (`FAR_OUTPOSTS`), and tries at a spot in a cell. */
export const FORMS = 8;
const TRIES = 24;
/** How far in from the edge of its chunk a Waystone stands, so the whole of the ruin fits. */
const INSET = { x: 11, top: 10, foot: 12 } as const;

export const outpostId = (ox: number, oy: number): string => `o.${ox},${oy}`;
const cellOf = (c: number, from: number): number => Math.floor((c - from) / S.cell);

/** The cells the old tracks end in, and the chunk each ends in. */
const ENDS: ReadonlyMap<string, { way: FarWayId; x: number; y: number }> = new Map(
  LANDINGS.map(({ way, x, y }) => {
    const long = FAR.track.length;
    const off = trackStray(way, long);
    const at = {
      x: x + way.dir.x * long + (way.dir.x === 0 ? off : 0),
      y: y + way.dir.y * long + (way.dir.y === 0 ? off : 0),
    };
    const cell = outpostId(cellOf(Math.floor(at.x / T), F.x), cellOf(Math.floor(at.y / T), F.y));
    return [cell, { way: way.id, ...at }];
  }),
);

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Whether an outpost can stand in a chunk: dry, clear of the wall, and beside no track but its own. */
function stands(cx: number, cy: number): boolean {
  if (farDistance(cx, cy) < S.fromWall) return false;
  const inside = cx >= F.x && cy >= F.y && cx < F.x + F.w && cy < F.y + F.h;
  if (inside) return false;
  const [x, y] = [cx * T + 16, cy * T + 16];
  return ashore(x, y) > S.fromShore && !trackAt(x, y, S.fromTrack) && !nearLanding(x, y, T);
}

const known = new Map<string, Outpost | null>();

/** The outpost of a cell, or null where the cell is all sea or all Continent. */
export function outpostOfCell(ox: number, oy: number): Outpost | null {
  const id = outpostId(ox, oy);
  const have = known.get(id);
  if (have !== undefined) return have;
  if (known.size > 512) known.clear();
  const made = make(ox, oy, id);
  known.set(id, made);
  return made;
}

function make(ox: number, oy: number, id: string): Outpost | null {
  const pick = (salt: number, n: number, k = 0): number => h32(seed + k, ox, oy, salt) % n;
  const end = ENDS.get(id);
  const form = pick(SALT.form, FORMS);
  if (end) {
    const [cx, cy] = [Math.floor(end.x / T), Math.floor(end.y / T)];
    return {
      ...{ id, ox, oy, cx, cy, form },
      x: cx * T + clamp(end.x - cx * T, INSET.x, T - 1 - INSET.x),
      y: cy * T + clamp(end.y - cy * T, INSET.top, T - 1 - INSET.foot),
      name: TRACK_OUTPOSTS[end.way],
      way: end.way,
    };
  }
  const half = Math.floor(S.cell / 2);
  const span = 2 * S.jitter + 1;
  for (let k = 0; k < TRIES; k++) {
    const cx = F.x + ox * S.cell + half - S.jitter + pick(SALT.spot, span, 2 * k);
    const cy = F.y + oy * S.cell + half - S.jitter + pick(SALT.spot, span, 2 * k + 1);
    if (!stands(cx, cy)) continue;
    // The first word goes by where the cell is, so that none near it can have the same.
    const n = (ox * 5 + oy * 7 + SALT.first) % N.first.length;
    const first = N.first[(n + N.first.length) % N.first.length] as string;
    const second = N.second[pick(SALT.second, N.second.length)] as string;
    return {
      ...{ id, ox, oy, cx, cy, form },
      x: cx * T + 16,
      y: cy * T + 15,
      name: `${first} ${second}`,
    };
  }
  return null;
}

/** The outpost an id names, or null for an id that names none. */
export function outpostById(id: string): Outpost | null {
  const m = /^o\.(-?\d{1,7}),(-?\d{1,7})$/.exec(id);
  const o = m ? outpostOfCell(Number(m[1]), Number(m[2])) : null;
  return o?.id === id ? o : null;
}

/** The outpost that stands in a chunk, if one does. */
export function outpostIn(cx: number, cy: number): Outpost | null {
  const o = outpostOfCell(cellOf(cx, F.x), cellOf(cy, F.y));
  return o && o.cx === cx && o.cy === cy ? o : null;
}

/** The outpost nearest to a tile. */
export function nearestOutpost(x: number, y: number): Outpost | null {
  const ox = cellOf(Math.floor(x / T), F.x);
  const oy = cellOf(Math.floor(y / T), F.y);
  let best: Outpost | null = null;
  let d = Infinity;
  for (let r = 0; r <= 4 && !best; r++)
    for (let j = -r - 1; j <= r + 1; j++)
      for (let i = -r - 1; i <= r + 1; i++) {
        const o = outpostOfCell(ox + i, oy + j);
        const to = o ? (o.x - x) ** 2 + (o.y - y) ** 2 : Infinity;
        if (to < d) [best, d] = [o, to];
      }
  return best;
}
