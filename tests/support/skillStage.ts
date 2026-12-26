import { ATTACKS } from '../../src/content/combat/attacks';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { learnedFlag } from '../../src/sim/combat/knowledge';
import { equip, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';

/** A stage for one spell or skill (POW-M9-21): its caster ready to use it, and foes to use it on. */
export interface SkillStage {
  s: SimState;
  me: number;
  foes: number[];
  /** Runs one tick and gives its events. */
  tick: (...cmds: Command[]) => readonly SimEvent[];
  press: Command;
}

const WEAPON: Readonly<Record<string, string>> = {
  blades: 'item.sword_iron',
  heavy: 'item.maul_iron',
  polearms: 'item.spear_iron',
  archery: 'item.bow_short',
  unarmed: 'item.wraps_leather',
  staff: 'item.staff_ash',
  wand: 'item.wand_ash',
  rod: 'item.spell_rod_iron',
};

export function skillStage(id: string, dir: Direction = Dir.E as Direction): SkillStage {
  const t = TECHNIQUES[id];
  if (!t) throw new Error(`no technique ${id}`);
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (x, y) => (x < 0 || y < 0 || x > 60 || y > 60 ? 1 : 0) };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const c = s.entities.comps;
  const tick = (...commands: Command[]): readonly SimEvent[] => {
    stepWorld(s, me, { commands });
    return s.events.list;
  };
  const wear = (item: string): void => {
    give(s, me, item, 1, 'start');
    equip(
      s,
      me,
      c.inventory[me]!.slots.findIndex((x) => x?.item === item),
    );
  };
  tick({ type: 'scheme', scheme: 'classic' });
  const need = t.requires;
  const weapon = WEAPON[need?.weapon ?? need?.main ?? ''];
  if (weapon) wear(weapon);
  if (need?.main === 'archery') give(s, me, 'item.arrow_t1', 40, 'start');
  if (need?.off === 'shield') wear('item.shield_wood');
  if (need?.off === 'instrument') wear('item.flute_reed');
  for (let i = 0; i < 2; i++) tick({ type: 'move', dir });
  for (let i = 0; i < 3; i++) tick({ type: 'move', dir: null });

  const sk = c.skills[me]!;
  sk.points[t.skill] = Math.max(t.band, 5);
  if (!sk.awake.includes(t.skill)) sk.awake.push(t.skill);
  c.journal[me]!.flags.push(learnedFlag(id));
  const f = c.fighter[me]!;
  f.slots = [id, null, null, null];
  const pools = c.pools[me]!;
  pools.foc = pools.focMax = 2000;
  pools.sta = pools.staMax = 2000;

  // Where the foes stand: in reach ahead, and to each side for what goes all round.
  const shape = t.attack ? ATTACKS[t.attack]?.shape : undefined;
  const all = shape?.kind === 'circle';
  const reach = shape?.kind === 'circle' ? shape.radius : shape?.reach || 44;
  const at = c.pos[me]!;
  const turn = ((dir - 2) * Math.PI) / 4;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const foes = (
    all
      ? [
          [0.8, 0],
          [-0.75, 0.25],
          [0.1, -0.85],
        ]
      : [[Math.min(0.75, 40 / reach), 0]]
  ).map(([ahead, side]) => {
    const [x, y] = [
      (ahead as number) * cos - (side as number) * sin,
      (ahead as number) * sin + (side as number) * cos,
    ];
    const foe = (id === 'technique.stealth_pickpocket' ? spawnCreature : spawnEnemy)(
      s,
      'creature.mossling',
      Math.round(at.x / 256 + x * reach),
      Math.round(at.y / 256 + y * reach),
    );
    c.pools[foe]!.hp = c.pools[foe]!.hpMax = 5000;
    return foe;
  });
  const first = foes[0] as number;
  if (need?.target || need?.inFight) f.lock = first;
  if (id === 'technique.hexing_echo') applyStatus(s, first, 'hexed', me);
  if (need?.hidden) applyStatus(s, me, 'hidden', me);
  if (id === 'technique.unarmed_open_hand' || id === 'technique.stealth_pickpocket')
    Object.assign(c.pos[first]!, {
      x: Math.round(at.x + 18 * 256 * cos),
      y: Math.round(at.y + 18 * 256 * sin),
    });
  if (need?.outOfCombat || need?.hidden) pools.lastCombat = -9999;
  if (need?.inFight) {
    pools.lastCombat = s.tick;
    sk.fight = { ...sk.fight, id: 1, last: s.tick };
  }
  if (t.band === 75) (s.mastery ??= {}).beaten = 'creature.mossling';
  return { s, me, foes, tick, press: { type: 'technique', slot: 0, phase: 'press', aim: null } };
}
