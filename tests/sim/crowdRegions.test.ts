import { afterEach, describe, expect, it } from 'vitest';
import {
  CROWN_PACK,
  DAWNMEADOW_PACK,
  DESERT_PACK,
  FROST_PACK,
  IRONVALE_PACK,
  MIRE_PACK,
  SALTREACH_PACK,
  WHISPERWOOD_PACK,
  registerBootPacks,
} from '../support/packs';
import { registerPack, resetRegistry, type RegionPack } from '../../src/content/registry';
import { indexedRegion } from '../../src/content/regionIndex';
import { CROWN_VISIT, ENTITY, LOST_CAMPS, REGION_CROWD } from '../../src/content/balance/travelers';
import { PLACE_NAMES } from '../../src/content/chat/names';
import { createAvatar } from '../../src/sim/avatar';
import { chatSystem } from '../../src/sim/chat/engine';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { chooseNext, crowdOf, travelersSystem } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { isOnlineAt, MIN_PER_DAY } from '../../src/sim/travelers/schedule';
import { PLACE_LIST, placeIdx } from '../../src/sim/travelers/lists';
import { standPx } from '../../src/sim/travelers/entities';
import { campKept, homeRegion, regionOn } from '../../src/sim/travelers/regions';

/**
 * The crowd across eight regions (POW-M8-10 part B, POW-M9-03 part B, POW-M9-05 part B, POW-M9-07 part B, POW-M9-08). Travelers live in their home regions, a few
 * travel, and the crowd of a region the player is not in runs from the region index alone: with only
 * the player's region's pack registered, any reach into another region's pack throws.
 */

const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
const PACKS: Readonly<Record<string, RegionPack>> = {
  dawnmeadow: DAWNMEADOW_PACK,
  whisperwood: WHISPERWOOD_PACK,
  saltreach: SALTREACH_PACK,
  ironvale: IRONVALE_PACK,
  sunken_mire: MIRE_PACK,
  frostspine: FROST_PACK,
  glass_desert: DESERT_PACK,
  crown: CROWN_PACK,
};
const REGIONS = Object.keys(PACKS);

/** A state in `region`, with only that region's pack registered, at 18:00 on `day`. */
function alone(region: string, seed: number, day: number): SimState {
  resetRegistry();
  registerPack(PACKS[region]!);
  const t0 = (MON + day) * 86_400_000 + 18 * 3_600_000;
  const s = createDemoState(seed, 0, region);
  s.world = { solidAt: (): number => 0 };
  createAvatar(s, px(3000), px(3000), 'Fred');
  s.clock = { nowMs: t0, epochMs: t0 - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

/** Runs the crowd and chat a minute at a time; returns the regions Travelers were active in. */
function evening(s: SimState, minutes: number): Map<string, number> {
  const base = s.clock!.nowMs;
  const seen = new Map<string, Set<number>>();
  for (let m = 0; m < minutes; m++) {
    s.tick += 60;
    s.worldTick += 60;
    s.clock = { ...s.clock!, nowMs: base + m * 60_000 };
    s.events.list.length = 0;
    travelersSystem(s);
    chatSystem(s);
    const crowd = crowdOf(s);
    s.travelers.forEach((life, slot) => {
      if (!crowd.online[slot]) return;
      const r = indexedRegion('place', PLACE_LIST[life.place] ?? '') ?? '?';
      if (!seen.has(r)) seen.set(r, new Set());
      seen.get(r)!.add(slot);
    });
  }
  return new Map([...seen].map(([r, slots]) => [r, slots.size]));
}

describe('the crowd across eight regions', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  it('eight days with the player in each region in turn: every region has Travelers active, and none reads another region pack', () => {
    for (let day = 0; day < REGIONS.length; day++) {
      const region = REGIONS[day % REGIONS.length]!;
      // Two or three play in a far region at a time, so an evening with none there is chance: of seeds
      // 1 to 12, 9, 10 and 12 have none over the eight days with the Undercroft to visit (POW-M9-09).
      const s = alone(region, 9, day);
      const active = evening(s, 4 * 60);
      for (const r of REGIONS)
        expect(active.get(r) ?? 0, `day ${day} in ${region}: ${r}`).toBeGreaterThan(0);
      // Nobody stands anywhere that is not a built region. The Undercroft is nobody's home, and some visit it.
      expect(
        [...active.keys()].filter((r) => ![...REGIONS, 'undercroft'].includes(r) && r !== '?'),
      ).toEqual([]);
    }
  });

  it('lives in its home region, visits Dawnmeadow now and then, and only a few go anywhere else', () => {
    const ids = identitiesOf(5);
    const homes = new Map<string, number>();
    for (const t of ids) homes.set(homeRegion(t), (homes.get(homeRegion(t)) ?? 0) + 1);
    for (const r of REGIONS) expect(homes.get(r) ?? 0, r).toBeGreaterThan(10);
    // Every region is built, so Dawnmeadow keeps its own alone (D25), still the most of any.
    expect(homes.get('dawnmeadow')!).toBeGreaterThan(ids.length / 4);
    expect(homes.get('dawnmeadow')!).toBe(Math.max(...homes.values()));
    for (const t of ids) {
      const days = Array.from({ length: 30 }, (_, d) => regionOn(5, t, 19_000 + d));
      const away = days.filter((r) => r !== homeRegion(t));
      if (campKept(t)) expect(away, t.handle).toEqual([]);
      else if (!['Explorer', 'Completionist', 'Veteran'].includes(t.archetype))
        expect(
          away.every((r) => r === 'dawnmeadow' || (r === 'crown' && homeRegion(t) in CROWN_VISIT)),
          t.handle,
        ).toBe(true);
      for (const r of days) expect(Object.keys(REGION_CROWD)).toContain(r);
    }
  });

  // Each region that is built takes its Travelers home. The first town has to stay busy (design/07):
  // raise `TOWN_VISIT` when this falls.
  it('keeps Hearthford busy on weekday evenings, and leaves some Travelers in every other region', () => {
    const total = new Map<string, number>();
    let evenings = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const ids = identitiesOf(seed);
      for (let day = 0; day < 28; day++) {
        if (day % 7 > 4) continue;
        evenings++;
        const local = (MON + day) * MIN_PER_DAY + 21 * 60 + 10;
        for (const t of ids) {
          if (!isOnlineAt(seed, t, local)) continue;
          const r = regionOn(seed, t, MON + day);
          total.set(r, (total.get(r) ?? 0) + 1);
        }
      }
    }
    // 22 until three of them began to go by the clock, and one to stay on the coast (POW-M10-06).
    expect(total.get('dawnmeadow')! / evenings).toBeGreaterThan(21.5);
    for (const r of REGIONS) expect(total.get(r)! / evenings, r).toBeGreaterThan(2);
    // The Crown has few of its own, and gets as many again from two others (POW-M9-27).
    expect(total.get('crown')! / evenings).toBeGreaterThan(3.5);
  });

  it('keeps each lost traveler camp: its keeper spends most idle and social stretches there', () => {
    for (const [region, keeper] of [
      ['saltreach', 'RiverStone'],
      ['ironvale', 'Marrow'],
      ['sunken_mire', 'quietcat'],
      ['frostspine', 'NoScopeNed'],
      ['glass_desert', 'ByTheBook'],
      ['crown', 'Skarrow'],
    ] as const) {
      const s = alone(region, 5, 0);
      const crowd = crowdOf(s);
      crowd.day = 19_000;
      const t = identitiesOf(5).find((x) => x.handle === keeper)!;
      expect(homeRegion(t)).toBe(region);
      let idle = 0;
      let atCamp = 0;
      for (let i = 0; i < 600; i++) {
        s.tick += 2048;
        const d = chooseNext(s, crowd, t);
        if (d.kind !== 'social' && d.kind !== 'afk') continue;
        idle++;
        if (PLACE_LIST[d.place] === LOST_CAMPS[region]!.place) atCamp++;
      }
      expect(atCamp / idle, keeper).toBeGreaterThan(0.4);
    }
  });
});

describe('the crowd in chat', () => {
  // A template naming {place} is dropped when the place has no name, so every place the crowd goes
  // to needs one. The Pit is left out on purpose: nobody names it until the player has found it.
  it('names every place in every region crowd', () => {
    const ids = new Set<string>();
    const walk = (v: unknown): void => {
      if (typeof v === 'string') {
        if (indexedRegion('place', v) !== undefined) ids.add(v);
      } else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(REGION_CROWD);
    expect(ids.size).toBeGreaterThan(40);
    const unnamed = [...ids].filter((id) => !(id in PLACE_NAMES) && id !== 'stonecrop.pit');
    expect(unnamed).toEqual([]);
  });
});

describe('a full square outside Dawnmeadow', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  /** Stands every online Traveler at `place`, as the dev hook for the frame-budget check does. */
  function stage(region: string, place: string): number {
    resetRegistry();
    registerPack(PACKS[region]!);
    const t0 = (MON + 2) * 86_400_000 + 20 * 3_600_000;
    const at = standPx(0, placeIdx(REGION_CROWD[region]!.square))!;
    const s = createDemoState(5, 0, region);
    s.world = { solidAt: (): number => 0 };
    createAvatar(s, px(at.x), px(at.y), 'Fred');
    s.clock = { nowMs: t0, epochMs: t0 - 5 * 86_400_000, tzOffsetMin: 0 };
    travelersSystem(s);
    const c = crowdOf(s);
    const idx = placeIdx(place);
    for (const t of identitiesOf(s.seed)) {
      if (!c.online[t.slot]) continue;
      c.doing[t.slot] = {
        kind: 'social',
        place: idx,
        left: 1e6,
        eta: 0,
        from: idx,
        total: 0,
        skill: -1,
        thing: '',
      };
      s.travelers[t.slot]!.place = idx;
    }
    for (let i = 0; i < 300; i++) {
      s.tick++;
      s.worldTick++;
      travelersSystem(s);
    }
    return crowdOf(s).ents.size;
  }

  it('fills Stamp Square to the cap when the crowd stands in it', () => {
    expect(stage('ironvale', 'anvilrest.stamp_square')).toBe(ENTITY.cap);
  });

  it('draws nobody standing in Hearthford while the player is in Ironvale', () => {
    expect(stage('ironvale', 'hearthford.square')).toBe(0);
  });
});
