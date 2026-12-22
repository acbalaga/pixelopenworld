import { SR_MINIS } from '../world/dungeons/saltreachMinis';
import { IV_GATE_RUNES } from '../pois/ironvaleRequestSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Saltreach's Trials (POW-M8-06 part C1, regions/03-saltreach section 9): rank 30 for twelve skills
 * and rank 50 for Fishing and Bartering, the region's two signature skills. The same pattern as
 * Whisperwood's table: `skills/index.ts` adds the defs to `TRIALS`, `strings/skills.ts` adds the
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
    intro:
      'Fish bite at first light because they are hungry, and you bite at noon because you are not. Land me six at dawn, off any water, and I will believe you can wait.',
    hint: 'Gannet, on the long pier, wants six fish landed at dawn.',
    button: 'The dawn catch.',
    estMinutes: 10,
  },
  {
    skill: 'skill.fishing',
    threshold: 50,
    giver: 'npc.gannet',
    objective: { kind: 'gather', item: 'item.fish_tuna', count: 2 },
    intro:
      'A tuna does not argue, it leaves. Bring me two from the open water, and bring your hands back whole.',
    hint: 'Gannet wants two tuna landed from the sea.',
    button: 'The tuna test.',
    estMinutes: 20,
  },
  {
    skill: 'skill.bartering',
    threshold: 30,
    giver: 'npc.ottilie',
    objective: { kind: 'perform', action: 'haggle', count: 3 },
    intro:
      'Anyone can pay the sticker. Win a better price across a counter three times, and the Ledger will take your name seriously.',
    hint: 'Ottilie, at the Ledger house, wants three better prices won across a counter.',
    button: 'The three counters.',
    estMinutes: 10,
  },
  {
    skill: 'skill.bartering',
    threshold: 50,
    giver: 'npc.ottilie',
    objective: { kind: 'sell', count: 10 },
    intro:
      'Margin is made one sale at a time. Sell me ten things you made with your own hands, to a counter that pays, and show the Company the books.',
    hint: 'Ottilie wants ten of your own crafted goods sold across a counter.',
    button: 'The ten sales.',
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
    intro:
      'The water takes and the water gives back. Turn it on four saltcrabs, with nothing but the tide in your hands, and the shrine will know you.',
    hint: 'Sister Ebb, at the shrine on the flats, wants four saltcrabs turned back by the tide alone.',
    button: 'The crab test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.cooking',
    threshold: 30,
    giver: 'npc.dagny',
    objective: { kind: 'craft', recipe: 'recipe.spiced_chowder', minQuality: 1 },
    intro:
      'A chowder is only fish and patience. Make me one at the Anchor hearth that is Fine or better, and I will tell you if it shames me.',
    hint: 'Dagny, at the Salted Anchor, wants a spiced chowder made, Fine or better.',
    button: 'The chowder test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.tailoring',
    threshold: 30,
    giver: 'npc.perrin',
    objective: { kind: 'craft', recipe: 'recipe.sail_canvas', minQuality: 1 },
    intro:
      'A sail is a wall that has to lean into the wind. Cut me a length of canvas, Fine or better, with no puckers in the seam.',
    hint: 'Perrin, at the sail loft, wants sail canvas made, Fine or better.',
    button: 'The canvas test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.alchemy',
    threshold: 30,
    giver: 'npc.vell',
    objective: { kind: 'craft', recipe: 'recipe.potion_ward', minQuality: 1 },
    intro:
      'Sailors drink what they are given and hope. Brew me a ward draught that is Fine or better, and let me taste the difference between hope and measure.',
    hint: 'Vell, at the apothecary, wants a ward potion brewed, Fine or better.',
    button: 'The ward draught.',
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
    intro:
      'A spear keeps the teeth at arm and a half. Put down three dune jackals with the point and nothing else, and report to the guard house.',
    hint: 'Halvard, at the west gate, wants three dune jackals put down by spear alone.',
    button: 'The jackal watch.',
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
    intro:
      'Three wreck rats, bare hands, and not one bite between the first and the last. If you can do that, the quay will let you in the ring.',
    hint: 'Brannagh, on the quay, wants three wreck rats beaten bare handed without a bite taken.',
    button: 'The rat bout.',
    estMinutes: 10,
  },
  {
    skill: 'skill.evasion',
    threshold: 30,
    giver: 'npc.sprat',
    objective: { kind: 'perform', action: 'perfectDodge', count: 5, inOneFight: true },
    intro:
      'You do not dodge a gull by being quick. You dodge it by being there when it is not. Five clean slips in one fight and I will walk the rope behind you.',
    hint: 'Sprat, at the Rope Loft, wants five perfect dodges in one fight.',
    button: 'The five slips.',
    estMinutes: 8,
  },
  {
    skill: 'skill.athletics',
    threshold: 30,
    giver: 'npc.maren',
    // From the Waystone in Port Brine's square to the Gull Tower's mouth under Gullrock.
    objective: {
      kind: 'reach',
      room: SR_MINIS[4].roomId('g1'),
      from: 'fixture.waystone',
      withinTicks: 90 * 30,
    },
    intro:
      'The gulls build where nobody wants to climb. Touch the stone in the square, and be in the tower under Gullrock in ninety seconds. Run it. Do not stroll it.',
    hint: 'Maren, on Gullrock, wants a run from a Waystone to the Gull Tower in ninety seconds.',
    button: 'The tower run.',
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
    intro:
      'The old logs are in a hand nobody writes now. Find two of the written tablets under the coast, read them through, and tell me what the keeper meant.',
    hint: 'Abel, at the lighthouse, wants two old tablets under the coast read through.',
    button: 'The old logs.',
    estMinutes: 15,
  },
  {
    skill: 'skill.farming',
    threshold: 30,
    giver: 'npc.ruth',
    objective: { kind: 'harvest', distinct: 3, minQuality: 1 },
    intro:
      'Salt wind keeps lazy farmers honest. Bring in three different crops from the plots, one of them Fine or better, and the ground will answer to you.',
    hint: 'Ruth, at Brinefield, wants three kinds of crop harvested, one of them Fine or better.',
    button: 'The three crops.',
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
    intro:
      'The tide holds what it takes. Hold three foes in a bubble in one fight, and the sea will know your name.',
    hint: 'Sister Ebb wants three bubbles raised in one fight.',
    button: 'The held tide.',
    estMinutes: 15,
  },
  {
    skill: 'skill.cooking',
    threshold: 50,
    giver: 'npc.dagny',
    objective: { kind: 'craft', recipe: 'recipe.miners_stew', minQuality: 2 },
    intro:
      'The miners up north eat better than we do, and I will not have it. Cook me a miners stew of Superior quality.',
    hint: 'Dagny wants a miners stew of Superior quality.',
    button: 'The northern pot.',
    estMinutes: 15,
  },
  {
    skill: 'skill.tailoring',
    threshold: 50,
    giver: 'npc.perrin',
    objective: { kind: 'craft', recipe: 'recipe.robe_heat', minQuality: 2 },
    intro:
      'Heat cloth is the hardest weave there is. Make a heat robe of Superior work and I will have nothing left to teach you.',
    hint: 'Perrin wants a heat robe of Superior work.',
    button: 'The heat robe.',
    estMinutes: 15,
  },
  {
    skill: 'skill.alchemy',
    threshold: 50,
    giver: 'npc.vell',
    objective: { kind: 'craft', recipe: 'recipe.potion_health_xl', minQuality: 2 },
    intro:
      'The greatest draught of health is a fussy thing. Brew one of Superior quality, and the shelf is yours.',
    hint: 'Vell wants a greatest health draught of Superior quality.',
    button: 'The great draught.',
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
    intro:
      'A spear is a way over things as well as through them. Vault three times in one fight and land on your feet.',
    hint: 'Halvard wants three vaults in one fight.',
    button: 'The vault.',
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
    intro:
      'Catch the blow and keep it. Three counter grips in one fight, and you will never need a weapon on the quay.',
    hint: 'Brannagh wants three counter grips in one fight.',
    button: 'The grip.',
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
    intro:
      'Getting out of the way is half of it. Answering is the other half. Four ripostes in one fight.',
    hint: 'Sprat wants four ripostes in one fight.',
    button: 'The answer.',
    estMinutes: 15,
  },
  {
    skill: 'skill.athletics',
    threshold: 50,
    giver: 'npc.maren',
    objective: {
      kind: 'reach',
      room: SR_MINIS[4].roomId('g3'),
      from: 'fixture.waystone',
      withinTicks: 150 * 30,
    },
    intro:
      "The tower has a top. Touch the stone in the square and be in the Gull Tower's highest room in two and a half minutes.",
    hint: 'Maren wants a run from a Waystone to the top of the Gull Tower in two and a half minutes.',
    button: 'The top of the tower.',
    estMinutes: 15,
  },
  {
    skill: 'skill.deciphering',
    threshold: 50,
    giver: 'npc.abel',
    objective: { kind: 'read', fixtures: [...IV_GATE_RUNES], count: 3 },
    intro:
      'The old engineers up north cut runes into the stones on the road to their gate. Read all three. Nobody here can.',
    hint: 'Abel wants the three gate stones on the road to the Highgate read.',
    button: 'The gate stones.',
    estMinutes: 15,
  },
  {
    skill: 'skill.farming',
    threshold: 50,
    giver: 'npc.ruth',
    objective: { kind: 'harvest', distinct: 5, minQuality: 2 },
    intro:
      'One good crop is luck. Five is farming. Harvest five different crops, one of them Superior, and you can have the east field.',
    hint: 'Ruth wants five different crops harvested, one of them Superior.',
    button: 'The five crops.',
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

/** The strings the table makes: the giver's words, the clue and the player's button. */
export function saltreachTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of SALTREACH_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
