import { describe, expect, it } from 'vitest';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { addNote, hearRumor, regionFog } from '../../src/sim/systems/map';
import { revealDisc } from '../../src/sim/world/fog';
import { acrossCost, travelTo } from '../../src/sim/systems/waystones';
import { highlightOf, mapView, type MapContext } from '../../src/ui/menu/mapModel';

const ctx: MapContext = {
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  chunks: DAWNMEADOW.chunks,
  landmarks: DAWNMEADOW.landmarks,
  waystones: DAWNMEADOW.waystones,
};

function game(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.region = 'dawnmeadow';
  s.world = { solidAt: () => 0 };
  const f = feetAt(185, 160);
  return { s, me: createAvatar(s, f.x, f.y) };
}

const reveal = (s: SimState, tx: number, ty: number, r = 3): number =>
  revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(tx / 4), Math.floor(ty / 4), r);

describe('map model: Waystones', () => {
  it('lists attuned stones with whether travel is possible', () => {
    const { s, me } = game();
    s.tick = 10_000;
    earnCoin(s, me, 100, 'seed');
    expect(mapView(s, me, ctx).stones).toEqual([]);
    s.map.waystones.push('dawnmeadow:hearthford', 'dawnmeadow:millbrook');
    const v = mapView(s, me, ctx).stones;
    expect(v.map((x) => x.id)).toEqual(['hearthford', 'millbrook']);
    expect(v[0]).toMatchObject({ name: 'Hearthford Waystone', attuned: true });
    expect(v[0]!.block).toBeNull();
    // Moved next to Hearthford's stone, travel there reads as already here.
    s.entities.comps.pos[me] = feetAt(185, 190);
    expect(mapView(s, me, ctx).stones[0]!.block).toBe('here');
    expect(v[1]!.block).toBeNull();
    s.entities.comps.fighter[me]!.state = 'attack';
    expect(mapView(s, me, ctx).stones[1]!.block).toBe('combat');
  });

  it('charges coin for the trip by distance, and refuses without it', () => {
    const { s, me } = game();
    s.tick = 10_000;
    s.map.waystones.push('dawnmeadow:hearthford', 'dawnmeadow:millbrook');
    // The avatar has no coin: Millbrook is far, so the trip is refused for coin.
    const broke = mapView(s, me, ctx).stones;
    expect(broke[1]!.cost).toBeGreaterThan(2);
    expect(broke[1]!.block).toBe('coin');
    earnCoin(s, me, broke[1]!.cost, 'seed');
    const paid = mapView(s, me, ctx).stones;
    expect(paid[1]!.block).toBeNull();
    // Travel takes the fee, and a nearer stone costs less than a farther one.
    const before = s.entities.comps.avatar[me]!.coin;
    expect(travelTo(s, me, 'millbrook')).toBe(true);
    expect(s.entities.comps.avatar[me]!.coin).toBe(before - broke[1]!.cost);
    expect(s.ledger.coinSpent.travel).toBe(broke[1]!.cost);
  });

  it('lists stones attuned in other regions after this one, as crossings (POW-M8-10)', () => {
    const { s, me } = game();
    s.tick = 10_000;
    s.map.waystones.push('dawnmeadow:hearthford', 'whisperwood:mossgate');
    const v = mapView(s, me, ctx).stones;
    expect(v.map((x) => x.id)).toEqual(['hearthford', 'mossgate']);
    expect(v[1]).toMatchObject({
      region: 'whisperwood',
      regionName: 'Whisperwood',
      cost: acrossCost(),
      block: 'coin',
    });
    earnCoin(s, me, acrossCost(), 'seed');
    expect(mapView(s, me, ctx).stones[1]!.block).toBeNull();
  });
});

describe('map model', () => {
  it('shows nothing marked on a fresh map', () => {
    const { s, me } = game();
    const v = mapView(s, me, ctx);
    expect(v.places).toEqual([]);
    expect(v.percent).toBe(0);
    expect(v.player).toEqual({ x: 185, y: 160 });
  });

  it('shows a landmark only once its ground is uncovered', () => {
    const { s, me } = game();
    reveal(s, 185, 166);
    expect(mapView(s, me, ctx).places.map((p) => p.key)).toEqual(['landmark.bell_tower']);
    expect(mapView(s, me, ctx).percent).toBeGreaterThan(0);
  });

  it('shows a Waystone only once it is seen', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).places.some((p) => p.kind === 'waystone')).toBe(false);
    const w = DAWNMEADOW.waystones[1]!;
    reveal(s, w.x, w.y);
    expect(mapView(s, me, ctx).places.map((p) => p.key)).toContain(`waystone.${w.id}`);
  });

  it('draws a rumor off the true spot, and drops it when the real place is found', () => {
    const { s, me } = game();
    hearRumor(s, me, 'rumor.quarry_crane');
    const before = mapView(s, me, ctx).places;
    expect(before).toHaveLength(1);
    expect(before[0]).toMatchObject({ kind: 'rumor' });
    expect([before[0]!.x, before[0]!.y]).not.toEqual([184, 37]);
    reveal(s, 184, 37);
    const after = mapView(s, me, ctx).places.map((p) => p.key);
    expect(after).not.toContain('rumor.quarry_crane');
    expect(after).toContain('landmark.quarry_crane');
  });

  it('keeps a rumor to its own region', () => {
    const { s, me } = game();
    hearRumor(s, me, 'rumor.mill_sails');
    expect(mapView(s, me, { ...ctx, region: 'whisperwood' }).places).toEqual([]);
  });

  it('never marks a wake point', () => {
    const { s, me } = game();
    for (const w of DAWNMEADOW.wakePoints) reveal(s, w.x, w.y, 6);
    for (const p of mapView(s, me, ctx).places) {
      for (const w of DAWNMEADOW.wakePoints) expect(p.key).not.toContain(w.id);
    }
  });

  it('shows a note only on the map of the region it was left in (POW-M8-10)', () => {
    const { s, me } = game();
    s.region = 'saltreach';
    addNote(s, 10, 10, 'Bell buoy');
    expect(mapView(s, me, ctx).notes).toEqual([]);
    expect(mapView(s, me, { ...ctx, region: 'saltreach' }).notes.map((n) => n.text)).toEqual([
      'Bell buoy',
    ]);
  });

  it('marks the homestead land once Edda offers its deed, uncovered or not (POW-M8-10)', () => {
    const { s, me } = game();
    const land = (): string[] =>
      mapView(s, me, ctx)
        .places.filter((p) => p.placeId === 'homestead')
        .map((p) => p.name);
    expect(land()).toEqual([]);
    s.entities.comps.journal[me]!.flags.push('cleared:boss.hedge_warden');
    expect(land()).toEqual(['Homestead land']);
    s.homestead.deed = true;
    expect(land()).toEqual(['Your homestead']);
    // Tapping it outlines the whole square.
    const v = mapView(s, me, ctx);
    const h = highlightOf(v, ctx, 'place.homestead')!;
    expect([h.x0, h.y0, h.x1, h.y1]).toEqual([282, 154, 346, 218]);
    // It is Dawnmeadow's.
    expect(
      mapView(s, me, { ...ctx, region: 'whisperwood' }).places.map((p) => p.placeId),
    ).not.toContain('homestead');
  });

  it('lists notes', () => {
    const { s, me } = game();
    addNote(s, 4, 5, 'camp');
    expect(mapView(s, me, ctx).notes).toEqual([{ id: 1, x: 4, y: 5, text: 'camp' }]);
  });
});

describe('map model: named places', () => {
  it('marks Millbrook and its mill, farms and barn once their ground is uncovered', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).places.map((p) => p.key)).toEqual([]);
    reveal(s, 278, 112);
    reveal(s, 293, 99);
    const keys = mapView(s, me, ctx).places.map((p) => p.key);
    expect(keys).toContain('place.mill');
    expect(keys).toContain('place.farm_one');
    expect(keys).not.toContain('place.quarry');
  });
});
