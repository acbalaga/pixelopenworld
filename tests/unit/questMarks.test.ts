import { onLand } from '../../src/content/world/camps';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INDEX_REGIONS, indexed } from '../../src/content/regionIndex';
import { MOUTHS } from '../../src/content/world/dungeons/mouths';
import { PLACE_SPOTS } from '../../src/content/regions/dawnmeadow/people/placeSpots';
import { createAvatar } from '../../src/sim/avatar';
import { createDemoState, type RequestRecord, type SimState } from '../../src/sim/state';
import type { MapContext } from '../../src/ui/menu/mapModel';
import {
  requestGoal,
  requestMarks,
  trialGoal,
  type Found,
  type Goal,
} from '../../src/ui/menu/questMarks';
import { REQUESTS } from '../support/content';
import { TRIALS } from '../../src/content/skills';
import { give, learnRecipe } from '../../src/sim/items';
import { RECIPES } from '../../src/content/items/recipes';
import { sellerOf } from '../../src/content/items/recipeSellers';
import { pastBench } from '../../src/sim/benchReach';
import { blockOf, revealBlock } from '../../src/sim/world/fog';
import { spotOfFixture } from '../../src/content/world/requestSpots';
import { REQUEST_VIGILS } from '../../src/content/pois/requestSites';
import { WW_REQUEST_SITES } from '../../src/content/pois/whisperwoodRequestSites';
import { SR_REQUEST_SITES } from '../../src/content/pois/saltreachRequestSites';
import { IV_REQUEST_SITES } from '../../src/content/pois/ironvaleRequestSites';
import { FS_REQUEST_SITES } from '../../src/content/pois/frostspineRequestSites';
import { SM_REQUEST_SITES } from '../../src/content/pois/sunkenMireRequestSites';

/** "Show on map" for every request (POW-M8-30). */
const REGIONS = [
  'dawnmeadow',
  'whisperwood',
  'saltreach',
  'ironvale',
  'sunken_mire',
  'frostspine',
  'glass_desert',
  'crown',
];
type Baked = Pick<MapContext, 'chunks' | 'landmarks' | 'waystones' | 'grounds'> & {
  reachableBlocks?: MapContext['reachable'];
};
const ctxOf = (region: string): MapContext => {
  const m = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'baked', 'world', region, 'manifest.json'), 'utf8'),
  ) as Baked;
  return {
    ...m,
    region,
    regionName: region,
    ...(m.reachableBlocks ? { reachable: m.reachableBlocks } : {}),
  };
};
const CTX = Object.fromEntries(REGIONS.map((r) => [r, ctxOf(r)]));

function game(region: string, learned = true): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.region = region;
  s.world = { solidAt: () => 0 };
  const me = createAvatar(s, 0, 0);
  if (learned) for (const id of Object.keys(RECIPES)) learnRecipe(s, me, id);
  return { s, me };
}
const rec = (state: RequestRecord['state'] = 'active', prog = {}): RequestRecord => ({
  state,
  solution: null,
  prog,
  progress: 0,
});
const goal = (id: string, r = rec(), region = REQUESTS[id]!.region): Goal | string | null => {
  const { s, me } = game(region);
  return first(requestGoal(s, me, id, r, CTX[region]!));
};
const first = (f: Found | null): Goal | string | null =>
  f === null ? null : 'anywhere' in f ? 'anywhere' : 'region' in f ? f.region : f.goals[0]!;
/** On step `i` of one way. */
const onStep = (way: string, i: number): RequestRecord =>
  rec('active', { [way]: { step: i, p: { n: 0, t0: 0 } } });

describe('where a request goes next', () => {
  it('every request has a place on its own region’s map, or names the region it is in', () => {
    let on = 0;
    for (const q of Object.values(REQUESTS).filter((x) => REGIONS.includes(x.region)))
      for (const state of ['active', 'ready'] as const) {
        const g = goal(q.id, rec(state));
        expect(g, `${q.id} ${state}`).not.toBeNull();
        if (typeof g === 'string') continue;
        on++;
        expect(g!.name.length, q.id).toBeGreaterThan(1);
        expect(g!.name, q.id).not.toMatch(/[{}]|\bnpc\.|creature\./);
        // On the open land of the map, not in the rock the dungeons are cut from.
        // What is in the caravan city is drawn at its gate (`ui/menu/mapModel`).
        const p = onLand(q.region, g!, 1);
        expect(p.x, q.id).toBeGreaterThan(0);
        expect(p.x, q.id).toBeLessThan(384);
        expect(p.y, q.id).toBeGreaterThan(0);
        expect(p.y, q.id).toBeLessThan(384);
      }
    // Nearly all of them. The rest name another region, or can be done anywhere.
    expect(on).toBeGreaterThan(315);
  });

  it('points to the asker once it is ready to hand in', () => {
    const [x, y] = PLACE_SPOTS['hearthford.guard_yard']!.slots[0]!;
    expect(goal('request.clear_pests', rec('ready'))).toMatchObject({ name: 'Orla', x, y });
  });

  it('points to the way down to creatures met only below ground', () => {
    expect(goal('request.rats_cellar')).toMatchObject({
      name: 'Grain Rats, down this way',
      ...MOUTHS.m1!.portal,
    });
  });

  it('points to the nearest ground of a creature met in the open, after dark if the job is', () => {
    const g = goal('request.sr_jackals') as Goal;
    // Its own words name Brinefield, which wins over a guess.
    expect(g.placeId).toBe('brinefield');
    expect((goal('request.moorhounds_dusk') as Goal).placeId).toBe('creature.moorhound');
  });

  it('points to where a thing is found, sold or made, and once it is in the bag, to who wants it', () => {
    const cases = [
      ['old_lamps', 'item.lantern_oil', 2, /^buy\./, 'npc.scholar'],
      ['anvil_metal', 'item.copper_ore', 6, /^get\./, 'npc.shopkeeper'],
      ['moss_poultice', 'item.moss_tuft', 8, /^creature\./, 'npc.herbalist'],
      ['net_nessa', 'item.fishing_net', 1, /^make\./, 'npc.fisher'],
      // Its own words name the silk's place, and the quarry is only where the oil is to go.
      ['ww_deep_silk', 'item.silk_floss', 6, /^spinners_deep$/, 'npc.osric'],
      ['oil_quarry', 'item.lantern_oil', 3, /^buy\./, 'npc.foreman'],
    ] as const;
    for (const [key, item, qty, look, who] of cases) {
      const id = `request.${key}`;
      const region = REQUESTS[id]!.region;
      const { s, me } = game(region);
      const at = () => first(requestGoal(s, me, id, rec(), CTX[region]!)) as Goal;
      expect(at().placeId, key).toMatch(look);
      for (let i = 0; i < qty; i++) give(s, me, item, 1, 'start');
      expect(at().placeId, key).toBe(who);
    }
  });

  it('of two ways, points on for the one whose goods are in the bag', () => {
    const { s, me } = game('dawnmeadow');
    give(s, me, 'item.ash_log', 10, 'start');
    expect(
      first(requestGoal(s, me, 'request.kindling_forge', rec(), CTX['dawnmeadow']!)),
    ).toMatchObject({ placeId: 'npc.smith' });
  });

  it('follows the step', () => {
    const sluice = REQUESTS['request.mill_sluice']!.solutions[0]!.id;
    expect(goal('request.mill_sluice')).toMatchObject({ placeId: 'way.dungeon.undermill' });
    expect(goal('request.mill_sluice', onStep(sluice, 1))).toMatchObject({
      placeId: 'make.item.oak_plank',
    });
  });

  it('points to a bench that can make a thing not learned, since it is found there (POW-M12-15)', () => {
    const { s, me } = game('saltreach', false);
    const at = (id: string) => first(trialGoal(s, me, id, CTX['saltreach']!));
    for (const id of ['trial.smithing.30', 'trial.cooking.50']) {
      const g = at(id) as Goal;
      expect(g.placeId, id).not.toMatch(/^npc\./);
      for (const r of Object.keys(RECIPES)) learnRecipe(s, me, r);
      expect((at(id) as Goal).placeId, id).toBe(g.placeId);
    }
  });
  it('points to who sells the recipe where no bench of the land can make it', () => {
    const { s, me } = game('dawnmeadow', false);
    let seen = 0;
    for (const t of Object.values(TRIALS)) {
      const id = /"recipe":"(recipe\.[a-z0-9_]+)"/.exec(JSON.stringify(t))?.[1];
      const r = RECIPES[id ?? ''];
      if (!r || !pastBench('dawnmeadow', r)) continue;
      const npc = sellerOf(r);
      const g = first(trialGoal(s, me, t.id, CTX['dawnmeadow']!));
      if (!npc || g === null) continue;
      seen++;
      // Whoever sells it, or the land they live in.
      if (typeof g !== 'string') expect(g.placeId, t.id).toBe(npc);
      else
        expect(g, t.id).toBe(INDEX_REGIONS.find((x) => x.id === indexed('npc', npc)!.region)!.name);
    }
    expect(seen).toBeGreaterThan(3);
  });

  it('no step under way ends on the asker, but for the few that are done with them', () => {
    const stays: string[] = [];
    for (const q of Object.values(REQUESTS).filter((x) => REGIONS.includes(x.region))) {
      const asker = 'npc' in q.giver ? q.giver.npc : q.giver.board;
      for (const w of q.solutions)
        w.steps.forEach((_o, i) => {
          const g = goal(q.id, onStep(w.id, i));
          expect(g, `${q.id} ${w.id} ${i}`).not.toBeNull();
          if (typeof g !== 'string' && g!.placeId === asker) stays.push(q.id);
        });
    }
    expect([...new Set(stays)].sort()).toEqual([
      // Ada, Brin and Osric keep the nearest counter themselves: the bargain or the sale is theirs.
      'request.contract_terms',
      // Bryn is told where the pony is.
      'request.iv_stray_pony',
      // Greta leases the shafts, and until one is leased there is no crate to look at.
      'request.shaft_hands',
      'request.shaft_lease',
      'request.stock_stalls',
      'request.ww_bough_stock',
    ]);
  });

  it('every Trial has a place, another region, or can be done anywhere', () => {
    const stays: string[] = [];
    let anywhere = 0;
    for (const t of Object.values(TRIALS)) {
      if (!('npc' in t.giver)) continue;
      const region = indexed('npc', t.giver.npc)!.region;
      const { s, me } = game(region);
      const g = first(trialGoal(s, me, t.id, CTX[region]!));
      expect(g, t.id).not.toBeNull();
      if (g === 'anywhere') anywhere++;
      else if (typeof g !== 'string' && g!.placeId === t.giver.npc) stays.push(t.id);
    }
    // Brin's and Oriel's bargaining Trials are held at their own counters.
    expect(stays).toEqual(['trial.bartering.15', 'trial.bartering.75', 'trial.bartering.100']);
    expect(anywhere).toBeGreaterThan(5);
    // A night under the sky does not count in a house, so it does not say "anywhere".
    const { s, me } = game('dawnmeadow');
    const camp = Object.values(TRIALS).find(
      (t) => t.objective.kind === 'perform' && t.objective.action === 'sleepOutdoors',
    )!;
    expect(trialGoal(s, me, camp.id, CTX['dawnmeadow']!)).toEqual({ anywhere: 'outdoors' });
  });

  it('a search is a circle that holds the thing, off the spot itself (owner, 2026-12-24)', () => {
    const sites = [
      ...REQUEST_VIGILS,
      ...WW_REQUEST_SITES,
      ...SR_REQUEST_SITES,
      ...IV_REQUEST_SITES,
      // Several of the Mire's jobs are done at any of a set of like spots: only the lone ones are here.
      ...SM_REQUEST_SITES.filter(
        (x) => SM_REQUEST_SITES.filter((y) => y.kind === x.kind).length === 1,
      ),
      ...FS_REQUEST_SITES.filter(
        (x) => FS_REQUEST_SITES.filter((y) => y.kind === x.kind).length === 1,
      ),
    ];
    let circles = 0;
    for (const at of sites) {
      const c = spotOfFixture(at.kind)!;
      if (!c.r) {
        expect([c.x, c.y], at.kind).toEqual([at.x, at.y]);
        continue;
      }
      circles++;
      const off = Math.hypot(c.x - at.x, c.y - at.y);
      expect(off, at.kind).toBeGreaterThan(4);
      expect(off, at.kind).toBeLessThan(c.r - 4);
    }
    expect(circles).toBeGreaterThan(10);
    for (const key of ['yew_find', 'road_map', 'road_marks', 'iv_stray_pony', 'pages_wrecks'])
      expect((goal(`request.${key}`) as Goal).r, key).toBeGreaterThan(10);
  });

  it('leaves out the carvings already read', () => {
    const { s, me } = game('whisperwood');
    const way = REQUESTS['request.road_marks']!.solutions[0]!.id;
    const at = (t0: number): number => {
      const r = rec('active', { [way]: { step: 0, p: { n: 1, t0 } } });
      const f = requestGoal(s, me, 'request.road_marks', r, CTX['whisperwood']!);
      return f && 'goals' in f ? f.goals.length : 0;
    };
    expect([at(0), at(0b0101)]).toEqual([4, 2]);
  });

  it('for what counts in one land only, points there from any other (POW-M9-31)', () => {
    for (const [key, land, way] of [
      ['silk_salt', 'Saltreach', 'salt'],
      ['contract_terms', 'Ironvale', 'deal'],
      ['stock_stalls', 'Dawnmeadow', 'sell'],
      ['gd_white_on_map', 'Glass Desert', 'walk'],
    ] as const) {
      const id = `request.${key}`;
      expect(goal(id, onStep(way, 0), 'whisperwood'), key).toBe(land);
      const home = INDEX_REGIONS.find((r) => r.name === land)!.id;
      expect(typeof goal(id, onStep(way, 0), home), key).toBe('object');
    }
  });

  it('marks everyone who can be asked next, and not the one who was (POW-M9-31)', () => {
    const { s, me } = game('ironvale');
    const people = (r: RequestRecord): string[] => {
      const f = requestGoal(s, me, 'request.fire_witnesses', r, CTX['ironvale']!);
      return f && 'goals' in f ? f.goals.map((g) => g.placeId).sort() : [];
    };
    expect(people(onStep('ask', 0))).toEqual(['npc.dirk', 'npc.marta']);
    const asked = rec('active', { ask: { step: 0, p: { n: 0, t0: 0, crops: ['1'] } } });
    expect(people(asked)).toEqual(['npc.dirk']);
  });

  it('for land to walk, points to the nearest not on the map yet', () => {
    const { s, me } = game('dawnmeadow');
    const at = () =>
      first(requestGoal(s, me, 'request.pages_map', rec(), CTX['dawnmeadow']!)) as Goal;
    const a = at();
    const fog = (s.map.fog['dawnmeadow'] ??= {});
    expect(revealBlock(fog, blockOf(a.x), blockOf(a.y))).toBe(true);
    expect([at().x, at().y]).not.toEqual([a.x, a.y]);
    s.map.fog['dawnmeadow'] = { ...CTX['dawnmeadow']!.reachable!.fog };
    // All of it walked: back to the one who asked.
    expect(at().placeId).toBe('npc.scholar');
  });

  it('for the last of a land, points to what is left and not to the place the asker named', () => {
    const { s, me } = game('whisperwood');
    const ctx = CTX['whisperwood']!;
    const at = () => first(requestGoal(s, me, 'request.ww_chart_sinks', rec(), ctx)) as Goal;
    expect(at().placeId).toBe('sinks');
    // Everything but one block.
    const fog = { ...ctx.reachable!.fog };
    const key = Object.keys(fog).find((k) => fog[k] === 'ffffffffffffffff')!;
    fog[key] = '7fffffffffffffff';
    s.map.fog['whisperwood'] = fog;
    expect(at().placeId).toBe('new');
    expect(`${Math.floor(at().x / 32)},${Math.floor(at().y / 32)}`).toBe(key);
  });

  it('names the region when it is on another map', () => {
    expect(goal('request.rats_cellar', rec(), 'whisperwood')).toBe('Dawnmeadow');
    expect(goal('request.silk_salt')).toBe('Saltreach');
  });

  it('puts two requests for one person on one mark', () => {
    const { s, me } = game('dawnmeadow');
    const j = s.entities.comps.journal[me]!;
    j.requests['request.bread_road'] = rec('ready');
    j.requests['request.watch_supper'] = rec('ready');
    j.requests['request.old_lamps'] = rec('done');
    const m = requestMarks(s, me, CTX['dawnmeadow']!);
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({
      placeId: 'npc.cook',
      ids: ['request.bread_road', 'request.watch_supper'],
    });
  });

  it('has a named region for every one the maps cover', () => {
    for (const r of REGIONS) expect(INDEX_REGIONS.some((x) => x.id === r)).toBe(true);
  });
});
