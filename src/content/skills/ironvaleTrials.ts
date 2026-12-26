import { IRONVALE_MINES } from '../world/mines/ironvale';
import { rankTrialButton, rankTrialId, type RankTrial } from './whisperwoodTrials';
import type { TrialDef } from './types';

/**
 * Ironvale's Trials (POW-M8-08 part C1, regions/04-ironvale section 9): rank 30 for twelve skills
 * and rank 50 for Mining, Smithing and Tinkering, the region's signature skills. The same pattern
 * as Whisperwood's and Saltreach's tables: `skills/index.ts` adds the defs to `TRIALS`,
 * `strings/skills.ts` adds the words, and the region's dialogue adds each giver's offer.
 *
 * Voice: plain, dry, no lore. No em dashes.
 */

/** The second Copperbottom shaft: three levels, the lowest dark. Nan's test goes to its bottom. */
const COPPERBOTTOM_2 = IRONVALE_MINES[1];
/** The old works: three levels, unpropped. Nan's rank 50 test goes to its bottom. */
const OLD_WORKS = IRONVALE_MINES[5];

export const IRONVALE_TRIALS: readonly RankTrial[] = [
  {
    skill: 'skill.mining',
    threshold: 30,
    giver: 'npc.dirk',
    objective: { kind: 'gather', tag: 'mining', count: 12 },
    intro:
      'A miner is someone who comes up with more than they went down with. Bring up twelve loads from any face, any shaft, and I will put your name on the board.',
    hint: 'Dirk, at Copperbottom, wants twelve loads mined.',
    button: 'The twelve loads.',
    estMinutes: 10,
  },
  {
    skill: 'skill.mining',
    threshold: 50,
    giver: 'npc.dirk',
    objective: { kind: 'gather', item: 'item.deepiron_ore', count: 6 },
    intro:
      'Deepiron sits where the air is thin and the lamps are few. Six pieces of it, cut by your own hand, and you are a captain in all but the hat.',
    hint: 'Dirk wants six pieces of deepiron ore mined.',
    button: 'The deep ore.',
    estMinutes: 20,
  },
  {
    skill: 'skill.smithing',
    threshold: 30,
    giver: 'npc.brannoc',
    objective: { kind: 'craft', recipe: 'recipe.pick_cobalt', minQuality: 1 },
    intro:
      'Cobalt is stubborn when it is cold and sulky when it is hot. Make me a cobalt pick, Fine or better, and I will let you near the great forge.',
    hint: 'Brannoc, at the great forge, wants a cobalt pick made Fine or better.',
    button: 'The cobalt pick.',
    estMinutes: 15,
  },
  {
    skill: 'skill.smithing',
    threshold: 50,
    giver: 'npc.brannoc',
    objective: { kind: 'craft', recipe: 'recipe.sword_deepiron', minQuality: 2 },
    intro:
      'Anyone can make a deepiron sword. Make me one that I would carry: Superior, or do not bother showing me.',
    hint: 'Brannoc wants a deepiron sword made Superior or better.',
    button: 'The deepiron blade.',
    estMinutes: 20,
  },
  {
    skill: 'skill.tinkering',
    threshold: 30,
    giver: 'npc.ada',
    objective: { kind: 'craft', recipe: 'recipe.lantern_guarded', minQuality: 1 },
    intro:
      'Below the first level a naked flame is a bad idea with a short ending. Build me a guarded lantern, Fine or better, and the Union will know you think before you strike.',
    hint: 'Ada, at the Brass Union works, wants a guarded lantern made Fine or better.',
    button: 'The guarded lamp.',
    estMinutes: 15,
  },
  {
    skill: 'skill.tinkering',
    threshold: 50,
    giver: 'npc.ada',
    objective: { kind: 'craft', recipe: 'recipe.amulet_fire_opal', minQuality: 2 },
    intro:
      'A fire opal will not sit in a setting that is a hair out. Set one for me, Superior, and the Union has a new master on its books.',
    hint: 'Ada wants a fire opal amulet made Superior or better.',
    button: 'The opal setting.',
    estMinutes: 20,
  },
  {
    skill: 'skill.heavy_arms',
    threshold: 30,
    giver: 'npc.gunnhild',
    objective: {
      kind: 'defeat',
      creature: 'creature.gravel_golem',
      count: 3,
      only: { weapon: 'heavy' },
    },
    intro:
      'A sword skips off a golem. A maul goes through. Break three gravel golems with a heavy weapon and nothing else, and the Oath will want you on the wall.',
    hint: 'Gunnhild, at Oathhold, wants three Gravel Golems broken with a heavy weapon.',
    button: 'The three golems.',
    estMinutes: 15,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 30,
    giver: 'npc.bjarte',
    objective: { kind: 'perform', action: 'parry', count: 5, inOneFight: true },
    intro:
      'A shield is a wall you carry. Turn five blows in one fight, and stand where you started when it is done.',
    hint: 'Bjarte, in the Oathhold yard, wants five blows parried in one fight.',
    button: 'The five blows.',
    estMinutes: 10,
  },
  {
    skill: 'skill.blades',
    threshold: 30,
    giver: 'npc.teodor',
    objective: {
      kind: 'defeat',
      creature: 'creature.fell_wolf',
      count: 3,
      only: { weapon: 'blades' },
      untouched: true,
    },
    intro:
      'A fell wolf will tell you every mistake you make, with its teeth. Put down three with a blade and do not let one touch you.',
    hint: 'Teodor, at Oathhold, wants three Fell Wolves put down with a blade, untouched.',
    button: 'The three wolves.',
    estMinutes: 15,
  },
  {
    skill: 'skill.stone',
    threshold: 30,
    giver: 'npc.hask',
    objective: {
      kind: 'defeat',
      creature: 'creature.rock_beetle',
      count: 4,
      only: { element: 'stone' },
    },
    intro:
      'Rock answers rock. Crack four beetles in the cut with nothing but the stone in your hands, and the quarry will listen to you.',
    hint: 'Hask, at the Quarry Cut, wants four Rock Beetles cracked with Stone alone.',
    button: 'The four beetles.',
    estMinutes: 10,
  },
  {
    skill: 'skill.ember',
    threshold: 30,
    giver: 'npc.cass',
    objective: {
      kind: 'defeat',
      creature: 'creature.scree_snake',
      count: 4,
      only: { element: 'ember' },
    },
    intro:
      'A furnace is fire told where to go. Put down four scree snakes with ember alone, and keep it where you point it.',
    hint: 'Cass, at the Cinderwell smelters, wants four Scree Snakes put down with Ember alone.',
    button: 'The four snakes.',
    estMinutes: 10,
  },
  {
    skill: 'skill.enchanting',
    threshold: 30,
    giver: 'npc.vintor',
    objective: { kind: 'craft', recipe: 'recipe.enchant_defense_2', minQuality: 0 },
    intro:
      'Iron takes a rune the way a mule takes a saddle: once it trusts you. Set a second ward on something, and I will show you the third.',
    hint: 'Vintor, at the rune house, wants a second-rank ward enchanted onto a piece of gear.',
    button: 'The second ward.',
    estMinutes: 10,
  },
  {
    skill: 'skill.delving',
    threshold: 30,
    giver: 'npc.nan',
    objective: {
      kind: 'reach',
      room: COPPERBOTTOM_2.roomId('l3a'),
      from: 'fixture.mn2_mouth',
      withinTicks: 6 * 60 * 30,
    },
    intro:
      'The second shaft goes three levels down and the last one has no lamp. Go in at the headframe and touch the bottom inside six minutes. Bring your own light.',
    hint: 'Nan, at the Copperbottom canteen, wants the second shaft gone down to its lowest level within six minutes.',
    button: 'The bottom level.',
    estMinutes: 10,
  },
  {
    skill: 'skill.husbandry',
    threshold: 30,
    giver: 'npc.bryn',
    objective: { kind: 'tend', kinds: 3, minHearts: 3 },
    intro:
      'Ponies know who looks after them. Bring in goods from three kinds of animal, each from a pen with a beast that trusts you, and I will let you near mine.',
    hint: 'Bryn, at the pony pens on the Fells, wants goods from three kinds of animal, each with three hearts.',
    button: 'The three pens.',
    estMinutes: 15,
  },
  {
    skill: 'skill.heavy_arms',
    threshold: 50,
    giver: 'npc.gunnhild',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.heavy_quake',
      count: 3,
      inOneFight: true,
    },
    intro:
      'A heavy weapon should move the ground. Quake three times in one fight, and the Oath will hear it from the hall.',
    hint: 'Gunnhild wants three quakes in one fight.',
    button: 'The quake.',
    estMinutes: 15,
  },
  {
    skill: 'skill.shieldcraft',
    threshold: 50,
    giver: 'npc.bjarte',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.shieldcraft_reflect',
      count: 3,
      inOneFight: true,
    },
    intro:
      'A shield that only stops a blow is half a shield. Send three back where they came from, in one fight.',
    hint: 'Bjarte wants three blows reflected in one fight.',
    button: 'The reflection.',
    estMinutes: 15,
  },
  {
    skill: 'skill.blades',
    threshold: 50,
    giver: 'npc.teodor',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.blades_rend',
      count: 3,
      inOneFight: true,
    },
    intro:
      'The first touch wins a bout. The rend wins a fight. Rend three times in one fight, and you will have nothing to learn from me.',
    hint: 'Teodor wants three rends in one fight.',
    button: 'The rend.',
    estMinutes: 15,
  },
  {
    skill: 'skill.stone',
    threshold: 50,
    giver: 'npc.hask',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.stone_stoneskin',
      count: 3,
      inOneFight: true,
    },
    intro:
      'The stone will hold you up if you ask it to. Take on stoneskin three times in one fight, and stand.',
    hint: 'Hask wants stoneskin taken three times in one fight.',
    button: 'The stoneskin.',
    estMinutes: 15,
  },
  {
    skill: 'skill.ember',
    threshold: 50,
    giver: 'npc.cass',
    objective: {
      kind: 'perform',
      action: 'technique',
      technique: 'technique.ember_fire_field',
      count: 3,
      inOneFight: true,
    },
    intro:
      'Fire you throw is gone. Fire you lay down stays. Lay three fire fields in one fight and do not stand in them.',
    hint: 'Cass wants three fire fields laid in one fight.',
    button: 'The fire field.',
    estMinutes: 15,
  },
  {
    skill: 'skill.enchanting',
    threshold: 50,
    giver: 'npc.vintor',
    objective: { kind: 'craft', recipe: 'recipe.enchant_power_2', minQuality: 0 },
    intro:
      'Defense was the easy half. Put strength into a piece, the greater rune of power, and bring it to me.',
    hint: 'Vintor wants the greater rune of power set on a piece.',
    button: 'The power rune.',
    estMinutes: 15,
  },
  {
    skill: 'skill.delving',
    threshold: 50,
    giver: 'npc.nan',
    objective: {
      kind: 'reach',
      room: OLD_WORKS.roomId('l3a'),
      from: 'fixture.mn6_mouth',
      withinTicks: 5 * 60 * 30,
    },
    intro:
      'The old works go deeper than Copperbottom and nobody props them now. Be at the bottom within five minutes of the top.',
    hint: "Nan wants the old works' lowest level reached within five minutes of its mouth.",
    button: 'The old works.',
    estMinutes: 15,
  },
  {
    skill: 'skill.husbandry',
    threshold: 50,
    giver: 'npc.bryn',
    objective: { kind: 'tend', kinds: 4, minHearts: 5 },
    intro:
      'A beast at five hearts trusts you with its life. Keep four kinds that do, and the Fells are yours to graze.',
    hint: 'Bryn wants goods from four kinds of animal, each with one at five hearts.',
    button: 'The trusted herd.',
    estMinutes: 15,
  },
  // Leadership's middle tests (POW-M9-08). A mayor counts heads for a living.
  {
    skill: 'skill.leadership',
    threshold: 30,
    giver: 'npc.greta',
    objective: { kind: 'lead', count: 3, noneDown: true },
    intro:
      'I send forty people down a hole every morning and I count them at the top every night. So I will ask you for the same. Three fights with a party, and in each one everybody who started it is on their feet at the end.',
    hint: 'Greta, the mayor of Anvil Rest, wants three fights won with a party and nobody down.',
    button: 'The three head counts.',
    estMinutes: 12,
  },
  {
    skill: 'skill.leadership',
    threshold: 50,
    giver: 'npc.greta',
    objective: { kind: 'lead', count: 2, foes: 4, members: 2, noneDown: true },
    intro:
      'Now do it when it goes wrong. Two people with you at the least, four creatures or more in the one fight, and the count still comes out right. Twice, so that I know it was not the weather.',
    hint: 'Greta wants two fights won against four or more, with two people beside you and nobody down.',
    button: 'The count when it goes wrong.',
    estMinutes: 15,
  },
];

/** The Trial defs the table makes. */
export function ironvaleTrialDefs(): Record<string, TrialDef> {
  const out: Record<string, TrialDef> = {};
  for (const t of IRONVALE_TRIALS) {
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
export function ironvaleTrialStrings(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of IRONVALE_TRIALS) {
    const id = rankTrialId(t);
    out[`${id}.intro`] = t.intro;
    out[`${id}.hint`] = t.hint;
    out[rankTrialButton(t)] = t.button;
  }
  return out;
}
