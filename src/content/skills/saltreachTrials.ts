import { IV_GATE_RUNES } from '../pois/ironvaleRequestSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Saltreach's Trials (POW-M8-06 part C1, regions/03-saltreach section 9): rank 30 for twelve skills
 * and rank 50 for Fishing and Bartering, the region's two signature skills. The same pattern as
 * Whisperwood's table: `skills/index.ts` adds the defs to `TRIALS`, `strings/trials.ts` adds the
 * words, and the region's dialogue adds each giver's offer. The Skills tab names the giver
 * wherever the player is.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export const SALTREACH_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.fishing',
    threshold: 30,
    giver: 'npc.gannet',
    objective: { kind: 'gather', tag: 'fishing', count: 6, phases: ['dawn'] },
    estMinutes: 10,
  },
  {
    skill: 'skill.fishing',
    threshold: 50,
    giver: 'npc.gannet',
    objective: { kind: 'gather', item: 'item.fish_tuna', count: 2 },
    estMinutes: 20,
  },
  {
    skill: 'skill.bartering',
    threshold: 30,
    giver: 'npc.ottilie',
    objective: { kind: 'perform', action: 'haggle', count: 3 },
    estMinutes: 10,
  },
  {
    skill: 'skill.bartering',
    threshold: 50,
    giver: 'npc.ottilie',
    objective: { kind: 'sell', count: 10 },
    estMinutes: 20,
  },
  {
    skill: 'skill.tide',
    threshold: 30,
    giver: 'npc.ebb',
    objective: {
      kind: 'defeat',
      creature: 'creature.saltcrab',
      count: 4,
      only: { element: 'tide' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.cooking',
    threshold: 30,
    giver: 'npc.dagny',
    objective: { kind: 'craft', recipe: 'recipe.spiced_chowder', minQuality: 1 },
    estMinutes: 10,
  },
  {
    skill: 'skill.tailoring',
    threshold: 30,
    giver: 'npc.perrin',
    objective: { kind: 'craft', recipe: 'recipe.sail_canvas', minQuality: 1 },
    estMinutes: 10,
  },
  {
    skill: 'skill.alchemy',
    threshold: 30,
    giver: 'npc.vell',
    objective: { kind: 'craft', recipe: 'recipe.potion_ward', minQuality: 1 },
    estMinutes: 10,
  },
  {
    skill: 'skill.polearms',
    threshold: 30,
    giver: 'npc.halvard',
    objective: {
      kind: 'defeat',
      creature: 'creature.dune_jackal',
      count: 3,
      only: { weapon: 'polearms' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.unarmed',
    threshold: 30,
    giver: 'npc.brannagh',
    objective: {
      kind: 'defeat',
      creature: 'creature.wreck_rat',
      count: 3,
      inARow: true,
      only: { weapon: 'unarmed' },
    },
    estMinutes: 10,
  },
  {
    skill: 'skill.evasion',
    threshold: 30,
    giver: 'npc.sprat',
    objective: { kind: 'perform', action: 'perfectDodge', count: 5, inOneFight: true },
    estMinutes: 8,
  },
  {
    skill: 'skill.athletics',
    threshold: 30,
    giver: 'npc.maren',
    // From the Waystone in Port Brine's square to the Gull Tower's mouth under Gullrock.
    objective: {
      kind: 'reach',
      room: 'dungeon.sm5.g1',
      from: 'fixture.waystone',
      withinTicks: 90 * 30,
    },
    estMinutes: 5,
  },
  {
    skill: 'skill.deciphering',
    threshold: 30,
    giver: 'npc.abel',
    objective: {
      kind: 'read',
      fixtures: ['fixture.sm9_ledger', 'fixture.sm11_notes'],
      count: 2,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.farming',
    threshold: 30,
    giver: 'npc.ruth',
    objective: { kind: 'harvest', distinct: 3, minQuality: 1 },
    estMinutes: 15,
  },
  {
    skill: 'skill.tide',
    threshold: 50,
    giver: 'npc.ebb',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.tide_bubble',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.cooking',
    threshold: 50,
    giver: 'npc.dagny',
    objective: { kind: 'craft', recipe: 'recipe.miners_stew', minQuality: 2 },
    estMinutes: 15,
  },
  {
    skill: 'skill.tailoring',
    threshold: 50,
    giver: 'npc.perrin',
    objective: { kind: 'craft', recipe: 'recipe.robe_heat', minQuality: 2 },
    estMinutes: 15,
  },
  {
    skill: 'skill.alchemy',
    threshold: 50,
    giver: 'npc.vell',
    objective: { kind: 'craft', recipe: 'recipe.potion_health_xl', minQuality: 2 },
    estMinutes: 15,
  },
  {
    skill: 'skill.polearms',
    threshold: 50,
    giver: 'npc.halvard',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.polearms_vault',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.unarmed',
    threshold: 50,
    giver: 'npc.brannagh',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.unarmed_counter_grip',
      count: 3,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.evasion',
    threshold: 50,
    giver: 'npc.sprat',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.evasion_riposte',
      count: 4,
      inOneFight: true,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.athletics',
    threshold: 50,
    giver: 'npc.maren',
    objective: {
      kind: 'reach',
      room: 'dungeon.sm5.g3',
      from: 'fixture.waystone',
      withinTicks: 150 * 30,
    },
    estMinutes: 15,
  },
  {
    skill: 'skill.deciphering',
    threshold: 50,
    giver: 'npc.abel',
    objective: { kind: 'read', fixtures: [...IV_GATE_RUNES], count: 3 },
    estMinutes: 15,
  },
  {
    skill: 'skill.farming',
    threshold: 50,
    giver: 'npc.ruth',
    objective: { kind: 'harvest', distinct: 5, minQuality: 2 },
    estMinutes: 15,
  },
];

/** The Trial defs the table makes. */
export function saltreachTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of SALTREACH_TRIALS) {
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
