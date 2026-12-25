import { GD_CITY_STONES } from '../pois/glassDesertRequestSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * The Glass Desert's Trials (POW-M9-07 part B, regions/07-glass-desert): rank 75 for twelve skills, the
 * region's signature two (Deciphering and Enchanting) among them. The six rank 75 Trials left go to the
 * Crown. The same pattern as the earlier tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/skills.ts` adds the words, and the region's dialogue adds each giver's offer, once the rank 50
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
    intro:
      'One good price is a mood. Ten is a trade. Win ten bargains, at any counters you like, and nobody may be crying at the end of it. I will hear if they were crying.',
    hint: 'Oriel, at the market in Mirage, wants ten better prices won across a counter.',
    button: 'The ten bargains.',
    estMinutes: 20,
  },
  {
    skill: 'skill.deciphering',
    threshold: 75,
    giver: 'npc.idris',
    objective: { kind: 'read', fixtures: [...GD_CITY_STONES], count: 6 },
    intro:
      'There are six stones left standing in the old city that I have read, and never told anybody what they say. Read all six. Then come and tell me which one made you laugh. If it is the right one, you are better than I am.',
    hint: 'Idris, at the House of Rules, wants the six standing stones of the buried city read.',
    button: 'The six stones.',
    estMinutes: 20,
  },
  {
    skill: 'skill.enchanting',
    threshold: 75,
    giver: 'npc.senna',
    objective: { kind: 'craft', recipe: 'recipe.enchant_defense_2', minQuality: 0 },
    intro:
      'Everyone asks for the rune that hits harder. Nobody asks for the one that keeps a person in one piece, and it is twice as hard to cut. The greater rune of defense, please. Put it on something that somebody you like will wear.',
    hint: 'Senna, in the rune wagon at Mirage, wants the greater rune of defense put on a piece of gear.',
    button: 'The rune that keeps.',
    estMinutes: 20,
  },
  {
    skill: 'skill.cooking',
    threshold: 75,
    giver: 'npc.marlo',
    objective: { kind: 'craft', recipe: 'recipe.caravan_feast', minQuality: 2 },
    intro:
      'A caravan feast. You know the one, everyone brings a bowl. It has four things in it that hate each other, and you have to make them sit down together. Superior, please. I will be in the next tent, not looking.',
    hint: 'Marlo, at the inn tent in Mirage, wants a caravan feast of Superior quality cooked.',
    button: 'The feast.',
    estMinutes: 20,
  },
  {
    skill: 'skill.smithing',
    threshold: 75,
    giver: 'npc.leda',
    objective: { kind: 'craft', recipe: 'recipe.maul_sun', minQuality: 2 },
    intro:
      'A sun hammer! There is a stone in the middle of it, and star iron all round, and if you are one breath late the stone goes and so do your eyebrows. Make me a Superior one. I have not had eyebrows since the spring.',
    hint: 'Leda, at the forge wagon in Mirage, wants a sun hammer of Superior quality made.',
    button: 'The sun hammer.',
    estMinutes: 20,
  },
  {
    skill: 'skill.woodworking',
    threshold: 75,
    giver: 'npc.joss',
    objective: { kind: 'craft', recipe: 'recipe.bow_ironpalm', minQuality: 2 },
    intro:
      'Ironpalm does not want to be a bow. It wants to be a gatepost. You have to talk it round, very slowly, with steam. Make one that is Superior, and I will hang it over the bench, and tell people that I taught you.',
    hint: 'Joss, at the wright wagon in Mirage, wants an ironpalm bow of Superior quality made.',
    button: 'The ironpalm bow.',
    estMinutes: 20,
  },
  {
    skill: 'skill.tailoring',
    threshold: 75,
    giver: 'npc.sabeth',
    objective: { kind: 'craft', recipe: 'recipe.robe_sunweave', minQuality: 2 },
    intro:
      'Sunweave throws the light back, so you cannot see your own stitches. You have to do it by feeling, and by listening, a little. A robe, please. Superior. Close your eyes for the hem. I always do.',
    hint: 'Sabeth, at the loom wagon in Mirage, wants a sunweave robe of Superior quality made.',
    button: 'The sunweave robe.',
    estMinutes: 20,
  },
  {
    skill: 'skill.tinkering',
    threshold: 75,
    giver: 'npc.haddon',
    objective: { kind: 'craft', recipe: 'recipe.glasses_smoked', minQuality: 2 },
    intro:
      'I can make smoked glasses that show you what is not there. Yours would have to be better, so that I can see what is wrong with mine. Superior! And if you find a well in them, please do not tell me. I am over it.',
    hint: 'Haddon, at the gadget wagon in Mirage, wants smoked glasses of Superior quality made.',
    button: 'The better glasses.',
    estMinutes: 20,
  },
  {
    skill: 'skill.mining',
    threshold: 75,
    giver: 'npc.farrow',
    objective: { kind: 'gather', item: 'item.star_iron_ore', count: 12 },
    intro:
      'Star iron does not come in a seam. It fell, so it is wherever it was going. Twelve lumps, cut by you. You will walk a good way, and most of what you pick up will be a rock. That is the job, really.',
    hint: 'Farrow, at Saltcamp, wants twelve star iron ore cut by your own hand.',
    button: 'The twelve lumps.',
    estMinutes: 20,
  },
  {
    skill: 'skill.farming',
    threshold: 75,
    giver: 'npc.amara',
    objective: { kind: 'harvest', distinct: 8, minQuality: 2 },
    intro:
      'Five crops is a garden. Eight is a conversation. Bring in eight different ones, and let one of them be Superior, and I will let you water the square that I do not let anybody water.',
    hint: 'Amara, at the oasis gardens, wants eight different crops harvested, one of them Superior.',
    button: 'The eight crops.',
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
    intro:
      'Jackals are not afraid of fire. They are afraid of somebody who is not afraid of it. Six of them, after dark, with Ember and nothing else. Keep it small. Anyone can burn a thing down. I want to see it lit.',
    hint: 'Cyprian, at Lantern Steps, wants six Moon Jackals put down after dark with Ember alone.',
    button: 'The six jackals.',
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
    intro:
      'A vulture circles because it thinks that you are tired. So look tired. Three Cinder Vultures, arrows only, and if one of them so much as takes your hat, you start again.',
    hint: 'Linnet, at Lantern Steps, wants three Cinder Vultures brought down with arrows alone, untouched.',
    button: 'The three vultures.',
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

/** The strings the table makes: the giver's words, the clue and the player's button. */
export function glassDesertTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of GLASS_DESERT_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
