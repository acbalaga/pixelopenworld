import { UNDERCROFT as UC } from '../../balance/undercroft';
import type { BossDef } from '../../creatures/bosses/types';
import { coin, drop, make } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { TAPROOT_HOLES } from '../../world/dungeons/taproots';
import { SLEEPER_LAMPS } from '../../world/dungeons/theBottom';
import { BASIN_POSTS } from '../../world/dungeons/underlake';
import { LODE_CHAINS } from '../../world/dungeons/lodestoneHalls';
import { WEIGHER_CHAINS } from '../../world/dungeons/weighingRooms';

/**
 * The Undercroft's five bosses (POW-M9-09, regions/09-the-undercroft).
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
    power: 26,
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
    power: 27,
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
  make({
    id: 'creature.lodestone',
    name: 'the Lodestone',
    tier: 6,
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 6200,
    defense: 40,
    power: 21,
    speed: 130,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 400,
    bodyW: 28,
    bodyH: 20,
    attacks: [
      { attack: 'attack.lode_arm', range: 60, cooldown: 80 },
      { attack: 'attack.lode_shed', range: 160, cooldown: 110 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.froststeel_ingot', 100, 3, 5),
      drop('item.deepiron_ore', 100, 4, 7),
      drop('item.essence_stone_old', 60),
      coin(100, 180, 260),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.weigher',
    name: 'the Weigher',
    tier: 8,
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 8200,
    defense: 44,
    power: 22,
    speed: 150,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 420,
    bodyW: 26,
    bodyH: 20,
    attacks: [
      { attack: 'attack.weigher_pan', range: 46, cooldown: 70 },
      { attack: 'attack.weigher_beam', range: 120, cooldown: 100 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.star_iron_ingot', 100, 3, 5),
      drop('item.brass_fittings', 100, 3, 5),
      drop('item.essence_stone_old', 70),
      coin(100, 260, 380),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.sleeper',
    name: 'the Sleeper',
    tier: 8,
    temperament: 'hostile',
    archetype: 'guard',
    tether: 240,
    hp: 13800,
    defense: 40,
    power: 12,
    speed: 70,
    notice: 260,
    lose: 420,
    leash: 460,
    staggerMax: 600,
    bodyW: 40,
    bodyH: 24,
    attacks: [
      { attack: 'attack.sleeper_hand', range: 80, cooldown: 80 },
      { attack: 'attack.sleeper_turn', range: 70, cooldown: 110 },
    ],
    phases: [
      { hpPct: 66, speedPct: 120 },
      { hpPct: 33, speedPct: 140 },
    ],
    drops: [
      drop('item.skysteel_ingot', 100, 3, 5),
      drop('item.essence_gale_old', 100, 2, 3),
      drop('item.silk_cloth', 100, 4, 6),
      coin(100, 500, 700),
    ],
    voice: 'wisp',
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

/**
 * The Lodestone, tier 6: a heap of everything iron that ever came down here. It stands and draws, and whoever
 * wears iron goes to it (`channel`, with a pull that minds iron). A chain on the wall lets the wall have it
 * instead. The other way: strike its four rivets in the order the needles point (Tinkering 50).
 */
export const LODESTONE_BOSS: BossDef = {
  id: 'boss.lodestone',
  creature: 'creature.lodestone',
  title: 'boss.lodestone.title',
  dungeon: 'dungeon.uc_lodestone',
  channel: {
    phases: [0, 1],
    belowPct: 92,
    every: 30 * 15,
    ticks: 30 * 5,
    healPct: 0,
    taps: LODE_CHAINS,
    hurtPct: 7,
    opens: 120,
    draws: { px: 260, pct: 45, iron: true },
    then: 'attack.lode_crush',
  },
  callouts: {
    'attack.lode_shed': 'callout.lodestone.shed',
    'attack.lode_crush': 'callout.lodestone.crush',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.lode_arm', wait: 60 },
        { attack: 'attack.lode_shed', wait: 75 },
        { attack: 'attack.lode_arm', wait: 55 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.filing_swarm', count: 3, radius: 5 },
      pattern: [
        { attack: 'attack.lode_shed', wait: 55 },
        { attack: 'attack.lode_arm', wait: 45 },
      ],
    },
  ],
  objective: {
    title: 'boss.lodestone.forgot',
    steps: [
      { id: 'rivet_1', requires: [], done: { fixtureOpen: 'fixture.uc6_rivet_1' } },
      { id: 'rivet_2', requires: ['rivet_1'], done: { fixtureOpen: 'fixture.uc6_rivet_2' } },
      { id: 'rivet_3', requires: ['rivet_2'], done: { fixtureOpen: 'fixture.uc6_rivet_3' } },
      { id: 'rivet_4', requires: ['rivet_3'], done: { fixtureOpen: 'fixture.uc6_rivet_4' } },
    ],
  },
};

/**
 * The Weigher, tier 8: it hits as hard as you are heavy (`weighs`), stones and all. While it stands weighing, a
 * chain drops a weight in the wrong pan. The other way: a fair trade (Bartering 60).
 */
export const WEIGHER_BOSS: BossDef = {
  id: 'boss.weigher',
  creature: 'creature.weigher',
  title: 'boss.weigher.title',
  dungeon: 'dungeon.uc_weighing',
  weighs: UC.weigherPct,
  channel: {
    phases: [0, 1],
    belowPct: 90,
    every: 30 * 16,
    ticks: 30 * 5,
    healPct: 3,
    taps: WEIGHER_CHAINS,
    hurtPct: 6,
    opens: 120,
    then: 'attack.weigher_verdict',
  },
  callouts: {
    'attack.weigher_beam': 'callout.weigher.beam',
    'attack.weigher_verdict': 'callout.weigher.verdict',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.weigher_pan', wait: 60 },
        { attack: 'attack.weigher_beam', wait: 70 },
        { attack: 'attack.weigher_pan', wait: 55 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.counterweight', count: 2, radius: 6 },
      pattern: [
        { attack: 'attack.weigher_beam', wait: 55 },
        { attack: 'attack.weigher_pan', wait: 45 },
        { attack: 'attack.weigher_pan', wait: 55 },
      ],
    },
  ],
  objective: {
    title: 'boss.weigher.traded',
    steps: [{ id: 'trade', requires: [], done: { fixtureOpen: 'fixture.uc8_trade' } }],
  },
};

/**
 * The Sleeper, tier 8: only ever half awake. In the dark a blow hardly reaches it (`fires`), and every lamp that
 * burns wakes another part of it (`wakes`). It puts them out in its sleep. The other way: come in with every
 * lamp on the way out, and play it back to sleep (Performance 70 or Taming 70).
 */
export const SLEEPER_BOSS: BossDef = {
  id: 'boss.sleeper',
  creature: 'creature.sleeper',
  title: 'boss.sleeper.title',
  dungeon: 'dungeon.uc_bottom',
  fires: {
    kinds: SLEEPER_LAMPS,
    px: 190,
    nearPct: 100,
    awayPct: 20,
  },
  wakes: {
    lamps: SLEEPER_LAMPS,
    attacks: [
      'attack.sleeper_hand',
      'attack.sleeper_eye',
      'attack.sleeper_breath',
      'attack.sleeper_turn',
    ],
    every: 30 * 8,
    snuffs: 'attack.sleeper_breath',
  },
  callouts: {
    'attack.sleeper_eye': 'callout.sleeper.eye',
    'attack.sleeper_breath': 'callout.sleeper.breath',
    'attack.sleeper_turn': 'callout.sleeper.turn',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [{ attack: 'attack.sleeper_hand', wait: 90 }],
    },
    {
      enter: { hpPct: 66 },
      summon: { creature: 'creature.dream', count: 2, radius: 7 },
      pattern: [
        { attack: 'attack.sleeper_hand', wait: 75 },
        { attack: 'attack.sleeper_eye', wait: 75 },
      ],
    },
    {
      enter: { hpPct: 33 },
      summon: { creature: 'creature.dream', count: 2, radius: 7 },
      pattern: [
        { attack: 'attack.sleeper_hand', wait: 60 },
        { attack: 'attack.sleeper_turn', wait: 70 },
        { attack: 'attack.sleeper_eye', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.sleeper.lulled',
    steps: [{ id: 'lull', requires: [], done: { fixtureOpen: 'fixture.uc10_lull' } }],
  },
};

export const UNDERCROFT_BOSSES: readonly BossDef[] = [
  TAPROOT_BOSS,
  LANTERNJAW_BOSS,
  LODESTONE_BOSS,
  WEIGHER_BOSS,
  SLEEPER_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const UNDERCROFT_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.uc_taproot', 'creature.taproot', 'boss.taproot'],
      ['spawner.uc_lanternjaw', 'creature.lanternjaw', 'boss.lanternjaw'],
      ['spawner.uc_lodestone', 'creature.lodestone', 'boss.lodestone'],
      ['spawner.uc_weigher', 'creature.weigher', 'boss.weigher'],
      ['spawner.uc_sleeper', 'creature.sleeper', 'boss.sleeper'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
