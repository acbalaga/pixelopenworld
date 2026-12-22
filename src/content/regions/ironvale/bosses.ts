import type { BossDef } from '../../creatures/bosses/types';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { coin, drop, make } from './creatures';

/**
 * Ironvale's dungeon bosses (POW-M8-08 part B1, regions/04-ironvale section 8).
 *
 * - The Firedamp, in Number Nine's flooded level: a drifting body of living gas. It ignites around
 *   itself on a long tell, but never over water, and an Ember hit feeds it (`gas`). At half Health
 *   it splits off two smaller drifts.
 * - Clatterjaw, in the Switchyard: a rock beetle the size of a cart that charges along the rails
 *   (`railCharger`). Its shell turns most blows; a charge that a switch sends into a buffer stuns it,
 *   opens it to hits and takes a third of its Health. The other way: Tinkering 25 mends the old brake
 *   line, and its next charge runs onto the brake and stops for good.
 */
const LIST: CreatureDef[] = [
  make({
    id: 'creature.firedamp',
    name: 'the Firedamp',
    temperament: 'hostile',
    archetype: 'flyer',
    gas: true,
    hp: 3600,
    defense: 14,
    power: 24,
    speed: 170,
    notice: 160,
    lose: 260,
    leash: 300,
    staggerMax: 220,
    bodyW: 22,
    bodyH: 16,
    attacks: [{ attack: 'attack.firedamp_ignite', range: 40, cooldown: 90 }],
    drops: [
      drop('item.coal', 100, 6, 9),
      drop('item.essence_ember_true', 60, 1, 2),
      drop('item.fire_opal', 20),
      coin(100, 70, 110),
    ],
    voice: 'wisp',
  }),
  make({
    id: 'creature.firedamp_drift',
    name: 'Firedamp Drift',
    temperament: 'hostile',
    archetype: 'flyer',
    gas: true,
    hp: 260,
    defense: 8,
    power: 30,
    speed: 220,
    notice: 160,
    lose: 260,
    leash: 300,
    bodyW: 12,
    bodyH: 10,
    wander: false,
    attacks: [{ attack: 'attack.wisp_spark', range: 80, cooldown: 60 }],
    drops: [coin(40, 3, 6)],
    voice: 'wisp',
  }),
  make({
    id: 'creature.clatterjaw',
    name: 'Clatterjaw',
    temperament: 'hostile',
    archetype: 'charger',
    railCharger: true,
    hp: 1900,
    defense: 34,
    power: 26,
    speed: 210,
    notice: 170,
    lose: 280,
    leash: 340,
    staggerMax: 300,
    bodyW: 28,
    bodyH: 18,
    attacks: [
      { attack: 'attack.pinch', range: 28, cooldown: 50 },
      { attack: 'attack.boss_charge', range: 120, cooldown: 130 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.iron_ore', 100, 6, 9),
      drop('item.deepiron_ore', 60, 1, 3),
      drop('item.essence_stone_true', 60, 1, 2),
      coin(100, 70, 110),
    ],
    voice: 'click',
  }),
];

export const IRONVALE_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

export const FIREDAMP_BOSS: BossDef = {
  id: 'boss.firedamp',
  creature: 'creature.firedamp',
  title: 'boss.firedamp.title',
  dungeon: 'dungeon.number_nine',
  callouts: { 'attack.firedamp_ignite': 'callout.firedamp.ignite' },
  phases: [
    { enter: { hpPct: 100 }, pattern: [{ attack: 'attack.firedamp_ignite', wait: 70 }] },
    {
      // It splits: two smaller drifts come off it.
      enter: { hpPct: 50 },
      summon: { creature: 'creature.firedamp_drift', count: 2, radius: 3 },
      pattern: [{ attack: 'attack.firedamp_ignite', wait: 56 }],
    },
  ],
};

export const CLATTERJAW_BOSS: BossDef = {
  id: 'boss.clatterjaw',
  creature: 'creature.clatterjaw',
  title: 'boss.clatterjaw.title',
  dungeon: 'dungeon.switchyard',
  callouts: { 'attack.boss_charge': 'callout.clatterjaw.charge' },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.pinch', wait: 40 },
        { attack: 'attack.boss_charge', wait: 70 },
      ],
    },
  ],
  objective: {
    title: 'boss.clatterjaw.braked',
    steps: [
      // The three parts of the brake line, from the fan, the sidings and the loop.
      { id: 'part_a', requires: [], done: { fixtureOpen: 'fixture.sy_brake_part_a' } },
      { id: 'part_b', requires: [], done: { fixtureOpen: 'fixture.sy_brake_part_b' } },
      { id: 'part_c', requires: [], done: { fixtureOpen: 'fixture.sy_brake_part_c' } },
      // Then the brake house, Tinkering 25.
      {
        id: 'brake',
        requires: ['part_a', 'part_b', 'part_c'],
        done: { fixtureOpen: 'fixture.sy_brake' },
      },
    ],
  },
};

export const IRONVALE_BOSSES: readonly BossDef[] = [FIREDAMP_BOSS, CLATTERJAW_BOSS];

/** Each boss's spawner in its arena, back the next in-game day. */
export const IRONVALE_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.nn_firedamp', 'creature.firedamp', 'boss.firedamp'],
      ['spawner.sy_clatterjaw', 'creature.clatterjaw', 'boss.clatterjaw'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
