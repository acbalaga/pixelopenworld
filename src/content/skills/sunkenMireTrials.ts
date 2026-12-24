import { BOG_COURT_BUILT, QUIET_ROWS_BUILT } from '../world/dungeons/sunkenMire';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Sunken Mire's Trials (POW-M9-03 part B, regions/05-sunken-mire section 9): rank 75 for nine skills,
 * the region's signature three (Alchemy, Hexing and Stealth) among them. The other rank 75 Trials go
 * to the three regions after this one. The same pattern as the earlier tables: `skills/index.ts`
 * adds the defs to `TRIALS`, `strings/skills.ts` adds the words, and the region's dialogue adds each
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
    intro:
      'Stillwater only works if nothing in it is in a hurry, and that goes for whoever is stirring. Brew me a draught of Superior grade. I will hold it up to the lamp, and if I can see the flame bend, you have it.',
    hint: 'Silas, at the Stills apothecary, wants a Stillwater draught brewed Superior or better.',
    button: 'The Stillwater draught.',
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
    intro:
      'A Peatman has been cursed by better than you, and it got up anyway. Lay four of them down with hexes and nothing else, and do not let one put a hand on you.',
    hint: 'Morwen, at the rune house, wants four Peatmen laid down with hexes alone, untouched.',
    button: 'The four Peatmen.',
    estMinutes: 20,
  },
  {
    skill: 'skill.stealth',
    threshold: 75,
    giver: 'npc.lisbet',
    objective: {
      kind: 'reach',
      room: QUIET_ROWS_BUILT.roomId('r4'),
      from: 'fixture.qr_mouth',
      withinTicks: 5 * MIN,
    },
    intro:
      'Being slow and quiet is easy. Go down the iron hatch in the straight ruins and be in the long stacks inside five minutes. Learn the rounds first. You will not have time to learn them on the way.',
    hint: 'Lisbet, at Halfway House, wants the long stacks of the Quiet Rows reached within five minutes of the hatch.',
    button: 'The long stacks.',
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
    intro:
      'Out here the bite is the small part and the poison is the rest of the week. Cleanse six times in a single fight. By the fifth you will want to stop, and that is the one I am asking about.',
    hint: "Bede, at the healer's house, wants six Cleanses in one fight.",
    button: 'The six Cleanses.',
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
    intro:
      'A Murk Eel was born in the water and thinks it owns it. Put three of them down with the water alone, and I will let you near the wheel.',
    hint: 'Nerys, on the Weir steps, wants three Murk Eels put down with Tide alone.',
    button: 'The three eels.',
    estMinutes: 20,
  },
  {
    skill: 'skill.foraging',
    threshold: 75,
    giver: 'npc.posy',
    objective: { kind: 'gather', item: 'item.moonwort', count: 8, phases: ['night'] },
    intro:
      'Moonwort is a night plant and it does not grow where it is comfortable. Bring yourself home with eight, picked in the dark by your own hand.',
    hint: 'Posy, at Lowlight, wants eight moonwort picked at night.',
    button: 'The eight moonwort.',
    estMinutes: 20,
  },
  {
    skill: 'skill.fishing',
    threshold: 75,
    giver: 'npc.roz',
    objective: { kind: 'gather', item: 'item.fish_swamp_gar', count: 2 },
    intro:
      'Swamp gar feed when the light is going or coming, and they have teeth for every minute of it. Land me two. If you still have your line and your fingers, come and say so.',
    hint: 'Roz, on the Lowlight jetty, wants two swamp gar landed.',
    button: 'The two gar.',
    estMinutes: 20,
  },
  {
    skill: 'skill.delving',
    threshold: 75,
    giver: 'npc.col',
    objective: {
      kind: 'reach',
      room: BOG_COURT_BUILT.roomId('c5'),
      from: 'fixture.bc_mouth',
      withinTicks: 8 * MIN,
    },
    intro:
      'There is a court under the quaking bog, and there are cells under the court. Be standing in the cells eight minutes after the steps. The peat closes what it opens, so do not stop to look at the pictures.',
    hint: 'Col, at the peat stacks, wants the cells of the Bog Court reached within eight minutes of its steps.',
    button: 'The cells.',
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
    intro:
      'My house is loud and I like it. But I once heard a singer put a whole brawl to sleep, and I have never forgotten it. Three lullabies in one fight, start to finish.',
    hint: 'Ivo, at the Dry Boot, wants three lullabies finished in one fight.',
    button: 'The three lullabies.',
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

/** The strings the table makes: the giver's words, the clue and the player's button. */
export function sunkenMireTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of SUNKEN_MIRE_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
