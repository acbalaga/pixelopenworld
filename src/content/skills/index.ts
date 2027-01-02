import { FARMING } from '../balance/farming';
import { HUSBANDRY } from '../balance/husbandry';
import { TAMING } from '../balance/taming';
import { authoredTrialDefs } from './dawnmeadowTrials';
import { crownTrialDefs } from './crownTrials';
import { grandmasterTrialDefs } from './grandmasterTrials';
import { glassDesertTrialDefs } from './glassDesertTrials';
import { frostspineTrialDefs } from './frostspineTrials';
import { ironvaleTrialDefs } from './ironvaleTrials';
import { saltreachTrialDefs } from './saltreachTrials';
import { sunkenMireTrialDefs } from './sunkenMireTrials';
import { whisperwoodTrialDefs } from './whisperwoodTrials';
import { MAP_BALANCE } from '../balance/map';
import { SKILLS_BALANCE } from '../balance/skills';
import { MINES_BALANCE } from '../balance/mines';
import type { SkillDef, TrialDef } from './types';

export type { SkillDef, TrialDef, XpSource, XpEvent, SkillFamily } from './types';

const DELVING = SKILLS_BALANCE.delving;

const damage = (tag: string): SkillDef['sources'] => [
  { on: 'damage', tag, base: 10, firstTime: 100 },
];

/**
 * All 36 skills (design/03, design/11), in table order: families in design/03 order, skills in
 * table order within a family. The sim never counts them: anything here, or added with
 * {@link registerSkill}, is a skill. Every skill gets points, a pool contribution by its family,
 * a place on the HUD and the Trial gate with no code change. A skill with no `sources` yet is
 * listed in {@link PENDING_SKILLS}.
 */
export const SKILLS: Record<string, SkillDef> = Object.fromEntries(
  (
    [
      // Arms.
      {
        id: 'skill.blades',
        name: 'Blades',
        family: 'arms',
        weapon: 'blades',
        sources: damage('blades'),
      },
      {
        id: 'skill.heavy_arms',
        name: 'Heavy Arms',
        family: 'arms',
        weapon: 'heavy',
        sources: damage('heavy'),
      },
      {
        id: 'skill.polearms',
        name: 'Polearms',
        family: 'arms',
        weapon: 'polearms',
        sources: damage('polearms'),
      },
      {
        id: 'skill.archery',
        name: 'Archery',
        family: 'arms',
        weapon: 'archery',
        sources: damage('archery'),
      },
      {
        id: 'skill.unarmed',
        name: 'Unarmed',
        family: 'arms',
        weapon: 'unarmed',
        sources: damage('unarmed'),
      },
      {
        id: 'skill.shieldcraft',
        name: 'Shieldcraft',
        family: 'arms',
        // A parry pays more than a block. Both scale with the tier of whoever swung.
        sources: [
          { on: 'block', base: 10 },
          { on: 'parry', base: 30 },
        ],
      },
      {
        id: 'skill.evasion',
        name: 'Evasion',
        family: 'arms',
        sources: [{ on: 'dodge', base: 20 }],
      },
      // Magic.
      { id: 'skill.ember', name: 'Ember', family: 'magic', sources: damage('ember') },
      { id: 'skill.tide', name: 'Tide', family: 'magic', sources: damage('tide') },
      { id: 'skill.gale', name: 'Gale', family: 'magic', sources: damage('gale') },
      { id: 'skill.stone', name: 'Stone', family: 'magic', sources: damage('stone') },
      {
        id: 'skill.mending',
        name: 'Mending',
        family: 'magic',
        // Health restored by a Mending technique pays.
        sources: [{ on: 'heal', base: 10, firstTime: 100, scaled: false }],
      },
      {
        id: 'skill.hexing',
        name: 'Hexing',
        family: 'magic',
        // Hexing something pays, and the first time pays a lump. Spells arrive in M3-13.
        sources: [
          { on: 'statusApplied', tag: 'hexed', base: 10, firstTime: 100 },
          ...damage('hexing'),
        ],
      },
      // Gathering.
      {
        id: 'skill.mining',
        name: 'Mining',
        family: 'gathering',
        sources: [{ on: 'gather', tag: 'mining', base: 45, firstTime: 100 }],
      },
      {
        id: 'skill.logging',
        name: 'Logging',
        family: 'gathering',
        sources: [{ on: 'gather', tag: 'logging', base: 45, firstTime: 100 }],
      },
      {
        id: 'skill.foraging',
        name: 'Foraging',
        family: 'gathering',
        sources: [{ on: 'gather', tag: 'foraging', base: 150, firstTime: 150 }],
      },
      {
        id: 'skill.fishing',
        name: 'Fishing',
        family: 'gathering',
        sources: [{ on: 'gather', tag: 'fishing', base: 150, firstTime: 150 }],
      },
      {
        id: 'skill.farming',
        name: 'Farming',
        family: 'gathering',
        // Paid by the days a crop stood in the ground, so a slow crop teaches as much as a quick one.
        sources: [
          {
            on: 'harvest',
            base: FARMING.xp.base,
            firstTime: FARMING.xp.firstTime,
            topTier: FARMING.topTier,
          },
        ],
      },
      {
        id: 'skill.husbandry',
        name: 'Husbandry',
        family: 'gathering',
        sources: [
          {
            on: 'tend',
            base: HUSBANDRY.xp.base,
            scaled: false,
            firstTime: HUSBANDRY.xp.firstTime,
          },
        ],
      },
      // Crafting.
      {
        id: 'skill.smithing',
        name: 'Smithing',
        family: 'crafting',
        sources: [
          { on: 'craft', tag: 'smithing', base: 60, firstTime: 100 },
          { on: 'repair', base: 25 },
        ],
      },
      {
        id: 'skill.woodworking',
        name: 'Woodworking',
        family: 'crafting',
        sources: [{ on: 'craft', tag: 'woodworking', base: 60, firstTime: 100 }],
      },
      {
        id: 'skill.tailoring',
        name: 'Tailoring',
        family: 'crafting',
        sources: [{ on: 'craft', tag: 'tailoring', base: 60, firstTime: 100 }],
      },
      {
        id: 'skill.cooking',
        name: 'Cooking',
        family: 'crafting',
        sources: [{ on: 'craft', tag: 'cooking', base: 170, firstTime: 150 }],
      },
      {
        id: 'skill.alchemy',
        name: 'Alchemy',
        family: 'crafting',
        sources: [{ on: 'craft', tag: 'alchemy', base: 60, firstTime: 100 }],
      },
      {
        id: 'skill.enchanting',
        name: 'Enchanting',
        family: 'crafting',
        sources: [{ on: 'craft', tag: 'enchanting', base: 60, firstTime: 100 }],
      },
      {
        id: 'skill.tinkering',
        name: 'Tinkering',
        family: 'crafting',
        sources: [
          { on: 'craft', tag: 'tinkering', base: 60, firstTime: 100 },
          { on: 'breakdown', base: 25 },
        ],
      },
      // Social.
      {
        id: 'skill.bartering',
        name: 'Bartering',
        family: 'social',
        // Winning a haggle pays most, and the first win at each shop a lump. Every sale pays a little.
        sources: [
          { on: 'haggle', base: 40, firstTime: 60, scaled: false },
          { on: 'sale', base: 3, scaled: false },
        ],
      },
      {
        id: 'skill.performance',
        name: 'Performance',
        family: 'social',
        // A finished song pays, and the first of each song a lump.
        sources: [{ on: 'perform', base: 30, firstTime: 80, scaled: false }],
      },
      {
        id: 'skill.leadership',
        name: 'Leadership',
        family: 'social',
        // Each creature brought down with a party at your side, and the first of each kind a lump.
        sources: [{ on: 'lead', base: 60, firstTime: 100 }],
      },
      {
        id: 'skill.taming',
        name: 'Taming',
        family: 'social',
        sources: [
          { on: 'tame', base: TAMING.xp.base, scaled: false, firstTime: TAMING.xp.firstTime },
        ],
      },
      {
        id: 'skill.stealth',
        name: 'Stealth',
        family: 'social',
        // Passing a creature unnoticed pays, and the first of each kind a lump.
        sources: [{ on: 'sneak', base: 40, firstTime: 60 }],
      },
      // Exploration.
      {
        id: 'skill.cartography',
        name: 'Cartography',
        family: 'exploration',
        // One block of map uncovered for the first time (M4-06).
        sources: [{ on: 'reveal', base: MAP_BALANCE.xpPerBlock, scaled: false }],
      },
      {
        id: 'skill.survival',
        name: 'Survival',
        family: 'exploration',
        sources: [
          { on: 'outdoorsNight', base: SKILLS_BALANCE.survival.nightXpPerHour, scaled: false },
          { on: 'camp', base: SKILLS_BALANCE.survival.campXpPerMinute, scaled: false },
          { on: 'sleepOutdoors', base: SKILLS_BALANCE.survival.sleepOutdoorsXp, scaled: false },
          { on: 'eatRaw', base: 8, scaled: false },
        ],
      },
      {
        id: 'skill.athletics',
        name: 'Athletics',
        family: 'exploration',
        sources: [{ on: 'sprint', base: 3, scaled: false }],
      },
      {
        id: 'skill.deciphering',
        name: 'Deciphering',
        family: 'exploration',
        // A tablet pays once for each placement and each band of the reader's points, so reaching
        // a new band makes every tablet pay again once (POW-M4-23E). A manual pays once.
        sources: [
          {
            on: 'tabletRead',
            base: 0,
            scaled: false,
            firstTime: SKILLS_BALANCE.deciphering.tabletXp,
          },
          {
            on: 'manualRead',
            base: 0,
            scaled: false,
            firstTime: SKILLS_BALANCE.deciphering.manualXp,
          },
        ],
      },
      {
        id: 'skill.delving',
        name: 'Delving',
        family: 'exploration',
        // First entry of a dungeon room or a shaft room, a block puzzle solved, a dungeon cleared.
        // Each pays once, and once more for every ten points the delver has gained since.
        sources: (
          [
            ['delveRoom', DELVING.roomXp],
            ['delveShaft', MINES_BALANCE.shaftRoomXp],
            ['delveBlock', DELVING.blockXp],
            ['delveClear', DELVING.clearXp],
          ] as const
        ).map(([on, firstTime]) => ({
          on,
          base: 0,
          scaled: false,
          firstTime,
          againEvery: DELVING.bandSize,
        })),
      },
    ] satisfies SkillDef[]
  ).map((d) => [d.id, d]),
);

/**
 * Skills with no XP source yet. Leadership was the last (POW-M9-08), so the list is empty until a
 * new skill waits for its system. Never wire XP to a skill listed here. A test checks that every skill not listed earns XP.
 */
export const PENDING_SKILLS: string[] = [];

/**
 * Trials (design/03). Six rank 15 Trials are authored on the slice map. The rest of rank 15 and
 * rank 30 come with Hearthford in M4-12. Text is in `content/strings/skills.ts`.
 */
export const TRIALS: Record<string, TrialDef> = {
  'trial.blades.15': {
    id: 'trial.blades.15',
    skill: 'skill.blades',
    threshold: 15,
    giver: { npc: 'npc.guard' },
    intro: 'trial.blades.15.intro',
    hint: 'trial.blades.15.hint',
    objective: {
      kind: 'defeat',
      creature: 'creature.mossling',
      count: 3,
      inARow: true,
      untouched: true,
      only: { weapon: 'blades' },
    },
    estMinutes: 4,
  },
  'trial.polearms.15': {
    id: 'trial.polearms.15',
    skill: 'skill.polearms',
    threshold: 15,
    giver: { npc: 'npc.guard' },
    intro: 'trial.polearms.15.intro',
    hint: 'trial.polearms.15.hint',
    objective: {
      kind: 'defeat',
      creature: 'creature.bramble_boar',
      count: 2,
      only: { weapon: 'polearms' },
    },
    estMinutes: 6,
  },
  'trial.evasion.15': {
    id: 'trial.evasion.15',
    skill: 'skill.evasion',
    threshold: 15,
    giver: { npc: 'npc.guard' },
    intro: 'trial.evasion.15.intro',
    hint: 'trial.evasion.15.hint',
    objective: { kind: 'perform', action: 'perfectDodge', count: 5, inOneFight: true },
    estMinutes: 5,
  },
  'trial.ember.15': {
    id: 'trial.ember.15',
    skill: 'skill.ember',
    threshold: 15,
    giver: { npc: 'npc.scholar' },
    intro: 'trial.ember.15.intro',
    hint: 'trial.ember.15.hint',
    objective: {
      kind: 'defeat',
      creature: 'creature.spitbloom',
      count: 3,
      only: { element: 'ember' },
    },
    estMinutes: 5,
  },
  'trial.cooking.15': {
    id: 'trial.cooking.15',
    skill: 'skill.cooking',
    threshold: 15,
    giver: { npc: 'npc.cook' },
    intro: 'trial.cooking.15.intro',
    hint: 'trial.cooking.15.hint',
    objective: { kind: 'deliver', item: 'item.hearty_stew', qty: 1, minQuality: 1, to: 'npc.cook' },
    estMinutes: 6,
  },
  'trial.foraging.15': {
    id: 'trial.foraging.15',
    skill: 'skill.foraging',
    threshold: 15,
    giver: { npc: 'npc.cook' },
    intro: 'trial.foraging.15.intro',
    hint: 'trial.foraging.15.hint',
    objective: { kind: 'gather', item: 'item.sunwort', count: 1, phases: ['dawn', 'dusk'] },
    estMinutes: 3,
  },
};

// Dawnmeadow's rank 15 Trials for the skills the first map did not test (M4-12).
Object.assign(TRIALS, authoredTrialDefs());
// Whisperwood's rank 30 and rank 50 Trials (POW-M8-03C).
Object.assign(TRIALS, whisperwoodTrialDefs());
// Saltreach's rank 30 and rank 50 Trials (POW-M8-06 part C1).
Object.assign(TRIALS, saltreachTrialDefs());
// Ironvale's rank 30 and rank 50 Trials (POW-M8-08 part C1).
Object.assign(TRIALS, ironvaleTrialDefs());
// Sunken Mire's rank 75 Trials (POW-M9-03 part B).
Object.assign(TRIALS, sunkenMireTrialDefs());
// Frostspine's (POW-M9-05 part B).
Object.assign(TRIALS, frostspineTrialDefs());
// The Glass Desert's (POW-M9-07 part B).
Object.assign(TRIALS, glassDesertTrialDefs());
// The Crown's: rank 75 for the last six skills (POW-M9-08).
Object.assign(TRIALS, crownTrialDefs());
// The last Trial of every skill (POW-M9-10 part C).
Object.assign(TRIALS, grandmasterTrialDefs());

/** Adds or replaces a skill. For content that loads later, and for tests. */
export function registerSkill(def: SkillDef): void {
  SKILLS[def.id] = def;
}

/** Removes a skill. For tests. */
export function unregisterSkill(id: string): void {
  delete SKILLS[id];
}

/** Adds or replaces a Trial. */
export function registerTrial(def: TrialDef): void {
  TRIALS[def.id] = def;
}

/** Removes a Trial. For tests. */
export function unregisterTrial(id: string): void {
  delete TRIALS[id];
}

/** Key of the flag that records a passed Trial for a skill and threshold. */
export function trialKey(skill: string, threshold: number): string {
  return `${skill}@${threshold}`;
}

/** How many steps a Trial's objective counts. */
export function trialCount(o: TrialDef['objective']): number {
  switch (o.kind) {
    case 'defeat':
    case 'gather':
    case 'perform':
    case 'sell':
    case 'read':
    case 'use':
    case 'feed':
    case 'duel':
    case 'sledRun':
    case 'lead':
      return o.count;
    case 'deliver':
      return o.qty;
    case 'explore':
      return o.blocks;
    case 'harvest':
      return o.distinct;
    case 'tend':
      return o.kinds;
    case 'tame':
      return o.conditions;
    default:
      return 1;
  }
}
