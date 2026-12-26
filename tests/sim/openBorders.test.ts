import { describe, expect, it } from 'vitest';
import { campGateKind, campOn } from '../../src/content/world/camps';
import { CROSSINGS } from '../../src/content/world/crossings';
import { FIXTURES, type FixtureDef } from '../../src/content/world/fixtures';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps';
import { getComp } from '../../src/sim/kernel/entities';
import { blocks } from '../../src/sim/systems/collision';
import { decodeChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import '../support/content';
import { DOOR_REGIONS, DoorWalker, middle } from '../support/doorWalk';

/**
 * Nobody is kept from wandering (POW-M8-36, owner 2026-12-25: "as long as we're not restricting the
 * player of wandering around the different maps"). A flood over every tile of every region, through
 * every door and crossing that asks for nothing. Whatever has a body stops it: gates, climbs, rock
 * falls, locked doors, chests. A new region is held to this as soon as a crossing leads there.
 */

interface Land {
  grid: TileWorld;
  /** Tiles taken by something with a body. */
  shut: Set<string>;
  doors: Map<string, FixtureDef[]>;
  at: Map<string, { x: number; y: number }>;
}

/** Fixtures that never stop a walker, as `spawnFixture` gives them no solid body. */
const FLAT = new Set(
  'portal arrival plate snare torch arena vigil vent firedamp tilt gust melt plot pen rest'.split(
    ' ',
  ),
);
const solidBody = (d: FixtureDef): boolean =>
  !FLAT.has(d.type) &&
  !(d.type === 'mover' && !d.mover?.wall) &&
  !(d.type === 'decor' && !d.size) &&
  !d.hidden &&
  // A lift of the Undercroft is mended by hand, from beside it, and its door in the hall with it (POW-M9-09).
  !/\.uc(\d_lift_gate|_cage_\d)$/.test(d.kind) &&
  !d.present;

const land = (region: string): Land => {
  const out: Land = { grid: new TileWorld(), shut: new Set(), doors: new Map(), at: new Map() };
  for (const [name, v] of bakeRegion(REGION_SPECS[region]!, STAMPS)) {
    const m = /\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
    if (!m) continue;
    const c = decodeChunk(v as Uint8Array);
    out.grid.set(c);
    for (const o of c.objects) {
      const def = FIXTURES[o.kind];
      if (!def) continue;
      const x = Number(m[1]) * 32 + o.x;
      const y = Number(m[2]) * 32 + o.y;
      if (!out.at.has(o.kind)) out.at.set(o.kind, { x, y });
      if (def.type === 'portal')
        out.doors.set(`${x},${y}`, [...(out.doors.get(`${x},${y}`) ?? []), def]);
      else if (def.flood)
        for (let i = 0; i < def.flood.w; i++)
          for (let j = 0; j < def.flood.h; j++) out.shut.add(`${x + i},${y + j}`);
      else if (solidBody(def)) out.shut.add(`${x},${y}`);
    }
  }
  return out;
};
const ALL = [...DOOR_REGIONS].sort();
const LANDS = Object.fromEntries(DOOR_REGIONS.map((r) => [r, land(r)]));

/**
 * Every region a new character can walk to from a tile. `free` holds landings already shown to lead
 * to every region: reaching one of them settles it.
 */
function wander(region: string, x: number, y: number, free = new Set<string>()): string[] {
  const seen = new Set<string>();
  const queue: [string, number, number][] = [];
  const push = (r: string, tx: number, ty: number): void => {
    const k = `${r}:${tx},${ty}`;
    if (seen.has(k)) return;
    seen.add(k);
    queue.push([r, tx, ty]);
  };
  push(region, x, y);
  for (const [r, tx, ty] of queue) {
    if (free.has(`${r}:${tx},${ty}`)) return ALL;
    const { grid, shut, doors, at } = LANDS[r]!;
    const here = doors.get(`${tx},${ty}`);
    for (const d of here ?? []) {
      if (d.unlockedBy || d.flagGate || d.hidden || d.crossNeeds || d.present) continue;
      if (d.cross) push(d.cross.region, d.cross.x, d.cross.y);
      // The caravan city's way out leads to its gate, at whichever well it is.
      const leads = d.toCamp ? campGateKind(campOn(0).id) : d.to;
      const to = leads ? (FIXTURES[leads]?.at ?? at.get(leads)) : undefined;
      if (!to) continue;
      const [ax, ay] = FIXTURES[leads!]!.arrive ?? [0, 0];
      push(r, Math.floor((to.x * 16 + 8 + ax) / 16), Math.floor((to.y * 16 + 8 + ay) / 16));
    }
    // A door takes whoever steps on it, so nobody walks on past one.
    if (here) continue;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const [nx, ny] = [tx + dx, ty + dy];
      if (nx >= 0 && ny >= 0 && !blocks(grid.solidAt(nx, ny)) && !shut.has(`${nx},${ny}`))
        push(r, nx, ny);
    }
  }
  return [...new Set([...seen].map((k) => k.slice(0, k.indexOf(':'))))].sort();
}

describe('a new character', () => {
  it('can wander into every region', () => {
    const wake = REGION_SPECS['dawnmeadow']!.wakePoints[0]!;
    expect(wander('dawnmeadow', wake.x, wake.y)).toEqual(ALL);
  });

  it('is never shut in: from wherever a crossing lands, every region can be walked to', () => {
    const free = new Set<string>();
    for (const { kind, to } of CROSSINGS) {
      expect(wander(to.region, to.x, to.y, free), kind).toEqual(ALL);
      free.add(`${to.region}:${to.x},${to.y}`);
    }
  }, 120_000);

  it('goes down the Wyrmstair before Old Coil falls, and back up', () => {
    const g = new DoorWalker('ironvale', middle({ x: 208, y: 368 }));
    expect(getComp(g.s.entities, g.me, 'journal')!.flags).toEqual([]);
    expect(g.through(4, 120)).toBe(true);
    expect(g.s.region).toBe('saltreach');
    g.hold(null, 5);
    expect(g.through(0, 120)).toBe(true);
    expect(g.s.region).toBe('ironvale');
  });

  it('walks up the ice chimney to Frostspine with no skill, and down again', () => {
    const g = new DoorWalker('ironvale', middle({ x: 187, y: 13 }));
    g.hold(0, 24);
    for (let i = 0; i < 20 && g.s.region === 'ironvale'; i++) {
      g.hold(0, 4);
      g.through(6, 40);
    }
    expect(g.s.region).toBe('frostspine');
    expect(g.passed).toEqual(['fixture.cross_ice_chimney_ironvale']);
    g.hold(null, 5);
    expect(g.through(4, 120)).toBe(true);
    expect(g.s.region).toBe('ironvale');
  });
});
