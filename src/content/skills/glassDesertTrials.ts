import { GD_CITY_STONES } from '../pois/glassDesertRequestSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * The Glass Desert's Trials (POW-M9-07 part B, regions/07-glass-desert): rank 75 for twelve skills, the
 * region's signature two (Deciphering and Enchanting) among them. The six rank 75 Trials left go to the
 * Crown. The same pattern as the earlier tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/trials.ts` adds the words, and the region's dialogue adds each giver's offer, once the rank 50
 * Trial is passed.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export const GLASS_DESERT_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.bartering',
    threshold: 75,
    giver: 'npc.oriel',
    objective: { kind: 'perform', action: 'haggle', count: 10 },
    estMinutes: 20,
  },
  {
    skill: 'skill.deciphering',
    threshold: 75,
    giver: 'npc.idris',
    objective: { kind: 'read', fixtures: [...GD_CITY_STONES], count: 6 },
    estMinutes: 20,
  },
  {
    skill: 'skill.enchanting',
    threshold: 75,
    giver: 'npc.senna',
    objective: { kind: 'craft', recipe: 'recipe.enchant_defense_2', minQuality: 0 },
    estMinutes: 20,
  },
  {
    skill: 'skill.cooking',
    threshold: 75,
    giver: 'npc.marlo',
    objective: { kind: 'craft', recipe: 'recipe.caravan_feast', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.smithing',
    threshold: 75,
    giver: 'npc.leda',
    objective: { kind: 'craft', recipe: 'recipe.maul_sun', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.woodworking',
    threshold: 75,
    giver: 'npc.joss',
    objective: { kind: 'craft', recipe: 'recipe.bow_ironpalm', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.tailoring',
    threshold: 75,
    giver: 'npc.sabeth',
    objective: { kind: 'craft', recipe: 'recipe.robe_sunweave', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.tinkering',
    threshold: 75,
    giver: 'npc.haddon',
    objective: { kind: 'craft', recipe: 'recipe.glasses_smoked', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.mining',
    threshold: 75,
    giver: 'npc.farrow',
    objective: { kind: 'gather', item: 'item.star_iron_ore', count: 12 },
    estMinutes: 20,
  },
  {
    skill: 'skill.farming',
    threshold: 75,
    giver: 'npc.amara',
    objective: { kind: 'harvest', distinct: 8, minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.ember',
    threshold: 75,
    giver: 'npc.cyprian',
    objective: {
      kind: 'defeat',
      creature: 'creature.moon_jackal',
      count: 6,
      only: { element: 'ember' },
      phases: ['dusk', 'night'],
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.archery',
    threshold: 75,
    giver: 'npc.linnet',
    objective: {
      kind: 'defeat',
      creature: 'creature.cinder_vulture',
      count: 3,
      only: { weapon: 'archery' },
      untouched: true,
    },
    estMinutes: 20,
  },
];

/** The Trial defs the table makes. */
export function glassDesertTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of GLASS_DESERT_TRIALS) {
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
