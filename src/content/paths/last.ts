import { PATHS_BALANCE as B } from '../balance/paths';
import type { Mod } from '../items/affixes';
import type { DeedDef } from './deeds';

/**
 * The last 28 Paths (POW-M9-10 part C): nine opposite pairs that are shown once they take shape, and five
 * that never are. With them there are 48 standard Paths and 12 hidden. Gifts are small and sideways
 * (design/03: no Path is strictly best), and none touches coin that a save has to account for. Words are in
 * `strings/pathsLast.ts`, numbers in `balance/paths.ts`.
 */
type Requires = {
  skills?: Readonly<Record<string, number>>;
  deeds: Readonly<Record<string, number>>;
  daysSinceReset?: Readonly<Record<string, number>>;
};
type Row = readonly [id: string, requires: Requires, gift: readonly Mod[]];
const L = B.last;

const deed = (name: string, n: number): Record<string, number> => ({ [`deed.${name}`]: n });

/** Two Paths that play opposite, side by side. */
const SHOWN: readonly (readonly [Row, Row])[] = [
  [
    [
      'spellblade',
      { skills: { 'skill.blades': 30 }, deeds: deed('spell_strikes', L.spellStrikes) },
      [{ stat: 'strikeFocus', add: L.strikeFocus }],
    ],
    ['challenger', { deeds: deed('duels_won', L.duels) }, [{ stat: 'staggerPct', pct: 10 }]],
  ],
  [
    [
      'road_cook',
      { skills: { 'skill.cooking': 50 }, deeds: deed('camp_meals', L.campMeals) },
      [
        { stat: 'fedTicksPct', pct: 15 },
        { stat: 'rawFoodPct', pct: 25 },
      ],
    ],
    [
      'deep_roots',
      { skills: { 'skill.farming': 50 }, deeds: deed('harvests', L.harvests) },
      [{ stat: 'restedPct', pct: 50 }],
    ],
  ],
  [
    [
      'beast_warden',
      {
        skills: { 'skill.taming': 50, 'skill.husbandry': 30 },
        deeds: deed('kinds_tamed', L.kindsTamed),
      },
      [{ stat: 'companionPct', pct: 15 }],
    ],
    [
      'lone_road',
      { skills: { 'skill.survival': 50 }, deeds: deed('nights_out', L.nightsOut) },
      [{ stat: 'noticedPct', pct: -15 }],
    ],
  ],
  [
    [
      'merchant_prince',
      { skills: { 'skill.bartering': 75 }, deeds: deed('coin_earned', L.coinEarned) },
      [{ stat: 'purseRegenPct', pct: 200 }],
    ],
    ['open_hand', { deeds: deed('gifts', L.gifts) }, [{ stat: 'friendPct', pct: 25 }]],
  ],
  [
    [
      'royal_surveyor',
      { skills: { 'skill.cartography': 75 }, deeds: deed('blocks_mapped', L.blocks) },
      [{ stat: 'revealBlocks', add: L.revealBlocks }],
    ],
    ['regular', { deeds: deed('good_friends', L.goodFriends) }, [{ stat: 'buyPct', pct: -3 }]],
  ],
  [
    [
      'reader_of_walls',
      { skills: { 'skill.deciphering': 50 }, deeds: deed('tablets', L.tablets) },
      [{ stat: 'focMax', add: L.focus }],
    ],
    [
      'big_voice',
      { skills: { 'skill.performance': 50 }, deeds: deed('songs_played', L.songsPlayed) },
      [{ stat: 'songTicksPct', pct: 25 }],
    ],
  ],
  [
    ['first_in', { deeds: deed('dungeons', L.dungeons) }, [{ stat: 'glint', add: 1 }]],
    ['wayfinder', { deeds: deed('waystones', L.waystones) }, [{ stat: 'ridePct', pct: 8 }]],
  ],
  [
    [
      'still_room',
      { skills: { 'skill.alchemy': 50 }, deeds: deed('brews', L.brews) },
      [{ stat: 'potionPct', pct: 15 }],
    ],
    [
      'powder_hand',
      { skills: { 'skill.tinkering': 30 }, deeds: deed('bombs', L.bombs) },
      [{ stat: 'dodgeCost', pct: -8 }],
    ],
  ],
  [
    ['patient_line', { deeds: deed('fish_kinds', L.fishKinds) }, [{ stat: 'bitePct', pct: -25 }]],
    ['downhill', { deeds: deed('sled_runs', L.sledRuns) }, [{ stat: 'sprintPct', pct: -15 }]],
  ],
];

const HIDDEN: readonly (readonly [Row, Row])[] = [
  [
    [
      'pacifist',
      {
        deeds: deed('quiet_waystones', L.quietWaystones),
        daysSinceReset: deed('quiet_waystones', L.quietDays),
      },
      [{ stat: 'noAggroCreature', add: 1 }],
    ],
    ['red_ledger', { deeds: deed('kills_any', L.kills) }, [{ stat: 'killHp', add: 3 }]],
  ],
  [
    ['often_buried', { deeds: deed('falls', L.falls) }, [{ stat: 'hpMax', add: 10 }]],
    [
      'untouched',
      { deeds: { 'deed.untouched_fights': L.untouched } },
      [{ stat: 'perfectWindow', add: 1 }],
    ],
  ],
  [
    [
      'burnt_pot',
      { deeds: deed('failed_crafts', L.failedCrafts) },
      [{ stat: 'rawFoodPct', pct: 50 }],
    ],
    ['clean_bench', { deeds: deed('masterworks', L.masterworks) }, [{ stat: 'fineScore', add: 2 }]],
  ],
  [
    ['magpie', { deeds: deed('chests', L.chests) }, [{ stat: 'glint', add: 1 }]],
    [
      'second_thoughts',
      { deeds: deed('bought_back', L.boughtBack) },
      [{ stat: 'buyPct', pct: -2 }],
    ],
  ],
  [
    [
      'friend_of_strays',
      { deeds: deed('strays_fed', L.straysFed) },
      [{ stat: 'companionPct', pct: 8 }],
    ],
    ['every_door', { deeds: deed('locked_doors', L.lockedDoors) }, [{ stat: 'moveSpeed', pct: 2 }]],
  ],
];

const pathOf = (hidden: boolean, [id, requires, gift]: Row, other: Row) => ({
  id: `path.${id}`,
  nameKey: `path.${id}.name`,
  titleKey: `path.${id}.title`,
  addressKey: `path.${id}.address`,
  giftKey: `path.${id}.gift`,
  hintKey: `path.${id}.hint`,
  hidden,
  requires,
  gift,
  opposite: `path.${other[0]}`,
});

export const LAST_PATHS = [
  ...SHOWN.flatMap(([a, b]) => [pathOf(false, a, b), pathOf(false, b, a)]),
  ...HIDDEN.flatMap(([a, b]) => [pathOf(true, a, b), pathOf(true, b, a)]),
];

const count = (
  name: string,
  type: string,
  by = 'who',
  is?: Record<string, string | boolean>,
): DeedDef => ({
  id: `deed.${name}`,
  kind: 'count',
  on: { type, by, ...(is ? { is } : {}) },
});
const kinds = (
  name: string,
  type: string,
  field: string,
  by = 'who',
  is?: Record<string, number>,
): DeedDef => ({
  id: `deed.${name}`,
  kind: 'distinct',
  on: { type, by, ...(is ? { is } : {}) },
  field,
});

export const LAST_DEEDS: readonly DeedDef[] = [
  // A blow with a blade just after a spell of yours on the same foe.
  { id: 'deed.spell_strikes', kind: 'watch', watch: 'spellStrike', store: 'count' },
  { id: 'deed.duels_won', kind: 'count', on: { type: 'duelEnded', is: { result: 'player' } } },
  count('camp_meals', 'campMeal'),
  count('harvests', 'harvested'),
  kinds('kinds_tamed', 'tamed', 'kind'),
  count('nights_out', 'sleptOutdoors'),
  { id: 'deed.coin_earned', kind: 'sum', on: { type: 'sold', by: 'who' }, field: 'coin' },
  count('gifts', 'giftGiven'),
  { id: 'deed.blocks_mapped', kind: 'sum', on: { type: 'revealed', by: 'who' }, field: 'blocks' },
  kinds('good_friends', 'heartsUp', 'npc', 'who', { hearts: 3 }),
  count('tablets', 'tabletRead'),
  count('songs_played', 'songPlayed'),
  kinds('dungeons', 'dungeonCleared', 'dungeon'),
  kinds('waystones', 'waystoneAttuned', 'stone'),
  count('brews', 'crafted', 'id', { tag: 'alchemy' }),
  count('bombs', 'bombBroke'),
  kinds('fish_kinds', 'fishLanded', 'item', 'id'),
  count('sled_runs', 'sledRun'),
  {
    id: 'deed.quiet_waystones',
    kind: 'countSinceReset',
    on: { type: 'waystoneAttuned', by: 'who' },
    reset: { type: 'killed', by: 'src' },
  },
  count('kills_any', 'killed', 'src'),
  count('falls', 'died', 'id'),
  // Each wrong mix once: a try costs nothing since POW-M12-15.
  count('failed_crafts', 'craftFailed', 'id', { fresh: true }),
  { id: 'deed.masterworks', kind: 'count', on: { type: 'crafted', by: 'id', is: { quality: 3 } } },
  count('chests', 'chestOpened'),
  count('bought_back', 'boughtBack'),
  count('strays_fed', 'creatureFed'),
  count('locked_doors', 'doorLocked'),
];
