import { describe, expect, it } from 'vitest';
import '../support/content';
import { FAIR, SCORING, WINTER } from '../../src/content/balance/festivals';
import { FESTIVALS, WINTER_FESTIVAL } from '../../src/content/festivals';
import { FROSTSPINE } from '../../src/content/world/regions/frostspine/spec';
import { SLED_RUNS } from '../../src/content/world/sledRuns';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { dayOfYear, dayStartTick, fairOnAt, winterOnAt } from '../../src/sim/fairDay';
import {
  fairCommand,
  fairNow,
  festivalSystem,
  inHub,
  POT_DISHES,
  rivalScores,
} from '../../src/sim/festival';
import { addItem, countItem } from '../../src/sim/items';
import { clearEvents, emit } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { runPar } from '../../src/sim/summitWall';
import { dayPhase } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk, Solid } from '../../src/sim/world/chunk';
import { fairView } from '../../src/ui/menu/fairModel';
import { bakeRegion } from '../../tools/bake-world/bake';

/** The Long Night at Highhearth (POW-M9-05 part B, regions/06-frostspine section 9). */
const DAY = dayOfYear(WINTER_FESTIVAL);
const at = (phase: string): number => {
  for (let t = dayStartTick(DAY) + 100; t < dayStartTick(DAY + 1); t += 900)
    if (dayPhase(t) === phase) return t + 900;
  throw new Error(phase);
};

function rig(phase = 'day', spot: { x: number; y: number } = SCORING.lanterns.start) {
  const s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'frostspine';
  s.weatherOverride = 'clear';
  s.worldTick = at(phase);
  const f = feetAt(spot.x, spot.y);
  const me = createAvatar(s, f.x, f.y);
  festivalSystem(s);
  clearEvents(s.events);
  return { s, me };
}
const move = (s: SimState, me: number, p: { x: number; y: number }): void => {
  const f = feetAt(p.x, p.y);
  s.entities.comps.pos[me]!.x = f.x;
  s.entities.comps.pos[me]!.y = f.y;
};
const denied = (s: SimState): string | undefined => {
  const e = s.events.list.find((x) => x.type === 'fairDenied');
  return e?.type === 'fairDenied' ? e.why : undefined;
};

describe('the Long Night', () => {
  it('is on its own day in winter, in Highhearth and not in Hearthford on the same tiles', () => {
    expect(winterOnAt(at('day'))).toBe(true);
    expect(fairOnAt(at('day'))).toBe(false);
    const { s, me } = rig();
    expect(fairNow(s)?.fest).toBe(WINTER_FESTIVAL);
    expect(inHub(s, me)).toBe(true);
    s.region = 'dawnmeadow';
    expect(inHub(s, me)).toBe(false);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'soup', slot: 0 });
    expect(denied(s)).toBe('highhearth');
    for (const f of FESTIVALS) expect(f.baked, f.id).toBe(f.region !== null);
  });

  it('shows its three contests on the fair page', () => {
    const { s, me } = rig('dusk');
    expect(fairView(s, me).contests.map((c) => c.contest)).toEqual(WINTER_FESTIVAL.contests);
    for (const c of fairView(s, me).contests) expect(c.desc).not.toMatch(/[—–]/);
  });

  it('takes one dish from the pot for the soup contest, and nothing from the oven', () => {
    const { s, me } = rig();
    const inv = s.entities.comps.inventory[me]!;
    inv.slots.fill(null);
    addItem(inv, 'item.flatbread', 1);
    addItem(inv, 'item.hearth_soup', 2);
    expect(POT_DISHES.has('item.hearth_soup')).toBe(true);
    const slot = (item: string): number => inv.slots.findIndex((x) => x?.item === item);
    fairCommand(s, me, {
      type: 'fair',
      op: 'enter',
      contest: 'soup',
      slot: slot('item.flatbread'),
    });
    if (!POT_DISHES.has('item.flatbread')) expect(denied(s)).toBe('pot');
    clearEvents(s.events);
    fairCommand(s, me, {
      type: 'fair',
      op: 'enter',
      contest: 'soup',
      slot: slot('item.hearth_soup'),
    });
    expect(countItem(inv, 'item.hearth_soup')).toBe(1);
    expect(s.festival.entries.soup!.place).toBeGreaterThan(0);
    expect(s.festival.tokens).toBeGreaterThan(0);
  });

  it('keeps the best ride down the Long White until dark, and no other run', () => {
    const { s, me } = rig();
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'sledRace' });
    const ride = (run: string, ticks: number): void => {
      clearEvents(s.events);
      emit(s.events, { type: 'sledRun', who: me, run, ticks, best: false });
      festivalSystem(s);
    };
    ride('short_drop', 100);
    ride('long_white', 400);
    ride('long_white', 260);
    ride('long_white', 300);
    expect(s.festival.entries.sledRace).toEqual({ score: SCORING.sledRace.cap - 260, place: 0 });
    s.worldTick = at('night');
    clearEvents(s.events);
    festivalSystem(s);
    expect(s.festival.entries.sledRace!.place).toBeGreaterThan(0);
    const late = rig('night');
    fairCommand(late.s, late.me, { type: 'fair', op: 'enter', contest: 'sledRace' });
    expect(denied(late.s)).toBe('dark');
  });

  it("a clean ride places well against the Travelers' times, and a slow one can lose", () => {
    const run = SLED_RUNS.find((r) => r.id === SCORING.sledRace.run)!;
    const clean = SCORING.sledRace.cap - runPar(run);
    let first = 0;
    for (let seed = 1; seed <= 40; seed++)
      if (rivalScores(seed, 'sledRace', DAY)[0]! < clean) first++;
    expect(first).toBeGreaterThan(20);
    expect(rivalScores(3, 'sledRace', DAY)[4]!).toBeGreaterThan(SCORING.sledRace.cap - 450);
  });

  it('carries a lantern after dark, past both braziers, up to the tower', () => {
    const L = SCORING.lanterns;
    const day = rig('day');
    fairCommand(day.s, day.me, { type: 'fair', op: 'enter', contest: 'lanterns' });
    expect(denied(day.s)).toBe('light');
    const { s, me } = rig('night', L.finish);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'lanterns' });
    expect(denied(s)).toBe('hearth');
    move(s, me, L.start);
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'lanterns' });
    expect(s.fairRun?.contest).toBe('lanterns');
    // Straight to the tower is not the way.
    move(s, me, L.finish);
    festivalSystem(s);
    expect(s.fairRun).toBeDefined();
    for (const c of [...L.corners, L.finish]) {
      s.tick += 250;
      move(s, me, c);
      festivalSystem(s);
    }
    expect(s.fairRun).toBeUndefined();
    expect(s.festival.entries.lanterns!.score).toBe(L.cap - 750);
    expect(s.festival.entries.lanterns!.place).toBeGreaterThan(0);
    expect(s.festival.earnedFair).toBeLessThanOrEqual(FAIR.tokens.perFair);
  });

  it('has a lantern walk that can be walked in time, and bunting on open ground in the court', () => {
    const files = bakeRegion(FROSTSPINE, STAMPS);
    const open = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `frostspine/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
    };
    const steps = (a: { x: number; y: number }, b: { x: number; y: number }): number => {
      let front = [a];
      const seen = new Set([`${a.x},${a.y}`]);
      for (let n = 0; n < 200 && front.length > 0; n++) {
        const next: { x: number; y: number }[] = [];
        for (const p of front) {
          if (p.x === b.x && p.y === b.y) return n;
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const) {
            const q = { x: p.x + dx, y: p.y + dy };
            if (seen.has(`${q.x},${q.y}`) || !open(q.x, q.y)) continue;
            seen.add(`${q.x},${q.y}`);
            next.push(q);
          }
        }
        front = next;
      }
      throw new Error(`no way from ${a.x},${a.y} to ${b.x},${b.y}`);
    };
    const L = SCORING.lanterns;
    const way = [L.start, ...L.corners, L.finish];
    let n = 0;
    for (let i = 1; i < way.length; i++) n += steps(way[i - 1]!, way[i]!);
    // About nine ticks a tile at a walk.
    expect(n * 9).toBeLessThan(L.maxTicks);
    for (const [x, y] of WINTER.dressing.bunting) {
      expect(open(x!, y!), `bunting ${x},${y}`).toBe(true);
      expect(x! >= WINTER.hub.x && x! < WINTER.hub.x + WINTER.hub.w).toBe(true);
    }
  });
});
