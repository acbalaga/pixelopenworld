import type { BossDef } from '../../creatures/bosses/types';
import type { CreatureDef, DropDef, SpawnerDef } from '../../creatures/types';
import { LANTERN_ORDER } from '../../world/dungeons/whisperwood';

/**
 * Whisperwood's dungeon bosses (POW-M8-03 part B, regions/02-whisperwood section 8): the Mothwife
 * of the Wending, Mother Gloom of Spinner's Deep, the Canopy Talon of the Hollow Oak, and the
 * Veiled Stag, the regional boss of the Greywater Causeway, with the mirror images it calls. Every
 * body is an existing archetype and every attack an existing one, as for the roster (part A).
 * Health gates and objective steps name fixtures of the dungeons (`world/dungeons/whisperwood`).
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
    tier: 2,
    wander: false,
    ...rest,
    sprite: c.id,
    sounds: { notice: `sfx.${voice}_notice`, die: `sfx.${voice}_die` },
  } as CreatureDef;
}

const LIST: CreatureDef[] = [
  make({
    id: 'creature.mothwife',
    name: 'the Mothwife',
    // A great moth that hides in the Wending's fog and throws sparks of its glow.
    temperament: 'territorial',
    territory: { radius: 140, warnTicks: 60 },
    archetype: 'flyer',
    hp: 1650,
    defense: 14,
    power: 24,
    speed: 200,
    notice: 170,
    lose: 260,
    leash: 300,
    staggerMax: 220,
    bodyW: 24,
    bodyH: 14,
    attacks: [
      { attack: 'attack.wisp_spark', range: 140, cooldown: 60 },
      { attack: 'attack.hawk_dive', range: 70, cooldown: 90 },
    ],
    drops: [
      drop('item.silk_floss', 100, 3, 5),
      drop('item.spark_dust', 100, 2, 3),
      coin(100, 70, 100),
    ],
    voice: 'buzz',
  }),
  make({
    id: 'creature.mother_gloom',
    name: 'Mother Gloom',
    // A spider the size of a cart, fighting from her web roof until her anchor strands go.
    temperament: 'territorial',
    territory: { radius: 140, warnTicks: 60 },
    archetype: 'chaser',
    hp: 1380,
    defense: 16,
    power: 24,
    speed: 150,
    notice: 170,
    lose: 260,
    leash: 300,
    staggerMax: 240,
    bodyW: 28,
    bodyH: 16,
    attacks: [
      { attack: 'attack.spitbloom_seed', range: 140, cooldown: 70 },
      { attack: 'attack.bite', range: 26, cooldown: 40 },
    ],
    drops: [
      drop('item.silk_floss', 100, 4, 6),
      drop('item.nightshade', 100, 1, 2),
      coin(100, 70, 100),
    ],
    voice: 'click',
  }),
  make({
    id: 'creature.canopy_talon',
    name: 'the Canopy Talon',
    // A giant owl in the Hollow Oak's crown: it circles and dives, and lands on its perch posts.
    temperament: 'territorial',
    territory: { radius: 150, warnTicks: 60 },
    archetype: 'flyer',
    hp: 1620,
    defense: 12,
    power: 26,
    speed: 260,
    notice: 180,
    lose: 260,
    leash: 300,
    staggerMax: 200,
    bodyW: 24,
    bodyH: 14,
    attacks: [
      { attack: 'attack.hawk_dive', range: 90, cooldown: 70 },
      { attack: 'attack.peck', range: 22, cooldown: 30 },
    ],
    phases: [{ hpPct: 50, speedPct: 70 }],
    drops: [
      drop('item.crow_feather', 100, 4, 6),
      drop('item.essence_gale', 100, 1, 2),
      coin(100, 70, 100),
    ],
    voice: 'screech',
  }),
  make({
    id: 'creature.veiled_stag',
    name: 'the Veiled Stag',
    // A pale stag the size of a hut, inside the fog. The regional boss: it guards the way to the
    // Sunken Mire and can be calmed instead of fought.
    temperament: 'territorial',
    territory: { radius: 170, warnTicks: 80 },
    archetype: 'charger',
    hp: 5600,
    defense: 18,
    power: 24,
    speed: 220,
    notice: 190,
    lose: 280,
    leash: 320,
    staggerMax: 300,
    bodyW: 30,
    bodyH: 18,
    attacks: [
      { attack: 'attack.bramble_charge', range: 140, cooldown: 100 },
      { attack: 'attack.boss_gore', range: 30, cooldown: 40 },
      { attack: 'attack.boss_slam', range: 44, cooldown: 110, phase: 1 },
    ],
    phases: [{ hpPct: 33, speedPct: 115 }],
    drops: [
      drop('item.hide_rough', 100, 3, 4),
      drop('item.essence_gale', 100, 2, 3),
      drop('item.bone_shard', 100, 2, 4),
      coin(100, 150, 200),
    ],
    voice: 'roar',
  }),
  make({
    id: 'creature.stag_image',
    name: 'Fog Image',
    // One of the Veiled Stag's mirror images: fog in its shape. It breaks on a few blows.
    temperament: 'hostile',
    archetype: 'charger',
    hp: 120,
    defense: 4,
    power: 20,
    speed: 220,
    notice: 190,
    lose: 280,
    leash: 320,
    staggerMax: 30,
    bodyW: 24,
    bodyH: 16,
    attacks: [{ attack: 'attack.boss_charge', range: 120, cooldown: 90 }],
    drops: [],
    voice: 'wisp',
  }),
];

export const WHISPERWOOD_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

/** A ring of tiles round the boss's home, `r` tiles out: the edge of a fog bank closing in. */
const ring = (r: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = -r; i <= r; i++) out.push([i, -r], [i, r]);
  for (let i = -r + 1; i <= r - 1; i++) out.push([-r, i], [r, i]);
  return out;
};
const line = (axis: 'x' | 'y', at: number, half = 5): [number, number][] =>
  Array.from({ length: half * 2 + 1 }, (_v, i) => (axis === 'x' ? [i - half, at] : [at, i - half]));

export const MOTHWIFE_BOSS: BossDef = {
  id: 'boss.mothwife',
  creature: 'creature.mothwife',
  title: 'boss.mothwife.title',
  dungeon: 'dungeon.wending',
  callouts: {
    'attack.wisp_spark': 'callout.mothwife.spark',
    'attack.hawk_dive': 'callout.mothwife.dive',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.wisp_spark', wait: 40 },
        { attack: 'attack.wisp_spark', wait: 30 },
        { attack: 'attack.hawk_dive', wait: 50 },
      ],
    },
    {
      // She calls the Lantern Moths to the player's lights.
      enter: { hpPct: 66 },
      summon: { creature: 'creature.lantern_moth', count: 3, radius: 3 },
      pattern: [
        { attack: 'attack.wisp_spark', wait: 30 },
        { attack: 'attack.hawk_dive', wait: 40 },
      ],
    },
    {
      enter: { hpPct: 33 },
      summon: { creature: 'creature.lantern_moth', count: 3, radius: 3 },
      pattern: [
        { attack: 'attack.wisp_spark', wait: 24 },
        { attack: 'attack.hawk_dive', wait: 34 },
      ],
      // Moth dust settles on a ring round her: step in or out of it.
      hazards: [{ tiles: ring(3), telegraph: 45, active: 12, period: 160, damage: 45 }],
    },
  ],
};

export const MOTHER_GLOOM_BOSS: BossDef = {
  id: 'boss.mother_gloom',
  creature: 'creature.mother_gloom',
  title: 'boss.mother_gloom.title',
  dungeon: 'dungeon.spinners_deep',
  callouts: {
    'attack.spitbloom_seed': 'callout.mother_gloom.spit',
    'attack.bite': 'callout.mother_gloom.bite',
  },
  phases: [
    {
      // On her web roof: Health holds at two thirds until the first anchor strand is cut or burnt.
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.spitbloom_seed', wait: 40 },
        { attack: 'attack.spitbloom_seed', wait: 50 },
      ],
      gate: { holdHpPct: 66, until: 'fixture.sp_anchor_a' },
    },
    {
      // She drops a step and calls her brood. The second anchor holds the rest of her web.
      enter: { hpPct: 66 },
      summon: { creature: 'creature.gloom_spider', count: 2, radius: 3 },
      pattern: [
        { attack: 'attack.spitbloom_seed', wait: 34 },
        { attack: 'attack.bite', wait: 30 },
      ],
      gate: { holdHpPct: 33, until: 'fixture.sp_anchor_b' },
    },
    {
      // Down on the floor, fast and close.
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.bite', wait: 22 },
        { attack: 'attack.spitbloom_seed', wait: 30 },
      ],
      hazards: [
        { tiles: line('y', 0), telegraph: 45, active: 12, period: 150, damage: 40 },
        { tiles: line('x', 0), telegraph: 45, active: 12, period: 150, damage: 40 },
      ],
    },
  ],
};

export const CANOPY_TALON_BOSS: BossDef = {
  id: 'boss.canopy_talon',
  creature: 'creature.canopy_talon',
  title: 'boss.canopy_talon.title',
  dungeon: 'dungeon.hollow_oak',
  callouts: { 'attack.hawk_dive': 'callout.canopy_talon.dive' },
  phases: [
    {
      // It circles and dives, and rests on its perch posts between dives: Health holds at half
      // until a perch post is shot down.
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.hawk_dive', wait: 50 },
        { attack: 'attack.peck', wait: 30 },
      ],
      gate: { holdHpPct: 50, until: 'fixture.ho_perch' },
    },
    {
      // With nowhere to land it fights on the ground, slow (its own phase speed) and weak.
      enter: { hpPct: 50 },
      pattern: [
        { attack: 'attack.peck', wait: 26 },
        { attack: 'attack.hawk_dive', wait: 60 },
      ],
    },
  ],
};

export const VEILED_STAG_BOSS: BossDef = {
  id: 'boss.veiled_stag',
  creature: 'creature.veiled_stag',
  title: 'boss.veiled_stag.title',
  dungeon: 'dungeon.greywater',
  callouts: {
    'attack.bramble_charge': 'callout.veiled_stag.charge',
    'attack.boss_slam': 'callout.veiled_stag.stamp',
  },
  phases: [
    {
      // It charges out of the fog with a long tell.
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.bramble_charge', wait: 50 },
        { attack: 'attack.boss_gore', wait: 30 },
      ],
    },
    {
      // It splits into mirror images. The images break on a few blows; the stag does not.
      enter: { hpPct: 66 },
      summon: { creature: 'creature.stag_image', count: 2, radius: 4 },
      pattern: [
        { attack: 'attack.bramble_charge', wait: 40 },
        { attack: 'attack.boss_gore', wait: 26 },
      ],
    },
    {
      // It calls the fog in: banks roll over the arena's edge and across its middle.
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.bramble_charge', wait: 36 },
        { attack: 'attack.boss_slam', wait: 30 },
      ],
      hazards: [
        { tiles: ring(5), telegraph: 50, active: 14, period: 170, damage: 50 },
        { tiles: line('x', 0, 4), telegraph: 50, active: 14, period: 170, damage: 50 },
      ],
    },
  ],
  objective: {
    title: 'boss.veiled_stag.calmed',
    steps: [
      // The six Warden's Lanterns lit in the song's order: the fog lifts.
      {
        id: 'lanterns',
        requires: [],
        done: { fixtureOpen: `fixture.gc_lantern_${LANTERN_ORDER[LANTERN_ORDER.length - 1]}` },
      },
      // A Fine moss cake in hand.
      { id: 'cake', requires: ['lanterns'], done: { item: 'item.moss_cake', qty: 1, q: 1 } },
      // At its resting stone, Taming 30.
      { id: 'calm', requires: ['cake'], done: { fixtureOpen: 'fixture.gc_stone' } },
    ],
  },
};

export const WHISPERWOOD_BOSSES: readonly BossDef[] = [
  MOTHWIFE_BOSS,
  MOTHER_GLOOM_BOSS,
  CANOPY_TALON_BOSS,
  VEILED_STAG_BOSS,
];

/** Each boss's spawner in its arena. Back the next in-game day, as Dawnmeadow's are. */
export const WHISPERWOOD_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.wd_mothwife', 'creature.mothwife', 'boss.mothwife'],
      ['spawner.sp_gloom', 'creature.mother_gloom', 'boss.mother_gloom'],
      ['spawner.ho_talon', 'creature.canopy_talon', 'boss.canopy_talon'],
      ['spawner.gc_stag', 'creature.veiled_stag', 'boss.veiled_stag'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
