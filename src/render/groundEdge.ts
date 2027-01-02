import { GROUND_LOOK, GROUND_TONE } from '../content/world/groundLook';
import { BANKED_WATER, OVER_WATER } from '../content/world/tileset';

/**
 * Where one ground ends and the next begins, px by px (POW-M12-31). Each px asks the tiles round it
 * how near they are, and goes to the nearest kind of ground. That rounds every corner by itself, and a
 * little noise makes the line wander. It is worked out once, when a chunk is painted.
 */

const TILE = 16;
/** One px more on every side than a tile, so a line along a tile's border is found. */
export const SPAN = TILE + 2;
/** How much of the wide kernel goes into the narrow one. Wider rounds more, and eats lone tiles. */
const WIDE = 0.55;

/** For each px of the span: the shares of the tile before, its own, and the one after. */
const KERNEL: readonly (readonly [number, number, number])[] = Array.from(
  { length: SPAN },
  (_, k) => {
    const f = (((k - 1 + TILE) % TILE) + 0.5) / TILE - 0.5;
    const narrow = [Math.max(0, -f), 1 - Math.abs(f), Math.max(0, f)] as const;
    const wide = [0.5 * (0.5 - f) ** 2, 0.75 - f * f, 0.5 * (0.5 + f) ** 2] as const;
    return [0, 1, 2].map((i) => narrow[i]! * (1 - WIDE) + wide[i]! * WIDE) as unknown as readonly [
      number,
      number,
      number,
    ];
  },
);
/** The tile a px of the span is in, counted in the five across that are read. */
const HOME = Uint8Array.from({ length: SPAN }, (_, k) => Math.floor((k - 1) / TILE) + 2);

/** What the painter asks of a ground, by terrain id: read for every px, so flat. */
export const HARD = 99;
export const RANK = new Uint8Array(256).fill(HARD);
export const WET = new Uint8Array(256);
/** Land that water laps at: not more water, and not boards laid over it. */
export const SHORE = new Uint8Array(256).fill(1);
/** Strength of the wide patches, 0 on water, boards and anything with a hard edge. */
export const TONE = new Float32Array(256);
const ROUGH = new Float32Array(256);
const CREEP = new Float32Array(256);
const BANKED = new Uint8Array(256);
for (const [id, g] of GROUND_LOOK) {
  RANK[id] = g.rank;
  WET[id] = g.water ? 1 : 0;
  TONE[id] = g.water || OVER_WATER.has(id) ? 0 : g.tone;
  if (g.water) SHORE[id] = 0;
  ROUGH[id] = g.rough;
  CREEP[id] = g.creep;
}
for (const id of BANKED_WATER) BANKED[id] = 1;
for (const id of OVER_WATER) SHORE[id] = 0;

const lattice = (x: number, y: number, seed: number): number => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** The wander of an edge, from a table that repeats every 128 px, in px either way. */
const WANDER_SIZE = 128;
const WANDER = (() => {
  const out = new Float32Array(WANDER_SIZE * WANDER_SIZE);
  // Cells that divide the table, so it meets itself.
  const at = (x: number, y: number, cell: number, seed: number): number => {
    const n = WANDER_SIZE / cell;
    const gx = Math.floor(x / cell);
    const gy = Math.floor(y / cell);
    const fx = x / cell - gx;
    const fy = y / cell - gy;
    const l = (i: number, j: number): number => lattice(i % n, j % n, seed);
    const top = l(gx, gy) + (l(gx + 1, gy) - l(gx, gy)) * fx;
    const low = l(gx, gy + 1) + (l(gx + 1, gy + 1) - l(gx, gy + 1)) * fx;
    return top + (low - top) * fy;
  };
  for (let y = 0; y < WANDER_SIZE; y++)
    for (let x = 0; x < WANDER_SIZE; x++)
      out[y * WANDER_SIZE + x] = at(x, y, 8, 11) * 1.3 + at(x, y, 4, 23) * 0.7 - 1;
  return out;
})();

/** Both grounds at an edge wander, so each takes about this much of the whole. */
const NOISE_SHARE = 0.7;

/** The ground of a chunk and two tiles round it, so that working out a tile asks the world nothing. */
export class GroundWindow {
  static readonly RIM = 2;
  private readonly size: number;
  private readonly ground: Uint8Array;

  constructor(x0: number, y0: number, tiles: number, at: (tx: number, ty: number) => number) {
    const rim = GroundWindow.RIM;
    this.size = tiles + rim * 2;
    this.ground = new Uint8Array(this.size * this.size);
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++)
        this.ground[y * this.size + x] = at(x0 + x - rim, y0 + y - rim);
  }

  /** Copies the 5 by 5 tiles round one. Past the edge of the world it is more of the same. */
  round(x: number, y: number, out: Uint8Array): void {
    const own = this.ground[(y + 2) * this.size + x + 2] as number;
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) out[j * 5 + i] = this.ground[(y + j) * this.size + x + i] || own;
  }
}

/** Which ground each px of a tile is, with the px round it. Reused: read it before the next tile. */
export class GroundEdge {
  /** Terrain id by px, {@link SPAN} to a row. */
  readonly owner = new Uint8Array(SPAN * SPAN);
  /** How near water that has a bank is, by px, 0 to 1. Only filled when there is some. */
  readonly wet = new Float32Array(SPAN * SPAN);
  hasWet = false;
  /** The grounds found, the tile's own first. */
  readonly kinds: number[] = [];
  private readonly near = new Uint8Array(25);
  /** The best claim on each px so far. */
  private readonly most = new Float32Array(SPAN * SPAN);
  private readonly claim = new Float32Array(SPAN * SPAN);
  /** One ground's shares summed across, for each of the five rows of tiles. */
  private readonly across = new Float32Array(5 * SPAN);

  /**
   * Works out the tile at (x, y) of a window, which is (tx, ty) in the world. False when the tile is
   * one ground through and through and nothing was worked out.
   */
  solve(ground: GroundWindow, x: number, y: number, tx: number, ty: number): boolean {
    const near = this.near;
    ground.round(x, y, near);
    const own = near[12] as number;
    let mixed = false;
    let banked = false;
    for (let j = 1; j < 4; j++)
      for (let i = 1; i < 4; i++) {
        const t = near[j * 5 + i] as number;
        if (t !== own) mixed = true;
        if (BANKED[t]) banked = true;
      }
    if (!mixed || (RANK[own] === HARD && !banked)) return false;
    const kinds = this.kinds;
    kinds.length = 0;
    kinds.push(own);
    this.hasWet = false;
    for (const t of near) {
      if (BANKED[t]) this.hasWet = true;
      if (RANK[t] !== HARD && !kinds.includes(t)) kinds.push(t);
    }
    if (this.hasWet) this.share(this.wet, (t) => BANKED[t] === 1);
    this.claims(tx * TILE - 1, ty * TILE - 1);
    return true;
  }

  /**
   * Gives every px to the ground with the best claim: its share there, and what the noise adds. Each
   * ground reads the noise in a place of its own, so that a px comes out the same from either side of
   * a tile's border.
   */
  private claims(wx: number, wy: number): void {
    const { kinds, most, claim, owner } = this;
    most.fill(0);
    const hard = this.near.some((t) => RANK[t] === HARD);
    for (const k of kinds) {
      if (RANK[k] === HARD) continue;
      this.share(claim, (t) => t === k);
      // Near an edge a share falls by about 1/14 for each px, which turns px into share. Lifted by 1,
      // so that a claim of nothing is told from a weak one.
      const rough = ((ROUGH[k] as number) * NOISE_SHARE) / 14;
      const creep = (CREEP[k] as number) / 14 + 1;
      for (let i = 0, y = 0; y < SPAN; y++) {
        const row = ((wy + y + k * 59) & (WANDER_SIZE - 1)) * WANDER_SIZE;
        for (let x = 0; x < SPAN; x++, i++) {
          const c = claim[i] as number;
          if (c === 0) continue;
          const n = WANDER[row + ((wx + x + k * 37) & (WANDER_SIZE - 1))] as number;
          const v = c + creep + n * rough;
          if (v > (most[i] as number)) {
            most[i] = v;
            owner[i] = k;
          }
        }
      }
    }
    if (!hard) return;
    // Hard ground keeps its square.
    for (let i = 0, y = 0; y < SPAN; y++)
      for (let x = 0; x < SPAN; x++, i++) {
        const t = this.near[(HOME[y] as number) * 5 + (HOME[x] as number)] as number;
        if (RANK[t] === HARD) owner[i] = t;
      }
  }

  /** How much of each px's surroundings is ground that passes, 0 to 1. */
  private share(out: Float32Array, pass: (terrain: number) => boolean): void {
    const { near, across } = this;
    for (let row = 0; row < 5; row++) {
      const r = row * 5;
      const on = [0, 1, 2, 3, 4].map((c) => (pass(near[r + c] as number) ? 1 : 0));
      for (let x = 0; x < SPAN; x++) {
        const c = HOME[x] as number;
        const k = KERNEL[x] as readonly [number, number, number];
        across[row * SPAN + x] =
          (on[c - 1] as number) * k[0] + (on[c] as number) * k[1] + (on[c + 1] as number) * k[2];
      }
    }
    for (let i = 0, y = 0; y < SPAN; y++) {
      const [k0, k1, k2] = KERNEL[y] as readonly [number, number, number];
      const r = (HOME[y] as number) * SPAN;
      for (let x = 0; x < SPAN; x++, i++)
        out[i] =
          (across[r - SPAN + x] as number) * k0 +
          (across[r + x] as number) * k1 +
          (across[r + SPAN + x] as number) * k2;
    }
  }
}

/** Smooth steps across a wide and a small cell of the patches, so a px is two blends. */
const WIDE_CELL = GROUND_TONE.cell;
const ease = (f: number): number => f * f * (3 - 2 * f);
const WIDE_EASE = Float32Array.from({ length: WIDE_CELL }, (_, i) => ease(i / WIDE_CELL));
const SMALL_EASE = Float32Array.from({ length: TILE }, (_, i) => ease(i / TILE));
/** How much of a patch's shape is the wide cells. */
const WIDE_SHARE = 0.8;

/** What a px is in: a light patch, a shaded one, or neither (0). */
export const LIGHT = 1;
export const SHADE = 2;

/** Wide patches of light and shade over the land. Reused: read it before the next tile. */
export class GroundTone {
  /** A tone by px, {@link SPAN} to a row as the owner is. */
  readonly at = new Uint8Array(SPAN * SPAN);

  /** Works out a tile. Gives the tone when it is the same all over, null when `at` has to be read. */
  solve(tx: number, ty: number): number | null {
    const per = WIDE_CELL / TILE;
    const gx = Math.floor(tx / per);
    const gy = Math.floor(ty / per);
    const ox = (tx - gx * per) * TILE;
    const oy = (ty - gy * per) * TILE;
    const a = lattice(gx, gy, 71);
    const b = lattice(gx + 1, gy, 71);
    const c = lattice(gx, gy + 1, 71);
    const d = lattice(gx + 1, gy + 1, 71);
    const e = lattice(tx, ty, 72);
    const f = lattice(tx + 1, ty, 72);
    const g = lattice(tx, ty + 1, 72);
    const h = lattice(tx + 1, ty + 1, 72);
    const wide = (x: number, y: number): number => {
      const sx = WIDE_EASE[ox + x] as number;
      const sy = WIDE_EASE[oy + y] as number;
      return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    };
    // A blend is at its ends in the corners, so the corners bound the whole tile.
    const last = TILE - 1;
    const w = [wide(0, 0), wide(last, 0), wide(0, last), wide(last, last)];
    const small = 1 - WIDE_SHARE;
    const low = Math.min(...w) * WIDE_SHARE + Math.min(e, f, g, h) * small;
    const high = Math.max(...w) * WIDE_SHARE + Math.max(e, f, g, h) * small;
    if (low > GROUND_TONE.light) return LIGHT;
    if (high < GROUND_TONE.shade) return SHADE;
    if (low >= GROUND_TONE.shade && high <= GROUND_TONE.light) return 0;
    const { light, shade } = GROUND_TONE;
    for (let y = 0; y < TILE; y++) {
      const wy = WIDE_EASE[oy + y] as number;
      const sy = SMALL_EASE[y] as number;
      const left = (a + (c - a) * wy) * WIDE_SHARE;
      const right = (b + (d - b) * wy) * WIDE_SHARE - left;
      const from = (e + (g - e) * sy) * small;
      const to = (f + (h - f) * sy) * small - from;
      for (let x = 0; x < TILE; x++) {
        const v =
          left + right * (WIDE_EASE[ox + x] as number) + from + to * (SMALL_EASE[x] as number);
        this.at[(y + 1) * SPAN + x + 1] = v > light ? LIGHT : v < shade ? SHADE : 0;
      }
    }
    return null;
  }
}
