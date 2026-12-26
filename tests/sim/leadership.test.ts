import { describe, expect, it } from 'vitest';
import '../support/content';
import { PARTY } from '../../src/content/balance/party';
import { PENDING_SKILLS, SKILLS, TRIALS } from '../../src/content/skills';
import { createAvatar } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { addMember, partySystem } from '../../src/sim/party';
import { createDemoState, type SimState } from '../../src/sim/state';
import { skillsSystem } from '../../src/sim/systems/skills';
import { crowdOf } from '../../src/sim/travelers/crowd';
import { standPx } from '../../src/sim/travelers/entities';
import { PLACE_LIST } from '../../src/sim/travelers/lists';
import { stepWorld } from '../../src/sim/step';
import { findAvatar } from '../../src/shared/summary';

/**
 * Leadership earns (POW-M9-08): every creature brought down with a party at the player's side, by them
 * or by one of the party. A fight led is told to the Trials when it is over, with who fell in it.
 */
const EVENING = (19_000 + 2) * 86_400_000 + 20 * 3_600_000;
const SQUARE = standPx(0, PLACE_LIST.indexOf('hearthford.square'))!;

function party(members: number): { s: SimState; me: number; ids: number[] } {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.weatherOverride = 'clear';
  createAvatar(s, px(SQUARE.x), px(SQUARE.y));
  s.worldTick = 9000;
  s.clock = { nowMs: EVENING, epochMs: EVENING - 5 * 86_400_000, tzOffsetMin: 0 };
  const me = findAvatar(s)!;
  for (let i = 0; i < 120; i++) stepWorld(s, me, { commands: [] });
  const crowd = crowdOf(s);
  const slots = [...crowd.entOf].flatMap((e, slot) => (e !== undefined && e >= 0 ? [slot] : []));
  expect(slots.length).toBeGreaterThanOrEqual(members);
  for (const slot of slots.slice(0, members)) addMember(s, slot, null);
  const ids = s.party!.members.map((m) => crowd.entOf[m.slot]!);
  for (const id of ids) s.entities.comps.pos[id] = { ...s.entities.comps.pos[me]! };
  return { s, me, ids };
}

/** One tick of the two systems, with these events already on the list. */
function tick(s: SimState, ...evs: SimEvent[]): SimEvent[] {
  s.tick++;
  s.events.list.length = 0;
  s.events.list.push(...evs);
  partySystem(s);
  skillsSystem(s);
  return [...s.events.list];
}
const felled = (s: SimState, src: number, kind = 'creature.mossling'): SimEvent => {
  const p = s.entities.comps.pos[findAvatar(s)!]!;
  const dst = spawnCreature(s, kind, p.x / 256 + 20, p.y / 256, -1);
  s.entities.comps.ai[dst] = null;
  s.entities.comps.fighter[dst]!.state = 'dead';
  return { type: 'killed', src, dst, kind, tag: 'blades' };
};
const xp = (s: SimState, me: number): number => {
  const k = s.entities.comps.skills[me]!;
  return (k.points['skill.leadership'] ?? 0) * 1000 + (k.xp['skill.leadership'] ?? 0);
};

describe('Leadership (POW-M9-08)', () => {
  it('is no longer waiting for a system, and has a Trial at 15, 30, 50 and 75', () => {
    expect(PENDING_SKILLS).toEqual([]);
    expect(SKILLS['skill.leadership']!.sources.map((x) => x.on)).toEqual(['lead']);
    for (const at of [15, 30, 50, 75])
      expect(TRIALS[`trial.leadership.${at}`]?.objective.kind, `${at}`).toBe('lead');
  });

  it('is paid by a kill of the player or of the party, and by nothing alone', () => {
    const { s, me, ids } = party(1);
    tick(s, felled(s, me));
    const one = xp(s, me);
    expect(one).toBeGreaterThan(0);
    tick(s, felled(s, ids[0]!));
    expect(xp(s, me)).toBeGreaterThan(one);
    // A critter is no fight, and a party left far behind is not being led.
    const two = xp(s, me);
    tick(s, felled(s, me, 'creature.meadow_hare'));
    expect(xp(s, me)).toBe(two);
    s.entities.comps.pos[ids[0]!]!.x += px(PARTY.lootPx + 40);
    tick(s, felled(s, me));
    expect(xp(s, me)).toBe(two);
    s.party!.members.length = 0;
    tick(s, felled(s, me));
    expect(xp(s, me)).toBe(two);
  });

  it('tells a fight that is over once, with its foes, its party and who fell', () => {
    const { s, me, ids } = party(2);
    s.party!.lastFight = s.tick;
    tick(s, felled(s, me));
    tick(s, felled(s, ids[1]!));
    s.party!.led!.downed++;
    const over: SimEvent[] = [];
    for (let i = 0; i < PARTY.reviveTicks + 5; i++)
      over.push(...tick(s).filter((e) => e.type === 'ledFight'));
    expect(over).toEqual([{ type: 'ledFight', who: me, foes: 2, members: 2, downed: 1 }]);
    expect(s.party!.led).toBeUndefined();
  });
});
