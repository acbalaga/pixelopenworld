import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Roz, Ivo, Tam, Petra (who may become partners), Gil, Agnes, Crake. Text only. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.roz',
    reply: {
      loved:
        'You landed a gar and you are giving it to me? Sit down. No, sit. I am cooking this now.',
      liked: 'Oh, that is good. That will catch something.',
      neutral: 'Thanks. It can live in the boat. Everything lives in the boat.',
      disliked: 'From a river? It has never had to try. Look at its face.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Roz gives you three loach for bait, or for supper.',
        grant: { item: 'item.fish_loach', qty: 3 },
      },
      {
        at: 3,
        line: 'Roz gives you two eels, already skinned.',
        grant: { item: 'item.eelskin', qty: 2 },
      },
      {
        at: 5,
        line: 'Roz leaves a mudfish in the bucket on the jetty for you every day.',
        help: { kind: 'item', item: 'item.fish_mudfish', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('fishing')],
        line: 'Two gar and ten fingers. I have been telling everyone. In my version there were three.',
      },
      {
        if: [skill('cooking', 50)],
        line: 'Ivo says you can cook an eel without ruining it. Then I will bring you the good ones.',
      },
    ],
    events: {
      2: [
        'I came out here for one season. That was six seasons ago. I keep meaning to be bored.',
        'You put a line in at dusk and the whole world gets as big as a cork.',
        'Then the lamps come on behind you, one by one, and somebody shouts that supper is up.',
        'I have tried to think of a better sound than that, and I cannot.',
      ],
      4: [
        'There is a catfish under the deep pools they call the Abbot. Bald. Whiskers out to here.',
        'I had him on once. I had him right up to the boat, and he looked at me.',
        'I cut the line. I told everyone it snapped. I have never told anyone I cut it.',
        'He just looked so settled. You would have done the same. I think that is why I am telling you.',
      ],
    },
    partner: {
      scene: [
        'I fixed the second seat in the boat. It has had crates on it for six years.',
        'I do not fish with people. They talk, or they rock it, or they want to go home.',
        'You sat in the bow for a whole evening and said about four words, and they were good ones.',
        'I would like it if the seat were yours. The house as well. Bring a hearth token, if you agree. If not, bring a cushion, and we will say no more.',
      ],
      offer:
        'Is that a hearth token? You carved a little cork on it. All right. All right, yes, ask me.',
      yes: 'Then I am bringing the kettle and the good rod, and you are carrying the crates.',
      wait: 'I would, like a shot. But we need a roof first. I am not proposing to a boat.',
      chat: {
        spring:
          'The loach are running. You can hear them if you put your ear on the boards. Do not laugh. Try it.',
        summer:
          'Too warm, too bright, nothing is biting. I am going to lie on the jetty and call it work.',
        autumn: 'Eels are fat. So am I. Best time of the year.',
        winter: 'Come under the blanket and hold this line. If it moves, wake me up.',
      },
      endAsk: 'Roz, I think we should go back to being friends.',
      ended:
        'Oh. Well. You said it plainly, and I can work with plain. The seat is still there. Any evening.',
    },
  },
  {
    npc: 'npc.ivo',
    reply: {
      loved: 'You are joking. For me? I am going to have to hug somebody, and you are the nearest.',
      liked: 'Now that I can do something with. Come back at supper and see what.',
      neutral: 'Thank you! It goes behind the bar with the other mysteries.',
      disliked: 'Ah. No. I have a reputation, and that has a smell.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ivo gives you a mug and a hook to hang it on. There is cider in it.',
        grant: { item: 'item.spiced_cider', qty: 2 },
      },
      {
        at: 3,
        line: 'Ivo gives you a Stiltwater supper, wrapped to travel.',
        grant: { item: 'item.stiltwater_supper', qty: 1 },
      },
      {
        at: 5,
        line: 'Ivo keeps a loaf back for you every day.',
        help: { kind: 'item', item: 'item.bakers_loaf', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('performance')],
        line: 'Three lullabies, in the middle of a fight. I would have paid to see it. I would have fallen asleep.',
      },
      {
        if: [skill('performance', 60)],
        line: 'You sing now as if the room were already on your side. It is, by the way.',
      },
    ],
    events: {
      2: [
        'You know why it is called the Dry Boot? Because in forty years there has been one. It is over the door.',
        'I found it when I bought the place. One boot, bone dry, on the top shelf. No idea whose.',
        'I leave it out on the bar once a year in case somebody comes in with the other.',
        'It is the best party we have. Nobody has ever come in with the other. That is the party.',
      ],
      4: [
        'I am loud, I know I am loud. It started because my first winter here nobody talked.',
        'Fifteen people in a room, and rain, and not a word. They were not sad. They had just stopped starting.',
        'So I started. I said anything. I told them about my knees. By spring they were arguing about cheese.',
        'If I ever go quiet, come and find me, will you? Bang on something.',
      ],
    },
    partner: {
      scene: [
        'I shut the bar. Look at it. Have you ever seen it with the chairs up? Nor have I.',
        'I had a speech. It was very good, there was a bit about boots.',
        'What it came to is that I talk to everyone in this room, and then I go up and tell it all to you in my head.',
        'I would sooner tell the real one. At home, I mean. It starts with a hearth token. The good ones do.',
      ],
      offer:
        'Is that what I think it is? I am not going to shout. I am going to shout. Ask me quickly.',
      yes: 'Ha! Then I am bringing the big pot, and nobody in that house will ever be cold again.',
      wait: 'Yes! Only we have no house. That is a detail. Go and find us one, and I will bring the noise.',
      chat: {
        spring: 'First dry morning in a month. I put a chair outside and just looked at it.',
        summer: 'They want cold drinks and stories with no ending. I have both.',
        autumn: 'Eel pie weather. I made one for the inn and one for us. Ours is bigger.',
        winter:
          'Full house last night, singing on the stairs. I kept the seat by the fire for you.',
      },
      endAsk: 'Ivo, I think we should go back to being friends.',
      ended:
        'All right. All right. Thank you for telling me to my face. Your mug stays on its hook. That is not up for talk.',
    },
  },
  {
    npc: 'npc.tam',
    reply: {
      loved:
        'Bog oak, and quartered. Do you know how long this sat in the dark waiting to be a boat? Thank you.',
      liked: 'That will go to good use. Probably below the waterline.',
      neutral: 'Thanks. I will plane it down and see if anything useful is inside.',
      disliked: 'I cannot build with that. I cannot even sit on it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Tam takes 5 percent off everything in the stilt shop for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Tam gives you two bog oak planks he was saving.',
        grant: { item: 'item.bog_oak_plank', qty: 2 },
      },
      {
        at: 5,
        line: 'Tam leaves a coil of reed cord at the stilt shop for you every day.',
        help: { kind: 'item', item: 'item.reed_cord', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('woodworking', 50)],
        line: 'I looked at one of your joints when you were not here. No gap. I looked for a while.',
      },
      {
        if: [passed('stealth', 50)],
        line: 'You came in and my shavings did not even move. Lisbet has been at you, has she?',
      },
    ],
    events: {
      2: [
        'Everyone falls off stilts once. After that they stop looking at their feet, and then they can walk.',
        'I teach the children on the low deck. I tell them the water is the teacher, and I am only the rope.',
        'There is a line of notches on that post. That is how high I was when I first got across.',
        'It is not very high. I was the smallest, and I went first. I have dined out on it since.',
      ],
      4: [
        'That hull at the back, under the cloth. I have been building her nine years.',
        'She was finished in the third. I keep finding something. A rib, a peg, a bit of trim.',
        'The truth is that if she is done, I have to put her in the water, and then she is only a boat.',
        'You looked at her and said she seemed ready. Nobody else has said it. I was quite angry until bedtime.',
      ],
    },
    partner: {
      scene: [
        'I put her in the water this morning. The nine year one. I did not tell anybody.',
        'She floats. She floats so well, and I stood there up to my knees and wanted you to see it.',
        'Not the deck, not the shop. You. That seemed like a thing I ought to pay attention to.',
        'I build slowly, but I build to last. A hearth token would do it.',
      ],
      offer: 'A hearth token. The grain runs the right way and everything. Did you do this for me?',
      yes: 'Then the first thing I am making is a table, and it will not wobble. I swear it on the boat.',
      wait: 'I would like that very much. But a home wants a house round it. Find us one and I will fit the doors.',
      chat: {
        spring: 'Tar and sawdust. I know I smell of it. You said you did not mind.',
        summer: 'Good drying weather. I have planks on every rail. Mind your head.',
        autumn:
          'Everyone wants their stilts mended the week the rain comes. Every year. The same week.',
        winter: 'I am carving a spoon. It is a very good spoon. It may take me until spring.',
      },
      endAsk: 'Tam, I think we should go back to being friends.',
      ended:
        'I see. No, do not be sorry. Better a clean joint than one that is only glued. We are all right, you and I.',
    },
  },
  {
    npc: 'npc.petra',
    reply: {
      loved:
        'You know what this is worth, and you are giving it away. Either you are a fool or you like me.',
      liked: 'Nicely chosen. I would have charged you double for it.',
      neutral: 'How kind. I will put it in the window and see who looks at it.',
      disliked: 'Not on the counter, please. Not near the counter.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Petra takes 5 percent off everything at her counter for you. She looks pained.',
        discount: true,
      },
      {
        at: 3,
        line: 'Petra gives you a pinch of saffron in a locked tin.',
        grant: { item: 'item.saffron', qty: 1 },
      },
      {
        at: 5,
        line: 'Petra will mind your market stall for a day, once a week.',
        help: { kind: 'clerk', every: 'week' },
      },
    ],
    deeds: [
      {
        if: [skill('bartering', 50)],
        line: 'You waited me out yesterday. You let me talk. I was up half the night admiring it.',
      },
      {
        if: [skill('fishing', 40)],
        line: 'You smell of eel. I say it with respect. It is the smell of stock.',
      },
    ],
    events: {
      2: [
        'I know the price of everything on this deck. It is a gift. It is also why I am asked to few parties.',
        'I came with one punt and a crate of pepper. The pepper was damp. I sold it as damp pepper.',
        'People would rather be told. They come back to the one who told them. I built a counter on that.',
        'Here, that lantern has a crack. Do not buy it. See? Now you will buy the next one from me.',
      ],
      4: [
        'I send half of it home. Every month. My brothers think I run a trading house.',
        'I run a trading house. It has four windows and a leak, but nobody asked about windows.',
        'They want to visit. I keep saying the roads are bad. The roads are bad. That is not why.',
        'You have seen the leak, and you like the place. I might write to them. I might say come.',
      ],
    },
    partner: {
      scene: [
        'I did the accounts last night. All of them. I found an error, and I never make an error.',
        'I had put you down under expenses. Two years of small things. Tea, oil, a chair.',
        'I looked at it for an hour, and I could not find one line I wanted back.',
        'So I moved the whole column to the other side of the page. A hearth token would settle it.',
      ],
      offer: 'A hearth token. I shall not ask what it cost. No, I shall. Never mind. Ask me.',
      yes: 'Done. Shake on it. And then you may do the other thing, we are not at the counter.',
      wait: 'I accept in principle. We lack premises. Find a house, and I will talk down the price of the curtains.',
      chat: {
        spring: 'New punt in from the coast. I got us the good soap before I put the rest out.',
        summer: 'Slow day. I sold one hat, and I talked him out of the second.',
        autumn: 'Everyone wants salt at once. I love autumn. Come and count with me.',
        winter:
          'My brothers are coming in the thaw. All of them. You are to say that the leak is new.',
      },
      endAsk: 'Petra, I think we should go back to being friends.',
      ended:
        'I see. No haggling, then. Thank you for not dressing it up. The five percent stands. Do not tell people.',
    },
  },
  {
    npc: 'npc.gil',
    reply: {
      loved: 'You smelted that? In this damp? Give me your hand. No, to shake it. Good.',
      liked: 'That will go in the fire or on the bench. Either way, thank you.',
      neutral: 'Hm. I will find it a nail to hang on.',
      disliked: 'Not in a smithy, friend. Things catch.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Gil gives you a scoop of coal and a nod.',
        grant: { item: 'item.coal', qty: 5 },
      },
      {
        at: 3,
        line: 'Gil gives you two bars of bog iron.',
        grant: { item: 'item.bog_iron_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Gil mends one thing of yours at the smithy for free, once a day.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('smithing', 50)],
        line: 'I heard you made a blade that Brannoc would carry. He wrote to me about it. He never writes.',
      },
      {
        if: [skill('smithing', 60)],
        line: 'You do not look at the hammer any more. You look at where it is going. That is it. That is the trade.',
      },
    ],
    events: {
      2: [
        'Rust. That is the job. I make a thing, and the air here starts eating it the same day.',
        'So I do not make things that last forever. I make things that are worth mending.',
        'There is a boathook on this row that has had three heads and four handles. It is the same boathook.',
        'Hettie says that is the whole town in one stick. She is not wrong.',
      ],
      4: [
        'I trained in Anvil Rest. Good forge. Big forge. Forty hammers, and not one of them mine.',
        'I made nine hundred of the same hinge. I could make one asleep, and some days I believe I did.',
        'Here a woman comes in and says my door sticks, and I go and look at her door.',
        'I have been paid less every year since, and I have not made two hinges alike.',
      ],
    },
  },
  {
    npc: 'npc.agnes',
    reply: {
      loved: 'That is good wool. That is somebody warm all winter. I will tell them it was you.',
      liked: 'Lovely. Put it by the kettle, and then sit by the kettle.',
      neutral: 'Well, thank you. Every little thing finds its place in a hut this size.',
      disliked:
        'I would rather not, love. That came out of the ground for a reason, or went in for one.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Agnes gives you a pot of herb tea and will not hear a word about it.',
        grant: { item: 'item.herb_tea', qty: 3 },
      },
      {
        at: 3,
        line: 'Agnes gives you a plate of cattail cakes to take with you.',
        grant: { item: 'item.cattail_cakes', qty: 1 },
      },
      {
        at: 5,
        line: 'Agnes keeps a loaf warm on the kiln for you every day.',
        help: { kind: 'item', item: 'item.bakers_loaf', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('delving')],
        line: 'Col came back and told us where you had been. I put a second spoon of honey in your cup. Drink it.',
      },
      {
        if: [skill('husbandry', 40)],
        line: 'You are good with animals. The ox lets you past. He does not let me past.',
      },
    ],
    events: {
      2: [
        'There are three of us most of the year, and eleven in the cutting season. I cook for eleven all year.',
        'It is hard to make a small stew once you have learned a big one. So the kettle feeds whoever comes.',
        'We had a peddler for a week once, and a very lost goose. The goose stayed longer.',
        'That is all a camp is, I think. A fire and somebody counting the bowls.',
      ],
      4: [
        'We do find people in the peat. Not often. Old ones, from before anybody.',
        'They look asleep. That is what nobody warns you of. You want to put a blanket over them.',
        'So I do. I keep one for it. We say something short, and we cut somewhere else that year.',
        'Some folk say we lose good ground by it. We have plenty of ground. What we have not got is their names.',
      ],
    },
  },
  {
    npc: 'npc.crake',
    reply: {
      loved: 'Look at them. Little lamps with opinions. I will let these ones come and go.',
      liked: 'That is a useful thing. I shall put it where I can see it.',
      neutral: 'Hm. I had one of these once. Or it had me. Thank you.',
      disliked: 'That is loud. I do not know how, but it is. Take it back to town.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Crake gives you a hank of rope with some very good knots in it.',
        grant: { item: 'item.rope', qty: 3 },
      },
      {
        at: 3,
        line: 'Crake gives you a jar of candleflies. These ones volunteered.',
        grant: { item: 'item.candlefly_jar', qty: 1 },
      },
      {
        at: 5,
        line: 'Crake leaves two candleflies on the rail for you every day.',
        help: { kind: 'item', item: 'item.candlefly', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('cartography', 50)],
        line: 'You draw maps? Put me on it. Small. Off to the side.',
      },
      {
        if: [skill('survival', 50)],
        line: 'You slept out last night and you look better for it. Most people look worse. It is the listening.',
      },
    ],
    events: {
      2: [
        'I laid boards for the village for twenty years. Then they had enough boards.',
        'I had some left over. So I kept going, to see how far they went. This is how far.',
        'People think I came out here to get away. I came out here because I was not finished.',
        'I have four planks under the bed. I take them out, now and then, and look at the fog, and put them back.',
      ],
      4: [
        'You can hear things out here that you cannot hear in town. That is not a mystery. Town is loud.',
        'There is a heron, and a frog that cannot count, and the boards settling.',
        'And some nights there is nothing at all, for a good long minute, all at once. I like that best.',
        'You are the only one I ever told, because you are the only one who stopped talking to check.',
      ],
    },
  },
];
