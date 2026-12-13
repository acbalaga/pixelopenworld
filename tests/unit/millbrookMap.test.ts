import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { lease } from '../../src/sim/farming';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState } from '../../src/sim/state';
import { regionFog } from '../../src/sim/systems/map';
import { revealDisc } from '../../src/sim/world/fog';
import { mapView, type MapContext } from '../../src/ui/menu/mapModel';

/** The map names the Millbrook field once it is leased (POW-M6-25). */
const ctx: MapContext = {
  region: 'dawnmeadow',
  regionName: 'Dawnmeadow',
  chunks: DAWNMEADOW.chunks,
  landmarks: DAWNMEADOW.landmarks,
  waystones: DAWNMEADOW.waystones,
};

describe('the Millbrook field on the map', () => {
  it('reads as "Millbrook fields" until the field is leased, then as the player\'s', () => {
    const s = createDemoState(5, 0, 'slice');
    s.region = 'dawnmeadow';
    s.world = { solidAt: () => 0 };
    const f = feetAt(185, 160);
    const me = createAvatar(s, f.x, f.y);
    const at = MAP_PLACES.dawnmeadow!.find((p) => p.id === 'millbrook_fields')!;
    revealDisc(regionFog(s, 'dawnmeadow'), Math.floor(at.x / 4), Math.floor(at.y / 4), 3);
    const name = (): string | undefined =>
      mapView(s, me, ctx).places.find((p) => p.key === 'place.millbrook_fields')?.name;
    expect(name()).toBe('Millbrook fields');
    s.entities.comps.skills[me]!.points['skill.farming'] = F.millbrook.minFarming;
    earnCoin(s, me, 500, 'seed');
    expect(lease(s, me, 1, 1, 'millbrook')).toBe(true);
    expect(name()).toBe('Your Millbrook field');
    // The lease runs out: it goes back, and nothing is taken.
    s.worldTick += 10 * 7 * 24 * 60 * 1800;
    expect(name()).toBe('Millbrook fields');
  });
});
