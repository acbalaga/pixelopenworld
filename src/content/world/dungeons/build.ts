/**
 * Dungeon plumbing (POW-M4-11, lifted from the Rootway, POW-M4-21). A dungeon is authored as room
 * specs (a walled rectangle with extra walls and objects), edges between rooms and its own puzzle
 * fixtures. `defineDungeon` turns that into everything the game needs: the room graph the validator
 * reads, the portals and arrival markers for every edge and the way in from outside, the camera
 * rooms, and the stamps the region places. Rooms sit on a grid of 32 tile cells below the world.
 */
import type { FixtureDef, RoomDef } from '../fixtures';
import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain, tilesetId } from '../tileset';
import { DOORWAY, doorSide, drawRoom, type RoomKeys, type RoomMap } from './draw';
import type { PoolName } from './setDressing';
import { THEME_BY_ID, wallFace } from './themes';
import type { DungeonDef, DungeonEdge, DungeonRoom, Tile } from './types';

/** Tiles in one grid cell. */
export const CELL = 32;

/** How far in from a portal an arriving avatar stands, px. */
const STEP = 16;

export interface RoomSpec {
  id: string;
  col: number;
  row: number;
  w: number;
  h: number;
  /** Extra wall tiles inside the room. */
  walls?: readonly (readonly [number, number])[];
  objects?: readonly { x: number; y: number; kind: string }[];
  extra?: Partial<DungeonRoom>;
  /** The floor and wall tiles. Caves by default. */
  floor?: number;
  wall?: string;
  /** The mine level it is on, in a mine. */
  level?: number;
  /**
   * The room drawn in characters (`draw.ts`), in the dungeon's theme. It replaces `walls`, `floor`
   * and `wall`, and `w` and `h` are its size. `keys` adds to the dungeon's own.
   */
  map?: RoomMap;
  keys?: RoomKeys;
  /** What `~` is in this room. */
  pool?: PoolName;
}

/** A second way between a room and the open world (a back door). Both ends are portals. */
export interface DoorSpec {
  room: string;
  /** The tile in the room that leads out. */
  tile: { x: number; y: number };
  /** The region tile of the portal outside, and the fixture kinds of the two ends. */
  at: { x: number; y: number };
  kind: string;
  outKind: string;
  /** The in-room portal stays behind a slab until a creature of this kind falls (a way out that a boss guards). */
  unlockedBy?: string;
  /** How the end outside is drawn, when nothing round it says there is a way in (POW-M9-35). */
  look?: Pick<FixtureDef, 'sprite' | 'flat'>;
}

export interface DungeonSpec {
  /** `dungeon.<name>`. */
  id: string;
  /** Short fixture prefix, so each dungeon's portals are its own: `rw` gives `fixture.rw_e0a`. */
  prefix: string;
  /** The mine this graph is (POW-M8-07 part C). Its rooms say their `level`. */
  mine?: string;
  /** Region tile of grid cell (0, 0). */
  origin: { x: number; y: number };
  /** Tiles in a grid cell. 32 by default; small rooms use 16 and pack four to a chunk. */
  cell?: number;
  /** The tile set its mapped rooms are drawn in, and the look of its gates, plates and blocks. */
  theme?: string;
  /** What the characters of its room maps stand for, in every room. */
  keys?: RoomKeys;
  /** The tile drawn at each doorway inside the rooms. A cave arch unless a room is a house. */
  doorway?: string;
  rooms: readonly RoomSpec[];
  edges: readonly DungeonEdge[];
  /** The way in from outside: the region tile of the mouth, and the tile in the entrance room that leads out. */
  mouth: {
    at: { x: number; y: number };
    exit: { x: number; y: number };
    kind: string;
    exitKind: string;
    /** Where someone coming out stands, px from the mouth, when the ground below it is not free. */
    out?: readonly [number, number];
    /** A ladder down from the open and up again, in place of a doorway. */
    via?: 'ladder';
    /** What else the portal outside is: there only at times, with a look of its own (POW-M9-07). */
    more?: Pick<FixtureDef, 'when' | 'sprite' | 'flat'>;
  };
  def: Pick<DungeonDef, 'skills' | 'entrance' | 'boss' | 'region' | 'estMinutes' | 'mini'>;
  /** Back doors to the open world, besides the mouth. */
  doors?: readonly DoorSpec[];
  /** The rooms' own puzzle fixtures, doors, gates and chests. */
  parts?: readonly FixtureDef[];
}

/** The art of the two ends of a ladder: its head in a hole in the floor, and its foot at a wall. */
const LADDER_DOWN = { sprite: 'prop.mine_ladder_down', flat: true } as const;
const LADDER_UP = { sprite: 'prop.mine_ladder_up' } as const;

/** The plain sprites a theme's kit replaces, by fixture type. */
export function dressed(def: FixtureDef, theme: string | undefined): FixtureDef {
  const kit = theme === undefined ? undefined : THEME_BY_ID.get(theme)?.kit;
  if (!kit) return def;
  const to =
    def.sprite === 'prop.gate'
      ? `prop.dg_gate_${kit.gate}`
      : def.sprite === 'prop.block'
        ? `prop.dg_block_${kit.block}`
        : def.sprite === 'prop.plate' && def.type === 'plate'
          ? `prop.dg_plate_${kit.plate}`
          : def.sprite === 'prop.plate' && def.type === 'switch'
            ? def.bell
              ? 'prop.dg_bell'
              : `prop.dg_lever_${kit.lever}`
            : def.sprite === 'prop.plate' && def.type === 'vent'
              ? 'prop.dg_vent'
              : def.sprite === 'prop.torch'
                ? 'prop.dg_fire'
                : undefined;
  return to === undefined ? def : { ...def, sprite: to };
}

const roomStamp = (
  id: string,
  s: RoomSpec,
  spec: DungeonSpec,
  doors: readonly Tile[],
  taken: readonly Tile[],
): DungeonRoom => {
  const mine = spec.mine;
  if (s.map) {
    if (!spec.theme) throw new Error(`${id}: a mapped room needs its dungeon's theme`);
    const stamp = drawRoom(id, s.map, {
      theme: spec.theme,
      keys: { ...spec.keys, ...s.keys },
      ...(s.pool ? { pool: s.pool } : {}),
      doors,
      taken: [...taken, ...(s.objects ?? [])],
    });
    return {
      id: s.id,
      stamp: { ...stamp, objects: [...(stamp.objects ?? []), ...(s.objects ?? [])] },
      ...(mine !== undefined && s.level !== undefined ? { mine, level: s.level } : {}),
      ...s.extra,
    };
  }
  const walls = new Set((s.walls ?? []).map(([x, y]) => `${x},${y}`));
  const rows = Array.from({ length: s.h }, (_r, y) =>
    Array.from({ length: s.w }, (_c, x) =>
      x === 0 || y === 0 || x === s.w - 1 || y === s.h - 1 || walls.has(`${x},${y}`) ? '#' : '.',
    ).join(''),
  );
  const floor = s.floor ?? Terrain.Cave;
  const stamp: StampV2 = {
    version: 2,
    id,
    legend: {
      '.': { ground: floor },
      '#': { ground: floor, object: tilesetId(s.wall ?? 'tile.cave_wall_top') },
    },
    layers: {
      ground: rows.map((r) => '.'.repeat(r.length)),
      object: rows.map((r) => [...r].map((c) => (c === '#' ? '#' : ' ')).join('')),
    },
    objects: s.objects ?? [],
  };
  return {
    id: s.id,
    stamp,
    ...(mine !== undefined && s.level !== undefined ? { mine, level: s.level } : {}),
    ...s.extra,
  };
};

/**
 * Draws a doorway at each of a room's portals, so a way on reads as a way on (G4 playtest: every
 * exit looked like a secret). A portal on the ring by a wall gets an arch cut into that wall,
 * facing into the room. A portal out in the room gets the arch on its own tile.
 */
export function withDoorways(
  stamp: StampV2,
  s: Pick<RoomSpec, 'w' | 'h' | 'floor'>,
  tiles: readonly { x: number; y: number }[],
  doorway = 'tile.cave_arch',
): StampV2 {
  const object = (stamp.layers.object ?? []).map((row) => [...row]);
  const wallAt = (x: number, y: number): boolean => object[y]?.[x] === '#';
  for (const t of tiles) {
    const behind =
      t.y === 1
        ? { x: t.x, y: 0 }
        : t.y === s.h - 2
          ? { x: t.x, y: s.h - 1 }
          : t.x === 1
            ? { x: 0, y: t.y }
            : t.x === s.w - 2
              ? { x: s.w - 1, y: t.y }
              : null;
    const at = behind && wallAt(behind.x, behind.y) ? behind : t;
    object[at.y]![at.x] = DOORWAY;
  }
  return {
    ...stamp,
    legend: {
      ...stamp.legend,
      [DOORWAY]: { ground: s.floor ?? Terrain.Cave, object: tilesetId(doorway) },
    },
    layers: { ...stamp.layers, object: object.map((r) => r.join('')) },
  };
}

export function defineDungeon(spec: DungeonSpec) {
  const specOf = (id: string): RoomSpec => {
    const s = spec.rooms.find((r) => r.id === id);
    if (!s) throw new Error(`${spec.id}: no room ${id}`);
    return s;
  };
  const stampId = (room: string): string => `${spec.id.replace(/^(dungeon|mine)\./, '')}_${room}`;
  const kindOf = (n: number, side: 'a' | 'b'): string => `fixture.${spec.prefix}_e${n}${side}`;

  const roomOrigin = (id: string): { x: number; y: number } => {
    const s = specOf(id);
    const c = spec.cell ?? CELL;
    return { x: spec.origin.x + s.col * c + 2, y: spec.origin.y + s.row * c + 2 };
  };
  const regionTile = (room: string, t: { x: number; y: number }): { x: number; y: number } => {
    const o = roomOrigin(room);
    return { x: o.x + t.x, y: o.y + t.y };
  };
  /**
   * The way a portal at a room's ring faces: a step into the room, in px. Long enough to be clear
   * of the portal's own trigger (10px), short enough not to land inside a gate, ledge or wall that
   * stands two tiles in (22px put the avatar's feet inside it, and they walked on through).
   */
  const inward = (room: string, t: { x: number; y: number }): [number, number] => {
    const s = specOf(room);
    if (s.map) {
      const side = doorSide(s.map, t);
      return side === 's'
        ? [0, -STEP]
        : side === 'w'
          ? [STEP, 0]
          : side === 'e'
            ? [-STEP, 0]
            : [0, STEP];
    }
    if (t.y === 1) return [0, STEP];
    if (t.y === s.h - 2) return [0, -STEP];
    if (t.x === 1) return [STEP, 0];
    if (t.x === s.w - 2) return [-STEP, 0];
    return [0, STEP];
  };

  const def: DungeonDef = {
    id: spec.id,
    ...spec.def,
    rooms: spec.rooms.map((s) =>
      roomStamp(stampId(s.id), s, spec, doorwaysOf(s.id), portalTiles(s.id)),
    ),
    edges: spec.edges,
  };

  /** The portal fixture that takes the avatar from room `from` into room `to`. */
  const portal = (from: string, to: string): string => {
    const i = spec.edges.findIndex((e) => e.from === from && e.to === to);
    if (i < 0) throw new Error(`${spec.id}: no edge ${from} to ${to}`);
    return kindOf(i, 'a');
  };

  /** Portals and arrival markers for every edge, and the way in and out. Each carries `at`, its region tile. */
  const fixtures = (): FixtureDef[] => {
    const out: FixtureDef[] = [];
    spec.edges.forEach((e, i) => {
      const a = regionTile(e.from, e.at);
      const b = regionTile(e.to, e.arrive);
      const both = e.kind === 'open' || e.kind === 'locked';
      if (e.via === 'lift') {
        // The cage waits at the `from` end, the upper one, until it is ridden or called away.
        for (const [side, other, tile, room, lever] of [
          ['a', 'b', e.at, e.from, e.levers?.at],
          ['b', 'a', e.arrive, e.to, e.levers?.arrive],
        ] as const) {
          if (!lever)
            throw new Error(`${spec.id}: lift ${e.from} to ${e.to} needs a lever at each end`);
          out.push(
            {
              kind: kindOf(i, side),
              type: 'lift',
              to: kindOf(i, other),
              arrive: inward(room, tile),
              at: regionTile(room, tile),
              sprite: 'prop.mine_lift',
              size: 16,
              ...(side === 'a' ? { cageAtStart: true as const } : {}),
            },
            {
              kind: `${kindOf(i, side)}_lever`,
              type: 'lever',
              lift: kindOf(i, side),
              sprite: 'prop.mine_lever',
              size: 10,
            },
          );
        }
        return;
      }
      const ladder = e.via === 'ladder';
      // `arrive` is where someone coming TO a fixture stands, a step into the room that fixture is in.
      out.push({
        kind: kindOf(i, 'a'),
        type: 'portal',
        to: kindOf(i, 'b'),
        arrive: inward(e.from, e.at),
        at: a,
        ...(e.kind === 'oneWay' ? { fall: 10 } : {}),
        ...(ladder ? LADDER_DOWN : {}),
      });
      out.push(
        both
          ? {
              kind: kindOf(i, 'b'),
              type: 'portal',
              to: kindOf(i, 'a'),
              arrive: inward(e.to, e.arrive),
              at: b,
              ...(ladder ? LADDER_UP : {}),
            }
          : { kind: kindOf(i, 'b'), type: 'arrival', arrive: inward(e.to, e.arrive), at: b },
      );
    });
    const exit = regionTile(spec.def.entrance, spec.mouth.exit);
    out.push(
      {
        kind: spec.mouth.kind,
        type: 'portal',
        to: spec.mouth.exitKind,
        // `arrive` is where someone coming TO this portal stands: out of the dungeon, below the mouth.
        arrive: spec.mouth.out ?? [0, 24],
        at: spec.mouth.at,
        ...(spec.mouth.via ? LADDER_DOWN : {}),
        ...spec.mouth.more,
      },
      {
        kind: spec.mouth.exitKind,
        type: 'portal',
        to: spec.mouth.kind,
        arrive: inward(spec.def.entrance, spec.mouth.exit),
        at: exit,
        ...(spec.mouth.via ? LADDER_UP : {}),
      },
    );
    for (const d of spec.doors ?? []) {
      out.push(
        {
          kind: d.kind,
          type: 'portal',
          to: d.outKind,
          arrive: inward(d.room, d.tile),
          at: regionTile(d.room, d.tile),
          ...(d.unlockedBy
            ? {
                unlockedBy: d.unlockedBy,
                sprite: spec.theme ? wallFace(spec.theme, 0) : 'tile.cave_wall_face',
                size: 16,
              }
            : {}),
        },
        { kind: d.outKind, type: 'portal', to: d.kind, arrive: [0, 24], at: d.at, ...d.look },
      );
    }
    return out;
  };

  /** The camera rooms, in region tiles. The dark, hot and reset flags come from the room specs. */
  const rooms = (): RoomDef[] =>
    spec.rooms.map((s) => {
      const o = roomOrigin(s.id);
      return {
        id: `${spec.id}.${s.id}`,
        x0: o.x,
        y0: o.y,
        x1: o.x + s.w,
        y1: o.y + s.h,
        ...(s.extra?.dark ? { dark: true as const } : {}),
        ...(s.extra?.hot ? { hot: true as const } : {}),
        ...(s.extra?.deaf ? { deaf: true as const } : {}),
        ...(s.extra?.chill ? { chill: s.extra.chill } : {}),
        ...(s.extra?.sun ? { sun: s.extra.sun } : {}),
        ...(s.extra?.asleep ? { asleep: true as const } : {}),
        ...(s.extra?.mirror ? { mirror: s.extra.mirror } : {}),
        ...(s.extra?.reset ? { reset: true as const } : {}),
        ...(spec.mine !== undefined && s.level !== undefined
          ? { mine: spec.mine, level: s.level }
          : {}),
      };
    });

  /** The room stamps, with each room's portals and markers added. */
  const stamps: StampV2[] = def.rooms.map((r) => {
    const mine: { x: number; y: number; kind: string }[] = [];
    spec.edges.forEach((e, i) => {
      if (e.from === r.id) mine.push({ ...e.at, kind: kindOf(i, 'a') });
      if (e.to === r.id) mine.push({ ...e.arrive, kind: kindOf(i, 'b') });
      if (e.levers && e.from === r.id)
        mine.push({ ...e.levers.at, kind: `${kindOf(i, 'a')}_lever` });
      if (e.levers && e.to === r.id)
        mine.push({ ...e.levers.arrive, kind: `${kindOf(i, 'b')}_lever` });
    });
    if (r.id === spec.def.entrance) mine.push({ ...spec.mouth.exit, kind: spec.mouth.exitKind });
    for (const d of spec.doors ?? []) if (d.room === r.id) mine.push({ ...d.tile, kind: d.kind });
    // A mapped room has its doorways drawn already.
    if (specOf(r.id).map) return { ...r.stamp, objects: [...(r.stamp.objects ?? []), ...mine] };
    return withDoorways(
      { ...r.stamp, objects: [...(r.stamp.objects ?? []), ...mine] },
      specOf(r.id),
      doorwaysOf(r.id),
      spec.doorway,
    );
  });

  /**
   * The portal tiles of a room a person can walk through from inside it (G4 playtest): every edge
   * that leaves it, the far end of a two way edge, the way out, and back doors not behind a slab.
   * The landing end of a drop or a shortcut is not one: those work one way only.
   */
  function doorwaysOf(room: string): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [];
    for (const e of spec.edges) {
      if (e.via) continue;
      if (e.from === room) out.push(e.at);
      if (e.to === room && (e.kind === 'open' || e.kind === 'locked')) out.push(e.arrive);
    }
    if (room === spec.def.entrance && !spec.mouth.via) out.push(spec.mouth.exit);
    for (const d of spec.doors ?? []) if (d.room === room && !d.unlockedBy) out.push(d.tile);
    // A way on to another region (`content/world/crossings`) is a doorway like any other.
    const { map, keys } = specOf(room);
    const over = new Set((spec.parts ?? []).filter((f) => f.cross).map((f) => f.kind));
    if (map && over.size > 0)
      map.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (over.has(({ ...spec.keys, ...keys }[c] ?? '').replace(/^\+/, 'fixture.')))
            out.push({ x, y });
        }),
      );
    return out;
  }

  /** Every tile of a room that a way in or out uses, both ways or one. */
  function portalTiles(room: string): Tile[] {
    return [
      ...doorwaysOf(room),
      ...spec.edges.flatMap((e) => [
        ...(e.from === room ? [e.at] : []),
        ...(e.to === room ? [e.arrive] : []),
      ]),
      ...(room === spec.def.entrance ? [spec.mouth.exit] : []),
      ...(spec.doors ?? []).filter((d) => d.room === room).map((d) => d.tile),
    ];
  }

  /** Where each room stamp goes, for the region spec. */
  const placements = (): { kind: string; stamp: string; x: number; y: number }[] =>
    def.rooms.map((r) => ({
      kind: stampId(r.id),
      stamp: stampId(r.id),
      ...roomOrigin(r.id),
    }));

  /** Objects the region spec places in the open world: the mouth portal and the back doors' outer ends. */
  const outside = (): { kind: string; x: number; y: number }[] => [
    { kind: spec.mouth.kind, ...spec.mouth.at },
    ...(spec.doors ?? []).map((d) => ({ kind: d.outKind, ...d.at })),
  ];

  return {
    spec,
    def,
    outside,
    roomOrigin,
    regionTile,
    portal,
    fixtures,
    parts: (): FixtureDef[] => (spec.parts ?? []).map((p) => dressed(p, spec.theme)),
    rooms,
    stamps,
    placements,
    roomId: (room: string): string => `${spec.id}.${room}`,
  };
}

/** A dungeon as `defineDungeon` builds it: its rooms, stamps, fixtures and way in. */
export type BuiltDungeon = ReturnType<typeof defineDungeon>;
