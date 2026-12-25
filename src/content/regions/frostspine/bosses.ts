import type { BossDef, Hazard } from '../../creatures/bosses/types';
import { coin, drop, make as makeTier4, type Entry } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';

/**
 * Frostspine's dungeon bosses (POW-M9-05 part A, regions/06-frostspine section 8), tier 6.
 *
 * - The Shardback, in the Blue Stair: a bear of ice. Twice it comes apart (`shatter`), and the pieces
 *   go home and mend it unless they are caught by a brazier. The other way: nine cold lamps lit
 *   (Survival 50), and it settles to sleep.
 * - The Hearthless, in Undersnow: it goes round putting out the hall's fires (`fires.douses`), and a
 *   blow lands best beside one that still burns. The other way: the supper on its table (Cooking 50).
 * - The Ram King, on top of the Thousand Steps: it butts and it charges, and a charge into a pillar
 *   costs it dear (`crash`). The other way: beat it to the bell (Athletics 50).
 * - The Whitemane, in the Pilgrims' Way, the region's boss: it charges out of the snow, then stamps
 *   the braziers out, then brings the snow down with its roar and lies open while it digs itself out.
 *   The other way, the Vigil: five braziers kept a whole night, and the night song at dawn.
 */
const make = (c: Entry): CreatureDef => makeTier4({ tier: 6, ...c });

const LIST: CreatureDef[] = [
  make({
    id: 'creature.shardback',
    name: 'the Shardback',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 170,
    hp: 4000,
    defense: 34,
    power: 22,
    speed: 180,
    notice: 190,
    lose: 320,
    leash: 360,
    staggerMax: 340,
    bodyW: 26,
    bodyH: 18,
    attacks: [
      { attack: 'attack.shard_maul', range: 40, cooldown: 90 },
      { attack: 'attack.boss_slam', range: 40, cooldown: 130 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.rime_ore', 100, 4, 6),
      drop('item.essence_tide_high', 60),
      drop('item.blue_topaz', 45, 1, 2),
      coin(100, 120, 180),
    ],
    voice: 'roar',
  }),
  // What it breaks into: a lump of its own ice with a paw or a jaw in it, going about on its own.
  make({
    id: 'creature.ice_shard',
    name: 'Shard',
    temperament: 'hostile',
    archetype: 'chaser',
    hp: 150,
    defense: 16,
    power: 11,
    speed: 210,
    notice: 220,
    lose: 400,
    leash: 460,
    staggerMax: 30,
    bodyW: 10,
    bodyH: 9,
    attacks: [{ attack: 'attack.nip', range: 16, cooldown: 48 }],
    drops: [],
    voice: 'click',
  }),
  make({
    id: 'creature.hearthless',
    name: 'the Hearthless',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 190,
    hp: 4400,
    defense: 26,
    power: 23,
    speed: 170,
    notice: 190,
    lose: 320,
    leash: 380,
    staggerMax: 300,
    bodyW: 20,
    bodyH: 18,
    attacks: [
      { attack: 'attack.hearthless_reach', range: 58, cooldown: 90 },
      { attack: 'attack.candle_breath', range: 24, cooldown: 60 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.snow_wool', 100, 4, 7),
      drop('item.essence_ember_high', 60),
      drop('item.moonstone', 45),
      coin(100, 120, 180),
    ],
    voice: 'wisp',
  }),
  make({
    id: 'creature.ram_king',
    name: 'the Ram King',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 180,
    hp: 5200,
    defense: 32,
    power: 28,
    speed: 200,
    notice: 190,
    lose: 320,
    leash: 360,
    staggerMax: 340,
    bodyW: 24,
    bodyH: 18,
    attacks: [
      { attack: 'attack.ram_king_charge', range: 130, cooldown: 140 },
      { attack: 'attack.ram_king_butt', range: 30, cooldown: 60 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.rimehide', 100, 3, 5),
      drop('item.horn_glue', 100, 2, 4),
      drop('item.essence_gale_high', 60),
      coin(100, 120, 180),
    ],
    voice: 'snort',
  }),
  make({
    id: 'creature.whitemane',
    name: 'the Whitemane',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 210,
    hp: 9600,
    defense: 34,
    power: 24,
    speed: 200,
    notice: 210,
    lose: 360,
    leash: 420,
    staggerMax: 420,
    bodyW: 28,
    bodyH: 20,
    attacks: [
      { attack: 'attack.whitemane_charge', range: 130, cooldown: 130 },
      { attack: 'attack.whitemane_stamp', range: 44, cooldown: 110 },
    ],
    phases: [{ hpPct: 33, speedPct: 115 }],
    drops: [
      drop('item.snow_wool', 100, 6, 10),
      drop('item.rimehide', 100, 3, 5),
      drop('item.essence_tide_high', 100, 1, 2),
      drop('item.moonstone', 60, 1, 2),
      coin(100, 160, 230),
    ],
    voice: 'roar',
  }),
];

export const FROST_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

const kinds = (stem: string, n: number): string[] =>
  Array.from({ length: n }, (_, i) => `fixture.${stem}_${i + 1}`);

const SHATTER = {
  creature: 'creature.ice_shard',
  count: 4,
  radius: 4,
  ticks: 30 * 12,
  healPct: 3,
  meltPx: 46,
  meltTicks: 75,
  dazeTicks: 110,
} as const;

export const SHARDBACK_BOSS: BossDef = {
  id: 'boss.shardback',
  creature: 'creature.shardback',
  title: 'boss.shardback.title',
  dungeon: 'dungeon.blue_stair',
  fires: { kinds: kinds('bs_fire', 4), px: 40, nearPct: 115, awayPct: 100 },
  callouts: { 'attack.shard_maul': 'callout.shardback.maul' },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.shard_maul', wait: 75 },
        { attack: 'attack.shard_maul', wait: 60 },
        { attack: 'attack.boss_slam', wait: 80 },
      ],
    },
    {
      enter: { hpPct: 66 },
      shatter: SHATTER,
      pattern: [
        { attack: 'attack.shard_maul', wait: 60 },
        { attack: 'attack.boss_slam', wait: 70 },
      ],
    },
    {
      enter: { hpPct: 33 },
      shatter: { ...SHATTER, count: 5 },
      pattern: [
        { attack: 'attack.boss_slam', wait: 55 },
        { attack: 'attack.shard_maul', wait: 50 },
      ],
    },
  ],
  objective: {
    title: 'boss.shardback.asleep',
    steps: Array.from({ length: 9 }, (_, i) => ({
      id: `lamp_${i + 1}`,
      requires: [],
      done: { fixtureOpen: `fixture.bs_lamp_${i + 1}` },
    })),
  },
};

export const HEARTHLESS_BOSS: BossDef = {
  id: 'boss.hearthless',
  creature: 'creature.hearthless',
  title: 'boss.hearthless.title',
  dungeon: 'dungeon.undersnow',
  fires: {
    kinds: kinds('us_fire', 4),
    px: 60,
    nearPct: 135,
    awayPct: 80,
    douses: [0, 1],
    every: 30 * 9,
    snuff: 'attack.hearthless_snuff',
  },
  callouts: {
    'attack.hearthless_reach': 'callout.hearthless.reach',
    'attack.hearthless_snuff': 'callout.hearthless.snuff',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.hearthless_reach', wait: 75 },
        { attack: 'attack.candle_breath', wait: 50 },
      ],
    },
    {
      enter: { hpPct: 50 },
      summon: { creature: 'creature.cold_candle', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.hearthless_reach', wait: 55 },
        { attack: 'attack.hearthless_reach', wait: 60 },
        { attack: 'attack.candle_breath', wait: 40 },
      ],
    },
  ],
  objective: {
    title: 'boss.hearthless.fed',
    steps: [{ id: 'supper', requires: [], done: { fixtureOpen: 'fixture.us_supper' } }],
  },
};

export const RAM_KING_BOSS: BossDef = {
  id: 'boss.ram_king',
  creature: 'creature.ram_king',
  title: 'boss.ram_king.title',
  dungeon: 'dungeon.thousand_steps',
  crash: { attack: 'attack.ram_king_charge', hurtPct: 5, opens: 80 },
  callouts: {
    'attack.ram_king_charge': 'callout.ram_king.charge',
    'attack.boss_slam': 'callout.ram_king.stamp',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.ram_king_charge', wait: 80 },
        { attack: 'attack.ram_king_butt', wait: 45 },
      ],
    },
    {
      enter: { hpPct: 50 },
      pattern: [
        { attack: 'attack.ram_king_charge', wait: 45 },
        { attack: 'attack.ram_king_charge', wait: 75 },
        { attack: 'attack.boss_slam', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.ram_king.outrun',
    steps: [{ id: 'bell', requires: [], done: { fixtureOpen: 'fixture.ts_crown_bell' } }],
  },
};

/**
 * Where the roof's snow comes down (tiles from the Whitemane's place): the whole floor but the ledges
 * along the two walls and the ground round the shrine.
 */
const FALL: Hazard = {
  tiles: Array.from({ length: 15 * 9 }, (_, i): [number, number] => [
    (i % 15) - 7,
    Math.floor(i / 15) - 5,
  ]),
  telegraph: 75,
  active: 12,
  period: 300,
  damage: 70,
  opens: 100,
};

export const WHITEMANE_BOSS: BossDef = {
  id: 'boss.whitemane',
  creature: 'creature.whitemane',
  title: 'boss.whitemane.title',
  dungeon: 'dungeon.pilgrims_way',
  fires: {
    kinds: kinds('pw_fire', 5),
    px: 58,
    nearPct: 125,
    awayPct: 95,
    douses: [1, 2],
    every: 30 * 8,
    snuff: 'attack.whitemane_stamp',
    calm: true,
  },
  // Kept to dawn, this flag is spent when the song is sung (`followed:`, `systems/boss`).
  vigil: { skill: 'skill.survival', points: 50, flag: 'followed:creature.whitemane' },
  callouts: {
    'attack.whitemane_charge': 'callout.whitemane.charge',
    'attack.whitemane_stamp': 'callout.whitemane.stamp',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.whitemane_charge', wait: 75 },
        { attack: 'attack.whitemane_stamp', wait: 65 },
      ],
    },
    {
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.whitemane_charge', wait: 60 },
        { attack: 'attack.whitemane_stamp', wait: 55 },
        { attack: 'attack.whitemane_charge', wait: 70 },
      ],
    },
    {
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.whitemane_stamp', wait: 55 },
        { attack: 'attack.whitemane_charge', wait: 60 },
      ],
      hazards: [FALL],
    },
  ],
  objective: {
    title: 'boss.whitemane.sung',
    steps: [
      { id: 'watch', requires: [], done: { flag: 'followed:creature.whitemane' } },
      { id: 'sing', requires: ['watch'], done: { fixtureOpen: 'fixture.pw_song_stone' } },
    ],
  },
};

export const FROST_BOSSES: readonly BossDef[] = [
  SHARDBACK_BOSS,
  HEARTHLESS_BOSS,
  RAM_KING_BOSS,
  WHITEMANE_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const FROST_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.bs_shardback', 'creature.shardback', 'boss.shardback'],
      ['spawner.us_hearthless', 'creature.hearthless', 'boss.hearthless'],
      ['spawner.ts_ram_king', 'creature.ram_king', 'boss.ram_king'],
      ['spawner.pw_whitemane', 'creature.whitemane', 'boss.whitemane'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
