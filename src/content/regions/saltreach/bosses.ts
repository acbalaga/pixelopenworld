import type { BossDef } from '../../creatures/bosses/types';
import type { CreatureDef, DropDef, SpawnerDef } from '../../creatures/types';

/**
 * Saltreach's first two dungeon bosses (POW-M8-06 part B1, regions/03-saltreach section 8): the Sea
 * Hag's Crab of the Tidewell and the Drowned Captain of the Wreck of the Merrow. Every body is an
 * existing archetype and every attack an existing one, as for the roster (part A).
 */

const drop = (item: string, chance: number, min = 1, max = min): DropDef => ({
  item,
  chance,
  min,
  max,
});
const coin = (chance: number, min: number, max = min): DropDef =>
  drop('item.coin', chance, min, max);

type Entry = Omit<CreatureDef, 'tier' | 'wander' | 'sounds' | 'sprite'> & { voice: string };

function make(c: Entry): CreatureDef {
  const { voice, ...rest } = c;
  return {
    tier: 3,
    wander: false,
    ...rest,
    sprite: c.id,
    sounds: { notice: `sfx.${voice}_notice`, die: `sfx.${voice}_die` },
  } as CreatureDef;
}

const LIST: CreatureDef[] = [
  make({
    id: 'creature.sea_hags_crab',
    name: "the Sea Hag's Crab",
    // A giant hermit crab in a wrecked bell. It fights on the sand at low tide, and in the water at
    // high tide, where it is quicker (`amphibious`).
    temperament: 'territorial',
    territory: { radius: 150, warnTicks: 60 },
    archetype: 'chaser',
    hp: 1350,
    defense: 22,
    power: 26,
    speed: 130,
    notice: 170,
    lose: 260,
    leash: 300,
    staggerMax: 260,
    bodyW: 28,
    bodyH: 18,
    amphibious: { waterSpeedPct: 150 },
    attacks: [
      { attack: 'attack.pinch', range: 30, cooldown: 50 },
      { attack: 'attack.rock_slam', range: 40, cooldown: 100 },
      { attack: 'attack.boss_charge', range: 120, cooldown: 120, phase: 1 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.essence_tide', 100, 2, 3),
      drop('item.salt', 100, 4, 6),
      drop('item.bone_shard', 100, 2, 4),
      coin(100, 150, 200),
    ],
    voice: 'click',
  }),
  make({
    id: 'creature.drowned_captain',
    name: 'the Drowned Captain',
    // The Merrow's master, still on his quarterdeck. He slides with the deck and is thrown off
    // balance at each tip (`openOnTilt`).
    temperament: 'territorial',
    territory: { radius: 160, warnTicks: 60 },
    archetype: 'chaser',
    hp: 1500,
    defense: 20,
    power: 16,
    speed: 135,
    notice: 170,
    lose: 260,
    leash: 300,
    staggerMax: 240,
    bodyW: 20,
    bodyH: 20,
    openOnTilt: true,
    attacks: [
      { attack: 'attack.bone_slash', range: 28, cooldown: 45 },
      { attack: 'attack.boss_slam', range: 44, cooldown: 110 },
    ],
    phases: [{ hpPct: 40, speedPct: 120 }],
    drops: [
      drop('item.sail_canvas', 100, 2, 3),
      drop('item.rope', 100, 3, 4),
      drop('item.bone_shard', 100, 2, 4),
      coin(100, 150, 200),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.razorbeak_queen',
    name: 'the Razorbeak Queen',
    // The stacks' old matriarch. She rides the wind and dives on the gust beats (flags show them).
    temperament: 'territorial',
    territory: { radius: 160, warnTicks: 60 },
    archetype: 'flyer',
    hp: 1650,
    defense: 18,
    power: 24,
    speed: 220,
    notice: 170,
    lose: 260,
    leash: 300,
    staggerMax: 220,
    bodyW: 22,
    bodyH: 16,
    attacks: [
      { attack: 'attack.hawk_dive', range: 110, cooldown: 70 },
      { attack: 'attack.boss_charge', range: 120, cooldown: 140, phase: 1 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.crow_feather', 100, 3, 5),
      drop('item.essence_gale', 100, 2, 3),
      drop('item.bone_shard', 100, 2, 3),
      coin(100, 150, 200),
    ],
    voice: 'screech',
  }),
  make({
    id: 'creature.old_coil',
    name: 'Old Coil',
    // The pass's old tenant: a serpent as long as the Wyrmstair, quick in water. It strikes from the
    // pool with long tells, drags its coils across the cave, and last comes up through the flood.
    temperament: 'territorial',
    territory: { radius: 180, warnTicks: 60 },
    archetype: 'chaser',
    hp: 5000,
    defense: 22,
    power: 13,
    speed: 120,
    notice: 190,
    lose: 280,
    leash: 320,
    staggerMax: 400,
    bodyW: 36,
    bodyH: 24,
    amphibious: { waterSpeedPct: 130 },
    attacks: [
      { attack: 'attack.rock_slam', range: 48, cooldown: 120 },
      { attack: 'attack.boss_slam', range: 56, cooldown: 140, phase: 1 },
      { attack: 'attack.boss_charge', range: 140, cooldown: 160, phase: 2 },
    ],
    phases: [
      { hpPct: 66, speedPct: 110 },
      { hpPct: 33, speedPct: 125 },
    ],
    drops: [
      drop('item.essence_tide', 100, 3, 4),
      drop('item.bone_shard', 100, 3, 5),
      drop('item.salt', 100, 6, 8),
      coin(100, 200, 280),
    ],
    voice: 'rattle',
  }),
];

export const SALTREACH_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

/** A ring of tiles round the boss's home, `r` tiles out. */
const ring = (r: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = -r; i <= r; i++) out.push([i, -r], [i, r]);
  for (let i = -r + 1; i <= r - 1; i++) out.push([-r, i], [r, i]);
  return out;
};

export const SEA_HAGS_CRAB_BOSS: BossDef = {
  id: 'boss.sea_hags_crab',
  creature: 'creature.sea_hags_crab',
  title: 'boss.sea_hags_crab.title',
  dungeon: 'dungeon.tidewell',
  callouts: {
    'attack.pinch': 'callout.sea_hags_crab.pinch',
    'attack.rock_slam': 'callout.sea_hags_crab.slam',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.pinch', wait: 40 },
        { attack: 'attack.pinch', wait: 30 },
        { attack: 'attack.rock_slam', wait: 60 },
      ],
    },
    {
      // The hag's bell rings and the sand under it lifts: a ring of spray round the crab.
      enter: { hpPct: 50 },
      pattern: [
        { attack: 'attack.pinch', wait: 30 },
        { attack: 'attack.boss_charge', wait: 50 },
        { attack: 'attack.rock_slam', wait: 40 },
      ],
      hazards: [{ tiles: ring(3), telegraph: 45, active: 12, period: 170, damage: 45 }],
    },
  ],
};

export const DROWNED_CAPTAIN_BOSS: BossDef = {
  id: 'boss.drowned_captain',
  creature: 'creature.drowned_captain',
  title: 'boss.drowned_captain.title',
  dungeon: 'dungeon.merrow',
  callouts: {
    'attack.bone_slash': 'callout.drowned_captain.slash',
    'attack.boss_slam': 'callout.drowned_captain.slam',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.bone_slash', wait: 36 },
        { attack: 'attack.bone_slash', wait: 30 },
        { attack: 'attack.boss_slam', wait: 60 },
      ],
    },
    {
      // His crew rise round him as the deck gives way under the fight.
      enter: { hpPct: 60 },
      summon: { creature: 'creature.drowned_sailor', count: 2, radius: 3 },
      pattern: [
        { attack: 'attack.bone_slash', wait: 28 },
        { attack: 'attack.boss_slam', wait: 44 },
      ],
    },
  ],
};

export const RAZORBEAK_QUEEN_BOSS: BossDef = {
  id: 'boss.razorbeak_queen',
  creature: 'creature.razorbeak_queen',
  title: 'boss.razorbeak_queen.title',
  dungeon: 'dungeon.stacks',
  callouts: {
    'attack.hawk_dive': 'callout.razorbeak_queen.dive',
    'attack.boss_charge': 'callout.razorbeak_queen.rush',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.hawk_dive', wait: 50 },
        { attack: 'attack.hawk_dive', wait: 40 },
      ],
      // The dive lanes: she stoops down the arena's middle on each gust beat, flags a beat ahead.
      hazards: [
        {
          tiles: [-1, 0, 1].flatMap((x): [number, number][] =>
            [-3, -2, -1, 0, 1, 2, 3].map((y): [number, number] => [x, y]),
          ),
          telegraph: 45,
          active: 12,
          period: 180,
          damage: 30,
        },
      ],
    },
    {
      enter: { hpPct: 50 },
      pattern: [
        { attack: 'attack.hawk_dive', wait: 30 },
        { attack: 'attack.boss_charge', wait: 50 },
      ],
    },
  ],
  // Past the nests unseen: the brood left asleep, the roost's three nests passed on the beats.
  objective: {
    title: 'boss.razorbeak_queen.slipped',
    steps: [
      { id: 'nest_a', requires: [], done: { fixtureOpen: 'fixture.sk_nest_a' } },
      { id: 'nest_b', requires: ['nest_a'], done: { fixtureOpen: 'fixture.sk_nest_b' } },
      { id: 'nest_c', requires: ['nest_b'], done: { fixtureOpen: 'fixture.sk_nest_c' } },
    ],
  },
};

/** The ring of tiles round the arena's middle, which the flood covers in phase 3. */
const FLOOD_RING: [number, number][] = [];
for (let y = -4; y <= 4; y++)
  for (let x = -6; x <= 6; x++)
    if (Math.max(Math.abs(x) - 3, Math.abs(y) - 1) === 3) FLOOD_RING.push([x, y]);

export const OLD_COIL_BOSS: BossDef = {
  id: 'boss.old_coil',
  creature: 'creature.old_coil',
  title: 'boss.old_coil.title',
  dungeon: 'dungeon.wyrmstair',
  callouts: {
    'attack.rock_slam': 'callout.old_coil.strike',
    'attack.boss_slam': 'callout.old_coil.slam',
    'attack.boss_charge': 'callout.old_coil.charge',
  },
  phases: [
    {
      // From the water: long tells, and a column of surge up the middle on a slow beat.
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.rock_slam', wait: 90 },
        { attack: 'attack.rock_slam', wait: 70 },
      ],
      hazards: [
        {
          tiles: [-1, 0, 1].flatMap((x): [number, number][] =>
            [-2, -1, 0, 1, 2].map((y): [number, number] => [x, y]),
          ),
          telegraph: 75,
          active: 14,
          period: 270,
          damage: 16,
        },
      ],
    },
    {
      // The coils are dragged across the cave (the arena's moving walls), and it turns on the room.
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.boss_slam', wait: 60 },
        { attack: 'attack.rock_slam', wait: 50 },
        { attack: 'attack.boss_slam', wait: 55 },
      ],
      hazards: [
        {
          tiles: [-8, -7, -6, 6, 7, 8].flatMap((x): [number, number][] =>
            [-1, 0, 1].map((y): [number, number] => [x, y]),
          ),
          telegraph: 60,
          active: 14,
          period: 210,
          damage: 16,
        },
      ],
    },
    {
      // The cave floods: the ring of water round the middle burns the standing, and it comes up fast.
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.boss_charge', wait: 55 },
        { attack: 'attack.rock_slam', wait: 40 },
      ],
      hazards: [{ tiles: FLOOD_RING, telegraph: 60, active: 20, period: 180, damage: 16 }],
    },
  ],
  // Fed and sung to sleep: the pool filled, then the shanty. The coils stand still as a bridge.
  objective: {
    title: 'boss.old_coil.fed',
    steps: [
      { id: 'fed', requires: [], done: { fixtureOpen: 'fixture.wy_pool' } },
      { id: 'sung', requires: ['fed'], done: { flag: 'flag.feeding_shanty' } },
    ],
  },
};

export const SALTREACH_BOSSES: readonly BossDef[] = [
  SEA_HAGS_CRAB_BOSS,
  DROWNED_CAPTAIN_BOSS,
  RAZORBEAK_QUEEN_BOSS,
  OLD_COIL_BOSS,
];

/** Each boss's spawner in its arena. Back the next in-game day, as Whisperwood's are. */
export const SALTREACH_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.tdw_crab', 'creature.sea_hags_crab', 'boss.sea_hags_crab'],
      ['spawner.mr_captain', 'creature.drowned_captain', 'boss.drowned_captain'],
      ['spawner.sk_queen', 'creature.razorbeak_queen', 'boss.razorbeak_queen'],
      ['spawner.wy_coil', 'creature.old_coil', 'boss.old_coil'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
