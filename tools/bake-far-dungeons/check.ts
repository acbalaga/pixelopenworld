import type { DungeonDef, DungeonEdge, Tile } from '../../src/content/world/dungeons/types';
import { drawRoom } from '../../src/content/world/dungeons/draw';
import { FAR_KEYS, FAR_PART_CHARS, farPart } from '../../src/content/world/unwritten/below';
import { FAR_THEME } from '../../src/content/world/unwritten/rooms';
import { ROOM, SIZE, type FarLayout, type FarThing } from '../../src/sim/world/far/layout';
import { validateDungeon } from '../bake-world/validateDungeon';

/**
 * Whether a small dungeon of the Unwritten is sound (POW-M11-04): the checker every dungeon goes through, room
 * by room, and then a walk over the whole of it, from the stair to its chest and back.
 */
const LAND = 'grey_marsh';
const FURNITURE = 'cusnt';
const MID = (ROOM - 1) / 2;

const kind = (l: FarLayout, t: FarThing): string | null => {
  if (t.ch === 'z') return 'fixture.reset_post';
  if (t.ch === '$' || t.ch === 'H') return 'fixture.far_chest_grey_marsh_5';
  if (t.ch === 'g')
    return farPart(
      LAND,
      t.room,
      `g${FAR_KEYS.find((c) => inRoom(l, t.room).some((o) => o.ch === c))}`,
    );
  return FAR_PART_CHARS.includes(t.ch) ? farPart(LAND, t.room, t.ch) : null;
};
const inRoom = (l: FarLayout, room: number): FarThing[] => l.things.filter((t) => t.room === room);

/** The dungeon as the checker wants it: each room by itself, and the ways between them. */
function asDungeon(n: number, l: FarLayout): DungeonDef {
  const rooms = l.rooms.map((r, i) => {
    const [x0, y0] = [r.col * ROOM, r.row * ROOM];
    const map = l.rows.slice(y0, y0 + ROOM).map((row) => [...row.slice(x0, x0 + ROOM)]);
    const things = inRoom(l, i).map((t) => ({ ...t, x: t.x - x0, y: t.y - y0 }));
    for (const t of things) if (FURNITURE.includes(t.ch)) (map[t.y] as string[])[t.x] = 'O';
    const id = `r${i}`;
    const stamp = drawRoom(
      `far_${n}_${id}`,
      map.map((row) => row.join('')),
      {
        ...{ theme: FAR_THEME[LAND], keys: {}, doors: [], taken: things },
      },
    );
    const objects = things.flatMap((t) => {
      const k = kind(l, t);
      return k ? [{ x: t.x, y: t.y, kind: k }] : [];
    });
    const up = things.find((t) => t.ch === 'X');
    return {
      ...{ id, stamp: { ...stamp, objects }, reset: true as const },
      ...(up ? { start: { x: up.x, y: up.y + 1 } } : {}),
    };
  });
  const edges = l.ways.map((w): DungeonEdge => {
    const [a, b] = [l.rooms[w.from], l.rooms[w.to]] as const;
    const [dx, dy] = [b!.col - a!.col, b!.row - a!.row];
    // One step in from the wall, on both sides.
    const step = (s: 1 | -1): Tile => ({
      x: MID + s * dx * (MID - 1),
      y: MID + s * dy * (MID - 1),
    });
    return { from: `r${w.from}`, to: `r${w.to}`, kind: 'open', at: step(1), arrive: step(-1) };
  });
  return { id: `dungeon.far_${n}`, skills: [], entrance: 'r0', rooms, edges };
}

/** Walks it: what opens a gate has to be reached first, and at the end every chest, with a way back. */
function walk(l: FarLayout): string[] {
  const solid = new Set<number>();
  const at = (x: number, y: number): number => y * SIZE + x;
  l.rows.forEach((row, y) => [...row].forEach((c, x) => void (c !== '.' && solid.add(at(x, y)))));
  const shut = new Set<number>();
  for (const t of l.things) {
    if (FURNITURE.includes(t.ch) || '$HlT123xz'.includes(t.ch)) solid.add(at(t.x, t.y));
    if (t.ch === 'g') shut.add(at(t.x, t.y));
  }
  const up = l.things.find((t) => t.ch === 'X') as FarThing;
  const reach = (): Set<number> => {
    const seen = new Set([at(up.x, up.y + 1)]);
    for (const i of seen)
      for (const d of [1, -1, SIZE, -SIZE])
        if (!solid.has(i + d) && !shut.has(i + d)) seen.add(i + d);
    return seen;
  };
  const near = (s: Set<number>, t: FarThing): boolean =>
    [0, 1, -1, SIZE, -SIZE].some((d) => s.has(at(t.x, t.y) + d));
  let seen = reach();
  for (;;) {
    const open = l.things.filter(
      (g) =>
        g.ch === 'g' &&
        shut.has(at(g.x, g.y)) &&
        inRoom(l, g.room)
          .filter((t) => FAR_PART_CHARS.includes(t.ch))
          .every((t) => near(seen, t)),
    );
    if (open.length === 0) break;
    for (const g of open) shut.delete(at(g.x, g.y));
    seen = reach();
  }
  const out: string[] = [];
  if (!l.things.some((t) => t.ch === 'H')) out.push('no chest at the end');
  if (shut.size > 0) out.push('a gate that never opens');
  for (const t of l.things)
    if ('$HXrkK'.includes(t.ch) && !near(seen, t)) out.push(`${t.ch} at ${t.x},${t.y} is cut off`);
  // Gates stay open once they are, and nothing here works one way only: what is reached can be left.
  return out;
}

export const checkLayout = (n: number, l: FarLayout): string[] => [
  ...validateDungeon(asDungeon(n, l)),
  ...walk(l),
];
