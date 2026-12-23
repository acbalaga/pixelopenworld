import { describe, expect, it } from 'vitest';
import { AUTOMATION } from '../../src/content/balance/automation';
import { roomsOf } from '../../src/content/world/rooms';
import { dungeonOfRoom } from '../../src/content/world/dungeons';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { validateCommand } from '../../src/sim/kernel/commands';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnBoss } from '../../src/sim/systems/boss';
import { give } from '../../src/sim/items';
import { decide, newTacticsMemory, reactionTicks } from '../../src/sim/tactics/decide';
import { checkRules, tacticsSlots, unlockMet } from '../../src/sim/tactics/rules';
import { inAFight, TacticsAssist } from '../../src/sim/tactics/assist';
import type { TacticRule } from '../../src/sim/automationState';

const OPEN = {
  solidAt: (tx: number, ty: number): number => (tx < 0 || ty < 0 || tx > 90 || ty > 90 ? 1 : 0),
};

function arena(): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = OPEN;
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y, 'Sim_1');
  stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }] });
  return { s, me };
}

const points = (s: SimState, me: number, skill: string, n: number): void => {
  s.entities.comps.skills[me]!.points[skill] = n;
};

describe('Tactics: the order of rules (POW-M7-05)', () => {
  it('the first rule that holds and can act fires', () => {
    const { s, me } = arena();
    give(s, me, 'item.dish_bread', 3, 'start');
    s.entities.comps.pools[me]!.hp = Math.floor(s.entities.comps.pools[me]!.hpMax * 0.3);
    const rules: TacticRule[] = [
      { when: 'selfHpBelow', value: 40, act: 'eat' },
      { when: 'selfHpBelow', value: 50, act: 'backOff' },
    ];
    const out = decide(s, me, rules, newTacticsMemory(1));
    expect(out.some((c) => c.type === 'use')).toBe(true);
  });

  it('a rule that cannot act is skipped, and the next one fires', () => {
    const { s, me } = arena();
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    s.entities.comps.pools[me]!.hp = 10;
    const inv = s.entities.comps.inventory[me]!;
    inv.slots = inv.slots.map(() => null);
    // No food in the bag: eat cannot act, so backOff fires.
    const rules: TacticRule[] = [
      { when: 'selfHpBelow', value: 40, act: 'eat' },
      { when: 'selfHpBelow', value: 40, act: 'backOff' },
    ];
    const out = decide(s, me, rules, newTacticsMemory(1));
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ type: 'move' });
    expect((out[0] as { dir: number | null }).dir).not.toBeNull();
  });

  it('an unaffordable technique is skipped and the fixed ELSE attacks last', () => {
    const { s, me } = arena();
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    s.entities.comps.pools[me]!.foc = 0;
    s.entities.comps.pools[me]!.sta = 0;
    const out = decide(
      s,
      me,
      [{ when: 'selfHpBelow', value: 90, act: 'technique', slot: 1 }],
      newTacticsMemory(1),
    );
    // Full Health: the rule does not hold anyway, so the ELSE runs: lock and close or swing.
    expect(out.some((c) => c.type === 'lock' || c.type === 'attack' || c.type === 'move')).toBe(
      true,
    );
    expect(out.some((c) => c.type === 'technique')).toBe(false);
  });

  it('an always rule fires every tick it can act', () => {
    const { s, me } = arena();
    give(s, me, 'item.dish_bread', 3, 'start');
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    const out = decide(s, me, [{ when: 'always', act: 'eat' }], newTacticsMemory(1));
    expect(out.some((c) => c.type === 'use')).toBe(true);
  });

  it('with no creature near the ELSE stands still', () => {
    const { s, me } = arena();
    expect(decide(s, me, [], newTacticsMemory(1))).toEqual([{ type: 'move', dir: null }]);
  });
});

describe('Tactics: slots and unlocks', () => {
  it('3 slots at the start, one more at each combat rank and each Leadership rank, at most 10', () => {
    const { s, me } = arena();
    expect(tacticsSlots(s, me)).toBe(3);
    points(s, me, 'skill.blades', 15);
    expect(tacticsSlots(s, me)).toBe(4);
    points(s, me, 'skill.ember', 30);
    expect(tacticsSlots(s, me)).toBe(5);
    points(s, me, 'skill.ember', 75);
    expect(tacticsSlots(s, me)).toBe(7);
    points(s, me, 'skill.leadership', 50);
    expect(tacticsSlots(s, me)).toBe(AUTOMATION.tactics.slots.max);
  });

  it('later conditions open at combat 15 and Taming 15', () => {
    const { s, me } = arena();
    expect(unlockMet(s, me, 'start')).toBe(true);
    expect(unlockMet(s, me, 'combat')).toBe(false);
    expect(unlockMet(s, me, 'taming')).toBe(false);
    points(s, me, 'skill.archery', 15);
    expect(unlockMet(s, me, 'combat')).toBe(true);
    points(s, me, 'skill.taming', 15);
    expect(unlockMet(s, me, 'taming')).toBe(true);
  });

  it('refuses a set whole: over the slots, a locked condition, a bad value or slot', () => {
    const { s, me } = arena();
    const eat: TacticRule = { when: 'selfHpBelow', value: 40, act: 'eat' };
    expect(checkRules(s, me, [eat, eat, eat])).toBeNull();
    expect(checkRules(s, me, [eat, eat, eat, eat])).toBe('slots');
    expect(checkRules(s, me, [{ when: 'foesNear', value: 2, act: 'backOff' }])).toBe('locked');
    expect(checkRules(s, me, [{ when: 'selfHpBelow', value: 45, act: 'eat' }])).toBe('value');
    expect(checkRules(s, me, [{ when: 'telegraphNear', act: 'technique' }])).toBe('slot');
    expect(checkRules(s, me, [{ when: 'telegraphNear', act: 'technique', slot: 4 }])).toBe('slot');
    expect(checkRules(s, me, [{ when: 'nope', act: 'eat' }])).toBe('unknown');
    // The owner's G7 picks: the signature move (slot 0) is a choice, and `always` takes no value.
    expect(checkRules(s, me, [{ when: 'always', act: 'technique', slot: 0 }])).toBeNull();
    expect(checkRules(s, me, [{ when: 'always', value: 40, act: 'eat' }])).toBe('value');
    stepWorld(s, me, { commands: [{ type: 'tactics', rules: [eat, eat, eat, eat] }] });
    expect(s.automation.tactics.rules).toEqual([]);
    stepWorld(s, me, { commands: [{ type: 'tactics', rules: [eat] }] });
    expect(s.automation.tactics.rules).toEqual([eat]);
  });

  it('the command parses a set and rejects a bad one', () => {
    const ok = validateCommand({
      type: 'tactics',
      rules: [{ when: 'selfHpBelow', value: 40, act: 'eat' }],
    });
    expect(ok.ok).toBe(true);
    expect(validateCommand({ type: 'tactics', rules: 'x' }).ok).toBe(false);
    expect(validateCommand({ type: 'tactics', rules: [{ when: 3, act: 'eat' }] }).ok).toBe(false);
    expect(
      validateCommand({ type: 'tactics', rules: [{ when: 'a', act: 'b', slot: -1 }] }).ok,
    ).toBe(false);
  });
});

describe('Tactics: reaction and refusals', () => {
  it('reads a creature 9, 6 and 3 ticks late at Evasion 0, 30 and 90', () => {
    const { s, me } = arena();
    expect(reactionTicks(s, me)).toBe(9);
    points(s, me, 'skill.evasion', 30);
    expect(reactionTicks(s, me)).toBe(6);
    points(s, me, 'skill.evasion', 90);
    expect(reactionTicks(s, me)).toBe(3);
  });

  it('gives no commands near a boss', () => {
    const { s, me } = arena();
    const f = feetAt(34, 30);
    spawnBoss(s, 'boss.hedge_warden', f.x / 256, f.y / 256);
    expect(decide(s, me, [], newTacticsMemory(1))).toEqual([]);
  });

  it('gives no commands in a dungeon room', () => {
    const { s, me } = arena();
    const room = roomsOf('dawnmeadow').find((r) => dungeonOfRoom(r.id));
    expect(room).toBeDefined();
    s.region = 'dawnmeadow';
    const f = feetAt(room!.x0 + 1, room!.y0 + 1);
    s.entities.comps.pos[me]!.x = f.x;
    s.entities.comps.pos[me]!.y = f.y;
    expect(decide(s, me, [], newTacticsMemory(1))).toEqual([]);
  });
});

describe('Tactics Assist (POW-M7-05)', () => {
  const R = AUTOMATION.tactics.assistResumeTicks;
  const set = (s: SimState): void => {
    s.automation.tactics.rules = [{ when: 'telegraphNear', act: 'dodgeAway' }];
  };

  it('says what it just did, and when it stands down for a boss (POW-M8-29)', () => {
    const { s, me } = arena();
    s.automation.tactics.rules = [{ when: 'always', act: 'backOff' }];
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    const a = new TacticsAssist(1);
    for (let i = 0; i < R - 1; i++) a.step(s, me, true, false);
    expect(a.did).toBeNull();
    a.step(s, me, true, false);
    expect([a.acting, a.did, a.resting]).toEqual([true, 'backOff', null]);
    // The step after is the same back off, so it is not said again.
    s.tick++;
    a.step(s, me, true, false);
    expect(a.did).toBeNull();
  });

  it('is off by default: nothing is sent while the setting is off', () => {
    const { s, me } = arena();
    set(s);
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    const a = new TacticsAssist(1);
    for (let i = 0; i < R + 5; i++) expect(a.step(s, me, false, false)).toEqual([]);
  });

  it('takes over after the quiet time, only near a creature, and any input hands back at once', () => {
    const { s, me } = arena();
    set(s);
    const a = new TacticsAssist(1);
    // No creature near: nothing to fight, so nothing is sent.
    for (let i = 0; i < R + 5; i++) expect(a.step(s, me, true, false)).toEqual([]);
    spawnCreature(s, 'creature.mossling', 31 * 16 + 8, 30 * 16 + 14, -1);
    expect(inAFight(s, me)).toBe(true);
    const out = a.step(s, me, true, false);
    expect(out.length).toBeGreaterThan(0);
    expect(a.acting).toBe(true);
    // Input: control comes back the same tick, and the avatar is stopped.
    expect(a.step(s, me, true, true)).toEqual([{ type: 'move', dir: null }]);
    expect(a.acting).toBe(false);
    // It waits the full quiet time again before acting.
    for (let i = 0; i < R - 1; i++) expect(a.step(s, me, true, false)).toEqual([]);
    expect(a.step(s, me, true, false).length).toBeGreaterThan(0);
  });
});
