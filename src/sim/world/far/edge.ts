import { FAR } from '../../../content/balance/unwritten';
import { farLanding, FAR_WAYS, type FarWay } from '../../../content/world/unwritten/ways';
import { sway } from './noise';

/**
 * The shore, the landings and the old tracks (POW-M11-02), apart from the lands: where an outpost lies is
 * asked for on the Continent's map too, which knows nothing of the lands.
 */

const { seed, footprint: F } = FAR;
const X0 = F.x * 32;
const Y0 = F.y * 32;
const W = F.w * 32;
const H = F.h * 32;
const EDGE = { shore: 112, track: 113, bend: 114 } as const;

/** Chunks from the nearest edge of the Continent, 0 beside it. */
export function farDistance(cx: number, cy: number): number {
  const dx = Math.max(F.x - 1 - cx, cx - (F.x + F.w), 0);
  const dy = Math.max(F.y - 1 - cy, cy - (F.y + F.h), 0);
  return Math.max(dx, dy);
}

export const LANDINGS: readonly { way: FarWay; x: number; y: number }[] = FAR_WAYS.map((way) => ({
  way,
  ...farLanding(way),
}));

/** Whether a tile is within `r` of a landing. */
export const nearLanding = (x: number, y: number, r: number): boolean =>
  LANDINGS.some((l) => Math.max(Math.abs(l.x - x), Math.abs(l.y - y)) <= r);

/** How far a tile lies up from the line of the sea, in tiles: below 0 is in it. */
export function ashore(x: number, y: number): number {
  const u = x - X0;
  const v = y - Y0;
  let dry = Infinity;
  if (u >= W) dry = Math.min(FAR.sea.east - u, -v);
  else if (v < 0) dry = FAR.sea.east - u;
  if (v >= H) dry = Math.min(dry, FAR.sea.south - u);
  if (dry > FAR.sea.wander + FAR.sea.sand) return dry;
  return dry + sway(seed, x, y, FAR.sea.scale, EDGE.shore, FAR.sea.wander);
}

export interface TrackAt {
  way: FarWay;
  /** Tiles along it from its landing, and across from its middle. */
  along: number;
  off: number;
}

/** How far across an old track strays, `along` tiles from its landing. It strays further the longer it runs. */
export function trackStray(way: FarWay, along: number): number {
  const T = FAR.track;
  const i = FAR_WAYS.indexOf(way) * 4096;
  const full = sway(seed, along, i, T.strayScale, EDGE.track, 2 * T.stray);
  const bend = sway(seed, along, i, T.bendScale, EDGE.bend, T.bend);
  return Math.round((full * along) / T.length) + Math.round((bend * Math.min(along, 32)) / 32);
}

/** The old track a tile is on or within `r` of, or null. */
export function trackAt(x: number, y: number, r: number = FAR.track.clear): TrackAt | null {
  const T = FAR.track;
  for (const { way, x: lx, y: ly } of LANDINGS) {
    const along = (x - lx) * way.dir.x + (y - ly) * way.dir.y;
    if (along < 0 || along > T.length) continue;
    const across = way.dir.x !== 0 ? y - ly : x - lx;
    if (Math.abs(across) > 2 * T.stray + T.bend + r) continue;
    const off = Math.abs(across - trackStray(way, along));
    if (off <= r) return { way, along, off };
  }
  return null;
}
