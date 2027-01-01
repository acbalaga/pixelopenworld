import { describe, expect, it } from 'vitest';
import { FAR, FAR_LIFE, FAR_PAR, FAR_WARN, FAR_WIND } from '../../src/content/balance/unwritten';
import { findCreature, findSpawner } from '../../src/content/registry';
import { NODES } from '../../src/content/items/recipes';
import { FIXTURES } from '../../src/content/world/fixtures';
import { farLane, farWindKind, FAR_VENT_KIND } from '../../src/content/world/unwritten/fixtures';
import { FAR_LAND_IDS } from '../../src/content/world/unwritten/lands';
import { FAR_ELITES, FAR_LIFE_OF, FAR_TIER_OF } from '../../src/content/world/unwritten/life';
import { foeOf } from '../../src/content/world/unwritten/foes';
import { FAR_TWISTS, type FarTwist } from '../../src/content/world/unwritten/twists';
import { UNWRITTEN_CREATURES } from '../../src/content/regions/unwritten/creatures';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { outmatched } from '../../src/sim/combat/outmatched';
import { FAR_SIM } from '../../src/sim/far';
import { give, equip } from '../../src/sim/items';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { CHUNK_TILES as T } from '../../src/sim/world/chunk';
import { siteIn } from '../../src/sim/world/far/places';
import { farChunk } from '../../src/sim/world/far';
import { farDistance, farTier, landAt, nearLanding, trackAt } from '../../src/sim/world/far/place';
import { bestiaryView } from '../../src/ui/menu/bestiaryModel';

const F = FAR.footprint;

interface Met {
  cx: number;
  cy: number;
  x: number;
  y: number;
  creature: string;
  tier: number;
  cap: number;
  twists: readonly FarTwist[];
}
/** Every spawner of a good stretch of land, near and far. */
const met: Met[] = [];
const things: { kind: string; tier: number }[] = [];
/** What stands in a place and is only looked at. */
const looks = new Set<string>();
const fixtures: { kind: string; cx: number; cy: number; x: number; y: number }[] = [];
for (let i = 0; i < 2400; i++) {
  const cx = F.x - 170 + ((i * 7919) % 388);
  const cy = F.y - 170 + ((i * 104729) % 376);
  for (const o of farChunk(cx, cy).objects) {
    if (o.kind.startsWith('node.')) things.push({ kind: o.kind, tier: farTier(cx, cy) });
    else if (o.kind.startsWith('fixture.')) fixtures.push({ ...o, cx, cy });
    else if (!o.kind.startsWith('spawn')) looks.add(o.kind);
    else {
      const def = findSpawner(o.kind);
      if (!def?.far) throw new Error(`no spawner ${o.kind}`);
      met.push({ cx, cy, x: o.x, y: o.y, creature: def.creature, cap: def.cap, ...def.far });
    }
  }
}
/** The great foes are met in their dens alone (`farFoes`). */
const COMMON = Object.keys(UNWRITTEN_CREATURES).filter((c) => foeOf(c) === null);
const shy = new Set(FAR_LAND_IDS.flatMap((l) => FAR_LIFE_OF[l].shy));

describe('what lives in the Unwritten (POW-M11-03)', () => {
  it('writes down the tier of everything as the content has it', () => {
    for (const l of FAR_LAND_IDS) {
      const { own, met: of, shy: calm, nodes } = FAR_LIFE_OF[l];
      for (const c of [...own, ...of, ...calm])
        expect(FAR_TIER_OF[c], c).toBe(findCreature(c)?.tier);
      for (const n of nodes) expect(FAR_TIER_OF[n], n).toBe(NODES[n]?.tier);
    }
  });

  it('has something of every kind to meet in every land at every tier', () => {
    for (const l of FAR_LAND_IDS)
      for (let tier = 5; tier <= 10; tier++) {
        const fits = (id: string): boolean => (FAR_TIER_OF[id] as number) <= tier;
        const life = FAR_LIFE_OF[l];
        expect(life.met.filter(fits).length, `${l} at ${tier}`).toBeGreaterThan(0);
        expect(life.shy.filter(fits).length, `${l} at ${tier}`).toBeGreaterThan(0);
        expect(life.nodes.filter(fits).length, `${l} at ${tier}`).toBeGreaterThan(0);
      }
    for (const c of COMMON)
      expect(
        FAR_LAND_IDS.filter((l) => FAR_LIFE_OF[l].own.includes(c)),
        c,
      ).toHaveLength(1);
  });

  it('keeps each spawner to the tier, the numbers and the twists of how far out it is', () => {
    const { climb, nine, ten } = FAR.bands;
    expect(met.length).toBeGreaterThan(1000);
    let twisted = 0;
    for (const m of met) {
      const d = farDistance(m.cx, m.cy);
      const own = m.creature in UNWRITTEN_CREATURES;
      expect(m.tier).toBe(farTier(m.cx, m.cy));
      expect(FAR_TIER_OF[m.creature]).toBeLessThanOrEqual(m.tier);
      if (own) expect(m.tier).toBeGreaterThanOrEqual(8);
      const keeps = siteIn(m.cx, m.cy) !== null && m.twists[0] === 'old';
      if (shy.has(m.creature) || (own && !keeps)) expect(m.twists).toEqual([]);
      // What keeps a place is old wherever it is, unless the land has a great one of its own.
      if (d < climb && !keeps) expect(m.twists).toEqual([]);
      if (d < ten) expect(m.twists.length).toBeLessThanOrEqual(1);
      expect(m.twists.length).toBeLessThanOrEqual(2);
      for (const t of m.twists)
        for (const u of m.twists) expect(FAR_TWISTS[t].not ?? []).not.toContain(u);
      const most = d >= ten ? 3 : d >= nine ? 2 : 1;
      if (shy.has(m.creature)) expect(m.cap).toBe(FAR_LIFE.group.shy);
      else if (m.twists.includes('paired')) expect(m.cap).toBe(2);
      else expect(m.cap).toBeLessThanOrEqual(most);
      if (FAR_ELITES.has(m.creature)) expect(m.cap).toBe(1);
      twisted += m.twists.length > 0 ? 1 : 0;
    }
    expect(twisted).toBeGreaterThan(100);
    // Everything of the land's own is met somewhere, and all eight twists.
    expect(new Set(met.map((m) => m.creature)).size).toBeGreaterThan(45);
    expect(new Set(met.flatMap((m) => m.twists)).size).toBe(8);
    for (const c of COMMON)
      expect(
        met.some((m) => m.creature === c),
        c,
      ).toBe(true);
  });

  it('leaves the landings and the old tracks in peace', () => {
    for (const m of met) {
      const [x, y] = [m.cx * T + m.x, m.cy * T + m.y];
      const room = shy.has(m.creature) ? FAR_LIFE.calmClear : FAR_LIFE.clear;
      expect(nearLanding(x, y, room)).toBe(false);
      expect(trackAt(x, y, room)).toBeNull();
    }
  });

  it('has better things to gather the further out, and only ones of its tier', () => {
    const rich = (lo: number, hi: number): number => {
      const of = things.filter((t) => t.tier >= lo && t.tier <= hi);
      return of.filter((t) => (FAR_TIER_OF[t.kind] as number) >= 7).length / of.length;
    };
    for (const t of things) expect(FAR_TIER_OF[t.kind]).toBeLessThanOrEqual(t.tier);
    expect(rich(8, 8)).toBeLessThan(rich(9, 9));
    expect(rich(9, 9)).toBeLessThan(rich(10, 10));
  });

  it('blows steam on the Warm Ground alone, and wind on the White Fells alone', () => {
    const vents = fixtures.filter((f) => f.kind === FAR_VENT_KIND);
    const winds = fixtures.filter((f) => FIXTURES[f.kind]?.gust);
    expect(vents.length).toBeGreaterThan(100);
    expect(winds.length).toBeGreaterThan(100);
    for (const f of vents) expect(landAt(f.cx * T + f.x, f.cy * T + f.y)).toBe('warm_ground');
    for (const f of winds) {
      const g = FIXTURES[f.kind]!.gust!;
      expect(f.kind).toBe(farWindKind(g.dir as 0));
      expect(farLane(g.dir as 0)).toEqual({ w: g.w, h: g.h });
      for (const [dx, dy] of [
        [0, 0],
        [g.w - 1, g.h - 1],
      ] as const)
        expect(landAt(f.cx * T + f.x + dx, f.cy * T + f.y + dy)).toBe('white_fells');
    }
    // Over a stretch of the fells it always blows one way.
    const n = FAR_WIND.stretch;
    const ways = new Map<string, string>();
    for (const f of winds) {
      const at = `${Math.floor(f.cx / n)},${Math.floor(f.cy / n)}`;
      expect(ways.get(at) ?? f.kind).toBe(f.kind);
      ways.set(at, f.kind);
    }
  });
});

/** An open field out there, with somebody in the middle of it. */
function field(weapon = 'item.sword_skysteel'): { s: SimState; me: number } {
  const s = createDemoState(9, 0, 'slice');
  s.region = 'unwritten';
  s.weatherOverride = 'clear';
  s.world = { solidAt: () => 0 };
  const f = feetAt(60, 60);
  const me = createAvatar(s, f.x, f.y, 'Far_1');
  give(s, me, weapon, 1, 'start');
  equip(
    s,
    me,
    s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === weapon),
  );
  return { s, me };
}
/** Puts a creature `px` east of the player, as the land has made it. */
function put(
  s: SimState,
  creature: string,
  px: number,
  tier: number,
  twists: FarTwist[] = [],
): number {
  const id = spawnCreature(s, creature, 60 * 16 + 8 + px, 60 * 16 + 14, -1);
  FAR_SIM.dress(s, id, { tier, twists });
  return id;
}
function run(s: SimState, me: number, ticks: number, each?: (e: SimEvent) => void): void {
  for (let i = 0; i < ticks; i++) {
    const pools = s.entities.comps.pools[me]!;
    pools.hp = pools.hpMax;
    stepWorld(s, me, { commands: [], worldTick: s.tick + 1 });
    if (each) for (const e of s.events.list) each(e);
  }
}

describe('how hard it gets', () => {
  it('raises Health, Power and Defense a step at a time, and no further than tier 10', () => {
    const { s } = field();
    const of = (tier: number): number[] => {
      const id = put(s, 'creature.gargoyle', 300, tier);
      const c = s.entities.comps.combatant[id]!;
      return [s.entities.comps.pools[id]!.hpMax, c.power, c.defense];
    };
    const [a, b, c] = [of(8), of(9), of(10)];
    for (let i = 0; i < 3; i++) {
      expect((b[i] as number) / (a[i] as number)).toBeCloseTo(1.25, 1);
      expect((c[i] as number) / (a[i] as number)).toBeCloseTo(1.56, 1);
    }
    expect(Object.keys(FAR_PAR).map(Number)).toEqual([5, 6, 7, 8, 9, 10]);
    // A tier 5 creature raised to tier 8 is near one that was born there.
    const raised = put(s, 'creature.peatman', 300, 8);
    expect(s.entities.comps.pools[raised]!.hpMax).toBeGreaterThan(300);
    expect(s.entities.comps.combatant[raised]!.tier).toBe(8);
  });

  it('marks a creature two tiers or more above the weapon in hand, and no other', () => {
    const strong = field();
    expect(outmatched(strong.s, strong.me, put(strong.s, 'creature.gargoyle', 300, 9))).toBe(false);
    expect(outmatched(strong.s, strong.me, put(strong.s, 'creature.gargoyle', 300, 10))).toBe(true);
    const weak = field('item.sword_bog_iron');
    expect(outmatched(weak.s, weak.me, put(weak.s, 'creature.peatman', 300, 6))).toBe(false);
    expect(outmatched(weak.s, weak.me, put(weak.s, 'creature.peatman', 300, 7))).toBe(true);
  });

  it('warns first: the first two met at a new tier hold their ground, and the next does not', () => {
    const { s, me } = field();
    const warned: number[] = [];
    const struck: number[] = [];
    const meet = (): void => {
      const id = put(s, 'creature.drift_hound', 70, 10);
      run(s, me, 240, (e) => {
        if (e.type === 'creatureWarn' && e.id === id && !warned.includes(id)) warned.push(id);
        if (e.type === 'attackStarted' && e.id === id && !struck.includes(id)) {
          struck.push(id);
          if (warned.includes(id)) warned.push(-1);
        }
      });
      s.entities.comps.pools[id]!.hp = 1;
      s.entities.alive[id] = false;
    };
    for (let i = 0; i < 3; i++) meet();
    const first = warned.filter((id) => id >= 0);
    expect(first).toHaveLength(FAR_WARN.holders);
    // They all fight in the end.
    expect(struck).toHaveLength(3);
  });
});

describe('the eight twists', () => {
  const base = (s: SimState): number =>
    s.entities.comps.pools[put(s, 'creature.rime_wolf', 400, 8)]!.hpMax;

  it('are said in the name', () => {
    const { s } = field();
    const id = put(s, 'creature.rime_wolf', 300, 10, ['loud', 'shelled']);
    expect(s.entities.comps.combatant[id]!.name).toBe('Loud Shelled Rime Wolf');
  });

  it('Old is tougher and slower to come', () => {
    const { s } = field();
    const id = put(s, 'creature.rime_wolf', 300, 8, ['old']);
    expect(s.entities.comps.pools[id]!.hpMax).toBeGreaterThan(base(s) * 1.4);
  });

  it('Loud brings what is in earshot', () => {
    const { s, me } = field();
    const a = put(s, 'creature.rime_wolf', 60, 8, ['loud']);
    const b = put(s, 'creature.peatman', 160, 8);
    let called = false;
    run(s, me, 200, (e) => {
      if (e.type === 'creatureCalls' && e.id === a) called = true;
    });
    expect(called).toBe(true);
    expect(s.entities.comps.ai[b]!.target).toBe(me);
  });

  it('Shelled takes little from ahead and the whole of it from behind', () => {
    const { s } = field();
    const id = put(s, 'creature.rime_wolf', 60, 8, ['shelled']);
    s.entities.comps.ai[id]!.heading = 6;
    const at = s.entities.comps.pos[id]!;
    const [x, y] = [at.x / 256, at.y / 256];
    const ahead = FAR_SIM.takes(s, id, { x: x - 30, y }, false);
    const behind = FAR_SIM.takes(s, id, { x: x + 30, y }, false);
    expect(ahead).toBe(FAR_TWISTS.shelled.frontPct);
    expect(behind).toBe(100);
    expect(FAR_SIM.takes(s, id, { x: x - 30, y }, true)).toBe(100);
  });

  it('Buried can not be hurt until somebody walks up to it', () => {
    const { s, me } = field();
    const id = put(s, 'creature.rime_wolf', 120, 8, ['buried']);
    run(s, me, 60);
    expect(s.entities.comps.ai[id]!.state).toBe('buried');
    expect(s.entities.comps.fighter[id]!.invuln).toBeGreaterThan(0);
    s.entities.comps.pos[me]!.x += 90 * 256;
    let up = false;
    run(s, me, 30, (e) => {
      if (e.type === 'surfaced' && e.id === id) up = true;
    });
    expect(up).toBe(true);
    expect(s.entities.comps.ai[id]!.target).toBe(me);
  });

  it('Restless never stands still', () => {
    const { s, me } = field();
    const id = put(s, 'creature.rime_wolf', 420, 8, ['restless']);
    let still = 0;
    for (let i = 0; i < 240; i++) {
      const p = { ...s.entities.comps.pos[id]! };
      run(s, me, 1);
      const q = s.entities.comps.pos[id]!;
      still = p.x === q.x && p.y === q.y ? still + 1 : 0;
      expect(still).toBeLessThan(60);
    }
  });
});

describe('nothing strikes from off the screen', () => {
  it('no creature out there notices or reaches further than a phone shows', () => {
    // Half of a 360 px wide phone's view at its usual scale, and a creature's own half width.
    const all = new Set(met.map((m) => m.creature));
    for (const c of all) {
      const def = findCreature(c)!;
      const reach = Math.max(...def.attacks.map((a) => a.range));
      expect(reach, c).toBeLessThanOrEqual(130);
    }
  });
});

describe('the bestiary', () => {
  it('lists the twelve apart, beyond the tally', () => {
    const { s, me } = field();
    s.ledger.kills['creature.mist_heron'] = 2;
    s.ledger.kills['creature.mossling'] = 1;
    const v = bestiaryView(s, me);
    expect(v.rows.map((r) => r.id)).toEqual(['creature.mossling']);
    expect(v.beyond.map((r) => r.id)).toEqual(['creature.mist_heron']);
  });
});
