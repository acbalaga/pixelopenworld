/**
 * Small dungeons (POW-M8-12): two or three drawn rooms on 16 tile cells, one idea each. `miniMaker`
 * fills in what a region's twelve have in common, so each is its maps and its own puzzle.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type DoorSpec, type DungeonSpec, type RoomSpec } from './build';
import { doorSide, markOf, roomMaps, type RoomKeys, type RoomMap } from './draw';
import type { DungeonEdge } from './types';

export const MINI_CELL = 16;

export interface MiniSpec<R extends string> {
  /** `m1`: its id after `dungeon.`, its fixtures' prefix and its theme. */
  n: string;
  /** Rooms, the entrance first. The way out is its `X`. */
  maps: Readonly<Record<R, RoomMap>>;
  /** Grid cell of each room. */
  cells: Readonly<Record<R, readonly [col: number, row: number]>>;
  /** Characters for every room. `+gate` is this dungeon's own `fixture.<n>_gate`, `wade@+gate` the same in water. */
  keys?: RoomKeys;
  /** What only one room has: its dark, its reset, its pool, its own characters. */
  rooms?: Partial<Readonly<Record<R, Pick<RoomSpec, 'keys' | 'extra' | 'pool'>>>>;
  /** Ways between rooms, by the mark at both ends. */
  ways: readonly (readonly [from: R, to: R, mark: string, extra?: Partial<DungeonEdge>])[];
  parts: readonly FixtureDef[];
  skills?: readonly string[];
  minutes?: number;
  /** What else its mouth in the open is (`DungeonSpec.mouth.more`). */
  mouth?: NonNullable<DungeonSpec['mouth']['more']>;
  doors?: readonly DoorSpec[];
}

export function miniMaker(region: {
  id: string;
  origin: (n: string) => { x: number; y: number };
  mouth: (n: string) => { x: number; y: number };
}) {
  return <R extends string>(d: MiniSpec<R>) => {
    const M = roomMaps(d.maps);
    const own = (keys: RoomKeys | undefined): RoomKeys =>
      Object.fromEntries(
        Object.entries(keys ?? {}).map(([c, k]) => [
          c,
          k.replace(/^(_|[a-z]+@)?\+/, `$1fixture.${d.n}_`),
        ]),
      );
    const ids = Object.keys(d.maps) as R[];
    const first = ids[0] as R;
    const exit = markOf(d.maps[first], 'X');
    const side = doorSide(d.maps[first], exit);
    const [dx, dy] = { n: [0, 2], s: [0, -2], w: [2, 0], e: [-2, 0], x: [0, 0] }[side ?? 'x'] as [
      number,
      number,
    ];
    return defineDungeon({
      id: `dungeon.${d.n}`,
      prefix: d.n,
      origin: region.origin(d.n),
      cell: MINI_CELL,
      theme: d.n,
      keys: { r: 'fixture.rest_point', z: 'fixture.reset_post', ...own(d.keys) },
      rooms: ids.map((id): RoomSpec => {
        const more = d.rooms?.[id];
        const [col, row] = d.cells[id];
        return {
          id,
          col,
          row,
          ...M.size(id),
          ...(more?.pool ? { pool: more.pool } : {}),
          ...(more?.keys ? { keys: own(more.keys) } : {}),
          extra: {
            ...(id === first ? { start: { x: exit.x + dx, y: exit.y + dy } } : {}),
            ...more?.extra,
          },
        };
      }),
      edges: d.ways.map(([from, to, mark, extra]) => ({
        ...M.join(from, to, mark),
        kind: 'open' as const,
        ...extra,
      })),
      mouth: {
        at: region.mouth(d.n),
        exit,
        kind: `fixture.${d.n}_mouth`,
        exitKind: `fixture.${d.n}_exit`,
        ...(d.mouth ? { more: d.mouth } : {}),
      },
      def: {
        skills: d.skills ?? [],
        entrance: first,
        region: region.id,
        estMinutes: d.minutes ?? 8,
        mini: true,
      },
      ...(d.doors ? { doors: d.doors } : {}),
      parts: d.parts,
    });
  };
}
