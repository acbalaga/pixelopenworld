import { FAR, FAR_VENT, FAR_WIND } from '../../../content/balance/unwritten';
import {
  FAR_VENT_KIND,
  FAR_WINDS,
  farLane,
  farWindKind,
  type FarWind,
} from '../../../content/world/unwritten/fixtures';
import { CHUNK_TILES as T, tileIndex, type Chunk } from '../chunk';
import { h32 } from '../fill/roll';
import { landAt, nearLanding, trackAt } from './place';

/** Vents and lanes of wind in a made chunk (POW-M11-02), from the chunk's own place. */

const { seed } = FAR;
const SALT = { vent: 221, wind: 222, way: 223 } as const;
const TRIES = 30;

const ask = (c: Chunk, k: number, salt: number, n: number): number =>
  h32(seed + k, c.cx, c.cy, salt) % n;

/** The wind keeps one way over a stretch of the fells, so whoever has learned it can use it. */
export function farWindAt(cx: number, cy: number): FarWind {
  const n = FAR_WIND.stretch;
  const roll = h32(seed, Math.floor(cx / n), Math.floor(cy / n), SALT.way);
  return FAR_WINDS[roll % FAR_WINDS.length] as FarWind;
}

const open = (c: Chunk, x: number, y: number): boolean =>
  x >= 0 && y >= 0 && x < T && y < T && c.collision[tileIndex(x, y)] === 0;

function vents(c: Chunk): void {
  const n = FAR_VENT.least + ask(c, 0, SALT.vent, FAR_VENT.more + 1);
  const at: { x: number; y: number }[] = [];
  for (let t = 0; t < TRIES && at.length < n; t++) {
    const x = 2 + ask(c, 1 + t * 2, SALT.vent, T - 4);
    const y = 2 + ask(c, 2 + t * 2, SALT.vent, T - 4);
    const [wx, wy] = [c.cx * T + x, c.cy * T + y];
    if (!open(c, x, y) || landAt(wx, wy) !== 'warm_ground') continue;
    if (at.some((o) => Math.abs(o.x - x) + Math.abs(o.y - y) < FAR_VENT.apart)) continue;
    if (trackAt(wx, wy, 3) || nearLanding(wx, wy, FAR.landing)) continue;
    at.push({ x, y });
    c.detail[tileIndex(x, y)] = 0;
    c.objects.push({ x, y, kind: FAR_VENT_KIND });
  }
}

function wind(c: Chunk): void {
  if (ask(c, 0, SALT.wind, 100) >= FAR_WIND.pct) return;
  const dir = farWindAt(c.cx, c.cy);
  const { w, h } = farLane(dir);
  const x = ask(c, 1, SALT.wind, T - w + 1);
  const y = ask(c, 2, SALT.wind, T - h + 1);
  let bare = 0;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [wx, wy] = [c.cx * T + x + i, c.cy * T + y + j];
      if (landAt(wx, wy) !== 'white_fells' || nearLanding(wx, wy, FAR.landing)) return;
      if (open(c, x + i, y + j)) bare++;
    }
  // Among rocks there is nothing to feel. A few in the lane are what to shelter behind.
  if (bare * 100 < w * h * FAR_WIND.bare || !open(c, x, y)) return;
  c.objects.push({ x, y, kind: farWindKind(dir) });
}

export function farFixtures(c: Chunk): void {
  vents(c);
  wind(c);
}
