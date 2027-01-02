import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 = 30) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const cleared = (boss: string) => ({ flag: `cleared:boss.${boss}` });
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Sprat, Maren, Abel, Ruth, Dunstan, Orrin, Iona, Tibbet, Juno. Text only. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.sprat',
    reply: {
      loved:
        'A bunting string! I will hang it across the loft and everyone will think it was my idea.',
      liked: 'Lovely. It will brighten the loft.',
      neutral: 'Thank you. I will give it a hook.',
      disliked: 'Ugh. Not that. My balance is fine, but my stomach is not.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sprat tosses you a coil of practice rope, tied off at both ends.',
        grant: { item: 'item.rope', qty: 2 },
      },
      {
        at: 3,
        line: 'Sprat gives you a pair of light shoes from the loft rack.',
        grant: { item: 'item.hood_hide', qty: 1 },
      },
      {
        at: 5,
        line: 'Sprat leaves a ration of dried fruit at the loft door for you every day.',
        help: { kind: 'item', item: 'item.berry_compote', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('evasion')],
        line: 'Five clean slips. You did not even look surprised. I almost fell off the rope.',
      },
      {
        if: [skill('evasion', 40)],
        line: 'You move like you do not mind being hit. That is the secret. You just are not there.',
      },
    ],
    events: {
      2: [
        'The trick with a rope is not to look at your feet. Look where you are going and the feet follow.',
        'Same with people, really. Most of what goes wrong is looking at the thing you are afraid of.',
        'I fell off this rope every day for a year. Now I fall off it on purpose, for fun.',
        'Climb up. It is lower than it looks. I will not let you drop.',
      ],
      4: [
        "I was a ropewalker's daughter. My father fell once, from forty feet, and walked away.",
        'He never walked a rope again. He took up knitting. I think he was happier.',
        'I walk on market days because the square is the biggest crowd I know.',
        'A crowd is just a lot of quiet people. When you step out they hold their breath, together.',
      ],
    },
    partner: {
      scene: [
        'I strung a rope across the loft. A new one, high up, with a little platform in the middle.',
        'I stood on it for an hour with nobody watching. I wanted to see if I would fall.',
        'I did not. Then I thought, I would like someone to know. I thought of you.',
        'I have never had anyone to tell. I would like to share a home, if you would take the risk.',
        'A hearth token is all it takes. I will catch you the rest of the way.',
      ],
      offer:
        'You made me a hearth token. That is the nicest thing anyone has handed me without a rope attached.',
      yes: 'Then it is settled. I will bring the ropes, the shoes and all the bad jokes.',
      wait: 'Yes, but first a house. I am used to heights. A floor with a ceiling will take adjusting.',
      chat: {
        spring:
          'Fresh rope came in. I braided you a bracelet from the offcut. It is not for climbing.',
        summer:
          'Market day was loud. I walked the high rope, and they cheered. Then I came home to you.',
        autumn: 'The wind is up. I stay low and keep a hand on the line. Come inside.',
        winter: 'No rope work when it ices. I sit by the fire with a cup. It is nice.',
      },
      endAsk: 'Sprat, I think we should go back to being friends.',
      ended: 'I understand. It was a good fall, even so. The rope is still strung for you.',
    },
  },
  {
    npc: 'npc.maren',
    reply: {
      loved: 'A feather charm. I will wear it on the ledge. The gulls will think I belong to them.',
      liked: 'Good. A climber can always use that.',
      neutral: 'Thank you. It goes on the hook.',
      disliked: 'I will not say what the gulls would do with that. Take it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Maren gives you a handful of dried gull eggs from the high ledge, cleaned and safe.',
        grant: { item: 'item.duck_egg', qty: 2 },
      },
      {
        at: 3,
        line: 'Maren gives you a length of climbing rope with a hook knot.',
        grant: { item: 'item.rope', qty: 2 },
      },
      {
        at: 5,
        line: 'Maren leaves an egg at the ledge top for you every day.',
        help: { kind: 'item', item: 'item.egg_large', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('athletics')],
        line: 'Ninety seconds, stone to tower. I timed you. I did not believe the watch.',
      },
      {
        if: [skill('athletics', 40)],
        line: 'You do not look at the drop any more. That is how you know it has stopped mattering.',
      },
    ],
    events: {
      2: [
        'I climb for eggs. People think it is about the height. It is about the hands.',
        'You can go up anything if your hands do not argue. The legs follow.',
        'The gulls do not like me. I do not like them. We have an arrangement.',
        'It involves a lot of shouting and one very long stick.',
      ],
      4: [
        'My mother fell off the east ledge when I was nine. She lived. She never climbed again.',
        'I took up the rope the next day. I did not tell her. She knew, and let me.',
        'Now I think I climb partly because she could not. It feels like a way of keeping her company.',
        'Come up with me one morning. I will tie you in and you can look out.',
      ],
    },
  },
  {
    npc: 'npc.abel',
    reply: {
      loved: 'Lamp oil. Good, clean oil. You have no idea what it means on a long night.',
      liked: 'Kind of you. The lamp thanks you, and so do I.',
      neutral: 'Thank you. It will keep.',
      disliked: 'No. I think the lamp would rather go dark.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Abel gives you a flask of lamp oil from the lighthouse store.',
        grant: { item: 'item.lantern_oil', qty: 2 },
      },
      {
        at: 3,
        line: 'Abel gives you a hooded lantern, patched but sound.',
        grant: { item: 'item.lantern', qty: 1 },
      },
      {
        at: 5,
        line: 'Abel leaves a flask of oil at the cottage door for you every day.',
        help: { kind: 'item', item: 'item.lantern_oil', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('deciphering')],
        line: 'Two old logs read through. Not many can. I wrote it in the margin of mine.',
      },
      {
        if: [skill('deciphering', 40)],
        line: 'You read the faded lines now as if the ink were fresh. That is the hardest part.',
      },
    ],
    events: {
      2: [
        'I keep the light. It is not as busy as it sounds. I wind a clock, I trim a wick, I log the night.',
        'The logs go back further than the town does. The early ones are in a hand nobody writes now.',
        'I read them on slow evenings. Mostly weather and ships. Sometimes something odd.',
        'Sit, if you like. The kettle is on, and the lamp does not need me for an hour.',
      ],
      4: [
        "A keeper's life is mostly waiting for something not to happen.",
        'A ship that does not come ashore on the rocks. A night with no fog. A lamp that does not fail.',
        'When nothing happens, I have done my work. Nobody ever writes that in a log.',
        "I write it anyway. 'Quiet night.' Three words. They are the best I know.",
      ],
    },
  },
  {
    npc: 'npc.ruth',
    reply: {
      loved: 'A melon! In this wind! You must have kept it in a shed. Thank you, truly.',
      liked: 'Good. The soil does not give much, so I do not waste what I am given.',
      neutral: 'Thank you. It will go in the barn.',
      disliked: 'Even the goats would refuse that. I will bury it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ruth gives you a handful of seed potatoes, salt-hardened.',
        grant: { item: 'item.seed_potato', qty: 4 },
      },
      {
        at: 3,
        line: 'Ruth gives you a bag of compost from the barn heap.',
        grant: { item: 'item.compost', qty: 2 },
      },
      {
        at: 5,
        line: "Ruth leaves a turnip from the day's pull at the gate for you every day.",
        help: { kind: 'item', item: 'item.turnip', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('farming')],
        line: 'Three crops, and one of them Fine. That is more than most manage on the first lease.',
      },
      {
        if: [skill('farming', 40)],
        line: 'You turn the soil like you are asking it a question. That is exactly right.',
      },
    ],
    events: {
      2: [
        'Nothing here grows in a hurry. It leans away from the sea, it thinks about it, and then it is the best you ever ate.',
        'We feed the fields kelp from the shore. It smells like the end of the world and grows beets the size of your head.',
        'I have three plots and a barn. It is enough. It has always been enough.',
        'Come out and see the fields. Bring boots. The mud is a yard deep in places.',
      ],
      4: [
        'My grandmother broke this ground with a wooden spade. She said the first year was the worst.',
        'She was wrong. It was the second, when she knew exactly what she had done.',
        'Farming is deciding, day after day, that you are not leaving. Eventually the land decides you are staying.',
        'I think that is as close to being at home as anyone gets.',
      ],
    },
  },
  {
    npc: 'npc.dunstan',
    reply: {
      loved: 'Tarred plank. Good grade, proper pitch. You know what a shipwright likes.',
      liked: 'Handy. A yard can always use that.',
      neutral: 'Thank you. It goes on the pile.',
      disliked: 'That would not even float as kindling. I will say no more.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Dunstan gives you two lengths of good rope from the yard.',
        grant: { item: 'item.rope', qty: 2 },
      },
      {
        at: 3,
        line: 'Dunstan gives you a few planks of seasoned ash from the stack.',
        grant: { item: 'item.ash_plank', qty: 3 },
      },
      {
        at: 5,
        line: 'Dunstan leaves a plank of ash at the yard gate for you every day.',
        help: { kind: 'item', item: 'item.ash_plank', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [cleared('drowned_captain')],
        line: "The old Merrow's timbers have been talked about in my yard for forty years. It is odd to hear that story end.",
      },
      {
        if: [skill('woodworking', 30)],
        line: 'Your joints are tight enough to hold water. That is the first test of a shipwright.',
      },
    ],
    events: {
      2: [
        'A boat is a promise made of wood. The wood has to keep it, in any weather.',
        'I build from the keel up. Every other part of the hull depends on the line you chose first.',
        'Get the keel wrong and nothing after it can save you. Get it right and you can be sloppy elsewhere.',
        'That is a lie. But it is a useful one for beginners.',
      ],
      4: [
        'I built a boat once for a man who never came back for it. It is in the yard still, under a tarp.',
        'I oil it every spring. It does not need it. I do it for the man.',
        'People think a shipwright builds boats. He builds the waiting that comes after.',
        'Every launch has a quiet moment before the water takes the hull. I never miss it.',
      ],
    },
  },
  {
    npc: 'npc.orrin',
    reply: {
      loved:
        'A silver ring! I will not wear it. I will weigh it, then admire it, then lock it away.',
      liked: 'Good. The Hall will remember this.',
      neutral: 'Thank you. Noted.',
      disliked: 'I will pretend I did not see that. Goodness.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Orrin gives you a stamped receipt that gets you a fair hearing at any counter.',
        grant: { item: 'item.worn_map', qty: 1 },
      },
      {
        at: 3,
        line: "Orrin gives you a small packet of salt, a clerk's tip.",
        grant: { item: 'item.salt', qty: 3 },
      },
      {
        at: 5,
        line: 'Orrin leaves a packet of salt at the Hall door for you every day.',
        help: { kind: 'item', item: 'item.salt', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('bartering')],
        line: 'Three better prices won across the counters. I only know because Iona complained.',
      },
      {
        if: [passed('bartering', 50)],
        line: 'Ten clean sales. The Hall is a little warmer for it.',
      },
    ],
    events: {
      2: [
        'The Market Hall opens at first light. I am always there before the shutters.',
        "A clerk's job is to be fair to everyone, which means being unpopular with all of them.",
        'I do not mind. The ledger does not care who is angry. It just wants the numbers true.',
        'Come on market day. You will see the whole town in one room, shouting politely.',
      ],
      4: [
        'Every stall in the Hall has a story. The fish counter was a wedding gift. The spice table was a lost wager.',
        'The terminal in the middle belongs to nobody, which is why it is the most trusted thing in town.',
        'It remembers every sale and forgets every grudge.',
        'I wish I could say the same for myself.',
      ],
    },
  },
  {
    npc: 'npc.iona',
    reply: {
      loved: 'Steel! Good steel. I could weep. Thank you. I will make something worth the gift.',
      liked: 'Good stock. This will not go to waste.',
      neutral: 'Thank you. It will go on the rack.',
      disliked: 'I will melt that down and pretend it never existed.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Iona gives you a pair of whetstones from the bench.',
        grant: { item: 'item.whetstone', qty: 2 },
      },
      {
        at: 3,
        line: 'Iona gives you a few iron ingots, offcuts from the last order.',
        grant: { item: 'item.iron_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Iona leaves a lump of coal at the smithy door for you every day.',
        help: { kind: 'item', item: 'item.coal', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('smithing', 30)],
        line: 'Your hammer rings true now. A smith hears that before she sees the work.',
      },
      {
        if: [cleared('old_coil')],
        line: 'They say the old serpent is quiet. I have not slept this well in a year.',
      },
    ],
    events: {
      2: [
        'The sea rusts everything. Every blade I make has a short life here.',
        'I make them well anyway. A good edge for one season is worth more than a poor one that lasts.',
        'People ask why I do not use bronze, which does not rust. Bronze does not hold an edge.',
        'That is the whole of smithing. Everything you gain, you pay for.',
      ],
      4: [
        'My father was a smith. He could read steel by its sound. I never learned.',
        'I use a scale and a notebook, and a lot of failed blades.',
        'One day I hit a billet and heard what he must have heard. A clear note, like a bell.',
        'I stood there with my arm raised for a full minute. I wanted to remember the sound.',
      ],
    },
    partner: {
      scene: [
        'I made something at the forge, late. Not a blade.',
        'A pair of rings. Iron, because it is what I know. Plain, because I do not trust decoration.',
        'I made four before I got one I liked. The third cracked in the quench. I kept the pieces.',
        'I would like to share a home with you. A forge in the yard, you in the house. It is not much.',
        'A hearth token, if you would. I will bring the second ring.',
      ],
      offer:
        'A hearth token. You carved this. The grain is wrong, and I would not change a line of it.',
      yes: "Then I will bring the anvil, the rings and my father's hammer. The neighbours will complain.",
      wait: 'Gladly, once there is a house with room for a forge. Without that I would only burn the curtains.',
      chat: {
        spring:
          'The thaw is soft on the ground. I made a trowel for you from the offcuts. It is yours.',
        summer: 'The forge is a furnace in summer. I work at dawn and sleep at noon. Join me.',
        autumn: 'Everyone wants tools before winter. I am swamped. Bring tea.',
        winter: 'Cold iron rings differently. I like it. Stand by the coals.',
      },
      endAsk: 'Iona, I think we should go back to being friends.',
      ended: 'I understand. Thank you for saying it straight. The ring is yours, whatever comes.',
    },
  },
  {
    npc: 'npc.tibbet',
    reply: {
      loved:
        'Spark dust! Where did you find this? I have been looking for it for weeks. Thank you!',
      liked: 'Handy. That will fit in the next thing I build.',
      neutral: 'Thank you. I will find a drawer.',
      disliked: 'Ah. I have a box for things I should not keep. It is quite full.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Tibbet presses a handful of scrap into your hand, in case you need it.',
        grant: { item: 'item.scrap', qty: 3 },
      },
      {
        at: 3,
        line: 'Tibbet gives you a spare spark flint from the shed.',
        grant: { item: 'item.spark_flint', qty: 1 },
      },
      {
        at: 5,
        line: 'Tibbet leaves a coil of rope at the shed door for you every day.',
        help: { kind: 'item', item: 'item.rope', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('tinkering', 30)],
        line: 'You fixed the lock without a key. I would be annoyed if I were not so impressed.',
      },
      {
        if: [passed('deciphering')],
        line: 'The old logs. I had a go at them once. I could only get the date. Well done.',
      },
    ],
    events: {
      2: [
        'Put your finger on that. Firmly. If you let go, something will come out, and I do not know what.',
        'A tinker mends what other people throw away. It is slow, and it smells of oil.',
        'I like the idea that nothing is truly broken. It is just waiting for someone to look at it properly.',
        'There is a box under the bench that says otherwise. I do not open it before supper.',
      ],
      4: [
        'I make the tide board at the square. It goes slightly wrong every year, and I fix it.',
        'The sea does not care for brass. It eats the gears and leaves the shine.',
        'I used to be annoyed. Now I think of it as a conversation. The board says one thing, the water another.',
        'We both give a little. That is how you know it is working.',
      ],
    },
  },
  {
    npc: 'npc.juno',
    reply: {
      loved:
        'Rune dust. Pure. I will cut a stone with it tonight, and tomorrow it will be a better stone.',
      liked: 'Welcome. It is a good offering.',
      neutral: 'Thank you. I will find a use.',
      disliked: 'That is the kind of thing a stone takes badly.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Juno gives you a pinch of rune dust, ground fine.',
        grant: { item: 'item.rune_dust', qty: 2 },
      },
      {
        at: 3,
        line: 'Juno gives you a small chip of quartz she has been polishing.',
        grant: { item: 'item.quartz', qty: 1 },
      },
      {
        at: 5,
        line: 'Juno leaves a pinch of rune dust at the rune house door for you every day.',
        help: { kind: 'item', item: 'item.rune_dust', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('deciphering')],
        line: 'Abel mentioned you read the old logs. I would like to see the hand that taught you.',
      },
      {
        if: [skill('hexing', 30)],
        line: 'Your marks hold now. The water does not rub them out.',
      },
    ],
    events: {
      2: [
        'A rune is a very small sentence. It says one thing, and then it stops.',
        'The trouble is people want it to say more. A rune that tries to say too much says nothing at all.',
        'I cut one a week. Most of them go in the sea. A few are kept.',
        "Come by. I will show you the one I am proudest of. It says 'no'.",
      ],
      4: [
        'The lighthouse code is an old trade here. Every ship has a pattern, and the keeper reads it.',
        'I took the work from my aunt. She taught me the dots, the dashes, the long pauses.',
        'The long pauses are the hardest. They look like nothing, and they carry everything.',
        'Abel and I have an arrangement. He flashes, I read. We have never been wrong, and I would like to keep it that way.',
      ],
    },
  },
];
