import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * The Crown's Trials (POW-M9-08, regions/08-the-crown): rank 75 for the last six skills, one from each
 * hermit. The same pattern as the earlier tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/trials.ts` adds the words, and the region's dialogue adds each giver's offer, once the rank 50
 * Trial is passed.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export const CROWN_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.heavy_arms',
    threshold: 75,
    giver: 'npc.maud',
    objective: {
      kind: 'defeat',
      creature: 'creature.gargoyle',
      count: 3,
      only: { weapon: 'heavy' },
      untouched: true,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 75,
    giver: 'npc.aldous',
    objective: { kind: 'perform', action: 'parry', count: 8, inOneFight: true },
    estMinutes: 20,
  },
  {
    skill: 'skill.stone',
    threshold: 75,
    giver: 'npc.hester',
    objective: {
      kind: 'defeat',
      creature: 'creature.footman',
      count: 4,
      only: { element: 'stone' },
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.logging',
    threshold: 75,
    giver: 'npc.ambrose',
    objective: { kind: 'gather', item: 'item.crownwood_log', count: 12 },
    estMinutes: 20,
  },
  {
    skill: 'skill.leadership',
    threshold: 75,
    giver: 'npc.winifred',
    objective: { kind: 'lead', count: 1, foes: 6, members: 3, noneDown: true },
    estMinutes: 20,
  },
  {
    skill: 'skill.taming',
    threshold: 75,
    giver: 'npc.roswell',
    objective: { kind: 'tame', conditions: 6 },
    estMinutes: 20,
  },
];

/** The Trial defs the table makes. */
export function crownTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of CROWN_TRIALS) {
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
