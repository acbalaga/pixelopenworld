import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Yrsa, Nils, Dorte, Magnus, Astrid, Jonas, Signe. Text only. The last four may become partners. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.yrsa',
    reply: {
      loved: 'Oh. Listen to it when you put it down. That is a lovely note. Thank you.',
      liked:
        'That is good of you. I will carry it up tonight, a hundred and twelve steps. I count.',
      neutral: 'Thank you. It does not ring, but very little does.',
      disliked: 'It has a sour sound. I am sure it is a fine one, of its kind.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Yrsa gives you a flask of the oil she uses on the clapper.',
        grant: { item: 'item.lantern_oil', qty: 3 },
      },
      {
        at: 3,
        line: 'Yrsa gives you a moonstone. It was in the rafters when she came.',
        grant: { item: 'item.moonstone', qty: 1 },
      },
      {
        at: 5,
        line: 'Yrsa leaves a cake of honey bread at the tower door for you every day.',
        help: { kind: 'item', item: 'item.honey_cake', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('performance', 50)],
        line: 'I heard you playing down in the court. I rang the hour a little late, so as not to step on it.',
      },
      {
        if: [passed('gale')],
        line: 'The bell swung by itself when you came up the hill. I think it was being polite.',
      },
    ],
    events: {
      2: [
        'You feel a blizzard in the rope before you hear it. It goes tight, as if somebody were on the other end.',
        'Then I ring, and people who will never know my name turn round and go indoors.',
        'I used to want to be thanked for it. A herder told me once that he sets his bread by my bell.',
        "That did it. I am in somebody's bread. I have not wanted anything else since.",
      ],
      4: [
        'I am a little deaf now. This side. You will have noticed that I stand crooked when you talk.',
        'It goes with the work. The one before me could not hear at all, and she was never a minute out.',
        'She rang by the light on the snow. She taught me that before she taught me the rope.',
        'I still hear the low notes. And I can hear you coming, on the stair. You skip the fourth step.',
      ],
    },
  },
  {
    npc: 'npc.nils',
    reply: {
      loved: 'That blue. That blue! There is a mountain I have had wrong for six years. Excuse me.',
      liked: 'Wonderful. I can grind that. May I grind it?',
      neutral: 'Thank you. I shall draw it, very small, in a corner.',
      disliked: 'It is a brown sort of thing, is it not. Inside and out.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Nils gives you a roll of linen, primed on one side.',
        grant: { item: 'item.linen_cloth', qty: 2 },
      },
      {
        at: 3,
        line: 'Nils gives you two edelweiss, pressed flat and still white.',
        grant: { item: 'item.edelweiss', qty: 2 },
      },
      {
        at: 5,
        line: 'Nils leaves a piece of quartz on the market wall for you every day. He says to look through it.',
        help: { kind: 'item', item: 'item.quartz', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('cartography', 60)],
        line: 'I copied a bend of the road from your map. I have put your name by it. It is a very good bend.',
      },
      {
        if: [passed('athletics')],
        line: 'You got to the top that fast? But then you cannot have looked at anything!',
      },
    ],
    events: {
      2: [
        'A map is a painting that has to be right. A painting is a map that does not.',
        'I do both, on the same sheet. The guides complain. They say the clouds are not useful.',
        'But I have watched people unfold it. They find where they are, and then they look at the clouds.',
        'So now I put the clouds in first. The guides can have what is left.',
      ],
      4: [
        'There is a valley I will not paint. You have been there. Everybody hurries through it.',
        'I went to draw the ground, and there was a chimney standing up out of the snow. Only that.',
        "I drew the chimney. Then I thought, that is somebody's chimney, and I could not finish the sheet.",
        'I kept it. It is the only one I ever kept. I think I am waiting to find out whose.',
      ],
    },
  },
  {
    npc: 'npc.dorte',
    reply: {
      loved: 'Feel the weight of that. That is a warm winter, that is. You are a good soul.',
      liked: 'They will like that. And if they do not, I will.',
      neutral: 'Thank you kindly. The goats will tell me what it is for.',
      disliked: 'I cannot be wearing that. The ewes would never let me hear the end of it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Dorte gives you an armful of hay and tells you who to give it to.',
        grant: { item: 'item.hay', qty: 4 },
      },
      {
        at: 3,
        line: 'Dorte gives you three tufts of snow wool, combed out.',
        grant: { item: 'item.snow_wool', qty: 3 },
      },
      {
        at: 5,
        line: 'Dorte leaves a tuft of snow wool on the pen gate for you every day.',
        help: { kind: 'item', item: 'item.snow_wool', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('husbandry', 60)],
        line: 'The old ewe came to you. She does not come to me. I raised her from a bottle!',
      },
      {
        if: [skill('taming', 50)],
        line: 'I hear you talk to the wild ones. Talk to the wolves, would you. Tell them it is rude.',
      },
    ],
    events: {
      2: [
        'Forty one head, and I know every one from behind. That is mostly the end you see.',
        'They are not clever. They are something better than that. They all agree.',
        'One lifts her head and they all do. You would think it was fear. It is only good manners.',
        'I tried it with people. It does not work. They want to know why.',
      ],
      4: [
        'I had a sister who went down to live in a town. She writes. It is all about curtains.',
        'She asks when I am coming down. Every letter. She thinks I am stuck up here.',
        'I wrote back once that she could come up, and I would teach her to shear. That was eleven years ago.',
        'I still have the second pair of shears oiled. It is no trouble. It is only a bit of oil.',
      ],
    },
  },
  {
    npc: 'npc.magnus',
    reply: {
      loved:
        'You carried this up the mountain? For ME? Sit. You are not leaving until you are round.',
      liked: 'In the pot! Everything good goes in the pot. Come back at dusk.',
      neutral: 'Very nice! I will put it on the high shelf with the other mysteries.',
      disliked: 'I will be brave about this. I will bury it, and we will speak no more of it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Magnus takes 5 percent off everything on his counter for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Magnus gives you a bowl of hearth soup, and a second one in case of the first.',
        grant: { item: 'item.hearth_soup', qty: 2 },
      },
      {
        at: 5,
        line: 'Magnus keeps a hot stew for you every day.',
        help: { kind: 'item', item: 'item.hearty_stew', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('cooking', 60)],
        line: 'Somebody asked me for your soup. By name. In my own kitchen! I was so proud I burned the bread.',
      },
      {
        if: [skill('fishing', 50)],
        line: 'I hear you are good at the ice holes. Bring me a burbot and I will name a chair after you.',
      },
    ],
    events: {
      2: [
        'Everyone who comes through that door is colder than they will admit. So I do not ask.',
        'I say: that chair is too near the fire, would you mind it for me? And they sit in it, to help.',
        'Works every time. Pride is a kind of coat. You have to let people take it off by themselves.',
        'You are in the chair now. Did you notice? It is a good trick. I am not sorry.',
      ],
      4: [
        'I cannot cook for one. I have tried. I put out one bowl, and I look at it, and I put it back.',
        'So on quiet nights I make soup for six and take it round the cells. They think it is kindness.',
        'It is only that I do not like the sound of one spoon.',
        'You came by last week when the pass was shut. Two spoons. It was the best soup I made all winter.',
      ],
    },
    partner: {
      scene: [
        'I have laid the small table. Not the long one. I had to ask Astrid where it was.',
        'I practiced this on the oven. The oven thought it was very moving.',
        'I have fed everybody on this mountain, and there is one person I look up for when the door goes.',
        'It is you. In case that was not clear. It was clearer to the oven. A hearth token would do it.',
      ],
      offer: 'Is that a hearth token? I have flour on my hands. I have flour everywhere. Ask me!',
      yes: 'Yes! Oh, yes. I am bringing the big ladle. I am bringing both ladles.',
      wait: 'Yes! But where would I put the oven? We need a house. A small one with a very large kitchen.',
      chat: {
        spring: 'The first green thing came up by the door. I nearly cooked it. I did not cook it.',
        summer:
          'Cold berries and cream today, and nobody in the house to share it with but you. Good.',
        autumn: 'I have forty jars in the cellar. Do not open the one with the ribbon. Not yet.',
        winter:
          'Snow to the sill. Nobody can come and nobody can go. I made far too much. Sit down.',
      },
      endAsk: 'Magnus, I think we should go back to being friends.',
      ended:
        'Oh. Well. Thank you for telling me sitting down. There is still a chair. There is always a chair. Eat something.',
    },
  },
  {
    npc: 'npc.astrid',
    reply: {
      loved:
        'Look at the grain in that. No, look. You did not rush it. I could marry whoever made this.',
      liked: 'That is going straight on the fire, and I mean it kindly.',
      neutral: 'Thanks. Put it anywhere that is not hot. So, outside.',
      disliked: 'That will burn. I do not mean it is a threat. It just will.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Astrid takes 5 percent off everything at the smithy for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Astrid gives you four lumps of blue coal from her own pile.',
        grant: { item: 'item.blue_coal', qty: 4 },
      },
      {
        at: 5,
        line: 'Astrid mends one thing of yours at the great forge for free, once a day.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('smithing', 60)],
        line: 'You took it out of the fire a breath before I would have. You were right. Do not do it again.',
      },
      {
        if: [skill('mining', 50)],
        line: 'I can tell your ore from the rest. You leave the dirt where you found it. Bless you.',
      },
    ],
    events: {
      2: [
        'This forge has not been cold since before the walls went up. I did not light it. I only feed it.',
        'I sleep about four hours. Then I get up and look at it, and it looks at me, and I go back.',
        'People ask what I would make if I could make anything. A lid, I tell them. For one night.',
        'I am joking. I would lie there listening for it.',
      ],
      4: [
        "I made a bell once. Yrsa asked me to. It is a smith's bell, so it is ugly, and it rings flat.",
        'She hung it anyway, low down, where the wind gets it. She says every tower wants one honest note.',
        'I pretend that I cannot hear it from here. I can hear it from everywhere.',
        'You asked me what that sound was, the first day. Nobody else ever has. I went quite red. It was the forge.',
      ],
    },
    partner: {
      scene: [
        'Come here. Hold that end. No, there. Good. Now you cannot leave while I say this.',
        'I am bad at this. I have been bad at it for a month. I made a hinge every time I lost my nerve.',
        'There are thirty hinges on that bench. I do not own one door.',
        'So. I think I want a door, and you behind it. A hearth token would do it. You can let go of the iron.',
      ],
      offer: 'Is that for me? Hold on. I am putting the hammer down. Right. It is down. Go on.',
      yes: 'Yes. Good. Yes. I am going to go and stand in the snow for a minute. Come with me.',
      wait: 'Yes, but we want a house first. I have the hinges. I have so many hinges.',
      chat: {
        spring: 'I mended the gate. It was not broken. I mended it anyway.',
        summer:
          'Too hot for the forge and too hot out of it. I put my head in the rain barrel. Try it.',
        autumn:
          'Everyone wants skates and axes, all in one week. I wanted to come home. So I came home.',
        winter: 'You had your feet on me all night. They were like two fish. I did not move.',
      },
      endAsk: 'Astrid, I think we should go back to being friends.',
      ended:
        'Right. No, it is all right. Iron tells you when it is done, and you ought to listen. Bring me your mending all the same.',
    },
  },
  {
    npc: 'npc.jonas',
    reply: {
      loved: 'Oh, she is a beauty. Look at those runners. I am going to pretend I made her.',
      liked: 'That will be part of something fast by the end of the week.',
      neutral: 'Thanks! Everything is a sled if the hill is steep enough.',
      disliked: 'No good, that. No glide in it. I am sorry. I did check.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Jonas takes 5 percent off everything in the sled shop for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Jonas gives you two cloud pine planks, already bent the right way.',
        grant: { item: 'item.cloud_pine_plank', qty: 2 },
      },
      {
        at: 5,
        line: 'Jonas leaves a pot of horn glue out for you every day.',
        help: { kind: 'item', item: 'item.horn_glue', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('athletics', 50)],
        line: 'You steer with your hips. I can teach a person anything but that. I could not learn it myself.',
      },
      {
        if: [skill('woodworking', 60)],
        line: 'I turned your work over to look at the underside. That is where people lie. You did not.',
      },
    ],
    events: {
      2: [
        'A bad sled goes straight. A good sled goes where you look. So you have to be careful what you look at.',
        'My first one went into the abbey pond, with my uncle on it. He had been looking at the pond.',
        'It was a fine pond. He came up shouting that it turned beautifully.',
        'He bought the next one. I have been in business ever since.',
      ],
      4: [
        'I do not ride any more. My knee went, on the Elbow, eight winters back. It clicks when it snows.',
        'So I build them, and I stand at the bottom, and I watch other people come down my hill.',
        'I hold my breath the whole way. Every time. I do not think I have told anybody that.',
        'When it is you coming down, I forget to. I just watch. I thought that was worth saying.',
      ],
    },
    partner: {
      scene: [
        'I built something. It is out the back. Do not laugh. All right, you can laugh.',
        'It is a sled for two. I have never made one. The balance is all different, you have to trust the other one.',
        'I thought I might try it myself, knee and all. If you were in front. If you were steering.',
        'I would go down any hill you were looking at! So. People carve hearth tokens. I have heard. I am only saying!',
      ],
      offer: 'Oh. Oh, is that... give me a second. My knee has gone. The good one. Ask me anyway.',
      yes: 'Yes. Yes! We are going to need a bigger shed. I am so happy I could fall off something.',
      wait: 'I would love to. But we have no house, and I cannot ask you to live in a shed. It is a nice shed. No.',
      chat: {
        spring: 'The snow is going soft. I hate this bit. Come and be cheerful at me.',
        summer: 'I put wheels on one. It got as far as the pond.',
        autumn: 'First frost! Did you see? I was out there at dawn in my socks.',
        winter: 'Perfect snow today. I kept the hill for us. I told them it was being repaired.',
      },
      endAsk: 'Jonas, I think we should go back to being friends.',
      ended:
        'Ah. All right. I would sooner know at the top than at the bottom. You can keep the front seat. It is only a sled.',
    },
  },
  {
    npc: 'npc.signe',
    reply: {
      loved:
        'Do you know what this fetches in the south? I do. And I am keeping it. That is how much I like it.',
      liked: 'You have been paying attention. I approve. It is rarer than saffron.',
      neutral: 'Thank you. It will look well next to something else.',
      disliked: 'Not indoors, thank you. There are fabrics.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Signe takes 5 percent off everything at her counter for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Signe gives you a moonstone in a twist of felt. She has written it off, she says.',
        grant: { item: 'item.moonstone', qty: 1 },
      },
      {
        at: 5,
        line: 'Signe will mind your market stall for a day, once a week.',
        help: { kind: 'clerk', every: 'week' },
      },
    ],
    deeds: [
      {
        if: [skill('bartering', 60)],
        line: 'I lost eleven coin to you on Tuesday and I would do it again. It was like dancing.',
      },
      {
        if: [skill('tailoring', 50)],
        line: 'That seam is your own? Turn round. Again. Hm. I am thinking of a number, and it is a good one.',
      },
    ],
    events: {
      2: [
        'I came up here for one winter, to sell coats. It seemed clever. Who needs a coat more?',
        'They all had coats. Very good coats. I had forty coats and no fare home.',
        'So I asked them what they did not have. Oranges, they said. Buttons. News.',
        "I have never sold another coat. But I am warm, and I know everybody's news. It worked out.",
      ],
      4: [
        'I keep two books. One is what people owe me. The other is what I owe, and nobody has seen that one.',
        'It is not coin. It is Magnus, for the first winter. It is Yrsa, for ringing when I was late on the road.',
        'I pay a little off when I can. They think that I am bad at sums. I let them think it.',
        'You are in the second book. Quite a long page. I thought it was only fair to warn you.',
      ],
    },
    partner: {
      scene: [
        'I have shut early. I have never shut early. There is a man out there trying the handle.',
        'I have been over it and over it, and I cannot find the catch. There is always a catch.',
        'You do not want anything from me. You come in, and you ask how the road was, and you listen.',
        'I would like to stop keeping a page on you. I would like it to be one book. I believe that the usual form is a hearth token.',
      ],
      offer: 'A hearth token. I am not going to haggle. Look at me, not haggling. Ask.',
      yes: 'Sold. No. Given. How odd that feels. I like it. Take me home and I will rearrange everything.',
      wait: 'I accept, on terms. The terms are a house. I will not be moved on the matter of windows.',
      chat: {
        spring: 'The road is open. Oranges by the end of the week. The first one is ours.',
        summer: 'I sold a man his own hat today. He was delighted. I gave him the coin back.',
        autumn: 'I am counting stock. Come and hold the lamp and tell me I am right.',
        winter: 'No carts for a month. I ought to be worried. I have been reading. In a chair.',
      },
      endAsk: 'Signe, I think we should go back to being friends.',
      ended:
        'I see. Then we will close the page evenly, with nothing owing. You were good for me. I shall write that down somewhere.',
    },
  },
];
