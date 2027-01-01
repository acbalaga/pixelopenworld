import { afterEach, describe, expect, it } from 'vitest';
import { PACKS, registerBootPacks } from '../support/packs';
import { registerPack, resetRegistry, findPlace, waysOf } from '../../src/content/registry';
import { ENTITY, OUTING, REGION_CROWD, VISIT } from '../../src/content/balance/travelers';
import { NODES } from '../../src/content/items/recipes';
import { indexedRegion } from '../../src/content/regionIndex';
import { createAvatar } from '../../src/sim/avatar';
import { px, SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { crowdOf, routeMinutes, travelersSystem } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { placeIdx, PLACE_LIST } from '../../src/sim/travelers/lists';
import { homeRegion, regionOn } from '../../src/sim/travelers/regions';
import { isOnlineAt, MIN_PER_DAY } from '../../src/sim/travelers/schedule';
import { pointOn, tripBetween } from '../../src/sim/travelers/ways';
import { clear, cost, type Ground } from '../../tools/crowd-ways/find';
import { readGround } from '../../tools/crowd-ways/ground';
import { SITES } from '../../tools/crowd-ways/sites';

/**
 * Every land lived in (POW-M12-16, the owner's playtest of January 1, 2027: "most of the NPC players
 * are at Dawnmeadow, spread the population and activity in various places").
 */
const LANDS = Object.keys(SITES);
const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
/** Where the ground does not join a place to the rest, Travelers go by Waystone. */
const BY_STONE = new Set(['tideflats.shrine', 'lower_streets.saddlers']);

const grounds = new Map<string, Ground>();
const ground = (region: string): Ground => {
  let g = grounds.get(region);
  if (!g) grounds.set(region, (g = readGround(region)));
  return g;
};

describe('the ways between places', () => {
  it.each(LANDS)('%s: every line between two bends is open ground, end to end', (region) => {
    const g = ground(region);
    const shut: string[] = [];
    for (const w of waysOf(region)) {
      const [a, b, ...rest] = w.split(' ');
      const line = rest.map((p) => p.split(',').map(Number) as [number, number]);
      line.forEach((p, i) => {
        if (cost(g, ...p) === Infinity) shut.push(`${a} to ${b}: ${p.join()}`);
        const q = line[i + 1];
        const step = q ? Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) : 0;
        if (q && step > 1 && !clear(g, p, q)) shut.push(`${a} to ${b}: ${p.join()} to ${q.join()}`);
      });
    }
    expect(shut).toEqual([]);
  });

  it.each(LANDS)(
    '%s: waysides have open places to sit, and a way there from the square',
    (region) => {
      const g = ground(region);
      const crowd = REGION_CROWD[region]!;
      for (const id of Object.keys(SITES[region]!)) {
        const spot = findPlace(id)!.spot!;
        expect(spot.slots.length, id).toBeGreaterThanOrEqual(4);
        for (const [x, y] of spot.slots) expect(cost(g, x, y), `${id} ${x},${y}`).toBeLessThan(99);
        expect(crowd.abroad.map((a) => a.place)).toContain(id);
      }
      const square = placeIdx(crowd.square);
      for (const a of crowd.abroad) {
        if (region === 'glass_desert') continue; // Mirage moves: its people leave by Waystone.
        const trip = tripBetween(square, placeIdx(a.place));
        if (trip === 'stone') expect(BY_STONE, a.place).toContain(a.place);
        else expect(trip, a.place).not.toBeNull();
      }
    },
  );

  it('names a creature of the land and nodes that are there, wherever one is named', () => {
    for (const region of LANDS)
      for (const a of REGION_CROWD[region]!.abroad) {
        expect(indexedRegion('place', a.place), a.place).toBe(region);
        if (a.creature) expect(indexedRegion('creature', a.creature), a.creature).toBe(region);
        for (const n of a.nodes ?? []) expect(NODES[n], n).toBeDefined();
      }
  });

  it('takes as long as the walk, and a point of it is on it', () => {
    const a = placeIdx('hearthford.square');
    const b = placeIdx('wayside.coast_camp');
    const way = tripBetween(a, b);
    if (!way || typeof way === 'string') throw new Error('no way');
    expect(routeMinutes(a, b)).toBe(Math.ceil(way.tiles / 9));
    expect(pointOn(way, 0)).toEqual(way.pts[0]);
    expect(pointOn(way, 1)).toEqual(way.pts[way.pts.length - 1]);
    const back = tripBetween(b, a);
    expect(back && typeof back !== 'string' && back.tiles).toBe(way.tiles);
  });
});

describe('who plays where', () => {
  /** Mean online by land over `days` days and six worlds at a local hour, and the share of days with none. */
  function count(hour: number, weekday: boolean): Map<string, { mean: number; none: number }> {
    const sum = new Map<string, { mean: number; none: number }>();
    let n = 0;
    for (let seed = 1; seed <= 6; seed++)
      for (let day = 0; day < 28; day++) {
        if (day % 7 < 5 !== weekday) continue;
        n++;
        const here = new Map<string, number>();
        for (const t of identitiesOf(seed))
          if (isOnlineAt(seed, t, (MON + day) * MIN_PER_DAY + hour * 60 + 10)) {
            const r = regionOn(seed, t, MON + day);
            here.set(r, (here.get(r) ?? 0) + 1);
          }
        for (const r of Object.keys(REGION_CROWD)) {
          const e = sum.get(r) ?? { mean: 0, none: 0 };
          e.mean += here.get(r) ?? 0;
          e.none += here.has(r) ? 0 : 1;
          sum.set(r, e);
        }
      }
    for (const e of sum.values()) {
      e.mean /= n;
      e.none /= n;
    }
    return sum;
  }

  it('has company in every land of an evening, and Dawnmeadow still the busiest', () => {
    const c = count(21, true);
    for (const r of LANDS) {
      expect(c.get(r)!.mean, r).toBeGreaterThan(4.5);
      expect(c.get(r)!.none, r).toBeLessThan(0.03);
    }
    const town = c.get('dawnmeadow')!.mean;
    expect(town).toBeGreaterThan(18);
    expect(town).toBe(Math.max(...[...c.values()].map((e) => e.mean)));
    const all = [...c.values()].reduce((a, e) => a + e.mean, 0);
    expect(town / all).toBeLessThan(0.36);
  });

  it('is seldom without anyone at the quietest hour', () => {
    const c = count(4, false);
    for (const r of LANDS) expect(c.get(r)!.none, r).toBeLessThan(0.12);
  });

  it('keeps beginners to the lands they are at ease in', () => {
    for (const t of identitiesOf(5)) {
      const reach = VISIT.reach[t.archetype];
      if (reach === undefined || t.slot < 24) continue;
      for (let d = 0; d < 20; d++)
        expect(REGION_CROWD[regionOn(5, t, MON + d)]!.tier, t.handle).toBeLessThanOrEqual(reach);
    }
  });

  it('has most days at home for everyone whose home suits them', () => {
    for (const t of identitiesOf(5)) {
      if ((VISIT.reach[t.archetype] ?? 9) < REGION_CROWD[homeRegion(t)]!.tier) continue;
      const home = Array.from({ length: 200 }, (_, d) => regionOn(5, t, MON + d)).filter(
        (r) => r === homeRegion(t),
      ).length;
      expect(home / 200, t.handle).toBeGreaterThan(0.38);
    }
  });
});

describe('a walk through a land', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  /** A state in `region` with the player standing at a tile, on the land's own ground, at 20:00. */
  function at(region: string, x: number, y: number): SimState {
    resetRegistry();
    registerPack(PACKS.find((p) => p.region === region)!);
    const t0 = (MON + 1) * 86_400_000 + 20 * 3_600_000;
    const s = createDemoState(5, 0, region);
    s.world = ground(region).grid;
    createAvatar(s, px(x * 16 + 8), px(y * 16 + 14), 'Fred');
    s.weatherOverride = 'clear';
    s.clock = { nowMs: t0, epochMs: t0 - 5 * 86_400_000, tzOffsetMin: 0 };
    return s;
  }

  function play(s: SimState, minutes: number, each: () => void): void {
    const t0 = s.clock!.nowMs;
    for (let i = 1; i <= minutes * 1800; i++) {
      s.tick++;
      s.worldTick++;
      s.clock = { ...s.clock!, nowMs: t0 + Math.floor((i * 1000) / 30) };
      s.events.list.length = 0;
      travelersSystem(s);
      if (i % 30 === 0) each();
    }
  }

  it.each(['dawnmeadow', 'whisperwood', 'ironvale', 'frostspine'])(
    '%s: those on the road keep walking, on open ground, and go out to the waysides',
    (region) => {
      const ways = waysOf(region)
        .map((w) => w.split(' ').slice(2))
        .sort((a, b) => b.length - a.length)
        .slice(0, 4);
      let walking = 0;
      let still = 0;
      const out = new Set<string>();
      // Stands a while by the middle of each of the land's longest roads.
      for (const way of ways) {
        const [x, y] = way[way.length >> 1]!.split(',').map(Number) as [number, number];
        const s = at(region, x, y);
        const last = new Map<number, string>();
        const held = new Map<number, number>();
        play(s, 3, () => {
          const c = crowdOf(s);
          c.doing.forEach((d, slot) => {
            if (d?.out && c.online[slot] && d.eta === 0) out.add(PLACE_LIST[d.place]!);
          });
          for (const [id, e] of c.ents) {
            const p = s.entities.comps.pos[id]!;
            const tx = Math.floor(p.x / SUBPX / 16);
            const ty = Math.floor((p.y / SUBPX - 1) / 16);
            expect(s.world!.solidAt(tx, ty), `${e.slot} at ${tx},${ty}`).toBe(0);
            // The last second or two of a trip may be spent at its end.
            if (!((c.doing[e.slot]?.eta ?? 0) > 2)) {
              last.delete(e.slot);
              held.delete(e.slot);
              continue;
            }
            walking++;
            const key = `${p.x},${p.y}`;
            const n = last.get(e.slot) === key ? (held.get(e.slot) ?? 0) + 1 : 0;
            held.set(e.slot, n);
            last.set(e.slot, key);
            if (n >= 2) still++;
          }
        });
      }
      expect(walking, 'walkers near the road').toBeGreaterThan(20);
      expect(still / walking).toBeLessThan(0.1);
      expect(out.size).toBeGreaterThan(3);
    },
    60_000,
  );

  it('never fills the land past the cap, nor one wayside past its share', () => {
    const [x, y] = findPlace('wayside.quarry_camp')!.spot!.slots[0]!;
    const s = at('dawnmeadow', x, y);
    play(s, 4, () => {
      const c = crowdOf(s);
      expect(c.ents.size).toBeLessThanOrEqual(ENTITY.cap);
      const n = new Map<number, number>();
      c.doing.forEach((d, i) => {
        if (d?.out && c.online[i]) n.set(d.place, (n.get(d.place) ?? 0) + 1);
      });
      // Company comes on top of the one who sets out.
      for (const v of n.values()) expect(v).toBeLessThanOrEqual(OUTING.max + OUTING.bandMax);
    });
  });
});
