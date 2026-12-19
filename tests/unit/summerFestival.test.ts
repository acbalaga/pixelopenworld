import { describe, expect, it } from 'vitest';
import { FAIR, SCORING, SUMMER } from '../../src/content/balance/festivals';
import { SUMMER_FESTIVAL } from '../../src/content/festivals';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { dayOfYear, dayStartTick, fairOnAt, fairsThrough, summerOnAt } from '../../src/sim/fairDay';
import { fairCommand, fairNow, festivalSystem } from '../../src/sim/festival';
import { emit } from '../../src/sim/kernel/events';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { sailable } from '../../tools/sea-report/graph';

/** The summer festival at Port Brine (POW-M8-06 C2e). */
const NO_SOLID = { solidAt: (): number => 0 };
const DAY = dayOfYear(SUMMER_FESTIVAL);
const tick = (): number => dayStartTick(DAY) + 20_000;

function rig(at = SCORING.boatRace.start): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.world = NO_SOLID;
  s.region = 'saltreach';
  const f = feetAt(at.x, at.y);
  const me = createAvatar(s, f.x, f.y);
  s.worldTick = tick();
  earnCoin(s, me, 100, 'seed');
  s.weatherOverride = 'clear';
  stepWorld(s, me, { commands: [], worldTick: s.worldTick });
  return { s, me };
}

const moveTo = (s: SimState, me: number, tx: number, ty: number): void => {
  const f = feetAt(tx, ty);
  s.entities.comps.pos[me]!.x = f.x;
  s.entities.comps.pos[me]!.y = f.y;
};

describe('the summer festival', () => {
  it('is on its own day, apart from the harvest fair', () => {
    expect(summerOnAt(tick())).toBe(true);
    expect(fairOnAt(tick())).toBe(false);
    expect(fairNow(rig().s)?.fest).toBe(SUMMER_FESTIVAL);
    expect(fairsThrough(tick())).toBeGreaterThan(0);
  });

  it('has a buoy course a skiff can sail, leg by leg', () => {
    const B = SCORING.boatRace;
    const pts = [B.start, ...B.corners, B.start];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a.x + ((b.x - a.x) * k) / n);
        const y = Math.round(a.y + ((b.y - a.y) * k) / n);
        expect(sailable(x, y, 'skiff'), `leg ${i} at ${x},${y}`).toBe(true);
      }
    }
  });

  it('the bunting is inside the hub', () => {
    for (const [x, y] of SUMMER.dressing.bunting) {
      expect(x! >= SUMMER.hub.x && x! < SUMMER.hub.x + SUMMER.hub.w).toBe(true);
      expect(y! >= SUMMER.hub.y && y! < SUMMER.hub.y + SUMMER.hub.h).toBe(true);
    }
  });

  it('the boat race needs a boat at the line, then runs the buoys and scores', () => {
    const B = SCORING.boatRace;
    const { s, me } = rig();
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'boatRace' });
    expect(s.fairRun).toBeUndefined();
    s.boats.aboard = 'skiff';
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'boatRace' });
    expect(s.fairRun?.contest).toBe('boatRace');
    for (const c of B.corners) {
      s.tick += 300;
      moveTo(s, me, c.x, c.y);
      festivalSystem(s);
    }
    expect(s.fairRun!.next).toBe(3);
    s.tick += 300;
    moveTo(s, me, B.start.x, B.start.y);
    festivalSystem(s);
    expect(s.fairRun).toBeUndefined();
    const e = s.festival.entries.boatRace!;
    expect(e.score).toBe(B.cap - 1200);
    expect(e.place).toBeGreaterThan(0);
    expect(s.festival.tokens).toBeLessThanOrEqual(FAIR.tokens.perFair);
  });

  it('the fishing derby counts the sea table too, and both contests close at night', () => {
    const { s, me } = rig();
    fairCommand(s, me, { type: 'fair', op: 'enter', contest: 'fishing' });
    emit(s.events, {
      type: 'fishLanded',
      id: me,
      item: 'item.fish_river',
      size: 52,
      place: 'x',
      record: false,
    });
    festivalSystem(s);
    expect(s.festival.fishBest).toBe(52);
    s.worldTick = dayStartTick(DAY + 1) - 1000;
    festivalSystem(s);
    expect(s.festival.entries.fishing!.place).toBeGreaterThan(0);
  });
});
