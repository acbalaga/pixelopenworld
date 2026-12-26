/**
 * What a dungeon room shows besides its tiles and fixtures (POW-M8-12): water that rises and drains,
 * the studs in the floor that join a plate to the gate it opens, beams of light, and the light of the
 * place itself. All of it is read from the sim's state each frame, so none of it is saved.
 */
import { PALETTE } from '../content/sprites/palette';
import { FIXTURES } from '../content/world/fixtures';
import { standsInWay, type RoomMap } from '../content/world/dungeons/draw';
import { loadedDungeons } from '../content/world/dungeons/loaded';
import { derived } from '../content/registry';
import { THEME_BY_ID, type DungeonTheme } from '../content/world/dungeons/themes';
import type { BeamRun } from '../sim/systems/beams';
import { Layer, type LayerId } from './renderer';

const TILE = 16;

/** The few calls these drawings need. The game's renderer and the preview tool both give them. */
export interface FxPen {
  sprite(layer: LayerId, id: string, frame: string, x: number, y: number, alpha?: number): void;
  rect(
    layer: LayerId,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    alpha?: number,
    blend?: GlobalCompositeOperation,
  ): void;
  light(layer: LayerId, x: number, y: number, radius: number, color: string, alpha: number): void;
}

/** A fixture as these drawings see it: its kind, its tile, and whether it is open, lit or on. */
export interface FxFixture {
  kind: string;
  tx: number;
  ty: number;
  open: boolean;
  /** Tilting deck: the side that is low. */
  tilt?: 'port' | 'level' | 'starboard' | undefined;
}

/** A drawn room of a built dungeon, with where it lies in its region. */
export interface FxRoom {
  id: string;
  theme: DungeonTheme;
  map: RoomMap;
  /** Characters of the map that a person walks round. */
  solid: ReadonlySet<string>;
  x0: number;
  y0: number;
}

const rooms = derived(() => {
  const out = new Map<string, FxRoom>();
  for (const d of loadedDungeons()) {
    const theme = THEME_BY_ID.get(d.spec.theme ?? '');
    if (!theme) continue;
    for (const s of d.spec.rooms) {
      if (!s.map) continue;
      const o = d.roomOrigin(s.id);
      const keys = { ...d.spec.keys, ...s.keys };
      const solid = new Set(['#', 'O', '~', '_']);
      for (const [c, k] of Object.entries(keys)) if (standsInWay(k)) solid.add(c);
      out.set(d.roomId(s.id), { id: d.roomId(s.id), theme, map: s.map, solid, x0: o.x, y0: o.y });
    }
  }
  return out;
});

/** The drawn dungeon room with a camera room's id, or undefined for any other room. */
export function fxRoom(roomId: string): FxRoom | undefined {
  return rooms().get(roomId);
}

interface Spot {
  x: number;
  y: number;
}

/**
 * The way a line of studs runs over a room's floor from one tile to another: the fewest turns that
 * keep it off the walls. Both ends are left out. Empty when there is no way.
 */
export function studPath(room: Pick<FxRoom, 'map' | 'solid'>, from: Spot, to: Spot): Spot[] {
  const h = room.map.length;
  const w = room.map[0]?.length ?? 0;
  const free = (x: number, y: number): boolean =>
    (x === to.x && y === to.y) || !room.solid.has(room.map[y]?.[x] ?? '#');
  const STEPS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const;
  const TURN = 4;
  const cost = new Float64Array(w * h * 4).fill(Infinity);
  const prev = new Int32Array(w * h * 4).fill(-1);
  const done = new Uint8Array(w * h * 4);
  const key = (x: number, y: number, d: number): number => (y * w + x) * 4 + d;
  for (let d = 0; d < 4; d++) cost[key(from.x, from.y, d)] = 0;
  for (;;) {
    let best = -1;
    for (let i = 0; i < cost.length; i++)
      if (!done[i] && (cost[i] as number) < (best < 0 ? Infinity : (cost[best] as number)))
        best = i;
    if (best < 0) return [];
    done[best] = 1;
    const x = (best >> 2) % w;
    const y = Math.floor((best >> 2) / w);
    if (x === to.x && y === to.y) {
      const out: Spot[] = [];
      for (let i = prev[best] as number; i >= 0; i = prev[i] as number)
        out.unshift({ x: (i >> 2) % w, y: Math.floor((i >> 2) / w) });
      return out.slice(1);
    }
    for (let d = 0; d < 4; d++) {
      const [dx, dy] = STEPS[d] as (typeof STEPS)[number];
      if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h || !free(x + dx, y + dy)) continue;
      const k = key(x + dx, y + dy, d);
      const c = (cost[best] as number) + 1 + (d === (best & 3) ? 0 : TURN);
      if (c >= (cost[k] as number)) continue;
      cost[k] = c;
      prev[k] = best;
    }
  }
}

/** What a gate, or a lamp, waits for: each of these gets a line of studs to it. */
function wants(kind: string): readonly string[] {
  const def = FIXTURES[kind];
  if (!def) return [];
  return [
    ...(def.type === 'gate' && def.plate && !FIXTURES[def.plate]?.bell ? [def.plate] : []),
    ...(def.tideHold ? [def.tideHold] : []),
    ...(def.beam?.needs ? [def.beam.needs] : []),
  ];
}

const pathCache = new Map<string, readonly Spot[]>();

function drawStuds(pen: FxPen, room: FxRoom, all: readonly FxFixture[]): void {
  for (const g of all) {
    for (const kind of wants(g.kind)) {
      const from = all.find((f) => f.kind === kind);
      if (!from) continue;
      // Only the nearest gate of a row that opens together gets the line.
      const near = all
        .filter((f) => f.kind === g.kind)
        .sort(
          (a, b) =>
            Math.abs(a.tx - from.tx) +
            Math.abs(a.ty - from.ty) -
            Math.abs(b.tx - from.tx) -
            Math.abs(b.ty - from.ty),
        )[0];
      if (near !== g) continue;
      const key = `${room.id}|${from.tx},${from.ty}|${g.tx},${g.ty}`;
      let path = pathCache.get(key);
      if (!path) {
        path = studPath(
          room,
          { x: from.tx - room.x0, y: from.ty - room.y0 },
          { x: g.tx - room.x0, y: g.ty - room.y0 },
        );
        pathCache.set(key, path);
      }
      const frame = from.open ? 'on' : 'off';
      path.forEach((p, i) => {
        const x = (room.x0 + p.x) * TILE + 8;
        const y = (room.y0 + p.y) * TILE + 8;
        pen.sprite(Layer.Detail, 'fx.dg_pip', frame, x, y);
        const q = path[i + 1];
        if (q)
          pen.sprite(Layer.Detail, 'fx.dg_pip', frame, x + (q.x - p.x) * 8, y + (q.y - p.y) * 8);
      });
    }
  }
}

const DECK = { board: '#8a6240', light: '#a97c4f', seam: '#4f3526' } as const;

/** A raft's deck, `w` by `h` px. */
function deck(pen: FxPen, x: number, y: number, w: number, h: number, alpha: number): void {
  pen.rect(Layer.Detail, x, y, w, h, DECK.board, alpha);
  for (let i = 0; i < w; i += 8) {
    pen.rect(Layer.Detail, x + i, y, 1, h, DECK.seam, alpha);
    pen.rect(Layer.Detail, x + i + 1, y, 1, h, DECK.light, alpha * 0.8);
  }
  pen.rect(Layer.Detail, x, y + 3, w, 2, DECK.seam, alpha * 0.7);
  pen.rect(Layer.Detail, x, y + h - 5, w, 2, DECK.seam, alpha * 0.7);
  pen.rect(Layer.Detail, x, y + h - 1, w, 1, DECK.seam, alpha);
}

const SAND = { shade: '#9a6a48', body: '#c8946a', light: '#efc08c', crest: '#f8d6b8' } as const;

/**
 * Sand and what it covers (POW-M9-07): a pit that is a drop or filled level, a bank heaped across a way or
 * run off it, and a drop with nothing under it but a rule, which shows as a faint grid of light to walk on.
 */
function drawSand(
  pen: FxPen,
  f: FxFixture,
  s: { w: number; h: number; pool: 'sand' | 'pit'; bank: boolean },
): void {
  const x0 = f.tx * TILE;
  const y0 = f.ty * TILE;
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const [px, py] = [x0 + x * TILE, y0 + y * TILE];
      if (s.bank) {
        if (f.open) pen.rect(Layer.Detail, px + 2, py + 12, 12, 2, SAND.body, 0.7);
        else {
          pen.rect(Layer.Detail, px, py - 6, TILE, 22, SAND.body);
          pen.rect(Layer.Detail, px + 1, py - 9, 13, 4, SAND.light);
          pen.rect(Layer.Detail, px + 3, py - 11, 8, 2, SAND.crest);
          pen.rect(Layer.Detail, px, py + 12, TILE, 4, SAND.shade);
          pen.rect(Layer.Detail, px + 2, py + 2, 7, 1, SAND.light);
          pen.rect(Layer.Detail, px + 6, py + 7, 8, 1, SAND.light);
        }
        continue;
      }
      if (s.pool === 'sand' && f.open) {
        pen.sprite(Layer.Detail, `tile.dune_${(f.tx + x + f.ty + y) & 1}`, 'base', px, py);
        if (y === 0) pen.rect(Layer.Detail, px, py, TILE, 1, SAND.shade);
        continue;
      }
      pen.sprite(Layer.Detail, `tile.dg_chasm${y === 0 ? '_lip' : ''}`, 'base', px + 8, py + 14);
      if (f.open) {
        pen.rect(Layer.Detail, px, py + 4, TILE, 1, '#fbe58a', 0.5);
        pen.rect(Layer.Detail, px, py + 11, TILE, 1, '#fbe58a', 0.5);
        pen.rect(Layer.Detail, px + 7, py, 1, TILE, '#fbe58a', 0.35);
        pen.rect(Layer.Detail, px, py, TILE, TILE, '#fbe58a', 0.12);
      }
    }
}

/** Channels: a race that is full or drained, and a raft that floats level or hangs in the drop. */
/** A way over that is sometimes there: roots that reach across a drop, or stones just under black water. */
function drawCrossing(
  pen: FxPen,
  f: FxFixture,
  w: number,
  h: number,
  pool: 'roots' | 'stones' | 'slabs',
  now: number,
): void {
  const under = pool === 'stones' ? 'water' : 'chasm';
  // A beam hangs in the middle of its drop: no edge over it, and with the beam gone none under it.
  const mid = pool === 'slabs';
  for (let y = 0; y < h + (mid && !f.open ? 1 : 0); y++)
    for (let x = 0; x < w; x++) {
      const cx = (f.tx + x) * TILE + 8;
      const cy = (f.ty + y) * TILE + 14;
      const frame = under === 'chasm' ? 'base' : Math.floor(now / 625) % 2 ? 'b' : 'a';
      pen.sprite(Layer.Detail, `tile.dg_${under}${y === 0 && !mid ? '_lip' : ''}`, frame, cx, cy);
      if (f.open) pen.sprite(Layer.Detail, `prop.uc_${pool}`, (x + y) % 2 ? 'b' : 'a', cx, cy);
    }
}

function drawFloods(pen: FxPen, all: readonly FxFixture[], now: number): void {
  for (const f of all) {
    const def = FIXTURES[f.kind];
    if (def?.type !== 'flood' || !def.flood) continue;
    const { w, h, pool = 'water', bad } = def.flood;
    if (pool === 'sand' || pool === 'pit') {
      drawSand(pen, f, { w, h, pool, bank: def.flood.bank === true });
      continue;
    }
    if (pool === 'roots' || pool === 'stones' || pool === 'slabs') {
      drawCrossing(pen, f, w, h, pool, now);
      continue;
    }
    const raft = def.water?.when === 'high';
    const x0 = f.tx * TILE;
    const y0 = f.ty * TILE;
    // Dry stone with a wet sheen when a race has drained; otherwise water, or the empty drop.
    const fill = raft ? (f.open ? pool : 'chasm') : f.open ? (bad ? 'fen' : null) : pool;
    if (fill === null) {
      pen.rect(Layer.Detail, x0, y0, w * TILE, h * TILE, '#1c3a4a', 0.28);
      for (let i = 0; i < w * h; i++) {
        const gx = x0 + ((i * 37) % (w * TILE - 6));
        const gy = y0 + ((i * 23) % (h * TILE - 3));
        const k = 0.25 + 0.2 * Math.sin(now / 500 + i * 1.7);
        pen.rect(Layer.Detail, gx, gy, 5, 1, '#9cc7d8', k);
      }
      continue;
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        pen.sprite(
          Layer.Detail,
          `tile.dg_${fill}${y === 0 ? '_lip' : ''}`,
          fill === 'chasm' ? 'base' : Math.floor(now / 625) % 2 ? 'b' : 'a',
          x0 + x * TILE + 8,
          y0 + y * TILE + 14,
        );
    if (raft) {
      const bob = f.open ? Math.round(Math.sin(now / 700)) : 0;
      if (f.open) deck(pen, x0, y0 + 1 + bob, w * TILE, h * TILE - 2, 1);
      else deck(pen, x0 + 3, y0 + 9, w * TILE - 6, h * TILE - 12, 0.4);
    }
  }
}

/** A tilting deck: its rail, the shade and wash on the low side, and a level's bubble at its head. */
function drawDecks(pen: FxPen, all: readonly FxFixture[], now: number): void {
  for (const f of all) {
    const deckOf = FIXTURES[f.kind]?.tilt;
    if (!deckOf) continue;
    const x0 = f.tx * TILE;
    const y0 = f.ty * TILE;
    const w = deckOf.w * TILE;
    const h = deckOf.h * TILE;
    pen.rect(Layer.Detail, x0, y0, w, 1, DECK.light, 0.7);
    pen.rect(Layer.Detail, x0, y0 + h - 1, w, 1, DECK.seam, 0.9);
    const side = f.tilt ?? 'level';
    if (side !== 'level') {
      // The low half darkens toward the rail, where the bilge runs, and the high half catches light.
      const bands = 6;
      const band = Math.floor(w / 2 / bands);
      for (let i = 0; i < bands; i++) {
        const off = (bands - 1 - i) * band;
        const low = side === 'port' ? x0 + off : x0 + w - off - band;
        const high = side === 'port' ? x0 + w - off - band : x0 + off;
        pen.rect(Layer.Detail, low, y0, band, h, '#14121f', 0.07 * (bands - Math.abs(off / band)));
        pen.rect(Layer.Detail, high, y0, band, h, '#fbe58a', 0.02 * (bands - Math.abs(off / band)));
      }
      const wash = 4 + Math.round(Math.sin(now / 350) * 1.5);
      pen.rect(Layer.Detail, side === 'port' ? x0 : x0 + w - wash, y0, wash, h, '#4f95d0', 0.55);
    }
    const gx = x0 + Math.floor(w / 2) - 14;
    const gy = y0 + 2;
    const at = side === 'level' ? 11 : side === 'port' ? 20 : 2;
    pen.rect(Layer.Detail, gx - 1, gy - 1, 30, 8, '#2a1f2b');
    pen.rect(Layer.Detail, gx, gy, 28, 6, '#2f6b3a');
    pen.rect(Layer.Detail, gx + 9, gy, 1, 6, '#1f3d3a');
    pen.rect(Layer.Detail, gx + 18, gy, 1, 6, '#1f3d3a');
    // The bubble goes to the high side, as it does in a real one.
    pen.rect(Layer.Detail, gx + at, gy + 1, 6, 4, '#a6c75a');
    pen.rect(Layer.Detail, gx + at + 1, gy + 1, 2, 1, '#f1ebdf');
  }
}

/** The wind in a lane while its flags stream: streaks that run the way it blows. */
export function drawWind(pen: FxPen, all: readonly FxFixture[], now: number): void {
  for (const f of all) {
    const g = f.open ? FIXTURES[f.kind]?.gust : undefined;
    if (!g) continue;
    const down = g.dir === 0 || g.dir === 4;
    const long = (down ? g.h : g.w) * TILE;
    const wide = (down ? g.w : g.h) * TILE;
    const back = g.dir === 0 || g.dir === 6;
    for (let i = 0; i < Math.ceil((g.w * g.h) / 3); i++) {
      const run = (now * (0.22 + (i % 3) * 0.05) + i * 71) % long;
      const along = back ? long - run : run;
      const across = (i * 29 + 5) % wide;
      const x = f.tx * TILE + (down ? across : along);
      const y = f.ty * TILE + (down ? along : across);
      pen.rect(Layer.Overhead, x, y, down ? 1 : 10, down ? 10 : 1, '#e4f0f2', 0.45);
    }
  }
}

const BEAM = { glow: '#ffe9a8', core: '#fffbe6' } as const;
/** A beam that burns is a hotter color, and shakes. */
const HOT = { glow: '#ef8a2e', core: '#ffd96a' } as const;

/** Beams of light, a little above the floor, with motes drifting along them. */
export function drawBeams(pen: FxPen, runs: readonly BeamRun[], now: number): void {
  for (const r of runs) {
    const across = r.y0 === r.y1;
    const x = Math.min(r.x0, r.x1) * TILE + 8;
    const y = Math.min(r.y0, r.y1) * TILE + 5;
    const len = (Math.abs(r.x1 - r.x0) + Math.abs(r.y1 - r.y0)) * TILE;
    const bar = (off: number, wide: number, color: string, alpha: number): void =>
      across
        ? pen.rect(Layer.Overhead, x, y + off, len, wide, color, alpha, 'lighter')
        : pen.rect(Layer.Overhead, x + off, y, wide, len, color, alpha, 'lighter');
    const c = r.burns ? HOT : BEAM;
    const k = r.burns ? 1.5 + 0.3 * Math.sin(now / 70) : 1;
    bar(-3, 7, c.glow, 0.16 * k);
    bar(-1, 3, c.glow, 0.32 * k);
    bar(0, 1, c.core, Math.min(1, 0.55 * k));
    for (let i = 0; i < len / 24; i++) {
      const d = (i * 24 + now / 60) % len;
      const o = Math.round(Math.sin(now / 400 + i * 2.1) * 2);
      if (across) pen.rect(Layer.Overhead, x + d, y + o, 1, 1, BEAM.core, 0.8);
      else pen.rect(Layer.Overhead, x + o, y + d, 1, 1, BEAM.core, 0.8);
    }
  }
}

/** Everything that lies on the floor. Draw after the tiles and before the fixtures. */
export function drawDungeonFloor(
  pen: FxPen,
  room: FxRoom,
  fixtures: readonly FxFixture[],
  now: number,
): void {
  drawFloods(pen, fixtures, now);
  drawDecks(pen, fixtures, now);
  drawStuds(pen, room, fixtures);
}

/** The colour of the air in a dungeon's rooms, over a view `w` by `h`. */
export function drawDungeonMood(
  pen: FxPen,
  room: FxRoom,
  view: { x: number; y: number; w: number; h: number },
): void {
  const { color, alpha } = room.theme.mood;
  if (alpha <= 0) return;
  const hex = PALETTE[color] as string;
  // Multiplying by a mix of white and the colour is the same as a fainter multiply.
  const mix = [1, 3, 5]
    .map((i) => Math.round(255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * alpha))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
  pen.rect(Layer.Grade, view.x, view.y, view.w, view.h, `#${mix}`, 1, 'multiply');
}

/** How far a person sees in a dark room without a light, px from their middle. */
export const DARK_SIGHT = 26;

/** The dark of an unlit room: black all over but for the ground close by, which fades at its rim. */
export function drawDarkness(
  pen: FxPen,
  view: { x: number; y: number; w: number; h: number },
  at: { x: number; y: number },
  color: string,
): void {
  const { x, y, w, h } = view;
  const outer = DARK_SIGHT;
  const top = at.y - outer;
  const bottom = at.y + outer;
  const band = (bx: number, by: number, bw: number, bh: number, a = 1): void => {
    if (bw > 0 && bh > 0) pen.rect(Layer.Overhead, bx, by, bw, bh, color, a);
  };
  band(x, y, w, top - y);
  band(x, bottom, w, y + h - bottom);
  for (let r = -outer; r < outer; r += 2) {
    const half = (rad: number): number => {
      const k = rad * rad - (r + 1) * (r + 1);
      return k <= 0 ? 0 : Math.round(Math.sqrt(k));
    };
    const a = half(outer);
    const b = half(outer - 7);
    band(x, at.y + r, at.x - a - x, 2);
    band(at.x + a, at.y + r, x + w - at.x - a, 2);
    band(at.x - a, at.y + r, a - b, 2, 0.55);
    band(at.x + b, at.y + r, a - b, 2, 0.55);
  }
}

/**
 * Whether someone knows the ways out of a room in the dark: the Deep Delver's gift (POW-M8-09D), by
 * the name of its mod, so it reads the same in a build that has no such Path yet.
 */
export const knowsExits = (mods: readonly { stat: string; add?: number }[]): boolean =>
  mods.some((m) => m.stat === 'darkRoomExits' && (m.add ?? 0) > 0);

/** A way out of a dark room, for someone who knows where it is: a cold gleam round its sill. */
export function drawExit(pen: FxPen, f: Pick<FxFixture, 'tx' | 'ty'>, now: number): void {
  const x = f.tx * TILE;
  const y = f.ty * TILE;
  const k = 0.6 + 0.15 * Math.sin(now / 700 + f.tx);
  pen.light(Layer.Overhead, x + 8, y + 8, 12, '#1c4a6a', k);
  for (const [rx, ry, w, h] of [
    [x + 2, y + 1, 12, 1],
    [x + 2, y + 1, 1, 14],
    [x + 13, y + 1, 1, 14],
  ] as const)
    pen.rect(Layer.Overhead, rx, ry, w, h, '#8fd6e8', k);
}

/** The wick of an unlit lamp, seen across a dark room: a thing to walk to. */
export function drawSpark(pen: FxPen, f: Pick<FxFixture, 'tx' | 'ty'>, now: number): void {
  const x = f.tx * TILE + 8;
  const y = f.ty * TILE + 5;
  const k = 0.75 + 0.25 * Math.sin(now / 260 + f.tx);
  pen.light(Layer.Overhead, x, y, 9, '#8a4a1c', 0.55 * k);
  pen.rect(Layer.Overhead, x - 1, y - 1, 2, 2, '#ffd96a', k);
}
