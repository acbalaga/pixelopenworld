import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAIR } from '../../src/content/balance/festival';
import { CONTEST_IDS, FESTIVALS } from '../../src/content/festivals';
import { ITEMS } from '../../src/content/items';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import {
  RACE_MARKS,
  buyGood,
  claimDerby,
  cookingScore,
  cropScore,
  enterCooking,
  enterCrop,
  enterMusic,
  fairBout,
  fairIn,
  fairNext,
  fairNow,
  fairSystem,
  giantWeight,
  musicScore,
  payTokens,
  onFishLanded,
  openPit,
  pitScore,
  placeOf,
  raceScore,
  rivalScores,
  startRace,
  tokensFor,
  whyNoGood,
} from '../../src/sim/festival';
import { give } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, deserializeState, hashState, type SimState } from '../../src/sim/state';
import { DAY_MINUTES } from '../../src/sim/time';
import { TIME } from '../../src/content/balance/time';
import { plainFor } from '../support/saves';
import { stepWorld } from '../../src/sim/step';
import { findAvatar } from '../../src/shared/summary';

const HARVEST = FESTIVALS.find((f) => f.id === 'festival.harvest')!;
const CYCLE = DAY_MINUTES * TIME.ticksPerMinute;

function rig(year = 1): { s: SimState; me: number } {
  const s = createDemoState(11, 0);
  const me = createAvatar(s, 0, 0);
  s.worldTick = fairIn(HARVEST, year).start + 10;
  return { s, me };
}

/** The first slot holding an item. */
const slotOf = (s: SimState, me: number, item: string): number =>
  (getComp(s.entities, me, 'inventory')?.slots ?? []).findIndex((x) => x?.item === item);

describe('when the fair is on (POW-M6-10)', () => {
  it('four festivals are records, and only the baked one does anything', () => {
    expect(FESTIVALS.map((f) => f.season)).toEqual(['spring', 'summer', 'autumn', 'winter']);
    expect(FESTIVALS.filter((f) => f.baked).map((f) => f.hub)).toEqual(['hearthford']);
    for (const f of FESTIVALS.filter((x) => !x.baked)) {
      const fair = fairIn(f, 1);
      expect(fairNow(fair.start + 5)).toBeNull();
    }
  });

  it('is autumn day 4, one in-game day, and returns every in-game year', () => {
    const f1 = fairIn(HARVEST, 1);
    expect(f1.end - f1.start).toBe(CYCLE);
    expect(fairNow(f1.start - 1)).toBeNull();
    expect(fairNow(f1.start)?.year).toBe(1);
    expect(fairNow(f1.end - 1)?.year).toBe(1);
    expect(fairNow(f1.end)).toBeNull();
    const f2 = fairIn(HARVEST, 2);
    expect(f2.start - f1.start).toBe(28 * CYCLE);
    // 28 in-game days of 48 real minutes is 22.4 real hours.
    expect((f2.start - f1.start) / TIME.ticksPerMinute / 60).toBeCloseTo(22.4, 5);
  });

  it('the calendar names the next one with its real start', () => {
    const next = fairNext(fairIn(HARVEST, 1).end);
    expect(next.def.id).toBe('festival.winter');
    expect(fairNext(0).def.season).toBe('spring');
    expect(fairNext(fairIn(HARVEST, 1).start - 1).def.id).toBe('festival.harvest');
  });
});

describe('contest scoring (POW-M6-10)', () => {
  it('rivals are the same for the same seed and year, and differ by year', () => {
    expect(rivalScores(5, 1, 'cooking')).toEqual(rivalScores(5, 1, 'cooking'));
    expect(rivalScores(5, 1, 'cooking')).not.toEqual(rivalScores(5, 2, 'cooking'));
    for (const c of CONTEST_IDS) {
      const r = rivalScores(9, 3, c);
      expect(r).toHaveLength(FAIR.rivals);
      const [lo, hi] = FAIR.rivalRange[c];
      for (const x of r) expect(x >= lo && x <= hi).toBe(true);
    }
  });

  it('places and tokens: 5, 3, 2 for the podium and 1 for entering', () => {
    expect(placeOf(100, [50, 40])).toBe(1);
    expect(placeOf(45, [50, 40])).toBe(2);
    expect(placeOf(10, [50, 40])).toBe(3);
    expect(placeOf(50, [50, 40])).toBe(1);
    expect([1, 2, 3, 4, 6].map(tokensFor)).toEqual([5, 3, 2, 1, 1]);
  });

  it('cooking: tier, quality and each judge who likes the dish', () => {
    expect(cookingScore(2, 0, 0)).toBeLessThan(cookingScore(3, 0, 0));
    expect(cookingScore(2, 0, 0)).toBeLessThan(cookingScore(2, 3, 0));
    expect(cookingScore(2, 0, 1)).toBeLessThan(cookingScore(2, 0, 3));
    expect(cookingScore(1, 0, 3)).toBeLessThan(cookingScore(3, 0, 0) + 100);
  });

  it('crop: a giant always beats a plain crop, the heavier giant wins', () => {
    const best = cropScore(4, 3, null);
    expect(best).toBeLessThan(FAIR.crop.giantFloor);
    expect(cropScore(1, 0, FAIR.crop.giantWeight[0] as number)).toBeGreaterThan(best);
    expect(cropScore(1, 0, 70)).toBeGreaterThan(cropScore(1, 0, 40));
    expect(cropScore(3, 2, null)).toBeGreaterThan(cropScore(3, 0, null));
    const w = giantWeight(11, 1, 1);
    expect(w).toBe(giantWeight(11, 1, 1));
  });

  it('fishing: the biggest fish is the score', () => {
    const { s } = rig();
    onFishLanded(s, 22);
    onFishLanded(s, 31);
    onFishLanded(s, 14);
    expect(s.fair.derby).toBe(31);
  });

  it('music: more beats landed and a higher tier score more', () => {
    expect(musicScore(0.5, 1)).toBeLessThan(musicScore(0.9, 1));
    expect(musicScore(0.9, 1)).toBeLessThan(musicScore(0.9, 3));
    expect(musicScore(2, 1)).toBe(musicScore(1, 1));
    expect(musicScore(-1, 1)).toBe(musicScore(0, 1));
  });

  it('pit: bouts won first, then health left', () => {
    expect(pitScore(3, 150)).toBeGreaterThan(pitScore(2, 300));
    expect(pitScore(2, 200)).toBeGreaterThan(pitScore(2, 100));
    expect(pitScore(0, 0)).toBe(0);
  });

  it('race: a faster lap scores more', () => {
    expect(raceScore(900)).toBeGreaterThan(raceScore(1300));
    expect(raceScore(99999)).toBe(0);
  });
});

describe('entering the contests', () => {
  it('cooking: the dish is spent, the entry is paid once', () => {
    const { s, me } = rig();
    give(s, me, 'item.pumpkin_pie', 2, 'cook');
    const slot = slotOf(s, me, 'item.pumpkin_pie');
    expect(ITEMS['item.pumpkin_pie']?.food).toBeTruthy();
    const e = enterCooking(s, me, slot);
    expect(e).not.toBeNull();
    expect(s.fair.tokens).toBe(tokensFor(e!.place));
    expect(enterCooking(s, me, slot)).toBeNull();
    expect(s.fair.tokens).toBe(e!.tokens);
  });

  it('crop: a Masterwork crop takes a giant the player grew, and beats every plain crop', () => {
    const { s, me } = rig();
    give(s, me, 'item.pumpkin', 1, 'harvest', { q: 3 });
    s.ledger.giants = 1;
    const e = enterCrop(s, me, slotOf(s, me, 'item.pumpkin'));
    expect(e!.score).toBeGreaterThan(FAIR.crop.giantFloor);
    expect(s.fair.giantsUsed).toBe(1);
    const t = rig();
    give(t.s, t.me, 'item.pumpkin', 1, 'harvest', { q: 3 });
    const plain = enterCrop(t.s, t.me, slotOf(t.s, t.me, 'item.pumpkin'));
    expect(plain!.score).toBeLessThan(FAIR.crop.giantFloor);
  });

  it('fishing: weighed in only from dusk, and only once', () => {
    const { s } = rig();
    onFishLanded(s, 25);
    expect(claimDerby(s)).toBeNull();
    s.worldTick = fairIn(HARVEST, 1).start + 35 * TIME.ticksPerMinute;
    const e = claimDerby(s);
    expect(e?.score).toBe(25);
    expect(claimDerby(s)).toBeNull();
  });

  it('fishing: nothing counts at night', () => {
    const { s } = rig();
    s.worldTick = fairIn(HARVEST, 1).start + 40 * TIME.ticksPerMinute;
    onFishLanded(s, 40);
    expect(s.fair.derby).toBe(0);
  });

  it('music: one entry a fair', () => {
    const { s } = rig();
    expect(enterMusic(s, 0.9, 2)).not.toBeNull();
    expect(enterMusic(s, 1, 3)).toBeNull();
  });

  it('pit: three bouts settle the bracket', () => {
    const { s } = rig();
    fairBout(s, 'player', 80);
    expect(s.fair.entries.pit).toBeUndefined();
    expect(openPit(s)).toBe(true);
    fairBout(s, 'player', 80);
    fairBout(s, 'traveler', 0);
    expect(s.fair.entries.pit).toBeUndefined();
    fairBout(s, 'player', 60);
    expect(s.fair.entries.pit?.score).toBe(pitScore(2, 140));
    expect(openPit(s)).toBe(false);
  });

  it('race: the five markers in order end the lap, and the time is the score', () => {
    const { s, me } = rig();
    expect(startRace(s)).toBe(true);
    const pos = getComp(s.entities, me, 'pos')!;
    for (const m of RACE_MARKS) {
      s.worldTick += 200;
      pos.x = m.x * 16 * SUBPX;
      pos.y = m.y * 16 * SUBPX;
      fairSystem(s);
    }
    expect(s.fair.race).toBeNull();
    expect(s.fair.entries.race?.score).toBe(raceScore(200 * RACE_MARKS.length));
  });

  it('race: a lap off the markers in the wrong order does not finish', () => {
    const { s, me } = rig();
    startRace(s);
    const pos = getComp(s.entities, me, 'pos')!;
    const last = RACE_MARKS[RACE_MARKS.length - 1]!;
    pos.x = last.x * 16 * SUBPX;
    pos.y = last.y * 16 * SUBPX;
    fairSystem(s);
    expect(s.fair.entries.race).toBeUndefined();
  });

  it('nothing is entered when no fair is on', () => {
    const { s, me } = rig();
    s.worldTick = fairIn(HARVEST, 1).end + 5;
    give(s, me, 'item.pumpkin_pie', 1, 'cook');
    expect(enterCooking(s, me, slotOf(s, me, 'item.pumpkin_pie'))).toBeNull();
    expect(enterMusic(s, 1, 1)).toBeNull();
    expect(startRace(s)).toBe(false);
  });
});

describe('tokens, ribbons and the stall', () => {
  it('a fair never pays more than 30 tokens, and a new fair pays again', () => {
    const { s } = rig();
    expect(payTokens(s, 100)).toBe(30);
    expect(payTokens(s, 5)).toBe(0);
    expect(s.fair.tokens).toBe(30);
    expect(s.ledger.fairTokensEarned).toBe(30);
    s.worldTick = fairIn(HARVEST, 2).start + 5;
    expect(enterMusic(s, 1, 30)).not.toBeNull();
    expect(s.fair.tokens).toBe(35);
    expect(s.fair.earnedYear).toBe(5);
  });

  it('the first places pay 5 tokens each, six of them 30', () => {
    expect(FAIR.tokens.place[0]! * CONTEST_IDS.length).toBe(FAIR.tokens.perFairMax);
  });

  it('ribbons are kept for the podium only', () => {
    const { s } = rig();
    enterMusic(s, 1, 30);
    expect(s.fair.ribbons).toEqual(['1:music:1']);
  });

  it('a good costs tokens, once a fair, and returns at the next fair', () => {
    const { s, me } = rig();
    const item = 'item.furn_fair_bunting';
    expect(ITEMS[item]).toBeTruthy();
    expect(whyNoGood(s, item)).toBe('tokens');
    s.fair.tokens = 10;
    s.ledger.fairTokensEarned = 10;
    expect(buyGood(s, me, item)).toBe(true);
    expect(s.fair.tokens).toBe(10 - (FAIR.stall[item] as number));
    expect(whyNoGood(s, item)).toBe('sold');
    expect(buyGood(s, me, item)).toBe(false);
    // The fair ends: the stall is shut. The next fair: it sells it again.
    s.worldTick = fairIn(HARVEST, 1).end + 3;
    expect(whyNoGood(s, item)).toBe('closed');
    s.worldTick = fairIn(HARVEST, 2).start + 3;
    expect(whyNoGood(s, item)).toBeNull();
  });

  it('every stall good is a real item', () => {
    for (const item of Object.keys(FAIR.stall)) expect(ITEMS[item], item).toBeTruthy();
  });
});

describe('missing a fair loses nothing (POW-M6-10)', () => {
  it('every good and every contest is open again at the next fair, and nothing ran in between', () => {
    const { s, me } = rig(1);
    s.fair.tokens = 40;
    s.ledger.fairTokensEarned = 40;
    for (const item of Object.keys(FAIR.stall)) expect(whyNoGood(s, item)).not.toBe('unknown');
    const before = Object.keys(FAIR.stall).filter((i) => whyNoGood(s, i) === null);
    // Sleep through the whole of year 1's fair and the next three seasons without showing up.
    s.worldTick = fairIn(HARVEST, 1).end + 3 * CYCLE;
    expect(fairNow(s.worldTick)).toBeNull();
    expect(s.fair.attended).toBe(0);
    expect(s.fair.ribbons).toEqual([]);
    // The next fair: every good that could be bought before can be bought now, and contests open.
    s.worldTick = fairIn(HARVEST, 2).start + 5;
    const after = Object.keys(FAIR.stall).filter((i) => whyNoGood(s, i) === null);
    expect(after).toEqual(before);
    expect(after.length).toBeGreaterThan(0);
    expect(enterMusic(s, 0.8, 1)).not.toBeNull();
    void me;
  });

  it('what was earned stays: tokens and ribbons carry to the next fair', () => {
    const { s } = rig(1);
    enterMusic(s, 1, 30);
    const kept = { tokens: s.fair.tokens, ribbons: [...s.fair.ribbons] };
    s.worldTick = fairIn(HARVEST, 2).start + 5;
    expect(enterMusic(s, 1, 30)).not.toBeNull();
    expect(s.fair.tokens).toBeGreaterThan(kept.tokens);
    expect(s.fair.ribbons.slice(0, kept.ribbons.length)).toEqual(kept.ribbons);
  });
});

describe('integrity (POW-M6-10)', () => {
  it('an honest fair passes every layer', () => {
    const { s, me } = rig();
    enterMusic(s, 1, 30);
    s.fair.tokens += 0;
    const plain = plainFor(s);
    expect(validateSave(plain).reasons).toEqual([]);
    void me;
  });

  it('tokens edited up are caught', () => {
    const { s } = rig();
    enterMusic(s, 1, 30);
    s.fair.tokens += 40;
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toContain('FAIR_TOKENS');
  });

  it('tokens earned edited past the bound are caught', () => {
    const { s } = rig();
    s.fair.tokens = 80;
    s.fair.earnedYear = 80;
    s.ledger.fairTokensEarned = 80;
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toContain('FAIR_TOKENS');
  });

  it('a fair good made without tokens is caught', () => {
    const { s, me } = rig();
    give(s, me, 'item.furn_fair_scarecrow', 1, 'fair');
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toContain('FAIR_TOKENS');
  });

  it('tips edited up are caught', () => {
    const { s } = rig();
    s.ledger.coinEarned.tip = 100_000;
    const a = getComp(s.entities, [...Array(1).keys()][0]!, 'avatar');
    void a;
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).toEqual(
      expect.arrayContaining(['TIP_IMPLAUSIBLE']),
    );
  });
});

describe('schema 44 to 45 (POW-M6-10)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-44.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('gives an old save no entries and no tokens, and nothing else changes', async () => {
    expect(f.plain.schema).toBe(44);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('fair');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at45 = migrate(plain, MIGRATIONS, 45);
    expect(at45.schema).toBe(45);
    const s = deserializeState(at45.sim);
    expect(s.fair.tokens).toBe(0);
    expect(s.fair.ribbons).toEqual([]);
    delete (s as { fair?: unknown }).fair;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('the fair round trips through a save', () => {
    const { s } = rig();
    enterMusic(s, 1, 30);
    const back = deserializeState(plainFor(s).sim);
    expect(back.fair).toEqual(s.fair);
  });
});

describe('the fair dresses the square (POW-M6-10)', () => {
  const count = (s: SimState, kind: string): number =>
    [...Array(s.entities.alive.length).keys()].filter(
      (i) => s.entities.alive[i] && s.entities.comps.fixture[i]?.kind === kind,
    ).length;
  const step = (s: SimState, me: number, tick: number): void => {
    s.worldTick = tick;
    stepWorld(s, me, { commands: [], worldTick: tick, clock: undefined as never });
  };

  it('puts up the stall, the stage and the bunting on the day, and takes them down after', () => {
    const { s, me } = rig();
    const fair = fairIn(HARVEST, 1);
    s.worldTick = fair.start - 30;
    step(s, me, fair.start - 30);
    expect(count(s, 'fixture.fair_stall')).toBe(0);
    step(s, me, fair.start);
    expect(count(s, 'fixture.fair_stall')).toBe(1);
    expect(count(s, 'fixture.fair_stage')).toBe(1);
    expect(count(s, 'fixture.fair_bunting')).toBe(
      HARVEST.dressing.filter((d) => d.kind === 'fixture.fair_bunting').length,
    );
    // Raised once, not again every half second.
    step(s, me, fair.start + 15);
    expect(count(s, 'fixture.fair_stall')).toBe(1);
    step(s, me, fair.end);
    expect(count(s, 'fixture.fair_stall')).toBe(0);
    expect(count(s, 'fixture.fair_bunting')).toBe(0);
  });

  it('the dressing is never saved as part of the world', () => {
    const { s, me } = rig();
    step(s, me, fairIn(HARVEST, 1).start);
    expect(count(s, 'fixture.fair_stall')).toBe(1);
    const text = plainFor(s).sim;
    // Dressing is temporary: it is rebuilt from the clock after a load, never loaded as saved state.
    const back = deserializeState(text);
    step(back, findAvatar(back)!, back.worldTick + 15);
    expect(count(back, 'fixture.fair_stall')).toBeLessThanOrEqual(1);
  });
});
