import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INDEX_REGIONS } from '../../src/content/regionIndex';
import { MOUTHS } from '../../src/content/world/dungeons/mouths';
import { PLACE_SPOTS } from '../../src/content/regions/dawnmeadow/people/placeSpots';
import { createAvatar } from '../../src/sim/avatar';
import { createDemoState, type RequestRecord, type SimState } from '../../src/sim/state';
import type { MapContext } from '../../src/ui/menu/mapModel';
import { requestGoal, requestMarks, type Goal } from '../../src/ui/menu/questMarks';
import { REQUESTS } from '../support/content';

/** "Show on map" for every request (POW-M8-30). */
const REGIONS = ['dawnmeadow', 'whisperwood', 'saltreach', 'ironvale'];
const ctxOf = (region: string): MapContext => {
  const m = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'baked', 'world', region, 'manifest.json'), 'utf8'),
  ) as Pick<MapContext, 'chunks' | 'landmarks' | 'waystones' | 'grounds'>;
  return { ...m, region, regionName: region };
};
const CTX = Object.fromEntries(REGIONS.map((r) => [r, ctxOf(r)]));

function game(region: string): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.region = region;
  s.world = { solidAt: () => 0 };
  return { s, me: createAvatar(s, 0, 0) };
}
const rec = (state: RequestRecord['state'] = 'active', prog = {}): RequestRecord => ({
  state,
  solution: null,
  prog,
  progress: 0,
});
const goal = (id: string, r = rec(), region = REQUESTS[id]!.region): Goal | string | null => {
  const { s } = game(region);
  const f = requestGoal(s, id, r, CTX[region]!);
  return f === null ? null : 'region' in f ? f.region : f.goals[0]!;
};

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
        expect(g!.x, q.id).toBeGreaterThan(0);
        expect(g!.x, q.id).toBeLessThan(384);
        expect(g!.y, q.id).toBeGreaterThan(0);
        expect(g!.y, q.id).toBeLessThan(384);
      }
    // Nearly all of them: only the Brine Ledger's trips to Saltreach are off their own map.
    expect(on).toBeGreaterThan(320);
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

  it('points to the person a thing goes to, and follows the step', () => {
    expect(goal('request.ledger_goods')).toMatchObject({ placeId: 'npc.fisher' });
    const sluice = REQUESTS['request.mill_sluice']!.solutions[0]!.id;
    expect(goal('request.mill_sluice')).toMatchObject({ placeId: 'way.dungeon.undermill' });
    expect(
      goal('request.mill_sluice', rec('active', { [sluice]: { step: 1, p: { n: 0, t0: 0 } } })),
    ).toMatchObject({ placeId: 'npc.miller' });
  });

  it('gives nothing away for a search: the mark is on whoever asked', () => {
    for (const key of [
      'yew_find',
      'yew_stave',
      'road_map',
      'road_marks',
      'road_end',
      'shanty_pool',
    ])
      expect((goal(`request.${key}`) as Goal).placeId, key).toMatch(/^npc\./);
  });

  it('names the region when it is on another map', () => {
    expect(goal('request.rats_cellar', rec(), 'whisperwood')).toBe('Dawnmeadow');
    expect(goal('request.silk_brine')).toBe('Saltreach');
  });

  it('puts two requests for one person on one mark', () => {
    const { s, me } = game('dawnmeadow');
    const j = s.entities.comps.journal[me]!;
    j.requests['request.bread_road'] = rec();
    j.requests['request.watch_supper'] = rec();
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
