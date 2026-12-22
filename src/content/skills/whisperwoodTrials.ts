import { SPINNERS_BUILT } from '../world/dungeons/whisperwood';
import type { AuthoredTrial } from './dawnmeadowTrials';
import type { TrialDef } from './types';

/**
 * Whisperwood's Trials (POW-M8-03C, regions/02-whisperwood section 9): rank 30 for twelve skills,
 * and rank 50 for the region's three signature skills, Foraging, Taming and Archery. Written once
 * here, like Dawnmeadow's rank 15 table: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/skills.ts` adds the words, and the region's dialogue adds each giver's offer.
 *
 * The givers live in Whisperwood's pack, so a Trial here is only offered where that pack is loaded.
 * The Skills tab names the giver wherever the player is, so a player held at 29 knows who to find.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */
export interface RankTrial extends AuthoredTrial {
  threshold: 30 | 50;
}

export const WHISPERWOOD_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.foraging',
    threshold: 30,
    giver: 'npc.sorrel',
    objective: { kind: 'gather', tag: 'foraging', count: 12, phases: ['dawn'] },
    intro:
      'Anyone can fill a basket at noon. Pick me twelve things at first light, while the dew is still on them, and I will take you seriously.',
    hint: 'Sorrel, at the market stall, wants twelve finds foraged at dawn.',
    button: 'The dawn basket.',
    estMinutes: 10,
  },
  {
    skill: 'skill.foraging',
    threshold: 50,
    giver: 'npc.sorrel',
    objective: { kind: 'gather', tag: 'foraging', count: 20, phases: ['dusk', 'night'] },
    intro:
      'The dark changes what grows where. Bring in twenty finds between dusk and dawn, and mind your feet.',
    hint: 'Sorrel wants twenty finds foraged after dusk.',
    button: 'The night basket.',
    estMinutes: 15,
  },
  {
    skill: 'skill.taming',
    threshold: 30,
    giver: 'npc.ysolde',
    objective: { kind: 'tame', conditions: 4 },
    intro:
      'Every creature has its own terms. Win over four that ask four different things of you, and the pens are open to you.',
    hint: 'Ysolde, at the Lodge pens, wants four creatures tamed, each on its own terms.',
    button: 'The four terms.',
    estMinutes: 10,
  },
  {
    skill: 'skill.taming',
    threshold: 50,
    giver: 'npc.ysolde',
    objective: { kind: 'feed', creature: 'creature.fog_wolf', count: 3 },
    intro:
      'A Fog Wolf takes meat from a hand it does not fear. Feed three of them, by hand, and come back with all your fingers.',
    hint: 'Ysolde wants three Fog Wolves fed by hand.',
    button: 'The wolf test.',
    estMinutes: 15,
  },
  {
    skill: 'skill.archery',
    threshold: 30,
    giver: 'npc.hob',
    objective: {
      kind: 'defeat',
      creature: 'creature.cinderback_boar',
      count: 3,
      only: { weapon: 'archery' },
    },
    intro:
      'A boar comes at you in a straight line, which is a gift. Drop three Cinderbacks with arrows and nothing else.',
    hint: 'Hob, at the range, wants three Cinderback Boars brought down by arrow alone.',
    button: 'The boar shoot.',
    estMinutes: 10,
  },
  {
    skill: 'skill.archery',
    threshold: 50,
    giver: 'npc.hob',
    objective: {
      kind: 'defeat',
      creature: 'creature.briar_lynx',
      count: 2,
      only: { weapon: 'archery' },
      untouched: true,
    },
    intro:
      'A lynx does not come straight. Two Briar Lynx, arrows only, and not a scratch on you. Then you are an archer.',
    hint: 'Hob wants two Briar Lynx shot down without one touching you.',
    button: 'The lynx shoot.',
    estMinutes: 15,
  },
  {
    skill: 'skill.logging',
    threshold: 30,
    giver: 'npc.corran',
    objective: { kind: 'gather', item: 'item.ash_log', count: 6 },
    intro:
      'Ash is tough and it fights the axe. Fell me six ash logs and bring the arms to prove it.',
    hint: 'Corran, at the sawpit, wants six ash logs felled.',
    button: 'The ash test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.woodworking',
    threshold: 30,
    giver: 'npc.pim',
    objective: { kind: 'craft', recipe: 'recipe.lute_oak', minQuality: 1 },
    intro:
      'A lute is a box that has to sing. Make me one at the bench that is Fine or better. If it hums, I will hear it.',
    hint: 'Pim, at the carpentry, wants an oak lute made, Fine or better.',
    button: 'The lute test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.survival',
    threshold: 30,
    giver: 'npc.wick',
    objective: {
      kind: 'carry',
      item: 'item.lantern_oil',
      place: 'whisperwood.eaves',
      phases: ['night'],
    },
    intro:
      'The Eaves are a long walk in the dark. Carry a flask of lamp oil out to the milestone at night, and leave it for the morning lamps.',
    hint: 'Wick wants lamp oil carried out to the Eaves milestone at night.',
    button: 'The night walk.',
    estMinutes: 10,
  },
  {
    skill: 'skill.cartography',
    threshold: 30,
    giver: 'npc.greythorn',
    objective: { kind: 'explore', blocks: 250 },
    intro:
      'A map is only as good as the walking behind it. Put two hundred and fifty more squares of ground on yours.',
    hint: 'Greythorn, at the Lodge, wants a lot more of the map walked.',
    button: 'The long walk.',
    estMinutes: 10,
  },
  {
    skill: 'skill.stealth',
    threshold: 30,
    giver: 'npc.nightjar',
    // Spinner's Deep has a way round the web hall for the quiet. From there to the deep web, fast.
    objective: {
      kind: 'reach',
      room: SPINNERS_BUILT.roomId('s5'),
      from: SPINNERS_BUILT.portal('s1', 's3'),
      withinTicks: 180 * 30,
    },
    intro:
      'Under the Hollow Oak there is a way round the webs, if you are light enough to take it. Go round, and be at the deepest web within three minutes.',
    hint: "Nightjar wants the quiet way round Spinner's Deep taken, to the deepest web, within three minutes.",
    button: 'The quiet way.',
    estMinutes: 10,
  },
  {
    skill: 'skill.hexing',
    threshold: 30,
    giver: 'npc.ondine',
    objective: {
      kind: 'defeat',
      creature: 'creature.willow_wisp',
      count: 4,
      only: { element: 'hexing' },
    },
    intro:
      'A wisp is mostly light and a little spite. Put out four of them with hexes alone, and I will read your hand.',
    hint: 'Ondine, at the rune house, wants four Willow Wisps put out with hexes alone.',
    button: 'The wisp test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.mending',
    threshold: 30,
    giver: 'npc.liss',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.mending_ward',
      count: 4,
      inOneFight: true,
    },
    intro:
      'Mending after the blow is easy. Ward before it lands. Raise four wards in a single fight and keep your head.',
    hint: 'Liss, at the apothecary, wants four wards raised in one fight.',
    button: 'The ward test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.gale',
    threshold: 30,
    giver: 'npc.kestrel',
    objective: {
      kind: 'defeat',
      creature: 'creature.hollow_owl',
      count: 3,
      only: { element: 'gale' },
    },
    intro:
      'An owl rides the air better than you ever will. Bring down three Hollow Owls with the wind alone, and we will talk.',
    hint: 'Kestrel, at the Lookout Pine, wants three Hollow Owls brought down by wind alone.',
    button: 'The owl test.',
    estMinutes: 10,
  },
  {
    skill: 'skill.performance',
    threshold: 30,
    giver: 'npc.tansy',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.performance_lullaby',
      count: 3,
    },
    intro:
      'A hum fills a room. A lullaby empties one, gently. Sing three lullabies where they are needed, and the hearth is yours some evening.',
    hint: 'Tansy, at the inn, wants three lullabies sung.',
    button: 'The lullaby test.',
    estMinutes: 10,
  },
];

const skillName = (skill: string): string => skill.replace(/^skill\./, '');

/** A Trial's id: `trial.<skill>.<threshold>`. */
export const rankTrialId = (t: RankTrial): string => `trial.${skillName(t.skill)}.${t.threshold}`;

/** The player's button key in the giver's test menu. Rank 15 keys have no suffix. */
export const rankTrialButton = (t: RankTrial): string =>
  `dlg.rq.t_${skillName(t.skill)}_${t.threshold}`;

/** The Trial defs the table makes. */
export function whisperwoodTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of WHISPERWOOD_TRIALS) {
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
export function whisperwoodTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of WHISPERWOOD_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
