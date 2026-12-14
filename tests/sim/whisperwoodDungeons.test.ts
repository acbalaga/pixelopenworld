import { describe, expect, it } from 'vitest';
import { BOSSES } from '../support/content';
import { ATTACKS, type AttackDef } from '../../src/content/combat/attacks';
import { TIME } from '../../src/content/balance/time';
import { BEACON_LIT_FLAG } from '../../src/content/balance/landmarks';
import { FIXTURES } from '../../src/content/world/fixtures';
import { DUNGEONS } from '../../src/content/world/dungeons';
import { LANTERN_ORDER } from '../../src/content/world/dungeons/whisperwood';
import { WHISPERWOOD_BUILT } from '../../src/content/world/dungeons/registry';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { startAttack } from '../../src/sim/combat/fighter';
import { addItem } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { dungeonSystem, hitFixtures } from '../../src/sim/systems/dungeon';
import { interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { createSpawner } from '../../src/sim/systems/spawner';
import { tideLow } from '../../src/sim/time';
import { validateDungeon } from '../../tools/bake-world/validateDungeon';

const OPEN = { solidAt: (): number => 0 };
function world(): { s: SimState; me: number; run: (n: number) => void } {
  const s = createDemoState(5, 0, 'slice');
  s.world = OPEN;
  const f = feetAt(10, 10);
  const me = createAvatar(s, f.x, f.y);
  return {
    s,
    me,
    run: (n) => void Array.from({ length: n }, () => stepWorld(s, me, { commands: [] })),
  };
}
const open = (s: SimState, id: number): boolean => getComp(s.entities, id, 'fixture')!.open;
const flip = (s: SimState, who: number, id: number): void => {
  const p = getComp(s.entities, id, 'pos')!;
  const tx = Math.floor(p.x / 256 / 16);
  const ty = Math.round(p.y / 256 / 16) - 1;
  s.entities.comps.pos[who] = { x: (tx * 16 + 8) * 256, y: ((ty + 1) * 16 + 8) * 256 };
  const a = getComp(s.entities, who, 'avatar');
  if (a) a.facing = 0;
  interactFixture(s, who);
};
const at = (id: number, s: SimState) => {
  const p = getComp(s.entities, id, 'pos')!;
  return { x: p.x / 256, y: p.y / 256 - 8 };
};

describe('the Whisperwood dungeons', () => {
  it('has four dungeons and twelve mini-dungeons, and every one passes the validator', () => {
    const ids = WHISPERWOOD_BUILT.map((d) => d.def.id);
    expect(ids.filter((id) => !id.startsWith('dungeon.wm'))).toHaveLength(4);
    expect(ids.filter((id) => id.startsWith('dungeon.wm'))).toHaveLength(12);
    for (const d of WHISPERWOOD_BUILT) expect(validateDungeon(d.def), d.def.id).toEqual([]);
  });

  it('gives each of the four a boss, and each boss its own dungeon', () => {
    const pairs = [
      ['boss.mothwife', 'creature.mothwife'],
      ['boss.mother_gloom', 'creature.mother_gloom'],
      ['boss.canopy_talon', 'creature.canopy_talon'],
      ['boss.veiled_stag', 'creature.veiled_stag'],
    ] as const;
    for (const [boss, creature] of pairs) {
      const b = BOSSES[boss]!;
      expect(b.creature, boss).toBe(creature);
      expect(DUNGEONS[b.dungeon!]?.boss, boss).toBe(boss);
    }
  });

  it('keeps the Causeway way out shut until the Veiled Stag is resolved', () => {
    const g = WHISPERWOOD_BUILT.find((d) => d.def.id === 'dungeon.greywater')!;
    const out = g.fixtures().find((f) => f.kind === 'fixture.gc_out');
    expect(out?.unlockedBy).toBe('creature.veiled_stag');
  });
});

describe('fixture rules added for Whisperwood', () => {
  it('lifts the Wending fog on the opposite clock to a tide gate', () => {
    const { s } = world();
    const low = spawnFixture(s, 'fixture.wd_fog_low', 12, 10);
    const high = spawnFixture(s, 'fixture.wd_fog_high', 14, 10);
    let flips = 0;
    for (let t = 0; t < 48 * TIME.ticksPerMinute; t += TIME.ticksPerMinute) {
      s.worldTick = t;
      dungeonSystem(s);
      expect(open(s, low), `minute ${t / TIME.ticksPerMinute}`).toBe(tideLow(t));
      expect(open(s, high), `minute ${t / TIME.ticksPerMinute}`).toBe(!tideLow(t));
      expect(getComp(s.entities, high, 'body')!.solid).toBe(tideLow(t));
      if (t > 0 && tideLow(t) !== tideLow(t - TIME.ticksPerMinute)) flips++;
    }
    expect(flips).toBeGreaterThan(0);
  });

  it('breaks a target only to a shot, and the broken target opens its gate', () => {
    const { s, run } = world();
    expect(FIXTURES['fixture.ho_target_a']?.breaksBy).toEqual(['shot']);
    const target = spawnFixture(s, 'fixture.ho_target_a', 14, 10);
    const bridge = spawnFixture(s, 'fixture.ho_bridge_a', 20, 10);
    hitFixtures(s, 'heavy', at(target, s));
    run(2);
    expect(open(s, target)).toBe(false);
    expect(open(s, bridge)).toBe(false);
    hitFixtures(s, 'shot', at(target, s));
    run(2);
    expect(open(s, target)).toBe(true);
    expect(open(s, bridge)).toBe(true);
  });

  it("an avatar's shot in flight breaks the target it reaches", () => {
    const attacks = ATTACKS as Record<string, AttackDef>;
    attacks['attack.test_shot'] = {
      id: 'attack.test_shot',
      family: 'creature',
      windup: 1,
      active: 2,
      recover: 2,
      mult: 10,
      stagger: 0,
      knock: 0,
      shape: { kind: 'line', reach: 0, halfWidth: 0 },
      projectile: { speed: 6, ttl: 60, element: 'archery' },
    };
    try {
      const { s, me, run } = world();
      const target = spawnFixture(s, 'fixture.ho_target_b', 16, 9);
      const t = at(target, s);
      s.entities.comps.fighter[me]!.state = 'idle';
      startAttack(s, me, 'attack.test_shot', t);
      run(40);
      expect(open(s, target)).toBe(true);
    } finally {
      delete attacks['attack.test_shot'];
    }
  });
});

describe('the Veiled Stag', () => {
  const arena = () => {
    const w = world();
    const sp = createSpawner(w.s, 'spawner.gc_stag', 40 * 16, 40 * 16);
    w.run(2);
    const lanterns = [1, 2, 3, 4, 5, 6].map((n) =>
      spawnFixture(w.s, `fixture.gc_lantern_${n}`, 4 + n * 3, 12),
    );
    const stone = spawnFixture(w.s, 'fixture.gc_stone', 30, 14);
    return { ...w, id: getComp(w.s.entities, sp, 'spawner')!.members[0]!, lanterns, stone };
  };
  const boss = (d: ReturnType<typeof arena>) => getComp(d.s.entities, d.id, 'boss');

  it('has three phases and a three-step objective: lanterns, cake, stone', () => {
    const b = BOSSES['boss.veiled_stag']!;
    expect(b.phases).toHaveLength(3);
    expect(b.objective?.steps.map((x) => x.id)).toEqual(['lanterns', 'cake', 'calm']);
    expect(b.dungeon).toBe('dungeon.greywater');
  });

  it('is calmed without a fight: six lanterns in song order, a Fine moss cake, Taming 30', () => {
    const d = arena();
    const lantern = (n: number) => d.lanterns[n - 1]!;

    // Out of turn first: nothing stays lit.
    flip(d.s, d.me, lantern(LANTERN_ORDER[1]!));
    expect(d.lanterns.some((l) => open(d.s, l))).toBe(false);

    // In the song's order, all six.
    for (const n of LANTERN_ORDER) flip(d.s, d.me, lantern(n));
    d.run(2);
    expect(d.lanterns.every((l) => open(d.s, l))).toBe(true);
    expect(boss(d)?.done).toEqual(['lanterns']);

    // A plain moss cake will not do. It has to be Fine.
    const inv = getComp(d.s.entities, d.me, 'inventory')!;
    addItem(inv, 'item.moss_cake', 1);
    d.run(2);
    expect(boss(d)?.done).toEqual(['lanterns']);
    addItem(inv, 'item.moss_cake', 1, { q: 1 });
    d.run(2);
    expect(boss(d)?.done).toEqual(['lanterns', 'cake']);

    // The resting stone answers only to Taming 30.
    getComp(d.s.entities, d.me, 'skills')!.points['skill.taming'] = 29;
    flip(d.s, d.me, d.stone);
    d.run(2);
    expect(open(d.s, d.stone)).toBe(false);
    expect(boss(d)?.resolved).toBeUndefined();
    getComp(d.s.entities, d.me, 'skills')!.points['skill.taming'] = 30;
    flip(d.s, d.me, d.stone);
    d.run(3);
    expect(boss(d)?.resolved).toBe('objective');

    // Resolved the same as a fall: the Causeway beacon's flag is in the journal.
    expect(BEACON_LIT_FLAG).toBe('cleared:boss.veiled_stag');
    expect(getComp(d.s.entities, d.me, 'journal')!.flags).toContain(BEACON_LIT_FLAG);
  });

  it('keeps the cake: calming the stag does not take it from the bag', () => {
    const d = arena();
    for (const n of LANTERN_ORDER) flip(d.s, d.me, d.lanterns[n - 1]!);
    const inv = getComp(d.s.entities, d.me, 'inventory')!;
    addItem(inv, 'item.moss_cake', 1, { q: 2 });
    getComp(d.s.entities, d.me, 'skills')!.points['skill.taming'] = 30;
    flip(d.s, d.me, d.stone);
    d.run(4);
    expect(boss(d)?.resolved).toBe('objective');
    expect(inv.slots.some((x) => x?.item === 'item.moss_cake')).toBe(true);
  });
});
