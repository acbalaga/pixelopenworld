import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Sunken Mire's Trials (POW-M9-03 part B, regions/05-sunken-mire section 9): rank 75 for nine skills,
 * the region's signature three (Alchemy, Hexing and Stealth) among them. The other rank 75 Trials go
 * to the three regions after this one. The same pattern as the earlier tables: `skills/index.ts`
 * adds the defs to `TRIALS`, `strings/trials.ts` adds the words, and the region's dialogue adds each
 * giver's offer, once the rank 50 Trial is passed.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
const MIN = 60 * 30;

export const SUNKEN_MIRE_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.alchemy',
    threshold: 75,
    giver: 'npc.silas',
    objective: { kind: 'craft', recipe: 'recipe.elixir_stillwater', minQuality: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.hexing',
    threshold: 75,
    giver: 'npc.morwen',
    objective: {
      kind: 'defeat',
      creature: 'creature.peatman',
      count: 4,
      only: { element: 'hexing' },
      untouched: true,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.stealth',
    threshold: 75,
    giver: 'npc.lisbet',
    objective: {
      kind: 'reach',
      room: 'dungeon.quiet_rows.r4',
      from: 'fixture.qr_mouth',
      withinTicks: 5 * MIN,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.mending',
    threshold: 75,
    giver: 'npc.bede',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_cleanse',
      count: 6,
      inOneFight: true,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.tide',
    threshold: 75,
    giver: 'npc.nerys',
    objective: {
      kind: 'defeat',
      creature: 'creature.murk_eel',
      count: 3,
      only: { element: 'tide' },
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.foraging',
    threshold: 75,
    giver: 'npc.posy',
    objective: { kind: 'gather', item: 'item.moonwort', count: 8, phases: ['night'] },
    estMinutes: 20,
  },
  {
    skill: 'skill.fishing',
    threshold: 75,
    giver: 'npc.roz',
    objective: { kind: 'gather', item: 'item.fish_swamp_gar', count: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.delving',
    threshold: 75,
    giver: 'npc.col',
    objective: {
      kind: 'reach',
      room: 'dungeon.bog_court.c5',
      from: 'fixture.bc_mouth',
      withinTicks: 8 * MIN,
    },
    estMinutes: 20,
  },
  {
    skill: 'skill.performance',
    threshold: 75,
    giver: 'npc.ivo',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_lullaby',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 20,
  },
];

/** The Trial defs the table makes. */
export function sunkenMireTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of SUNKEN_MIRE_TRIALS) {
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
