import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 = 30) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Nan, Bryn, Hogg, Marta, Jory, Sulla, Fen, Lark, Sabine. Text only. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.nan',
    reply: {
      loved: 'A guarded lamp. I wish they had these when I was young. Thank you, love.',
      liked: 'You are a good one. Thank you.',
      neutral: 'Thank you. I will put it by the stove.',
      disliked: 'Sweet things, at my age? No, love. Take it to the young ones.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Nan gives you a bowl of canteen stew.',
        grant: { item: 'item.mushroom_soup', qty: 2 },
      },
      { at: 3, line: 'Nan gives you a coil of good rope.', grant: { item: 'item.rope', qty: 3 } },
      {
        at: 5,
        line: 'Nan leaves a bowl of stew at the canteen for you every day.',
        help: { kind: 'item', item: 'item.mushroom_soup', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('delving')],
        line: 'You touched the bottom of the second shaft in the dark. That is how I started, love.',
      },
      {
        if: [skill('survival', 40)],
        line: 'You came back up without a scratch, and with your lamp still lit. Good habits.',
      },
    ],
    events: {
      2: [
        'I have been down every shaft in Ironvale. Some of them twice, by accident.',
        'Before the lamps, we went down with candles in our hats and sang to keep track.',
        'Dirk thinks I am too old for the canteen. Dirk thinks a great many things.',
        'Sit. Eat. Tell me what you saw down there.',
      ],
      4: [
        'There was a level in Number Nine we never went to. The old crews said the air was wrong.',
        'I went once, young and stupid, with a candle. The flame went blue.',
        'I came back up faster than I have ever moved.',
        'Never take a naked flame below the first level. Promise me. Good.',
      ],
    },
  },
  {
    npc: 'npc.bryn',
    reply: {
      loved: 'Barley, the good kind. The ponies will love you, and so do I. Thank you.',
      liked: 'That will go in the feed bin. Thank you.',
      neutral: 'Thank you. I will find a use for it.',
      disliked: 'That is no good near the ponies. They will sneeze for a week.',
    },
    unlocks: [
      { at: 1, line: 'Bryn gives you a bundle of hay.', grant: { item: 'item.hay', qty: 4 } },
      {
        at: 3,
        line: 'Bryn gives you a jug of fresh milk from the pens.',
        grant: { item: 'item.milk', qty: 2 },
      },
      {
        at: 5,
        line: 'Bryn leaves a carrot at the pony pens for you every day.',
        help: { kind: 'item', item: 'item.carrot', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('husbandry')],
        line: 'Three kinds of beast, all with a good heart for you. The ponies saw. They are jealous.',
      },
      {
        if: [skill('taming', 30)],
        line: 'You have a way with them now. Even the grey one let you near, and he bites.',
      },
    ],
    events: {
      2: [
        'The ponies came up with the first miners. They are the only ones who never complained about the Fells.',
        'I know every one by name. Some of them know mine.',
        'The Oath rides them on the north road. The mines use them for the carts that the rails do not reach.',
        'Come up at dawn some time, when they are let out. It is worth the climb.',
      ],
      4: [
        'My mother was a herder too. She said ponies choose their people.',
        'I did not believe her until the old mare followed me home when I was seven.',
        'She lived to be thirty. Every pony in that pen is one of her line.',
        'They chose me. I think some of them are starting to choose you.',
      ],
    },
  },
  {
    npc: 'npc.hogg',
    reply: {
      loved: "Hops, and fresh. You have saved this week's brew. Thank you, friend.",
      liked: 'That goes in the pot. Thank you.',
      neutral: 'Thank you. The kitchen will find a use for it.',
      disliked: 'I would not serve that in the Pick. Not even to the Union.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hogg pours you a mug of spiced cider on the house.',
        grant: { item: 'item.spiced_cider', qty: 2 },
      },
      {
        at: 3,
        line: 'Hogg gives you a bowl of hearty stew from the back.',
        grant: { item: 'item.hearty_stew', qty: 2 },
      },
      {
        at: 5,
        line: 'Hogg keeps a hearty stew warm at the inn for you every day.',
        help: { kind: 'item', item: 'item.hearty_stew', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('cooking')],
        line: 'You cook now? Good. Come in the back and tell me what is wrong with my gravy.',
      },
      {
        if: [skill('bartering', 40)],
        line: 'Marta says you bargain well. Do not bargain with me. I give you the good beer already.',
      },
    ],
    events: {
      2: [
        'The Broken Pick got its name from the first pick that broke in the first shaft. It hangs over the bar.',
        'Every miner touches it on the way down. For luck.',
        'I have never touched it. I do not go down now.',
        'Up here, the fire, the beer and the stories. That is my mine.',
      ],
      4: [
        'I was a miner once. Three days. On the third, the roof came down two shafts over.',
        'Nobody was hurt, but I came up and I never went back down.',
        'I started washing mugs here the next morning. Old Ruda left me the inn when she retired.',
        'Some people are made for the dark. I am made for the fire. That is all right.',
      ],
    },
    partner: {
      scene: [
        'The inn is quiet after midnight. The fire is the only one talking.',
        'I used to like it that way. Lately, I look at the door, waiting for it to open.',
        'It is always you. I like it more than I should say.',
        "If you ever wanted a fire of your own, I have one. People carve a hearth token for that. I have been looking at other people's for a while now.",
      ],
      offer:
        'A hearth token. You carved this for me? Then the Pick has a second keeper, if you will have me.',
      yes: 'Then I will move my things tonight, and the best mug in the house is yours.',
      wait: 'I would, gladly. But there is no house for us yet. Find one, and I will bring the fire.',
      chat: {
        spring: 'The thaw brings the traders up the stair road. The inn is full and I am happy.',
        summer: 'Too hot for stew. I made cold cider instead. Do not tell the miners.',
        autumn: 'Brewing time. Smell that? That is the best week of the year.',
        winter: 'Snow on the Fells. Nobody leaves the inn. Sit by the fire with me.',
      },
      endAsk: 'Hogg, I think we should go back to being friends.',
      ended: 'I see. Thank you for saying it plainly. The fire is still yours to sit by.',
    },
  },
  {
    npc: 'npc.marta',
    reply: {
      loved: 'A garnet ring, and well set. You have an eye. Thank you.',
      liked: 'That has weight to it. Thank you.',
      neutral: 'Thank you. I will weigh it later.',
      disliked: 'I cannot sell that, and I cannot weigh it. Take it back, kindly.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Marta takes 5 percent off everything at her counter for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Marta gives you a few pieces of good iron ore.',
        grant: { item: 'item.iron_ore', qty: 5 },
      },
      {
        at: 5,
        line: 'Marta leaves a handful of salt at the counter for you every day.',
        help: { kind: 'item', item: 'item.salt', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('bartering', 40)],
        line: 'You drive a hard bargain. I respect that. I still win, mostly.',
      },
      {
        if: [skill('mining', 40)],
        line: "Your ore comes in clean. Cleaner than Dirk's crews. Do not tell him I said that.",
      },
    ],
    events: {
      2: [
        'Everything that comes out of the ground in Ironvale goes across this counter eventually.',
        'I weigh it, I grade it, I pay for it, and I write it down. That is all an assayer does.',
        'People think it is boring. It is the most honest work in the valley.',
        'A scale does not lie. People do. That is why I like scales.',
      ],
      4: [
        'My father was a cheat. He weighed ore with a thumb on the scale and got caught.',
        'The town nearly ran us out. The old mayor let us stay if I took the counter.',
        'I have never put a thumb on a scale. Not once, in thirty years.',
        'It is the only thing I am truly proud of.',
      ],
    },
  },
  {
    npc: 'npc.jory',
    reply: {
      loved: 'Rivets, a whole bag. The yard eats them. Thank you, really.',
      liked: 'That is good for the rails. Thank you.',
      neutral: 'Thank you. I will find somewhere to put it.',
      disliked: 'That does not go anywhere near my rails.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Jory gives you a handful of rivets.',
        grant: { item: 'item.rivets', qty: 3 },
      },
      {
        at: 3,
        line: 'Jory gives you a bundle of larch planks for sleepers.',
        grant: { item: 'item.larch_plank', qty: 4 },
      },
      {
        at: 5,
        line: 'Jory leaves a ration at the switch tower for you every day.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('tinkering', 40)],
        line: 'You fixed a lever in the yard without asking. It works better than before. Thank you.',
      },
      {
        if: [skill('athletics', 40)],
        line: 'You jumped a moving cart yesterday. Please do not do that again. It was very good, though.',
      },
    ],
    events: {
      2: [
        'Every lever in the yard goes somewhere. I know where most of them go.',
        'There are three I have never found the end of. I think they go to the lost line.',
        'Nobody believes me. Ada says I read too many old maps.',
        'One day I will find it. You can come, if you like.',
      ],
      4: [
        'My grandfather laid the first rail in the valley. By hand. He used to say iron is patient.',
        'He kept a notebook of every line. Half the pages are gone now.',
        'I am trying to put them back, one lever at a time.',
        'If you find a page, anywhere, bring it to me. Please.',
      ],
    },
  },
  {
    npc: 'npc.sulla',
    reply: {
      loved: 'A sulfur eel. Do you know what these do for the water? Thank you, truly.',
      liked: 'That is lovely. Thank you.',
      neutral: 'Thank you. I will keep it somewhere dry.',
      disliked: 'That does not go near my water. Out, out.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sulla gives you a sprig of dewmint for the bath.',
        grant: { item: 'item.dewmint', qty: 3 },
      },
      {
        at: 3,
        line: 'Sulla gives you a length of linen cloth.',
        grant: { item: 'item.linen_cloth', qty: 2 },
      },
      {
        at: 5,
        line: 'Sulla leaves a cup of herb tea at the bathhouse for you every day.',
        help: { kind: 'item', item: 'item.herb_tea', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('fishing', 40)],
        line: 'You fish the springs now? Gently, please. The old koi is a friend of mine.',
      },
      {
        if: [skill('alchemy', 40)],
        line: 'Sabine says you make a good salve. I could use some for the forge burns.',
      },
    ],
    events: {
      2: [
        'The springs have been warm since before the town. The bathhouses came first, the smelters second.',
        'Everyone in Ironvale comes here, sooner or later. Miners, smiths, the Oath.',
        'In the water, nobody is a captain or a mayor. That is the rule.',
        'Come in, some evening. Leave your boots and your titles at the door.',
      ],
      4: [
        'There is a koi in the great spring older than anyone in the valley. I have seen her twice.',
        'Gold and red, like the forge at night. She looked at me as if she knew my name.',
        'Some say she is only a fish. Some say she is the springs.',
        'I do not know. I only know I bow when I pass her pool.',
      ],
    },
  },
  {
    npc: 'npc.fen',
    reply: {
      loved: 'Larch, and clean. This will be a fine prop. Thank you.',
      liked: 'Good timber. Thank you.',
      neutral: 'Thank you. It will find a place in the shop.',
      disliked: 'That is no good to a carpenter. It will not even burn well.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Fen gives you a bundle of oak planks.',
        grant: { item: 'item.oak_plank', qty: 4 },
      },
      {
        at: 3,
        line: 'Fen gives you a pot of pine resin.',
        grant: { item: 'item.pine_resin', qty: 3 },
      },
      {
        at: 5,
        line: 'Fen leaves a plank at the carpentry for you every day.',
        help: { kind: 'item', item: 'item.larch_plank', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('woodworking', 40)],
        line: 'Your joints are tight now. I put one of yours in a shaft prop. It is holding.',
      },
      {
        if: [skill('logging', 40)],
        line: 'You fell larch cleanly. The grain is straight. I can tell.',
      },
    ],
    events: {
      2: [
        'Every prop in every shaft went through this shop. I cut them, I check them, I sign them.',
        'If a roof comes down, they look for my mark first. It has never been mine. Not once.',
        'It is a heavy thing, to hold up a mountain with a plank.',
        'I sleep fine, though. Mostly.',
      ],
      4: [
        'I wanted to build boats, when I was young. I went to the coast and learned from the shipwrights.',
        'Then my father fell sick and I came home to keep the shop.',
        'I still draw boats in the evening. Little ones. Nobody sees them.',
        'You can see them, if you want. I have never shown anyone.',
      ],
    },
    partner: {
      scene: [
        'I finished the boat drawing. The big one. It took four winters.',
        'I do not want to build it. I wanted someone to see it.',
        'You looked at every page and asked about the keel. Nobody has ever asked about the keel.',
        'I would like to keep drawing, beside you. I have drawn a hearth token in the corner. I left it unfinished, in case you would rather make it.',
      ],
      offer:
        'A hearth token. You made this for me? Then I will bring my drawings, and my good saw.',
      yes: 'Then I will build us a table tonight. A proper one, with dovetails.',
      wait: 'I would, gladly. But we have no house yet. Find one, and I will fill it with furniture.',
      chat: {
        spring: 'The larch is running sap. Smell that? That is the best smell there is.',
        summer: 'Hot in the shop. I moved the bench outside. Come and sit in the shavings.',
        autumn: 'I am making props for the winter. Hand me that, would you?',
        winter: 'Too cold for the saw. I am drawing again. Look at this hull.',
      },
      endAsk: 'Fen, I think we should go back to being friends.',
      ended: 'All right. Thank you for being plain with me. The bench is still there for you.',
    },
  },
  {
    npc: 'npc.lark',
    reply: {
      loved: 'Heat cloth, and dyed! Where did you find red like this? Thank you so much.',
      liked: 'That will make something lovely. Thank you.',
      neutral: 'Thank you. It will go in the scrap basket, for now.',
      disliked: 'Coal dust on my linen? No. Please, take it away.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Lark gives you a spool of thread.',
        grant: { item: 'item.thread_spool', qty: 4 },
      },
      {
        at: 3,
        line: 'Lark gives you a length of heat cloth.',
        grant: { item: 'item.heat_cloth', qty: 2 },
      },
      {
        at: 5,
        line: "Lark leaves a spool of thread at the tailor's for you every day.",
        help: { kind: 'item', item: 'item.thread_spool', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('tailoring', 40)],
        line: 'Your seams are straight now. I checked. I always check.',
      },
      {
        if: [passed('smithing')],
        line: 'Brannoc says you made a fine pick. Did you wear the apron I made? Good.',
      },
    ],
    events: {
      2: [
        'Every apron in the forges came from this shop. Heat cloth, three layers, and a pocket for tongs.',
        'The smiths never thank me, but they never take them off.',
        'I like making things that keep people safe. It feels useful.',
        'Come in, some time. I will measure you for one.',
      ],
      4: [
        'I wanted to make gowns, once. Silk and lace, for the city.',
        'Then I made my first heat apron, and a smith wore it into a flare that would have burned him.',
        'He came by the next day just to show me the scorch marks.',
        'I have never wanted to make gowns since.',
      ],
    },
    partner: {
      scene: [
        'I made you something. It is not an apron.',
        'It is a coat, lined in heat cloth, with a pocket for every tool you carry.',
        'I counted them while you were not looking. That is the kind of person I am.',
        'I would like to keep making things for you, at home. But a hearth token is the one thing I cannot make for us. That one has to be yours.',
      ],
      offer: 'A hearth token. For me? Then I am bringing my loom, and you are carrying it.',
      yes: 'Then I will sew curtains tonight. Red ones. You will love them.',
      wait: 'Yes. Where would we put the workbench, though? Find us a house, and I will make it warm.',
      chat: {
        spring: 'New colors in from the coast. I have plans. Do not ask, they are secret.',
        summer: 'Too hot for heat cloth. I am making linen shirts. You need one.',
        autumn: 'Apron season. Every smith in town is wearing a hole in theirs.',
        winter: 'Wool, wool, wool. Hold this skein for me, would you?',
      },
      endAsk: 'Lark, I think we should go back to being friends.',
      ended: 'Oh. All right. Thank you for telling me. The coat is still yours.',
    },
  },
  {
    npc: 'npc.sabine',
    reply: {
      loved: 'Frostroot, and fresh. You know how hard this is to find? Thank you.',
      liked: 'That goes on the shelf. Thank you.',
      neutral: 'Thank you. I will find a use, eventually.',
      disliked: 'That would ruin a salve. Keep it away from my jars.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sabine takes 5 percent off everything at her shelves for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Sabine gives you a few fire salves.',
        grant: { item: 'item.fire_salve', qty: 2 },
      },
      {
        at: 5,
        line: 'Sabine leaves a small health potion at the apothecary for you every day.',
        help: { kind: 'item', item: 'item.potion_health_s', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('alchemy', 40)],
        line: 'Your salves are good now. I used one on a smith yesterday. He stopped swearing.',
      },
      {
        if: [skill('mending', 40)],
        line: 'You can close a cut with your hands alone? Teach me, some evening.',
      },
    ],
    events: {
      2: [
        'Burns, mostly. Then cuts, then coughs from the dust. That is an apothecary in Ironvale.',
        'The smiths come in only when they cannot hold a hammer.',
        'I keep the burn salve by the door so they do not have to say anything.',
        'Most people do not like to ask for help. I make it easy.',
      ],
      4: [
        'I studied in the south, in a proper school, with books and teachers.',
        'Then my brother was hurt in a shaft here, and nobody knew what to do.',
        'I came north to help him and never left.',
        'He is fine now. He complains about my tea. That is how I know.',
      ],
    },
    partner: {
      scene: [
        'I closed the shop early tonight. I never do that.',
        'I wanted to tell you something without a smith walking in with a burn.',
        'You are the only person who asks how I am, and waits for the answer.',
        'I would like to have a home with you. There. If you think so too, bring me a hearth token, and I will not need anything else explained.',
      ],
      offer:
        'A hearth token. You carved this? Then I will bring my books, and only some of the jars.',
      yes: 'Then I will brew something nice tonight. Not tea. Something nice.',
      wait: 'Yes, of course yes. But herbs want a beam to hang from. Find us a house, and I will fill it.',
      chat: {
        spring: 'Dewmint is up on the Fells. I am going picking at dawn. Come with me.',
        summer: 'The forges burn hotter in summer. So do the smiths. Busy season.',
        autumn: 'Drying season. Mind the herbs hanging by the door.',
        winter: 'Coughs, coughs, coughs. Hold this jar for me, please.',
      },
      endAsk: 'Sabine, I think we should go back to being friends.',
      ended: 'I see. Thank you for being honest. My door is still open, for burns and for you.',
    },
  },
];
