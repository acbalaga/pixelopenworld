import { CROSSINGS } from '../../src/content/world/crossings';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { Solid } from '../../src/sim/world/chunk';
import { ground } from './doorWalk';

export type Tile = readonly [number, number];
/** A tile and the four beside it: where someone stands to talk, or to touch a stone. */
export const beside = ([x, y]: Tile): Tile[] => [
  [x, y],
  [x + 1, y],
  [x - 1, y],
  [x, y + 1],
  [x, y - 1],
];

/**
 * Whether a tile can be stood beside after a plain walk from where a region is come into: its wake
 * points and the landings of its crossings. Doors and stairs lead on. No swim, boat, climb or stone,
 * and the tide is out. Anything a player opens (a gate, a boss's slab) counts as open. With `across`,
 * water and the open sky are crossed too, as a swimmer, a boat or a drifting stone does.
 */
export function walk(region: string, across = false): (t: Tile) => boolean {
  const { grid, ways } = ground(region);
  const { x1: w, y1: h } = grid.bounds()!;
  const seen = new Uint8Array(w * h);
  const queue: Tile[] = [];
  const visit = ([x, y]: Tile): void => {
    if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) return;
    const s = grid.solidAt(x, y);
    if (s === Solid.Full || (s !== Solid.None && !across)) return;
    seen[y * w + x] = 1;
    queue.push([x, y]);
  };
  for (const p of REGION_SPECS[region]!.wakePoints) visit([p.x, p.y]);
  for (const c of CROSSINGS) if (c.to.region === region) visit([c.to.x, c.to.y]);
  const doors = new Map(ways.map((v) => [v.y * w + v.x, v]));
  for (let i = 0; i < queue.length; i++)
    for (const t of beside(queue[i]!)) {
      visit(t);
      const door = doors.get(t[1] * w + t[0]);
      const to = door && ways.find((o) => o.kind === FIXTURES[door.kind]!.to);
      if (to) beside([to.x, to.y]).forEach(visit);
    }
  return (t) => beside(t).some(([x, y]) => seen[y * w + x] === 1);
}
