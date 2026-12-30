import { FAR_ROOMS, type FarRoomKind } from '../../../content/world/unwritten/rooms';
import { h32 } from '../fill/roll';

/**
 * Puts a small dungeon together from the rooms of `rooms.ts` (POW-M11-04), by a number alone. The numbers
 * the game uses are the ones that passed every check when it was built (`tools/bake-far-dungeons`), so a
 * phone only ever builds a dungeon that is known to be sound.
 */
export const ROOM = 13;
/** Rooms across and down that a dungeon may take up. */
export const CELLS = 4;
export const SIZE = ROOM * CELLS;
const MID = (ROOM - 1) / 2;

export interface FarThing {
  /** What is drawn there (`rooms.ts`), or `g` for the gate that a puzzle opens. */
  ch: string;
  x: number;
  y: number;
  /** The room it is in, by its place in the dungeon. */
  room: number;
}
export interface FarRoom {
  kind: FarRoomKind;
  name: string;
  col: number;
  row: number;
}
export interface FarLayout {
  /** The whole of it as one picture: walls, floors, pools and drops. The things in it are kept apart. */
  rows: string[];
  things: FarThing[];
  rooms: FarRoom[];
  /** Which room opens into which, and whether a gate stands between them. */
  ways: { from: number; to: number; gated: boolean }[];
}

const SALT = { long: 341, side: 342, step: 343, kind: 344, pick: 345 } as const;
const STEPS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
/** What stays in the picture. Everything else is a thing. */
const GROUND = '#.O~_';

const POOL = Object.fromEntries(
  Object.entries(FAR_ROOMS).map(([k, all]) => [k, Object.entries(all)]),
) as Record<FarRoomKind, [string, readonly string[]][]>;

/** The dungeon a number stands for, or null for a number that runs into a corner. */
export function farLayout(n: number): FarLayout | null {
  const ask = (k: number, salt: number, of: number): number => h32(n, k, 0, salt) % of;
  const taken = new Set<string>();
  const main = 3 + ask(0, SALT.long, 3);
  const rooms: FarRoom[] = [];
  const ways: FarLayout['ways'] = [];
  const used = new Set<string>();
  const add = (kind: FarRoomKind, col: number, row: number): number => {
    const list = POOL[kind].filter(([name]) => !used.has(name));
    const [name] = list[ask(rooms.length, SALT.pick, list.length)] as [string, unknown];
    used.add(name);
    taken.add(`${col},${row}`);
    rooms.push({ kind, name, col, row });
    return rooms.length - 1;
  };
  /** A free cell beside one, tried in an order of the number's own. */
  const beside = (col: number, row: number, k: number): [number, number] | null => {
    const from = ask(k, SALT.step, 4);
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = STEPS[(from + i) % 4] as readonly [number, number];
      const [c, r] = [col + dx, row + dy];
      if (c >= 0 && r >= 0 && c < CELLS && r < CELLS && !taken.has(`${c},${r}`)) return [c, r];
    }
    return null;
  };
  let at: [number, number] = [ask(1, SALT.step, CELLS), ask(2, SALT.step, CELLS)];
  add('first', ...at);
  const puzzle = ask(0, SALT.kind, 2);
  for (let i = 1; i < main; i++) {
    const next = beside(at[0], at[1], 8 + i);
    if (!next) return null;
    at = next;
    add(i === main - 1 ? 'last' : (i + puzzle) % 2 === 0 ? 'puzzle' : 'fight', ...at);
    ways.push({ from: i - 1, to: i, gated: rooms[i - 1]?.kind === 'puzzle' });
  }
  const sides = ask(0, SALT.side, 2) + (main < 5 ? ask(1, SALT.side, 2) : 0);
  for (let k = 0; k < sides && rooms.length < 6; k++) {
    // Off any room but the last: what is off the last is never seen.
    const off = ask(2 + k, SALT.side, main - 1);
    const o = rooms[off] as FarRoom;
    const cell = beside(o.col, o.row, 16 + k);
    if (!cell) continue;
    ways.push({ from: off, to: add('side', ...cell), gated: false });
  }
  return draw(rooms, ways);
}

function draw(rooms: FarRoom[], ways: FarLayout['ways']): FarLayout {
  const grid = Array.from({ length: SIZE }, () => Array<string>(SIZE).fill('#'));
  const set = (x: number, y: number, c: string): void => {
    (grid[y] as string[])[x] = c;
  };
  const things: FarThing[] = [];
  rooms.forEach((r, i) => {
    const map = FAR_ROOMS[r.kind][r.name] as readonly string[];
    map.forEach((line, y) =>
      [...line].forEach((ch, x) => {
        const [gx, gy] = [r.col * ROOM + x, r.row * ROOM + y];
        const ground = GROUND.includes(ch);
        set(gx, gy, ground ? ch : '.');
        if (!ground) things.push({ ch, x: gx, y: gy, room: i });
      }),
    );
  });
  /** Opens a side of a room: its wall there, and whatever rock is behind that, `half` tiles either way. */
  const open = (r: FarRoom, dx: number, dy: number, half: number): void => {
    for (let s = -half; s <= half; s++)
      for (let k = MID; k > 0; k--) {
        const x = r.col * ROOM + MID + dx * k + dy * s;
        const y = r.row * ROOM + MID + dy * k + dx * s;
        if ((grid[y] as string[])[x] !== '#') break;
        set(x, y, '.');
      }
  };
  for (const w of ways) {
    const a = rooms[w.from] as FarRoom;
    const b = rooms[w.to] as FarRoom;
    const [dx, dy] = [b.col - a.col, b.row - a.row];
    open(a, dx, dy, w.gated ? 0 : 1);
    open(b, -dx, -dy, w.gated ? 0 : 1);
    if (w.gated)
      things.push({
        ch: 'g',
        x: a.col * ROOM + MID + dx * MID,
        y: a.row * ROOM + MID + dy * MID,
        room: w.from,
      });
  }
  return { rows: grid.map((r) => r.join('')), things, rooms, ways };
}
