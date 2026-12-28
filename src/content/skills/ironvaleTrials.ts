import { IRONVALE_MINES } from '../world/mines/ironvale';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Ironvale's Trials (POW-M8-08 part C1, regions/04-ironvale section 9): rank 30 for twelve skills
 * and rank 50 for Mining, Smithing and Tinkering, the region's signature skills. The same pattern
 * as Whisperwood's and Saltreach's tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/trials.ts` adds the words, and the region's dialogue adds each giver's offer.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */

/** The second Copperbottom shaft: three levels, the lowest dark. Nan's test goes to its bottom. */
const COPPERBOTTOM_2 = IRONVALE_MINES[1];
/** The old works: three levels, unpropped. Nan's rank 50 test goes to its bottom. */
const OLD_WORKS = IRONVALE_MINES[5];

export const IRONVALE_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.mining',
    threshold: 30,
    giver: 'npc.dirk',
    objective: { kind: 'gather', tag: 'mining', count: 12 },
    estMinutes: 10,
  },
  {
    skill: 'skill.mining',
    threshold: 50,
    giver: 'npc.dirk',
    objective: { kind: 'gather', item: 'item.deepiron_ore', count: 6 },
    estMinutes: 20,
  },
  {
    skill: 'skill.smithing',
    threshold: 30,
    giver: 'npc.brannoc',
    objective: { kind: 'craft', recipe: 'recipe.pick_cobalt', minQuality: 1 },
    estMinutes: 15,
  },
  {
    skill: 'skill.smithing',
    threshold: 50,
    giver: 'npc.brannoc',
    objective: { kind: 'craft', recipe: 'recipe.sword_deepiron', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.tinkering',
    threshold: 30,
    giver: 'npc.ada',
    objective: { kind: 'craft', recipe: 'recipe.lantern_guarded', minQuality: 1 },
    estMinutes: 15,
  },
  {
    skill: 'skill.tinkering',
    threshold: 50,
    giver: 'npc.ada',
    objective: { kind: 'craft', recipe: 'recipe.amulet_fire_opal', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.heavy_arms',
    threshold: 30,
    giver: 'npc.gunnhild',
    objective: {
      kind: 'defeat',
      creature: 'creature.gravel_golem',
      count: 3,
      only: { weapon: 'heavy' },
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 30,
    giver: 'npc.bjarte',
    objective: { kind: 'perform', action: 'parry', count: 5, inOneFight: true },
    estMinutes: 10,
  },
  {
    skill: 'skill.blades',
    threshold: 30,
    giver: 'npc.teodor',
    objective: {
      kind: 'defeat',
      creature: 'creature.fell_wolf',
      count: 3,
      only: { weapon: 'blades' },
      untouched: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.stone',
    threshold: 30,
    giver: 'npc.hask',
    objective: {
      kind: 'defeat',
      creature: 'creature.rock_beetle',
      count: 4,
      only: { element: 'stone' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.ember',
    threshold: 30,
    giver: 'npc.cass',
    objective: {
      kind: 'defeat',
      creature: 'creature.scree_snake',
      count: 4,
      only: { element: 'ember' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.enchanting',
    threshold: 30,
    giver: 'npc.vintor',
    objective: { kind: 'craft', recipe: 'recipe.enchant_defense_2', minQuality: 0 },
    estMinutes: 10,
  },
  {
    skill: 'skill.delving',
    threshold: 30,
    giver: 'npc.nan',
    objective: {
      kind: 'reach',
      room: COPPERBOTTOM_2.roomId('l3a'),
      from: 'fixture.mn2_mouth',
      withinTicks: 6 * 60 * 30,
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.husbandry',
    threshold: 30,
    giver: 'npc.bryn',
    objective: { kind: 'tend', kinds: 3, minHearts: 3 },
    estMinutes: 15,
  },
  {
    skill: 'skill.heavy_arms',
    threshold: 50,
    giver: 'npc.gunnhild',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.heavy_quake',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 50,
    giver: 'npc.bjarte',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.shieldcraft_reflect',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.blades',
    threshold: 50,
    giver: 'npc.teodor',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.blades_rend',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.stone',
    threshold: 50,
    giver: 'npc.hask',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.stone_stoneskin',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.ember',
    threshold: 50,
    giver: 'npc.cass',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.ember_fire_field',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.enchanting',
    threshold: 50,
    giver: 'npc.vintor',
    objective: { kind: 'craft', recipe: 'recipe.enchant_power_2', minQuality: 0 },
    estMinutes: 15,
  },
  {
    skill: 'skill.delving',
    threshold: 50,
    giver: 'npc.nan',
    objective: {
      kind: 'reach',
      room: OLD_WORKS.roomId('l3a'),
      from: 'fixture.mn6_mouth',
      withinTicks: 5 * 60 * 30,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.husbandry',
    threshold: 50,
    giver: 'npc.bryn',
    objective: { kind: 'tend', kinds: 4, minHearts: 5 },
    estMinutes: 15,
  },
  // Leadership's middle tests (POW-M9-08). A mayor counts heads for a living.
  {
    skill: 'skill.leadership',
    threshold: 30,
    giver: 'npc.greta',
    objective: { kind: 'lead', count: 3, noneDown: true },
    estMinutes: 12,
  },
  {
    skill: 'skill.leadership',
    threshold: 50,
    giver: 'npc.greta',
    objective: { kind: 'lead', count: 2, foes: 4, members: 2, noneDown: true },
    estMinutes: 15,
  },
];

/** The Trial defs the table makes. */
export function ironvaleTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of IRONVALE_TRIALS) {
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
