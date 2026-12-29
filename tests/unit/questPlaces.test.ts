import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NODES } from '../../src/content/items/recipes';
import { findSpawner, peopleTable, requestTable } from '../../src/content/registry';
import { indexed } from '../../src/content/regionIndex';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { ROOTWAY_BUILT } from '../../src/content/world/dungeons/rootway';
import { createAvatar } from '../../src/sim/avatar';
import { placeOf } from '../../src/sim/people';
import { createDemoState, type RequestRecord } from '../../src/sim/state';
import { slotFor } from '../../src/sim/systems/schedule';
import type { MapContext } from '../../src/ui/menu/mapModel';
import { requestGoal, type Goal } from '../../src/ui/menu/questMarks';
import { ground } from '../support/doorWalk';

/** What a request says is there, is there, and its mark on the map leads to it (POW-M9-30). */
interface Placed {
  kind: string;
  x: number;
  y: number;
}
function objects(region: string): Placed[] {
  const { grid } = ground(region);
  const { chunks } = REGION_SPECS[region]!;
  const out: Placed[] = [];
  for (let cy = 0; cy < chunks.h; cy++)
    for (let cx = 0; cx < chunks.w; cx++)
      for (const o of grid.chunk(cx, cy)?.objects ?? [])
        out.push({ kind: o.kind, x: cx * 32 + o.x, y: cy * 32 + o.y });
  return out;
}
const mapOf = (region: string): MapContext => {
  const m = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'baked', 'world', region, 'manifest.json'), 'utf8'),
  ) as MapContext;
  return { ...m, region, regionName: region };
};
/** The map mark of a request just taken. */
function mark(key: string): Goal {
  const d = requestTable()[`request.${key}`]!;
  const s = createDemoState(5, 0, 'slice');
  s.region = d.region;
  s.world = { solidAt: () => 0 };
  const me = createAvatar(s, 0, 0);
  const rec = { state: 'active', solution: null, prog: {}, progress: 0 } as RequestRecord;
  const g = requestGoal(s, me, d.id, rec, mapOf(d.region));
  if (!g || !('goals' in g)) throw new Error(`${key} has no mark`);
  return g.goals[0]!;
}
/** How far the nearest of a creature is from a mark, on the surface, and how many live round it. */
function near(region: string, creature: string, at: { x: number; y: number }, r: number) {
  const list = objects(region)
    .filter((o) => o.y < 384 && findSpawner(o.kind)?.creature === creature)
    .map((o) => ({ far: Math.hypot(o.x - at.x, o.y - at.y), cap: findSpawner(o.kind)!.cap }));
  return {
    nearest: Math.min(...list.map((o) => o.far)),
    within: list.filter((o) => o.far <= r).reduce((n, o) => n + o.cap, 0),
  };
}

describe('where a request sends the player', () => {
  it.each([
    ['ww_jetty_crayfish', 'creature.pale_crayfish', 3, 16],
    ['ww_sinks_visitor', 'creature.mireling', 1, 32],
    ['ww_pen_wolves', 'creature.fog_wolf', 3, 6],
    ['sr_quay_ring', 'creature.wreck_rat', 3, 6],
    ['sr_cliff_visitor', 'creature.slagback', 1, 6],
  ])('%s: the creature is by the mark', (key, creature, count, r) => {
    const { region } = requestTable()[`request.${key}`]!;
    const at = mark(key);
    expect(near(region, creature, at, r).within).toBeGreaterThanOrEqual(count);
  });

  it('crayfish are on the jetty itself, and the ring rats by the long pier', () => {
    expect(near('whisperwood', 'creature.pale_crayfish', { x: 112, y: 129 }, 12).within).toBe(4);
    expect(near('saltreach', 'creature.wreck_rat', { x: 240, y: 146 }, 30).within).toBe(3);
  });

  it('what is in the cave is marked at the cave', () => {
    for (const key of ['cave_boar', 'ember_pods', 'deep_room'])
      expect(mark(key), key).toMatchObject(ROOTWAY_BUILT.spec.mouth.at);
  });

  it('honeygrapes grow wild in the old wood, enough for the six asked for', () => {
    const vines = objects('whisperwood').filter((o) => o.kind === 'node.wild_vine');
    expect(vines).toHaveLength(6);
    expect(NODES['node.wild_vine']!.yields).toEqual([{ item: 'item.honeygrape', weight: 1 }]);
    const { grid } = ground('whisperwood');
    for (const v of vines) expect(grid.solidAt(v.x, v.y + 1), `${v.x},${v.y}`).toBe(0);
    const at = mark('ww_honey');
    expect(vines.some((v) => Math.hypot(v.x - at.x, v.y - at.y) < 2)).toBe(true);
  });

  it('no two people of Anvil Rest stand on one tile at any hour', () => {
    for (const phase of ['dawn', 'day', 'dusk', 'night'] as const) {
      const at = new Map<string, string>();
      for (const [id, p] of Object.entries(peopleTable())) {
        if (indexed('npc', id)?.region !== 'ironvale') continue;
        const t = slotFor(id, placeOf(p, phase, 'clear'));
        if (!t) continue;
        expect(at.get(t.join()), `${phase} ${id}`).toBeUndefined();
        at.set(t.join(), id);
      }
    }
  });
});
