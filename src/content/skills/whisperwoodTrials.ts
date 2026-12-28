import type { AuthoredTrial } from './dawnmeadowTrials';
import type { TrialDef } from './types';

/**
 * Whisperwood's Trials (POW-M8-03C, regions/02-whisperwood section 9): rank 30 for twelve skills,
 * and rank 50 for the region's three signature skills, Foraging, Taming and Archery. Written once
 * here, like Dawnmeadow's rank 15 table: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/trials.ts` adds the words, and the region's dialogue adds each giver's offer.
 *
 * The givers live in Whisperwood's pack, so a Trial here is only offered where that pack is loaded.
 * The Skills tab names the giver wherever the player is, so a player held at 29 knows who to find.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export interface RankTrial extends AuthoredTrial {
  threshold: 30 | 50 | 75;
}

export const WHISPERWOOD_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.foraging',
    threshold: 30,
    giver: 'npc.sorrel',
    objective: { kind: 'gather', tag: 'foraging', count: 12, phases: ['dawn'] },
    estMinutes: 10,
  },
  {
    skill: 'skill.foraging',
    threshold: 50,
    giver: 'npc.sorrel',
    objective: { kind: 'gather', tag: 'foraging', count: 20, phases: ['dusk', 'night'] },
    estMinutes: 15,
  },
  {
    skill: 'skill.taming',
    threshold: 30,
    giver: 'npc.ysolde',
    objective: { kind: 'tame', conditions: 4 },
    estMinutes: 10,
  },
  {
    skill: 'skill.taming',
    threshold: 50,
    giver: 'npc.ysolde',
    objective: { kind: 'feed', creature: 'creature.fog_wolf', count: 3 },
    estMinutes: 15,
  },
  {
    skill: 'skill.archery',
    threshold: 30,
    giver: 'npc.hob',
    objective: {
      kind: 'defeat',
      creature: 'creature.cinderback_boar',
      count: 3,
      only: { weapon: 'archery' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.archery',
    threshold: 50,
    giver: 'npc.hob',
    objective: {
      kind: 'defeat',
      creature: 'creature.briar_lynx',
      count: 2,
      only: { weapon: 'archery' },
      untouched: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.logging',
    threshold: 30,
    giver: 'npc.corran',
    objective: { kind: 'gather', item: 'item.ash_log', count: 6 },
    estMinutes: 10,
  },
  {
    skill: 'skill.woodworking',
    threshold: 30,
    giver: 'npc.pim',
    objective: { kind: 'craft', recipe: 'recipe.lute_oak', minQuality: 1 },
    estMinutes: 10,
  },
  {
    skill: 'skill.survival',
    threshold: 30,
    giver: 'npc.wick',
    objective: {
      kind: 'carry',
      item: 'item.lantern_oil',
      place: 'whisperwood.eaves',
      phases: ['night'],
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.cartography',
    threshold: 30,
    giver: 'npc.greythorn',
    objective: { kind: 'explore', blocks: 250 },
    estMinutes: 10,
  },
  {
    skill: 'skill.stealth',
    threshold: 30,
    giver: 'npc.nightjar',
    // Spinner's Deep has a way round the web hall for the quiet. From there to the deep web, fast.
    objective: {
      kind: 'reach',
      room: 'dungeon.spinners_deep.s5',
      from: 'fixture.sp_e2a',
      withinTicks: 180 * 30,
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.hexing',
    threshold: 30,
    giver: 'npc.ondine',
    objective: {
      kind: 'defeat',
      creature: 'creature.willow_wisp',
      count: 4,
      only: { element: 'hexing' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.mending',
    threshold: 30,
    giver: 'npc.liss',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_ward',
      count: 4,
      inOneFight: true,
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.gale',
    threshold: 30,
    giver: 'npc.kestrel',
    objective: {
      kind: 'defeat',
      creature: 'creature.hollow_owl',
      count: 3,
      only: { element: 'gale' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.performance',
    threshold: 30,
    giver: 'npc.tansy',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_lullaby',
      count: 3,
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.logging',
    threshold: 50,
    giver: 'npc.corran',
    objective: { kind: 'gather', item: 'item.larch_log', count: 8 },
    estMinutes: 15,
  },
  {
    skill: 'skill.woodworking',
    threshold: 50,
    giver: 'npc.pim',
    objective: { kind: 'craft', recipe: 'recipe.bow_larch', minQuality: 2 },
    estMinutes: 15,
  },
  {
    skill: 'skill.survival',
    threshold: 50,
    giver: 'npc.wick',
    objective: { kind: 'perform', action: 'sleepOutdoors', count: 3 },
    estMinutes: 15,
  },
  {
    skill: 'skill.cartography',
    threshold: 50,
    giver: 'npc.greythorn',
    objective: { kind: 'explore', blocks: 600 },
    estMinutes: 15,
  },
  {
    skill: 'skill.stealth',
    threshold: 50,
    giver: 'npc.nightjar',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.stealth_pickpocket',
      count: 5,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.hexing',
    threshold: 50,
    giver: 'npc.ondine',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.hexing_echo',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.mending',
    threshold: 50,
    giver: 'npc.liss',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_cleanse',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.gale',
    threshold: 50,
    giver: 'npc.kestrel',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.gale_cyclone',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.performance',
    threshold: 50,
    giver: 'npc.tansy',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_rally',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
];

const skillName = (skill: string): string => skill.replace(/^skill\./, '');

/** A Trial's id: `trial.<skill>.<threshold>`. */
export const rankTrialId = (t: RankTrial): string => `trial.${skillName(t.skill)}.${t.threshold}`;

/** The player's button key in the giver's test menu. Rank 15 keys have no suffix. */
export const rankTrialButton = (t: RankTrial): string =>
  `dlg.rq.t_${skillName(t.skill)}_${t.threshold}`;

/** The Trial defs the table makes. */
export function whisperwoodTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of WHISPERWOOD_TRIALS) {
    const id = rankTrialId(t);
    out[id] = {
      id,
      skill: t.skill,
      threshold: t.threshold,
      giver: { npc: t.giver },
      intro: `${id}.intro`,
      hint: `${id}.hint`,
      objective: t.objective,
      estMinutes: t.estMinutes,
    };
  }
  return out;
}
