import { FAR, FAR_FOE as F } from '../../../content/balance/unwritten';
import { FAR_FOES, FOE_LANDS, signKind, SIGNS } from '../../../content/world/unwritten/foes';
import type { FarLand } from '../../../content/world/unwritten/lands';
import { farSpawnerKind } from '../../../content/world/unwritten/spawners';
import { FAR_TWIST_IDS } from '../../../content/world/unwritten/twists';
import { FAR_VENT_KIND } from '../../../content/world/unwritten/fixtures';
import { CHUNK_TILES as T, Solid, tileIndex, type Chunk } from '../chunk';
import { h32 } from '../fill/roll';
import { farDistance, LANDINGS } from './edge';
import { farTier, landAt } from './place';
import { blockOf, eighth, siteOf, type Site } from './places';
import { openGround } from './spawns';

/**
 * Where the great foes keep (POW-M11-08): each in a den of its own land, where that is tier 8 or 9. The first
 * den is the same for everybody and the nearest there is to a way out. Every time one is settled the next den
 * is another, by the count alone.
 */

const { seed, footprint: P } = FAR;
const SALT = { way: 401, out: 402, along: 403, sign: 404, at: 405, text: 406, twist: 407 } as const;

const lairs = new Map<string, Site>();

/** The den a land's foe keeps to, once it has been settled `n` times. */
export function lairOf(land: FarLand, n: number): Site {
  const key = `${land}${n}`;
  const have = lairs.get(key);
  if (have) return have;
  if (lairs.size > 64) lairs.clear();
  const made = find(land, n);
  lairs.set(key, made);
  return made;
}

const isLair = (s: Site | null, land: FarLand): s is Site => {
  if (s?.kind !== 'den') return false;
  const d = farDistance(s.cx, s.cy);
  return d >= F.from && d < F.to && landAt(s.x, s.y) === land;
};

/** Looks for a den round a point, in wider and wider rings of blocks. */
function find(land: FarLand, n: number): Site {
  const k = FOE_LANDS.indexOf(land);
  const ask = (salt: number, of: number): number => h32(seed + k, n, k, salt) % of;
  const own = LANDINGS.findIndex((l) => l.way.into === land);
  const from = LANDINGS[n === 0 && own >= 0 ? own : ask(SALT.way, LANDINGS.length)]!;
  const { dir } = from.way;
  const out = n === 0 ? F.from + 4 : F.from + ask(SALT.out, F.to - F.from);
  const along = n === 0 ? 0 : ask(SALT.along, 161) - 80;
  const bx = blockOf(Math.floor(from.x / T) + dir.x * out + (dir.x === 0 ? along : 0), P.x);
  const by = blockOf(Math.floor(from.y / T) + dir.y * out + (dir.y === 0 ? along : 0), P.y);
  // Never the one it was just settled in.
  const was = n > 0 ? lairOf(land, n - 1) : null;
  for (let r = 0; r < 80; r++)
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : Math.max(1, 2 * r)) {
        const s = siteOf(bx + i, by + j);
        if (isLair(s, land) && (s.cx !== was?.cx || s.cy !== was.cy)) return s;
      }
  throw new Error(`no den for ${land}`);
}

/** The spawner that keeps a foe in its den. From the second time on it has changed a little. */
export function foeSpawner(land: FarLand, n: number): string {
  const { cx, cy } = lairOf(land, n);
  const list = FAR_TWIST_IDS.filter((t) => t !== 'paired' && t !== 'buried');
  const twist = list[h32(seed, n, FOE_LANDS.indexOf(land), SALT.twist) % list.length]!;
  return farSpawnerKind({
    creature: FAR_FOES[land].creature,
    ...{ tier: farTier(cx, cy), cap: 1, twists: n === 0 ? [] : [twist] },
  });
}

/** Gives a den to its foe: whatever kept it, and whatever lived beside it, is gone. */
export function setLair(c: Chunk, land: FarLand, n: number): void {
  const s = lairOf(land, n);
  const at = c.objects.find((o) => o.kind.startsWith('spawner.'));
  const [x, y] = at ? [at.x, at.y] : [s.x - c.cx * T, s.y - c.cy * T];
  c.objects = c.objects.filter((o) => !o.kind.startsWith('spawner.'));
  c.objects.push({ x, y, kind: foeSpawner(land, n) });
  trample(c, x, y);
  if (FAR_FOES[land].past.kind !== 'bath') return;
  // There is always a vent in reach of the one that misses its own.
  const near = (o: { x: number; y: number }): number =>
    Math.max(Math.abs(o.x - x), Math.abs(o.y - y));
  if (c.objects.some((o) => o.kind === FAR_VENT_KIND && near(o) <= 8)) return;
  for (let r = 5; r <= 9; r++)
    for (const [i, j] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ] as const) {
      const [vx, vy] = [x + i * r, y + j * r];
      if (!openGround(c, vx, vy) || c.objects.some((o) => o !== at && apart(o, vx, vy) < 2))
        continue;
      c.objects.push({ x: vx, y: vy, kind: FAR_VENT_KIND });
      return;
    }
}

/** It is too big for what used to stand in its den, and has walked all of it flat. */
function trample(c: Chunk, x: number, y: number): void {
  const r = F.trampled;
  for (let j = Math.max(0, y - r); j <= Math.min(T - 1, y + r); j++)
    for (let i = Math.max(0, x - r); i <= Math.min(T - 1, x + r); i++) {
      const k = tileIndex(i, j);
      if ((i - x) ** 2 + (j - y) ** 2 > r * r || c.elevation[k] !== 0) continue;
      if (c.collision[k] === Solid.Water) continue;
      c.object[k] = 0;
      c.overhead[k] = 0;
      c.collision[k] = Solid.None;
    }
}

const apart = (o: { x: number; y: number }, x: number, y: number): number =>
  Math.max(Math.abs(o.x - x), Math.abs(o.y - y));

/** Leaves a sign in a chunk near a den, if this is one of those that get one. */
export function setSign(c: Chunk, land: FarLand, n: number): void {
  const s = lairOf(land, n);
  const ask = (k: number, salt: number, of: number): number =>
    h32(seed + k + n, c.cx, c.cy, salt) % of;
  if (ask(0, SALT.sign, 100) >= F.signPct) return;
  for (let k = 0; k < 24; k++) {
    const x = 2 + ask(2 * k, SALT.at, T - 4);
    const y = 2 + ask(2 * k + 1, SALT.at, T - 4);
    if (!openGround(c, x, y) || c.objects.some((o) => apart(o, x, y) < 3)) continue;
    const dir = eighth(s.x - c.cx * T - x, s.y - c.cy * T - y);
    c.objects.push({ x, y, kind: signKind(land, dir, ask(0, SALT.text, SIGNS)) });
    return;
  }
}
