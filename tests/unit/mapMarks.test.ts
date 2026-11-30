import { describe, expect, it } from 'vitest';
import { REQUESTS } from '../../src/content/requests';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState, type SimState } from '../../src/sim/state';
import { regionFog } from '../../src/sim/systems/map';
import { revealDisc } from '../../src/sim/world/fog';
import {
  mapView,
  markedPlaces,
  requestMarkTiles,
  type MapContext,
} from '../../src/ui/menu/mapModel';

/** Request marks and tappable places on the map (POW-M6-28). */
const ctx: MapContext = {
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  chunks: DAWNMEADOW.chunks,
  landmarks: DAWNMEADOW.landmarks,
  waystones: DAWNMEADOW.waystones,
};

function game(): { s: SimState; me: number } {
  const s = createDemoState(5, 0);
  s.region = 'dawnmeadow';
  s.world = { solidAt: () => 0 };
  const f = feetAt(185, 160);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const setState = (s: SimState, me: number, id: string, state: string): void => {
  const j = s.entities.comps.journal[me]!;
  if (state === 'none') delete j.requests[id];
  else j.requests[id] = { state, solution: null, prog: {}, progress: 0 } as never;
};
const MILL = 'request.mill_gears';

describe('request marks', () => {
  it('every marks id exists in mapPlaces.ts, has a name, and none is a hidden-layer place', () => {
    const all = Object.values(MAP_PLACES).flat();
    let n = 0;
    for (const def of Object.values(REQUESTS))
      for (const id of def.marks ?? []) {
        n++;
        const place = all.find((p) => p.id === id);
        expect(place, `${def.id} marks ${id}`).toBeDefined();
        expect(place!.hidden, `${id} is hidden`).not.toBe(true);
        expect(id in MAP_STRINGS.named, `${id} has a name`).toBe(true);
      }
    expect(n).toBeGreaterThan(0);
    for (const p of all) expect(p.r, p.id).toBeGreaterThan(0);
  });

  it('a mark appears on accept, shows on ground not uncovered, and goes on finish or drop', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).places.some((p) => p.kind === 'request')).toBe(false);
    setState(s, me, MILL, 'active');
    const v = mapView(s, me, ctx);
    const mark = v.places.find((p) => p.kind === 'request')!;
    // Nothing of the map is uncovered, and the mark is still at the label position.
    expect(v.revealed).toBe(0);
    expect(mark).toMatchObject({ key: 'mark.mill', x: 278, y: 112 });
    expect(mark.requests).toEqual(['Mill: new gears']);
    expect(requestMarkTiles(s, me, 'dawnmeadow')).toEqual([{ x: 278, y: 112 }]);
    setState(s, me, MILL, 'ready');
    expect(markedPlaces(s, me).has('mill')).toBe(true);
    setState(s, me, MILL, 'done');
    expect(mapView(s, me, ctx).places.some((p) => p.kind === 'request')).toBe(false);
    setState(s, me, MILL, 'active');
    setState(s, me, MILL, 'none');
    expect(mapView(s, me, ctx).places.some((p) => p.kind === 'request')).toBe(false);
  });

  it('requests that name no place mark nothing', () => {
    const { s, me } = game();
    const plain = Object.values(REQUESTS).find((r) => !r.marks && r.kind === 'authored')!;
    setState(s, me, plain.id, 'active');
    expect(mapView(s, me, ctx).places.some((p) => p.kind === 'request')).toBe(false);
  });
});

describe('tappable places', () => {
  const mill = MAP_PLACES.dawnmeadow!.find((p) => p.id === 'mill')!;

  it('an unfound place has no label to tap, a found one carries its area', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).places.some((p) => p.key === 'place.mill')).toBe(false);
    revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(mill.x / 4), Math.floor(mill.y / 4), 3);
    const found = mapView(s, me, ctx).places.find((p) => p.key === 'place.mill')!;
    expect(found.area).toEqual({ r: mill.r });
  });

  it('a found place lists the accepted request that marks it, by name', () => {
    const { s, me } = game();
    revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(mill.x / 4), Math.floor(mill.y / 4), 3);
    setState(s, me, MILL, 'active');
    const found = mapView(s, me, ctx).places.find((p) => p.key === 'place.mill')!;
    expect(found.requests).toEqual(['Mill: new gears']);
  });
});
