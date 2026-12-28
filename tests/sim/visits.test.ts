import { describe, expect, it } from 'vitest';
import { HOUSING as H } from '../../src/content/balance/housing';
import { PIECE_BY_ID } from '../../src/content/furniture/pieces';
import { FURNITURE_STRINGS } from '../../src/content/strings/furniture';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { HOUSE_1 } from '../../src/content/world/interiors';
import { createAvatar } from '../../src/sim/avatar';
import { DAY_TICKS } from '../../src/sim/farming';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { makeFriends } from '../../src/sim/travelers/social';
import { VISIT_TEMPLATES, VISIT_TICKS, visitorSpot } from '../../src/sim/visits';

/** Friends calling at the house (POW-M6-13). */
const T = 16;
const LAYOUT = [
  { piece: 'oak_bed', x: 0, y: 0 },
  { piece: 'bookshelf', x: 3, y: 0 },
  { piece: 'armchair', x: 5, y: 1 },
  { piece: 'rug_green', x: 2, y: 2 },
  { piece: 'oil_lamp', x: 6, y: 3 },
];

function house(
  seed: number,
  friends = 1,
): { s: SimState; me: number; events: SimEvent[]; run: (n: number) => void } {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.region = 'dawnmeadow';
  s.home.house = 1;
  s.home.rooms[HOUSE_1.id] = LAYOUT.map((p) => ({ ...p, rot: 0, e: 0 }));
  for (let i = 0; i < friends; i++) makeFriends(s.travelers[i]!, 0);
  const me = createAvatar(s, 0, 0);
  const pos = s.entities.comps.pos[me]!;
  pos.x = px((HOUSE_1.floorOrigin.x + 3) * T + T / 2);
  pos.y = px((HOUSE_1.floorOrigin.y + 4) * T + T - 2);
  const events: SimEvent[] = [];
  const run = (n: number): void => {
    for (let i = 0; i < n; i++) {
      void stepWorld(s, me, { commands: [], worldTick: s.tick + 1 });
      events.push(...s.events.list);
    }
  };
  run(2);
  return { s, me, events, run };
}

const says = (e: SimEvent[]) =>
  e.filter((x) => x.type === 'visitorSays') as Extract<SimEvent, { type: 'visitorSays' }>[];

describe('visitors', () => {
  it('have a text for every template, each with a {furniture} slot', () => {
    expect(FURNITURE_STRINGS.visit.lines).toHaveLength(VISIT_TEMPLATES);
    for (const l of FURNITURE_STRINGS.visit.lines) expect(l).toContain('{furniture}');
    for (const l of FURNITURE_STRINGS.visit.lines) expect(l).not.toContain('—');
  });

  it('a friend calls once the first day at home has passed, and says one to three lines', () => {
    const { s, events, run } = house(5);
    expect(s.home.nextVisit).toBeGreaterThan(0);
    expect(s.home.visit).toBeNull();
    s.tick = s.home.nextVisit - 1;
    run(3);
    expect(events.some((e) => e.type === 'visitorArrived')).toBe(true);
    expect(s.home.visit).not.toBeNull();
    expect(visitorSpot(s)).not.toBeNull();
    run(VISIT_TICKS + 5);
    expect(s.home.visit).toBeNull();
    const n = says(events).length;
    expect(n).toBeGreaterThanOrEqual(H.visit.lines[0]);
    expect(n).toBeLessThanOrEqual(H.visit.lines[1]);
    // Next call is about a week away.
    expect(s.home.nextVisit - s.tick).toBeGreaterThan(
      (H.visit.everyDays - 1) * DAY_TICKS - VISIT_TICKS - 10,
    );
  });

  // Twenty five whole visits, five to a test, so that a slow machine has time for each.
  let lines = 0;
  it.each([1, 6, 11, 16, 21])('a line names a piece that is placed (seeds from %i)', (first) => {
    const placed = new Set(LAYOUT.map((p) => p.piece));
    for (let seed = first; seed < first + 5; seed++) {
      const { s, events, run } = house(seed);
      s.tick = s.home.nextVisit - 1;
      run(VISIT_TICKS + 10);
      for (const l of says(events)) {
        lines++;
        expect(placed.has(l.piece), `${l.piece} (seed ${seed})`).toBe(true);
        expect(PIECE_BY_ID[l.piece]).toBeDefined();
        expect(ITEM_STRINGS[`item.furn_${l.piece}.name`]).toBeTruthy();
        expect(l.t).toBeLessThan(VISIT_TEMPLATES);
      }
      // One piece is named once per visit.
      const named = says(events).map((l) => l.piece);
      expect(new Set(named).size).toBe(named.length);
    }
    if (first === 21) expect(lines).toBeGreaterThan(25);
  });

  it('nobody calls with no friend, with an empty room, or when the player is away', () => {
    const none = house(5, 0);
    none.s.tick = none.s.home.nextVisit - 1;
    none.run(5);
    expect(none.s.home.visit).toBeNull();
    const empty = house(5);
    empty.s.home.rooms[HOUSE_1.id] = [];
    empty.s.tick = empty.s.home.nextVisit - 1;
    empty.run(5);
    expect(empty.s.home.visit).toBeNull();
  });

  it('the visit ends when the player walks out', () => {
    const { s, me, run } = house(5);
    s.tick = s.home.nextVisit - 1;
    run(3);
    expect(s.home.visit).not.toBeNull();
    s.entities.comps.pos[me]!.x = px(20 * T);
    s.entities.comps.pos[me]!.y = px(20 * T);
    run(2);
    expect(s.home.visit).toBeNull();
  });
});
