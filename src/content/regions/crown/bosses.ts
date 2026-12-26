import type { BossDef } from '../../creatures/bosses/types';
import { coin, drop, make as makeTier4, type Entry } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { PARADE_BOARDS } from '../../world/dungeons/emptyGarrison';
import { REGENT_SHUTTERS } from '../../world/dungeons/highSeat';
import { KEEP_SLABS } from '../../world/dungeons/keepInPieces';
import { EVENING_CLOCKS } from '../../world/dungeons/longEvening';

/**
 * The Crown's dungeon bosses (POW-M9-08 part B, regions/08-the-crown), tier 8.
 *
 * - The Gatekeeper's Stone, in the Keep in Pieces: it pulls the floor up to mend itself (`channel`). Winch
 *   the nearest piece away from under it. The other way: the stone back in the top of its arch (Stone 60).
 * - The Drillmaster, in the Empty Garrison: it gives your soldiers its own orders (`drills`), and they
 *   stand in the way of every blow. The other way: the roll (Leadership 60) and the full parade.
 * - The Chamberlain, in the Long Evening: it begins the evening again (`channel`). Make it late three
 *   times and it can't. The other way: the last course, cooked (Cooking 60) and served hot.
 * - The Regent, in the High Seat, the last boss on the Continent's surface: by the book, then from stone to
 *   stone, then by its own light, with the hall's shutters for cover (`turnback`). The other way, Relieve
 *   the Watch: say the words (Deciphering 60) and stand its post through one night (`relieve`).
 */
const make = (c: Entry): CreatureDef => makeTier4({ tier: 8, ...c });

const LIST: CreatureDef[] = [
  make({
    id: 'creature.gate_stone',
    name: "the Gatekeeper's Stone",
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 6400,
    defense: 46,
    power: 25,
    speed: 130,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 420,
    bodyW: 28,
    bodyH: 18,
    attacks: [
      { attack: 'attack.gate_slam', range: 44, cooldown: 110 },
      { attack: 'attack.gate_lintel', range: 46, cooldown: 80 },
    ],
    phases: [{ hpPct: 50, speedPct: 125 }],
    drops: [
      drop('item.skystone_ore', 100, 5, 8),
      drop('item.essence_stone_pure', 60),
      drop('item.star_sapphire', 45, 1, 2),
      coin(100, 220, 320),
    ],
    voice: 'click',
  }),
  make({
    id: 'creature.drillmaster',
    name: 'the Drillmaster',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 8200,
    defense: 38,
    power: 24,
    speed: 220,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 360,
    bodyW: 20,
    bodyH: 18,
    attacks: [
      { attack: 'attack.drill_advance', range: 90, cooldown: 90 },
      { attack: 'attack.drill_about', range: 38, cooldown: 70 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.gold_wire', 100, 4, 7),
      drop('item.stormhide', 100, 3, 5),
      drop('item.essence_ember_pure', 60),
      coin(100, 220, 320),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.chamberlain',
    name: 'the Chamberlain',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 6900,
    defense: 34,
    power: 25,
    speed: 190,
    notice: 210,
    lose: 340,
    leash: 400,
    staggerMax: 320,
    bodyW: 20,
    bodyH: 18,
    attacks: [
      { attack: 'attack.chamberlain_staff', range: 40, cooldown: 100 },
      { attack: 'attack.chamberlain_bow', range: 34, cooldown: 60 },
      { attack: 'attack.chamberlain_trays', range: 130, cooldown: 110 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.cloudflax', 100, 5, 8),
      drop('item.gold_wire', 100, 2, 4),
      drop('item.essence_tide_pure', 60),
      coin(100, 220, 320),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.regent',
    name: 'the Regent',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 210,
    hp: 11500,
    defense: 40,
    power: 28,
    speed: 220,
    notice: 220,
    lose: 380,
    leash: 440,
    staggerMax: 480,
    bodyW: 22,
    bodyH: 20,
    attacks: [
      { attack: 'attack.regent_sword', range: 38, cooldown: 60 },
      { attack: 'attack.regent_lance', range: 120, cooldown: 120 },
      { attack: 'attack.regent_bow', range: 150, cooldown: 120 },
      { attack: 'attack.regent_hammer', range: 46, cooldown: 140 },
      { attack: 'attack.regent_light', range: 200, cooldown: 140 },
    ],
    phases: [{ hpPct: 33, speedPct: 110 }],
    drops: [
      drop('item.skysteel_ingot', 100, 2, 3),
      drop('item.star_sapphire', 100, 2, 3),
      drop('item.essence_gale_pure', 100, 1, 2),
      drop('item.diamond', 60, 1, 2),
      coin(100, 300, 430),
    ],
    voice: 'rattle',
  }),
];

export const CROWN_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

export const GATEKEEPER_BOSS: BossDef = {
  id: 'boss.gate_stone',
  creature: 'creature.gate_stone',
  title: 'boss.gate_stone.title',
  dungeon: 'dungeon.keep_in_pieces',
  channel: {
    phases: [0, 1],
    belowPct: 85,
    every: 30 * 22,
    ticks: 30 * 6,
    healPct: 14,
    taps: KEEP_SLABS.map((s) => s.lever),
    spots: KEEP_SLABS,
    hurtPct: 7,
    opens: 130,
  },
  callouts: {
    'attack.gate_slam': 'callout.gate_stone.slam',
    'attack.gate_lintel': 'callout.gate_stone.lintel',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.gate_lintel', wait: 60 },
        { attack: 'attack.gate_slam', wait: 80 },
        { attack: 'attack.gate_lintel', wait: 60 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.loose_stone', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.gate_lintel', wait: 45 },
        { attack: 'attack.gate_slam', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.gate_stone.set',
    steps: [{ id: 'keystone', requires: [], done: { fixtureOpen: 'fixture.kp_keystone' } }],
  },
};

export const DRILLMASTER_BOSS: BossDef = {
  id: 'boss.drillmaster',
  creature: 'creature.drillmaster',
  title: 'boss.drillmaster.title',
  dungeon: 'dungeon.empty_garrison',
  drills: {
    boards: PARADE_BOARDS,
    phases: [0, 1],
    every: 30 * 13,
    guardPct: 25,
    hurtPct: 5,
    opens: 110,
  },
  callouts: {
    'attack.drill_advance': 'callout.drillmaster.advance',
    'attack.drill_about': 'callout.drillmaster.about',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.drill_advance', wait: 65 },
        { attack: 'attack.drill_about', wait: 55 },
        { attack: 'attack.drill_advance', wait: 65 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.footman', count: 1, radius: 5 },
      pattern: [
        { attack: 'attack.drill_advance', wait: 45 },
        { attack: 'attack.drill_advance', wait: 50 },
        { attack: 'attack.drill_about', wait: 50 },
      ],
    },
  ],
  objective: {
    title: 'boss.drillmaster.dismissed',
    steps: [
      { id: 'roll', requires: [], done: { fixtureOpen: 'fixture.eg_roll' } },
      ...['1', '2', '3', '4'].map((n) => ({
        id: `call_${n}`,
        requires: ['roll'],
        done: { fixtureOpen: `fixture.eg_call_${n}` },
      })),
    ],
  },
};

export const CHAMBERLAIN_BOSS: BossDef = {
  id: 'boss.chamberlain',
  creature: 'creature.chamberlain',
  title: 'boss.chamberlain.title',
  dungeon: 'dungeon.long_evening',
  channel: {
    phases: [0, 1],
    belowPct: 65,
    every: 30 * 18,
    ticks: 30 * 5,
    healPct: 22,
    taps: EVENING_CLOCKS,
    hurtPct: 6,
    opens: 120,
    stops: 3,
    most: 4,
  },
  callouts: {
    'attack.chamberlain_staff': 'callout.chamberlain.staff',
    'attack.chamberlain_trays': 'callout.chamberlain.trays',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.chamberlain_trays', wait: 70 },
        { attack: 'attack.chamberlain_bow', wait: 45 },
        { attack: 'attack.chamberlain_staff', wait: 75 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.guest', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.chamberlain_trays', wait: 55 },
        { attack: 'attack.chamberlain_staff', wait: 55 },
        { attack: 'attack.chamberlain_bow', wait: 40 },
      ],
    },
  ],
  objective: {
    title: 'boss.chamberlain.served',
    steps: [{ id: 'serve', requires: [], done: { fixtureOpen: 'fixture.le_serve' } }],
  },
};

/** The floor of the throne room goes in pieces: which tiles, round after round, from the Regent's place. */
const block = (x: number, y: number): (readonly [number, number])[] =>
  [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [x + i, y + j] as const));

export const WATCH_FLAG = 'crown:watch_kept';

export const REGENT_BOSS: BossDef = {
  id: 'boss.regent',
  creature: 'creature.regent',
  title: 'boss.regent.title',
  dungeon: 'dungeon.high_seat',
  turnback: {
    attack: 'attack.regent_light',
    mirrors: REGENT_SHUTTERS,
    px: 16,
    hurtPct: 6,
    opens: 130,
  },
  relieve: {
    lever: 'fixture.hs_post',
    post: [3, -6],
    px: 30,
    grace: 90,
    ticks: 30 * 90,
    every: 30 * 11,
    pull: 45,
    draws: [45, 150],
    skills: ['skill.leadership', 'skill.stealth'],
    points: 60,
    flag: WATCH_FLAG,
  },
  callouts: {
    'attack.regent_lance': 'callout.regent.lance',
    'attack.regent_bow': 'callout.regent.bow',
    'attack.regent_hammer': 'callout.regent.hammer',
    'attack.regent_light': 'callout.regent.light',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.regent_sword', wait: 45 },
        { attack: 'attack.regent_lance', wait: 70 },
        { attack: 'attack.regent_bow', wait: 65 },
        { attack: 'attack.regent_hammer', wait: 75 },
      ],
    },
    {
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.regent_lance', wait: 60 },
        { attack: 'attack.regent_sword', wait: 45 },
        { attack: 'attack.regent_hammer', wait: 70 },
      ],
      hazards: [
        {
          tiles: [...block(-9, -4), ...block(5, -4), ...block(-2, 2)],
          telegraph: 40,
          active: 45,
          period: 210,
          damage: 44,
        },
        {
          tiles: [...block(-9, 2), ...block(5, 2), ...block(-2, -4)],
          telegraph: 40,
          active: 45,
          period: 270,
          damage: 44,
        },
      ],
    },
    {
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.regent_light', wait: 75 },
        { attack: 'attack.regent_sword', wait: 50 },
        { attack: 'attack.regent_light', wait: 80 },
        { attack: 'attack.regent_hammer', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.regent.relieved',
    steps: [
      { id: 'words', requires: [], done: { fixtureOpen: 'fixture.hs_words' } },
      { id: 'watch', requires: ['words'], done: { flag: WATCH_FLAG } },
    ],
  },
};

export const CROWN_BOSSES: readonly BossDef[] = [
  GATEKEEPER_BOSS,
  DRILLMASTER_BOSS,
  CHAMBERLAIN_BOSS,
  REGENT_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const CROWN_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.kp_gate_stone', 'creature.gate_stone', 'boss.gate_stone'],
      ['spawner.eg_drillmaster', 'creature.drillmaster', 'boss.drillmaster'],
      ['spawner.le_chamberlain', 'creature.chamberlain', 'boss.chamberlain'],
      ['spawner.hs_regent', 'creature.regent', 'boss.regent'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
