import { describe, expect, it } from 'vitest';
import { FAIR } from '../../src/content/balance/festival';
import { INSTRUMENTS } from '../../src/content/combat/techniques';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { SONGS, SONG_BY_ID, INSTRUMENT_ITEMS } from '../../src/content/songs';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateSave } from '../../src/save/integrity';
import { createAvatar } from '../../src/sim/avatar';
import { fairIn } from '../../src/sim/festival';
import { FESTIVALS } from '../../src/content/festivals';
import { equip, give } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { addMember, isPartyEnt } from '../../src/sim/party';
import {
  SONG_GAP_TICKS,
  inSquare,
  knownSongs,
  partyCourage,
  payTips,
  performSong,
  tipRoom,
  whyNoSong,
} from '../../src/sim/performance';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { crowdOf } from '../../src/sim/travelers/crowd';
import { PLACE_SPOTS } from '../../src/content/people/placeSpots';
import { plainFor } from '../support/saves';
import { hasStatus } from '../../src/sim/statuses';
import { findAvatar } from '../../src/shared/summary';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { dayIndex } from '../../src/sim/time';

const SQUARE = PLACE_SPOTS['hearthford.square']!.rect;
const OPEN = { solidAt: (): number => 0 };

function rig(points = 20, inSq = true): { s: SimState; me: number } {
  const s = createDemoState(7, 0);
  s.world = OPEN;
  const x = inSq ? (SQUARE.x + 4) * 16 : 40;
  const y = inSq ? (SQUARE.y + 4) * 16 : 40;
  const me = createAvatar(s, px(x), px(y));
  getComp(s.entities, me, 'skills')!.points['skill.performance'] = points;
  give(s, me, 'item.flute_reed', 1, 'grant');
  const inv = getComp(s.entities, me, 'inventory')!;
  const slot = inv.slots.findIndex((st) => st?.item === 'item.flute_reed');
  equip(s, me, slot);
  s.tick = 1000;
  return { s, me };
}

describe('the eight songs (POW-M6-10)', () => {
  it('two songs for each of party, calm, tips and secrets, all with real beats', () => {
    expect(SONGS).toHaveLength(8);
    for (const k of ['party', 'calm', 'tips', 'secret'] as const)
      expect(
        SONGS.filter((s) => s.kind === k),
        k,
      ).toHaveLength(2);
    for (const s of SONGS) expect(s.beats).toBeGreaterThanOrEqual(8);
  });

  it('the secret songs name vigils that exist and wait for them', () => {
    for (const s of SONGS.filter((x) => x.kind === 'secret')) {
      const f = FIXTURES[s.opens!.vigil];
      expect(f, s.id).toBeTruthy();
      expect(f!.secret!.song).toBe(s.id);
      expect(f!.secret!.flag).toBe(s.opens!.flag);
    }
  });

  it('three instruments, all off-hand, the lute and drum made at the bench', () => {
    expect(INSTRUMENT_ITEMS).toEqual(INSTRUMENTS);
    for (const i of INSTRUMENTS) expect(ITEMS[i]?.equip?.slot, i).toBe('off');
    for (const i of ['item.lute_oak', 'item.drum_hide'])
      expect(Object.values(RECIPES).find((r) => r.result === i)?.craft).toBe('woodworking');
  });
});

describe('playing a song', () => {
  it('needs an instrument in the off hand and the rank', () => {
    const { s, me } = rig(0);
    expect(whyNoSong(s, me, 'song.deep_lullaby')).toBe('rank');
    expect(knownSongs(s, me).map((x) => x.id)).toEqual(
      SONGS.filter((x) => x.points === 0).map((x) => x.id),
    );
    getComp(s.entities, me, 'inventory')!.equipment.off = null;
    expect(whyNoSong(s, me, 'song.road_march')).toBe('instrument');
    expect(performSong(s, me, 'song.road_march', 8, 8)).toBe(false);
  });

  it('checks the beats, and one song at a time', () => {
    const { s, me } = rig();
    expect(performSong(s, me, 'song.road_march', 9, 8)).toBe(false);
    expect(performSong(s, me, 'song.road_march', 5, 7)).toBe(false);
    expect(performSong(s, me, 'song.road_march', 8, 8)).toBe(true);
    expect(performSong(s, me, 'song.road_march', 8, 8)).toBe(false);
    s.tick += SONG_GAP_TICKS;
    expect(performSong(s, me, 'song.road_march', 8, 8)).toBe(true);
  });

  it('a party song gives courage, and a poor performance gives nothing', () => {
    const { s, me } = rig();
    performSong(s, me, 'song.road_march', 2, 8);
    expect(hasStatus(s, me, 'courage')).toBe(false);
    s.tick += SONG_GAP_TICKS;
    performSong(s, me, 'song.road_march', 7, 8);
    expect(hasStatus(s, me, 'courage')).toBe(true);
  });

  it('pays Performance practice', () => {
    const { s, me } = rig();
    performSong(s, me, 'song.road_march', 8, 8);
    expect(
      s.events.list.some((e) => e.type === 'perform' && e.technique === 'song.road_march'),
    ).toBe(true);
  });
});

describe('Hum of Courage reaches the party', () => {
  it('every party member gets courage with the song', () => {
    const s = createDemoState(5, 0);
    s.world = OPEN;
    const me = createAvatar(s, px(SQUARE.x * 16 + 64), px(SQUARE.y * 16 + 64));
    s.worldTick = 9000;
    s.clock = {
      nowMs: 1_700_000_000_000,
      epochMs: 1_700_000_000_000 - 5 * 86_400_000,
      tzOffsetMin: 0,
    };
    for (let i = 0; i < 60; i++)
      stepWorld(s, me, { commands: [], worldTick: s.worldTick + 1, clock: s.clock });
    const c = crowdOf(s);
    const slots: number[] = [];
    for (let i = 0; i < 240 && slots.length < 2; i++) if (c.online[i]) slots.push(i);
    for (const slot of slots) expect(addMember(s, slot, 'dungeon.rootway')).toBe(true);
    for (let i = 0; i < 30; i++)
      stepWorld(s, me, { commands: [], worldTick: s.worldTick + 1, clock: s.clock });
    const ents = [...c.ents.keys()].filter((id) => isPartyEnt(s, id));
    expect(ents.length).toBeGreaterThan(0);
    for (const id of ents) expect(hasStatus(s, id, 'courage')).toBe(false);
    partyCourage(s, findAvatar(s)!);
    for (const id of ents) expect(hasStatus(s, id, 'courage')).toBe(true);
  });
});

describe('tips (POW-M6-10)', () => {
  it('earn nothing outside the square, and nothing with no one listening', () => {
    const away = rig(20, false);
    expect(inSquare(away.s, away.me)).toBe(false);
    expect(payTips(away.s, away.me, SONG_BY_ID['song.market_jig']!, 1)).toBe(0);
    const { s, me } = rig();
    expect(inSquare(s, me)).toBe(true);
    expect(payTips(s, me, SONG_BY_ID['song.market_jig']!, 1)).toBe(0);
  });

  it('listeners pay, and the day stops at the bound', () => {
    const { s, me } = rig();
    for (let i = 0; i < 12; i++) spawnNpc(s, 'npc.smith', SQUARE.x + 4, SQUARE.y + 4);
    const song = SONG_BY_ID['song.hearth_ballad']!;
    const one = payTips(s, me, song, 1);
    expect(one).toBeGreaterThan(0);
    expect(one).toBeLessThanOrEqual(FAIR.tipsPerDayMax);
    let total = one;
    for (let i = 0; i < 10; i++) total += payTips(s, me, song, 1);
    expect(total).toBe(FAIR.tipsPerDayMax);
    expect(tipRoom(s)).toBe(0);
    expect(s.ledger.coinEarned.tip).toBe(FAIR.tipsPerDayMax);
    // The next in-game day opens the bound again.
    s.worldTick += 48 * 1800;
    expect(dayIndex(s.worldTick)).toBeGreaterThan(0);
    expect(tipRoom(s)).toBe(FAIR.tipsPerDayMax);
    expect(payTips(s, me, song, 1)).toBeGreaterThan(0);
  });

  it('honest tips pass the integrity layers', () => {
    const s = createDemoState(7, 0);
    s.world = OPEN;
    const me = createAvatar(s, px((SQUARE.x + 4) * 16), px((SQUARE.y + 4) * 16));
    for (let i = 0; i < 12; i++) spawnNpc(s, 'npc.smith', SQUARE.x + 4, SQUARE.y + 4);
    expect(payTips(s, me, SONG_BY_ID['song.hearth_ballad']!, 1)).toBeGreaterThan(0);
    expect(validateSave(plainFor(s)).reasons).toEqual([]);
  });

  it('tips edited up past the day are caught', () => {
    const { s } = rig();
    s.fair.tipped = FAIR.tipsPerDayMax + 40;
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toContain('TIP_IMPLAUSIBLE');
  });
});

describe('the music stage at the fair', () => {
  it('a song played on the stage enters the contest once', () => {
    const { s, me } = rig();
    s.worldTick =
      fairIn(
        FESTIVALS.find((f) => f.id === 'festival.harvest')!,
        1,
      ).start + 10;
    expect(performSong(s, me, 'song.road_march', 8, 8, true)).toBe(true);
    expect(s.fair.entries.music).toBeDefined();
    const tokens = s.fair.tokens;
    s.tick += SONG_GAP_TICKS;
    performSong(s, me, 'song.road_march', 8, 8, true);
    expect(s.fair.tokens).toBe(tokens);
  });
});
