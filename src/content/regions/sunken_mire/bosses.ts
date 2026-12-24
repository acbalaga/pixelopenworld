import type { BossDef, Hazard } from '../../creatures/bosses/types';
import { coin, drop, make as makeTier4, type Entry } from '../../creatures/make';
import type { CreatureDef, SpawnerDef } from '../../creatures/types';

/**
 * Sunken Mire's dungeon bosses (POW-M9-03 part A, regions/05-sunken-mire section 8), tier 5.
 *
 * - Old Proof, in the Still's boiler room: a copper boiler that walks. Before it strikes it drinks
 *   whatever tap stands open (`drinks`), and spits what it drank. Lime disagrees with it. The other
 *   way: Alchemy 50 brews a sleeper at the bench, and it is poured in at the valve.
 * - The Peat Judge, in the Bog Court: its heavy blow passes sentence (`sentences`), and the mark
 *   bites whoever holds it when its time runs out. A blow sends it back. The other way: three finds
 *   from the court, and Hexing 50 reads the mark from the dock.
 * - The Sexton, in the Quiet Rows: it keeps to its round and turns only at the corners (`treads`).
 *   Stone in front; strike from behind. The other way: Stealth 50, one step behind it to its niche.
 * - The Grey Heron, in the Weir, the region's boss: it strikes where the ripples are (`hears`). Then
 *   it opens the sluice and hears farther, then bad water comes in with things to knock over. The
 *   other way, the Long Quiet: a Fen Eel and a Stillwater draught in its pool, and the small bell.
 */
const make = (c: Entry): CreatureDef => makeTier4({ tier: 5, ...c });

const LIST: CreatureDef[] = [
  make({
    id: 'creature.old_proof',
    name: 'Old Proof',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 150,
    hp: 4600,
    defense: 34,
    power: 30,
    speed: 150,
    notice: 180,
    lose: 300,
    leash: 340,
    staggerMax: 340,
    bodyW: 26,
    bodyH: 20,
    attacks: [
      { attack: 'attack.engine_ram', range: 90, cooldown: 130 },
      { attack: 'attack.engine_steam', range: 44, cooldown: 100 },
    ],
    phases: [{ hpPct: 50, speedPct: 120 }],
    drops: [
      drop('item.bog_iron_ore', 100, 4, 6),
      drop('item.essence_ember_old', 60),
      drop('item.sea_glass', 100, 2, 4),
      coin(100, 100, 150),
    ],
    voice: 'rattle',
  }),
  make({
    id: 'creature.peat_judge',
    name: 'the Peat Judge',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 170,
    sentences: true,
    hp: 4700,
    defense: 28,
    power: 28,
    speed: 160,
    notice: 180,
    lose: 300,
    leash: 340,
    staggerMax: 320,
    bodyW: 22,
    bodyH: 18,
    attacks: [
      { attack: 'attack.judge_sentence', range: 60, cooldown: 90 },
      { attack: 'attack.creature_swipe', range: 24, cooldown: 50 },
    ],
    phases: [{ hpPct: 50, speedPct: 115 }],
    drops: [
      drop('item.peat_brick', 100, 4, 7),
      drop('item.essence_tide_old', 60),
      drop('item.jet', 40),
      coin(100, 100, 150),
    ],
    voice: 'crumble',
  }),
  make({
    id: 'creature.sexton',
    name: 'the Sexton',
    temperament: 'hostile',
    archetype: 'chaser',
    treads: true,
    hp: 3600,
    defense: 40,
    power: 34,
    speed: 170,
    notice: 150,
    lose: 260,
    leash: 600,
    staggerMax: 400,
    bodyW: 20,
    bodyH: 16,
    attacks: [
      { attack: 'attack.sexton_spade', range: 42, cooldown: 60 },
      { attack: 'attack.boss_slam', range: 40, cooldown: 150 },
    ],
    phases: [
      { hpPct: 66, speedPct: 100 },
      { hpPct: 33, speedPct: 100 },
    ],
    drops: [
      drop('item.bog_iron_ore', 100, 4, 6),
      drop('item.essence_stone_old', 60),
      drop('item.brass_fittings', 60, 1, 3),
      coin(100, 100, 150),
    ],
    voice: 'crumble',
  }),
  make({
    id: 'creature.grey_heron',
    name: 'the Grey Heron',
    temperament: 'hostile',
    archetype: 'guard',
    tether: 200,
    hp: 9000,
    defense: 30,
    power: 30,
    speed: 180,
    notice: 220,
    lose: 340,
    leash: 380,
    staggerMax: 400,
    bodyW: 24,
    bodyH: 18,
    attacks: [
      { attack: 'attack.heron_spear', range: 104, cooldown: 80 },
      { attack: 'attack.heron_wings', range: 46, cooldown: 120 },
    ],
    phases: [{ hpPct: 33, speedPct: 120 }],
    drops: [
      drop('item.crow_feather', 100, 6, 10),
      drop('item.essence_tide_old', 100, 1, 2),
      drop('item.essence_gale_old', 60),
      drop('item.amber', 60),
      coin(100, 140, 200),
    ],
    voice: 'screech',
  }),
];

export const MIRE_BOSS_CREATURES: Readonly<Record<string, CreatureDef>> = Object.fromEntries(
  LIST.map((c) => [c.id, c]),
);

/** What its three taps do to it, and to what it does next. */
const DRINKS = [
  { tap: 'fixture.st_tap_lime', attack: 'attack.proof_lime', hurtPct: 6 },
  { tap: 'fixture.st_tap_salt', attack: 'attack.proof_brine', hurtPct: 2 },
  { tap: 'fixture.st_tap_spirit', attack: 'attack.proof_fire', hurtPct: 0 },
] as const;

export const OLD_PROOF_BOSS: BossDef = {
  id: 'boss.old_proof',
  creature: 'creature.old_proof',
  title: 'boss.old_proof.title',
  dungeon: 'dungeon.the_still',
  drinks: DRINKS,
  callouts: {
    'attack.proof_brine': 'callout.old_proof.brine',
    'attack.proof_lime': 'callout.old_proof.lime',
    'attack.proof_fire': 'callout.old_proof.fire',
    'attack.engine_steam': 'callout.old_proof.steam',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.engine_ram', wait: 70 },
        { attack: 'attack.engine_steam', wait: 60 },
      ],
    },
    {
      // Its seams go: what leaked out of them gets up.
      enter: { hpPct: 50 },
      summon: { creature: 'creature.vat_slime', count: 3, radius: 3 },
      pattern: [
        { attack: 'attack.engine_steam', wait: 45 },
        { attack: 'attack.engine_ram', wait: 55 },
        { attack: 'attack.proof_fire', wait: 60 },
      ],
    },
  ],
  objective: {
    title: 'boss.old_proof.asleep',
    steps: [
      { id: 'brew', requires: [], done: { fixtureOpen: 'fixture.st_bench' } },
      { id: 'pour', requires: ['brew'], done: { fixtureOpen: 'fixture.st_sleeper' } },
    ],
  },
};

export const PEAT_JUDGE_BOSS: BossDef = {
  id: 'boss.peat_judge',
  creature: 'creature.peat_judge',
  title: 'boss.peat_judge.title',
  dungeon: 'dungeon.bog_court',
  callouts: {
    'attack.judge_sentence': 'callout.peat_judge.sentence',
    'attack.judge_order': 'callout.peat_judge.order',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.judge_sentence', wait: 80 },
        { attack: 'attack.creature_swipe', wait: 45 },
        { attack: 'attack.creature_swipe', wait: 45 },
      ],
    },
    {
      // It calls the bailiffs in: two more hands the mark can go to.
      enter: { hpPct: 50 },
      summon: { creature: 'creature.peatman', count: 2, radius: 4 },
      pattern: [
        { attack: 'attack.judge_sentence', wait: 65 },
        { attack: 'attack.judge_order', wait: 60 },
        { attack: 'attack.creature_swipe', wait: 40 },
      ],
    },
  ],
  objective: {
    title: 'boss.peat_judge.pleaded',
    steps: [
      { id: 'writ', requires: [], done: { item: 'item.court_writ', qty: 1 } },
      { id: 'seal', requires: [], done: { item: 'item.court_seal', qty: 1 } },
      { id: 'glove', requires: [], done: { item: 'item.court_glove', qty: 1 } },
      {
        id: 'plead',
        requires: ['writ', 'seal', 'glove'],
        done: { fixtureOpen: 'fixture.bc_dock' },
      },
    ],
  },
};

export const SEXTON_BOSS: BossDef = {
  id: 'boss.sexton',
  creature: 'creature.sexton',
  title: 'boss.sexton.title',
  dungeon: 'dungeon.quiet_rows',
  callouts: { 'attack.sexton_spade': 'callout.sexton.spade' },
  phases: [
    // No pattern: it strikes what is ahead of it on its round, faster with each phase.
    { enter: { hpPct: 100 }, pattern: [] },
    { enter: { hpPct: 66 }, pattern: [] },
    {
      enter: { hpPct: 33 },
      summon: { creature: 'creature.row_sentry', count: 2, radius: 3 },
      pattern: [],
    },
  ],
  objective: {
    title: 'boss.sexton.laid_down',
    steps: [{ id: 'follow', requires: [], done: { flag: 'followed:creature.sexton' } }],
  },
};

/** Where bad water comes in, in patches that a careful eye can stand between. */
const patches = (at: readonly (readonly [number, number])[]): [number, number][] =>
  at.flatMap(([x, y]) =>
    [0, 1, 2].flatMap((dy) => [0, 1, 2].map((dx): [number, number] => [x + dx, y + dy])),
  );
const BAD_A: Hazard = {
  tiles: patches([
    [-9, -4],
    [-3, -5],
    [4, -4],
    [-6, 2],
    [1, 3],
    [7, 1],
  ]),
  telegraph: 60,
  active: 40,
  period: 220,
  damage: 16,
};

export const GREY_HERON_BOSS: BossDef = {
  id: 'boss.grey_heron',
  creature: 'creature.grey_heron',
  title: 'boss.grey_heron.title',
  dungeon: 'dungeon.the_weir',
  hears: { px: [110, 170, 240] },
  callouts: {
    'attack.heron_spear': 'callout.grey_heron.spear',
    'attack.heron_wings': 'callout.grey_heron.wings',
    'attack.heron_stride': 'callout.grey_heron.stride',
  },
  phases: [
    {
      enter: { hpPct: 100 },
      pattern: [
        { attack: 'attack.heron_spear', wait: 70 },
        { attack: 'attack.heron_spear', wait: 60 },
        { attack: 'attack.heron_wings', wait: 70 },
      ],
    },
    {
      // It opens the sluice: ripples carry farther, and it goes to them.
      enter: { hpPct: 66 },
      pattern: [
        { attack: 'attack.heron_stride', wait: 70 },
        { attack: 'attack.heron_spear', wait: 55 },
        { attack: 'attack.heron_wings', wait: 60 },
      ],
    },
    {
      // Bad water comes in.
      enter: { hpPct: 33 },
      summon: { creature: 'creature.blackleech', count: 2, radius: 5 },
      pattern: [
        { attack: 'attack.heron_spear', wait: 45 },
        { attack: 'attack.heron_stride', wait: 60 },
        { attack: 'attack.heron_wings', wait: 50 },
      ],
      hazards: [BAD_A],
    },
  ],
  objective: {
    title: 'boss.grey_heron.asleep',
    steps: [
      { id: 'feed', requires: [], done: { fixtureOpen: 'fixture.wr_pool' } },
      { id: 'ring', requires: ['feed'], done: { fixtureOpen: 'fixture.wr_bell' } },
    ],
  },
};

export const MIRE_BOSSES: readonly BossDef[] = [
  OLD_PROOF_BOSS,
  PEAT_JUDGE_BOSS,
  SEXTON_BOSS,
  GREY_HERON_BOSS,
];

/** Each boss's spawner in its arena, back the next in-game day. */
export const MIRE_BOSS_SPAWNERS: Readonly<Record<string, SpawnerDef>> = Object.fromEntries(
  (
    [
      ['spawner.st_old_proof', 'creature.old_proof', 'boss.old_proof'],
      ['spawner.bc_peat_judge', 'creature.peat_judge', 'boss.peat_judge'],
      ['spawner.qr_sexton', 'creature.sexton', 'boss.sexton', 'round.sexton'],
      ['spawner.wr_grey_heron', 'creature.grey_heron', 'boss.grey_heron'],
    ] as const
  ).map(([kind, creature, boss, round]) => [
    kind,
    {
      kind,
      creature,
      cap: 1,
      respawn: 1,
      radius: 0,
      daily: true,
      boss,
      ...(round ? { round } : {}),
    } satisfies SpawnerDef,
  ]),
);
