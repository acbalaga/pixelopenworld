import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 = 30) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const cleared = (boss: string) => ({ flag: `cleared:boss.${boss}` });
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Thessaly, Sorrel, Ysolde, Hob, Corran, Pim, Wick, Greythorn, Nightjar, Ondine. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.thessaly',
    reply: {
      loved: 'Oh. You have been paying attention. That is a rarer gift than the thing itself.',
      liked: 'Thank you. It will sit well in the Bole house.',
      neutral: 'Kind of you. I will find it a corner.',
      disliked: 'I will keep it, because you brought it. Please do not bring another.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Thessaly gives you a cup of woad tea from the Bole house pot.',
        grant: { item: 'item.woad_tea', qty: 1 },
      },
      {
        at: 3,
        line: 'Thessaly gives you a moss cake, wrapped in a leaf.',
        grant: { item: 'item.moss_cake', qty: 2 },
      },
      {
        at: 5,
        line: 'Thessaly leaves a cup of herb tea at the Bole house door for you every day.',
        help: { kind: 'item', item: 'item.herb_tea', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [cleared('mothwife')],
        line: 'The moths are calmer in the Wending since you went down. The lamplighter noticed before I did.',
      },
      {
        if: [passed('foraging')],
        line: 'Sorrel tells me you pick at dawn now. She does not say that about many people.',
      },
    ],
    events: {
      2: [
        'Sit with me a while. The square is loud at noon and quiet by the root I lean on.',
        'I was born under the Bole. So was my mother. The tree has not changed much, and we have.',
        'People think an elder has answers. Mostly an elder has a long memory and a good chair.',
        'Come by again. I like to hear what the wood looks like to someone new.',
      ],
      4: [
        'I keep a book of everyone who has come to Mossgate and stayed past a season.',
        'It is not a long book. The wood is hard on people who are in a hurry.',
        'I wrote your name in it yesterday. I hope you do not mind.',
        'Whatever you are looking for out there, there is a bench here when you are tired of looking.',
      ],
    },
  },
  {
    npc: 'npc.sorrel',
    reply: {
      loved: 'Where did you find this? No, do not tell me. Let me guess for a week.',
      liked: 'Good pick. Clean and whole. Thank you.',
      neutral: 'Thanks. It goes in the basket.',
      disliked: 'That is past saving. I will compost it, kindly.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sorrel gives you a handful of blue berries from the morning basket.',
        grant: { item: 'item.berry_blue', qty: 4 },
      },
      {
        at: 3,
        line: 'Sorrel shows you the glowcap stew she makes from the shady finds.',
        grant: { recipe: 'recipe.glowcap_stew' },
      },
      {
        at: 5,
        line: 'Sorrel saves you a tuft of good moss from her basket every day.',
        help: { kind: 'item', item: 'item.moss_tuft', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('foraging')],
        line: 'Twelve before the dew lifted. I watched you work. You do not trample.',
      },
      {
        if: [passed('foraging', 50)],
        line: 'Twenty in the dark. I am not sure I could still do that. Do not tell anyone.',
      },
    ],
    events: {
      2: [
        'Come out to the Eaves with me some dawn. You learn more in an hour there than a week at a stall.',
        'The trick is not to look for anything. Look at everything, slowly.',
        'The wood shows you what it has when it has stopped noticing you.',
        'That is the whole secret. It takes years to do it, and a minute to say it.',
      ],
      4: [
        'My grandfather foraged these same paths. He used to say the wood remembers footsteps.',
        'I think he meant that the paths are worn where people walk, and that is all.',
        'But some mornings the moss is bent where nobody has been. I do not think about it too much.',
        'I am glad of company on those mornings. You walk quietly. That helps.',
        'Take the north path next time. There is a log there that grows the best caps in the wood.',
      ],
    },
  },
  {
    npc: 'npc.ysolde',
    reply: {
      loved: 'Now that is a gift for a Warden. Thank you, truly.',
      liked: 'Useful. The Lodge will get the good of it.',
      neutral: 'Thank you. I will put it with the stores.',
      disliked: 'I would not feed that to the pens. I will find another use.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ysolde gives you two strips of dried meat from the Lodge stores.',
        grant: { item: 'item.raw_meat', qty: 2 },
      },
      {
        at: 3,
        line: 'Ysolde gives you a bale of hay from the pens.',
        grant: { item: 'item.hay', qty: 4 },
      },
      {
        at: 5,
        line: 'Ysolde sets a cut of meat aside for your animals every day.',
        help: { kind: 'item', item: 'item.raw_meat', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('taming')],
        line: 'Four creatures, four sets of terms. You listened to each of them. That is the work.',
      },
      {
        if: [passed('taming', 50)],
        line: 'Three wolves fed and you came back whole. The Wardens will want to meet you properly.',
      },
    ],
    events: {
      2: [
        'The Wardens are fewer than they were. The Lodge was built for forty. We are eleven.',
        'Nobody comes to us for glory. The work is pens and paths and a lot of walking.',
        'But the paths stay open, and the creatures stay creatures, and that is enough.',
        'If you want to walk with us some morning, the Lodge gate opens at first light.',
      ],
      4: [
        'I was not born to this. I came to the wood to get away from a town that wanted me to be quieter.',
        'The first Warden I met handed me a bucket and pointed at a pen. I never left.',
        'There are worse ways to find a home than to be handed a bucket.',
        'You have done more for the wood than some who wear the cloak.',
        'I will not offer you the cloak. But I wanted you to know that I thought of it.',
      ],
    },
  },
  {
    npc: 'npc.hob',
    reply: {
      loved: 'Oh, that is a good one. That is a very good one.',
      liked: 'Straight and sound. I will use it.',
      neutral: 'Thanks. Leave it by the shed.',
      disliked: 'That would not hold a string. I will burn it in the stove.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hob gives you a bundle of arrows from the shed.',
        grant: { item: 'item.arrow_bundle', qty: 1 },
      },
      {
        at: 3,
        line: 'Hob gives you two ash staves, seasoned and straight.',
        grant: { item: 'item.ash_plank', qty: 2 },
      },
      {
        at: 5,
        line: 'Hob leaves a few good arrows on the range post for you every day.',
        help: { kind: 'item', item: 'item.arrow_t1', qty: 5, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('archery')],
        line: 'Three Cinderbacks and only arrows. I heard about it from Corran before you got back.',
      },
      {
        if: [passed('archery', 50)],
        line: 'Two lynx and not a mark on you. You are an archer. I do not say that lightly.',
      },
    ],
    events: {
      2: [
        'You want to know the real secret of a bow? The arrow.',
        'Everyone fusses about the stave. A bad arrow from a good bow goes wherever it likes.',
        'I spend more hours on fletching than on anything else. Nobody believes me.',
        'Come by some evening. I will show you how to set a feather so it flies true.',
      ],
      4: [
        'I made my first bow when I was nine. It broke on the first draw and hit me in the face.',
        'My father laughed so hard he had to sit down. Then he showed me why it broke.',
        'He has been gone a long time. I still string every bow the way he did.',
        'You draw like someone who has been taught well. Whoever it was, they would be glad.',
      ],
    },
  },
  {
    npc: 'npc.corran',
    reply: {
      loved: 'That is a proper gift. Thank you. I mean it.',
      liked: 'Good. That goes straight in the pack.',
      neutral: 'Ta. Put it on the stump.',
      disliked: 'I will not drink that, but thank you for the thought.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Corran gives you three oak logs, split and ready.',
        grant: { item: 'item.oak_log', qty: 3 },
      },
      {
        at: 3,
        line: 'Corran gives you a good whetstone for your axe.',
        grant: { item: 'item.whetstone', qty: 1 },
      },
      {
        at: 5,
        line: 'Corran stacks an ash log by the sawpit for you every day.',
        help: { kind: 'item', item: 'item.ash_log', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('logging')],
        line: 'Six ash and your arms still work. You will do.',
      },
      {
        if: [skill('logging', 40)],
        line: 'I watched you fell that last one. Clean cut, clean fall. Nobody needed to shout.',
      },
    ],
    events: {
      2: [
        'People think a woodcutter hates trees. I like them more than most people do.',
        'I take the old ones and the leaning ones. The wood grows back thicker where I have been.',
        'Hob says I talk to them. I do not. I just say sorry before the first swing.',
        'That is not the same thing at all.',
      ],
      4: [
        'There is one tree in Barkhollow nobody cuts. A great ash by the range, split by lightning.',
        'It should have died. It did not. It leans and it grows and it holds the bank together.',
        'When I was new here I wanted to fell it, for the timber. The old cutter stopped my hand.',
        'Some trees are working, he said. You leave a working tree alone.',
        'I have thought about that for twenty years. I think he was right.',
      ],
    },
  },
  {
    npc: 'npc.pim',
    reply: {
      loved: 'Oh, look at that. Look at the grain. You have good taste.',
      liked: 'Lovely. That will go to good use.',
      neutral: 'Thank you. There is always room on the shelf.',
      disliked: 'Ah. Well. I will find it somewhere to be.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Pim gives you two oak planks, smooth and square.',
        grant: { item: 'item.oak_plank', qty: 2 },
      },
      {
        at: 3,
        line: 'Pim shows you how to make a rocking chair.',
        grant: { recipe: 'recipe.furn_rocking_chair' },
      },
      {
        at: 5,
        line: 'Pim leaves an offcut plank at the carpentry door for you every day.',
        help: { kind: 'item', item: 'item.oak_plank', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('woodworking')],
        line: 'Tansy played your lute last night. The whole inn went quiet. I was very proud.',
      },
      {
        if: [skill('woodworking', 40)],
        line: 'Your joints are tight now. No glue showing. You have stopped rushing.',
      },
    ],
    events: {
      2: [
        "Every bridge in Mossgate is mine, or my teacher's, or her teacher's before that.",
        'I walk them every week and listen. A bridge tells you when it is unhappy.',
        'A creak in the wrong place, a board that gives a little. You learn to hear it.',
        'I like that the work is never finished. There is always one more board.',
      ],
      4: [
        'My teacher built the long bridge over the Root Walk. It took her two years.',
        'When it was done, she walked across it once, came back, and never crossed it again.',
        'I asked her why. She said she had already walked every board a hundred times in her head.',
        'I think about that when I make something. I want to make it so well I never need to check.',
        'I have not managed it yet. But I am closer than I was.',
      ],
    },
    partner: {
      scene: [
        'I have been building something at night. Not for a customer.',
        'A bench, for two, with a back that leans just so. I had to make it three times.',
        'I kept asking myself where it would go. Every time, it went by your door.',
        'I am better with wood than with words. But I would be glad to share a home with you.',
        'If you carve a hearth token, I will know what it means.',
        'And if you do not, I will still mend your fence. That does not change.',
      ],
      offer: 'That is a hearth token. You made that for me? Are you sure?',
      yes: 'Then I will bring the bench, and my tools, and I promise to sweep the shavings.',
      wait: 'I would love to. But there is no house to bring a bench to yet. I will wait. Build it well.',
      chat: {
        spring: 'The doors swell in the damp. I planed yours this morning. It shuts sweetly now.',
        summer: 'I made you a little shelf for the window. The light comes in just right.',
        autumn: 'The wood is dry and the evenings are long. A good time for small work.',
        winter: 'Sit by the fire. I will bring the tea. The tools can wait for spring.',
      },
      endAsk: 'Pim, I think we should go back to being friends.',
      ended: 'I understand. Thank you for telling me straight. The bench is yours to keep.',
    },
  },
  {
    npc: 'npc.wick',
    reply: {
      loved: 'Oh, that will burn bright. Thank you. The night will be shorter for it.',
      liked: 'That helps. The walk is long.',
      neutral: 'Thanks. It goes in the satchel.',
      disliked: 'I will not take that up the ladder. Sorry.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Wick gives you two flasks of lamp oil.',
        grant: { item: 'item.lantern_oil', qty: 2 },
      },
      {
        at: 3,
        line: 'Wick gives you a hanging lantern for your house.',
        grant: { item: 'item.hanging_lantern', qty: 1 },
      },
      {
        at: 5,
        line: 'Wick leaves a flask of lamp oil at the east arch for you every day.',
        help: { kind: 'item', item: 'item.lantern_oil', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('survival')],
        line: 'You walked the Eaves in the dark and came back whistling. The oil was there at dawn.',
      },
      {
        if: [cleared('mothwife')],
        line: 'The moths follow me less since the Wending went quiet. I do not miss them.',
      },
    ],
    events: {
      2: [
        'Every lamp in Mossgate, I light at dusk and put out at dawn. Seventy two of them.',
        'I know which ones smoke, which ones flicker, which ones the moths love.',
        'People notice when one is out. Nobody notices when they are all lit.',
        'That is how it should be. A good night is one nobody remembers.',
      ],
      4: [
        'I took the lamps from my uncle. He took them from a woman nobody remembers the name of.',
        'He told me never to skip a lamp. Not one. Not even in rain, not even sick.',
        'I asked him what happens if you skip one. He said he did not know, and did not want to.',
        'I have not skipped one in eleven years.',
        'Walk the round with me some night. It is quieter than you would think, and lovely.',
      ],
    },
  },
  {
    npc: 'npc.greythorn',
    reply: {
      loved: 'Now that is a fine thing. I will put it where I can see it.',
      liked: 'Handy for the road. Thank you.',
      neutral: 'Thanks. It goes on the shelf.',
      disliked: 'I do not drink on the road, and I do not drink off it. I will pass it on.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Greythorn gives you a stub of mapping chalk.',
        grant: { item: 'item.chalk_stub', qty: 2 },
      },
      {
        at: 3,
        line: 'Greythorn gives you a worn map of the old wood.',
        grant: { item: 'item.worn_map', qty: 1 },
      },
      {
        at: 5,
        line: 'Greythorn fills a water flask for you at the Lodge every day.',
        help: { kind: 'item', item: 'item.water_flask', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('cartography')],
        line: 'Your map is getting good. Better than mine was at your age. Not better than mine now.',
      },
      {
        if: [cleared('veiled_stag')],
        line: 'You went into the Greywater and came back. I have it on the map as a place people do not.',
      },
    ],
    events: {
      2: [
        'Draw a thing wrong, and somebody gets wet. I think about that person the whole time I am drawing.',
        'The wood breaks that promise all the time. Paths close. Trees fall. Fog moves things.',
        'So I walk it again. And again. The map is never finished, and that is the job.',
        'Bring me your sketches some time. Fresh eyes see what old ones skip.',
      ],
      4: [
        'There are three places on my map I have drawn and never been to.',
        'I drew them from what other people told me. Two of them were wrong.',
        'I do not know which two. That bothers me more than it should.',
        'If you ever find yourself somewhere that does not match my map, come and tell me.',
        'I would rather be corrected than be comfortable.',
      ],
    },
  },
  {
    npc: 'npc.nightjar',
    reply: {
      loved: 'Huh. You know me better than I thought. Thanks.',
      liked: 'That will be useful. Thanks.',
      neutral: 'All right. Thanks.',
      disliked: 'That makes a noise. I do not like things that make a noise.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Nightjar gives you a pouch of grit, for throwing.',
        grant: { item: 'item.grit_pouch', qty: 1 },
      },
      {
        at: 3,
        line: 'Nightjar gives you two smoke pellets.',
        grant: { item: 'item.smoke_pellet', qty: 2 },
      },
      {
        at: 5,
        line: 'Nightjar leaves a smoke pellet on your doorstep every week. You never see them leave it.',
        help: { kind: 'item', item: 'item.smoke_pellet', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('stealth')],
        line: 'Round the webs and down in three minutes. I did it in two. Next year you might.',
      },
      {
        if: [cleared('mother_gloom')],
        line: 'The Deep is quieter now. I liked it noisy. Easier to move under.',
      },
    ],
    events: {
      2: [
        'People ask me what I do up there. I watch.',
        'Not anyone in particular. The square, the paths, the edges of the wood.',
        'You see things from the crown that nobody sees from the ground. Small things.',
        'It is not as strange as it sounds. Someone has to look up for the rest of you.',
      ],
      4: [
        'I grew up in a town that was all walls and windows. Everyone saw everything.',
        'I came here because the wood has corners. Places to be where nobody looks.',
        'I thought I wanted to be alone. I wanted to choose who saw me.',
        'You can see me. I do not mind.',
      ],
    },
  },
  {
    npc: 'npc.ondine',
    reply: {
      loved: 'This is lovely. It has a weight to it. Thank you.',
      liked: 'Thank you. It will help with the reading.',
      neutral: 'Kind of you. I will set it by the stone.',
      disliked: 'That would muddy the stone. I will keep it well away.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ondine gives you a pinch of rune dust in a twist of paper.',
        grant: { item: 'item.rune_dust', qty: 2 },
      },
      {
        at: 3,
        line: 'Ondine gives you a clear quartz for the work.',
        grant: { item: 'item.quartz', qty: 2 },
      },
      {
        at: 5,
        line: 'Ondine saves a pinch of rune dust for you every day.',
        help: { kind: 'item', item: 'item.rune_dust', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('hexing')],
        line: 'Four wisps, put out like candles. Your hand is steadier than it was.',
      },
      {
        if: [skill('deciphering', 30)],
        line: 'You read old stone well now. Better than some who have done it twice as long.',
      },
    ],
    events: {
      2: [
        'A rune is a word that was carved so it would not be forgotten.',
        'Most of them are very dull. Who owns this field. Who built this wall.',
        'I like the dull ones. Someone cared enough about a wall to carve it into stone.',
        'Come and read with me some afternoon. It is slow, and I think you would like slow.',
      ],
      4: [
        'My mother read runes. So did hers. I can trace the hands of six women in my notes.',
        'Each of us read the same stones and wrote something a little different.',
        'I used to think one of us must be right. Now I think the stones are patient with all of us.',
        'You have a good eye. If you ever want to add your hand to the notes, there is room.',
      ],
    },
  },
];
