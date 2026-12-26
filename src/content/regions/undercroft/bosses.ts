import { UNDERCROFT as UC } from '../../balance/undercroft';
import type { BossDef } from '../../creatures/bosses/types';
import { coin, drop, make } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { TAPROOT_HOLES } from '../../world/dungeons/taproots';
import { BASIN_POSTS } from '../../world/dungeons/underlake';

/**
 * The first two of the Undercroft's five bosses (POW-M9-09, regions/09-the-undercroft).
 *
 * - The Taproot, tier 4: it goes under, and comes up by whichever bowl is out nearest you (`rises`). With all
 *   five alight there is nowhere dark to come up, and it comes up in the light. The other way: it is only
 *   thirsty. Lead the spring round to it (Farming 35).
 * - Old Lanternjaw, tier 5: it puts out the shoal, and everything in the dark drifts toward its own light
 *   (`channel`, with a pull). Bring the shoal back off any post. The other way: catch it, on a proper line,
 *   and let it go (Fishing 45).
 */
const LIST: CreatureDef[] = [
  make({
    id: 'creature.taproot',
    name: 'the Taproot',
    tier: 4,
    temperament: 'hostile',
    archetype: 'guard',
    tether: 190,
    hp: 3500,
    defense: 20,
    power: 29,
    speed: 120,
    notice: 200,
    lose: 320,
    leash: 380,
    staggerMax: 320,
    bodyW: 24,
    bodyH: 16,
    attacks: [
      { attack: 'attack.taproot_lash', range: 70, cooldown: 80 },
      { attack: 'attack.taproot_coil', range: 40, cooldown: 90 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.larch_plank', 100, 4, 7),
      drop('item.moonwort', 100, 2, 4),
      drop('item.essence_stone_true', 60),
      coin(100, 110, 160),
    ],
    voice: 'rustle',
  }),
  make({
    id: 'creature.lanternjaw',
    name: 'Old Lanternjaw',
    tier: 5,
    temperament: 'hostile',
    archetype: 'guard',
    habitat: 'wade',
    tether: 200,
    hp: 5200,
    defense: 24,
    power: 30,
    speed: 230,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 360,
    bodyW: 28,
    bodyH: 16,
    attacks: [
      { attack: 'attack.lanternjaw_snap', range: 44, cooldown: 70 },
      { attack: 'attack.lanternjaw_wave', range: 150, cooldown: 120 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.eelskin', 100, 4, 6),
      drop('item.pearl', 100, 2, 3),
      drop('item.essence_tide_old', 60),
      coin(100, 140, 200),
    ],
    voice: 'squelch',
  }),
];

export const UNDERCROFT_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

export const TAPROOT_BOSS: BossDef = {
  id: 'boss.taproot',
  creature: 'creature.taproot',
  title: 'boss.taproot.title',
  dungeon: 'dungeon.uc_taproots',
  rises: {
    holes: TAPROOT_HOLES,
    every: 30 * 11,
    under: 48,
    attack: 'attack.taproot_burst',
    hurtPct: 12,
    opens: 150,
  },
  callouts: {
    'attack.taproot_lash': 'callout.taproot.lash',
    'attack.taproot_burst': 'callout.taproot.burst',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.taproot_lash', wait: 60 },
        { attack: 'attack.taproot_coil', wait: 60 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.rootlet', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.taproot_lash', wait: 45 },
        { attack: 'attack.taproot_lash', wait: 55 },
        { attack: 'attack.taproot_coil', wait: 45 },
      ],
    },
  ],
  objective: {
    title: 'boss.taproot.watered',
    steps: [{ id: 'channel', requires: [], done: { fixtureOpen: 'fixture.uc2_channel' } }],
  },
};

export const LANTERNJAW_BOSS: BossDef = {
  id: 'boss.lanternjaw',
  creature: 'creature.lanternjaw',
  title: 'boss.lanternjaw.title',
  dungeon: 'dungeon.uc_underlake',
  channel: {
    phases: [0, 1],
    belowPct: 90,
    every: 30 * 17,
    ticks: 30 * 5,
    healPct: 0,
    taps: BASIN_POSTS,
    hurtPct: 6,
    opens: 120,
    draws: { px: 260, pct: UC.drawPct },
    then: 'attack.lanternjaw_gulp',
  },
  callouts: {
    'attack.lanternjaw_wave': 'callout.lanternjaw.wave',
    'attack.lanternjaw_gulp': 'callout.lanternjaw.gulp',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.lanternjaw_snap', wait: 55 },
        { attack: 'attack.lanternjaw_wave', wait: 75 },
        { attack: 'attack.lanternjaw_snap', wait: 55 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.glass_eel', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.lanternjaw_wave', wait: 60 },
        { attack: 'attack.lanternjaw_snap', wait: 45 },
      ],
    },
  ],
  objective: {
    title: 'boss.lanternjaw.landed',
    steps: [{ id: 'line', requires: [], done: { fixtureOpen: 'fixture.uc4_line' } }],
  },
};

export const UNDERCROFT_BOSSES: readonly BossDef[] = [TAPROOT_BOSS, LANTERNJAW_BOSS];

/** Each boss's spawner in its arena, back the next in-game day. */
export const UNDERCROFT_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.uc_taproot', 'creature.taproot', 'boss.taproot'],
      ['spawner.uc_lanternjaw', 'creature.lanternjaw', 'boss.lanternjaw'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
