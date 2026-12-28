import { FS_CLOCK, FS_FAR_MARK } from '../pois/frostspineTrialSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Frostspine's Trials (POW-M9-05 part B, regions/06-frostspine section 9): rank 75 for nine skills,
 * the region's signature two (Survival and Athletics) among them. The eighteen rank 75 Trials left go
 * to the two regions after this one. The same pattern as the earlier tables: `skills/index.ts` adds
 * the defs to `TRIALS`, `strings/trials.ts` adds the words, and the region's dialogue adds each
 * giver's offer, once the rank 50 Trial is passed.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
const MIN = 60 * 30;

export const FROSTSPINE_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.survival',
    threshold: 75,
    giver: 'npc.eirik',
    objective: {
      kind: 'use',
      fixture: FS_FAR_MARK,
      count: 3,
      phases: ['dusk', 'night'],
      withinTicks: 8 * MIN,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.athletics',
    threshold: 75,
    giver: 'npc.sunniva',
    objective: { kind: 'use', fixture: FS_CLOCK, count: 3, withinTicks: 4 * MIN },
    estMinutes: 20,
  },
  {
    skill: 'skill.blades',
    threshold: 75,
    giver: 'npc.bram',
    objective: {
      kind: 'defeat',
      creature: 'creature.snow_leopard',
      count: 3,
      only: { weapon: 'blades' },
      untouched: true,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.evasion',
    threshold: 75,
    giver: 'npc.kasper',
    objective: { kind: 'perform', action: 'perfectDodge', count: 6, inOneFight: true },
    estMinutes: 20,
  },
  {
    skill: 'skill.polearms',
    threshold: 75,
    giver: 'npc.ingrid',
    objective: {
      kind: 'defeat',
      creature: 'creature.rimehorn',
      count: 3,
      only: { weapon: 'polearms' },
      untouched: true,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.unarmed',
    threshold: 75,
    giver: 'npc.oswin',
    objective: {
      kind: 'defeat',
      creature: 'creature.rime_wolf',
      count: 5,
      only: { weapon: 'unarmed' },
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.gale',
    threshold: 75,
    giver: 'npc.yrsa',
    objective: {
      kind: 'defeat',
      creature: 'creature.ice_moth',
      count: 6,
      only: { element: 'gale' },
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.cartography',
    threshold: 75,
    giver: 'npc.nils',
    objective: { kind: 'explore', blocks: 1000 },
    estMinutes: 20,
  },
  {
    skill: 'skill.husbandry',
    threshold: 75,
    giver: 'npc.dorte',
    objective: { kind: 'tend', kinds: 5, minHearts: 5 },
    estMinutes: 20,
  },
];

/** The Trial defs the table makes. */
export function frostspineTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of FROSTSPINE_TRIALS) {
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
