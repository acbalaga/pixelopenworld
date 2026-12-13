import { describe, expect, it } from 'vitest';
import { REQUESTS } from '../../src/content/requests';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState, type SimState } from '../../src/sim/state';
import { regionFog } from '../../src/sim/systems/map';
import { startRequest, turnIn } from '../../src/sim/systems/requests';
import { revealDisc } from '../../src/sim/world/fog';
import { highlightOf, mapView, type MapContext } from '../../src/ui/menu/mapModel';

/** Request marks and tappable places on the map (POW-M6-28). */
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

const QUARRY = 'request.oil_quarry';

/**
 * Takes a request. The real rule is used when its requirements are met. Some need Renown the test
 * does not care about, so then the record a taken request leaves is written directly.
 */
function accept(s: SimState, me: number, id: string): void {
  if (startRequest(s, me, REQUESTS[id]!)) return;
  s.entities.comps.journal[me]!.requests[id] = {
    state: 'active',
    solution: null,
    prog: {},
    progress: 0,
  };
}

describe('request marks', () => {
  it('every `marks` id is a named place in mapPlaces, with a name, and none is a hidden-layer place', () => {
    const named = new Set((MAP_PLACES.dawnmeadow ?? []).map((p) => p.id));
    const marked = Object.values(REQUESTS).filter((r) => r.marks !== undefined);
    expect(marked.length).toBeGreaterThanOrEqual(3);
    for (const r of marked)
      for (const id of r.marks!) {
        expect(named.has(id), `${r.id} marks ${id}`).toBe(true);
        expect(id in MAP_STRINGS.named, `${id} has a name`).toBe(true);
      }
    // Everything in mapPlaces is a settlement, farm, field, mill, barn or quarry in the open
    // world. The hidden layer is never in this file (D25, and design/08's delivery rules).
    for (const p of MAP_PLACES.dawnmeadow ?? [])
      expect(p.id).toMatch(
        /^(hearthford|reeve_field|millbrook|mill|farm_one|farm_two|millbrook_fields|barn|reedmouth|stonecrop|quarry)$/,
      );
  });

  it('a request that names no place marks nothing', () => {
    const { s, me } = game();
    accept(s, me, 'request.bread_road');
    expect(mapView(s, me, ctx).marks).toEqual([]);
  });

  it('a mark appears on accept and goes on finish or drop', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).marks).toEqual([]);
    accept(s, me, QUARRY);
    const m = mapView(s, me, ctx).marks;
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ placeId: 'quarry', name: 'The quarry', x: 195, y: 35 });
    expect(m[0]!.requests).toEqual(['Lamp oil for the quarry']);
    // Ground not uncovered: the mark is there, the place is not in the list.
    expect(mapView(s, me, ctx).places.some((p) => p.placeId === 'quarry')).toBe(false);
    // Finished.
    const j = s.entities.comps.journal[me]!;
    j.requests[QUARRY]!.state = 'ready';
    expect(turnIn(s, me, QUARRY)).toBe(true);
    expect(mapView(s, me, ctx).marks).toEqual([]);
    // Dropped (a record that is gone): nothing is marked either.
    accept(s, me, 'request.cart_wheels');
    expect(mapView(s, me, ctx).marks).toHaveLength(1);
    delete j.requests['request.cart_wheels'];
    expect(mapView(s, me, ctx).marks).toEqual([]);
  });

  it('two requests naming one place give one mark that lists both', () => {
    const { s, me } = game();
    accept(s, me, QUARRY);
    accept(s, me, 'request.cart_wheels');
    const m = mapView(s, me, ctx).marks;
    expect(m).toHaveLength(1);
    expect(m[0]!.requests).toHaveLength(2);
  });
});

describe('tappable places', () => {
  it('a found place label highlights its own tiles, and an unfound one cannot be tapped', () => {
    const { s, me } = game();
    const quarry = MAP_PLACES.dawnmeadow!.find((p) => p.id === 'quarry')!;
    // Not uncovered: it is not in the view, so there is nothing to tap.
    let v = mapView(s, me, ctx);
    expect(highlightOf(v, ctx, 'place.quarry')).toBeNull();
    // Uncovered.
    revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(quarry.x / 4), Math.floor(quarry.y / 4), 3);
    v = mapView(s, me, ctx);
    const h = highlightOf(v, ctx, 'place.quarry')!;
    expect(h).toMatchObject({
      key: 'place.quarry',
      name: 'The quarry',
      x0: quarry.x - quarry.r,
      y0: quarry.y - quarry.r,
      x1: quarry.x + quarry.r,
      y1: quarry.y + quarry.r,
      requests: [],
    });
    // A landmark or a Waystone has no area to outline.
    expect(highlightOf(v, ctx, 'landmark.mill_sails')).toBeNull();
  });

  it('the highlight lists the request that marks the place, by name', () => {
    const { s, me } = game();
    const quarry = MAP_PLACES.dawnmeadow!.find((p) => p.id === 'quarry')!;
    revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(quarry.x / 4), Math.floor(quarry.y / 4), 3);
    accept(s, me, QUARRY);
    const h = highlightOf(mapView(s, me, ctx), ctx, 'place.quarry')!;
    expect(h.requests).toEqual(['Lamp oil for the quarry']);
  });
});
