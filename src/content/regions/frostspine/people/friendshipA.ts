import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Ursel, Eirik, Sunniva, Bram, Kasper, Ingrid, Oswin. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.ursel',
    reply: {
      loved:
        'That is far too good for an old abbess. I shall wear it out, and enjoy every day of it.',
      liked: 'Thank you. That will be warm in somebody before the week is out.',
      neutral: 'How kind. The house will find a use for it. The house always does.',
      disliked: 'I will accept the thought and hand you back the rest.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ursel gives you two bowls of porridge, and watches until you have eaten one.',
        grant: { item: 'item.monks_porridge', qty: 2 },
      },
      {
        at: 3,
        line: 'Ursel gives you a length of snowfelt from the linen press.',
        grant: { item: 'item.snowfelt', qty: 1 },
      },
      {
        at: 5,
        line: 'Ursel keeps a bowl of porridge by the hearth for you every day.',
        help: { kind: 'item', item: 'item.monks_porridge', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('survival')],
        line: 'Eirik says you kept your head out on the White. He said it twice. He does not say things twice.',
      },
      {
        if: [skill('cooking', 50)],
        line: 'I had your soup. I went back for more, and I am the one who tells the novices not to.',
      },
    ],
    events: {
      2: [
        'I was the cook here for thirty years. Then they made me abbess, which is the same work with more letters.',
        'You count heads, you count bowls, and you hope the two numbers agree by evening.',
        'The first winter I got it wrong. Six people, and soup for four. I have never told anyone who went without.',
        'Now I count twice, and I make too much. That is the whole of my wisdom. Have some.',
      ],
      4: [
        'People come up the road wanting something large. Peace, mostly. A few want to be told off.',
        'I give them a broom. There is a lot of snow, and a broom is a very patient teacher.',
        'About the third week they stop asking me questions. They have started asking each other.',
        'You never wanted anything large from me. You wanted to know if the wood was in. I noticed that.',
      ],
    },
  },
  {
    npc: 'npc.eirik',
    reply: {
      loved: 'Good rope is somebody coming home. You could not have picked better.',
      liked: 'That goes in the pack today. Not the shelf. The pack.',
      neutral: 'Thanks. I will find out what it weighs, and then I will find out if I like it.',
      disliked: 'It would be frozen stiff by noon, and so would whoever was wearing it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Eirik gives you a tonic for the cold, and shows you where to keep it so it does not freeze.',
        grant: { item: 'item.warming_tonic', qty: 1 },
      },
      {
        at: 3,
        line: 'Eirik gives you a coil of ice rope he has tested himself.',
        grant: { item: 'item.ice_rope', qty: 1 },
      },
      {
        at: 5,
        line: 'Eirik leaves two trail biscuits at the flagpole for you every day.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('athletics')],
        line: 'Sunniva showed me your time. She had underlined it. I have never seen her underline.',
      },
      {
        if: [skill('cartography', 50)],
        line: 'I looked at your map of the Ledgewalk. You put the soft edge in. Nobody puts the soft edge in.',
      },
    ],
    events: {
      2: [
        'You want to know the secret of the mountain? Turn round early. That is it. I could sell it.',
        'Everyone plans the way up. Nobody plans the way down, and you are tired for all of it.',
        'I have turned round eleven times within sight of the flag. I remember each one better than the times I got there.',
        'Eat something. You are planning the way down, I can see it. Good.',
      ],
      4: [
        'I lost a man once. Not lost as in dead. I lost him. I looked back, and there was only snow.',
        'It took me four hours, and he was sitting behind a rock, quite happy, having his lunch.',
        'He thought I was the one who was lost. He had saved me half a pie.',
        'I laugh when I tell it. I count my people every two minutes, and I have never stopped.',
      ],
    },
  },
  {
    npc: 'npc.sunniva',
    reply: {
      loved: 'These bite! Look at that edge! I am going out. I am going out right now. Come on!',
      liked: 'Ooh, useful. That is worth four seconds, easily. Maybe five.',
      neutral: 'Thanks! It is a bit heavy, but I will think about it.',
      disliked: 'How much does it weigh? No. Sorry. No.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sunniva gives you two stamina draughts and tells you when to drink them. It is before you need to.',
        grant: { item: 'item.potion_stamina_5', qty: 2 },
      },
      {
        at: 3,
        line: 'Sunniva gives you a frostberry tart. It is what she eats at the top.',
        grant: { item: 'item.frostberry_tart', qty: 1 },
      },
      {
        at: 5,
        line: 'Sunniva leaves two frostberries in your boots every day. She thinks it is funny.',
        help: { kind: 'item', item: 'item.frostberry', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('athletics', 60)],
        line: 'You went up the Guides Wall and you were not even breathing hard. I was watching. I was annoyed!',
      },
      {
        if: [passed('survival')],
        line: 'Eirik passed you? For the White? He made me do it twice. TWICE.',
      },
    ],
    events: {
      2: [
        'I write every time down. All of them. The bad ones are more useful, honestly.',
        'My first summit was four days. There was a tent, and a mule. The mule gave up before I did.',
        'Now it is fifty one minutes, and I still do not know what I do with the other three days.',
        'I think I just climb it again. Is that odd? You can say if it is odd.',
      ],
      4: [
        'Somebody beat my time last spring. A visitor. Eighteen seconds. They did not even know about the wall.',
        'I congratulated them. I put it up on the board myself, in my best writing.',
        'Then I went and sat in the sled shed for an hour. I had not known I was going to do that.',
        'You found me and you did not say anything, you just sat there. I have never put that on a board. I should.',
      ],
    },
  },
  {
    npc: 'npc.bram',
    reply: {
      loved:
        'Now that has balance. Look at that. You have just ruined every other sword in this hall for me.',
      liked: 'Very decent of you. I shall insult you a little less today.',
      neutral: 'A gift! For me! And I was so rude about your footwork.',
      disliked: 'Is this a joke? It is quite a good joke. Take it away.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Bram gives you two of the good whetstones.',
        grant: { item: 'item.whetstone', qty: 2 },
      },
      {
        at: 3,
        line: 'Bram gives you a bar of froststeel. He says it is from a sword that lost.',
        grant: { item: 'item.froststeel_ingot', qty: 1 },
      },
      {
        at: 5,
        line: 'Bram leaves a whetstone on the bell rack for you every day.',
        help: { kind: 'item', item: 'item.whetstone', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('blades', 60)],
        line: 'I told a student to stand the way you stand. They fell over. It takes some doing, evidently.',
      },
      {
        if: [passed('evasion')],
        line: 'Kasper could not hit you? Kasper is unbearable about hitting people. This is a great day.',
      },
    ],
    events: {
      2: [
        'Why bells? Because a bell does not argue. You rang it or you did not.',
        'Before the bells, everybody won. You would ask two people about a bout and get two winners.',
        'We had a man here who had never lost in his life, to hear him. We hung the bells on a Monday.',
        'He left on the Tuesday. Nice fellow. I believe he does very well in the south.',
      ],
      4: [
        'I am not as quick as I was. There. I have said it to somebody, and the roof has stayed on.',
        'Ingrid knows. She has started finishing half a step early, and she thinks I have not seen.',
        'I spent twenty years teaching people to beat me. It is a strange thing to be good at.',
        'One of them is going to do it before the thaw. I shall be furious. I am looking forward to it enormously.',
      ],
    },
  },
  {
    npc: 'npc.kasper',
    reply: {
      loved: 'It is exactly my color. You have an eye. I had begun to worry about you.',
      liked: 'Charming. I will let you have the first touch next time.',
      neutral: 'How thoughtful. How very practical. I will put it somewhere.',
      disliked: 'I am going to pretend you dropped that.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Kasper gives you a flower off the ledge. He says anyone could have reached it. Nobody could have.',
        grant: { item: 'item.edelweiss', qty: 2 },
      },
      {
        at: 3,
        line: 'Kasper gives you a blue topaz he won off somebody.',
        grant: { item: 'item.blue_topaz', qty: 1 },
      },
      {
        at: 5,
        line: 'Kasper leaves you a snowcap or two every day, with a note about your guard.',
        help: { kind: 'item', item: 'item.snowcap', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('evasion', 60)],
        line: 'You leaned out of the way of a door this morning. I saw it. I nearly wept.',
      },
      {
        if: [passed('blades')],
        line: 'So Bram has passed you. Did he do the sigh? He does the sigh when he is pleased.',
      },
    ],
    events: {
      2: [
        'People think it is about being quick. It is about being somewhere else, politely.',
        'You do not dodge a blow. You simply had other plans, a hand to the left.',
        'My grandmother could cross a full market without touching a soul. She carried eggs.',
        'I learned everything from her. She thinks I sell hats.',
      ],
      4: [
        'I do not tell this one. I was hit once. Properly. I was seventeen and I was showing off.',
        'It is under the collar. That is why the collar. You may stop admiring the collar now.',
        'I could have stopped, and I thought about it. What I could not bear was that he had been good.',
        'So I went and asked him to teach me. He runs this place. He still says I drop my shoulder.',
      ],
    },
  },
  {
    npc: 'npc.ingrid',
    reply: {
      loved:
        'That is a proper spear. I am going to walk about with it. I may not come back for supper.',
      liked: 'Good. Useful. Thank you.',
      neutral: 'Thank you. I will put it by the wall with the other things.',
      disliked: 'No. But thank you for the walk up here.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ingrid gives you a strip of leather for your grip.',
        grant: { item: 'item.rime_leather', qty: 1 },
      },
      {
        at: 3,
        line: 'Ingrid gives you a plank of cloud pine, straight as a string.',
        grant: { item: 'item.cloud_pine_plank', qty: 1 },
      },
      {
        at: 5,
        line: 'Ingrid leaves a slice of herders toast on the wall for you once a week. It is a big slice.',
        help: { kind: 'item', item: 'item.herders_toast', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [skill('polearms', 60)],
        line: 'You keep the point low now. I stopped worrying about you. I did not mention it, so I am mentioning it.',
      },
      {
        if: [passed('unarmed')],
        line: 'Oswin says you listened. He has told me I do not, for six years.',
      },
    ],
    events: {
      2: [
        'It is a long stick. People laugh at that until they are on the other end of it.',
        'A sword asks you to be brave. A spear asks you to stand still. That is harder.',
        'I grew up on a ledge farm. You stand still a great deal on a ledge farm.',
        'Hold here. Now breathe. There. That is the first lesson, and it is most of the last.',
      ],
      4: [
        'I am leaving Bram openings. You have seen it. You have been good enough not to say.',
        'He taught me all of this, and one day soon I will win, and then what will I have done?',
        'I asked Ursel. She said to ask him. I would sooner fight a leopard.',
        'I will do it, though. I will do it properly, with everything. He would never forgive less.',
      ],
    },
  },
  {
    npc: 'npc.oswin',
    reply: {
      loved: 'I have wanted that for some time, and I was practicing not wanting it. Thank you.',
      liked: 'Good. That is a good thing. Good.',
      neutral: 'It is an object. I shall be kind to it.',
      disliked: 'No, thank you. It is very loud in the mouth.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Oswin gives you two cups of edelweiss tea in a stone bottle.',
        grant: { item: 'item.edelweiss_tea', qty: 1 },
      },
      {
        at: 3,
        line: 'Oswin gives you a pair of rime wraps. He has another hand somewhere, he says.',
        grant: { item: 'item.wraps_rime', qty: 1 },
      },
      {
        at: 5,
        line: 'Oswin leaves a sprig of edelweiss on the cloister wall for you every day.',
        help: { kind: 'item', item: 'item.edelweiss', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('unarmed', 60)],
        line: 'You closed the gate behind you without a sound. Your hands are learning on their own now.',
      },
      {
        if: [passed('gale')],
        line: 'Yrsa says the wind does as you ask. I have asked it things for years. Mostly to stop.',
      },
    ],
    events: {
      2: [
        'I hit a wall for one year. Then I hit a pillow for one year. The pillow was harder.',
        'A wall tells you when you are doing it badly. A pillow only waits.',
        'After that I was allowed to sweep. I had thought sweeping was the thing before the training.',
        'It was the training. I was very cross. I swept a great deal of snow, very crossly.',
      ],
      4: [
        'There is a cell up on the slopes where you sit for an hour and do not move.',
        'I have sat there four hundred times. I have thought about soup in all but three of them.',
        'I used to count the three. Then I noticed that I was counting, and there went the fourth.',
        'You are easy to be quiet with. I do not think about soup at all. I thought you ought to know.',
      ],
    },
  },
];
