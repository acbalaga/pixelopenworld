import { FS_CLOCK } from '../pois/frostspineTrialSites';
import { GD_CITY_STONES } from '../pois/glassDesertRequestSites';
import type { TrialDef, TrialObjective } from './types';

/**
 * The 36 rank 100 Trials (POW-M9-10 part C): whoever set a skill's rank 75 Trial sets the last one too,
 * once that is passed. Each is the hardest thing its skill has to show, and each still ends. Passing one
 * makes the player a Grandmaster: the skill's capstone (`combat/capstones.ts`), a title and an aura.
 * The words are in `strings/trials.ts`.
 */
interface Row {
  giver: string;
  objective: TrialObjective;
  estMinutes: number;
}

const MIN = 60 * 30;
const only = (weapon: string) => ({ only: { weapon }, untouched: true }) as const;
const school = (element: 'ember' | 'tide' | 'gale' | 'stone' | 'hex') => ({ only: { element } });
/** A Masterwork of one recipe. */
const masterwork = (recipe: string): TrialObjective => ({
  kind: 'craft',
  recipe: `recipe.${recipe}`,
  minQuality: 3,
});
const foes = (creature: string, count: number, rule: object): TrialObjective =>
  ({ kind: 'defeat', creature: `creature.${creature}`, count, ...rule }) as TrialObjective;

const ROWS: Readonly<Record<string, Row>> = {
  blades: {
    giver: 'bram',
    objective: foes('stone_herald', 5, only('blades')),
    estMinutes: 30,
  },
  heavy_arms: {
    giver: 'maud',
    objective: foes('topiary_stag', 4, only('heavy')),
    estMinutes: 30,
  },
  polearms: {
    giver: 'ingrid',
    objective: foes('thunder_elk', 4, only('polearms')),
    estMinutes: 30,
  },
  archery: {
    giver: 'linnet',
    objective: foes('rift_hawk', 5, only('archery')),
    estMinutes: 30,
  },
  unarmed: {
    giver: 'oswin',
    objective: foes('bark_drake', 4, only('unarmed')),
    estMinutes: 30,
  },
  shieldcraft: {
    giver: 'aldous',
    objective: { kind: 'perform', action: 'parry', count: 16, inOneFight: true },
    estMinutes: 30,
  },
  evasion: {
    giver: 'kasper',
    objective: { kind: 'perform', action: 'perfectDodge', count: 12, inOneFight: true },
    estMinutes: 30,
  },
  ember: {
    giver: 'cyprian',
    objective: foes('bark_drake', 5, school('ember')),
    estMinutes: 30,
  },
  tide: {
    giver: 'nerys',
    objective: foes('storm_drake', 4, school('tide')),
    estMinutes: 30,
  },
  gale: {
    giver: 'yrsa',
    objective: foes('spark_swarm', 8, school('gale')),
    estMinutes: 30,
  },
  stone: {
    giver: 'hester',
    objective: foes('gargoyle', 6, school('stone')),
    estMinutes: 30,
  },
  mending: {
    giver: 'bede',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_cleanse',
      count: 12,
      inOneFight: true,
    },
    estMinutes: 30,
  },
  hexing: {
    giver: 'morwen',
    objective: foes('court_herald', 5, { ...school('hex'), untouched: true }),
    estMinutes: 30,
  },
  mining: {
    giver: 'farrow',
    objective: { kind: 'gather', item: 'item.skystone_ore', count: 40 },
    estMinutes: 40,
  },
  logging: {
    giver: 'ambrose',
    objective: { kind: 'gather', item: 'item.crownwood_log', count: 40, phases: ['dawn', 'dusk'] },
    estMinutes: 40,
  },
  foraging: {
    giver: 'posy',
    objective: { kind: 'gather', item: 'item.crown_truffle', count: 10 },
    estMinutes: 30,
  },
  fishing: {
    giver: 'roz',
    objective: { kind: 'gather', item: 'item.fish_cloud_trout', count: 5 },
    estMinutes: 40,
  },
  farming: {
    giver: 'amara',
    objective: { kind: 'harvest', distinct: 16, minQuality: 2 },
    estMinutes: 40,
  },
  husbandry: {
    giver: 'dorte',
    objective: { kind: 'tend', kinds: 8, minHearts: 5 },
    estMinutes: 40,
  },
  smithing: {
    giver: 'leda',
    objective: masterwork('maul_keystone'),
    estMinutes: 40,
  },
  woodworking: {
    giver: 'joss',
    objective: masterwork('bow_horizon'),
    estMinutes: 40,
  },
  tailoring: {
    giver: 'sabeth',
    objective: masterwork('robe_skycloth'),
    estMinutes: 40,
  },
  cooking: {
    giver: 'marlo',
    objective: masterwork('last_banquet'),
    estMinutes: 40,
  },
  alchemy: {
    giver: 'silas',
    objective: masterwork('elixir_sure_hand'),
    estMinutes: 40,
  },
  enchanting: {
    giver: 'senna',
    objective: { kind: 'craft', recipe: 'recipe.enchant_crit_8', minQuality: 2 },
    estMinutes: 40,
  },
  tinkering: {
    giver: 'haddon',
    objective: masterwork('amulet_sapphire'),
    estMinutes: 40,
  },
  bartering: {
    giver: 'oriel',
    objective: { kind: 'perform', action: 'haggle', count: 30 },
    estMinutes: 40,
  },
  performance: {
    giver: 'ivo',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_whole_room',
      count: 6,
      phases: ['dusk', 'night'],
    },
    estMinutes: 30,
  },
  leadership: {
    giver: 'winifred',
    objective: { kind: 'lead', count: 4, foes: 8, members: 3, noneDown: true },
    estMinutes: 40,
  },
  taming: {
    giver: 'roswell',
    objective: { kind: 'tame', conditions: 9 },
    estMinutes: 40,
  },
  stealth: {
    giver: 'lisbet',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.stealth_vanish',
      count: 12,
    },
    estMinutes: 30,
  },
  survival: {
    giver: 'eirik',
    objective: { kind: 'perform', action: 'sleepOutdoors', count: 7 },
    estMinutes: 30,
  },
  athletics: {
    giver: 'sunniva',
    objective: { kind: 'use', fixture: FS_CLOCK, count: 3, withinTicks: 2.5 * MIN },
    estMinutes: 30,
  },
  cartography: {
    giver: 'nils',
    objective: { kind: 'explore', blocks: 2000 },
    estMinutes: 40,
  },
  deciphering: {
    giver: 'idris',
    objective: { kind: 'read', fixtures: [...GD_CITY_STONES], count: 6 },
    estMinutes: 30,
  },
  delving: {
    giver: 'col',
    objective: {
      kind: 'reach',
      room: 'dungeon.bog_court.c5',
      from: 'fixture.bc_mouth',
      withinTicks: 4 * MIN,
    },
    estMinutes: 30,
  },
};

/** The skills, in table order. The Trial and capstone tables have one row for each. */
export const GRANDMASTER_SKILLS: readonly string[] = Object.keys(ROWS).map((n) => `skill.${n}`);

const idOf = (skill: string): string => `trial.${skill}.100`;

/** The Trial defs the table makes. */
export const grandmasterTrialDefs = (): Record<string, TrialDef> =>
  Object.fromEntries(
    Object.entries(ROWS).map(([skill, r]) => [
      idOf(skill),
      {
        id: idOf(skill),
        skill: `skill.${skill}`,
        threshold: 100,
        giver: { npc: `npc.${r.giver}` },
        intro: `${idOf(skill)}.intro`,
        hint: `${idOf(skill)}.hint`,
        objective: r.objective,
        estMinutes: r.estMinutes,
      },
    ]),
  );

/** The rank 100 Trials a person sets: the Trial and the key of the player's button. */
export const grandmasterOffers = (npc: string): { trial: string; button: string }[] =>
  Object.entries(ROWS)
    .filter(([, r]) => `npc.${r.giver}` === npc)
    .map(([skill]) => ({ trial: idOf(skill), button: `dlg.rq.t_${skill}_100` }));
