import { rootwayPortal, rootwayRoomId } from '../world/dungeons/rootway';
import type { TrialDef, TrialObjective } from './types';

/**
 * Dawnmeadow's rank 15 Trials for the skills the first map did not test (POW-M4-12,
 * regions/01-dawnmeadow section 9). Each is written once here: who gives it, and what it asks. `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/trials.ts` adds the words, and `dialogue` adds the giver's offer.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export interface AuthoredTrial {
  skill: string;
  giver: string;
  objective: TrialObjective;
  estMinutes: number;
  /** A recipe the giver teaches when they set the test. */
  learn?: string;
}

export const AUTHORED_TRIALS: readonly AuthoredTrial[] = [
  {
    skill: 'skill.shieldcraft',
    giver: 'npc.guard',
    objective: { kind: 'perform', action: 'parry', count: 3, inOneFight: true },
    estMinutes: 6,
  },
  {
    skill: 'skill.bartering',
    giver: 'npc.shopkeeper',
    objective: { kind: 'perform', action: 'haggle', count: 2, inOneFight: false },
    estMinutes: 6,
  },
  {
    skill: 'skill.tailoring',
    giver: 'npc.outfitter',
    objective: { kind: 'craft', recipe: 'recipe.outfit_wayfarer', minQuality: 1 },
    estMinutes: 8,
  },
  {
    skill: 'skill.alchemy',
    giver: 'npc.herbalist',
    objective: { kind: 'craft', recipe: 'recipe.potion_health_s', minQuality: 1 },
    estMinutes: 6,
  },
  {
    skill: 'skill.enchanting',
    giver: 'npc.scholar',
    objective: { kind: 'craft', recipe: 'recipe.enchant_power_1', minQuality: 0 },
    estMinutes: 8,
  },
  {
    skill: 'skill.deciphering',
    giver: 'npc.scholar',
    objective: { kind: 'perform', action: 'readManual', count: 1 },
    estMinutes: 6,
  },
  {
    skill: 'skill.stealth',
    giver: 'npc.pilgrim',
    // The Narrow Crawl is the quiet way through the Rootway: past a sleeping boar, out into the gallery.
    objective: {
      kind: 'reach',
      room: rootwayRoomId('r4'),
      from: rootwayPortal('r2', 'r3b'),
      withinTicks: 240 * 30,
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.woodworking',
    giver: 'npc.carpenter',
    objective: { kind: 'craft', recipe: 'recipe.shield_buckler', minQuality: 1 },
    estMinutes: 8,
  },
  {
    skill: 'skill.logging',
    giver: 'npc.carpenter',
    objective: { kind: 'gather', item: 'item.oak_log', count: 4 },
    estMinutes: 5,
  },
  {
    skill: 'skill.tinkering',
    giver: 'npc.tinker',
    objective: { kind: 'craft', recipe: 'recipe.lantern', minQuality: 1 },
    estMinutes: 8,
  },
  {
    skill: 'skill.farming',
    giver: 'npc.farmer',
    objective: { kind: 'harvest', distinct: 10, minQuality: 1 },
    estMinutes: 90,
  },
  {
    skill: 'skill.husbandry',
    giver: 'npc.farmer',
    objective: { kind: 'tend', kinds: 2, minHearts: 2 },
    estMinutes: 240,
  },
  {
    skill: 'skill.taming',
    giver: 'npc.hermit',
    objective: { kind: 'tame', conditions: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.fishing',
    giver: 'npc.fisher',
    objective: { kind: 'gather', item: 'item.fish_river', count: 3 },
    estMinutes: 6,
  },
  {
    skill: 'skill.mining',
    giver: 'npc.foreman',
    objective: { kind: 'gather', item: 'item.iron_ore', count: 3 },
    estMinutes: 6,
  },
  {
    skill: 'skill.survival',
    giver: 'npc.hermit',
    objective: { kind: 'perform', action: 'sleepOutdoors', count: 2 },
    estMinutes: 6,
  },
  {
    skill: 'skill.cartography',
    giver: 'npc.hermit',
    objective: { kind: 'explore', blocks: 120 },
    estMinutes: 8,
  },
  {
    skill: 'skill.heavy_arms',
    giver: 'npc.smith',
    objective: {
      kind: 'defeat',
      creature: 'creature.downs_ram',
      count: 2,
      only: { weapon: 'heavy' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.archery',
    giver: 'npc.guard',
    objective: {
      kind: 'defeat',
      creature: 'creature.meadow_hare',
      count: 3,
      only: { weapon: 'archery' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.unarmed',
    giver: 'npc.farmer',
    objective: {
      kind: 'defeat',
      creature: 'creature.mossling',
      count: 3,
      only: { weapon: 'unarmed' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.tide',
    giver: 'npc.fisher',
    objective: {
      kind: 'defeat',
      creature: 'creature.reed_crab',
      count: 3,
      only: { element: 'tide' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.gale',
    giver: 'npc.miller',
    objective: {
      kind: 'defeat',
      creature: 'creature.hedge_sparrow',
      count: 3,
      only: { element: 'gale' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.stone',
    giver: 'npc.foreman',
    objective: {
      kind: 'defeat',
      creature: 'creature.rubblet',
      count: 3,
      only: { element: 'stone' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.mending',
    giver: 'npc.herbalist',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_mend',
      count: 3,
    },
    estMinutes: 5,
  },
  {
    skill: 'skill.hexing',
    giver: 'npc.scholar',
    objective: {
      kind: 'defeat',
      creature: 'creature.mossling',
      count: 3,
      only: { element: 'hexing' },
    },
    estMinutes: 6,
  },
  {
    skill: 'skill.performance',
    giver: 'npc.cook',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_hum',
      count: 3,
    },
    estMinutes: 5,
  },
  {
    skill: 'skill.delving',
    giver: 'npc.hermit',
    // From the fork to the stump room, the long way round: dark, a gate and a fight between.
    objective: {
      kind: 'reach',
      room: rootwayRoomId('r6'),
      from: rootwayPortal('r1', 'r2'),
      withinTicks: 12 * 60 * 30,
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.smithing',
    giver: 'npc.smith',
    objective: { kind: 'craft', recipe: 'recipe.sword_iron', minQuality: 1 },
    estMinutes: 8,
    learn: 'recipe.sword_iron',
  },
  {
    skill: 'skill.athletics',
    giver: 'npc.farmer',
    // From the Waystone in the square to the great oak's cave mouth, about 130 tiles, on foot.
    objective: {
      kind: 'reach',
      room: rootwayRoomId('r1'),
      from: 'fixture.waystone',
      withinTicks: 50 * 30,
    },
    estMinutes: 3,
  },
  // Leadership's first test (POW-M9-08): it earns from fights won with a party.
  {
    skill: 'skill.leadership',
    giver: 'npc.reeve',
    objective: { kind: 'lead', count: 3 },
    estMinutes: 8,
  },
];

const skillName = (skill: string): string => skill.replace(/^skill\./, '');

/** The Trial defs the table makes. */
export function authoredTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of AUTHORED_TRIALS) {
    const id = `trial.${skillName(t.skill)}.15`;
    out[id] = {
      id,
      skill: t.skill,
      threshold: 15,
      giver: { npc: t.giver },
      intro: `${id}.intro`,
      hint: `${id}.hint`,
      objective: t.objective,
      estMinutes: t.estMinutes,
    };
  }
  return out;
}
