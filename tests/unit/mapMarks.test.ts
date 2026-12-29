import { DUNGEON_NAMES } from '../../src/content/chat/names';
import { describe, expect, it } from 'vitest';
import { REQUESTS } from '../support/content';
import { MAP_STRINGS } from '../../src/content/strings/map';
import { MAP_PLACES } from '../../src/content/world/mapPlaces';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import type { RegionSpec } from '../../src/content/world/regions/types';
import { SR_DUNGEON_MOUTHS } from '../../src/content/world/dungeons/saltreach';
import { srMouthPortal } from '../../src/content/world/dungeons/saltreachMinis';
import { WW_DUNGEON_MOUTHS } from '../../src/content/world/dungeons/whisperwood';
import { wwMouthPortal } from '../../src/content/world/dungeons/whisperwoodMinis';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give } from '../../src/sim/items';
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

/** Its text names the quarry. With no baked grounds in `ctx`, the named place is where it points. */
const QUARRY = 'request.cart_wheels';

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
  /**
   * What each region's list may hold: settlements, farms, islands, open ground and doors that
   * somebody names. The hidden layer is never in it (D25, and design/08's delivery rules), and nor
   * is anything a request asks the player to find.
   */
  const OPEN_PLACES: Record<string, string> = {
    dawnmeadow:
      'hearthford reeve_field millbrook mill farm_one farm_two millbrook_fields barn reedmouth stonecrop quarry wood_road',
    whisperwood:
      'mossgate root_walk barkhollow glimmerpool wardens_lodge sinks wending spinners_deep old_watchtower wood_road',
    saltreach:
      'port_brine long_pier brinefield gullrock causeway lampwick twins wreck_isle gannet_rock harbor_cellar rope_loft customs_house',
    ironvale: 'anvil_rest copperbottom cinderwell oathhold quarry_cut',
    sunken_mire:
      'stiltwater lowlight peatcut halfway_house weir duckwalk straight_ruins quaking_bog last_posts',
    frostspine:
      'highhearth snowline base_camp bell_court pilgrims_way lantern_road high_pasture glacier avalanche_valley broken_crags snowfields the_white summit',
    glass_desert:
      'south_well west_well old_gate_well lantern_steps saltcamp map_hall mirror_stair burning_glass drovers_line red_canyons salt_pan buried_city glass_flats shade_cliffs',
    crown:
      'cold_forge first_camp woodwards_lodge lightning_house west_gate east_gate palace the_keep storm_rim hanging_terraces crownwood outer_courts lower_streets the_drift',
  };
  const SPECS: Record<string, RegionSpec> = {
    dawnmeadow: DAWNMEADOW,
    whisperwood: WHISPERWOOD,
    saltreach: SALTREACH,
  };
  const marked = Object.values(REQUESTS).filter((r) => r.marks !== undefined);

  it('every `marks` id is a place or a landmark of a region, with a name', () => {
    expect(marked.length).toBeGreaterThanOrEqual(30);
    // Its own region's, or, since the regions join (POW-M8-10), another's: a trade run that ends at
    // Port Brine marks the port, which shows on Saltreach's map.
    const places = Object.values(MAP_PLACES).flatMap((list) => list.map((p) => p.id));
    const landmarks = Object.values(SPECS).flatMap((sp) => sp!.landmarks.map((l) => l.id));
    for (const r of marked) {
      expect(r.marks!.length).toBeGreaterThan(0);
      for (const id of r.marks!) {
        // A dungeon is marked at its way in (POW-M9-30).
        if (id.startsWith('dungeon.')) {
          expect(DUNGEON_NAMES[id], `${r.id} marks ${id}`).toBeDefined();
          continue;
        }
        expect([...places, ...landmarks], `${r.id} marks ${id}`).toContain(id);
        expect(id in MAP_STRINGS.named || id in MAP_STRINGS.landmarks, `${id} has a name`).toBe(
          true,
        );
      }
    }
  });

  it('the named places are the open ones, each with a name, on the surface', () => {
    expect(Object.keys(MAP_PLACES).sort()).toEqual(Object.keys(OPEN_PLACES).sort());
    for (const [region, list] of Object.entries(MAP_PLACES)) {
      expect(list.map((p) => p.id)).toEqual(OPEN_PLACES[region]!.split(' '));
      for (const p of list) {
        expect(p.id in MAP_STRINGS.named, `${p.id} has a name`).toBe(true);
        expect(p.x - p.r).toBeGreaterThanOrEqual(0);
        expect(p.x + p.r).toBeLessThan(384);
        expect(p.y - p.r).toBeGreaterThanOrEqual(0);
        expect(p.y + p.r).toBeLessThan(384);
      }
    }
  });

  it('a place mark stands on what it names', () => {
    const near = (region: string, id: string, at: { x: number; y: number }): void => {
      const p = MAP_PLACES[region]!.find((q) => q.id === id)!;
      expect(Math.max(Math.abs(p.x - at.x), Math.abs(p.y - at.y)), id).toBeLessThanOrEqual(p.r);
    };
    for (const [id, n] of [
      ['harbor_cellar', 'sm1'],
      ['rope_loft', 'sm2'],
      ['customs_house', 'sm9'],
      ['gannet_rock', 'sm8'],
    ] as const)
      near('saltreach', id, srMouthPortal(n));
    near('saltreach', 'wreck_isle', SR_DUNGEON_MOUTHS.merrow);
    near('saltreach', 'lampwick', SR_DUNGEON_MOUTHS.tidewell);
    near('whisperwood', 'old_watchtower', wwMouthPortal('wm3'));
    near('whisperwood', 'barkhollow', wwMouthPortal('wm2'));
    near('whisperwood', 'mossgate', wwMouthPortal('wm1'));
    near('whisperwood', 'wending', WW_DUNGEON_MOUTHS.wending);
    near('whisperwood', 'spinners_deep', WW_DUNGEON_MOUTHS.spinners);
    for (const w of [...WHISPERWOOD.waystones, ...SALTREACH.waystones]) {
      const region = WHISPERWOOD.waystones.includes(w) ? 'whisperwood' : 'saltreach';
      if (MAP_PLACES[region]!.some((p) => p.id === w.id)) near(region, w.id, w);
    }
  });

  it('a request that sends the player to find something marks nothing', () => {
    for (const key of ['yew_find', 'yew_stave', 'road_map', 'road_marks', 'road_end'])
      expect(REQUESTS[`request.${key}`]!.marks, key).toBeUndefined();
    for (const key of ['shanty_pool', 'ww_lost_fawn', 'sr_signal_log'])
      expect(REQUESTS[`request.${key}`]!.marks, key).toBeUndefined();
  });

  it('a request may mark a landmark, which has its name already', () => {
    const { s, me } = game();
    s.region = 'whisperwood';
    accept(s, me, 'request.ww_ring_readings');
    const m = mapView(s, me, {
      region: 'whisperwood',
      regionName: 'Whisperwood',
      chunks: WHISPERWOOD.chunks,
      landmarks: WHISPERWOOD.landmarks,
      waystones: WHISPERWOOD.waystones,
    }).marks;
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ placeId: 'fog_ring', name: 'The Fog Ring' });
    // It is on Whisperwood's map and no other.
    expect(mapView(s, me, ctx).marks).toEqual([]);
  });

  it('a request that names no place marks where its next step is (POW-M8-30)', () => {
    const { s, me } = game();
    accept(s, me, 'request.bread_road');
    // Where to get the bread, then, with it in the bag, who it is for (POW-M8-31).
    expect(mapView(s, me, ctx).marks).toMatchObject([
      { placeId: 'buy.item.dish_bread', name: 'Brin sells Bread' },
    ]);
    give(s, me, 'item.dish_bread', 5, 'start');
    expect(mapView(s, me, ctx).marks).toMatchObject([{ placeId: 'npc.cook', name: 'Hesper' }]);
  });

  it('a mark appears on accept and goes on finish or drop', () => {
    const { s, me } = game();
    expect(mapView(s, me, ctx).marks).toEqual([]);
    accept(s, me, QUARRY);
    const m = mapView(s, me, ctx).marks;
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ placeId: 'quarry', name: 'The quarry', x: 195, y: 35 });
    expect(m[0]!.requests).toEqual(['Cart wheels']);
    // Ground not uncovered: the mark is there, the place is not in the list.
    expect(mapView(s, me, ctx).places.some((p) => p.placeId === 'quarry')).toBe(false);
    // Finished.
    const j = s.entities.comps.journal[me]!;
    j.requests[QUARRY]!.state = 'ready';
    expect(turnIn(s, me, QUARRY)).toBe(true);
    expect(mapView(s, me, ctx).marks).toEqual([]);
    // Dropped (a record that is gone): nothing is marked either.
    accept(s, me, 'request.oil_quarry');
    expect(mapView(s, me, ctx).marks).toHaveLength(1);
    delete j.requests['request.oil_quarry'];
    expect(mapView(s, me, ctx).marks).toEqual([]);
  });

  it('two requests that go to one place give one mark that lists both', () => {
    const { s, me } = game();
    accept(s, me, QUARRY);
    accept(s, me, 'request.oil_quarry');
    // Both sets of goods are in the bag, and both go to the foreman.
    give(s, me, 'item.cart_wheel', 2, 'start');
    give(s, me, 'item.lantern_oil', 3, 'start');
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
    expect(h.requests).toEqual(['Cart wheels']);
  });
});
