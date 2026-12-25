import type { TechniqueDef } from './techniques';

/**
 * The rank 75 techniques (POW-M9-10B, design/16 section 5): one for each of the 36 skills, given by
 * that skill's rank 75 Trial. Fifteen are for a fight. The other twenty-one work by themselves, each
 * in the system it belongs to, which asks `mastered` (`sim/combat/knowledge.ts`).
 */

const text = (short: string): { nameKey: string; descKey: string } => ({
  nameKey: `technique.${short}.name`,
  descKey: `technique.${short}.desc`,
});

/** One that works by itself. */
const still = (skill: string, name: string, icon = 'ui.icon_mastery'): TechniqueDef => ({
  id: `technique.${skill}_${name}`,
  skill: `skill.${skill}`,
  band: 75,
  source: 'trial',
  ...text(`${skill}_${name}`),
  icon,
  kind: 'passive',
});

const active = (
  skill: string,
  short: string,
  rest: Omit<
    TechniqueDef,
    'id' | 'skill' | 'band' | 'source' | 'nameKey' | 'descKey' | 'icon' | 'kind'
  >,
): TechniqueDef => ({
  id: `technique.${short}`,
  skill: `skill.${skill}`,
  band: 75,
  source: 'trial',
  ...text(short),
  icon: `ui.icon_${short.slice(short.indexOf('_') + 1)}`,
  kind: 'active',
  ...rest,
});

export const TECHNIQUES_75: readonly TechniqueDef[] = [
  // ---- Fighting and magic ----
  active('blades', 'blades_thousand_cuts', {
    cost: { pool: 'sta', amount: 200 },
    cooldown: 240,
    aim: 'cone',
    attack: 'technique.blades_thousand_cuts',
    requires: { main: 'blades' },
    effects: [{ kind: 'selfStatus', status: 'cutting' }],
  }),
  active('heavy_arms', 'heavy_fault_line', {
    cost: { pool: 'sta', amount: 700 },
    cooldown: 360,
    aim: 'line',
    attack: 'technique.heavy_fault_line',
    requires: { main: 'heavy' },
  }),
  active('polearms', 'polearms_hold_the_line', {
    cost: { pool: 'sta', amount: 350 },
    cooldown: 240,
    aim: 'self',
    requires: { main: 'polearms' },
    effects: [{ kind: 'selfStatus', status: 'planted' }],
  }),
  active('archery', 'archery_arrowfall', {
    cost: { pool: 'sta', amount: 600 },
    cooldown: 450,
    aim: 'circle',
    requires: { main: 'archery' },
    effects: [{ kind: 'arrowfall' }],
  }),
  active('unarmed', 'unarmed_open_hand', {
    cost: { pool: 'sta', amount: 350 },
    cooldown: 150,
    aim: 'target',
    requires: { main: 'unarmed' },
    effects: [{ kind: 'openHand' }],
  }),
  active('shieldcraft', 'shieldcraft_gatehouse', {
    cost: { pool: 'sta', amount: 500 },
    cooldown: 450,
    aim: 'self',
    requires: { off: 'shield' },
    effects: [{ kind: 'gatehouse' }],
  }),
  still('evasion', 'afterimage', 'ui.icon_afterimage'),
  active('ember', 'ember_falling_star', {
    cost: { pool: 'foc', amount: 750 },
    cooldown: 450,
    aim: 'circle',
    tags: ['light'],
    effects: [{ kind: 'fallingStar' }],
  }),
  active('tide', 'tide_spring_tide', {
    cost: { pool: 'foc', amount: 650 },
    cooldown: 360,
    aim: 'circle',
    attack: 'technique.tide_spring_tide',
    tags: ['quench'],
    effects: [{ kind: 'springTide' }],
  }),
  active('gale', 'gale_skystep', {
    cost: { pool: 'foc', amount: 220 },
    cooldown: 240,
    aim: 'self',
    effects: [{ kind: 'skystep' }],
  }),
  active('stone', 'stone_standing_stones', {
    cost: { pool: 'foc', amount: 650 },
    cooldown: 450,
    aim: 'circle',
    effects: [{ kind: 'standingStones' }],
  }),
  active('mending', 'mending_second_breath', {
    cost: { pool: 'foc', amount: 800 },
    cooldown: 1800,
    aim: 'self',
    effects: [{ kind: 'secondBreath' }],
  }),
  active('hexing', 'hexing_borrowed_shadow', {
    cost: { pool: 'foc', amount: 700 },
    cooldown: 1200,
    aim: 'self',
    effects: [{ kind: 'borrowedShadow' }],
  }),
  active('stealth', 'stealth_vanish', {
    cooldown: 60,
    aim: 'self',
    requires: { inFight: true },
    effects: [{ kind: 'vanish' }],
  }),
  active('performance', 'performance_whole_room', {
    cost: { pool: 'foc', amount: 600 },
    cooldown: 900,
    aim: 'self',
    channel: 90,
    effects: [{ kind: 'wholeRoom' }],
  }),
  // ---- Everything else ----
  still('mining', 'deep_ring'),
  still('logging', 'one_stroke'),
  still('foraging', 'second_bloom'),
  still('fishing', 'read_the_water'),
  still('farming', 'long_season'),
  still('husbandry', 'good_name'),
  still('smithing', 'makers_mark'),
  still('woodworking', 'nothing_wasted'),
  still('tailoring', 'lined'),
  still('cooking', 'house_dish'),
  still('alchemy', 'two_in_one'),
  still('enchanting', 'third_rune'),
  still('tinkering', 'spare_hand'),
  still('bartering', 'first_name'),
  still('leadership', 'well_led'),
  still('taming', 'two_at_heel'),
  still('survival', 'nothing_out_there'),
  still('athletics', 'no_ledge_needed'),
  still('cartography', 'lie_of_it'),
  still('deciphering', 'old_hand'),
  still('delving', 'room_sense'),
];

/** The technique of each skill at rank 75. */
export const MASTERY: Readonly<Record<string, TechniqueDef>> = Object.fromEntries(
  TECHNIQUES_75.map((t) => [t.skill, t]),
);
