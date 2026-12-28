import { formFlag } from '../forms';
import { FORM_DIAL, FORM_HOWL, FORM_LAMP, FORM_POOL, FORM_SITTER } from '../pois/formSites';
import type { SingularDef } from './types';

/**
 * The hidden quests that end in a new shape (POW-M10-09). None is posted, hinted or marked, and none can
 * be missed: every hour and every kind of weather comes round again.
 */
const NIGHT = { phase: ['dusk', 'night'] } as const;
const night = { phase: [...NIGHT.phase] };

export const FORM_SINGULARS: SingularDef[] = [
  {
    id: 'singular.still_pool',
    region: 'sunken_mire',
    estMinutes: 30,
    // A round pool that the rain leaves alone, looked into on three wet days.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FORM_POOL,
      when: [{ weather: ['rain', 'storm'] }],
      count: { n: 3, by: 'day' },
    },
    steps: [
      { id: 'sleep', on: 'slept', when: [{ near: { fixture: FORM_POOL, px: 240 } }] },
      {
        id: 'under',
        on: 'fixtureUsed',
        subject: FORM_POOL,
        when: [night, { skill: { id: 'skill.athletics', atLeast: 40 } }],
      },
    ],
    reward: [{ setFlag: formFlag('tide') }, { xp: { skill: 'skill.athletics', amount: 600 } }],
  },
  {
    id: 'singular.howl_stone',
    region: 'frostspine',
    estMinutes: 30,
    // Raw meat left by a scratched stone, three nights running. It is always gone.
    trigger: {
      id: 'trigger',
      on: 'itemDropped',
      subject: 'item.raw_meat',
      when: [{ near: { fixture: FORM_HOWL, px: 48 } }, night],
      count: { n: 3, by: 'day', consecutive: true },
      takes: true,
    },
    steps: [
      { id: 'sleep', on: 'slept', when: [{ near: { fixture: FORM_HOWL, px: 240 } }] },
      {
        id: 'answer',
        on: 'fixtureUsed',
        subject: FORM_HOWL,
        when: [
          night,
          { weather: ['snow', 'blizzard'] },
          { skill: { id: 'skill.survival', atLeast: 40 } },
        ],
      },
    ],
    reward: [{ setFlag: formFlag('wolf') }, { xp: { skill: 'skill.survival', amount: 700 } }],
  },
  {
    id: 'singular.stone_sitter',
    region: 'frostspine',
    estMinutes: 30,
    // A figure sitting in the snow. Sat with, at dawn, five days running.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FORM_SITTER,
      when: [{ phase: ['dawn'] }],
      count: { n: 5, by: 'day', consecutive: true },
    },
    steps: [
      {
        id: 'snow',
        on: 'fixtureUsed',
        subject: FORM_SITTER,
        when: [{ weather: ['snow', 'blizzard'] }, night],
      },
      {
        id: 'still',
        on: 'fixtureUsed',
        subject: FORM_SITTER,
        when: [{ phase: ['dawn'] }, { skill: { id: 'skill.delving', atLeast: 40 } }],
      },
    ],
    reward: [{ setFlag: formFlag('stone') }, { xp: { skill: 'skill.delving', amount: 700 } }],
  },
  {
    id: 'singular.lone_lamp',
    region: 'glass_desert',
    estMinutes: 30,
    // A lamp post with no road, lit at dusk on three different days.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FORM_LAMP,
      when: [{ phase: ['dusk'] }],
      count: { n: 3, by: 'day' },
    },
    steps: [
      { id: 'out', on: 'fixtureUsed', subject: FORM_LAMP, when: [{ phase: ['dawn'] }] },
      { id: 'other', on: 'lanternHung', when: [{ near: { fixture: FORM_LAMP, px: 160 } }, night] },
    ],
    reward: [{ setFlag: formFlag('wisp') }, { xp: { skill: 'skill.survival', amount: 800 } }],
  },
  {
    id: 'singular.wrong_hour',
    region: 'crown',
    estMinutes: 30,
    // A sundial whose shadow is never where it should be, read by day on three different days.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FORM_DIAL,
      when: [{ phase: ['day'] }],
      count: { n: 3, by: 'day' },
    },
    steps: [
      { id: 'dusk', on: 'fixtureUsed', subject: FORM_DIAL, when: [{ phase: ['dusk'] }] },
      {
        id: 'night',
        on: 'fixtureUsed',
        subject: FORM_DIAL,
        when: [{ phase: ['night'] }, { skill: { id: 'skill.stealth', atLeast: 40 } }],
      },
    ],
    reward: [{ setFlag: formFlag('shade') }, { xp: { skill: 'skill.stealth', amount: 900 } }],
  },
];
