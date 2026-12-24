import type { BossDef } from '../../creatures/bosses/types';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';
import { coin, drop, make } from '../../creatures/make';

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
 * - The Slag Golem, in the Forge of Ash's pour (part B2a): cooling slag (`slag`). Hot, it is fast and
 *   turns most of a blow; wet from a Tide hit or a quench tub it charges past, it slows and cracks
 *   and takes full blows, until it dries out or an Ember hit flashes the water off. At half Health it
 *   tips the crucible and two Ember Sprites come out of the run.
 * - The Gatekeeper, in the Highgate (part B2b): the gate's guardian engine. A sweeping arm on a
 *   fixed rhythm; at two thirds its pistons raise the floor in bands; at a third it runs in
 *   overdrive, faster, with vents that scald. The other way: the Master Key, made from the three
 *   control parts at the hall's forge and bench and turned in the keyhole, and it stands down.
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
  make({
    id: 'creature.slag_golem',
    name: 'the Slag Golem',
    temperament: 'hostile',
    archetype: 'charger',
    slag: true,
    hp: 3200,
    defense: 22,
    power: 30,
    speed: 200,
    notice: 170,
    lose: 280,
    leash: 340,
    staggerMax: 320,
    bodyW: 26,
    bodyH: 22,
    attacks: [
      { attack: 'attack.rock_slam', range: 30, cooldown: 55 },
      { attack: 'attack.boss_charge', range: 120, cooldown: 140 },
      { attack: 'attack.boss_slam', range: 44, cooldown: 120 },
    ],
    phases: [{ hpPct: 50, speedPct: 110 }],
    drops: [
      drop('item.deepiron_ore', 100, 3, 5),
      drop('item.fire_opal', 25),
      drop('item.ember_coal', 100, 3, 6),
      drop('item.essence_ember_true', 60, 1, 2),
      coin(100, 70, 110),
    ],
    voice: 'crumble',
  }),
  make({
    id: 'creature.gatekeeper',
    name: 'the Gatekeeper',
    temperament: 'hostile',
    archetype: 'guard',
    // Bolted to the floor of its hall: it turns and reaches, and never leaves its mount.
    tether: 60,
    hp: 3800,
    defense: 30,
    power: 30,
    speed: 140,
    notice: 180,
    lose: 300,
    leash: 340,
    staggerMax: 360,
    bodyW: 28,
    bodyH: 22,
    attacks: [
      { attack: 'attack.gatekeeper_sweep', range: 52, cooldown: 70 },
      { attack: 'attack.engine_ram', range: 90, cooldown: 120 },
      { attack: 'attack.engine_steam', range: 44, cooldown: 110 },
    ],
    phases: [{ hpPct: 33, speedPct: 125 }],
    drops: [
      drop('item.iron_ingot', 100, 4, 6),
      drop('item.brass_fittings', 100, 2, 4),
      drop('item.rivets', 100, 4, 8),
      drop('item.essence_stone_true', 60, 1, 2),
      coin(100, 80, 120),
    ],
    voice: 'rattle',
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

export const SLAG_GOLEM_BOSS: BossDef = {
  id: 'boss.slag_golem',
  creature: 'creature.slag_golem',
  title: 'boss.slag_golem.title',
  dungeon: 'dungeon.forge_of_ash',
  callouts: {
    'attack.boss_charge': 'callout.slag_golem.charge',
    'attack.boss_slam': 'callout.slag_golem.slam',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.rock_slam', wait: 40 },
        { attack: 'attack.boss_charge', wait: 80 },
      ],
    },
    {
      // It tips the crucible: the run spills, and two Ember Sprites come out of it.
      enter: { hpPct: 50 },
      summon: { creature: 'creature.ember_sprite', count: 2, radius: 3 },
      pattern: [
        { attack: 'attack.boss_slam', wait: 50 },
        { attack: 'attack.boss_charge', wait: 70 },
      ],
    },
  ],
};

/** The arena floor's bands the pistons raise, as offsets from the Gatekeeper's place. */
const PISTON_BANDS: [number, number][] = [];
for (const y of [-4, -3, 3, 4]) for (let x = -8; x <= 8; x++) PISTON_BANDS.push([x, y]);
/** The vents round the edge of the floor in overdrive. */
const VENT_RING: [number, number][] = [];
for (let y = -5; y <= 5; y++)
  for (let x = -9; x <= 9; x++)
    if (Math.max(Math.abs(x) - 4, Math.abs(y)) === 5) VENT_RING.push([x, y]);

export const GATEKEEPER_BOSS: BossDef = {
  id: 'boss.gatekeeper',
  creature: 'creature.gatekeeper',
  title: 'boss.gatekeeper.title',
  dungeon: 'dungeon.highgate',
  callouts: {
    'attack.gatekeeper_sweep': 'callout.gatekeeper.sweep',
    'attack.engine_ram': 'callout.gatekeeper.ram',
    'attack.engine_steam': 'callout.gatekeeper.vent',
  },
  phases: [
    {
      // The arm: a wide sweep on a steady beat, then the ram. Step inside the sweep or out of it.
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.gatekeeper_sweep', wait: 60 },
        { attack: 'attack.gatekeeper_sweep', wait: 60 },
        { attack: 'attack.engine_ram', wait: 80 },
      ],
    },
    {
      // The pistons: two bands of floor each side rise and drop on a long tell.
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.gatekeeper_sweep', wait: 55 },
        { attack: 'attack.engine_ram', wait: 70 },
      ],
      hazards: [{ tiles: PISTON_BANDS, telegraph: 60, active: 14, period: 200, damage: 18 }],
    },
    {
      // Overdrive: the beat quickens, and the vents round the floor scald between sweeps.
      enter: { hpPct: 33 },
      pattern: [
        { attack: 'attack.gatekeeper_sweep', wait: 40 },
        { attack: 'attack.engine_steam', wait: 50 },
        { attack: 'attack.engine_ram', wait: 60 },
      ],
      hazards: [
        { tiles: PISTON_BANDS, telegraph: 60, active: 14, period: 200, damage: 18 },
        { tiles: VENT_RING, telegraph: 45, active: 16, period: 150, damage: 16 },
      ],
    },
  ],
  // The Master Key: the three control parts, the blank forged, the key cut, turned in the keyhole.
  objective: {
    title: 'boss.gatekeeper.keyed',
    steps: [
      { id: 'cog', requires: [], done: { item: 'item.hg_cog', qty: 1 } },
      { id: 'cam', requires: [], done: { item: 'item.hg_cam', qty: 1 } },
      { id: 'spring', requires: [], done: { item: 'item.hg_spring', qty: 1 } },
      {
        id: 'blank',
        requires: ['cog', 'cam', 'spring'],
        done: { fixtureOpen: 'fixture.hg_blank_forge' },
      },
      { id: 'cut', requires: ['blank'], done: { fixtureOpen: 'fixture.hg_key_bench' } },
      { id: 'turn', requires: ['cut'], done: { fixtureOpen: 'fixture.hg_keyhole' } },
    ],
  },
};

export const IRONVALE_BOSSES: readonly BossDef[] = [
  FIREDAMP_BOSS,
  CLATTERJAW_BOSS,
  SLAG_GOLEM_BOSS,
  GATEKEEPER_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const IRONVALE_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.nn_firedamp', 'creature.firedamp', 'boss.firedamp'],
      ['spawner.sy_clatterjaw', 'creature.clatterjaw', 'boss.clatterjaw'],
      ['spawner.fa_slag_golem', 'creature.slag_golem', 'boss.slag_golem'],
      ['spawner.hg_gatekeeper', 'creature.gatekeeper', 'boss.gatekeeper'],
    ] as const
  ).map(([kind, creature, boss]) => [
    kind,
    { kind, creature, cap: 1, respawn: 1, radius: 0, daily: true, boss } satisfies SpawnerDef,
  ]),
);
