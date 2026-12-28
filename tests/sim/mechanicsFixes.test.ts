import { describe, expect, it } from 'vitest';
import { CRAFTING } from '../../src/content/balance/crafting';
import { ITEMS } from '../../src/content/items';
import { TRIALS } from '../../src/content/skills';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { ATTACKS } from '../../src/content/combat/attacks';
import { TIME } from '../../src/content/balance/time';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { fillTravelerOrder, travelerOrders } from '../../src/sim/buyOrders';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { swapLoadout } from '../../src/sim/combat/techniques';
import { addItem, equip, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { EntityId } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px, SUBPX } from '../../src/sim/kernel/fixed';
import { marketSystem } from '../../src/sim/market';
import { createDemoState, type SimState } from '../../src/sim/state';
import { dayPhase } from '../../src/sim/time';
import { applyStatus, drain } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { knowQuiet } from '../support/know';

/** Bugs found by the December 2026 mechanics audit (POW-M8-20, docs/ops/mechanics-audit-2026-12.md). */
const OPEN = { solidAt: (x: number, y: number): number => (x < 0 || y < 0 || x > 90 ? 1 : 0) };

interface Rig {
  s: SimState;
  me: EntityId;
  tick: (...c: Command[]) => SimEvent[];
}

function rig(scheme: 'flow' | 'classic' = 'classic'): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = OPEN;
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y, 'P');
  knowQuiet(s, me);
  const tick = (...commands: Command[]): SimEvent[] => {
    stepWorld(s, me, { commands, worldTick: s.tick + 1 });
    return s.events.list.slice();
  };
  tick({ type: 'scheme', scheme });
  tick({ type: 'move', dir: 2 });
  tick({ type: 'move', dir: null });
  return { s, me, tick };
}

/** A creature that stands still, `dx` px to the east. */
function still(r: Rig, kind: string, dx = 20): EntityId {
  const id = spawnCreature(r.s, kind, 30 * 16 + 8 + dx, 30 * 16 + 14, -1);
  r.s.entities.comps.ai[id] = null;
  return id;
}

const up = (r: Rig, id: EntityId): boolean => {
  const f = r.s.entities.comps.fighter[id];
  return !!f && f.state !== 'dead';
};

const lockOn = (r: Rig, id: EntityId): Command => ({
  type: 'lock',
  x: r.s.entities.comps.pos[id]!.x / SUBPX,
  y: r.s.entities.comps.pos[id]!.y / SUBPX - 4,
});

describe('a school Trial can be passed with its own spells', () => {
  const cases = Object.values(TRIALS).flatMap((t) =>
    t.objective.kind === 'defeat' && t.objective.only?.element
      ? Object.values(TECHNIQUES)
          .filter((x) => x.skill === t.skill && x.attack && ATTACKS[x.attack])
          .map((x) => [t.id, x.id, t.objective] as const)
      : [],
  );
  it('covers every school with an attack', () => {
    expect(new Set(cases.map(([t]) => t.split('.')[1]))).toEqual(
      new Set(['ember', 'tide', 'gale', 'stone', 'hexing']),
    );
  });
  it.each(cases)('%s counts a kill made only with %s', (trial, technique, o) => {
    const r = rig();
    // One of them counts only after dark.
    if ((o as { phases?: string[] }).phases?.includes('night'))
      while (dayPhase(r.s.tick + 1) !== 'night') r.s.tick += TIME.ticksPerMinute;
    const id = still(r, (o as { creature: string }).creature);
    // What the kill counts as is the point here, so the great foes of the last Trials come weakened.
    const foe = r.s.entities.comps.pools[id]!;
    foe.hp = Math.min(foe.hp, 450);
    const home = { ...r.s.entities.comps.pos[id]! };
    const sk = r.s.entities.comps.skills[r.me]!;
    if (!sk.offered.includes(trial)) sk.offered.push(trial);
    const f = r.s.entities.comps.fighter[r.me]!;
    f.slots[1] = technique;
    // A tier 5 creature takes a new character's spells several hundred casts.
    for (let i = 0; i < 9000 && up(r, id); i++) {
      const p = r.s.entities.comps.pools[r.me]!;
      p.foc = p.focMax;
      p.hp = p.hpMax;
      f.cooldowns[1] = 0;
      Object.assign(r.s.entities.comps.pos[id]!, home);
      r.tick(lockOn(r, id), { type: 'technique', slot: 1, phase: 'press', aim: null });
    }
    r.tick();
    expect(sk.trial[trial]?.n ?? 0).toBe(1);
  });
  it('a hit of another school still spoils the kill', () => {
    const r = rig();
    const id = still(r, 'creature.spitbloom');
    const sk = r.s.entities.comps.skills[r.me]!;
    sk.offered.push('trial.ember.15');
    applyStatus(r.s, id, 'burning', r.me);
    const home = { ...r.s.entities.comps.pos[id]! };
    for (let i = 0; i < 1500 && up(r, id); i++) {
      Object.assign(r.s.entities.comps.pos[id]!, home);
      r.tick({ type: 'attack' });
    }
    expect(up(r, id)).toBe(false);
    r.tick();
    expect(sk.trial['trial.ember.15']?.n ?? 0).toBe(0);
  });
});

describe('what follows a blow', () => {
  it('a creature that burns to death is a kill for whoever lit it', () => {
    const r = rig();
    const id = still(r, 'creature.mossling', 200);
    r.s.entities.comps.pools[id]!.hp = 1;
    applyStatus(r.s, id, 'burning', r.me);
    const seen: SimEvent[] = [];
    for (let i = 0; i < 20; i++) seen.push(...r.tick());
    const kills = seen.filter((e) => e.type === 'killed');
    expect(kills).toEqual([
      expect.objectContaining({ src: r.me, dst: id, kind: 'creature.mossling' }),
    ]);
  });
  it('a burn does not wear the weapon or the armor', () => {
    const r = rig();
    const id = still(r, 'creature.training_dummy', 200);
    const w = r.s.entities.comps.inventory[r.me]!.wear;
    const before = { ...w };
    applyStatus(r.s, id, 'burning', r.me);
    applyStatus(r.s, r.me, 'burning', id);
    for (let i = 0; i < 60; i++) r.tick();
    expect(w).toEqual(before);
  });
  it('nobody falls to a burn in a duel', () => {
    const r = rig();
    r.s.duel = {
      slot: 0,
      ent: 9999,
      startTick: 0,
      beginTick: 0,
      begun: true,
      hp0: { me: 100, them: 100 },
    };
    r.s.entities.comps.pools[r.me]!.hp = 2;
    drain(r.s, r.me, 5, 9999, 'status.burning');
    expect(r.s.entities.comps.pools[r.me]!.hp).toBe(1);
    expect(r.s.entities.comps.fighter[r.me]!.state).not.toBe('dead');
  });
});

describe('techniques and dodges', () => {
  it('a bow technique with an empty quiver costs nothing', () => {
    const r = rig();
    give(r.s, r.me, 'item.bow_short', 1, 'start');
    const inv = r.s.entities.comps.inventory[r.me]!;
    equip(
      r.s,
      r.me,
      inv.slots.findIndex((x) => x?.item === 'item.bow_short'),
    );
    r.s.entities.comps.avatar[r.me]!.quiver = { n: [0, 0, 0], pin: -1, granted: true };
    const f = r.s.entities.comps.fighter[r.me]!;
    f.slots[0] = 'technique.archery_aimed';
    const sta = r.s.entities.comps.pools[r.me]!.sta;
    const ev = r.tick({ type: 'technique', slot: 0, phase: 'press', aim: 2 });
    expect(ev).toContainEqual({ type: 'denied', id: r.me, reason: 'ammo' });
    expect(r.s.entities.comps.pools[r.me]!.sta).toBe(sta);
    expect(f.cooldowns[0]).toBe(0);
  });
  it('swapping loadouts twice in a fight does not refresh the cooldowns', () => {
    const r = rig();
    still(r, 'creature.training_dummy', 16);
    for (let i = 0; i < 40; i++) r.tick({ type: 'attack' });
    const f = r.s.entities.comps.fighter[r.me]!;
    while (f.state !== 'idle') r.tick();
    f.cooldowns = [0, 200, 200, 0];
    expect(swapLoadout(r.s, r.me)).toBe(true);
    expect(swapLoadout(r.s, r.me)).toBe(true);
    expect(f.cooldowns).toEqual([0, 200, 200, 0]);
  });
  it('Flow holds a melee swing aboard a boat', () => {
    const swings = (aboard: boolean): number => {
      const r = rig('flow');
      still(r, 'creature.training_dummy', 16);
      if (aboard) r.s.boats.aboard = 'skiff';
      let n = 0;
      for (let i = 0; i < 60; i++)
        n += r.tick().filter((e) => e.type === 'attackStarted' && e.id === r.me).length;
      return n;
    };
    expect(swings(false)).toBeGreaterThan(0);
    expect(swings(true)).toBe(0);
  });
});

describe('trade and repair', () => {
  it('the anvil has a repair material for every tier of gear that wears', () => {
    const tiers = new Set(
      Object.values(ITEMS)
        .filter((d) => d.durability !== undefined)
        .map((d) => d.tier),
    );
    for (const t of tiers) {
      const m = CRAFTING.repairMaterial[t];
      expect(m, `tier ${t}`).toBeDefined();
      expect(ITEMS[m ?? '']?.tier).toBe(t);
    }
  });
  it('filling one buy order leaves the others on the board', () => {
    const s = createDemoState(3, 0, 'saltreach');
    s.world = { solidAt: (): number => 0 };
    s.weatherOverride = 'clear';
    const me = createAvatar(s, px(100), px(100));
    s.worldTick = 10 * TIME.hourTicks;
    marketSystem(s);
    const before = travelerOrders(s);
    const o = before[0]!;
    addItem(s.entities.comps.inventory[me]!, o.item, o.qty);
    expect(fillTravelerOrder(s, me, o.key, o.qty)).toBe(true);
    expect(travelerOrders(s).map((x) => [x.key, x.item, x.qty])).toEqual(
      before.slice(1).map((x) => [x.key, x.item, x.qty]),
    );
  });
  it('a price haggled on one item cannot be paid for another moved into its slot', () => {
    const r = rig();
    const at = r.s.entities.comps.pos[r.me]!;
    spawnNpc(r.s, 'npc.shopkeeper', Math.floor(at.x / SUBPX / 16), 29);
    const inv = r.s.entities.comps.inventory[r.me]!;
    inv.slots.fill(null);
    addItem(inv, 'item.copper_ingot', 1);
    addItem(inv, 'item.wood_scraps', 1);
    r.tick({ type: 'haggle', shop: 'shop.brin', step: 'start', dir: 'sell', slot: 0 });
    expect(r.s.entities.comps.haggle[r.me]?.item).toBe('item.copper_ingot');
    [inv.slots[0], inv.slots[1]] = [inv.slots[1]!, inv.slots[0]!];
    const ev = r.tick({ type: 'haggle', shop: 'shop.brin', step: 'accept' });
    expect(ev.some((e) => e.type === 'sold')).toBe(false);
    expect(inv.slots[0]?.item).toBe('item.wood_scraps');
  });
});
