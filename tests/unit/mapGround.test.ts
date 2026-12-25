import { describe, expect, it } from 'vitest';
import { MAP_BALANCE } from '../../src/content/balance/map';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { builtDungeonsOf } from '../../src/content/world/dungeons/registry';
import { inMirage } from '../../src/content/world/camps';
import { WORLD_INTERIORS } from '../../src/content/world/interiors';
import { mineRoomsOf } from '../../src/content/world/mines/registry';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { revealBlock, blockOf, type Fog } from '../../src/sim/world/fog';
import { groundSheet, landEnd, mapMask, mouthOf } from '../../src/ui/menu/mapGround';
import { awayFrom } from '../../src/ui/menu/mapTags';

/** Dungeon areas stay off the map unless Whole map is on (POW-M8-31, owner playtest 2026-12-24). */
const REGIONS = ['dawnmeadow', 'whisperwood', 'saltreach', 'ironvale', 'sunken_mire'];
const n = MAP_BALANCE.cellTiles;
const mid = (r: { x0: number; y0: number; x1: number; y1: number }) => ({
  x: Math.floor((r.x0 + r.x1) / 2),
  y: Math.floor((r.y0 + r.y1) / 2),
});

describe('what part of a region the map shows', () => {
  it('above ground: every way in and named place, and no room of any dungeon, mine or house', () => {
    for (const region of REGIONS) {
      const mask = mapMask(region, null)!;
      const shows = (t: { x: number; y: number }): boolean => mask(t.x / n, t.y / n);
      for (const p of MAP_PLACES[region] ?? []) expect(shows(p), p.id).toBe(true);
      for (const d of builtDungeonsOf(region)) {
        expect(shows(d.spec.mouth.at), d.def.id).toBe(true);
        for (const r of d.rooms()) expect(shows(mid(r)), r.id).toBe(false);
      }
      for (const r of mineRoomsOf(region)) expect(shows(mid(r)), r.id).toBe(false);
    }
    for (const i of WORLD_INTERIORS)
      for (const r of i.rooms()) expect(mapMask(i.region, null)!(r.x0 / n, r.y0 / n)).toBe(false);
    for (const p of [...DAWNMEADOW.landmarks, ...DAWNMEADOW.waystones])
      expect(p.y, p.id).toBeLessThan(landEnd('dawnmeadow'));
  });

  it('whole map: the dungeon areas too, with mine levels left to their own sheets', () => {
    expect(mapMask('dawnmeadow', null, true)).toBeUndefined();
    const mask = mapMask('ironvale', null, true)!;
    const d = mid(builtDungeonsOf('ironvale')[0]!.rooms()[0]!);
    const m = mid(mineRoomsOf('ironvale')[0]!);
    expect([mask(d.x / n, d.y / n), mask(m.x / n, m.y / n)]).toEqual([true, false]);
  });

  it('in a dungeon: a sheet of the rooms entered, never an empty map', () => {
    const d = builtDungeonsOf('dawnmeadow')[0]!;
    const [a, b] = d.rooms();
    const fog: Fog = {};
    const at = mid(b!);
    expect(groundSheet('dawnmeadow', fog, at.x, at.y)!.rooms.map((r) => r.id)).toEqual([b!.id]);
    revealBlock(fog, blockOf(mid(a!).x), blockOf(mid(a!).y));
    const sheet = groundSheet('dawnmeadow', fog, at.x, at.y)!;
    expect(sheet.rooms.map((r) => r.id)).toEqual([a!.id, b!.id]);
    const mask = mapMask('dawnmeadow', sheet)!;
    expect(mask(at.x / n, at.y / n)).toBe(true);
    expect(mask(10, 10)).toBe(false);
    // Another dungeon's rooms are not on it, even when they are uncovered.
    const other = mid(builtDungeonsOf('dawnmeadow')[1]!.rooms()[0]!);
    expect(mask(other.x / n, other.y / n)).toBe(false);
  });

  it('every room of every dungeon has a sheet that holds it, and a door on the land', () => {
    for (const region of REGIONS)
      for (const d of builtDungeonsOf(region))
        for (const r of d.rooms()) {
          const t = mid(r);
          expect(groundSheet(region, {}, t.x, t.y)!.rooms.some((x) => x.id === r.id)).toBe(true);
          expect(mouthOf(region, t.x, t.y)).toEqual({ x: d.spec.mouth.at.x, y: d.spec.mouth.at.y });
        }
  });

  it('in a house: the land, with the player at its door', () => {
    for (const i of WORLD_INTERIORS) {
      const t = mid(i.rooms()[0]!);
      expect(groundSheet(i.region, {}, t.x, t.y), i.id).toBeNull();
      const door = mouthOf(i.region, t.x, t.y)!;
      // The wagon's door is in the caravan city, on ground of its own.
      if (i.region === 'dawnmeadow') expect(door.y, i.id).toBeLessThan(landEnd('dawnmeadow'));
      else expect(inMirage(i.region, door.x, door.y)).toBe(true);
      // How far to a place on the land counts from the door.
      const v = { region: i.region, player: t, outside: door };
      expect(awayFrom(v, { x: 192, y: 192 })).toEqual(door);
      expect(awayFrom(v, t)).toEqual(t);
    }
    expect(mouthOf('dawnmeadow', 192, 192)).toBeNull();
  });
});
