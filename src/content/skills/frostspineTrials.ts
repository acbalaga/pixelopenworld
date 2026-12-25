import { FS_CLOCK, FS_FAR_MARK } from '../pois/frostspineTrialSites';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Frostspine's Trials (POW-M9-05 part B, regions/06-frostspine section 9): rank 75 for nine skills,
 * the region's signature two (Survival and Athletics) among them. The eighteen rank 75 Trials left go
 * to the two regions after this one. The same pattern as the earlier tables: `skills/index.ts` adds
 * the defs to `TRIALS`, `strings/skills.ts` adds the words, and the region's dialogue adds each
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
    intro:
      'I have three iron stakes out on the White, a long way apart. Touch all three after dark, inside eight minutes of the first. There is no fire up there. If you come back with all your fingers I will not test you again.',
    hint: 'Eirik, at Base Camp, wants the three iron stakes on the White touched in one night, within eight minutes of the first.',
    button: 'The three stakes.',
    estMinutes: 20,
  },
  {
    skill: 'skill.athletics',
    threshold: 75,
    giver: 'npc.sunniva',
    objective: { kind: 'use', fixture: FS_CLOCK, count: 3, withinTicks: 4 * MIN },
    intro:
      "Foot of the Guides' Wall, top of the Guides' Wall, summit. There is a clock post at each, and you hit it as you go by. Four minutes! I know. I KNOW. Go and be sick somewhere first if you need to, I always do.",
    hint: "Sunniva, at Base Camp, wants the three clock posts from the foot of the Guides' Wall to the summit struck within four minutes.",
    button: 'The climb against the clock.',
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
    intro:
      'A snow leopard fights exactly as I would, if I had four feet and no manners. Three of them, with a blade, and if one of them lays a claw on you we begin again. I shall want to see your sleeves.',
    hint: 'Bram, at Bell Court, wants three Snow Leopards put down with a blade alone, untouched.',
    button: 'The three leopards.',
    estMinutes: 20,
  },
  {
    skill: 'skill.evasion',
    threshold: 75,
    giver: 'npc.kasper',
    objective: { kind: 'perform', action: 'perfectDodge', count: 6, inOneFight: true },
    intro:
      'Anyone can dodge once. The second is luck, and the third is habit. Six perfect dodges, in one fight, and do try to look as if you had somewhere better to be.',
    hint: 'Kasper, at Bell Court, wants six perfect dodges in one fight.',
    button: 'The six dodges.',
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
    intro:
      'A Rimehorn charges. That is all it does. Stand, and hold, and let it find the point. Three. If one touches you, you moved.',
    hint: 'Ingrid, at Bell Court, wants three Rimehorns put down with a polearm alone, untouched.',
    button: 'The three Rimehorns.',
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
    intro:
      'Wolves are very honest. They tell you what they are going to do, and then they do it. Put five down with your bare hands. Try not to be angry with them. I will know if you were angry.',
    hint: 'Oswin, in the cloister, wants five Rime Wolves put down with bare hands.',
    button: 'The five wolves.',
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
    intro:
      'An Ice Moth weighs nothing at all, and it goes where the wind goes. So be the wind. Six of them, with Gale and nothing else. Do not shout at it. It is only air, and it is shy.',
    hint: 'Yrsa, at the bell tower, wants six Ice Moths put down with Gale alone.',
    button: 'The six moths.',
    estMinutes: 20,
  },
  {
    skill: 'skill.cartography',
    threshold: 75,
    giver: 'npc.nils',
    objective: { kind: 'explore', blocks: 1000 },
    intro:
      'I have painted this mountain for twenty years, and there are still white places on the sheet. Some are snow. Some are only me, not having been. Uncover a thousand blocks of map, anywhere at all, and then come and tell me which kind it was.',
    hint: 'Nils, at the pilgrim market, wants a thousand blocks of the map uncovered.',
    button: 'The thousand blocks.',
    estMinutes: 20,
  },
  {
    skill: 'skill.husbandry',
    threshold: 75,
    giver: 'npc.dorte',
    objective: { kind: 'tend', kinds: 5, minHearts: 5 },
    intro:
      'One kind will love anybody who brings the bucket. Two is luck. You keep five kinds of beast, and every kind with one at five hearts, and bring me word that they are giving. Then I would trust you with mine.',
    hint: 'Dorte, at Snowline, wants goods from five kinds of animal, each with one at five hearts.',
    button: 'The five kinds.',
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

/** The strings the table makes: the giver's words, the clue and the player's button. */
export function frostspineTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of FROSTSPINE_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
