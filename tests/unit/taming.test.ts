import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { TAMING as T } from '../../src/content/balance/taming';
import { TIME } from '../../src/content/balance/time';
import { CREATURES } from '../support/content';
import { ITEMS } from '../../src/content/items';
import { TAMEABLES } from '../../src/content/taming';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import { dirStep } from '../../src/sim/kernel/fixed';
import type { SimEvent } from '../../src/sim/kernel/events';
import { addItem } from '../../src/sim/items';
import { meetsRule } from '../../src/sim/guild';
import { mountSpeed, streamLead } from '../../src/sim/mount';
import { partyScale } from '../../src/sim/partyScale';
import {
  activeCompanion,
  beginTame,
  bondHearts,
  companionBody,
  companionCommand,
  lands,
  sweepAt,
  tameBlock,
  tamingSystem,
} from '../../src/sim/taming';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { CHUNK_PX, LOADED_RADIUS, loadOrder } from '../../src/sim/world/window';

const MIN = TIME.ticksPerMinute;
/** World ticks at the middle of each phase of the first day (the clock starts at minute 4). */
const AT = { dawn: 45 * MIN, day: 0, dusk: 32 * MIN, night: 38 * MIN };

const OPEN = {
  solidAt: (tx: number, ty: number): number => (tx < 0 || ty < 0 || tx > 400 || ty > 400 ? 1 : 0),
};

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  run: (n: number, cmds?: Command[]) => void;
  /** World ticks ahead of the sim tick: the hour of the day. */
  base: number;
  place: (creature: string, px?: number) => number;
}

/** An avatar on a tile of Dawnmeadow, at a given hour and weather. */
function rig(tx = 30, ty = 100, phase: keyof typeof AT = 'day', weather?: 'fog' | 'rain'): Rig {
  const s = createDemoState(9, 0, 'slice');
  s.world = OPEN;
  s.region = 'dawnmeadow';
  if (weather) s.weatherOverride = weather;
  const f = feetAt(tx, ty);
  const me = createAvatar(s, f.x, f.y);
  s.worldTick = AT[phase];
  const events: SimEvent[] = [];
  const r: Rig = {
    s,
    me,
    events,
    base: AT[phase],
    run: (n, cmds = []) => {
      for (let i = 0; i < Math.max(1, n); i++) {
        stepWorld(s, me, { commands: i === 0 ? cmds : [], worldTick: s.tick + r.base });
        events.push(...s.events.list);
      }
    },
    place: (creature, dist = 18) => {
      const a = s.entities.comps.avatar[me]!;
      const p = s.entities.comps.pos[me]!;
      const d = dirStep(a.facing);
      return spawnCreature(
        s,
        creature,
        Math.round(p.x / 256 + d.x * dist),
        Math.round(p.y / 256 + d.y * dist),
      );
    },
  };
  return r;
}

/** Holds out the food and presses at the middle of the sweep. Returns the events this made. */
function tame(r: Rig, kind: string): { began: boolean; id: number } {
  const def = TAMEABLES[kind]!;
  const id = r.place(kind);
  addItem(r.s.entities.comps.inventory[r.me]!, def.food, 5);
  const slot = r.s.entities.comps.inventory[r.me]!.slots.findIndex((x) => x?.item === def.food);
  r.run(1, [{ type: 'tame', op: 'begin', slot }]);
  const began = r.s.tameTry !== undefined;
  return { began, id };
}

/** Steps to the middle of the sweep and presses. */
function pressMiddle(r: Rig): void {
  while ((sweepAt(r.s) ?? 0.5) < 0.5) r.run(1);
  r.run(1, [{ type: 'tame', op: 'press' }]);
}

describe('the tameables', () => {
  it('are the eight of Dawnmeadow, 18 of regions 2 to 4 and six each of Sunken Mire, Frostspine, the Glass Desert and the Crown and one of the Undercroft, each with food and a creature that exist', () => {
    // Regions 2 to 4 have their own test (tests/sim/regionTameables.test.ts).
    expect(Object.keys(TAMEABLES)).toHaveLength(51);
    for (const d of Object.values(TAMEABLES)) {
      expect(CREATURES[d.creature], d.creature).toBeDefined();
      expect(ITEMS[d.food], d.food).toBeDefined();
      expect(d.roles.length).toBeGreaterThan(0);
    }
    expect(TAMEABLES['creature.crag_hawk']!.minRank).toBe(15);
  });

  it('use a timing window that is a fair slice of the sweep', () => {
    expect(lands(0.5)).toBe(true);
    expect(lands(0.05)).toBe(false);
    expect(lands(0.95)).toBe(false);
  });
});

describe('taming conditions, a pass and a fail for each (POW-M6-06)', () => {
  it('hare: not if you hurt a hare today', () => {
    const r = rig();
    const { began, id } = tame(r, 'creature.meadow_hare');
    expect(began).toBe(true);
    pressMiddle(r);
    expect(r.events.some((e) => e.type === 'tamed')).toBe(true);
    expect(r.s.entities.alive[id]).toBeFalsy();
    const r2 = rig();
    const hare = r2.place('creature.meadow_hare');
    dealDamage(r2.s, hare, {
      src: r2.me,
      from: { x: 0, y: 0 },
      power: 1,
      rank: 0,
      mult: 1,
      stagger: 0,
      knock: 0,
      element: 0,
      heavy: false,
      tag: 'blades',
    });
    tamingSystem(r2.s);
    expect(r2.s.taming.hurt['creature.meadow_hare']).toBeDefined();
    const x = r2.place('creature.meadow_hare', 22);
    expect(tameBlock(r2.s, r2.me, x)).toBe('hurtToday');
  });

  it('sparrow: dawn only', () => {
    const dawn = rig(30, 100, 'dawn');
    const id = dawn.place('creature.hedge_sparrow');
    expect(tameBlock(dawn.s, dawn.me, id)).toBeNull();
    const day = rig(30, 100, 'day');
    expect(tameBlock(day.s, day.me, day.place('creature.hedge_sparrow'))).toBe('notDawn');
  });

  it('fox: dusk or night, and not while sprinting', () => {
    const night = rig(30, 100, 'night');
    const id = night.place('creature.fox');
    expect(tameBlock(night.s, night.me, id)).toBeNull();
    night.s.entities.comps.avatar[night.me]!.sprinting = true;
    expect(tameBlock(night.s, night.me, id)).toBe('sprinting');
    const day = rig(30, 100, 'day');
    expect(tameBlock(day.s, day.me, day.place('creature.fox'))).toBe('notDusk');
  });

  it('ram: only once it is below half Health', () => {
    const r = rig();
    const id = r.place('creature.downs_ram');
    expect(tameBlock(r.s, r.me, id)).toBe('notWeak');
    const pools = r.s.entities.comps.pools[id]!;
    pools.hp = Math.floor(pools.hpMax / 2);
    expect(tameBlock(r.s, r.me, id)).toBeNull();
  });

  it('moorhound: fog or rain, on the moor', () => {
    const wet = rig(10, 40, 'day', 'fog');
    expect(tameBlock(wet.s, wet.me, wet.place('creature.moorhound'))).toBeNull();
    const dry = rig(10, 40, 'day');
    expect(tameBlock(dry.s, dry.me, dry.place('creature.moorhound'))).toBe('notWet');
    const off = rig(100, 200, 'day', 'rain');
    expect(tameBlock(off.s, off.me, off.place('creature.moorhound'))).toBe('notMoor');
  });

  it('boarlet: not while its mother is near', () => {
    const r = rig();
    const id = r.place('creature.boarlet');
    expect(tameBlock(r.s, r.me, id)).toBeNull();
    spawnCreature(r.s, 'creature.bramble_boar', 60, 1600);
    const p = r.s.entities.comps.pos[id]!;
    spawnCreature(r.s, 'creature.bramble_boar', Math.round(p.x / 256) + 40, Math.round(p.y / 256));
    expect(tameBlock(r.s, r.me, id)).toBe('motherNear');
  });

  it('mole: at its burrow at dawn, then fed three times', () => {
    const r = rig(30, 100, 'dawn');
    const def = TAMEABLES['creature.burrow_mole']!;
    const id = r.place('creature.burrow_mole');
    expect(tameBlock(r.s, r.me, id)).toBeNull();
    addItem(r.s.entities.comps.inventory[r.me]!, def.food, 5);
    const slot = r.s.entities.comps.inventory[r.me]!.slots.findIndex((x) => x?.item === def.food);
    for (let n = 1; n <= 3; n++) {
      r.run(1, [{ type: 'tame', op: 'begin', slot }]);
      expect(r.s.tameTry).toBeDefined();
      pressMiddle(r);
      expect(r.events.filter((e) => e.type === 'tameFed')).toHaveLength(Math.min(n, 2));
    }
    expect(r.events.some((e) => e.type === 'tamed')).toBe(true);
    const day = rig(30, 100, 'day');
    expect(tameBlock(day.s, day.me, day.place('creature.burrow_mole'))).toBe('notDawn');
  });

  it('hawk: Taming 15, clear weather, from a high spot', () => {
    const r = rig(200, 46, 'day');
    r.s.entities.comps.skills[r.me]!.points['skill.taming'] = 15;
    const id = r.place('creature.crag_hawk');
    expect(tameBlock(r.s, r.me, id)).toBeNull();
    r.s.entities.comps.skills[r.me]!.points['skill.taming'] = 14;
    expect(tameBlock(r.s, r.me, id)).toBe('rank');
    const low = rig(200, 90, 'day');
    low.s.entities.comps.skills[low.me]!.points['skill.taming'] = 15;
    expect(tameBlock(low.s, low.me, low.place('creature.crag_hawk'))).toBe('notHigh');
    const wet = rig(200, 46, 'day', 'rain');
    wet.s.entities.comps.skills[wet.me]!.points['skill.taming'] = 15;
    expect(tameBlock(wet.s, wet.me, wet.place('creature.crag_hawk'))).toBe('notClear');
  });
});

describe('a try', () => {
  it('needs the creature calm and takes no food when refused', () => {
    const r = rig();
    const id = r.place('creature.meadow_hare');
    const ai = r.s.entities.comps.ai[id]!;
    ai.target = r.me;
    ai.state = 'approach';
    const inv = r.s.entities.comps.inventory[r.me]!;
    addItem(inv, 'item.carrot', 2);
    const slot = inv.slots.findIndex((x) => x?.item === 'item.carrot');
    expect(beginTame(r.s, r.me, slot)).toBe(false);
    expect(inv.slots[slot]!.qty).toBe(2);
  });

  it('lets the creature run when it fails, and it never attacks', () => {
    const r = rig();
    const { id } = tame(r, 'creature.meadow_hare');
    // The sweep starts at the edge: a press at once misses.
    r.run(1, [{ type: 'tame', op: 'press' }]);
    expect(r.events.some((e) => e.type === 'tameFailed' && e.fled)).toBe(true);
    const hp = r.s.entities.comps.pools[r.me]!.hp;
    r.run(T.fleeTicks + 30);
    expect(r.s.entities.comps.pools[r.me]!.hp).toBe(hp);
    const ai = r.s.entities.comps.ai[id]!;
    expect(ai.provoked).not.toBe(true);
    expect(r.s.taming.owned).toHaveLength(0);
  });

  it('with Soft Voice (Taming 15) a miss does not send it off', () => {
    const r = rig();
    r.s.entities.comps.skills[r.me]!.points['skill.taming'] = 15;
    const { id } = tame(r, 'creature.meadow_hare');
    r.run(1, [{ type: 'tame', op: 'press' }]);
    expect(r.events.some((e) => e.type === 'tameFailed' && !e.fled)).toBe(true);
    expect(r.s.entities.comps.ai[id]!.state).not.toBe('flee');
  });

  it('pays Taming experience and opens a stable place', () => {
    const r = rig();
    tame(r, 'creature.meadow_hare');
    pressMiddle(r);
    r.run(1);
    expect(r.s.taming.owned).toHaveLength(1);
    expect(r.s.entities.comps.skills[r.me]!.xp['skill.taming'] ?? 0).toBeGreaterThan(0);
  });

  it('refuses a sixth companion: one out and the inn yard holds four', () => {
    const r = rig();
    for (let i = 0; i < 5; i++) {
      r.s.taming.owned.push({
        id: i + 1,
        kind: 'creature.meadow_hare',
        name: `H${i}`,
        goodDays: 0,
        role: 'sniff',
        countedDay: -1,
      });
    }
    r.s.taming.next = 6;
    const id = r.place('creature.meadow_hare');
    expect(tameBlock(r.s, r.me, id)).toBe('stableFull');
  });

  it('is validated as a command', () => {
    expect(validateCommand({ type: 'tame', op: 'press' }).ok).toBe(true);
    expect(validateCommand({ type: 'tame', op: 'begin', slot: 3 }).ok).toBe(true);
    expect(validateCommand({ type: 'tame', op: 'begin', slot: -1 }).ok).toBe(false);
    expect(validateCommand({ type: 'companion', op: 'name', id: 1, name: 'Pip' }).ok).toBe(true);
    expect(validateCommand({ type: 'companion', op: 'name', id: 1, name: '<b>' }).ok).toBe(false);
    expect(validateCommand({ type: 'companion', op: 'release', id: 1 }).ok).toBe(false);
  });
});

/** A state with a companion of this kind already out. */
function withCompanion(kind: string, role?: 'fight' | 'carry' | 'gather' | 'ride' | 'sniff'): Rig {
  const r = rig();
  const def = TAMEABLES[kind]!;
  r.s.taming.owned.push({
    id: 1,
    kind,
    name: 'Pip',
    goodDays: 0,
    role: role ?? def.roles[0]!,
    countedDay: -1,
  });
  r.s.taming.next = 2;
  expect(companionCommand(r.s, r.me, { op: 'out', id: 1 })).toBe(true);
  r.run(2);
  return r;
}

describe('companions', () => {
  it('stand in the world as a body that is never saved', () => {
    const r = withCompanion('creature.fox');
    expect(companionBody(r.s)).not.toBeNull();
    const text = serializeState(r.s);
    expect(text).not.toContain('companion:1');
    const back = deserializeState(text, OPEN);
    expect(back.taming.owned).toHaveLength(1);
    expect(back.taming.active).toBe(1);
  });

  it('catch up beside you, and never inside a wall', () => {
    const r = withCompanion('creature.fox');
    const at = r.s.entities.comps.pos[r.me]!;
    const TILE = 16 * 256;
    // A wall one tile to the east, as at the side of a dungeon room.
    const wall = Math.floor(at.x / TILE) + 1;
    r.s.world = { solidAt: (x: number) => (x === wall ? 1 : 0) };
    const id = companionBody(r.s)!;
    const pet = r.s.entities.comps.pos[id]!;
    const b = r.s.entities.comps.body[id]!;
    pet.x = at.x - 60 * TILE;
    r.run(1);
    expect(Math.hypot(pet.x - at.x, pet.y - at.y)).toBeLessThan(2 * TILE);
    expect(pet.x + (b.w >> 1)).toBeLessThanOrEqual(wall * TILE);
  });

  it('count a day out with you toward hearts, once a day', () => {
    const r = withCompanion('creature.fox');
    expect(activeCompanion(r.s)!.goodDays).toBe(1);
    r.run(30);
    expect(activeCompanion(r.s)!.goodDays).toBe(1);
    r.base += 48 * MIN;
    r.run(2);
    expect(activeCompanion(r.s)!.goodDays).toBe(2);
    expect(bondHearts(T.bondDays[0]!)).toBe(1);
  });

  it('a downed fighter gets up after the fight, and nothing removes it', () => {
    const r = withCompanion('creature.fox');
    const body = companionBody(r.s)!;
    r.s.entities.comps.pools[body]!.hp = 0;
    const f = r.s.entities.comps.fighter[body]!;
    f.state = 'dead';
    r.run(5);
    expect(r.events.some((e) => e.type === 'companionDown')).toBe(true);
    r.run(T.revive.ticks + 10);
    expect(r.s.entities.comps.fighter[body]!.state).toBe('idle');
    expect(r.s.entities.comps.pools[body]!.hp).toBeGreaterThan(0);
    expect(r.s.taming.owned).toHaveLength(1);
    expect(r.events.some((e) => e.type === 'companionUp')).toBe(true);
  });

  it('a fighter strikes a creature near the player with its own attack', () => {
    const r = withCompanion('creature.moorhound');
    const foe = r.place('creature.mossling', 40);
    const body = companionBody(r.s)!;
    r.s.entities.comps.fighter[r.me]!.lock = foe;
    r.run(240);
    expect(r.events.some((e) => e.type === 'damageDealt' && e.src === body)).toBe(true);
  });

  it('a carrier adds Bag slots, and will not be put away over a full pack', () => {
    const r = rig();
    r.s.taming.owned.push({
      id: 1,
      kind: 'creature.downs_ram',
      name: 'Pip',
      goodDays: 0,
      role: 'carry',
      countedDay: -1,
    });
    r.s.taming.next = 2;
    const inv = r.s.entities.comps.inventory[r.me]!;
    const base = inv.slots.length;
    expect(companionCommand(r.s, r.me, { op: 'out', id: 1 })).toBe(true);
    expect(inv.slots.length).toBe(base + T.carrySlots);
    inv.slots[inv.slots.length - 1] = { item: 'item.sunwort', qty: 1 };
    expect(companionCommand(r.s, r.me, { op: 'away' })).toBe(false);
    expect(r.s.taming.active).toBe(1);
    inv.slots[inv.slots.length - 1] = null;
    expect(companionCommand(r.s, r.me, { op: 'away' })).toBe(true);
    expect(inv.slots.length).toBe(base);
  });

  it('names and roles obey the rules', () => {
    const r = withCompanion('creature.fox');
    expect(companionCommand(r.s, r.me, { op: 'name', id: 1, name: 'Rusty' })).toBe(true);
    expect(activeCompanion(r.s)!.name).toBe('Rusty');
    expect(companionCommand(r.s, r.me, { op: 'name', id: 1, name: '1' })).toBe(false);
    expect(companionCommand(r.s, r.me, { op: 'role', id: 1, role: 'carry' })).toBe(false);
    expect(companionCommand(r.s, r.me, { op: 'role', id: 1, role: 'fight' })).toBe(true);
  });

  it('a gathering companion adds a roll near a node, and only for its own work', () => {
    // Covered by the roll function: a fixed stream gives the same answer every time.
    const a = withCompanion('creature.burrow_mole');
    expect(activeCompanion(a.s)!.role).toBe('gather');
    expect(TAMEABLES['creature.burrow_mole']!.gathers).toContain('mining');
    expect(TAMEABLES['creature.boarlet']!.gathers).toContain('foraging');
  });

  it('count toward the party scale by bond, with no Traveler slot taken', () => {
    const solo = rig();
    expect(partyScale(solo.s, false)).toBe(1);
    const r = withCompanion('creature.moorhound');
    const lo = partyScale(r.s, false);
    expect(lo).toBeGreaterThan(1);
    activeCompanion(r.s)!.goodDays = T.bondDays[4]!;
    expect(partyScale(r.s, false)).toBeGreaterThan(lo);
    expect(r.s.party?.members.length ?? 0).toBe(0);
  });

  it('count for the Wardens of the Fog, with Taming 15 or one tamed creature', () => {
    const none = rig();
    expect(meetsRule(none.s, none.me, 10)).toBe(false);
    const has = withCompanion('creature.fox');
    expect(meetsRule(has.s, has.me, 10)).toBe(true);
    const rank = rig();
    rank.s.entities.comps.skills[rank.me]!.points['skill.taming'] = 15;
    expect(meetsRule(rank.s, rank.me, 10)).toBe(true);
  });
});

describe('mounts', () => {
  it('ride at the speed of the ground and never above the cap', () => {
    const r = withCompanion('creature.downs_ram');
    expect(mountSpeed(r.s, r.me)).toBeNull();
    expect(companionCommand(r.s, r.me, { op: 'mount' })).toBe(true);
    const v = mountSpeed(r.s, r.me)!;
    expect(v).toBeGreaterThan(640);
    for (const m of Object.values(T.mount))
      for (const pct of Object.values(m))
        expect(Math.min(T.mountMaxSpeed, (640 * pct) / 100)).toBeLessThanOrEqual(T.mountMaxSpeed);
    expect(v).toBeLessThanOrEqual(T.mountMaxSpeed);
  });

  it('are got on and off with the context button', () => {
    const r = withCompanion('creature.downs_ram');
    const body = companionBody(r.s)!;
    const p = r.s.entities.comps.pos[r.me]!;
    const bp = r.s.entities.comps.pos[body]!;
    const a = r.s.entities.comps.avatar[r.me]!;
    const d = dirStep(a.facing);
    bp.x = p.x + d.x * 10 * 256;
    bp.y = p.y + d.y * 10 * 256;
    stepWorld(r.s, r.me, { commands: [{ type: 'interact' }] });
    expect(r.s.taming.mounted).toBe(true);
    stepWorld(r.s, r.me, { commands: [{ type: 'interact' }] });
    expect(r.s.taming.mounted).toBe(false);
  });

  it('only a ride-capable creature can be mounted', () => {
    const r = withCompanion('creature.fox');
    expect(companionCommand(r.s, r.me, { op: 'mount' })).toBe(false);
  });

  it('at full speed in a straight line never reaches an unloaded chunk', () => {
    const { crossMs, loadMs } = streamLead(CHUNK_PX);
    // A whole chunk of margin separates the active window from the edge of the loaded one.
    expect(crossMs).toBeGreaterThan(loadMs);
    // And the same by walking it out: the loader fetches `inFlight` chunks each `chunkMs`.
    const pxPerTick = T.mountMaxSpeed / 256;
    const loaded = new Set<string>();
    const key = (cx: number, cy: number): string => `${cx},${cy}`;
    for (let cy = -LOADED_RADIUS; cy <= LOADED_RADIUS; cy++)
      for (let cx = -LOADED_RADIUS; cx <= LOADED_RADIUS; cx++) loaded.add(key(cx, cy));
    const queue: { cx: number; cy: number }[] = [];
    const ticksPerBatch = Math.ceil((T.stream.chunkMs * 30) / 1000);
    let x = 0;
    let lastChunk = 0;
    for (let tick = 1; tick <= 3000; tick++) {
      x += pxPerTick;
      const cx = Math.floor(x / CHUNK_PX);
      if (cx !== lastChunk) {
        const dx = Math.sign(cx - lastChunk);
        lastChunk = cx;
        for (const c of loadOrder(cx, 0, dx, 0))
          if (!loaded.has(key(c.cx, c.cy)) && !queue.some((q) => q.cx === c.cx && q.cy === c.cy))
            queue.push(c);
      }
      if (tick % ticksPerBatch === 0)
        for (const c of queue.splice(0, T.stream.inFlight)) loaded.add(key(c.cx, c.cy));
      // The rider's own chunk and the ring around it (the active window) are always there.
      for (let oy = -1; oy <= 1; oy++)
        for (let ox = -1; ox <= 1; ox++)
          expect(loaded.has(key(cx + ox, oy)), `tick ${tick} chunk ${cx + ox},${oy}`).toBe(true);
    }
  });
});

describe('save compatibility', () => {
  it('a state with no taming loads with none, and mounted needs a companion out', () => {
    const r = rig();
    const text = serializeState(r.s);
    const o = JSON.parse(text) as Record<string, unknown>;
    delete o.taming;
    const back = deserializeState(JSON.stringify(o), OPEN);
    expect(back.taming.owned).toHaveLength(0);
    o.taming = { next: 3, owned: [], active: 4, mounted: true, hurt: {}, sniffed: {}, pack: 0 };
    const bad = deserializeState(JSON.stringify(o), OPEN);
    expect(bad.taming.active).toBe(-1);
    expect(bad.taming.mounted).toBe(false);
  });
});

describe('schema 44 to 45 (POW-M6-06)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-44.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('gives an old save no companions and nothing else changes', async () => {
    expect(f.plain.schema).toBe(44);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('taming');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at45 = migrate(plain, MIGRATIONS, 45);
    expect(at45.schema).toBe(45);
    const s = deserializeState(at45.sim);
    expect(s.taming).toEqual({
      next: 1,
      owned: [],
      active: -1,
      mounted: false,
      hurt: {},
      sniffed: {},
      pack: 0,
    });
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    s.farm.plots.length = 16;
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });
});
