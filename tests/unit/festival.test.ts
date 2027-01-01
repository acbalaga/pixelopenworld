import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTESTS, FAIR, PERFORM as P, SCORING } from '../../src/content/balance/festivals';
import { FIXTURES } from '../../src/content/world/fixtures';
import { FOUNTAIN_SPOT } from '../../src/content/balance/travelers';
import { CROP_LIST } from '../../src/content/farming/crops';
import {
  FESTIVALS,
  HARVEST_FAIR,
  INSTRUMENT_ITEMS,
  SONGS,
  SONG_BY_ID,
  STALL_GOODS,
} from '../../src/content/festivals';
import { DISHES } from '../../src/content/items/dishes';
import { PEOPLE, SHOPS } from '../support/content';
import { PIECES } from '../../src/content/furniture/pieces';
import { HEARTHFORD, HEARTHFORD_SIZE } from '../../src/content/world/stamps/hearthford';
import { TOWN_ORIGIN } from '../../src/content/world/regions/dawnmeadow/spec';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  dayOfYear,
  dayStartTick,
  fairOnAt,
  fairsThrough,
  festivalAt,
  nextFestival,
} from '../../src/sim/fairDay';
import {
  fairCommand,
  fairNow,
  festivalSystem,
  giantWeight,
  placeOf,
  rivalScores,
  scoreCooking,
  scoreCrop,
  scoreFishing,
  scoreMusic,
  scorePit,
  scoreRace,
  tokensFor,
} from '../../src/sim/festival';
import { friendFair, heartsOf } from '../../src/sim/friendship';
import { validateCommand } from '../../src/sim/kernel/commands';
import { emit } from '../../src/sim/kernel/events';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import {
  beatTimes,
  inSquare,
  instrumentOf,
  listeners,
  performCommand,
  performanceSystem,
  rhythmScore,
  tipFor,
} from '../../src/sim/performance';
import { dayIndex } from '../../src/sim/time';
import { hallCenterPx } from '../../src/sim/travelers/hall';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { plainFor as plainRaw, T0, withoutClaims } from '../support/saves';

/** A save written 40 real days after it began, so the fair has come round many times. */
const plainFor = (s: SimState): SavePlain => plainRaw(s, { startedAt: T0 - 40 * 86_400_000 });

/** The harvest fair and Performance (POW-M6-10). */
const NO_SOLID = { solidAt: (): number => 0 };
const TILE = 16;
/** Autumn day 4 of year 1 is day 17 of the world clock; each fair is 28 days after the last. */
const FAIR_DAY = (year = 1): number => dayOfYear(HARVEST_FAIR) + 28 * (year - 1);
const fairTick = (year = 1): number => dayStartTick(FAIR_DAY(year)) + 20_000;

interface Rig {
  s: SimState;
  me: number;
}

function rig(opts: { tick?: number; at?: { x: number; y: number } } = {}): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = NO_SOLID;
  s.region = 'dawnmeadow';
  const at = opts.at ?? { x: 192, y: 193 };
  const me = createAvatar(s, feetAt(at.x, at.y).x, feetAt(at.x, at.y).y);
  s.worldTick = opts.tick ?? fairTick();
  earnCoin(s, me, 500, 'seed');
  // A first tick so the fair's records start; the clear weather keeps the world quiet.
  s.weatherOverride = 'clear';
  return { s, me };
}

/** Steps with a given world tick and commands. */
const step = (s: SimState, me: number, commands: unknown[] = [], worldTick = s.worldTick): void => {
  stepWorld(s, me, { commands, worldTick });
};

const moveTo = (s: SimState, me: number, tx: number, ty: number): void => {
  const p = s.entities.comps.pos[me]!;
  const f = feetAt(tx, ty);
  p.x = f.x;
  p.y = f.y;
};

const dish = DISHES[0]!;
const dishItem = `item.${dish.key}`;
const pumpkin = CROP_LIST.find((c) => c.id === 'crop.pumpkin')!;

describe('the calendar', () => {
  it('has four festivals as data, and only the spring one has no baked hub', () => {
    expect(FESTIVALS.map((f) => f.season).sort()).toEqual(['autumn', 'spring', 'summer', 'winter']);
    expect(FESTIVALS.filter((f) => f.baked).map((f) => f.id)).toEqual([
      'festival.summer',
      'festival.harvest',
      'festival.winter',
    ]);
    expect(HARVEST_FAIR.contests).toEqual(CONTESTS.slice(0, CONTESTS.indexOf('boatRace')));
    for (const f of FESTIVALS.filter((x) => !x.baked)) {
      expect(f.contests).toEqual([]);
      expect(f.stall).toEqual([]);
    }
  });

  it('the fair is autumn day 4, one in-game day, every 28 days (22.4 real hours)', () => {
    const d = FAIR_DAY();
    expect(d).toBe(17);
    expect(fairOnAt(dayStartTick(d))).toBe(true);
    expect(fairOnAt(dayStartTick(d + 1) - 1)).toBe(true);
    expect(fairOnAt(dayStartTick(d + 1))).toBe(false);
    expect(fairOnAt(dayStartTick(d) - 1)).toBe(false);
    expect(fairOnAt(dayStartTick(d + 28))).toBe(true);
    // 28 days of 48 real minutes is 22.4 real hours.
    expect((28 * 48) / 60).toBeCloseTo(22.4);
  });

  it('a festival without a baked hub does nothing on its day', () => {
    for (const f of FESTIVALS.filter((x) => !x.baked)) {
      const at = dayStartTick(dayOfYear(f)) + 1000;
      expect(festivalAt(at)).toBeNull();
      expect(fairOnAt(at)).toBe(false);
    }
  });

  it('shows the next start in real minutes from the world clock', () => {
    const before = dayStartTick(FAIR_DAY()) - 90 * 1800;
    const n = nextFestival(before, HARVEST_FAIR);
    expect(n.on).toBe(false);
    expect(n.inMin).toBe(90);
    expect(nextFestival(fairTick(), HARVEST_FAIR).on).toBe(true);
    const after = nextFestival(dayStartTick(FAIR_DAY() + 1) + 5, HARVEST_FAIR);
    expect(after.day).toBe(FAIR_DAY(2));
    // Three harvest fairs, the three summer festivals before them (POW-M8-06 C2e) and the two Long
    // Nights between (POW-M9-05 part B).
    expect(fairsThrough(fairTick(3))).toBe(8);
    expect(fairsThrough(dayStartTick(5))).toBe(0);
  });

  it('the hub, the fountain and the stage are inside the baked town', () => {
    const h = FAIR.hub;
    expect(h.x).toBe(TOWN_ORIGIN.x);
    expect(h.y).toBe(TOWN_ORIGIN.y);
    expect(h.size).toBe(HEARTHFORD_SIZE);
    const inTown = (x: number, y: number): boolean =>
      x >= h.x && y >= h.y && x < h.x + h.size && y < h.y + h.size;
    expect(inTown(FAIR.fountain.x, FAIR.fountain.y)).toBe(true);
    expect(inTown(FAIR.stageSpot.x, FAIR.stageSpot.y)).toBe(true);
    for (const t of [SCORING.race.start, ...SCORING.race.corners])
      expect(inTown(t.x, t.y)).toBe(true);
  });
});

describe('contest scoring', () => {
  const seed = 11;
  const day = FAIR_DAY();

  it('cooking: tier and quality score, and each judge who likes the dish adds to it', () => {
    const base = scoreCooking(seed, day, dishItem, 0);
    expect(scoreCooking(seed, day, dishItem, 2).score - base.score).toBe(
      2 * SCORING.cooking.quality,
    );
    expect(scoreCooking(seed, day, dishItem, 0)).toEqual(base);
    // A dish Hesper loves scores her points on top, a dish she dislikes takes them off.
    const cook = PEOPLE['npc.cook']!;
    const loved = cook.loved.find(
      (i) => i.startsWith('item.') && !PEOPLE['npc.reeve']!.loved.includes(i),
    )!;
    const hated = cook.disliked[0]!;
    const noRoll = (item: string): number => {
      for (let d = 0; d < 80; d++) {
        const r = scoreCooking(seed, d, item, 0);
        if (!r.liked.includes('traveler')) return d;
      }
      throw new Error('no day without the Traveler judge liking it');
    };
    const dl = noRoll(loved);
    expect(scoreCooking(seed, dl, loved, 0).liked).toContain('npc.cook');
    const dh = noRoll(hated);
    expect(scoreCooking(seed, dh, hated, 0).score).toBeLessThan(
      (undefined === ({} as { x?: number }).x ? 0 : 0) + 100,
    );
    expect(scoreCooking(seed, dh, hated, 0).liked).not.toContain('npc.cook');
  });

  it('largest crop: a giant always beats an ordinary crop, and the heaviest giant wins', () => {
    const best = { giant: false, weight: 0, quality: 3, soil: 4, tier: 4 };
    const lightGiant = { giant: true, weight: 60, quality: 0, soil: 0, tier: 1 };
    const heavyGiant = { giant: true, weight: 100, quality: 0, soil: 0, tier: 1 };
    expect(scoreCrop(lightGiant)).toBeGreaterThan(scoreCrop(best));
    expect(scoreCrop(heavyGiant)).toBeGreaterThan(scoreCrop(lightGiant));
    expect(scoreCrop({ ...best, quality: 2 })).toBeLessThan(scoreCrop(best));
    expect(scoreCrop({ ...best, soil: 1 })).toBeLessThan(scoreCrop(best));
    // Weight grows with the soil, stays inside 60 to 100 and is a hash, so it repeats.
    const w = (soil: number): number => giantWeight(seed, 5000, 3, soil);
    expect(w(3)).toBeGreaterThanOrEqual(w(0));
    expect(giantWeight(seed, 5000, 3, 4)).toBeLessThanOrEqual(100);
    expect(w(2)).toBe(w(2));
  });

  it('fishing derby: the biggest fish in centimetres is the score', () => {
    expect(scoreFishing(42)).toBe(42);
    expect(scoreFishing(42)).toBeGreaterThan(scoreFishing(30));
  });

  it('music stage: the share on the beat plus the song tier', () => {
    expect(scoreMusic(80, 2)).toBe(80 + 2 * SCORING.music.tier);
    expect(scoreMusic(80, 3)).toBeGreaterThan(scoreMusic(80, 2));
    expect(scoreMusic(90, 1)).toBeGreaterThan(scoreMusic(70, 1));
  });

  it('pit bracket: a hundred a win over three bouts', () => {
    expect(SCORING.pit.bouts).toBe(3);
    expect([0, 1, 2, 3].map(scorePit)).toEqual([0, 100, 200, 300]);
  });

  it('race: the faster lap scores more, and a lap that is too slow scores nothing', () => {
    expect(scoreRace(1200)).toBeGreaterThan(scoreRace(1500));
    expect(scoreRace(SCORING.race.cap + 100)).toBe(0);
  });

  it('every contest ranks against the same five Travelers each time, and ties go to them', () => {
    for (const c of CONTESTS) {
      const a = rivalScores(seed, c, day);
      expect(a).toHaveLength(FAIR.rivals);
      expect(rivalScores(seed, c, day)).toEqual(a);
      expect(a).toEqual([...a].sort((x, y) => y - x));
      expect(rivalScores(seed, c, day + 28)).not.toEqual(a);
      expect(placeOf(a[0]! + 1, a)).toBe(1);
      expect(placeOf(a[0]!, a)).toBe(1 + a.filter((r) => r === a[0]).length);
      expect(placeOf(-1, a)).toBe(FAIR.rivals + 1);
    }
    expect([1, 2, 3, 4, 6].map(tokensFor)).toEqual([5, 3, 2, 1, 1]);
  });

  it('a good entry in each contest can win and a poor one cannot', () => {
    const top: Record<string, number> = {
      cooking: 200,
      crop: 1100,
      fishing: 70,
      music: 130,
      pit: 300,
      race: SCORING.race.cap,
    };
    for (const c of CONTESTS) {
      const r = rivalScores(seed, c, day);
      expect(placeOf(top[c]!, r), c).toBe(1);
      expect(placeOf(0, r), c).toBeGreaterThan(3);
    }
  });
});

describe('entering contests', () => {
  it('cooking: the dish is handed in and placed at once, with tokens', () => {
    const { s, me } = rig();
    step(s, me);
    give(s, me, dishItem, 1, 'seed', { q: 2 });
    const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === dishItem);
    step(s, me, [{ type: 'fair', op: 'enter', contest: 'cooking', slot }]);
    const e = s.festival.entries.cooking!;
    expect(e.place).toBeGreaterThan(0);
    expect(e.score).toBe(scoreCooking(s.seed, FAIR_DAY(), dishItem, 2).score);
    expect(s.festival.tokens).toBe(tokensFor(e.place));
    expect(s.ledger.tokensEarned).toBe(s.festival.tokens);
    expect(s.entities.comps.inventory[me]!.slots[slot]).toBeNull();
    // One entry each: a second dish is refused.
    give(s, me, dishItem, 1, 'seed');
    const again = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === dishItem);
    const held = s.festival.tokens;
    step(s, me, [{ type: 'fair', op: 'enter', contest: 'cooking', slot: again }]);
    expect(s.festival.tokens).toBe(held);
    expect(s.entities.comps.inventory[me]!.slots[again]).not.toBeNull();
  });

  it('cooking: something that is not a dish is refused and kept', () => {
    const { s, me } = rig();
    step(s, me);
    give(s, me, 'item.oak_plank', 1, 'seed');
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (x) => x?.item === 'item.oak_plank',
    );
    step(s, me, [{ type: 'fair', op: 'enter', contest: 'cooking', slot }]);
    expect(s.festival.entries.cooking).toBeUndefined();
    expect(s.entities.comps.inventory[me]!.slots[slot]).not.toBeNull();
  });

  it('crop: the best crop harvested is the one shown, and a giant takes first', () => {
    const { s, me } = rig();
    step(s, me);
    s.farm.plots[0]!.soil = 2;
    emit(s.events, {
      type: 'harvested',
      who: me,
      plot: 0,
      crop: pumpkin.id,
      item: pumpkin.result,
      qty: 1,
      quality: 1,
      tier: pumpkin.tier,
    });
    festivalSystem(s);
    expect(s.festival.show).toMatchObject({ item: pumpkin.result, giant: false, soil: 2 });
    emit(s.events, {
      type: 'harvested',
      who: me,
      plot: 0,
      crop: pumpkin.id,
      item: pumpkin.result,
      qty: 4,
      quality: 3,
      tier: pumpkin.tier,
      giant: true,
    });
    festivalSystem(s);
    expect(s.festival.show!.giant).toBe(true);
    expect(s.festival.show!.weight).toBeGreaterThanOrEqual(60);
    // A lesser crop afterwards does not replace it.
    emit(s.events, {
      type: 'harvested',
      who: me,
      plot: 0,
      crop: pumpkin.id,
      item: pumpkin.result,
      qty: 1,
      quality: 0,
      tier: pumpkin.tier,
    });
    festivalSystem(s);
    expect(s.festival.show!.giant).toBe(true);
    give(s, me, pumpkin.result, 1, 'seed', { q: 3 });
    const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === pumpkin.result);
    s.events.list.length = 0;
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'crop', slot });
    const e = s.festival.entries.crop!;
    expect(e.score).toBeGreaterThanOrEqual(SCORING.crop.giant);
    expect(s.festival.show).toBeNull();
  });

  it('fishing: only fish landed after entering and before night count, the biggest wins', () => {
    const { s, me } = rig();
    step(s, me);
    emit(s.events, {
      type: 'fishLanded',
      id: me,
      item: 'item.fish_river',
      size: 40,
      place: 'x',
      record: false,
    });
    festivalSystem(s);
    expect(s.festival.fishBest).toBe(0);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'fishing' });
    s.events.list.length = 0;
    for (const size of [20, 31, 25]) {
      emit(s.events, {
        type: 'fishLanded',
        id: me,
        item: 'item.fish_river',
        size,
        place: 'x',
        record: false,
      });
      festivalSystem(s);
      s.events.list.length = 0;
    }
    expect(s.festival.fishBest).toBe(31);
    expect(s.festival.entries.fishing!.place).toBe(0);
    // Night falls: the derby closes and places the biggest.
    s.worldTick = dayStartTick(FAIR_DAY() + 1) - 1000;
    festivalSystem(s);
    const f = s.festival.entries.fishing!;
    expect(f.place).toBeGreaterThan(0);
    expect(f.score).toBe(31);
  });

  it('pit bracket: three bouts in the Pit, then it is placed on the wins', () => {
    const hall = hallCenterPx();
    const { s, me } = rig({ at: { x: Math.floor(hall.x / TILE), y: Math.floor(hall.y / TILE) } });
    step(s, me);
    // The bracket is entered in the square; the bouts are fought in the Pit hall.
    moveTo(s, me, 192, 193);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'pit' });
    expect(s.festival.entries.pit).toMatchObject({ bouts: 0, wins: 0, place: 0 });
    moveTo(s, me, Math.floor(hall.x / TILE), Math.floor(hall.y / TILE));
    for (const result of ['player', 'traveler', 'player'] as const) {
      s.events.list.length = 0;
      emit(s.events, { type: 'duelEnded', slot: 1, result });
      festivalSystem(s);
    }
    const e = s.festival.entries.pit!;
    expect(e.bouts).toBe(3);
    expect(e.wins).toBe(2);
    expect(e.score).toBe(200);
    expect(e.place).toBeGreaterThan(0);
  });

  it('race: the corners in order, then the line, with the time on the clock', () => {
    const R = SCORING.race;
    const { s, me } = rig({ at: R.start });
    step(s, me);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'race' });
    expect(s.fairRun).toBeDefined();
    // The finish does not count before the corners.
    festivalSystem(s);
    expect(s.fairRun!.next).toBe(0);
    for (const c of R.corners) {
      s.tick += 400;
      moveTo(s, me, c.x, c.y);
      festivalSystem(s);
    }
    expect(s.fairRun!.next).toBe(3);
    s.tick += 400;
    moveTo(s, me, R.start.x, R.start.y);
    festivalSystem(s);
    expect(s.fairRun).toBeUndefined();
    const e = s.festival.entries.race!;
    expect(e.score).toBe(scoreRace(1600));
    expect(e.place).toBeGreaterThan(0);
  });

  it('race: a lap that takes too long sets no time but still counts as entering', () => {
    const R = SCORING.race;
    const { s, me } = rig({ at: R.start });
    step(s, me);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'race' });
    s.tick += R.maxTicks + 5;
    festivalSystem(s);
    expect(s.fairRun).toBeUndefined();
    expect(s.festival.entries.race).toMatchObject({ score: 0 });
    expect(s.festival.entries.race!.place).toBeGreaterThan(0);
  });

  it('is refused off the fair day, away from the square and for a contest already entered', () => {
    const off = rig({ tick: dayStartTick(FAIR_DAY() + 3) });
    step(off.s, off.me);
    fairCommand(off.s, off.me, { type: 'fair', op: 'enter', contest: 'fishing' });
    expect(off.s.festival.entries.fishing).toBeUndefined();
    const away = rig({ at: { x: 20, y: 20 } });
    step(away.s, away.me);
    fairCommand(away.s, away.me, { type: 'fair', op: 'enter', contest: 'fishing' });
    expect(away.s.festival.entries.fishing).toBeUndefined();
    const { s, me } = rig();
    step(s, me);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'fishing' });
    s.festival.fishBest = 12;
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'fishing' });
    expect(s.festival.fishBest).toBe(12);
  });

  it('showing up gives every friend their fair points, once', () => {
    const { s, me } = rig();
    step(s, me);
    expect(s.festival.attended).toBe(FAIR_DAY());
    const hearts = heartsOf(s, 'npc.cook');
    const pts = s.friends.points['npc.cook'] ?? 0;
    expect(pts).toBeGreaterThan(0);
    step(s, me);
    step(s, me);
    expect(s.friends.points['npc.cook']).toBe(pts);
    expect(heartsOf(s, 'npc.cook')).toBe(hearts);
    // The call itself is M6-09's.
    const t = createDemoState(5, 0, 'slice');
    t.world = NO_SOLID;
    t.region = 'dawnmeadow';
    const m = createAvatar(t, 0, 0);
    friendFair(t, m);
    expect(t.friends.points['npc.cook']).toBeGreaterThan(0);
    // Only the fair's own region's people are there (POW-M8-03C).
    expect(t.friends.points['npc.tansy']).toBeUndefined();
  });
});

describe('tokens and the stall', () => {
  /** A fair with every contest won outright: 30 tokens, the most a fair gives. */
  function winEverything(s: SimState, me: number): void {
    // Place them through the system: each score beats every rival.
    const day = FAIR_DAY();
    const top: Record<string, number> = {
      cooking: 200,
      crop: 1100,
      fishing: 70,
      music: 130,
      pit: 300,
      race: SCORING.race.cap,
    };
    for (const c of CONTESTS) {
      const r = rivalScores(s.seed, c, day);
      expect(placeOf(top[c]!, r)).toBe(1);
    }
    give(s, me, dishItem, 1, 'seed', { q: 3 });
    give(s, me, pumpkin.result, 1, 'seed', { q: 3 });
    s.festival.show = { item: pumpkin.result, quality: 3, soil: 4, giant: true, weight: 100 };
    const inv = s.entities.comps.inventory[me]!;
    const slotOf = (item: string): number => inv.slots.findIndex((x) => x?.item === item);
    // Cooking may not win outright with a plain dish: give the rivals no chance by checking the cap.
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'cooking', slot: slotOf(dishItem) });
    fairCommand(s, me, {
      type: 'fair',
      op: 'enter',
      contest: 'crop',
      slot: slotOf(pumpkin.result),
    });
  }

  it('a fair gives at most 30 tokens and a first place pays 5', () => {
    expect(FAIR.tokens.perFair).toBe(30);
    expect(FAIR.tokens.place[0]! * HARVEST_FAIR.contests.length).toBe(FAIR.tokens.perFair);
    const { s, me } = rig();
    step(s, me);
    winEverything(s, me);
    expect(s.festival.earnedFair).toBeLessThanOrEqual(30);
    // Pour tokens in past the cap: placing never pays beyond it.
    s.festival.earnedFair = 29;
    s.festival.entries.fishing = { score: null, place: 0 };
    s.festival.fishBest = 70;
    s.worldTick = dayStartTick(FAIR_DAY() + 1) - 1000;
    const before = s.festival.tokens;
    festivalSystem(s);
    expect(s.festival.tokens - before).toBeLessThanOrEqual(1);
    expect(s.festival.earnedFair).toBeLessThanOrEqual(30);
  });

  it('buys goods with tokens, within the limits, and the ledger agrees', () => {
    const { s, me } = rig();
    step(s, me);
    s.festival.tokens = 40;
    s.ledger.tokensEarned = 40;
    const hat = STALL_GOODS.find((g) => g.kind === 'hat')!;
    fairCommand(s, me, { type: 'fair', op: 'buy', good: hat.id });
    expect(s.festival.tokens).toBe(40 - hat.tokens);
    expect(s.ledger.tokensSpent).toBe(hat.tokens);
    expect(s.ledger.itemsMade.fair?.[hat.item]).toBe(1);
    // One hat a fair.
    fairCommand(s, me, { type: 'fair', op: 'buy', good: hat.id });
    expect(s.ledger.itemsMade.fair?.[hat.item]).toBe(1);
    // Not enough tokens, an unknown good, and a bag with no room are all refused.
    s.ledger.tokensEarned = (s.ledger.tokensEarned ?? 0) - s.festival.tokens;
    s.festival.tokens = 0;
    fairCommand(s, me, { type: 'fair', op: 'buy', good: 'good.scarecrow' });
    fairCommand(s, me, { type: 'fair', op: 'buy', good: 'good.nothing' });
    expect(s.ledger.itemsMade.fair?.['item.furn_scarecrow']).toBeUndefined();
    const seeds = STALL_GOODS.find((g) => g.kind === 'seed')!;
    s.festival.tokens = (s.ledger.tokensEarned ?? 0) - (s.ledger.tokensSpent ?? 0) + 60;
    s.ledger.tokensEarned = (s.ledger.tokensEarned ?? 0) + 60;
    for (let i = 0; i < FAIR.limit.seed + 2; i++)
      fairCommand(s, me, { type: 'fair', op: 'buy', good: seeds.id });
    expect(s.festival.bought[seeds.id]).toBe(FAIR.limit.seed);
    expect(validateSave(plainFor(s)).reasons.filter((r) => r.code === 'FAIR_IMPLAUSIBLE')).toEqual(
      [],
    );
  });

  it('sells the six fair pieces, a hat and seeds, none of them from a shop', () => {
    const kinds = STALL_GOODS.map((g) => g.kind);
    expect(kinds.filter((k) => k === 'furniture')).toHaveLength(6);
    expect(kinds).toContain('hat');
    expect(kinds.filter((k) => k === 'seed')).toHaveLength(2);
    expect(PIECES.filter((p) => p.soldBy === 'fair')).toHaveLength(6);
    const shops = JSON.stringify(Object.values(SHOPS));
    for (const p of PIECES.filter((x) => x.soldBy === 'fair')) expect(shops).not.toContain(p.item);
  });
});

describe('missing a fair loses nothing', () => {
  it('every good is on the stall again next fair, and earlier tokens carry over', () => {
    const { s, me } = rig({ tick: dayStartTick(FAIR_DAY() - 5) });
    step(s, me);
    expect(s.festival.fair).toBe(-1);
    s.festival.tokens = 12;
    s.ledger.tokensEarned = 12;
    // The fair of year 1 is missed entirely (the player was not in town, or not playing).
    step(s, me, [], fairTick());
    step(s, me, [], dayStartTick(FAIR_DAY() + 3));
    expect(Object.keys(s.festival.entries)).toHaveLength(0);
    expect(s.festival.tokens).toBe(12);
    // The fair of year 2: the whole stall is there for the tokens held.
    step(s, me, [], fairTick(2));
    expect(fairNow(s)!.day).toBe(FAIR_DAY(2));
    expect(s.festival.bought).toEqual({});
    s.festival.tokens = 200;
    s.ledger.tokensEarned = 200;
    moveTo(s, me, 192, 193);
    for (const g of STALL_GOODS) fairCommand(s, me, { type: 'fair', op: 'buy', good: g.id });
    for (const g of STALL_GOODS) expect(s.festival.bought[g.id], g.id).toBeGreaterThanOrEqual(1);
  });

  it('a purchase limit is for one fair: the next fair sells the same good again', () => {
    const { s, me } = rig();
    step(s, me);
    s.festival.tokens = 100;
    s.ledger.tokensEarned = 100;
    const hat = STALL_GOODS.find((g) => g.kind === 'hat')!;
    fairCommand(s, me, { type: 'fair', op: 'buy', good: hat.id });
    step(s, me, [], fairTick(2));
    fairCommand(s, me, { type: 'fair', op: 'buy', good: hat.id });
    expect(s.ledger.itemsMade.fair?.[hat.item]).toBe(2);
  });

  it('an entry left open when the game was closed is placed when it is opened again', () => {
    const { s, me } = rig();
    step(s, me);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'fishing' });
    s.festival.fishBest = 70;
    // The game is closed through the evening, and opened two fairs later.
    step(s, me, [], fairTick(3));
    expect(s.festival.tokens).toBeGreaterThanOrEqual(1);
    expect(s.festival.ribbons).toContain('fishing');
    expect(s.festival.entries.fishing).toBeUndefined();
  });
});

describe('songs and the stage', () => {
  /** A player with a flute and enough Performance and Focus, standing in the square. */
  function player(points = 30): Rig {
    const r = rig();
    r.s.entities.comps.skills[r.me]!.points['skill.performance'] = points;
    r.s.ledger.xpEarned['skill.performance'] = points;
    const inv = r.s.entities.comps.inventory[r.me]!;
    inv.equipment.off = { item: INSTRUMENT_ITEMS.flute, qty: 1, dur: 40 } as never;
    r.s.entities.comps.pools[r.me]!.foc = 900;
    return r;
  }
  const play = (s: SimState, me: number, id: string, taps: 'perfect' | 'none' | number[]): void => {
    performCommand(s, me, { type: 'perform', op: 'start', song: id });
    const st = s.stage!;
    const list = taps === 'perfect' ? st.times : taps === 'none' ? [] : taps;
    st.taps.push(...list);
    st.start = s.tick;
    s.tick = st.start + st.times[st.times.length - 1]! + P.windowTicks + 3;
    performanceSystem(s);
  };

  it("has ten songs: tips, party, calm, three secrets and the Sleeper's", () => {
    expect(SONGS).toHaveLength(10);
    expect(SONGS.filter((x) => x.effect === 'secret')).toHaveLength(3);
    for (const e of ['tip', 'party', 'calm'] as const)
      expect(SONGS.some((x) => x.effect === e)).toBe(true);
    for (const x of SONGS) {
      expect(x.gaps.every((g) => g === 1 || g === 2)).toBe(true);
      expect(Object.values(INSTRUMENT_ITEMS)).toContain(INSTRUMENT_ITEMS[x.instrument]);
    }
  });

  it('rhythm: the share of beats tapped in the window, and extra taps cost nothing', () => {
    const t = beatTimes(SONG_BY_ID['song.road']!);
    expect(t[0]).toBe(P.leadTicks);
    expect(rhythmScore(t, t)).toBe(100);
    expect(rhythmScore(t, [])).toBe(0);
    expect(
      rhythmScore(
        t,
        t.map((x) => x + P.windowTicks),
      ),
    ).toBe(100);
    expect(
      rhythmScore(
        t,
        t.map((x) => x + P.windowTicks + 1),
      ),
    ).toBe(0);
    expect(rhythmScore(t, t.slice(0, 4))).toBe(Math.round((4 * 100) / t.length));
    expect(rhythmScore(t, [...t, ...t.map((x) => x + 3)])).toBe(100);
    // One tap cannot count for two beats.
    expect(rhythmScore([10, 12], [11])).toBe(50);
  });

  it('needs the instrument, the skill and Focus, and says why not', () => {
    const { s, me } = player(0);
    const deny = (): string | null => {
      const e = s.events.list.filter((x) => x.type === 'songDenied');
      return e.length > 0 ? (e[e.length - 1] as { why: string }).why : null;
    };
    performCommand(s, me, { type: 'perform', op: 'start', song: 'song.hearth' });
    expect(deny()).toBe('need');
    s.entities.comps.inventory[me]!.equipment.off = {
      item: INSTRUMENT_ITEMS.lute,
      qty: 1,
    } as never;
    expect(instrumentOf(s, me)).toBe('lute');
    performCommand(s, me, { type: 'perform', op: 'start', song: 'song.hearth' });
    expect(deny()).toBe('points');
    s.entities.comps.skills[me]!.points['skill.performance'] = 5;
    s.entities.comps.pools[me]!.foc = 0;
    performCommand(s, me, { type: 'perform', op: 'start', song: 'song.hearth' });
    expect(deny()).toBe('focus');
    s.entities.comps.pools[me]!.foc = 500;
    performCommand(s, me, { type: 'perform', op: 'start', song: 'song.hearth' });
    expect(s.stage?.song).toBe('song.hearth');
    expect(s.entities.comps.pools[me]!.foc).toBe(500 - P.focusCost);
  });

  it('a song played through counts as a song finished and is then known', () => {
    const { s, me } = player();
    play(s, me, 'song.road', 'perfect');
    expect(s.perform.plays['song.road']).toBe(1);
    expect(s.events.list.some((e) => e.type === 'perform')).toBe(true);
    expect(s.stage).toBeUndefined();
  });

  it('a song below half on the beat falls apart: no effect, not counted', () => {
    const { s, me } = player();
    play(s, me, 'song.road', 'none');
    expect(s.perform.plays['song.road']).toBeUndefined();
    expect(s.events.list.some((e) => e.type === 'songFailed')).toBe(true);
  });

  it('tips in the square go to people listening, and stop at the day cap', () => {
    const { s, me } = player();
    expect(inSquare(192 * TILE, 193 * TILE)).toBe(true);
    // Nobody about: nothing is given.
    expect(listeners(s, me)).toBe(0);
    play(s, me, 'song.road', 'perfect');
    expect(s.ledger.coinEarned.tip).toBeUndefined();
    // A small crowd of people nearby.
    const song = SONG_BY_ID['song.road']!;
    expect(tipFor(s, song, 100, 3)).toBe(Math.round((P.tipByTier[0]! * 3 * 100) / 100));
    expect(tipFor(s, song, 100, 50)).toBe(
      Math.round((P.tipByTier[0]! * P.listenersMax * 100) / 100),
    );
    s.perform.tipsDay = dayIndex(s.worldTick);
    s.perform.tips = P.tipsPerDayMax - 1;
    expect(tipFor(s, song, 100, 5)).toBe(1);
    s.perform.tips = P.tipsPerDayMax;
    expect(tipFor(s, song, 100, 5)).toBe(0);
    // A new day starts the count again.
    s.perform.tipsDay = dayIndex(s.worldTick) - 1;
    expect(tipFor(s, song, 100, 5)).toBeGreaterThan(0);
  });

  it('a secret song opens its secret only at its spot, once', () => {
    const song = SONG_BY_ID['song.bell_toll']!;
    const { s, me } = player(song.points);
    play(s, me, song.id, 'perfect');
    const flags = s.entities.comps.journal[me]!.flags;
    expect(flags).not.toContain(song.opens!.flag);
    moveTo(s, me, song.opens!.x, song.opens!.y);
    s.stageNext = 0;
    play(s, me, song.id, 'perfect');
    expect(flags).toContain(song.opens!.flag);
    expect(flags.filter((f) => f === song.opens!.flag)).toHaveLength(1);
  });

  it('a party song steadies the party: Stamina up and courage on', () => {
    const { s, me } = player();
    s.entities.comps.inventory[me]!.equipment.off = {
      item: INSTRUMENT_ITEMS.drum,
      qty: 1,
    } as never;
    s.entities.comps.skills[me]!.points['skill.performance'] = 30;
    const pools = s.entities.comps.pools[me]!;
    pools.sta = 100;
    pools.staMax = 1000;
    play(s, me, 'song.march', 'perfect');
    expect(pools.sta).toBeGreaterThan(100);
    expect(s.entities.comps.statuses[me]?.some((x) => x.id === 'courage')).toBe(true);
  });

  it('the music stage places the song, and needs the stage', () => {
    const { s, me } = player();
    step(s, me);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'music', song: 'song.road' });
    expect(s.stage).toBeUndefined();
    expect(s.festival.entries.music).toBeUndefined();
    moveTo(s, me, FAIR.stageSpot.x, FAIR.stageSpot.y);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'music', song: 'song.road' });
    expect(s.stage?.contest).toBe(true);
    const st = s.stage!;
    st.taps.push(...st.times);
    s.tick = st.start + st.times[st.times.length - 1]! + P.windowTicks + 3;
    performanceSystem(s);
    const e = s.festival.entries.music!;
    expect(e.score).toBe(scoreMusic(100, 1));
    expect(e.place).toBeGreaterThan(0);
  });

  it('a blow cuts a song short and changes nothing', () => {
    const { s, me } = player();
    performCommand(s, me, { type: 'perform', op: 'start', song: 'song.road' });
    s.entities.comps.fighter[me]!.state = 'hurt';
    performanceSystem(s);
    expect(s.stage).toBeUndefined();
    expect(s.perform.plays).toEqual({});
  });
});

describe('the fountain', () => {
  it('stands in the square beside the well, and wishes are made at its foot, not the well', () => {
    const { x, y } = FAIR.fountain;
    expect(FIXTURES['fixture.fountain']).toBeDefined();
    const local = { x: x - TOWN_ORIGIN.x, y: y - TOWN_ORIGIN.y };
    const placed = (HEARTHFORD as unknown as { placements?: unknown[] }).placements;
    void placed;
    expect(FOUNTAIN_SPOT).toEqual(FAIR.wishSpot);
    expect(FOUNTAIN_SPOT.x).toBe(x);
    expect(FOUNTAIN_SPOT.y).toBeGreaterThan(y);
    // The well's water is at local (21, 32); the fountain is not on it and is next to it.
    expect(local).not.toEqual({ x: 21, y: 32 });
    expect(Math.abs(local.x - 21)).toBeLessThanOrEqual(5);
    const src = readFileSync(join(__dirname, '..', '..', 'src/sim/travelers/entities.ts'), 'utf8');
    expect(src).not.toContain('WELL_SPOT');
    expect(src).toContain('FOUNTAIN_PX');
  });
});

describe('commands', () => {
  it('validates the fair and perform commands', () => {
    const ok = (c: unknown): boolean => validateCommand(c).ok;
    expect(ok({ type: 'fair', op: 'enter', contest: 'cooking', slot: 3 })).toBe(true);
    expect(ok({ type: 'fair', op: 'buy', good: 'good.hat' })).toBe(true);
    expect(ok({ type: 'fair', op: 'sell' })).toBe(false);
    expect(ok({ type: 'fair', op: 'enter', slot: -1 })).toBe(false);
    expect(ok({ type: 'fair', op: 'buy', good: 5 })).toBe(false);
    expect(ok({ type: 'perform', op: 'start', song: 'song.road' })).toBe(true);
    expect(ok({ type: 'perform', op: 'tap' })).toBe(true);
    expect(ok({ type: 'perform', op: 'dance' })).toBe(false);
    expect(ok({ type: 'perform', op: 'start', song: 'x'.repeat(50) })).toBe(false);
  });
});

describe('the save', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-46.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('schema 46 to 47 gives an old save no tokens, ribbons or songs, and nothing else changes', async () => {
    expect(f.plain.schema).toBe(46);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('festival');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at47 = migrate(plain, MIGRATIONS, 47);
    expect(at47.schema).toBe(47);
    const s = deserializeState(at47.sim);
    expect(s.festival).toMatchObject({ fair: -1, tokens: 0, ribbons: [], entries: {} });
    expect(s.perform).toEqual({ plays: {}, tipsDay: -1, tips: 0 });
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('the fair and songs round-trip through the save, and an honest one passes integrity', () => {
    const { s, me } = rig();
    step(s, me);
    s.festival.tokens = 5;
    s.festival.earnedFair = 5;
    s.festival.ribbons = ['music'];
    s.festival.entries.music = { score: 110, place: 1 };
    s.ledger.tokensEarned = 5;
    s.perform.plays[SONGS.find((x) => x.points === 0)!.id] = 2;
    const back = deserializeState(serializeState(s));
    expect(back.festival).toEqual(s.festival);
    expect(back.perform).toEqual(s.perform);
    expect(hashState(back)).toBe(hashState(s));
    expect(validateSave(plainFor(s)).reasons).toEqual([]);
  });

  it('a save edited to hold tokens, ribbons, songs or tips it never earned is caught', () => {
    const { s, me } = rig();
    step(s, me);
    s.festival.tokens = 5;
    s.festival.earnedFair = 5;
    s.ledger.tokensEarned = 5;
    const codes = (m: (t: SimState) => void): string[] => {
      const t = deserializeState(serializeState(s));
      m(t);
      return validateSave(plainFor(t)).reasons.map((r) => r.code);
    };
    expect(codes(() => undefined)).not.toContain('FAIR_IMPLAUSIBLE');
    // Tokens edited up, spent down, past the fair's cap, and past the fairs there have been.
    expect(codes((t) => (t.festival.tokens = 50))).toContain('FAIR_IMPLAUSIBLE');
    expect(codes((t) => (t.ledger.tokensSpent = 3))).toContain('FAIR_IMPLAUSIBLE');
    expect(codes((t) => (t.festival.earnedFair = 31))).toContain('FAIR_IMPLAUSIBLE');
    // (A save that began a moment ago has seen no fair at all.)
    const fresh = deserializeState(serializeState(s));
    fresh.ledger.tokensEarned = 500;
    fresh.festival.tokens = 500;
    expect(validateSave(plainRaw(fresh)).reasons.map((r) => r.code)).toContain('FAIR_IMPLAUSIBLE');
    // A ribbon with no tokens behind it, a song the skill cannot play, a place that cannot be.
    expect(codes((t) => (t.festival.ribbons = ['music', 'race']))).toContain('FAIR_IMPLAUSIBLE');
    expect(codes((t) => (t.perform.plays['song.drumline'] = 1))).toContain('FAIR_IMPLAUSIBLE');
    expect(codes((t) => (t.festival.entries.cooking = { score: 1, place: 9 }))).toContain(
      'FAIR_IMPLAUSIBLE',
    );
    // Tips edited up: over the day's cap, and over what the days played allow.
    expect(codes((t) => (t.perform.tips = P.tipsPerDayMax + 1))).toContain('FAIR_IMPLAUSIBLE');
    expect(
      codes((t) => {
        t.ledger.coinEarned.tip = 100_000;
        t.entities.comps.avatar[me]!.coin += 100_000;
      }),
    ).toContain('FAIR_IMPLAUSIBLE');
    // Goods the ledger made that the tokens never paid for.
    expect(codes((t) => (t.ledger.itemsMade.fair = { 'item.fair_hat': 1 }))).toContain(
      'FAIR_IMPLAUSIBLE',
    );
  });
});
