import type { Mod } from '../items/affixes';
import type { TechniqueDef } from './techniques';

/**
 * The 36 capstones (POW-M9-10 part C): one for each skill, with its rank 100 Trial. Every one works by
 * itself, all the time, and none is raw power. `mods` go the way every bonus goes (`sim/mods.ts`); the
 * rest are in `sim/combat/capstones.ts` and in the systems they belong to, which ask `crowned`.
 */
const ROWS: readonly (readonly [skill: string, name: string, mods?: readonly Mod[]])[] = [
  ['blades', 'the_sentence'],
  ['heavy_arms', 'wall_coming_down'],
  ['polearms', 'where_it_will_be'],
  ['archery', 'the_first_word'],
  ['unarmed', 'knock'],
  ['shieldcraft', 'the_gate'],
  ['evasion', 'somewhere_better'],
  ['ember', 'spill'],
  ['tide', 'all_the_way_down'],
  ['gale', 'wind_agreed'],
  ['stone', 'from_family'],
  ['mending', 'started_already'],
  ['hexing', 'signed'],
  ['mining', 'light_stone', [{ stat: 'sweetWindowTicks', add: 3, arg: 'mining' }]],
  ['logging', 'first_light', [{ stat: 'durabilityLossPct', pct: -100, arg: 'logging' }]],
  ['foraging', 'where_to_step', [{ stat: 'glint', add: 1 }]],
  ['fishing', 'it_can_be_done'],
  ['farming', 'the_long_way_round'],
  ['husbandry', 'kettle_on'],
  ['smithing', 'no_doorstops'],
  ['woodworking', 'it_hums', [{ stat: 'arrowSavePct', pct: 25 }]],
  ['tailoring', 'where_the_seams_are', [{ stat: 'dodgeCost', pct: -10 }]],
  ['cooking', 'my_chair', [{ stat: 'fedTicksPct', pct: 25 }]],
  ['alchemy', 'something_else'],
  ['enchanting', 'steady_hands', [{ stat: 'focCostPct', pct: -8 }]],
  ['tinkering', 'what_it_looks_like'],
  ['bartering', 'the_second_time', [{ stat: 'buyPct', pct: -5 }]],
  ['performance', 'the_good_bit', [{ stat: 'songTicksPct', pct: 40 }]],
  ['leadership', 'the_same_number'],
  ['taming', 'what_they_were_like'],
  ['stealth', 'third_step', [{ stat: 'noticedPct', pct: -20 }]],
  [
    'survival',
    'at_home',
    [
      { stat: 'chillProof', add: 1 },
      { stat: 'heatFillPct', pct: -25 },
    ],
  ],
  ['athletics', 'the_record', [{ stat: 'moveSpeed', pct: 5 }]],
  ['cartography', 'one_left'],
  ['deciphering', 'read_again', [{ stat: 'focRegen', pct: 25 }]],
  ['delving', 'going_home', [{ stat: 'fallProof', add: 1 }]],
];

export const TECHNIQUES_100: readonly TechniqueDef[] = ROWS.map(([skill, name, passive]) => {
  const id = `technique.${skill}_${name}`;
  return {
    id,
    skill: `skill.${skill}`,
    band: 100,
    source: 'trial',
    nameKey: `${id}.name`,
    descKey: `${id}.desc`,
    icon: `ui.icon_${name}`,
    kind: 'passive',
    ...(passive ? { passive } : {}),
  };
});

/** Each skill's capstone. */
export const CAPSTONES: Readonly<Record<string, TechniqueDef>> = Object.fromEntries(
  TECHNIQUES_100.map((t) => [t.skill, t]),
);
