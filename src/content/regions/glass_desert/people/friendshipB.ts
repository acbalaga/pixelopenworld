import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Linnet, Corvin, Senna, Leda, Haddon, Farrow. Text only. The last four may become partners. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.linnet',
    reply: {
      loved: 'You have been watching me. Fine. I would have been insulted if you got it wrong.',
      liked: 'Good. Light, quiet, does one thing. I like it.',
      neutral: 'Hm. Thanks. It does not rattle, at least.',
      disliked: 'I could smell that from the bottom of the stair. So could supper.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Linnet gives you two lengths of sinew cord, already stretched.',
        grant: { item: 'item.sinew_cord', qty: 2 },
      },
      {
        at: 3,
        line: 'Linnet gives you a good viperskin, and shows you where the arrow went in.',
        grant: { item: 'item.viperskin', qty: 2 },
      },
      {
        at: 5,
        line: 'Linnet hangs a plate of barb skewers on your side of the door every day.',
        help: { kind: 'item', item: 'item.barb_skewers', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('archery')],
        line: 'Three birds and not a mark on you. I went and looked at where you stood. I have been standing there since.',
      },
      {
        if: [passed('stealth')],
        line: 'You came up behind me on the stair last night. I heard you at the last step. Nobody gets to the last step.',
      },
    ],
    events: {
      2: [
        'People think that hunting is shooting. It is sitting. I am very good at sitting.',
        'You get to know a place. That bush. That stone. The fox that comes past at the same time every night and is cross about it.',
        'I have never shot at the fox. We nod.',
        'I told Cyprian that, and he said I ought to be a lamplighter. I said I did not like people. We had supper.',
      ],
      4: [
        'I missed once. Four winters back. A jackal, coming for a drover who had sat down in the sand.',
        'I had one arrow, and I missed, and I threw the bow at it. It ran off. I think it was embarrassed for me.',
        'The drover sends me dates. He tells everyone about the shot. I have never put him right.',
        'I am putting you right. I missed. I wanted one person to know, and I thought it might as well be you.',
      ],
    },
  },
  {
    npc: 'npc.corvin',
    reply: {
      loved: 'I shall enter this in the register, under Excellent. It is quite a short page.',
      liked: 'Most kind. This will be used, and the use recorded.',
      neutral: 'Thank you. I have folded it, out of habit. I do apologize.',
      disliked: 'I will find the correct drawer for it. There is a drawer. It is outside.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Corvin gives you a square of map linen with a grid already ruled on it.',
        grant: { item: 'item.linen_cloth', qty: 2 },
      },
      {
        at: 3,
        line: 'Corvin gives you an elixir for sharp eyes, from the survey cupboard.',
        grant: { item: 'item.elixir_clear_eye', qty: 1 },
      },
      {
        at: 5,
        line: 'Corvin leaves a piece of quartz on the map table for you every day, to hold a corner down.',
        help: { kind: 'item', item: 'item.quartz', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('cartography', 60)],
        line: 'I laid your sheet over ours. They differ in one place. I walked there. It is we who were wrong.',
      },
      {
        if: [passed('athletics')],
        line: 'Four minutes to the summit. I have asked Nils to add it to the map as a unit of distance.',
      },
    ],
    events: {
      2: [
        'You will have noticed that the town is on our map three times. Visitors think it is an error.',
        'It took the Society eleven years to agree on that. There was a faction that wanted it on wheels.',
        'Real ones. A small brass wagon, on a rail, let into the sheet. They had made a working model.',
        'I voted against it. I still have the model. I move it every second morning. Please do not tell anyone.',
      ],
      4: [
        'I am said to be a cold person. I have read the minutes, where it is mentioned twice.',
        'I like a thing to be where it is. People are not. They are somewhere else by the time that one has written it down.',
        'So I have a private sheet. It has no roads on it. It has where people were standing when they told me something.',
        'You are on it. You are by that table, on the left, in the rain. I hope you do not mind being a place.',
      ],
    },
  },
  {
    npc: 'npc.senna',
    reply: {
      loved: 'Oh, it hums. Can you hear it? Put it by your ear. It is right at the bottom.',
      liked: 'That is going under a rune before the moon is down. Thank you.',
      neutral:
        'Thank you. I will look at it at about three. Everything makes sense at about three.',
      disliked: 'It is a very quiet thing. No. I mean that nobody is in.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Senna gives you a paper of rune dust. It gets everywhere, so you may as well.',
        grant: { item: 'item.rune_dust', qty: 4 },
      },
      {
        at: 3,
        line: 'Senna gives you a sunstone, for working by.',
        grant: { item: 'item.sunstone', qty: 1 },
      },
      {
        at: 5,
        line: 'Senna leaves you a twist of rune dust every day, on the way to bed.',
        help: { kind: 'item', item: 'item.rune_dust', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('enchanting', 60)],
        line: 'I turned your work over in the lamp. You cut the last stroke first. Who taught you that? Nobody? Good.',
      },
      {
        if: [skill('deciphering', 50)],
        line: 'Idris says you read a whole wall. I only ever learn the short words. They are the ones that do things.',
      },
    ],
    events: {
      2: [
        'I sleep when the wagons roll. I have slept through every road in this desert. I have seen none of them.',
        'You wake up, and the stars are in the right place, and the ground is a different color. It is like being posted.',
        'Somebody asked me once if it was lonely, being up when nobody is. I said that I had not noticed.',
        'I noticed after that. So I started leaving the lamp where people could see it. You came. That is how that works.',
      ],
      4: [
        'I made a mistake once that I cannot find. It was a good knife. I put one small rune on it, for keeping an edge.',
        'It was perfect. And it sat there, and it was sad. I do not know how else to say it. A sad knife.',
        'I have it still. I take it out and tell it things. I know. You are allowed to laugh.',
        'It was brighter on Thursday. I tried to think what I had told it about. It was you, dropping the tray.',
      ],
    },
    partner: {
      scene: [
        'It is nearly light. You ought to go. No, wait. I had it all worked out at three.',
        'I carved something. It is the smallest rune I know. You are supposed to put it on a door.',
        'It only means: somebody is in. That is all. I have never had anywhere to put it.',
        'I would like to be who is in. Or I would like it to be you, and I come home. If that is a yes, it is a hearth token you want.',
      ],
      offer: 'Is that what I think it is? Hold it nearer the lamp. My hands are all dust. Ask me.',
      yes: 'Yes! Yes. I will have to learn what mornings are for. You can explain it to me.',
      wait: 'Yes. But a rune for a door does want a door. We need a house first. I can wait. I am good at late.',
      chat: {
        spring:
          'It rained in the night. I went out and stood in it. You were snoring. It was all perfect.',
        summer: 'It is too short, the night. I have complained to nobody in particular.',
        autumn:
          'I left a light in the window for you, and then I remembered that you were in here.',
        winter: 'Sixteen hours of dark! I have so many plans. Most of them are blankets.',
      },
      endAsk: 'Senna, I think we should go back to being friends.',
      ended:
        'I thought it had gone quiet. No, you were right to say it out loud. Leave your lamp where I can see it now and then.',
    },
  },
  {
    npc: 'npc.leda',
    reply: {
      loved: 'You beauty. Not you. Well. You as well.',
      liked: 'Straight in the fire with it. That is a compliment, ask anyone.',
      neutral: 'Ta. Chuck it on the wagon. If it falls off, it was not meant to be.',
      disliked: 'That would go up like a haystack. Get it away from my sleeve.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Leda takes 5 percent off everything at the forge wagon for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Leda gives you two bars of star iron, still warm.',
        grant: { item: 'item.star_iron_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Leda mends one thing of yours for free, once a day, while the kettle boils.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('smithing', 60)],
        line: 'I heard your hammer from the well. I said to the camel: that one is not counting. That one is listening.',
      },
      {
        if: [skill('mining', 60)],
        line: 'You found star iron with no crater round it? Then you know what a stone looks like when it is lying.',
      },
    ],
    events: {
      2: [
        'A forge on wheels! They all said no. Too heavy. Too hot. You will set fire to the desert.',
        'So I asked, what is there out here to set fire to? And there was a long quiet, and Joss started measuring.',
        'We set fire to Joss. Only a little. He was very decent about it. He said the axle was fine.',
        'Best day of my life. Smoke going up, wheels going round. I stood on the back and shouted at everybody.',
      ],
      4: [
        'I shout because of the hammering. It has made me a bit loud. I know that it has.',
        'My mother used to say: Leda, they can hear you in the next well. I took it as a kindness. It was not one.',
        'So sometimes I go and sit out past the last wagon and do not say anything. For practice.',
        'You came and sat down there once. You did not ask what was wrong. Nothing was wrong. It was lovely. Pass me that rag.',
      ],
    },
    partner: {
      scene: [
        'Right. I am going to say this quietly. Watch. This is me being quiet.',
        'I have hit a lot of things in my life, and I have mended most of them. I am better at the mending.',
        'There is a thing that happens when you walk up. The hammer goes light. I have checked the hammer. It is not the hammer.',
        'It is you. I would like that at breakfast, please. Every day. A hearth token would do it. Was that quiet?',
      ],
      offer:
        'Is that... it IS. Hold on, I have to put this down, it is on fire. All right. Go on. Ask!',
      yes: 'YES! Sorry. Yes. They will have heard that at the next well. Good!',
      wait: 'Yes! Only where would I put the anvil? We want a house. With a floor that means it.',
      chat: {
        spring: 'I made you a gate. I know we do not need one. Swing it. Go on, swing it.',
        summer: 'I fried an egg on the step. It was for a bet. You can have the egg.',
        autumn: 'Fire is in, boots are off, and I am not shouting. Look at us.',
        winter:
          'Everyone moans about the cold. I have never been cold in my life. Give me your hands.',
      },
      endAsk: 'Leda, I think we should go back to being friends.',
      ended:
        'Oh. Right. No, that is... thanks for not writing me a letter. You still get your mending done. I mean it. Come by.',
    },
  },
  {
    npc: 'npc.haddon',
    reply: {
      loved:
        'I could make nine things out of this. I have started. I have started on four of them.',
      liked: 'Ah, now, look, there is a little thread on it. That is somebody being clever.',
      neutral: 'Thank you! What does it do? Nothing? Even better, then I get to decide.',
      disliked: 'It is sort of damp. All the way through. Interesting. No, thank you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Haddon takes 5 percent off everything at the gadget wagon for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Haddon gives you two brass fittings that fit each other and nothing else. So far.',
        grant: { item: 'item.brass_fittings', qty: 2 },
      },
      {
        at: 5,
        line: 'Haddon will mind your market stall for a day, once a week, and only rearrange a little.',
        help: { kind: 'clerk', every: 'week' },
      },
    ],
    deeds: [
      {
        if: [skill('tinkering', 60)],
        line: 'I took your work apart. I put it back! It went back in the same order. That is the best thing I can say to anybody.',
      },
      {
        if: [skill('tailoring', 50)],
        line: 'A seam is just a lot of very small gears that have agreed to stay still. I thought about it all night.',
      },
    ],
    events: {
      2: [
        'The glasses were an accident. I dropped a lens in the lamp black, and I was too tired to wash it.',
        'I put it in anyway and went out, and there was no well. There had been a well! Every day for a year!',
        'I walked right through where it was. I felt such a fool. Then I sold forty pairs.',
        'I still take mine off sometimes and look at it. It was a very nice well.',
      ],
      4: [
        'I do not finish things. You will have seen the shelf. People are kind about it.',
        'It is that when they are done, they are only what they are. Before that, they might be anything.',
        'My sister got married and I gave her half a clock. She has it on the wall. It is right for six hours a day.',
        'I finished something last night. The first one in two years. It is a cup hook. I made it because you keep putting your cup down on the springs.',
      ],
    },
    partner: {
      scene: [
        'Close your eyes. Hold out your hand. No, flat. Flatter. It rolls.',
        'It is a box. If you turn the handle it plays a tune, and then there is a gap, and I could not work out what went in it.',
        'I had it a month. And then you were humming, you hum when you are reading, and it was the gap. It was exactly the gap.',
        'So it is finished. I have never been so frightened. I would like to be finished as well, please. A hearth token would do it.',
      ],
      offer:
        'Is that a... it has a very nice hinge. Sorry. I am looking at the hinge. I am being nervous at the hinge. Ask me.',
      yes: 'Yes. Oh, good. Yes. I am going to build us a door that says who it is.',
      wait: 'Yes, please, and I have drawn it already, only it wants a house to go round it. Shall I draw the house?',
      chat: {
        spring:
          'I made the kettle whistle two notes. One is for hot. I forget what the other is for.',
        summer:
          'There is a fan on the ceiling. Do not stand directly under it. I am still thinking about it.',
        autumn:
          'I mended the chair, and now it is slightly taller than the table. I like it. Do you like it?',
        winter:
          'I put wheels on your boots. I have taken them off again. I am sorry about the step.',
      },
      endAsk: 'Haddon, I think we should go back to being friends.',
      ended:
        'Ah. Yes. Well, it was a good mechanism, and we did not break it, we only stopped winding it. Keep the box. It is the only thing I ever finished.',
    },
  },
  {
    npc: 'npc.farrow',
    reply: {
      loved: 'Now you are just being good to me. I do not know where to look.',
      liked: 'That is a kindness, that is. Out here you count those.',
      neutral: 'Much obliged. I will keep it dry. It is not hard.',
      disliked: 'It is a bit sweet for me. I am mostly salt, by now.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Farrow gives you a clean block of salt and a hint about soup.',
        grant: { item: 'item.salt', qty: 6 },
      },
      {
        at: 3,
        line: 'Farrow gives you three lumps of star iron the saw found.',
        grant: { item: 'item.star_iron_ore', qty: 3 },
      },
      {
        at: 5,
        line: 'Farrow leaves two lumps of salt coal by the pens for you every day.',
        help: { kind: 'item', item: 'item.salt_coal', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('mining', 60)],
        line: 'You cut a straight face. Half of them hack at it. You ask it where it wants to come apart.',
      },
      {
        if: [skill('taming', 60)],
        line: 'The big camel followed you to the gate. She has bitten everyone in this camp but me, and she thinks about me.',
      },
    ],
    events: {
      2: [
        'It is the quiet that gets you. First week, you think you have gone deaf. Second week you can hear the salt.',
        'It ticks. When the sun goes off it. All the way to the edge, tick, tick, like a great big stove.',
        'There was a lad here who could not stand it. He sang all day. He was awful at it.',
        'He went home at the end of the month, and none of us could sleep.',
      ],
      4: [
        'I had a farm. It is under water now. They moved the river, and it was all quite legal.',
        'So I walked until I found somewhere that nobody could drown. That was the whole of my thinking.',
        'It is funny. The first thing I cut here, a foot down, was a shell. Pink. It had been a sea.',
        'I laughed till I was sick. I have it on the sill. I would like you to have a look at it some time. It is a nice shell.',
      ],
    },
    partner: {
      scene: [
        'Walk out with me a bit. Mind that edge. There. Look back.',
        'Two lots of prints. I have been out here nine years and I have only ever made the one.',
        'I am not a great one for talking. I had a speech. The camel has heard it, and she walked off in the middle.',
        'I would like there to be two lots. That was all it said, really. It went on a bit. There was a hearth token in it, somewhere near the end.',
      ],
      offer:
        'Is that for... let me wipe my hands. They are never clean. All right. I am listening.',
      yes: 'Yes. I would like that more than anything I can think of. I will bring the shell.',
      wait: 'I would, and gladly. But it wants a roof, and somewhere green to look at. Get us a house, and I will walk there.',
      chat: {
        spring:
          'I planted something. I do not know what it is. It came up. I went and told the neighbors.',
        summer:
          'I left the shutters open to hear the rain. It is not raining. I just like that it might.',
        autumn: 'You were late, so I put your supper on the sill and sat by it. It was no trouble.',
        winter:
          'It ticks, this house, at night. When the stove goes down. I lay there and listened. It was nice.',
      },
      endAsk: 'Farrow, I think we should go back to being friends.',
      ended:
        'Aye. I thought you had something to say. It is all right. You cannot own a tide. You come and see the camels, mind.',
    },
  },
];
