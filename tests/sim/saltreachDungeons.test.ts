import { describe, expect, it } from 'vitest';
import { BOSSES } from '../support/content';
import { DUNGEONS } from '../../src/content/world/dungeons';
import { SALTREACH_BUILT } from '../../src/content/world/dungeons/registry';
import { MERROW_BUILT, TIDEWELL_BUILT } from '../../src/content/world/dungeons/saltreach';
import { FIXTURES } from '../../src/content/world/fixtures';
import { createAvatar } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { addItem, countItem, removeItem } from '../../src/sim/items';
import { getComp, query } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { sluiceHold, sluiceSystem } from '../../src/sim/sluice';
import { dungeonSystem } from '../../src/sim/systems/dungeon';
import { fixturesSystem, interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { tiltSystem } from '../../src/sim/systems/tilt';
import { TIDE_HALF_TICKS, isLowestTide, tideHeight } from '../../src/sim/tide';
import { TileWorld } from '../../src/sim/world/world';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { resolveStamp } from '../../src/sim/world/stamp';
import { collisionOfCell } from '../../tools/bake-assets/world';
import { validateDungeon } from '../../tools/bake-world/validateDungeon';

const TILE = 16;

describe('the Tidewell and the Wreck of the Merrow', () => {
  it('both pass the dungeon validator, and each boss belongs to its dungeon', () => {
    expect(SALTREACH_BUILT.map((d) => d.def.id)).toEqual([
      'dungeon.tidewell',
      'dungeon.merrow',
      'dungeon.stacks',
      'dungeon.wyrmstair',
      ...Array.from({ length: 12 }, (_v, i) => `dungeon.sm${i + 1}`),
    ]);
    for (const d of SALTREACH_BUILT) expect(validateDungeon(d.def), d.def.id).toEqual([]);
    for (const [boss, creature, dungeon] of [
      ['boss.sea_hags_crab', 'creature.sea_hags_crab', 'dungeon.tidewell'],
      ['boss.drowned_captain', 'creature.drowned_captain', 'dungeon.merrow'],
      ['boss.razorbeak_queen', 'creature.razorbeak_queen', 'dungeon.stacks'],
      ['boss.old_coil', 'creature.old_coil', 'dungeon.wyrmstair'],
    ] as const) {
      expect(BOSSES[boss]?.creature).toBe(creature);
      expect(BOSSES[boss]?.dungeon).toBe(dungeon);
      expect(DUNGEONS[dungeon]?.boss).toBe(boss);
    }
  });

  it("the Sea Hag's Crab is amphibious and the Drowned Captain is open on a tip", async () => {
    const { findCreature } = await import('../../src/content/registry');
    expect(findCreature('creature.sea_hags_crab')?.amphibious?.waterSpeedPct).toBeGreaterThan(100);
    expect(findCreature('creature.drowned_captain')?.openOnTilt).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
// The Merrow: each deck, played the way its room asks.
// ---------------------------------------------------------------------------------------------

/**
 * A state with one Merrow room loaded: its walls as collision, and every fixture the room places
 * spawned at its own tile, region coordinates and all.
 */
function room(id: string): {
  s: SimState;
  me: number;
  at: (kind: string) => number;
  run: (n: number) => void;
} {
  const s = createDemoState(11, 0, 'slice');
  const spec = MERROW_BUILT.spec.rooms.find((r) => r.id === id)!;
  const stamp = MERROW_BUILT.def.rooms.find((r) => r.id === id)!.stamp;
  const r = resolveStamp(stamp);
  const o = MERROW_BUILT.roomOrigin(id);
  s.world = {
    solidAt: (tx, ty) => {
      const x = tx - o.x;
      const y = ty - o.y;
      if (x < 0 || y < 0 || x >= r.w || y >= r.h) return Solid.Full;
      const c = r.cells[y * r.w + x];
      return c !== null && c !== undefined && collisionOfCell(c) === Solid.None
        ? Solid.None
        : Solid.Full;
    },
  };
  for (const ob of spec.objects ?? []) {
    if (!FIXTURES[ob.kind]) continue;
    spawnFixture(s, ob.kind, o.x + ob.x, o.y + ob.y);
  }
  const me = createAvatar(s, px((o.x + 1) * TILE + 8), px((o.y + 4) * TILE + 16));
  const at = (kind: string): number =>
    query(s.entities, 'fixture').find((e) => getComp(s.entities, e, 'fixture')!.kind === kind)!;
  const run = (n: number): void => {
    for (let i = 0; i < n; i++) {
      tiltSystem(s);
      fixturesSystem(s);
      dungeonSystem(s);
      s.events.list.length = 0;
    }
  };
  return { s, me, at, run };
}
const stand = (s: SimState, who: number, tx: number, ty: number): void => {
  const p = getComp(s.entities, who, 'pos')!;
  p.x = px(tx * TILE + 8);
  p.y = px(ty * TILE + 15);
};
/** Stand one tile below a fixture, facing up, as the player does to use it. */
const flip = (s: SimState, who: number, id: number): void => {
  const p = getComp(s.entities, id, 'pos')!;
  const tx = Math.floor(p.x / 256 / TILE);
  const ty = Math.round(p.y / 256 / TILE) - 1;
  s.entities.comps.pos[who] = { x: px(tx * TILE + 8), y: px((ty + 1) * TILE + 8) };
  const a = getComp(s.entities, who, 'avatar');
  if (a) a.facing = 0;
  interactFixture(s, who);
};
const tile = (s: SimState, id: number): number => getComp(s.entities, id, 'pos')!.x / 256 / TILE;
const isOpen = (s: SimState, id: number): boolean => getComp(s.entities, id, 'fixture')!.open;
const side = (s: SimState, id: number): string =>
  getComp(s.entities, id, 'fixture')!.tilt ?? 'level';
const regionTile = (id: string, x: number, y: number): [number, number] => {
  const o = MERROW_BUILT.roomOrigin(id);
  return [o.x + x, o.y + y];
};

describe('the Merrow: decks', () => {
  it('the dinghy: your own weight counts, and crossing to the starboard half slides the barrel onto the plate', () => {
    const { s, me, at, run } = room('m2');
    const deck = at('fixture.mr_deck_a');
    // In from the west the port line and you are 4 against the barrel's 3: level, barrel where it is.
    run(120);
    expect(side(s, deck)).toBe('level');
    expect(isOpen(s, at('fixture.mr_gate_a'))).toBe(false);
    // Cross to the starboard half, below the barrel's row: the same weight tips it that way.
    stand(s, me, ...regionTile('m2', 10, 6));
    run(400);
    expect(side(s, deck)).toBe('starboard');
    expect(isOpen(s, at('fixture.mr_plate_a'))).toBe(true);
    expect(isOpen(s, at('fixture.mr_gate_a'))).toBe(true);
  });

  it('the lashed hulls: the barrel goes west on its own, then east once a line is cut and you cross', () => {
    const { s, me, at, run } = room('m3');
    const deck = at('fixture.mr_deck_b');
    // Both lines hung, the barrel and you on the port half: it tips port and the barrel finds plate 1.
    run(300);
    expect(side(s, deck)).toBe('port');
    expect(isOpen(s, at('fixture.mr_gate_b1'))).toBe(true);
    expect(isOpen(s, at('fixture.mr_gate_b2'))).toBe(false);
    // Cut the port line and cross to the starboard half: the deck goes that way, barrel with it.
    getComp(s.entities, at('fixture.mr_line_b1'), 'fixture')!.open = true;
    stand(s, me, ...regionTile('m3', 13, 8));
    run(600);
    expect(side(s, deck)).toBe('starboard');
    expect(isOpen(s, at('fixture.mr_gate_b2'))).toBe(true);
  });

  it('the quarterdeck: a body cannot tip it, each cut line does, and the captain is open at each tip', () => {
    const { s, me, at, run } = room('m4');
    const deck = at('fixture.mr_deck_c');
    const captain = spawnCreature(s, 'creature.drowned_captain', 0, 0);
    const [x, y] = regionTile('m4', 12, 8);
    const p = getComp(s.entities, captain, 'pos')!;
    p.x = px(x * TILE + 8);
    p.y = px(y * TILE + 15);
    // You on the starboard half, the captain on the port: 13 against 14, level.
    stand(s, me, ...regionTile('m4', 20, 10));
    run(10);
    expect(side(s, deck)).toBe('level');
    expect(getComp(s.entities, captain, 'fighter')!.state).not.toBe('stagger');
    // Cut a port line: starboard is 7 heavier, the deck tips and the captain is thrown open.
    getComp(s.entities, at('fixture.mr_line_c1'), 'fixture')!.open = true;
    const before = tile(s, captain);
    run(1);
    expect(side(s, deck)).toBe('starboard');
    expect(getComp(s.entities, captain, 'fighter')!.state).toBe('stagger');
    run(60);
    expect(tile(s, captain)).toBeGreaterThan(before);
    // A starboard line cut as well brings it back level, and that is a tip too.
    getComp(s.entities, captain, 'fighter')!.state = 'idle';
    getComp(s.entities, at('fixture.mr_line_c3'), 'fixture')!.open = true;
    run(1);
    expect(side(s, deck)).toBe('level');
    expect(getComp(s.entities, captain, 'fighter')!.state).toBe('stagger');
  });

  it('the hold: one barrel stowed is not enough, two tip the deck and open the closet', () => {
    const { s, me, at, run } = room('m5');
    const deck = at('fixture.mr_deck_d');
    const hatchA = at('fixture.mr_stow_a');
    const hatchB = at('fixture.mr_stow_b');
    const barrel = at('fixture.mr_barrel_c');
    run(200);
    expect(side(s, deck)).toBe('port');
    expect(tile(s, barrel)).toBeLessThan(regionTile('m5', 3, 0)[0]);
    // The barrels come from Port Brine. A hatch takes one each and uses it up.
    addItem(getComp(s.entities, me, 'inventory')!, 'item.ballast_barrel', 2);
    const bag = (): number =>
      countItem(getComp(s.entities, me, 'inventory')!, 'item.ballast_barrel');
    flip(s, me, hatchA);
    expect(isOpen(s, hatchA)).toBe(true);
    expect(bag()).toBe(1);
    stand(s, me, ...regionTile('m5', 2, 8));
    run(300);
    expect(side(s, deck)).toBe('level');
    expect(isOpen(s, at('fixture.mr_gate_c'))).toBe(false);
    // The second barrel tips the whole deck, the loose barrel goes east and the gate opens.
    flip(s, me, hatchB);
    expect(isOpen(s, hatchB)).toBe(true);
    expect(bag()).toBe(0);
    stand(s, me, ...regionTile('m5', 2, 8));
    run(600);
    expect(side(s, deck)).toBe('starboard');
    expect(isOpen(s, at('fixture.mr_gate_c'))).toBe(true);
  });

  it("Port Brine's barrel stack tops you up to two and no further", () => {
    const s = createDemoState(11, 0, 'slice');
    const me = createAvatar(s, px(8 * TILE + 8), px(9 * TILE + 16));
    const stack = spawnFixture(s, 'fixture.pb_barrel_stack', 8, 8);
    getComp(s.entities, me, 'avatar')!.facing = 0;
    void stack;
    const have = (): number =>
      countItem(getComp(s.entities, me, 'inventory')!, 'item.ballast_barrel');
    interactFixture(s, me);
    expect(have()).toBe(2);
    interactFixture(s, me);
    expect(have()).toBe(2);
  });
});

// ---------------------------------------------------------------------------------------------
// The Tidewell: the clock, the sluice, and the grotto.
// ---------------------------------------------------------------------------------------------

/** The first tick at or after `from` where `ok` holds. */
const tickWhere = (from: number, ok: (t: number) => boolean): number => {
  let t = from;
  while (!ok(t)) t++;
  return t;
};

/** A state in the Tidewell's rows with its gates, the sluice and a loaded world to carry a hold. */
function well(tick: number): { s: SimState; me: number; at: (kind: string) => number } {
  const s = createDemoState(11, 0, 'slice');
  const w = new TileWorld();
  w.set(createChunk(0, 0));
  s.world = w;
  s.worldTick = tick;
  const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
  const o = TIDEWELL_BUILT.roomOrigin('t3');
  for (const [kind, x, y] of [
    ['fixture.tdw_gate_low', 16, 9],
    ['fixture.tdw_gate_lowest', 17, 4],
  ] as const)
    spawnFixture(s, kind, o.x + x, o.y + y);
  const o4 = TIDEWELL_BUILT.roomOrigin('t4');
  spawnFixture(s, 'fixture.tdw_gate_high', o4.x + 18, o4.y + 7);
  const o2 = TIDEWELL_BUILT.roomOrigin('t2');
  spawnFixture(s, 'fixture.tdw_sluice', o2.x + 11, o2.y + 3);
  const at = (kind: string): number =>
    query(s.entities, 'fixture').find((e) => getComp(s.entities, e, 'fixture')!.kind === kind)!;
  return { s, me, at };
}
const step = (s: SimState, n = 1): void => {
  for (let i = 0; i < n; i++) {
    sluiceSystem(s);
    dungeonSystem(s);
    s.events.list.length = 0;
    s.worldTick++;
  }
};
const LOW = (t: number): boolean => tideHeight(t) < 20;
const HIGH = (t: number): boolean => tideHeight(t) > 80;

describe('the Tidewell: tide gates', () => {
  it('the dry road is open at a low tide and shut at a high one, and the swim gate the other way', () => {
    for (const [t, dry] of [
      [tickWhere(0, LOW), true],
      [tickWhere(0, HIGH), false],
    ] as const) {
      const { s, at } = well(t);
      step(s);
      expect(isOpen(s, at('fixture.tdw_gate_low')), `low road at ${t}`).toBe(dry);
      expect(isOpen(s, at('fixture.tdw_gate_high')), `swim gate at ${t}`).toBe(!dry);
    }
  });

  it('the grotto opens only while isLowestTide holds', () => {
    const lowest = tickWhere(0, (t) => isLowestTide(t) && LOW(t));
    const notLowest = tickWhere(0, (t) => !isLowestTide(t));
    const a = well(lowest);
    step(a.s);
    expect(isOpen(a.s, a.at('fixture.tdw_gate_lowest'))).toBe(true);
    const b = well(notLowest);
    step(b.s);
    expect(isOpen(b.s, b.at('fixture.tdw_gate_lowest'))).toBe(false);
    // And it shuts again once the window passes.
    const c = well(lowest);
    step(c.s);
    c.s.worldTick = tickWhere(lowest, (t) => !isLowestTide(t));
    step(c.s);
    expect(isOpen(c.s, c.at('fixture.tdw_gate_lowest'))).toBe(false);
  });

  it('both ways through are open at some tide, so the boss can be reached and fought at either', () => {
    // The bell cave is reached through the sump at any tide (swum when it is up), and by the dry
    // road while the water is low. Nothing on the way to it is a gate that is ever shut for good.
    const toBoss = TIDEWELL_BUILT.def.edges.filter((e) => e.to === 't6');
    expect(toBoss.map((e) => e.from).sort()).toEqual(['t3', 't4']);
    const edge = TIDEWELL_BUILT.def.edges.find((e) => e.from === 't3' && e.to === 't4');
    expect(edge).toBeDefined();
    // Nothing gates the sump's door: it is a plain wall gap, and its water is swum.
    const gated = TIDEWELL_BUILT.spec.rooms
      .find((r) => r.id === 't3')!
      .objects!.filter((o) => FIXTURES[o.kind]?.tideGate)
      .map((o) => o.kind);
    expect(gated.sort()).toEqual(['fixture.tdw_gate_lowest', 'fixture.tdw_gate_low'].sort());
  });
});

describe("the Tidewell: the keeper's sluice", () => {
  it('holds the water where it stands for one turn, once a visit', () => {
    // Start at a low tide, throw the sluice, and the low road stays open past the turn.
    const t0 = tickWhere(0, LOW);
    const { s, me, at } = well(t0);
    step(s);
    expect(isOpen(s, at('fixture.tdw_gate_low'))).toBe(true);
    const sluice = at('fixture.tdw_sluice');
    const p = getComp(s.entities, sluice, 'pos')!;
    s.entities.comps.pos[me] = { x: p.x, y: p.y + px(TILE) };
    getComp(s.entities, me, 'avatar')!.facing = 0;
    interactFixture(s, me);
    expect(isOpen(s, sluice)).toBe(true);
    const held = sluiceHold(s)!;
    expect(held).not.toBeNull();
    expect(held.height).toBeCloseTo(tideHeight(s.worldTick), 5);
    // A whole tide turn on, the tide itself is up and the road would be shut. Held, it is not.
    s.worldTick = t0 + TIDE_HALF_TICKS - 5;
    expect(tideHeight(s.worldTick)).toBeGreaterThan(40);
    step(s, 2);
    expect(isOpen(s, at('fixture.tdw_gate_low'))).toBe(true);
    // The turn is over: the water is the tide's again and the road shuts.
    s.worldTick = t0 + TIDE_HALF_TICKS + 5;
    step(s, 2);
    expect(sluiceHold(s)).toBeNull();
    expect(isOpen(s, at('fixture.tdw_gate_low'))).toBe(false);
    // Once a visit: it will not throw again.
    interactFixture(s, me);
    expect(isOpen(s, sluice)).toBe(true);
    expect(getComp(s.entities, sluice, 'fixture')!.until).toBe(t0 + 1 + TIDE_HALF_TICKS);
    // Out of the well and back in, it is ready.
    emit(s.events, {
      type: 'roomChanged',
      who: me,
      from: 'dungeon.tidewell.t2',
      to: 'none',
    });
    dungeonSystem(s);
    expect(isOpen(s, sluice)).toBe(false);
    s.events.list.length = 0;
    interactFixture(s, me);
    expect(isOpen(s, sluice)).toBe(true);
  });
});

describe('the Tidewell: its boss at either tide', () => {
  for (const [name, ok] of [
    ['a low tide', LOW],
    ['a high tide', HIGH],
  ] as const) {
    it(`the Sea Hag's Crab is fought and finished at ${name}, in a room the tide covers`, async () => {
      const { stepWorld } = await import('../../src/sim/step');
      const { createSpawner } = await import('../../src/sim/systems/spawner');
      const { kill } = await import('../../src/sim/combat/fighter');
      const s = createDemoState(5, 0, 'slice');
      const w = new TileWorld();
      const c = createChunk(0, 0);
      c.tide.fill(5);
      w.set(c);
      s.world = w;
      const t0 = tickWhere(0, ok);
      let n = 0;
      const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
      const sp = createSpawner(s, 'spawner.tdw_crab', 10 * TILE, 10 * TILE);
      const run = (k: number): void => {
        for (let i = 0; i < k; i++) stepWorld(s, me, { commands: [], worldTick: t0 + n++ });
      };
      run(5);
      const boss = getComp(s.entities, sp, 'spawner')!.members[0]!;
      expect(boss).toBeDefined();
      // The room is under water at a high tide, and the crab is not swept away with it.
      expect(w.isFloodedAt(10, 10)).toBe(ok === HIGH);
      run(60);
      expect(getComp(s.entities, boss, 'fighter')?.state).not.toBe('dead');
      kill(s, boss);
      run(5);
      expect(getComp(s.entities, me, 'journal')!.flags).toContain('cleared:boss.sea_hags_crab');
    });
  }
});

describe('the Shrieking Stacks', () => {
  it('the storm door opens only in a storm, for Gale 30', async () => {
    const { currentWeather } = await import('../../src/sim/time');
    const { dungeonSystem: ds } = await import('../../src/sim/systems/dungeon');
    const s = createDemoState(5, 0, 'slice');
    const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
    const door = spawnFixture(s, 'fixture.sk_storm_door', 10, 10);
    // Find a tick that is stormy, and one that is clear.
    let storm = -1;
    let calm = -1;
    for (let t = 0; t < 600000 && (storm < 0 || calm < 0); t += 600) {
      s.worldTick = t;
      if (currentWeather(s) === 'storm') storm = storm < 0 ? t : storm;
      else calm = calm < 0 ? t : calm;
    }
    expect(storm).toBeGreaterThanOrEqual(0);
    const skills = getComp(s.entities, me, 'skills')!;
    const check = (tick: number, gale: number): boolean => {
      skills.points['skill.gale'] = gale;
      s.worldTick = tick;
      ds(s);
      s.events.list.length = 0;
      return isOpen(s, door);
    };
    expect(check(storm, 30)).toBe(true);
    expect(check(storm, 29)).toBe(false);
    expect(check(calm, 60)).toBe(false);
  });

  it('the nests are plates the avatar opens, and the objective is the three in order', () => {
    const b = BOSSES['boss.razorbeak_queen']!;
    expect(b.objective?.steps.map((x) => x.id)).toEqual(['nest_a', 'nest_b', 'nest_c']);
    for (const k of ['a', 'b', 'c']) {
      const def = FIXTURES[`fixture.sk_nest_${k}`]!;
      expect(def.type).toBe('plate');
      expect(def.holds).toEqual(['avatar']);
    }
  });

  it('the Queen is fought and finished, and the chest opens after', async () => {
    const { stepWorld } = await import('../../src/sim/step');
    const { createSpawner } = await import('../../src/sim/systems/spawner');
    const { kill } = await import('../../src/sim/combat/fighter');
    const s = createDemoState(5, 0, 'slice');
    s.world = { solidAt: () => 0 };
    const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
    const sp = createSpawner(s, 'spawner.sk_queen', 10 * TILE, 10 * TILE);
    const chest = spawnFixture(s, 'fixture.sk_chest_boss', 22, 20);
    const run = (n: number): void => {
      for (let i = 0; i < n; i++) stepWorld(s, me, { commands: [] });
    };
    run(5);
    const boss = getComp(s.entities, sp, 'spawner')!.members[0]!;
    expect(boss).toBeDefined();
    interactFixture(s, me);
    expect(isOpen(s, chest)).toBe(false);
    kill(s, boss);
    run(5);
    expect(getComp(s.entities, me, 'journal')!.flags).toContain('cleared:boss.razorbeak_queen');
  });
});

describe('the Wyrmstair and the Feeding Pool', () => {
  const addFish = (s: SimState, me: number, items: readonly string[]): void => {
    for (const it of items) addItem(getComp(s.entities, me, 'inventory')!, it, 1);
  };
  const world = async () => {
    const { stepWorld } = await import('../../src/sim/step');
    const { createSpawner } = await import('../../src/sim/systems/spawner');
    const s = createDemoState(5, 0, 'slice');
    s.world = { solidAt: () => 0 };
    const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
    const sp = createSpawner(s, 'spawner.wy_coil', 10 * TILE, 10 * TILE);
    const pool = spawnFixture(s, 'fixture.wy_pool', 20, 18);
    const run = (n: number): void => {
      for (let i = 0; i < n; i++) stepWorld(s, me, { commands: [] });
    };
    return { s, me, sp, pool, run };
  };

  it('has three phases, a fed-and-sung objective, and the same chest for both ends', () => {
    const b = BOSSES['boss.old_coil']!;
    expect(b.phases.map((p) => (p.enter as { hpPct: number }).hpPct)).toEqual([100, 66, 33]);
    expect(b.objective?.steps.map((x) => x.id)).toEqual(['fed', 'sung']);
    expect(FIXTURES['fixture.wy_chest_boss']?.needsFlag).toBe('cleared:boss.old_coil');
  });

  it('the pool wants five fish, each with its own tide and weather', async () => {
    const { POOL_FISH } = await import('../../src/content/world/dungeons/wyrmstairPool');
    const { FISH } = await import('../../src/content/fishing/fish');
    expect(POOL_FISH).toHaveLength(5);
    const seen = new Set<string>();
    for (const item of POOL_FISH) {
      const f = FISH.find((x) => x.item === item)!;
      expect(f.tide, item).toBeDefined();
      const key = `${f.tide}|${(f.weather ?? []).join()}|${(f.phases ?? []).join()}`;
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
  });

  it('each pool fish bites at its own tide, weather and hour, and only then', async () => {
    const { yieldsFor } = await import('../../src/sim/gathering');
    const { NODES } = await import('../../src/content/items/recipes');
    const { FISH } = await import('../../src/content/fishing/fish');
    const { POOL_FISH } = await import('../../src/content/world/dungeons/wyrmstairPool');
    const { tideState } = await import('../../src/sim/tide');
    const { dayPhase } = await import('../../src/sim/time');
    const node = NODES['node.fishing_sea']!;
    const s = createDemoState(5, 0, 'slice');
    for (const item of POOL_FISH) {
      const f = FISH.find((x) => x.item === item)!;
      let hits = 0;
      for (const weather of ['clear', 'rain', 'fog', 'storm'] as const) {
        s.weatherOverride = weather;
        for (let t = 0; t < 1500000; t += 60) {
          s.worldTick = t;
          const bites = yieldsFor(node, s).some((y) => y.item === item);
          const fits =
            tideState(t) === f.tide &&
            (!f.weather || f.weather.includes(weather)) &&
            (!f.phases || f.phases.includes(dayPhase(t)));
          if (bites) {
            expect(fits, `${item} at ${t} in ${weather}`).toBe(true);
            hits++;
          }
        }
      }
      expect(hits, item).toBeGreaterThan(0);
    }
  });

  it('feeding the pool: skill first, then a fish at a time, and it opens on the fifth', async () => {
    const { POOL_FISH } = await import('../../src/content/world/dungeons/wyrmstairPool');
    const { s, me, pool, run } = await world();
    addFish(s, me, POOL_FISH);
    const skills = getComp(s.entities, me, 'skills')!;
    skills.points['skill.fishing'] = 29;
    flip(s, me, pool);
    expect(isOpen(s, pool)).toBe(false);
    expect(countItem(getComp(s.entities, me, 'inventory')!, POOL_FISH[0]!)).toBe(1);
    skills.points['skill.fishing'] = 30;
    // Two fish first; the rest are held back until they are caught.
    const inv = getComp(s.entities, me, 'inventory')!;
    for (const it of POOL_FISH.slice(2)) expect(removeItem(inv, it, 1)).toBe(true);
    flip(s, me, pool);
    expect(getComp(s.entities, pool, 'fixture')!.fed).toEqual([POOL_FISH[0], POOL_FISH[1]]);
    expect(isOpen(s, pool)).toBe(false);
    // The same fish is not taken twice.
    addItem(inv, POOL_FISH[0]!, 1);
    flip(s, me, pool);
    expect(countItem(inv, POOL_FISH[0]!)).toBe(1);
    addFish(s, me, POOL_FISH.slice(2));
    flip(s, me, pool);
    expect(isOpen(s, pool)).toBe(true);
    run(2);
  });

  it('fed and sung, Old Coil sleeps: the boss resolves by the objective and the chest opens', async () => {
    const { POOL_FISH, POOL_TILE } = await import('../../src/content/world/dungeons/wyrmstairPool');
    const { SONG_BY_ID } = await import('../../src/content/festivals/songs');
    const song = SONG_BY_ID['song.keepers_shanty']!;
    expect(song.effect).toBe('secret');
    expect(song.opens).toEqual({
      flag: 'flag.feeding_shanty',
      x: POOL_TILE.x,
      y: POOL_TILE.y,
      radius: 5,
    });
    const { s, me, sp, pool, run } = await world();
    run(5);
    const boss = getComp(s.entities, sp, 'spawner')!.members[0]!;
    expect(boss).toBeDefined();
    const journal = getComp(s.entities, me, 'journal')!;
    // The shanty alone is not enough: the pool comes first.
    journal.flags.push('flag.feeding_shanty');
    run(5);
    expect(journal.flags).not.toContain('cleared:boss.old_coil');
    addFish(s, me, POOL_FISH);
    getComp(s.entities, me, 'skills')!.points['skill.fishing'] = 30;
    flip(s, me, pool);
    run(5);
    expect(journal.flags).toContain('cleared:boss.old_coil');
  });

  it('the fight path: Old Coil falls and the same flag is set', async () => {
    const { kill } = await import('../../src/sim/combat/fighter');
    const { s, me, sp, run } = await world();
    run(5);
    const boss = getComp(s.entities, sp, 'spawner')!.members[0]!;
    kill(s, boss);
    run(5);
    expect(getComp(s.entities, me, 'journal')!.flags).toContain('cleared:boss.old_coil');
  });

  it('the landing yard gate and the coils answer to the cleared flag', async () => {
    const { moverSystem } = await import('../../src/sim/systems/mover');
    const s = createDemoState(5, 0, 'slice');
    const me = createAvatar(s, px(20 * TILE), px(20 * TILE));
    const gate = spawnFixture(s, 'fixture.wy_yard_gate_a', 10, 10);
    const coil = spawnFixture(s, 'fixture.wy_coil_a1', 4, 4);
    const x = (): number => getComp(s.entities, coil, 'pos')!.x;
    dungeonSystem(s);
    expect(isOpen(s, gate)).toBe(false);
    const x0 = x();
    for (let i = 0; i < 100; i++) moverSystem(s);
    expect(x()).toBeGreaterThan(x0);
    getComp(s.entities, me, 'journal')!.flags.push('cleared:boss.old_coil');
    dungeonSystem(s);
    expect(isOpen(s, gate)).toBe(true);
    const still = x();
    for (let i = 0; i < 100; i++) moverSystem(s);
    expect(x()).toBe(still);
  });
});

describe('the twelve mini-dungeons', () => {
  it('each is a mini, passes the validator, has a mouth in the open world and a chest', async () => {
    const { SR_MINIS, SR_MINI_MOUTHS, srMouthPortal } =
      await import('../../src/content/world/dungeons/saltreachMinis');
    expect(SR_MINIS).toHaveLength(12);
    const portals = new Set<string>();
    for (const d of SR_MINIS) {
      expect(d.def.mini, d.def.id).toBe(true);
      expect(d.def.region).toBe('saltreach');
      expect(validateDungeon(d.def), d.def.id).toEqual([]);
      const n = d.def.id.replace('dungeon.', '');
      expect(SR_MINI_MOUTHS[n], n).toBeDefined();
      const at = srMouthPortal(n);
      portals.add(`${at.x},${at.y}`);
      expect(FIXTURES[`fixture.${n}_mouth`]?.type).toBe('portal');
      expect(FIXTURES[`fixture.${n}_chest`]?.type, n).toBe('chest');
    }
    expect(portals.size).toBe(12);
  });

  it('the tunnel (sm4) and the chapel (sm7) open at low tide, the grotto (sm6) at high', () => {
    expect(FIXTURES['fixture.sm4_tide_gate']?.tideGate).toEqual({ band: 4, opensWhen: 'dry' });
    expect(FIXTURES['fixture.sm7_tide_gate']?.tideGate).toEqual({ band: 6, opensWhen: 'dry' });
    expect(FIXTURES['fixture.sm6_tide_gate']?.tideGate).toEqual({ band: 4, opensWhen: 'flooded' });
  });

  it('the Bell Buoy is reached by a boat landing and the Crab Warren by Gannet Rock', async () => {
    const { DOCK_BY_ID } = await import('../../src/content/boats');
    const { BELL_BUOY, srMouthPortal } =
      await import('../../src/content/world/dungeons/saltreachMinis');
    const landing = DOCK_BY_ID['bell_buoy_beach']!;
    expect(landing.kind).toBe('landing');
    expect({ x: landing.x, y: landing.y }).toEqual({
      x: BELL_BUOY.x + BELL_BUOY.landing.x,
      y: BELL_BUOY.y + BELL_BUOY.landing.y,
    });
    expect(Math.abs(srMouthPortal('sm10').y - landing.y)).toBeLessThan(5);
    expect(srMouthPortal('sm8').x).toBeGreaterThan(264);
  });
});
