import { describe, expect, it } from 'vitest';
import { WAYSTONES } from '../../src/content/world/waystones';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { placeOf, crossRegion } from '../../src/sim/regionCross';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { fixturesSystem, spawnFixture } from '../../src/sim/systems/fixtures';
import { acrossBlock, acrossCost, travelAcross } from '../../src/sim/systems/waystones';
import { chunkKeyOfTile, objectKey } from '../../src/sim/world/deltas';
import { HOMESTEAD_REGION } from '../../src/sim/homestead';
import { DOCK_BY_ID, DOCKS, HOME_DOCK, SEA_CROSSING } from '../../src/content/boats';
import { Terrain } from '../../src/content/world/tileset';
import { newBoat } from '../../src/sim/boatState';
import { board } from '../../src/sim/boats';
import { seaSystem } from '../../src/sim/sea';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import '../support/content';

/** Crossing between regions (POW-M8-10 part A): the move itself, the crossings and Waystone trips. */

function rig(region = 'dawnmeadow'): { s: SimState; me: number } {
  const s = createDemoState(3, 0, region);
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  return { s, me };
}
const tileOf = (s: SimState, id: number) => {
  const p = getComp(s.entities, id, 'pos')!;
  return { x: Math.floor(p.x / 256 / 16), y: Math.floor((p.y / 256 - 1) / 16) };
};

describe('crossRegion', () => {
  it('keeps what the player changed in each region apart, and brings it back on return', () => {
    const { s, me } = rig();
    // A chest opened by the road: its delta is what keeps it open.
    const chest = spawnFixture(s, 'fixture.cross_coast_dawnmeadow', 30, 30);
    void chest;
    const key = chunkKeyOfTile(10, 10);
    s.deltas[key] = {
      objects: { [objectKey('fixture.chest_x', 10, 10)]: { fixture: { open: true } } },
    };
    crossRegion(s, 'saltreach', { x: 4, y: 176 });
    expect(placeOf(s)).toBe('saltreach');
    expect(s.region).toBe('saltreach');
    expect(s.deltas).toEqual({});
    expect(s.elsewhere?.dawnmeadow?.[key]).toBeDefined();
    expect(tileOf(s, me)).toEqual({ x: 4, y: 176 });
    expect(getComp(s.entities, me, 'avatar')!.respawn).toEqual(getComp(s.entities, me, 'pos'));
    // The road's fixtures went with Dawnmeadow.
    expect(s.entities.comps.fixture.some((f, i) => f && s.entities.alive[i])).toBe(false);
    s.deltas['0,0'] = {
      objects: { [objectKey('fixture.chest_y', 1, 1)]: { fixture: { open: true } } },
    };
    crossRegion(s, 'dawnmeadow', { x: 380, y: 250 });
    expect(placeOf(s)).toBe('dawnmeadow');
    expect(s.deltas[key]).toBeDefined();
    expect(s.elsewhere?.saltreach?.['0,0']).toBeDefined();
    expect(s.elsewhere?.dawnmeadow).toBeUndefined();
  });

  it('is saved: the region and the deltas set aside survive a round trip', () => {
    const { s } = rig();
    expect(serializeState(s)).not.toMatch(/"place"|"elsewhere"/);
    expect(s.visited).toBeUndefined();
    s.deltas['1,1'] = { objects: { a: { fixture: { open: true } } } };
    crossRegion(s, 'whisperwood', { x: 346, y: 112 });
    const back = deserializeState(serializeState(s));
    expect(placeOf(back)).toBe('whisperwood');
    expect(back.elsewhere?.dawnmeadow?.['1,1']).toBeDefined();
    // The game sets the region it boots into from the save.
    back.region = placeOf(back);
    // Home again, with nothing changed in Whisperwood: nothing extra is written.
    crossRegion(back, 'dawnmeadow', { x: 10, y: 155 });
    expect(back.deltas['1,1']).toBeDefined();
    expect(serializeState(back)).not.toMatch(/"place"|"elsewhere"/);
    expect(placeOf(deserializeState(serializeState(back)))).toBe('dawnmeadow');
    // It has crossed, so the save remembers where: every region's content loads for it.
    expect(deserializeState(serializeState(back)).visited).toEqual(['whisperwood']);
  });

  it('puts up no homestead outside its region', () => {
    expect(HOMESTEAD_REGION).toBe('dawnmeadow');
  });
});

describe('crossings', () => {
  it('ask once to move the world when walked onto', () => {
    const { s, me } = rig();
    spawnFixture(s, 'fixture.cross_coast_dawnmeadow', 20, 20);
    s.events.list.length = 0;
    fixturesSystem(s);
    const ev = s.events.list.filter((e) => e.type === 'regionCross');
    expect(ev).toEqual([{ type: 'regionCross', who: me, region: 'saltreach', x: 4, y: 176 }]);
    expect(s.crossing).toEqual({ region: 'saltreach', x: 4, y: 176 });
    s.events.list.length = 0;
    fixturesSystem(s);
    expect(s.events.list.filter((e) => e.type === 'regionCross')).toEqual([]);
  });

  it('a closed one (the Wyrmstair top before Old Coil) stays shut', () => {
    const { s, me } = rig('saltreach');
    spawnFixture(s, 'fixture.cross_wyrmstair_saltreach', 20, 20);
    s.events.list.length = 0;
    fixturesSystem(s);
    expect(s.events.list.some((e) => e.type === 'regionCross')).toBe(false);
    getComp(s.entities, me, 'journal')!.flags.push('cleared:boss.old_coil');
    fixturesSystem(s);
    expect(s.events.list.some((e) => e.type === 'regionCross')).toBe(true);
  });
});

describe('Waystones across regions', () => {
  it('go to an attuned stone in another region for one region of road', () => {
    const { s, me } = rig();
    const a = getComp(s.entities, me, 'avatar')!;
    a.coin = 100;
    const stone = WAYSTONES.whisperwood!.find((w) => w.id === 'mossgate')!;
    expect(acrossBlock(s, me, 'whisperwood', 'mossgate')).toBe('unattuned');
    s.map.waystones.push('whisperwood:mossgate');
    expect(acrossBlock(s, me, 'whisperwood', 'mossgate')).toBeNull();
    s.events.list.length = 0;
    expect(travelAcross(s, me, 'whisperwood', 'mossgate')).toBe(true);
    expect(a.coin).toBe(100 - acrossCost());
    expect(s.events.list.find((e) => e.type === 'regionCross')).toMatchObject({
      region: 'whisperwood',
      x: stone.x,
      y: stone.y + 1,
    });
    // A second ask while the first is under way does nothing.
    expect(travelAcross(s, me, 'whisperwood', 'mossgate')).toBe(false);
  });

  it('cost what a trip across one region costs, and need the coin', () => {
    const { s, me } = rig();
    s.map.waystones.push('saltreach:harbor_square');
    getComp(s.entities, me, 'avatar')!.coin = acrossCost() - 1;
    expect(acrossBlock(s, me, 'saltreach', 'harbor_square')).toBe('coin');
    expect(acrossCost()).toBe(28);
  });
});

describe('the sea way to Driftwood Cove', () => {
  /** A Saltreach state aboard a skiff at tile (x, y) on an all-sea map. */
  function aboard(x: number, y: number) {
    const s = createDemoState(11, 0, 'saltreach');
    const w = new TileWorld();
    for (let cy = 7; cy <= 9; cy++)
      for (let cx = 0; cx <= 1; cx++) {
        const c = createChunk(cx, cy);
        c.collision.fill(Solid.Water);
        c.ground.fill(Terrain.Sea);
        w.set(c);
      }
    s.world = w;
    const f = feetAt(x, y);
    const me = createAvatar(s, f.x, f.y);
    s.boats.owned.skiff = newBoat('skiff');
    s.boats.aboard = 'skiff';
    s.boats.launched = HOME_DOCK;
    return { s, me };
  }

  it('sailing out past the west sea edge crosses to the cove, and the boat lies there', () => {
    const { s, me } = aboard(4, 280);
    seaSystem(s);
    expect(s.events.list.some((e) => e.type === 'regionCross')).toBe(false);
    const p = getComp(s.entities, me, 'pos')!;
    p.x = (SEA_CROSSING.edgeX * 16 + 8) * 256;
    seaSystem(s);
    const cove = DOCK_BY_ID[SEA_CROSSING.to]!;
    const ev = s.events.list.find((e) => e.type === 'regionCross');
    expect(ev).toMatchObject({ region: 'whisperwood', x: cove.x, y: cove.y });
    crossRegion(s, 'whisperwood', cove, s.crossing!.boat);
    expect(s.boats.aboard).toBeNull();
    expect(s.boats.owned.skiff!.at).toBe('driftwood_cove');
    expect(tileOf(s, me)).toEqual({ x: cove.x, y: cove.y });
  });

  it('boarding at the cove sails back to Saltreach, to the dunes beach', () => {
    const cove = DOCK_BY_ID[SEA_CROSSING.to]!;
    const { s, me } = rig('whisperwood');
    s.boats.owned.skiff = { ...newBoat('skiff'), at: cove.id };
    const p = getComp(s.entities, me, 'pos')!;
    p.x = (cove.x * 16 + 8) * 256;
    p.y = (cove.y * 16 + 14) * 256;
    s.events.list.length = 0;
    expect(board(s, me, 'skiff')).toBe(true);
    const back = DOCK_BY_ID[SEA_CROSSING.back]!;
    expect(s.events.list.find((e) => e.type === 'regionCross')).toMatchObject({
      region: 'saltreach',
      x: back.x,
      y: back.y,
    });
    crossRegion(s, 'saltreach', back, s.crossing!.boat);
    expect(s.boats.owned.skiff!.at).toBe(back.id);
  });

  it('the cove is a landing on the jetty, with the sea a tile away', () => {
    const cove = DOCK_BY_ID[SEA_CROSSING.to]!;
    expect(cove.region).toBe('whisperwood');
    expect(DOCKS.filter((d) => d.region === 'whisperwood')).toEqual([cove]);
  });
});
