import type { BossDef } from '../../creatures/bosses/types';
import { coin, drop, make as makeTier4, type Entry } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';

/**
 * The Glass Desert's dungeon bosses (POW-M9-07 part A, regions/07-glass-desert section 8), tier 7.
 *
 * - The Lens, in the Burning Glass: it turns its beam on you, and off a mirror turned to face it the beam
 *   goes home (`turnback`). The other way: the prism over its own old lamp (Enchanting 60).
 * - The Recorder, in the House of Rules: it writes you a new rule in the middle of the fight
 *   (`decrees`). The other way: its five books in the order they were written (Deciphering 60).
 * - The Grinder, in the Hourglass: it drags the floor toward it (`drags`). Lead it under a fall
 *   (`falls`). The other way: the glass set on its side (Tinkering 60).
 * - The Noon Lion, on the Mirror Stair, the region's boss: five of it with one shadow, then asleep in the
 *   light and mending (`basks`), then only in the glass. The other way, a Shade for a Lion: three
 *   sails mended (Tailoring 50), the winches set by their marks (Deciphering 60), and hauled up.
 */
const make = (c: Entry): CreatureDef => makeTier4({ tier: 7, ...c });

const LIST: CreatureDef[] = [
  make({
    id: 'creature.burning_lens',
    name: 'the Lens',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 5200,
    defense: 40,
    power: 30,
    speed: 120,
    notice: 200,
    lose: 340,
    leash: 400,
    staggerMax: 340,
    bodyW: 24,
    bodyH: 18,
    attacks: [
      { attack: 'attack.lens_beam', range: 170, cooldown: 120 },
      { attack: 'attack.lens_flare', range: 40, cooldown: 100 },
    ],
    phases: [{ hpPct: 50, speedPct: 125 }],
    drops: [
      drop('item.glass_resin', 100, 4, 7),
      drop('item.essence_ember_great', 60),
      drop('item.sunstone', 45, 1, 2),
      coin(100, 170, 250),
    ],
    voice: 'click',
  }),
  make({
    id: 'creature.recorder',
    name: 'the Recorder',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 5000,
    defense: 28,
    power: 29,
    speed: 180,
    notice: 200,
    lose: 340,
    leash: 400,
    staggerMax: 300,
    bodyW: 20,
    bodyH: 18,
    attacks: [
      { attack: 'attack.recorder_pen', range: 60, cooldown: 90 },
      { attack: 'attack.clerk_stamp', range: 28, cooldown: 60 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.dune_silk', 100, 4, 7),
      drop('item.sunweave', 100, 1, 2),
      drop('item.essence_tide_great', 60),
      coin(100, 170, 250),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.grinder',
    name: 'the Grinder',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 190,
    hp: 6200,
    defense: 46,
    power: 32,
    speed: 170,
    notice: 210,
    lose: 340,
    leash: 380,
    staggerMax: 380,
    bodyW: 28,
    bodyH: 18,
    attacks: [
      { attack: 'attack.grinder_jaws', range: 38, cooldown: 80 },
      { attack: 'attack.boss_slam', range: 42, cooldown: 130 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.star_iron_ore', 100, 5, 8),
      drop('item.glass_resin', 100, 3, 5),
      drop('item.essence_stone_great', 60),
      coin(100, 170, 250),
    ],
    voice: 'click',
  }),
  make({
    id: 'creature.noon_lion',
    name: 'the Noon Lion',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 210,
    hp: 11000,
    defense: 40,
    power: 30,
    speed: 230,
    notice: 220,
    lose: 380,
    leash: 440,
    staggerMax: 440,
    bodyW: 28,
    bodyH: 20,
    attacks: [
      { attack: 'attack.lion_pounce', range: 120, cooldown: 120 },
      { attack: 'attack.lion_swipe', range: 40, cooldown: 60 },
      { attack: 'attack.lion_roar', range: 60, cooldown: 160 },
    ],
    phases: [{ hpPct: 33, speedPct: 115 }],
    drops: [
      drop('item.sunstone', 100, 2, 3),
      drop('item.sunweave', 100, 2, 3),
      drop('item.essence_ember_great', 100, 1, 2),
      drop('item.lapis', 60, 1, 2),
      coin(100, 230, 330),
    ],
    voice: 'roar',
  }),
];

export const DESERT_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

const kinds = (stem: string, names: readonly string[]): string[] =>
  names.map((n) => `fixture.${stem}_${n}`);

export const LENS_BOSS: BossDef = {
  id: 'boss.burning_lens',
  creature: 'creature.burning_lens',
  title: 'boss.burning_lens.title',
  dungeon: 'dungeon.burning_glass',
  turnback: {
    attack: 'attack.lens_beam',
    mirrors: kinds('bg_turn', ['1', '2', '3', '4']),
    px: 14,
    hurtPct: 7,
    opens: 120,
  },
  callouts: {
    'attack.lens_beam': 'callout.lens.beam',
    'attack.lens_flare': 'callout.lens.flare',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.lens_beam', wait: 80 },
        { attack: 'attack.lens_flare', wait: 60 },
        { attack: 'attack.lens_beam', wait: 70 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.glass_sentry', count: 1, radius: 5 },
      pattern: [
        { attack: 'attack.lens_beam', wait: 55 },
        { attack: 'attack.lens_beam', wait: 65 },
        { attack: 'attack.lens_flare', wait: 50 },
      ],
    },
  ],
  objective: {
    title: 'boss.burning_lens.split',
    steps: [{ id: 'prism', requires: [], done: { fixtureOpen: 'fixture.bg_prism' } }],
  },
};

export const RECORDER_BOSS: BossDef = {
  id: 'boss.recorder',
  creature: 'creature.recorder',
  title: 'boss.recorder.title',
  dungeon: 'dungeon.house_of_rules',
  decrees: {
    boards: kinds('hr_decree', ['a', 'b', 'c']),
    rules: ['roll', 'run', 'cast'],
    phases: [0, 1],
    every: 30 * 12,
    finePct: 7,
    hurtPct: 6,
    opens: 110,
  },
  callouts: { 'attack.recorder_pen': 'callout.recorder.pen' },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.recorder_pen', wait: 75 },
        { attack: 'attack.clerk_stamp', wait: 45 },
        { attack: 'attack.recorder_pen', wait: 70 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.ink_blot', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.recorder_pen', wait: 55 },
        { attack: 'attack.clerk_stamp', wait: 40 },
        { attack: 'attack.clerk_stamp', wait: 55 },
      ],
    },
  ],
  objective: {
    title: 'boss.recorder.filed',
    steps: [
      { id: 'index', requires: [], done: { fixtureOpen: 'fixture.hr_index' } },
      ...['1', '2', '3', '4', '5'].map((n) => ({
        id: `book_${n}`,
        requires: ['index'],
        done: { fixtureOpen: `fixture.hr_book_${n}` },
      })),
    ],
  },
};

export const GRINDER_BOSS: BossDef = {
  id: 'boss.grinder',
  creature: 'creature.grinder',
  title: 'boss.grinder.title',
  dungeon: 'dungeon.hourglass',
  drags: { px: 170, pull: 110, on: 90, period: 240, phases: [0, 1] },
  falls: {
    // The grates in the floor, from the middle of the bulb.
    spots: [
      { lever: 'fixture.hg7_fall_1', at: [-6, -3] },
      { lever: 'fixture.hg7_fall_2', at: [6, -3] },
      { lever: 'fixture.hg7_fall_3', at: [-2, 4] },
    ],
    px: 34,
    hurtPct: 7,
    opens: 120,
  },
  callouts: { 'attack.grinder_jaws': 'callout.grinder.jaws' },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.grinder_jaws', wait: 60 },
        { attack: 'attack.grinder_jaws', wait: 55 },
        { attack: 'attack.boss_slam', wait: 80 },
      ],
    },
    {
      enter: { hpPct: 50 },
      pattern: [
        { attack: 'attack.grinder_jaws', wait: 45 },
        { attack: 'attack.boss_slam', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.grinder.stopped',
    steps: [{ id: 'side', requires: [], done: { fixtureOpen: 'fixture.hg7_side' } }],
  },
};

export const NOON_LION_BOSS: BossDef = {
  id: 'boss.noon_lion',
  creature: 'creature.noon_lion',
  title: 'boss.noon_lion.title',
  dungeon: 'dungeon.mirror_stair',
  basks: {
    lenses: kinds('ms_crack', ['1', '2', '3']),
    phases: [1],
    healPct: 2,
    every: 45,
    opens: 130,
  },
  callouts: {
    'attack.lion_pounce': 'callout.noon_lion.pounce',
    'attack.lion_roar': 'callout.noon_lion.roar',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      shows: 'five',
      pattern: [
        { attack: 'attack.lion_pounce', wait: 75 },
        { attack: 'attack.lion_swipe', wait: 45 },
        { attack: 'attack.lion_swipe', wait: 60 },
      ],
    },
    {
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.lion_pounce', wait: 60 },
        { attack: 'attack.lion_roar', wait: 70 },
      ],
    },
    {
      enter: { hpPct: 33 },
      shows: 'glass',
      pattern: [
        { attack: 'attack.lion_pounce', wait: 70 },
        { attack: 'attack.lion_swipe', wait: 55 },
        { attack: 'attack.lion_roar', wait: 75 },
      ],
    },
  ],
  objective: {
    title: 'boss.noon_lion.shaded',
    steps: [
      { id: 'mend', requires: [], done: { fixtureOpen: 'fixture.ms_sails' } },
      { id: 'read', requires: ['mend'], done: { fixtureOpen: 'fixture.ms_marks' } },
      { id: 'haul', requires: ['read'], done: { fixtureOpen: 'fixture.ms_winch' } },
    ],
  },
};

export const DESERT_BOSSES: readonly BossDef[] = [
  LENS_BOSS,
  RECORDER_BOSS,
  GRINDER_BOSS,
  NOON_LION_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const DESERT_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.bg_lens', 'creature.burning_lens', 'boss.burning_lens'],
      ['spawner.hr_recorder', 'creature.recorder', 'boss.recorder'],
      ['spawner.hg7_grinder', 'creature.grinder', 'boss.grinder'],
      ['spawner.ms_noon_lion', 'creature.noon_lion', 'boss.noon_lion'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
