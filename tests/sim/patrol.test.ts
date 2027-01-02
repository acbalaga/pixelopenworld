import { beforeAll, describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { CREATURES } from '../support/content';
import { PATROL_ZONES, commonDrops, killMix } from '../../src/content/automation/patrol';
import { PATROL_STRINGS as PS } from '../../src/content/strings/patrol';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp } from '../../src/sim/kernel/entities';
import { handKills, whyNotPatrol, zoneAt } from '../../src/sim/patrol/requirements';
import { patrolStopWhy, startPatrol } from '../../src/sim/patrol/rules';
import { advancePatrol } from '../../src/sim/patrol/settle';
import { PatrolDriver, stayIn, takesControl } from '../../src/sim/patrol/drive';
import { patrolFloor } from '../../src/sim/patrol/state';
import { settle } from '../../src/sim/settle';
import { stepWorld } from '../../src/sim/step';
import type { SimState } from '../../src/sim/state';
import { patrolGame, runOnline, zoneStart } from '../../tools/fight-sim/patrolWorld';

const ZONE = 'commons';
const HOUR_MS = 3_600_000;

/** A character who meets every requirement, stood in the commons on the baked map. */
const game = (seed = 1): { s: SimState; me: number } => patrolGame(ZONE, seed);

/** Starts Patrol and returns why it was refused, or null if it started. */
function refusal(s: SimState, me: number): { why: string; creature?: string } | null {
  s.events.list.length = 0;
  if (startPatrol(s, me)) return null;
  const e = s.events.list.find((x) => x.type === 'patrolRefused');
  if (!e || e.type !== 'patrolRefused') return null;
  return { why: e.why, ...(e.creature ? { creature: e.creature } : {}) };
}

/** The common drops of every creature Patrol fights in a zone. */
const commonSet = (zone: string): Set<string> =>
  new Set(
    [...PATROL_ZONES[zone]!.day, ...(PATROL_ZONES[zone]!.night ?? [])].flatMap((c) =>
      commonDrops(c).map((d) => d.item),
    ),
  );

beforeAll(() => {
  // Loads and caches the baked map once.
  game();
});

describe('Patrol requirements (POW-M7-06)', () => {
  it('starts when every requirement holds', () => {
    const { s, me } = game();
    expect(whyNotPatrol(s, me)).toBeNull();
    expect(startPatrol(s, me)).toBe(true);
    expect(s.automation.patrol.zone).toBe(ZONE);
  });

  it('is refused until the region boss is settled', () => {
    const { s, me } = game();
    const flags = getComp(s.entities, me, 'journal')!.flags;
    flags.splice(flags.indexOf(HOMESTEAD.bossFlag), 1);
    const r = refusal(s, me);
    expect(r?.why).toBe('boss');
  });

  it('is refused until every creature of the zone is fought 10 times by hand', () => {
    const { s, me } = game();
    s.ledger.kills['creature.meadow_hare'] = 9;
    const r = refusal(s, me);
    expect(r?.why).toBe('bestiary');
    expect(r?.creature).toBe('creature.meadow_hare');
    expect(handKills(s, 'creature.meadow_hare')).toBe(9);
  });

  it('kills made under Patrol do not count toward the bestiary', () => {
    const { s, me } = game();
    s.ledger.kills['creature.meadow_hare'] = 12;
    s.automation.patrol.autoKills['creature.meadow_hare'] = 3;
    const r = refusal(s, me);
    expect(r?.why).toBe('bestiary');
    expect(r?.creature).toBe('creature.meadow_hare');
    expect(handKills(s, 'creature.meadow_hare')).toBe(9);
  });

  it('is refused without a weapon of the zone tier', () => {
    const { s, me } = game();
    getComp(s.entities, me, 'inventory')!.equipment.main = null;
    const r = refusal(s, me);
    expect(r?.why).toBe('weapon');
  });

  it('is refused without a saved Tactics set', () => {
    const { s, me } = game();
    s.automation.tactics.rules = [];
    const r = refusal(s, me);
    expect(r?.why).toBe('tactics');
  });

  it('is refused outside a Patrol zone and while asleep', () => {
    const { s, me } = game();
    s.region = 'rootway';
    expect(refusal(s, me)?.why).toBe('zone');
    const g = game();
    g.s.automation.sleep = { from: 0, until: 1, bed: 0 };
    expect(refusal(g.s, g.me)?.why).toBe('asleep');
  });
});

describe('Patrol stop rules', () => {
  const running = (): { s: SimState; me: number } => {
    const g = game();
    expect(startPatrol(g.s, g.me)).toBe(true);
    return g;
  };

  it('stops on any player input, with a line saying why', () => {
    const { s, me } = running();
    const driver = new PatrolDriver(s.seed);
    expect(driver.step(s, me, false).length).toBeGreaterThan(0);
    stepWorld(s, me, { commands: driver.step(s, me, true) });
    expect(s.automation.patrol.zone).toBeNull();
    expect(s.automation.patrol.stop).toBe('input');
    expect(PS.stopped.input).toBeTruthy();
  });

  it('stops on leaving the zone', () => {
    const { s, me } = running();
    s.entities.comps.pos[me]!.x += 200 * 16 * 256;
    expect(patrolStopWhy(s, me)).toBe('left');
  });

  it('stops when Health stays low after the set has eaten', () => {
    const { s, me } = running();
    const pools = getComp(s.entities, me, 'pools')!;
    pools.hp = Math.floor((pools.hpMax * (A.patrol.stopHpPct - 1)) / 100);
    let why: string | null = null;
    for (let i = 0; i < A.patrol.lowTicks && !why; i++) why = patrolStopWhy(s, me);
    expect(why).toBe('lowHealth');
  });

  it('stops when the bag is full', () => {
    const { s, me } = running();
    const inv = getComp(s.entities, me, 'inventory')!;
    for (let i = 0; i < inv.slots.length; i++) inv.slots[i] ??= { item: 'item.fiber', qty: 1 };
    expect(patrolStopWhy(s, me)).toBe('bagFull');
  });

  it('stops when an elite, miniboss or boss comes near', () => {
    const { s, me } = running();
    const p = s.entities.comps.pos[me]!;
    spawnCreature(s, 'creature.hollowhorn', p.x / 256 + 16 * 4, p.y / 256, -1, false);
    expect(patrolStopWhy(s, me)).toBe('threat');
  });

  it('stops at night in a zone whose roster has no night list', () => {
    const { s, me } = running();
    const z = PATROL_ZONES[ZONE] as { night: readonly string[] | null };
    const night = z.night;
    z.night = null;
    try {
      s.worldTick = 40 * 1800; // minute 44 of the cycle: night
      expect(patrolStopWhy(s, me)).toBe('night');
    } finally {
      z.night = night;
    }
  });

  it('stops when the avatar goes to sleep', () => {
    const { s, me } = running();
    s.automation.sleep = { from: 0, until: 1, bed: 0 };
    expect(patrolStopWhy(s, me)).toBe('asleep');
  });
});

describe('Patrol keeps to its zone', () => {
  // A tile on the commons' south edge: the commons on it, not on the tile below.
  const edge = (s: SimState): { x: number; y: number } => {
    const t = zoneStart(ZONE);
    let y = t.y;
    while (zoneAt(s, t.x, y + 1) === ZONE) y++;
    return { x: t.x, y };
  };
  const onEdge = (): { s: SimState; me: number } => {
    const { s, me } = game();
    const t = edge(s);
    s.entities.comps.pos[me] = { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 15) * 256 };
    return { s, me };
  };

  it('holds a step that would take the feet out of the zone, and keeps one that would not', () => {
    const { s, me } = onEdge();
    expect(stayIn(s, me, ZONE, [{ type: 'move', dir: 4 }])).toEqual([{ type: 'move', dir: null }]);
    expect(stayIn(s, me, ZONE, [{ type: 'move', dir: 0 }])).toEqual([{ type: 'move', dir: 0 }]);
  });

  it('turns a dodge that would land outside the zone to one that lands inside', () => {
    const { s, me } = onEdge();
    const [d] = stayIn(s, me, ZONE, [{ type: 'dodge', dir: 4 }]);
    expect(d?.type).toBe('dodge');
    const dir = d?.type === 'dodge' ? d.dir : null;
    expect([3, 4, 5]).not.toContain(dir);
  });
});

describe('No risk under Patrol', () => {
  it('a blow that would fell the avatar leaves 1 Health and stops Patrol', () => {
    const { s, me } = game();
    startPatrol(s, me);
    expect(patrolFloor(s, me, -40)).toBe(1);
    expect(s.automation.patrol.zone).toBeNull();
    expect(s.automation.patrol.stop).toBe('hurt');
    // For a second more, blows still leave 1, so the player can take over.
    expect(patrolFloor(s, me, -5)).toBe(1);
    s.tick += 31;
    expect(patrolFloor(s, me, -5)).toBe(0);
  });

  it('a blow that leaves Health above 0 is not touched', () => {
    const { s, me } = game();
    startPatrol(s, me);
    expect(patrolFloor(s, me, 3)).toBe(0);
    expect(s.automation.patrol.zone).toBe(ZONE);
  });
});

describe('Patrol online', () => {
  let run: ReturnType<typeof runOnline>;
  let s: SimState;
  let me: number;
  let xp0 = 0;
  beforeAll(() => {
    ({ s, me } = game(4));
    s.tick = 8 * 3600;
    xp0 = Object.values(getComp(s.entities, me, 'skills')!.points).reduce((a, b) => a + b, 0);
    // Started again the tick it stops, so every tick of the run is under Patrol.
    run = runOnline(s, me, ZONE, 3600, s.tick, undefined, 0);
  });

  it('fights, and every kill is recorded as a Patrol kill', () => {
    expect(run.kills).toBeGreaterThan(2);
    const auto = Object.values(s.automation.patrol.autoKills).reduce((a, b) => a + b, 0);
    expect(auto).toBe(run.kills);
  });

  it('drops only the common loot, and gives no skill XP', () => {
    const common = commonSet(ZONE);
    for (const item of Object.keys(s.ledger.itemsMade.patrol ?? {}))
      expect(common.has(item), item).toBe(true);
    expect(s.ledger.itemsMade.loot ?? {}).toEqual({});
    const xp = Object.values(getComp(s.entities, me, 'skills')!.points).reduce((a, b) => a + b, 0);
    expect(xp).toBe(xp0);
  });

  it('never lets the avatar fall', () => {
    expect(getComp(s.entities, me, 'fighter')!.state).not.toBe('dead');
  });
});

/** Room for a long Patrol's goods, so a full bag does not end it first. */
const bigBag = (s: SimState, me: number): void => {
  const inv = getComp(s.entities, me, 'inventory')!;
  while (inv.slots.length < 400) inv.slots.push(null);
};

describe('Patrol offline', () => {
  const ready = (seed = 2): { s: SimState; me: number } => {
    const g = game(seed);
    startPatrol(g.s, g.me);
    g.s.automation.settledAt = 1;
    return g;
  };

  it('rolls only drops of at least the common chance', () => {
    const { s, me } = ready();
    bigBag(s, me);
    const line = advancePatrol(s, me, 20 * A.hourTicks, 1000)!;
    expect(line.kills).toBeGreaterThan(1000);
    const common = commonSet(ZONE);
    for (const item of Object.keys(line.items)) expect(common.has(item), item).toBe(true);
    for (const c of Object.keys(killMix(ZONE)))
      for (const d of CREATURES[c]!.drops)
        if (d.chance < A.patrol.commonChancePct) expect(line.items[d.item] ?? 0).toBe(0);
  });

  it('an 8 hour gap stops at the cap and settles once', () => {
    const { s, me } = ready();
    // A bag big enough that the cap, not a full bag, is what stops it.
    bigBag(s, me);
    const first = settle(s, 1, 1 + 10 * HOUR_MS);
    expect(first.capped).toBe(true);
    expect(first.patrol?.stop).toBe('cap');
    expect(first.patrol!.kills).toBeGreaterThan(0);
    expect(s.automation.patrol.zone).toBeNull();
    const kills = { ...s.automation.patrol.autoKills };
    const again = settle(s, 1, 1 + 10 * HOUR_MS);
    expect(again.patrol).toBeUndefined();
    expect(s.automation.patrol.autoKills).toEqual(kills);
  });

  it('online and offline agree over 2 in-game hours: 15% in kills, 30% in goods', () => {
    // Three 2 hour windows across the day (morning, afternoon, dusk into night), twice over, pooled.
    // Once over is some fifty kills, and luck alone moves that by the whole 15% (POW-M12-35).
    let kills = 0;
    let goods = 0;
    let ticks = 0;
    for (const [i, h] of [0, 8, 16, 0, 8, 16].entries()) {
      const g = game(i + 1);
      g.s.tick = h * 3600;
      const r = runOnline(g.s, g.me, ZONE, 7200, g.s.tick);
      kills += r.kills;
      ticks += r.ticks;
      goods += Object.values(r.items).reduce((a, b) => a + b, 0);
    }
    const { s, me } = ready(9);
    const line = advancePatrol(s, me, ticks, 1000)!;
    // The mean of twenty offline runs, so only the online drops are down to luck. There are about
    // fifty of them, and two standard deviations of that is near 30% (POW-M9-23: any change to
    // what grows in the land rolls them anew, and one offline run against one online failed on
    // three seeds of four before it).
    let offGoods = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const off = ready(seed);
      const l = advancePatrol(off.s, off.me, ticks, 1000)!;
      offGoods += Object.values(l.items).reduce((a, b) => a + b, 0) / 20;
    }
    expect(Math.abs(kills - line.kills) / line.kills).toBeLessThanOrEqual(0.15);
    expect(Math.abs(goods - offGoods) / offGoods).toBeLessThanOrEqual(0.3);
    // Twelve in-game hours on the real sim: about 46 s on a GitHub runner, so it gets more than the
    // 30 s default (POW-M8-10).
  }, 150_000);
});

describe('Patrol zones', () => {
  it('every zone has a walkable start and something to fight', () => {
    for (const [id, z] of Object.entries(PATROL_ZONES)) {
      expect(zoneStart(id)).toBeTruthy();
      expect(z.day.length, id).toBeGreaterThan(0);
    }
  });
});

describe('what takes control back from Patrol', () => {
  it('a hint, a scheme sync or a release does not', () => {
    expect(takesControl([])).toBe(false);
    expect(takesControl([{ type: 'hint', id: 'hint.menu' }])).toBe(false);
    expect(takesControl([{ type: 'scheme', scheme: 'flow' }])).toBe(false);
    expect(takesControl([{ type: 'move', dir: null }])).toBe(false);
    expect(takesControl([{ type: 'guard', on: false }])).toBe(false);
  });
  it('a move, an attack or a Menu action does', () => {
    expect(takesControl([{ type: 'hint', id: 'hint.menu' }, { type: 'attack' }])).toBe(true);
    expect(takesControl([{ type: 'guard', on: true }])).toBe(true);
    expect(takesControl([{ type: 'patrol', on: false }])).toBe(true);
  });
});
