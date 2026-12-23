import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BOATS_BALANCE, BOAT_TIERS } from '../../src/content/balance/boats';
import { TAMING } from '../../src/content/balance/taming';
import { DOCK_BY_ID, DOCKS, DRY_DOCK, HOME_DOCK } from '../../src/content/boats';
import {
  SALTREACH_ARRIVALS,
  SALTREACH_DOCK_SITES,
  AT,
} from '../../src/content/world/regions/saltreach/spec';
import { SHIPWRIGHT_BAY } from '../../src/content/world/stamps/portBrine';
import { WAYSTONES } from '../../src/content/world/waystones';
import { Terrain } from '../../src/content/world/tileset';
import { JsonCodec } from '../../src/save/codec';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import {
  berthTile,
  board,
  boatOf,
  build,
  damageHull,
  dockNear,
  leave,
  moveHold,
  repair,
} from '../../src/sim/boats';
import { moorBoats } from '../../src/sim/boatMoor';
import { newBoat } from '../../src/sim/boatState';
import { validateSave } from '../../src/save/integrity';
import { plainFor, T0 } from '../support/saves';
import { addItem, give } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { movementSystem } from '../../src/sim/systems/movement';
import { tideHeight, tideSystem } from '../../src/sim/tide';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { newStack } from '../../src/sim/items';

/**
 * A Saltreach in miniature at the real dock coordinates: sea everywhere, land round the Port Brine
 * docks (232, 140), the harbor beach (238, 148) and the dry dock bay (144 to 155, 108 to 115).
 */
function bay(): { s: SimState; me: number; w: TileWorld } {
  const s = createDemoState(7, 0, 'saltreach');
  s.region = 'saltreach';
  const w = new TileWorld();
  const sea = (cx: number, cy: number): ReturnType<typeof createChunk> => {
    const c = createChunk(cx, cy);
    c.collision.fill(Solid.Water);
    c.ground.fill(Terrain.Sea);
    return c;
  };
  const land = (
    c: ReturnType<typeof createChunk>,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ): void => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = (y - c.cy * 32) * 32 + (x - c.cx * 32);
        c.collision[i] = Solid.None;
        c.ground[i] = Terrain.Sand;
      }
  };
  const east = sea(7, 4);
  land(east, 224, 136, 233, 144);
  land(east, 236, 146, 241, 150);
  w.set(east);
  const yard = createChunk(4, 3);
  yard.ground.fill(Terrain.Sand);
  w.set(yard);
  for (const [cx, cy] of [
    [8, 4],
    [7, 5],
    [8, 5],
    [6, 4],
  ] as const)
    w.set(sea(cx, cy));
  s.world = w;
  const f = feetAt(HOME_DOCK_TILE.x, HOME_DOCK_TILE.y);
  const me = createAvatar(s, f.x, f.y);
  return { s, me, w };
}

const HOME_DOCK_TILE = { x: 232, y: 140 };
const HARBOR = { x: 238, y: 148 };

const at = (s: SimState, me: number, tx: number, ty: number): void => {
  const f = feetAt(tx, ty);
  const p = s.entities.comps.pos[me]!;
  p.x = f.x;
  p.y = f.y;
};
const tile = (s: SimState, me: number): { x: number; y: number } => {
  const p = getComp(s.entities, me, 'pos')!;
  return { x: Math.floor(p.x / 256 / 16), y: Math.floor((p.y / 256 - 1) / 16) };
};
const own = (s: SimState, tier: (typeof BOAT_TIERS)[number]): void => {
  s.boats.owned[tier] = newBoat(tier);
};
const refusals = (s: SimState): string[] =>
  s.events.list.flatMap((e) => (e.type === 'boatRefused' ? [e.reason] : []));
const setWood = (s: SimState, me: number, n: number): void => {
  getComp(s.entities, me, 'skills')!.points['skill.woodworking'] = n;
};
const stock = (s: SimState, me: number, tier: (typeof BOAT_TIERS)[number], mult = 1): void => {
  const inv = getComp(s.entities, me, 'inventory')!;
  for (const [item, n] of BOATS_BALANCE[tier].build) addItem(inv, item, n * mult);
};

describe('the docks (POW-M8-05 part B)', () => {
  it('repeat the positions in the region spec', () => {
    expect(DOCK_BY_ID[HOME_DOCK]).toMatchObject(SALTREACH_ARRIVALS.port_brine_docks);
    for (const [id, p] of Object.entries(SALTREACH_DOCK_SITES))
      expect(DOCK_BY_ID[id], id).toMatchObject({ x: p.x, y: p.y, kind: 'landing' });
    // Saltreach's, and Driftwood Cove in Whisperwood, where a boat lands sailing west (POW-M8-10).
    expect(DOCKS.filter((d) => d.region === 'saltreach')).toHaveLength(
      1 + Object.keys(SALTREACH_DOCK_SITES).length,
    );
    expect(DOCKS.map((d) => d.id)).toContain('driftwood_cove');
    expect(DRY_DOCK).toMatchObject({
      x: AT.portBrine.x + SHIPWRIGHT_BAY.x,
      y: AT.portBrine.y + SHIPWRIGHT_BAY.y,
      w: SHIPWRIGHT_BAY.w,
      h: SHIPWRIGHT_BAY.h,
    });
  });

  it('keeps every tier at or under the mount speed that streamLead is built on', () => {
    for (const t of BOAT_TIERS)
      expect(BOATS_BALANCE[t].topSpeed).toBeLessThanOrEqual(TAMING.mountMaxSpeed);
    expect(BOATS_BALANCE.sloop.hold).toBe(12);
    expect(BOATS_BALANCE.cutter.hold).toBe(20);
    expect(BOAT_TIERS.map((t) => BOATS_BALANCE[t].rank)).toEqual([15, 30, 45]);
  });
});

describe('boarding and leaving', () => {
  it('boards at a dock: the boat is the home berth, the avatar floats in the water beside it', () => {
    const { s, me, w } = bay();
    own(s, 'skiff');
    clearEvents(s.events);
    expect(board(s, me, 'skiff')).toBe(true);
    expect(s.boats.aboard).toBe('skiff');
    expect(boatOf(s, 'skiff')!.at).toBeNull();
    expect(s.boats.launched).toBe(HOME_DOCK);
    const t = tile(s, me);
    expect(w.solidAt(t.x, t.y)).toBe(Solid.Water);
    expect(s.events.list.some((e) => e.type === 'boatBoarded')).toBe(true);
  });

  it('boards at a landing where the boat was left', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    boatOf(s, 'skiff')!.at = 'harbor_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    expect(board(s, me, 'skiff')).toBe(true);
    expect(s.boats.launched).toBe('harbor_beach');
  });

  it('leaves at a landing and the boat lies there', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    boatOf(s, 'skiff')!.at = 'harbor_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    board(s, me, 'skiff');
    expect(leave(s, me)).toBe(true);
    expect(tile(s, me)).toEqual(HARBOR);
    expect(boatOf(s, 'skiff')!.at).toBe('harbor_beach');
    expect(s.boats.aboard).toBeNull();
  });

  it('refuses to leave at a flooded landing, and says so', () => {
    const { s, me, w } = bay();
    const c = w.chunk(7, 4)!;
    c.tide[(HARBOR.y - 128) * 32 + (HARBOR.x - 224)] = 6;
    own(s, 'skiff');
    boatOf(s, 'skiff')!.at = 'harbor_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    board(s, me, 'skiff');
    let t = 0;
    while (!(tideHeight(t) >= 60 && tideHeight(t - 1) < 60)) t++;
    s.worldTick = t;
    tideSystem(s);
    clearEvents(s.events);
    expect(leave(s, me)).toBe(false);
    expect(refusals(s)).toEqual(['flooded']);
    expect(s.boats.aboard).toBe('skiff');
  });

  it('refuses to board from the water', () => {
    const { s, me, w } = bay();
    own(s, 'skiff');
    const c = w.chunk(7, 4)!;
    c.ground[(141 - 128) * 32 + (233 - 224)] = Terrain.Shallows;
    at(s, me, 233, 141);
    clearEvents(s.events);
    expect(board(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['water']);
  });

  it('refuses to leave onto water', () => {
    const { s, me, w } = bay();
    own(s, 'skiff');
    boatOf(s, 'skiff')!.at = 'harbor_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    board(s, me, 'skiff');
    w.chunk(7, 4)!.ground[(HARBOR.y - 128) * 32 + (HARBOR.x - 224)] = Terrain.Shallows;
    clearEvents(s.events);
    expect(leave(s, me)).toBe(false);
    expect(refusals(s)).toEqual(['water']);
    expect(s.boats.aboard).toBe('skiff');
  });

  it('refuses to leave or board away from any dock or landing', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    board(s, me, 'skiff');
    at(s, me, 250, 154);
    expect(dockNear(s, me)).toBeNull();
    clearEvents(s.events);
    expect(leave(s, me)).toBe(false);
    expect(refusals(s)).toEqual(['noDock']);
    const other = bay();
    own(other.s, 'skiff');
    at(other.s, other.me, 226, 138);
    expect(dockNear(other.s, other.me)).toBeNull();
    expect(board(other.s, other.me, 'skiff')).toBe(false);
    expect(refusals(other.s)).toEqual(['noDock']);
  });

  it('refuses when the boat is not present, and when the dock is not its home', () => {
    const { s, me } = bay();
    clearEvents(s.events);
    // Never built.
    expect(board(s, me, 'skiff')).toBe(false);
    own(s, 'skiff');
    // Left at a landing that is not here, and this is the home dock: it is moored home, so it boards.
    boatOf(s, 'skiff')!.at = 'dunes_beach';
    expect(board(s, me, 'skiff')).toBe(true);
    leave(s, me);
    // From the harbor beach, which is neither where it lies nor its home.
    boatOf(s, 'skiff')!.at = 'dunes_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    clearEvents(s.events);
    expect(board(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['absent']);
    // A boat whose home is another dock does not board at Port Brine unless it lies there.
    boatOf(s, 'skiff')!.home = 'gullrock_cove';
    at(s, me, HOME_DOCK_TILE.x, HOME_DOCK_TILE.y);
    clearEvents(s.events);
    expect(board(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['absent']);
  });

  it('keeps the avatar to water while aboard, and out of the tide', () => {
    const { s, me, w } = bay();
    own(s, 'skiff');
    board(s, me, 'skiff');
    const a = s.entities.comps.avatar[me]!;
    a.intent = 6 as never;
    a.full = true;
    for (let i = 0; i < 400; i++) movementSystem(s);
    const t = tile(s, me);
    // Heading west it stops at the shore, in the water.
    expect(w.solidAt(t.x, t.y)).toBe(Solid.Water);
    expect(t.x).toBeGreaterThanOrEqual(234);
    expect(a.sprinting).toBe(false);
  });

  it('sails at the tier speed and no faster', () => {
    for (const tier of BOAT_TIERS) {
      const { s, me } = bay();
      own(s, tier);
      board(s, me, tier);
      const a = s.entities.comps.avatar[me]!;
      a.intent = 2 as never;
      a.full = true;
      for (let i = 0; i < 80; i++) movementSystem(s);
      const vx = getComp(s.entities, me, 'vel')!.x;
      expect(vx).toBeLessThanOrEqual(BOATS_BALANCE[tier].topSpeed);
      expect(vx).toBeGreaterThan(BOATS_BALANCE[tier].topSpeed * 0.9);
    }
  });

  it('refuses melee, gathering, crafting and mounts aboard; allows a press at a dock to step ashore', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    board(s, me, 'skiff');
    const f = getComp(s.entities, me, 'fighter')!;
    const snap = JSON.stringify(f);
    applyAvatarCommand(s, me, { type: 'attack' });
    applyAvatarCommand(s, me, { type: 'dodge', dir: 2 as never });
    applyAvatarCommand(s, me, { type: 'companion', op: 'mount' });
    expect(JSON.stringify(f)).toBe(snap);
    expect(s.boats.aboard).toBe('skiff');
    // A press aboard opens the boat sheet, which sends the step ashore.
    clearEvents(s.events);
    applyAvatarCommand(s, me, { type: 'interact' });
    expect(s.events.list).toContainEqual(
      expect.objectContaining({ type: 'boatSheet', mode: 'aboard' }),
    );
    expect(s.boats.aboard).toBe('skiff');
    applyAvatarCommand(s, me, { type: 'boat', op: 'leave' });
    expect(s.boats.aboard).toBeNull();
    expect(tile(s, me)).toEqual(HOME_DOCK_TILE);
  });

  it('opens the boat sheet on a press at a dock, and the sheet boards', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    applyAvatarCommand(s, me, { type: 'interact' });
    expect(s.events.list).toContainEqual(
      expect.objectContaining({ type: 'boatSheet', mode: 'dock' }),
    );
    applyAvatarCommand(s, me, { type: 'boat', op: 'board', tier: 'skiff' });
    expect(s.boats.aboard).toBe('skiff');
  });

  it('opens the yard sheet in the dry dock bay, and says nothing where there is no boat to board', () => {
    const { s, me } = bay();
    at(s, me, DRY_DOCK.x + 2, DRY_DOCK.y + 2);
    applyAvatarCommand(s, me, { type: 'interact' });
    expect(s.events.list).toContainEqual(
      expect.objectContaining({ type: 'boatSheet', mode: 'yard' }),
    );
    const other = bay();
    applyAvatarCommand(other.s, other.me, { type: 'interact' });
    expect(other.s.events.list.some((e) => e.type === 'boatSheet')).toBe(false);
  });
});

describe('building and repairing', () => {
  const bayTile = { x: DRY_DOCK.x + 3, y: DRY_DOCK.y + 3 };

  it('builds a boat at the dry dock for the rank and the materials, one of each tier', () => {
    const { s, me } = bay();
    at(s, me, bayTile.x, bayTile.y);
    stock(s, me, 'skiff', 2);
    clearEvents(s.events);
    expect(build(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['rank']);
    setWood(s, me, 15);
    clearEvents(s.events);
    expect(build(s, me, 'skiff')).toBe(true);
    expect(boatOf(s, 'skiff')).toMatchObject({
      hull: 40,
      holed: false,
      home: HOME_DOCK,
      at: HOME_DOCK,
    });
    clearEvents(s.events);
    expect(build(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['owned']);
  });

  it('needs every material, and takes them', () => {
    const { s, me } = bay();
    at(s, me, bayTile.x, bayTile.y);
    setWood(s, me, 45);
    clearEvents(s.events);
    expect(build(s, me, 'cutter')).toBe(false);
    expect(refusals(s)).toEqual(['materials']);
    stock(s, me, 'cutter');
    expect(build(s, me, 'cutter')).toBe(true);
    const inv = getComp(s.entities, me, 'inventory')!;
    expect(inv.slots.filter((x) => x && x.item === 'item.rope')).toHaveLength(0);
  });

  it('builds only inside the bay', () => {
    const { s, me } = bay();
    setWood(s, me, 15);
    stock(s, me, 'skiff');
    clearEvents(s.events);
    expect(build(s, me, 'skiff')).toBe(false);
    expect(refusals(s)).toEqual(['noBay']);
  });

  it('wrecks a boat at hull 0: carried to the launch dock, stamina 0, the hold intact, not launchable until repaired', () => {
    const { s, me } = bay();
    own(s, 'sloop');
    boatOf(s, 'sloop')!.hold[0] = newStack('item.oak_plank', 5);
    const hp = getComp(s.entities, me, 'pools')!.hp;
    at(s, me, HARBOR.x, HARBOR.y);
    boatOf(s, 'sloop')!.at = 'harbor_beach';
    board(s, me, 'sloop');
    // Sail out of reach of the dock.
    at(s, me, 244, 150);
    clearEvents(s.events);
    damageHull(s, me, 30);
    expect(boatOf(s, 'sloop')!.hull).toBe(50);
    expect(s.boats.aboard).toBe('sloop');
    damageHull(s, me, 999);
    expect(boatOf(s, 'sloop')).toMatchObject({ hull: 0, holed: true, at: 'harbor_beach' });
    expect(s.boats.aboard).toBeNull();
    expect(tile(s, me)).toEqual(HARBOR);
    expect(getComp(s.entities, me, 'pools')!.sta).toBe(0);
    expect(getComp(s.entities, me, 'pools')!.hp).toBe(hp);
    expect(boatOf(s, 'sloop')!.hold[0]).toMatchObject({ item: 'item.oak_plank', qty: 5 });
    clearEvents(s.events);
    expect(board(s, me, 'sloop')).toBe(false);
    expect(refusals(s)).toEqual(['holed']);
    // Repair at the dry dock: the full hull, the hole closed, and it launches again.
    at(s, me, DRY_DOCK.x + 2, DRY_DOCK.y + 2);
    setWood(s, me, 30);
    const inv = getComp(s.entities, me, 'inventory')!;
    for (const [item, n] of BOATS_BALANCE.sloop.repair) addItem(inv, item, n);
    expect(repair(s, me, 'sloop')).toBe(true);
    expect(boatOf(s, 'sloop')).toMatchObject({ hull: 80, holed: false, at: HOME_DOCK });
    at(s, me, HOME_DOCK_TILE.x, HOME_DOCK_TILE.y);
    expect(board(s, me, 'sloop')).toBe(true);
  });

  it('never touches the avatar Health aboard', () => {
    const { s, me } = bay();
    own(s, 'skiff');
    board(s, me, 'skiff');
    const hp = getComp(s.entities, me, 'pools')!.hp;
    damageHull(s, me, 10);
    expect(getComp(s.entities, me, 'pools')!.hp).toBe(hp);
  });
});

describe('mooring', () => {
  const sailed = (): { s: SimState; me: number } => {
    const { s, me } = bay();
    own(s, 'skiff');
    boatOf(s, 'skiff')!.at = 'harbor_beach';
    at(s, me, HARBOR.x, HARBOR.y);
    return { s, me };
  };

  it('sends a boat left away from home back to its home dock', () => {
    const { s, me } = sailed();
    board(s, me, 'skiff');
    leave(s, me);
    expect(boatOf(s, 'skiff')!.at).toBe('harbor_beach');
    moorBoats(s, me);
    expect(boatOf(s, 'skiff')!.at).toBe(HOME_DOCK);
  });

  it('puts a player aboard on the home dock with the boat, able to walk away', () => {
    const { s, me } = sailed();
    board(s, me, 'skiff');
    moorBoats(s, me);
    expect(s.boats.aboard).toBeNull();
    expect(tile(s, me)).toEqual(HOME_DOCK_TILE);
    const a = s.entities.comps.avatar[me]!;
    a.intent = 6 as never;
    a.full = false;
    for (let i = 0; i < 20; i++) movementSystem(s);
    expect(tile(s, me).x).toBeLessThan(HOME_DOCK_TILE.x);
  });

  it('a save made aboard loads at the home dock with the boat', () => {
    const { s, me } = sailed();
    board(s, me, 'skiff');
    boatOf(s, 'skiff')!.hold = [];
    const back = deserializeState(serializeState(s), s.world);
    expect(back.boats.aboard).toBeNull();
    expect(back.boats.owned.skiff!.at).toBe(HOME_DOCK);
    const id = [...back.entities.alive.keys()].find(
      (i) => back.entities.alive[i] && back.entities.comps.avatar[i],
    )!;
    const p = back.entities.comps.pos[id]!;
    expect(Math.floor(p.x / 256 / 16)).toBe(HOME_DOCK_TILE.x);
    expect(Math.floor((p.y / 256 - 1) / 16)).toBe(HOME_DOCK_TILE.y);
  });

  it('a Waystone trip puts a boat away first', () => {
    const { s, me } = sailed();
    board(s, me, 'skiff');
    // The trip itself is another region's business; the boat's rule is the same wherever it runs.
    s.region = 'dawnmeadow';
    const stone = WAYSTONES['dawnmeadow']![0]!;
    s.map.waystones.push(`dawnmeadow:${stone.id}`);
    getComp(s.entities, me, 'avatar')!.coin = 5000;
    clearEvents(s.events);
    applyAvatarCommand(s, me, { type: 'travel', stone: stone.id });
    expect(s.events.list.some((e) => e.type === 'traveled')).toBe(true);
    expect(s.boats.aboard).toBeNull();
    expect(boatOf(s, 'skiff')!.at).toBe(HOME_DOCK);
  });
});

describe('the hold', () => {
  it('moves items between the bag and the hold without making or losing any', () => {
    const { s, me } = bay();
    own(s, 'sloop');
    const inv = getComp(s.entities, me, 'inventory')!;
    inv.slots.fill(null);
    inv.slots[0] = newStack('item.oak_plank', 9);
    inv.slots[1] = newStack('item.rope', 3);
    const total = (): number =>
      [...inv.slots, ...boatOf(s, 'sloop')!.hold].reduce((n, x) => n + (x ? x.qty : 0), 0);
    const before = total();
    // At the berth, standing at the home dock.
    expect(moveHold(s, me, 'sloop', 'put', 0)).toBe(true);
    expect(moveHold(s, me, 'sloop', 'put', 1)).toBe(true);
    expect(total()).toBe(before);
    expect(boatOf(s, 'sloop')!.hold.filter(Boolean)).toHaveLength(2);
    expect(moveHold(s, me, 'sloop', 'take', 0)).toBe(true);
    expect(total()).toBe(before);
  });

  it('is out of reach away from the boat, and a skiff has none', () => {
    const { s, me } = bay();
    own(s, 'sloop');
    own(s, 'skiff');
    const inv = getComp(s.entities, me, 'inventory')!;
    inv.slots[0] = newStack('item.oak_plank', 2);
    clearEvents(s.events);
    expect(moveHold(s, me, 'skiff', 'put', 0)).toBe(false);
    expect(refusals(s)).toEqual(['noHold']);
    at(s, me, HARBOR.x, HARBOR.y);
    clearEvents(s.events);
    expect(moveHold(s, me, 'sloop', 'put', 0)).toBe(false);
    expect(refusals(s)).toEqual(['absent']);
  });

  it('is full at its size', () => {
    const { s, me } = bay();
    own(s, 'sloop');
    const inv = getComp(s.entities, me, 'inventory')!;
    boatOf(s, 'sloop')!.hold.fill(newStack('item.iron_ingot', 99) as never);
    inv.slots[0] = newStack('item.oak_plank', 2);
    clearEvents(s.events);
    expect(moveHold(s, me, 'sloop', 'put', 0)).toBe(false);
    expect(refusals(s)).toEqual(['holdFull']);
  });

  it('berths at the water beside the dock', () => {
    const { s } = bay();
    expect(berthTile(s, DOCK_BY_ID[HOME_DOCK]!)).toEqual({ x: 234, y: 140 });
  });
});

describe('the save, boats', () => {
  it('schema 55 to 56 owns no boats', async () => {
    const f = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-55.json'), 'utf8'),
    ) as { plain: SavePlain };
    expect(f.plain.schema).toBe(55);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 56);
    expect(up.schema).toBe(56);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('boats');
    expect(deserializeState(up.sim).boats).toEqual({ owned: {}, aboard: null, launched: null });
    expect(CURRENT_SCHEMA).toBeGreaterThanOrEqual(56);
  });

  it('round trips the boats, and writes nothing for a player with none', () => {
    const { s } = bay();
    expect(JSON.parse(serializeState(s))).not.toHaveProperty('boats');
    own(s, 'cutter');
    boatOf(s, 'cutter')!.hull = 77;
    boatOf(s, 'cutter')!.hold[3] = newStack('item.rope', 4);
    const back = deserializeState(serializeState(s), s.world);
    expect(back.boats.owned.cutter).toMatchObject({ hull: 77, at: HOME_DOCK });
    expect(back.boats.owned.cutter!.hold[3]).toMatchObject({ item: 'item.rope', qty: 4 });
    expect(back.boats.owned.cutter!.hold).toHaveLength(20);
  });

  it('drops what a save cannot hold: an unknown dock sends the boat home, a hull is clamped', () => {
    const { s } = bay();
    own(s, 'skiff');
    const raw = JSON.parse(serializeState(s));
    raw.boats.owned.skiff.at = 'nowhere';
    raw.boats.owned.skiff.hull = 9999;
    raw.boats.owned.skiff.hold = [null, null, null];
    const back = deserializeState(JSON.stringify(raw), s.world);
    expect(back.boats.owned.skiff).toMatchObject({ at: HOME_DOCK, hull: 40 });
    expect(back.boats.owned.skiff!.hold).toHaveLength(0);
  });
});

describe('integrity, boats', () => {
  const save = (s: SimState) => plainFor(s, { playSeconds: 3600, createdAt: T0 + 3_600_000 });

  it('leaves the validator clean as items move into and out of a hold, and flags a bad hold', () => {
    const { s, me } = bay();
    own(s, 'sloop');
    s.tick = 3600 * 30;
    give(s, me, 'item.oak_log', 20, 'gather');
    give(s, me, 'item.flax_fiber', 6, 'gather');
    expect(validateSave(save(s)).reasons).toEqual([]);
    const inv = getComp(s.entities, me, 'inventory')!;
    const slotOf = (item: string): number => inv.slots.findIndex((x) => x && x.item === item);
    expect(moveHold(s, me, 'sloop', 'put', slotOf('item.oak_log'))).toBe(true);
    expect(moveHold(s, me, 'sloop', 'put', slotOf('item.flax_fiber'))).toBe(true);
    expect(validateSave(save(s)).reasons).toEqual([]);
    expect(moveHold(s, me, 'sloop', 'take', 0)).toBe(true);
    expect(validateSave(save(s)).reasons).toEqual([]);
    // The loader trims a hold to its tier's size, and the validator checks every stack in it.
    boatOf(s, 'sloop')!.hold[5] = newStack('item.rope', 9999);
    expect(validateSave(save(s)).reasons.length).toBeGreaterThan(0);
  });
});
