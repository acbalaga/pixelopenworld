import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REQUEST_BALANCE as RB } from '../../src/content/balance/requests';
import { objectiveText } from '../../src/sim/requestLog';
import { emit } from '../../src/sim/kernel/events';
import { deserializeState, serializeState } from '../../src/sim/state';
import { requestsSystem, startRequest, turnIn } from '../../src/sim/systems/requests';
import { countRevealed, countRevealedIn, type Fog } from '../../src/sim/world/fog';
import { newStream } from '../../src/sim/world/stream';
import { REQUESTS } from '../support/content';
import { rig, type Rig } from '../support/requestPlay';

/**
 * A request for the map of one land can be done by someone who has walked it all (POW-M9-25, owner
 * playtest 2026-12-27: "I've uncovered 100% Dawnmeadow and the quest Pages:the map seems to not
 * complete").
 */
const PAGES = 'request.pages_map';
const landOf = (region: string): Fog =>
  (
    JSON.parse(readFileSync(`baked/world/${region}/manifest.json`, 'utf8')) as {
      reachableBlocks: { fog: Fog };
    }
  ).reachableBlocks.fog;
const LAND = {
  dawnmeadow: landOf('dawnmeadow'),
  whisperwood: landOf('whisperwood'),
  glass_desert: landOf('glass_desert'),
};

/** The land with its last `n` blocks still under the fog. */
function allBut(land: Fog, n: number): Fog {
  const fog = { ...land };
  for (const key of Object.keys(fog).reverse()) {
    const bits = [...BigInt(`0x${fog[key]!}`).toString(2).padStart(64, '0')];
    for (let i = 0; i < bits.length && n > 0; i++)
      if (bits[i] === '1') {
        bits[i] = '0';
        n--;
      }
    fog[key] = BigInt(`0b${bits.join('')}`)
      .toString(16)
      .padStart(16, '0');
  }
  return fog;
}

/** An avatar in a land with this much of it on the map, and nothing asked of them yet. */
function walker(region: keyof typeof LAND, fog: Fog): Rig {
  const r = rig('npc.scholar');
  r.s.region = region;
  r.s.stream = newStream({ chunk: () => undefined }, false, LAND[region]);
  r.s.map.fog = { [region]: fog };
  return r;
}
const recOf = (r: Rig, id = PAGES) => r.s.entities.comps.journal[r.me]!.requests[id]!;
const nOf = (r: Rig, id = PAGES): number => Object.values(recOf(r, id).prog)[0]!.p.n;
/** Takes a request as if whoever asks for it had just done so. */
const take = (r: Rig, id = PAGES): void => {
  const def = { ...REQUESTS[id]! };
  delete def.requires;
  expect(startRequest(r.s, r.me, def)).toBe(true);
};
/** The requests alone, for so many ticks. */
const wait = (r: Rig, ticks: number): void => {
  for (let i = 0; i < ticks; i++) {
    r.s.tick++;
    r.s.events.list.length = 0;
    requestsSystem(r.s);
  }
};
const uncover = (r: Rig, blocks: number): void => {
  r.s.events.list.length = 0;
  emit(r.s.events, { type: 'revealed', who: r.me, blocks });
  requestsSystem(r.s);
};

describe('a map of one land (POW-M9-25)', () => {
  it('asks for new ground, there and nowhere else, while there is enough of it', () => {
    const r = walker('dawnmeadow', allBut(LAND.dawnmeadow, 500));
    take(r);
    wait(r, 60);
    expect([recOf(r).state, nOf(r)]).toEqual(['active', 0]);
    uncover(r, 25);
    expect(nOf(r)).toBe(25);
    // Over the border: another land's ground is no part of this map (POW-M9-31).
    r.s.region = 'whisperwood';
    r.s.stream = newStream({ chunk: () => undefined }, false, LAND.whisperwood);
    uncover(r, 15);
    expect([recOf(r).state, nOf(r)]).toEqual(['active', 25]);
    r.s.region = 'dawnmeadow';
    r.s.stream = newStream({ chunk: () => undefined }, false, LAND.dawnmeadow);
    uncover(r, 15);
    expect(recOf(r).state).toBe('ready');
  });

  it('is ready the moment it is taken with the land walked whole, and pays once', () => {
    const r = walker('dawnmeadow', { ...LAND.dawnmeadow });
    take(r);
    expect(recOf(r).state).toBe('ready');
    expect(r.s.events.list.some((e) => e.type === 'requestReady')).toBe(true);
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    expect(turnIn(r.s, r.me, PAGES)).toBe(true);
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin + REQUESTS[PAGES]!.reward.coin);
    expect(turnIn(r.s, r.me, PAGES)).toBe(false);
  });

  it('comes ready by itself in a save where it was under way with nothing left to find', () => {
    const r = walker('dawnmeadow', allBut(LAND.dawnmeadow, 500));
    take(r);
    uncover(r, 12);
    r.s.map.fog = { dawnmeadow: { ...LAND.dawnmeadow } };
    // A load says where it is and brings the land's ground with it, as the game does.
    const { stream, region } = r.s;
    r.s = deserializeState(serializeState(r.s));
    Object.assign(r.s, { stream, region });
    expect([recOf(r).state, nOf(r)]).toEqual(['active', 12]);
    wait(r, RB.mapLookTicks);
    expect(recOf(r).state).toBe('ready');
  });

  it('asks for no more than is left', () => {
    const r = walker('dawnmeadow', allBut(LAND.dawnmeadow, 25));
    take(r);
    expect([recOf(r).state, nOf(r)]).toEqual(['active', 15]);
    r.s.map.fog = { dawnmeadow: allBut(LAND.dawnmeadow, 1) };
    wait(r, RB.mapLookTicks);
    expect([recOf(r).state, nOf(r)]).toEqual(['active', 39]);
    r.s.map.fog = { dawnmeadow: { ...LAND.dawnmeadow } };
    wait(r, RB.mapLookTicks);
    expect(recOf(r).state).toBe('ready');
  });

  it('is what the Whisperwood ones ask too, and the road still wants its end', () => {
    const r = walker('whisperwood', { ...LAND.whisperwood });
    take(r, 'request.ww_chart_sinks');
    take(r, 'request.road_end');
    expect(recOf(r, 'request.ww_chart_sinks').state).toBe('ready');
    expect(recOf(r, 'request.road_end').state).toBe('active');
    expect(Object.values(recOf(r, 'request.road_end').prog)[0]!.step).toBe(1);
  });

  it('is what the desert one asks as well, and only of the desert (POW-M9-31)', () => {
    const id = 'request.gd_white_on_map';
    const r = walker('dawnmeadow', { ...LAND.dawnmeadow });
    take(r, id);
    wait(r, 60);
    expect([recOf(r, id).state, nOf(r, id)]).toEqual(['active', 0]);
    const q = walker('glass_desert', allBut(LAND.glass_desert, 100));
    take(q, id);
    expect([recOf(q, id).state, nOf(q, id)]).toEqual(['active', 200]);
    q.s.map.fog = { glass_desert: { ...LAND.glass_desert } };
    wait(q, RB.mapLookTicks);
    expect(recOf(q, id).state).toBe('ready');
  });

  it('says so in words', () => {
    expect(objectiveText({ kind: 'explore', blocks: 40, land: 'whisperwood' })).toBe(
      'Uncover 40 new blocks of the map, or all of Whisperwood',
    );
    expect(objectiveText({ kind: 'explore', blocks: 300 })).toBe(
      'Uncover 300 new blocks of the map',
    );
  });

  it('counts the same blocks as the percent on the map does', () => {
    const fog = allBut(LAND.dawnmeadow, 1);
    expect(countRevealed(LAND.dawnmeadow) - countRevealedIn(fog, LAND.dawnmeadow)).toBe(1);
  });
});
