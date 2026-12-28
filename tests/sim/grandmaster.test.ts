import { describe, expect, it } from 'vitest';
import { CREATURES, DIALOGUES, NPCS } from '../support/content';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { T100 } from '../../src/content/balance/techniques100';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { CAPSTONES } from '../../src/content/combat/techniques100';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { SKILLS, TRIALS, trialKey } from '../../src/content/skills';
import { GRANDMASTER_SKILLS } from '../../src/content/skills/grandmasterTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { GRANDMASTER_TITLES, TECHNIQUE_100_STRINGS } from '../../src/content/strings/techniques100';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { playTrial } from '../support/playTrial';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { capstoneSystem } from '../../src/sim/combat/capstones';
import { dealDamage } from '../../src/sim/combat/fighter';
import type { SimEvent } from '../../src/sim/kernel/events';
import { restOf } from '../../src/sim/combat/knowledge';
import { hasStatus } from '../../src/sim/mods';
import { addXp, offerTrial, pointsOf } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { showPath } from '../../src/sim/systems/deeds';

/** The 36 rank 100 Trials and their capstones (POW-M9-10 part C). */

const idOf = (skill: string): string => `trial.${skill.slice(6)}.100`;

function world(...crowns: string[]): { s: SimState; me: number } {
  const s = createDemoState(9, 0, 'slice');
  s.world = { solidAt: (): number => 0 } as never;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  for (const c of crowns) s.entities.comps.skills[me]!.points[c] = 100;
  s.events.list.length = 0;
  return { s, me };
}
const HIT = {
  from: { x: 0, y: 0 },
  power: 400,
  rank: 0,
  mult: 100,
  stagger: 0,
  knock: 0,
  element: 100,
  heavy: false,
};

describe('the 36 Trials of a Grandmaster', () => {
  it('has one for each skill, set by whoever set the rank 75 one, about things that exist', () => {
    expect([...GRANDMASTER_SKILLS].sort()).toEqual(Object.keys(SKILLS).sort());
    expect(GRANDMASTER_SKILLS).toHaveLength(36);
    for (const skill of GRANDMASTER_SKILLS) {
      const t = TRIALS[idOf(skill)]!;
      const before = TRIALS[idOf(skill).replace('100', '75')]!;
      expect(t.threshold, skill).toBe(100);
      expect(t.giver, skill).toEqual(before.giver);
      for (const key of [t.intro, t.hint]) {
        expect(TRIAL_TEXT[key], key).toBeTruthy();
        expect(TRIAL_TEXT[key], key).not.toMatch(/—|–/);
      }
      const o = t.objective;
      if (o.kind === 'defeat') expect(CREATURES[o.creature!], o.creature).toBeDefined();
      if (o.kind === 'gather') expect(ITEMS[o.item!], o.item).toBeDefined();
      if (o.kind === 'craft') expect(RECIPES[o.recipe!], o.recipe).toBeDefined();
      if (o.kind === 'perform' && o.technique)
        expect(TECHNIQUES[o.technique], o.technique).toBeDefined();
    }
  });

  it.each([...GRANDMASTER_SKILLS])(
    '%s: offered only after the rank 75 one, and passing it makes a Grandmaster',
    (skill) => {
      const t = TRIALS[idOf(skill)]!;
      if (!('npc' in t.giver)) throw new Error('a person sets it');
      const npc = t.giver.npc;
      expect(NPCS[npc], npc).toBeDefined();
      const button = `dlg.rq.t_${skill.slice(6)}_100`;
      const find = (): { node: string; at: number } => {
        for (const [node, n] of Object.entries(DIALOGUES[npc]!.nodes)) {
          const at = (n.choices ?? []).findIndex((c) => c.text === button);
          if (at >= 0) return { node, at };
        }
        throw new Error(`${npc} never offers ${skill}`);
      };
      const { node, at } = find();
      expect(DIALOGUE_STRINGS[button], button).toBeTruthy();
      const { s, me } = world();
      spawnNpc(s, npc, 21, 20);
      const sk = s.entities.comps.skills[me]!;
      stepWorld(s, me, { commands: [{ type: 'talk', npc, node, choice: at }] });
      expect(sk.offered).not.toContain(t.id);
      for (const at of Object.values(TRIALS).filter((x) => x.skill === skill && x.threshold < 100))
        sk.passed.push(trialKey(skill, at.threshold));
      if (!sk.awake.includes(skill)) sk.awake.push(skill);
      stepWorld(s, me, { commands: [{ type: 'talk', npc, node, choice: at }] });
      expect(sk.offered).toContain(t.id);

      // Points stop below 100 until it is passed, and the title is not theirs yet.
      sk.points[skill] = 98;
      addXp(s, me, skill, 5_000_000);
      expect(pointsOf(s, me, skill)).toBe(99);
      expect(showPath(s, me, skill)).toBe(false);
      playTrial(s, me, t);
      expect(pointsOf(s, me, skill)).toBe(100);
      expect(showPath(s, me, skill)).toBe(true);
      expect(offerTrial(s, me, t.id)).toBe(false);
    },
  );
});

describe('the 36 capstones', () => {
  it('has one for each skill, always at work, with words and a title of at most 16 characters', () => {
    expect(Object.keys(CAPSTONES).sort()).toEqual([...GRANDMASTER_SKILLS].sort());
    for (const c of Object.values(CAPSTONES)) {
      expect(c.kind, c.id).toBe('passive');
      expect(TECHNIQUES[c.id], c.id).toBe(c);
      expect(TECHNIQUE_100_STRINGS[c.nameKey], c.id).toBeTruthy();
      expect(TECHNIQUE_100_STRINGS[c.descKey], c.id).toBeTruthy();
      const title = GRANDMASTER_TITLES[c.id]!;
      expect(title.length, title).toBeLessThanOrEqual(16);
    }
    expect(new Set(Object.values(GRANDMASTER_TITLES)).size).toBe(36);
  });

  const after = (s: SimState, ...evs: SimEvent[]): void => {
    s.events.list.length = 0;
    s.events.list.push(...evs);
    capstoneSystem(s);
  };

  it('a killing blow: Blades is ready again, Heavy Arms dazes, fire and hexes jump', () => {
    const { s, me } = world('skill.heavy_arms', 'skill.ember', 'skill.hexing', 'skill.blades');
    const a = spawnEnemy(s, 'creature.mossling', 400, 300);
    const near = spawnEnemy(s, 'creature.mossling', 420, 300);
    const far = spawnEnemy(s, 'creature.mossling', 700, 300);
    applyStatus(s, a, 'burning', me);
    applyStatus(s, a, 'hexed', me);
    const kill = (tag: string): SimEvent => ({
      type: 'killed',
      src: me,
      dst: a,
      kind: 'creature.mossling',
      tag,
    });
    after(s, kill('heavy'));
    for (const id of ['dazed', 'burning', 'hexed'] as const) {
      expect(hasStatus(s, near, id), id).toBe(true);
      expect(hasStatus(s, far, id), id).toBe(false);
    }
    const p = s.entities.comps.pools[me]!;
    p.sta = 0;
    after(s, kill('blades'));
    expect(p.sta).toBe(Math.floor((p.staMax * T100.blades.staPct) / 100));
  });

  it('a killing blow of anybody else does nothing', () => {
    const { s, me } = world();
    const a = spawnEnemy(s, 'creature.mossling', 400, 300);
    const near = spawnEnemy(s, 'creature.mossling', 420, 300);
    applyStatus(s, a, 'burning', me);
    after(s, { type: 'killed', src: me, dst: a, kind: 'creature.mossling', tag: 'heavy' });
    expect(hasStatus(s, near, 'burning')).toBe(false);
    expect(hasStatus(s, near, 'dazed')).toBe(false);
  });

  it('a parry wards, a perfect dodge shortens every rest, a Gale technique carries', () => {
    const { s, me } = world('skill.shieldcraft', 'skill.evasion', 'skill.gale');
    after(s, { type: 'parried', who: me, src: 99 });
    expect(hasStatus(s, me, 'warded')).toBe(true);
    const f = s.entities.comps.fighter[me]!;
    f.cooldowns = f.cooldowns.map(() => 100);
    after(s, { type: 'perfectDodge', id: me, src: 99 });
    expect(new Set(f.cooldowns)).toEqual(new Set([100 - T100.evasion.restTicks]));
    const gale = Object.values(TECHNIQUES).find(
      (t) => t.skill === 'skill.gale' && t.kind !== 'passive',
    )!;
    after(s, { type: 'techniqueUsed', who: me, technique: gale.id });
    expect(hasStatus(s, me, 'tailwind')).toBe(true);
  });

  const blow = (crowns: string[], tag: string, set?: (s: SimState, foe: number) => void) => {
    const { s, me } = world(...crowns);
    const foe = spawnEnemy(s, 'creature.mossling', 400, 300);
    const p = s.entities.comps.pools[foe]!;
    p.hp = p.hpMax = 100_000;
    set?.(s, foe);
    const hp = p.hp;
    dealDamage(s, foe, { ...HIT, src: me, tag } as never);
    return hp - p.hp;
  };
  const worth = (skill: string, tag: string, set?: (s: SimState, foe: number) => void): number => {
    // The same skill points without the crown.
    const plain = blow([], tag, (s, foe) => {
      set?.(s, foe);
      const me = Number(Object.keys(s.entities.comps.avatar)[0]);
      s.entities.comps.skills[me]!.points[skill] = 99;
    });
    return blow([skill], tag, set) / plain;
  };

  it('blows: a far polearm, the first arrow, and a Wet foe', () => {
    expect(worth('skill.archery', 'archery')).toBeGreaterThan(1.4);
    expect(worth('skill.archery', 'archery', (s, foe) => s.entities.comps.pools[foe]!.hp--)).toBe(
      1,
    );
    expect(worth('skill.polearms', 'polearms')).toBeGreaterThan(1.15);
    const wet = (s: SimState, foe: number): void => void applyStatus(s, foe, 'wet', foe);
    expect(worth('skill.tide', 'blades', wet)).toBeGreaterThan(1.08);
    expect(worth('skill.tide', 'blades')).toBe(1);
  });

  it('bare hands hit harder with every blow on one foe, up to a limit, and start over on another', () => {
    const { s, me } = world('skill.unarmed');
    const foes = [400, 430].map((x) => spawnEnemy(s, 'creature.mossling', x, 300));
    const hit = (foe: number): number => {
      const p = s.entities.comps.pools[foe]!;
      p.hp = p.hpMax = 100_000;
      dealDamage(s, foe, { ...HIT, power: 4000, src: me, tag: 'unarmed' } as never);
      return 100_000 - p.hp;
    };
    const first = hit(foes[0]!);
    const run = Array.from({ length: 12 }, () => hit(foes[0]!));
    expect(run[0]).toBeGreaterThan(first);
    expect(run[11]! / first).toBeCloseTo(1 + T100.unarmed.max / 100, 1);
    expect(run[11]).toBe(run[10]);
    expect(hit(foes[1]!)).toBe(first);
  });

  it('gadgets rest less', () => {
    const { s, me } = world('skill.tinkering');
    expect(restOf(s, me, 1000)).toBe(10 * T100.tinkering.restPct);
    const other = world();
    expect(restOf(other.s, other.me, 1000)).toBe(1000);
  });
});
