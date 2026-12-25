import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * The Crown's Trials (POW-M9-08, regions/08-the-crown): rank 75 for the last six skills, one from each
 * hermit. The same pattern as the earlier tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/skills.ts` adds the words, and the region's dialogue adds each giver's offer, once the rank 50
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
    intro:
      'Those things on the roofs were holding up a gutter once. Then they got ideas. Take down three, with something heavy and nothing else. And you are not to be under one when it lands. If it touches you, that is a wall you did not look at, and you start again.',
    hint: 'Maud, at the leaning wall, wants three Gargoyles put down with a heavy weapon alone, untouched.',
    button: 'The three gargoyles.',
    estMinutes: 20,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 75,
    giver: 'npc.aldous',
    objective: { kind: 'perform', action: 'parry', count: 8, inOneFight: true },
    intro:
      'Anybody can hold a gate for a minute. I have held this one for twenty six years, and the trick is that you never do more than one blow at a time. Turn eight of them aside, in the one fight. I will be able to tell. It is in the shoulders.',
    hint: 'Aldous, at the western gate, wants eight blows turned aside in a single fight.',
    button: 'The eight blows.',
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
    intro:
      'Those poor footmen. All that walking up and down. They are stone, dear, they would much sooner lie still, and nobody has asked them properly. Ask four. Stone, and only stone. Anything else is shouting.',
    hint: 'Hester, on the drifting stone, wants four Footmen laid to rest with Stone alone.',
    button: 'The four footmen.',
    estMinutes: 20,
  },
  {
    skill: 'skill.logging',
    threshold: 75,
    giver: 'npc.ambrose',
    objective: { kind: 'gather', item: 'item.crownwood_log', count: 12 },
    intro:
      'Crownwood does not hurry, and it does not care for people who do. Twelve logs, by your own hand. You will find that the first four take you all morning, and then you will stop fighting it. That is the test. The rest is only carrying.',
    hint: 'Ambrose, at the lodge in the crownwood, wants twelve crownwood logs cut by your own hand.',
    button: 'The twelve logs.',
    estMinutes: 20,
  },
  {
    skill: 'skill.leadership',
    threshold: 75,
    giver: 'npc.winifred',
    objective: { kind: 'lead', count: 1, foes: 6, members: 3, noneDown: true },
    intro:
      'It is not about being in front. Any fool can be in front. Take people out with you, and call it right, when it is loud, and they are looking at you. And then bring them all back. I will want to know how many. It had better be the same number.',
    hint: 'Winifred, at First Camp, wants to see a party led well in one hard fight.',
    button: 'The same number back.',
    estMinutes: 20,
  },
  {
    skill: 'skill.taming',
    threshold: 75,
    giver: 'npc.roswell',
    objective: { kind: 'tame', conditions: 6 },
    intro:
      'I do not want to know how MANY. Everybody tells me how many. I want to know what they asked you for. One wants it to be raining. One wants its mother to go away. Win over six, and let every one of them have wanted something different.',
    hint: 'Roswell, at the Lightning House, wants six creatures tamed, each on terms of its own.',
    button: 'The six different askings.',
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

/** The strings the table makes: the giver's words, the clue and the player's button. */
export function crownTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of CROWN_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
