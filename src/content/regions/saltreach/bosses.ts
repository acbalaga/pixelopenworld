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

export const SALTREACH_BOSSES: readonly BossDef[] = [SEA_HAGS_CRAB_BOSS, DROWNED_CAPTAIN_BOSS];

/** Each boss's spawner in its arena. Back the next in-game day, as Whisperwood's are. */
export const SALTREACH_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.tdw_crab', 'creature.sea_hags_crab', 'boss.sea_hags_crab'],
      ['spawner.mr_captain', 'creature.drowned_captain', 'boss.drowned_captain'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
