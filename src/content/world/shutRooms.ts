import { doorKind, PLACES, roomDoorKind } from '../lore/theory';
import type { StampV2 } from '../../sim/world/stamp';
import { drawRoom, markOf, type RoomKeys, type RoomMap } from './dungeons/draw';
import { fill } from './dungeons/undercroftParts';
import type { FixtureDef, RoomDef } from './fixtures';
import { SHUT_ROOM_TILES } from './shutRoomTiles';
import { HEARTHFORD } from './stamps/hearthford';

/**
 * What is behind the eight shut doors of the Undercroft (POW-M10-07 and 08, design/08-lore-SPOILERS). Rooms
 * of the region and of no depth, like the shaft hall, cut in the free rock beside the lowest one. Nothing in
 * any of them says what it is. What there is to read is in `strings/looks.ts`.
 */
const look = (id: string): string => `fixture.look_${id}`;

interface ShutRoom {
  n: number;
  map: RoomMap;
  theme: string;
  keys: RoomKeys;
  pool?: 'water';
}

const PIER_W = 30;
/** The pier: one line of boards out over water with nothing on the other side. */
const pier = (): string[] => {
  const mid = PIER_W >> 1;
  const row = (boards: string): string => {
    const side = (PIER_W - 2 - boards.length) >> 1;
    return `#${'~'.repeat(side)}${boards}${'~'.repeat(PIER_W - 2 - side - boards.length)}#`;
  };
  return [
    '#'.repeat(PIER_W),
    ...Array.from({ length: 5 }, () => row('')),
    row('..r..'),
    row('.s.t.'),
    row('.l.g.'),
    ...Array.from({ length: 16 }, () => row('...')),
    row('.......'),
    row('.......'),
    `${'#'.repeat(mid - 1)}X${'#'.repeat(PIER_W - mid)}`,
    '#'.repeat(PIER_W),
  ];
};

const ROOMS: readonly ShutRoom[] = [
  {
    // Under Hearthford: a schoolroom, with one chart on the wall.
    n: 1,
    theme: 'gm12',
    map: fill([
      '####################',
      '#######......#######',
      '###b.b.b.c.b.b.b.###',
      '###..............###',
      '###..............###',
      '###.k..d.d.d.d.l.###',
      '###..............###',
      '###....d.d.d.d...###',
      '###..............###',
      '###b..........b..###',
      '###b....n.....b..###',
      '#####..........#####',
      '#########.X#########',
      '####################',
    ]),
    keys: { b: 'bookcase', d: 'desk', l: 'lamp', k: 'lamp', c: look('chart'), n: look('late') },
  },
  {
    // Under Ironvale: where things were tried out before anybody lived there.
    n: 2,
    theme: 'blockout',
    map: fill([
      '##########################',
      '#####....N...........#####',
      '###....................###',
      '###.o.o.o.o.o.o.o.o....###',
      '###....................###',
      '###..q..Q..............###',
      '###........t.t.t.......###',
      '###..q..Q.......p......###',
      '###........t.t.t.......###',
      '###..............mmmm..###',
      '###..qq................###',
      '###..qq.....c..........###',
      '#####................#####',
      '###########..X############',
      '##########################',
    ]),
    keys: {
      o: 'barrel',
      q: '=tile.sr_cube',
      Q: '=tile.sr_cube_far',
      t: '=tile.sr_flat_tree',
      p: look('dummy'),
      m: 'tile.sr_ruler',
      c: look('card'),
      N: look('names'),
    },
  },
  {
    // Under Frostspine: a room from somewhere else.
    n: 4,
    theme: 'office',
    map: fill([
      '########################',
      '####.w......h.......####',
      '###..................###',
      '###.D.D.D.....D.D.D..###',
      '###.c.c.c.....c.c.c..###',
      '###..................###',
      '###..................###',
      '###.D.D.D.....D.s.D..###',
      '###.c.c.c.....c.c.c..###',
      '###..................###',
      '###.p.......b.....p..###',
      '###..................###',
      '##########...X##########',
      '########################',
    ]),
    keys: {
      D: '=tile.sr_desk',
      c: '=tile.sr_chair',
      p: '=tile.sr_plant',
      w: look('board'),
      h: look('window'),
      s: look('screen'),
      b: look('box'),
    },
  },
  {
    // Under Sunken Mire: a garden, in rows, each row a little better than the last.
    n: 5,
    theme: 'uc2',
    map: fill([
      '##########################',
      '######..............######',
      '####..................####',
      '###..0..0..0..0..0..0..###',
      '###....................###',
      '###..f.f.f.f.f.f.f.f...###',
      '###....................###',
      '###..1..1..1..1..1..1..###',
      '###....................###',
      '###..f.f.f.f.f.f.f.f...###',
      '###....................###',
      '###..2..2..2..2..2..2..###',
      '###....................###',
      '###..f.f.f.f.f.f.f.f...###',
      '###....................###',
      '###..3..3..3..3..3..3..###',
      '###.......g.~~~........###',
      '####........~~~.......####',
      '######..............######',
      '###########...X###########',
      '##########################',
    ]),
    keys: {
      0: '=tile.sr_try_0',
      1: '=tile.sr_try_1',
      2: '=tile.sr_try_2',
      3: '=tile.sr_try_3',
      f: 'tile.sr_flowers',
      g: look('garden'),
    },
    pool: 'water',
  },
  {
    // Under the Crown: a pier.
    n: 7,
    theme: 'merrow',
    map: fill(pier()),
    keys: { r: look('rod'), s: '=tile.sr_stool', t: '=tile.sr_stool', l: 'lamp', g: look('last') },
    pool: 'water',
  },
  {
    // Under the Whisperwood: one chair, one light.
    n: 8,
    theme: 'uc10',
    map: fill([
      '################',
      '######....######',
      '####........####',
      '###..........###',
      '###....g.....###',
      '###..........###',
      '###....c..l..###',
      '###..........###',
      '####........####',
      '######....######',
      '#######.X#######',
      '################',
    ]),
    keys: { g: 'fixture.keeper_glass', c: '=tile.sr_chair', l: 'lamp' },
  },
];

/** Tiles between two pillars of the long hall under the Glass Desert, and how many stand in a row. */
const HALL = { across: 20, down: 12, step: 2 } as const;
export const PILLAR = 'fixture.sr_pillar';
const hallMap = (): string[] => {
  const w = HALL.across * HALL.step + 7;
  const wall = '#'.repeat(w);
  const rows = Array.from({ length: HALL.down * HALL.step + 2 }, (_, y) => {
    const row = y >= 1 && y <= HALL.down * HALL.step && y % HALL.step === 1;
    const mid = Array.from({ length: w - 6 }, (_c, x) =>
      row && x >= 1 && x % HALL.step === 1 && x < HALL.across * HALL.step + 1 ? 'i' : '.',
    ).join('');
    return `###${mid}###`;
  });
  const door = w >> 1;
  return [wall, wall, ...rows, `${'#'.repeat(door)}X${'#'.repeat(w - door - 1)}`, wall];
};

const HALL_ROOM: ShutRoom = {
  n: 6,
  theme: 'gm10',
  map: hallMap(),
  keys: { i: PILLAR },
};

/** The third: a town with nobody in it. It is the first town, tile for tile, and nothing in it does anything. */
const TOWN = { w: 60, h: 60 } as const;
const townStamp = (): StampV2 => ({
  ...HEARTHFORD,
  id: 'uc_quiet_town',
  objects: [],
});

const all: readonly ShutRoom[] = [...ROOMS, HALL_ROOM];
const stampOf = (n: number): string => `uc_shut_${n}`;

/** The region tile of a room's way out, where whoever comes in stands. */
const exitOf = (r: ShutRoom): { x: number; y: number } => {
  const o = SHUT_ROOM_TILES[r.n]!;
  const t = markOf(r.map, 'X');
  return { x: o.x + t.x, y: o.y + t.y };
};
/** The town's own way out: its south gate. */
const TOWN_EXIT = { x: SHUT_ROOM_TILES[3]!.x + 27, y: SHUT_ROOM_TILES[3]!.y + 54 };

export const shutRoomStamps = (): StampV2[] => [
  ...all.map((r) =>
    drawRoom(stampOf(r.n), r.map, {
      theme: r.theme,
      keys: { ...r.keys, X: roomDoorKind(r.n) },
      ...(r.pool ? { pool: r.pool } : {}),
      doors: [markOf(r.map, 'X')],
    }),
  ),
  townStamp(),
];

export const SHUT_ROOM_PLACEMENTS: readonly {
  kind: string;
  stamp?: string;
  x: number;
  y: number;
}[] = [
  ...all.map((r) => ({ kind: stampOf(r.n), stamp: stampOf(r.n), ...SHUT_ROOM_TILES[r.n]! })),
  { kind: 'uc_quiet_town', stamp: 'uc_quiet_town', ...SHUT_ROOM_TILES[3]! },
  { kind: roomDoorKind(3), ...TOWN_EXIT },
  { kind: look('town'), x: SHUT_ROOM_TILES[3]!.x + 28, y: SHUT_ROOM_TILES[3]!.y + 31 },
];

/** Things in the rooms that can be looked at, with their pictures. Nothing in them is kept. */
const LOOKS: readonly [id: string, sprite: string, size: number][] = [
  ['chart', 'prop.sr_chart', 12],
  ['late', 'prop.lore_note', 0],
  ['dummy', 'prop.sr_dummy', 10],
  ['card', 'prop.lore_note', 0],
  ['names', 'prop.sr_names', 14],
  ['town', 'prop.lore_machine', 10],
  ['board', 'prop.sr_whiteboard', 14],
  ['window', 'prop.sr_window', 14],
  ['screen', 'prop.sr_screen', 14],
  ['box', 'prop.sr_box', 12],
  ['garden', 'prop.lore_machine', 10],
  ['rod', 'prop.sr_rod', 8],
  ['last', 'prop.lore_machine', 10],
];

/** Both ends of all eight ways, and what is in the rooms. `doors` are the shut doors' own tiles. */
export function shutRoomFixtures(
  doors: Readonly<Record<number, { x: number; y: number }>>,
): FixtureDef[] {
  const out: FixtureDef[] = [];
  for (let n = 1; n <= PLACES; n++) {
    const room = all.find((r) => r.n === n);
    out.push(
      {
        kind: doorKind(n),
        type: 'portal',
        sprite: 'prop.uc_shut_door',
        openSprite: 'prop.uc_open_door',
        size: 16,
        to: roomDoorKind(n),
        arrive: [0, 16],
        at: doors[n]!,
        shutDoor: n,
      },
      {
        kind: roomDoorKind(n),
        type: 'portal',
        to: doorKind(n),
        arrive: [0, -16],
        at: room ? exitOf(room) : TOWN_EXIT,
        ...(n === 3 ? { sprite: 'prop.uc_open_door' } : {}),
      },
    );
  }
  out.push(
    ...LOOKS.map(([id, sprite, size]): FixtureDef => ({
      kind: look(id),
      type: 'look',
      sprite,
      size,
      look: id,
    })),
    { kind: PILLAR, type: 'look', sprite: 'prop.sr_pillar', size: 10, look: 'pillar' },
    {
      kind: 'fixture.keeper_glass',
      type: 'look',
      sprite: 'prop.sr_glass',
      size: 14,
      look: 'keeper',
    },
    {
      kind: 'fixture.uc_counter',
      type: 'look',
      sprite: 'prop.lore_machine',
      size: 10,
      look: 'count',
    },
  );
  return out;
}

/** The camera's rooms. The town has the sky its original has, so far as anybody can tell. */
export const SHUT_ROOMS: readonly RoomDef[] = [
  ...all.map((r) => {
    const o = SHUT_ROOM_TILES[r.n]!;
    return {
      id: `room.shut_${r.n}`,
      x0: o.x,
      y0: o.y,
      x1: o.x + r.map[0]!.length,
      y1: o.y + r.map.length,
    };
  }),
  {
    id: 'room.shut_3',
    x0: SHUT_ROOM_TILES[3]!.x - 2,
    y0: SHUT_ROOM_TILES[3]!.y - 2,
    x1: SHUT_ROOM_TILES[3]!.x + TOWN.w,
    y1: SHUT_ROOM_TILES[3]!.y + TOWN.h,
  },
];

/** Which Traveler a pillar stands for, by the region tile it is on, or -1. */
export function pillarSlot(tx: number, ty: number): number {
  const o = SHUT_ROOM_TILES[6]!;
  const x = tx - o.x - 4;
  const y = ty - o.y - 3;
  if (x < 0 || y < 0 || x % HALL.step || y % HALL.step) return -1;
  const col = x / HALL.step;
  const row = y / HALL.step;
  return col < HALL.across && row < HALL.down ? row * HALL.across + col : -1;
}
