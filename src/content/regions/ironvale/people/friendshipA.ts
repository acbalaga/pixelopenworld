import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 = 30) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Greta, Dirk, Brannoc, Ada, Gunnhild, Bjarte, Teodor, Hask, Cass, Vintor. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.greta',
    reply: {
      loved:
        'A garnet ring. I will wear it to the next council and watch them all pretend not to look.',
      liked: 'Thank you. A mayor runs on small kindnesses and strong tea.',
      neutral: 'Thank you. I will find a place for it.',
      disliked: 'I will not refuse it, but I would rather not keep it on the desk.',
    },
    unlocks: [
      {
        at: 1,
        line: "Greta gives you a pot of the council's good tea.",
        grant: { item: 'item.herb_tea', qty: 3 },
      },
      {
        at: 3,
        line: "Greta gives you a share of the town's coal store.",
        grant: { item: 'item.coal', qty: 5 },
      },
      {
        at: 5,
        line: "Greta leaves a loaf from the town ovens at the mayor's door for you every day.",
        help: { kind: 'item', item: 'item.bakers_loaf', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('mining')],
        line: 'Dirk says you came up with more than you went down with. Good. The town eats on ore.',
      },
      {
        if: [skill('bartering', 40)],
        line: 'Marta says you drive a hard bargain. Do not drive it too hard with my traders.',
      },
    ],
    events: {
      2: [
        'The stamp mill was here before the town. We built the square around it because nobody could move it.',
        'Every family in Anvil Rest has a name on the old shift board. Mine is three times.',
        'A mayor is mostly a person who listens to arguments about water and ore. I like it more than I say.',
        'Come to the square at dusk some time. The forges go red all at once. It is the best hour.',
      ],
      4: [
        'My mother was mayor before me. She used to say a town is a mine you live on top of.',
        'Dig too fast and it falls in. Dig too slow and it starves.',
        'I think of that every time someone asks for a new shaft.',
        'You are one of the ones who digs at the right speed. I notice these things.',
      ],
    },
  },
  {
    npc: 'npc.dirk',
    reply: {
      loved:
        'A deepiron pick. Balanced like a good hammer. Thank you. I will hang my old one in the canteen.',
      liked: 'Good. That goes on the shift board as a kindness.',
      neutral: 'Thanks. It will be useful down there, somehow.',
      disliked: 'That is no good to a miner. Take it up to the town.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Dirk gives you a few flasks of lamp oil from the shift store.',
        grant: { item: 'item.lantern_oil', qty: 3 },
      },
      {
        at: 3,
        line: 'Dirk gives you a load of good cobalt ore.',
        grant: { item: 'item.cobalt_ore', qty: 4 },
      },
      {
        at: 5,
        line: 'Dirk leaves a lump of coal by the canteen door for you every day.',
        help: { kind: 'item', item: 'item.coal', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('delving')],
        line: 'Nan says you touched the bottom of the second shaft in the dark. She does not say that about many.',
      },
      {
        if: [skill('mining', 40)],
        line: 'You cut a clean face now. I can tell from the spoil you leave.',
      },
    ],
    events: {
      2: [
        'Copperbottom was six huts and a hole when I came. Now it is six huts and six holes.',
        'The shift bell rings at dawn and at dusk. Between those, the mountain decides.',
        'I lost two friends down Number Nine before it was shut. I do not go near it.',
        'Bring up ore and come back up yourself. That is the whole of the job.',
      ],
      4: [
        'My father was a captain here. He used to whistle in the shafts so the crews knew where he was.',
        'I whistle too. Badly. The crews say it is the worst sound in the valley.',
        'But they always know where I am, and I always know where they are.',
        'If you ever hear it down there, follow it. It goes up.',
      ],
    },
  },
  {
    npc: 'npc.brannoc',
    reply: {
      loved: 'Deepiron. The real thing. I could cry, if smiths did that. Thank you.',
      liked: 'Good metal is never wasted on me. Thank you.',
      neutral: 'Thank you. It will sit on the bench until it finds a use.',
      disliked: 'That is not fit for a forge. Get it out of my sight, kindly.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Brannoc gives you a bag of good iron rivets.',
        grant: { item: 'item.rivets', qty: 4 },
      },
      {
        at: 3,
        line: 'Brannoc gives you two cobalt ingots from his own stock.',
        grant: { item: 'item.cobalt_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Brannoc mends one thing of yours at the great forge for free, once a day.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('smithing')],
        line: 'You made that cobalt pick yourself. I checked the hammer marks. Good marks.',
      },
      {
        if: [skill('smithing', 60)],
        line: 'You hit like you mean it now. The anvil knows the difference.',
      },
    ],
    events: {
      2: [
        'The great forge has been lit every morning for forty years. My master struck her first, and now I do.',
        'People think smithing is strength. It is mostly patience and a good ear.',
        'Iron sings when it is ready. Cobalt hums. Deepiron says nothing, so you have to watch the color.',
        'Come and stand by the mouth some evening. You learn more watching than talking.',
      ],
      4: [
        'I made a sword for the Oath once that broke on its first parry. I still have the pieces.',
        'I keep them on the shelf over the bellows. To remind me.',
        'Every blade I make now, I think of that one.',
        'You will make one like it someday. Keep the pieces. It helps.',
      ],
    },
  },
  {
    npc: 'npc.ada',
    reply: {
      loved: 'A guarded lantern, and well made. You know what that means to me. Thank you.',
      liked: 'Good fittings never go to waste in the works.',
      neutral: 'Thank you. It goes in the bin marked useful, eventually.',
      disliked: 'The Union cannot use that. I will find someone who can.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ada gives you a handful of brass fittings.',
        grant: { item: 'item.brass_fittings', qty: 2 },
      },
      {
        at: 3,
        line: 'Ada gives you a repair kit from the Union store.',
        grant: { item: 'item.repair_kit', qty: 2 },
      },
      {
        at: 5,
        line: 'Ada leaves a bag of rivets at the works for you every day.',
        help: { kind: 'item', item: 'item.rivets', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tinkering')],
        line: 'Your guarded lamp is on the Union shelf now. As an example. Of the right way.',
      },
      {
        if: [skill('tinkering', 40)],
        line: 'You stop and think before you tighten a screw now. That is most of the job.',
      },
    ],
    events: {
      2: [
        'The Brass Union started as six tinkers who were tired of being paid in ore.',
        'Now we have a hall, a seal, and opinions about every pump in the valley.',
        'The rails are ours, mostly. Jory says they are his. We let him think so.',
        'If something in Ironvale clanks, someone in this room has fixed it twice.',
      ],
      4: [
        'I built my first engine out of a kettle and a cart wheel. It nearly took the roof off.',
        'My mother put the roof back and gave me a workbench, instead of a scolding.',
        'I think about that whenever an apprentice breaks something.',
        'Break things here, if you must. Just tell me first.',
      ],
    },
  },
  {
    npc: 'npc.gunnhild',
    reply: {
      loved: 'A deepiron maul. This is a gift for a captain. Thank you. The Oath will see it.',
      liked: 'Good. A soldier never says no to that.',
      neutral: 'Thank you. The yard will find a use.',
      disliked: 'That is soft. The Oath has no use for soft things.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Gunnhild gives you a strip of roast meat from the barracks fire.',
        grant: { item: 'item.roast_meat', qty: 3 },
      },
      {
        at: 3,
        line: 'Gunnhild gives you a set of iron greaves from the armory.',
        grant: { item: 'item.greaves_iron', qty: 1 },
      },
      {
        at: 5,
        line: 'Gunnhild leaves a ration at the armory door for you every day.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('heavy_arms')],
        line: 'Three golems, a maul and nothing else. Teodor still does not believe it. I do.',
      },
      {
        if: [skill('shieldcraft', 40)],
        line: 'Bjarte says your shield is up before you think about it now. Good.',
      },
    ],
    events: {
      2: [
        'The Oath keeps the north road. Not the town, not the mines. The road.',
        'If the road stays open, the ore goes south and the bread comes north. That is the whole of it.',
        'We do not ask where people come from. We ask if they will stand on the wall when the bell goes.',
        'You stood. I noticed.',
      ],
      4: [
        'I came to Oathhold with nothing but a borrowed maul and a bad temper.',
        'The old captain kept the maul and kept me, and wore down the temper.',
        'When she gave me the captaincy, she gave the maul back.',
        'It hangs over my bunk. Some day it will go to someone else. Not yet.',
      ],
    },
  },
  {
    npc: 'npc.bjarte',
    reply: {
      loved: 'A wall shield. Heavy as a promise. Thank you, truly.',
      liked: 'That is welcome in the yard. Thank you.',
      neutral: 'Thank you. I will find it a peg.',
      disliked: 'That will not stop an arrow, or a bad day. Keep it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Bjarte gives you a roll of heavy leather for straps.',
        grant: { item: 'item.leather', qty: 2 },
      },
      {
        at: 3,
        line: 'Bjarte gives you an iron shield from the yard racks.',
        grant: { item: 'item.shield_iron', qty: 1 },
      },
      {
        at: 5,
        line: 'Bjarte leaves a loaf from the barracks at the yard gate for you every day.',
        help: { kind: 'item', item: 'item.bakers_loaf', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('shieldcraft')],
        line: "Five blows, one fight, and you did not move a step. That is a shieldwarden's answer.",
      },
      {
        if: [skill('athletics', 40)],
        line: 'You get up the yard wall faster than my recruits. Show them how, some time.',
      },
    ],
    events: {
      2: [
        'A shield is not a wall. A wall cannot move. A shield goes where it is needed.',
        'I tell the recruits that every morning. Most of them think I mean the shield.',
        'I mean them.',
        'Come and drill with us, some dawn. You will hate it, and then you will be better.',
      ],
      4: [
        'I lost an eye on the pass road, years back. It is why I stand to the left of everyone.',
        'The captain asked if I wanted to leave the Oath after. I said no.',
        'A shieldwarden does not need two eyes. They need to be in the right place.',
        'You are often in the right place. That is not luck. Keep it up.',
      ],
    },
  },
  {
    npc: 'npc.teodor',
    reply: {
      loved:
        'An oathblade. You do not give those lightly. Neither shall I take it lightly. Thank you.',
      liked: 'A thoughtful gift. Thank you.',
      neutral: 'Thank you. It will go beside the others.',
      disliked: 'That is a hammer. I do not hold hammers.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Teodor gives you a good whetstone.',
        grant: { item: 'item.whetstone', qty: 3 },
      },
      {
        at: 3,
        line: 'Teodor gives you a steel sword from the armory, well kept.',
        grant: { item: 'item.sword_steel', qty: 1 },
      },
      {
        at: 5,
        line: 'Teodor leaves a whetstone at the armory door for you every week.',
        help: { kind: 'item', item: 'item.whetstone', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('blades')],
        line: 'Three fell wolves and not a scratch. The yard has been quieter since. They are thinking.',
      },
      {
        if: [skill('evasion', 40)],
        line: 'You step off the line now instead of backwards. Good. Backwards is where the wall is.',
      },
    ],
    events: {
      2: [
        'I teach the sword at Oathhold because nobody else would stand still long enough.',
        'Most come for a week. They want to swing. I want them to wait.',
        'The ones who stay learn that the waiting is the swing.',
        'You stayed. Sit, if you want. Watch them fail. It is instructive.',
      ],
      4: [
        'I was a duelist in the south once. I was very good, and very proud.',
        'I lost to a farmer with a hayfork. He did not know any rules, so he did not follow mine.',
        'I came north after that, to learn the parts I had skipped.',
        'Do not tell the recruits. They think I was born here.',
      ],
    },
  },
  {
    npc: 'npc.hask',
    reply: {
      loved: 'Deep stone essence. I can hear it from here. Thank you, friend.',
      liked: 'The stone likes that. So do I.',
      neutral: 'Thank you. The cut will hold it.',
      disliked: 'That is wind and feathers. Stone has no time for it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hask gives you a pouch of clay from the cut.',
        grant: { item: 'item.clay', qty: 4 },
      },
      {
        at: 3,
        line: 'Hask gives you a shard of good quartz.',
        grant: { item: 'item.quartz', qty: 2 },
      },
      {
        at: 5,
        line: 'Hask leaves a little stone essence at the cut for you every week.',
        help: { kind: 'item', item: 'item.essence_stone', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('stone')],
        line: 'Four beetles with stone alone. The cut talked about it all day. In its way.',
      },
      {
        if: [skill('mining', 40)],
        line: 'You cut along the grain now. The stone is grateful. So am I.',
      },
    ],
    events: {
      2: [
        'People think the quarry is quiet. It is the loudest place in the valley, if you listen.',
        'Every block creaks before it splits. Every face settles at night.',
        'I call it stonecalling. The others call it talking to rocks.',
        'They are both right.',
      ],
      4: [
        'When I was small, a face came down where I was playing. I heard it go, a heartbeat before.',
        'I ran, and I lived, and I have been listening ever since.',
        'My father said I was lucky. My grandmother said I was called.',
        'I think she was right. I still hear it, every time.',
      ],
    },
  },
  {
    npc: 'npc.cass',
    reply: {
      loved: 'Deep ember essence. It is warm in the hand. Thank you, I mean it.',
      liked: 'That will feed the furnace well. Thank you.',
      neutral: 'Thank you. It will find a use near the pour.',
      disliked: 'That would put my fire out. Keep it away from the smelters.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Cass gives you a few lumps of ember coal.',
        grant: { item: 'item.ember_coal', qty: 3 },
      },
      {
        at: 3,
        line: 'Cass gives you an iron ingot from the morning pour.',
        grant: { item: 'item.iron_ingot', qty: 3 },
      },
      {
        at: 5,
        line: 'Cass leaves a lump of coal at the smelters for you every day.',
        help: { kind: 'item', item: 'item.coal', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('ember')],
        line: 'Four snakes, ember and nothing else. You keep the fire where you point it now.',
      },
      {
        if: [skill('smithing', 40)],
        line: 'Brannoc says your ingots are clean. That is the smelter talking, so thank you.',
      },
    ],
    events: {
      2: [
        'A smelter is a furnace that has been told what to do. The trick is making it listen.',
        'The springs give us heat for free, almost. We only have to stoke the last part.',
        'Sulla says I smell of slag. I say she smells of sulfur. We are both right.',
        'Come and watch a pour, some dusk. Stand where I tell you.',
      ],
      4: [
        'My first pour went wrong. The mould cracked and the iron ran across the floor like water.',
        'Nobody was hurt, but I cried in the bathhouse for an hour.',
        'Sulla brought me tea and said every keeper cracks a mould once.',
        'She lied. Most never do. I am glad she said it anyway.',
      ],
    },
  },
  {
    npc: 'npc.vintor',
    reply: {
      loved: 'Rune dust, and fine. You know where to find the good kind. Thank you.',
      liked: 'A kind thought. The runes approve, and so do I.',
      neutral: 'Thank you. It will rest on the shelf with the others.',
      disliked: 'That will not take a rune. It will not even take a polish.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Vintor gives you a pinch of spark dust.',
        grant: { item: 'item.spark_dust', qty: 3 },
      },
      {
        at: 3,
        line: 'Vintor gives you a vial of rune dust.',
        grant: { item: 'item.rune_dust', qty: 2 },
      },
      {
        at: 5,
        line: 'Vintor leaves a pinch of rune dust at the rune house for you every week.',
        help: { kind: 'item', item: 'item.rune_dust', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('enchanting')],
        line: 'Your second ward is holding. I checked it while you were not looking. Forgive me.',
      },
      {
        if: [skill('deciphering', 40)],
        line: 'You read the old marks on the forge stones? Few can. Fewer bother.',
      },
    ],
    events: {
      2: [
        'Iron holds a rune well, but it remembers the hand that set it.',
        'A careless rune on a good blade will sulk for years.',
        'That is why I work slowly, and why the smiths complain.',
        'Sit and watch one set, if you like. It hums when it takes.',
      ],
      4: [
        'I came to Ironvale to study the old forge marks. I meant to stay a season.',
        'That was nineteen winters ago. The marks are still not all read.',
        'Some of them are only names. Some are warnings. Some I am not sure about.',
        'I will show you one, some day, when you have the patience for it.',
      ],
    },
  },
];
