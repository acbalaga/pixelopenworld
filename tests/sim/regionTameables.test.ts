import { describe, expect, it } from 'vitest';
import { MOVEMENT } from '../../src/content/balance/movement';
import { TAMING as T } from '../../src/content/balance/taming';
import { TIME } from '../../src/content/balance/time';
import { ITEMS } from '../../src/content/items';
import { TAMING_STRINGS } from '../../src/content/strings/taming';
import { TAMEABLES } from '../../src/content/taming';
import { FIXTURES } from '../../src/content/world/fixtures';
import { GOAT_PATH_LEDGES } from '../../src/content/world/stamps/saltreach';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp } from '../../src/sim/kernel/entities';
import { dirStep } from '../../src/sim/kernel/fixed';
import { companionCommand, tameBlock } from '../../src/sim/taming';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { tideState } from '../../src/sim/tide';
import { dayPhase } from '../../src/sim/time';
import { CREATURES } from '../support/content';

/**
 * The 18 tameables of regions 2 to 4 (POW-M8-09 part C, design/14 section 8) and Sunken Mire's six
 * (POW-M9-02) and Frostspine's (POW-M9-04): each can be tamed at
 * its rank with its food, each mount row is under the cap, and a mounted Cliff Goat takes the goat
 * path's ledges with no Athletics check.
 */

const MIN = TIME.ticksPerMinute;
const AT = { dawn: 45 * MIN, day: 0, dusk: 32 * MIN, night: 38 * MIN } as const;
const OPEN = { solidAt: (): number => 0 };

const REGION_TAMEABLES = {
  whisperwood: [
    'creature.moss_deer',
    'creature.root_weasel',
    'creature.nutcache_squirrel',
    'creature.mire_toad',
    'creature.hollow_owl',
    'creature.willow_wisp',
    'creature.barkback_beetle',
    'creature.fog_wolf_pup',
  ],
  saltreach: [
    'creature.shore_otter',
    'creature.cliff_goat',
    'creature.storm_petrel',
    'creature.shellback_tortoise',
    'creature.saltwisp',
  ],
  ironvale: [
    'creature.hill_pony',
    'creature.ore_hound',
    'creature.fell_ibex',
    'creature.glowworm_grub',
    'creature.furnace_toad',
  ],
  sunken_mire: [
    'creature.reedbuck',
    'creature.fen_ox',
    'creature.stilt_crane',
    'creature.snapback',
    'creature.candlefly',
    'creature.mire_hound',
  ],
  frostspine: [
    'creature.woolback',
    'creature.snow_hare',
    'creature.pine_marten',
    'creature.frost_fox',
    'creature.snow_ape',
    'creature.ice_moth',
  ],
} as const;
const ALL = Object.values(REGION_TAMEABLES).flat();

/** A world tick in `phase` at which the coast's tide is near low, or not, as asked. */
function tickAt(phase: 'day', low: boolean): number {
  for (let t = 0; t < 4000 * MIN; t += MIN / 2)
    if (dayPhase(t) === phase && (tideState(t) === 'low') === low) return t;
  throw new Error('no such tick');
}

interface Rig {
  s: SimState;
  me: number;
}

function rig(region: string, worldTick: number, weather?: 'fog' | 'rain' | 'storm' | 'clear'): Rig {
  const s = createDemoState(9, 0, 'slice');
  s.world = OPEN;
  s.region = region;
  if (weather) s.weatherOverride = weather;
  const f = feetAt(30, 100);
  const me = createAvatar(s, f.x, f.y);
  s.worldTick = worldTick;
  return { s, me };
}

/** The creature just in front of the hand. */
function place(r: Rig, creature: string, dist = 18): number {
  const a = r.s.entities.comps.avatar[r.me]!;
  const p = r.s.entities.comps.pos[r.me]!;
  const d = dirStep(a.facing);
  return spawnCreature(
    r.s,
    creature,
    Math.round(p.x / 256 + d.x * dist),
    Math.round(p.y / 256 + d.y * dist),
  );
}

/** A moment that meets `kind`'s condition, with the hand at its rank. Returns the creature. */
function ready(kind: string): { r: Rig; id: number } {
  const def = TAMEABLES[kind]!;
  const region = (Object.keys(REGION_TAMEABLES) as (keyof typeof REGION_TAMEABLES)[]).find((k) =>
    (REGION_TAMEABLES[k] as readonly string[]).includes(kind),
  )!;
  const c = def.cond;
  const r =
    c.kind === 'dawn'
      ? rig(region, AT.dawn)
      : c.kind === 'duskNotSprinting'
        ? rig(region, AT.dusk)
        : c.kind === 'phase'
          ? rig(region, AT[c.phases[0]!])
          : c.kind === 'weather'
            ? rig(region, AT.day, c.weathers[0] as 'fog' | 'rain' | 'storm' | 'clear')
            : c.kind === 'lowTide'
              ? rig(region, tickAt('day', true))
              : rig(region, AT.day);
  r.s.entities.comps.skills[r.me]!.points['skill.taming'] = def.minRank;
  const id = place(r, kind);
  if (c.kind === 'weakened') {
    const pools = r.s.entities.comps.pools[id]!;
    pools.hp = Math.floor((pools.hpMax * T.weakenedPct) / 100);
  }
  return { r, id };
}

describe('the tameables of regions 2 to 6', () => {
  it('are 30 more, each with a creature and a food that exist', () => {
    expect(ALL).toHaveLength(30);
    expect(Object.keys(TAMEABLES)).toHaveLength(50);
    for (const kind of ALL) {
      const d = TAMEABLES[kind];
      expect(d, kind).toBeDefined();
      expect(CREATURES[kind], kind).toBeDefined();
      expect(ITEMS[d!.food], d!.food).toBeDefined();
      expect(d!.roles.length).toBeGreaterThan(0);
      if (d!.roles.includes('fight')) expect(d!.stance, kind).toBeDefined();
      if (d!.roles.includes('gather')) expect(d!.gathers?.length, kind).toBeGreaterThan(0);
      if (d!.roles.includes('ride')) expect(T.mount[kind], kind).toBeDefined();
    }
  });

  it('give every refusal a line the player can read', () => {
    const denied = TAMING_STRINGS.denied as Readonly<Record<string, string>>;
    for (const d of Object.values(TAMEABLES))
      if ('why' in d.cond) expect(denied[d.cond.why], d.creature).toBeDefined();
    for (const why of ['notLowTide', 'notDen', 'motherNear'])
      expect(denied[why], why).toBeDefined();
  });

  it.each(ALL)('%s can be tamed at its rank with its food, and not a rank below', (kind) => {
    const { r, id } = ready(kind);
    expect(tameBlock(r.s, r.me, id)).toBeNull();
    const def = TAMEABLES[kind]!;
    if (def.minRank > 0) {
      r.s.entities.comps.skills[r.me]!.points['skill.taming'] = def.minRank - 1;
      expect(tameBlock(r.s, r.me, id)).toBe('rank');
    }
  });

  it('turn the hand away when the moment is wrong', () => {
    const owl = rig('whisperwood', AT.day);
    owl.s.entities.comps.skills[owl.me]!.points['skill.taming'] = 30;
    expect(tameBlock(owl.s, owl.me, place(owl, 'creature.hollow_owl'))).toBe('notNight');
    const wisp = rig('whisperwood', AT.night, 'rain');
    wisp.s.entities.comps.skills[wisp.me]!.points['skill.taming'] = 30;
    expect(tameBlock(wisp.s, wisp.me, place(wisp, 'creature.willow_wisp'))).toBe('notFog');
    const otter = rig('saltreach', tickAt('day', false));
    otter.s.entities.comps.skills[otter.me]!.points['skill.taming'] = 30;
    expect(tameBlock(otter.s, otter.me, place(otter, 'creature.shore_otter'))).toBe('notLowTide');
    const petrel = rig('saltreach', AT.day, 'clear');
    petrel.s.entities.comps.skills[petrel.me]!.points['skill.taming'] = 30;
    expect(tameBlock(petrel.s, petrel.me, place(petrel, 'creature.storm_petrel'))).toBe('notStorm');
  });

  it('a Fog Wolf pup comes only at its den, and not with the pack near', () => {
    const { r, id } = ready('creature.fog_wolf_pup');
    expect(tameBlock(r.s, r.me, id)).toBeNull();
    const p = r.s.entities.comps.pos[id]!;
    spawnCreature(r.s, 'creature.fog_wolf', Math.round(p.x / 256) + 40, Math.round(p.y / 256));
    expect(tameBlock(r.s, r.me, id)).toBe('motherNear');
    const far = ready('creature.fog_wolf_pup');
    const fp = far.r.s.entities.comps.pos[far.id]!;
    fp.x += (T.denPx + 16) * 256;
    expect(tameBlock(far.r.s, far.r.me, far.id)).toBe('notDen');
  });
});

describe('the new mounts', () => {
  it('never pass the cap on any ground', () => {
    for (const kind of ALL.filter((k) => TAMEABLES[k]!.mount)) {
      const row = T.mount[kind]!;
      for (const pct of Object.values(row))
        expect((MOVEMENT.walkSpeed * pct) / 100, kind).toBeLessThanOrEqual(T.mountMaxSpeed);
    }
    expect(ALL.filter((k) => TAMEABLES[k]!.mount)).toEqual([
      'creature.moss_deer',
      'creature.cliff_goat',
      'creature.hill_pony',
      'creature.fell_ibex',
      'creature.fen_ox',
      'creature.woolback',
    ]);
  });
});

describe('the goat path', () => {
  /** On foot at a goat ledge, or riding a Cliff Goat, with Athletics 0. */
  function atLedge(ride: boolean): { s: SimState; me: number; y0: number } {
    const s = createDemoState(5, 0, 'slice');
    s.world = OPEN;
    s.region = 'saltreach';
    const f = feetAt(10, 10);
    const me = createAvatar(s, f.x, f.y);
    getComp(s.entities, me, 'avatar')!.facing = 0;
    spawnFixture(s, 'fixture.goat_ledge', 10, 9);
    if (ride) {
      s.taming.owned.push({
        id: 1,
        kind: 'creature.cliff_goat',
        name: 'Pip',
        goodDays: 0,
        role: 'ride',
        countedDay: -1,
      });
      s.taming.next = 2;
      expect(companionCommand(s, me, { op: 'out', id: 1 })).toBe(true);
      expect(companionCommand(s, me, { op: 'mount' })).toBe(true);
    }
    const y0 = s.entities.comps.pos[me]!.y;
    return { s, me, y0 };
  }

  it('needs Athletics 30 on foot', () => {
    const { s, me, y0 } = atLedge(false);
    stepWorld(s, me, { commands: [{ type: 'interact' }] });
    expect(s.events.list.some((e) => e.type === 'denied' && e.reason === 'skill')).toBe(true);
    expect(s.entities.comps.pos[me]!.y).toBe(y0);
    expect(FIXTURES['fixture.goat_ledge']!.climb!.points).toBe(30);
  });

  it('a mounted Cliff Goat climbs it with no check, and the rider stays up', () => {
    const { s, me, y0 } = atLedge(true);
    const sta = s.entities.comps.pools[me]!.sta;
    stepWorld(s, me, { commands: [{ type: 'interact' }] });
    expect(s.taming.mounted).toBe(true);
    expect(s.entities.comps.pos[me]!.y).toBeLessThan(y0);
    expect(s.entities.comps.pools[me]!.sta).toBeGreaterThanOrEqual(sta);
  });

  it('spans the path at each ledge row', () => {
    const objs = STAMPS['goat_path']!.objects!.filter((o) => o.kind === 'fixture.goat_ledge');
    expect(objs).toHaveLength(GOAT_PATH_LEDGES.length * 3);
  });
});
