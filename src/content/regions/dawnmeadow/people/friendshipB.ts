import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (id: string) => ({ trial: `trial.${id}.15`, is: 'passed' as const });
const done = (id: string) => ({ request: `request.${id}`, is: 'done' as const });

/** Pell, Juniper, Aldo, Tamsin, Nessa, Garrick, Old Fen, Edda. Text only; the rules are in `friendship.ts`. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.carpenter',
    reply: {
      loved: 'Now that is honest material. I could build a whole room from this.',
      liked: 'Good. I always need more of that.',
      neutral: 'Thank you. Wood finds its use, and so does a gift.',
      disliked: 'Not much I can do with this. But it was kind of you.',
    },
    unlocks: [
      { at: 1, line: 'Pell takes 5% off the goods at the carpentry.', discount: true },
      {
        at: 3,
        line: 'Pell gives you three oak planks, cut true and dry.',
        grant: { item: 'item.oak_plank', qty: 3 },
      },
      {
        at: 5,
        line: 'Pell builds you one bookshelf each season.',
        help: { kind: 'item', item: 'item.furn_bookshelf', qty: 1, every: 'season' },
      },
    ],
    deeds: [
      {
        if: [passed('woodworking')],
        line: 'You can cut a clean joint. I used to think that took ten years. You did it in less.',
      },
      {
        if: [passed('logging')],
        line: 'You fell a tree and it falls where you meant it to. That is half of carpentry.',
      },
    ],
    events: {
      2: [
        'You can tell a good plank by the sound it makes when you tap it. Try. Go on.',
        'Hear that? A dull knock means a hidden crack. A clear one means it will hold.',
        'I learned it from my grandfather. He could tell by the smell, but I never got the nose.',
        'Come by on a dry day. I will show you how to read the grain.',
      ],
      4: [
        'I built the bell tower stairs when I was young. I cannot climb them anymore without thinking about each step.',
        'Forty-four of them. I put my whole weight on each one before I made the next.',
        'It is odd, to be proud of something people only notice when it fails.',
        'I would like to build something that people notice because it is a pleasure. A house, a bench by the river.',
        'You have a good eye for it. If you ever want a plan drawn, come to me first.',
      ],
    },
    partner: {
      scene: [
        'I have been working on something. Not for the shop. Not for anyone in town.',
        'It is a small table, with two chairs, by a window that does not exist yet.',
        'I kept thinking, who would sit there? And every time, I pictured you.',
        'I am not good at saying this. I would be glad to share a home with you, if you would have me.',
        'There is no hurry. If you carve a hearth token, I will understand what it means.',
        'And if you do not, we are still friends. That does not change.',
      ],
      offer: 'That is a hearth token. I know what it means. Are you sure?',
      yes: 'Then I will bring my tools and a chair. It will be good to have a door that opens onto you.',
      wait: 'I would like that very much. But you have no house yet. I will wait. A home is worth building well.',
      chat: {
        spring: 'The windows are open and the shavings smell of sap. A good morning for planing.',
        summer: 'I fixed the shutter while you were out. It will not rattle in the wind now.',
        autumn: 'I split a little more wood for the cold. We will be warm when it comes.',
        winter: 'Come sit by the fire. The work will keep until the light is back.',
      },
      endAsk: 'Pell, I think we should go back to being friends.',
      ended:
        'I understand. Thank you for saying it kindly. My tools are still at your door if you need them.',
    },
  },
  {
    npc: 'npc.tinker',
    reply: {
      loved: 'Oh, that is clever! I can do ten things with this before supper.',
      liked: 'Handy. It will turn into something by tomorrow.',
      neutral: 'Thanks! Everything is a part waiting for a machine.',
      disliked: 'Ha. No. But I will keep it, in case it surprises me.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Juniper gives you three spark flints, still warm from the bench.',
        grant: { item: 'item.spark_flint', qty: 3 },
      },
      {
        at: 3,
        line: 'Juniper hands you a repair kit, patched from spare parts.',
        grant: { item: 'item.repair_kit', qty: 1 },
      },
      {
        at: 5,
        line: 'Juniper builds a repair kit for you once a week.',
        help: { kind: 'item', item: 'item.repair_kit', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('tinkering')],
        line: 'Your gadget clicked on the first try. I was ready to be disappointed. I am delighted.',
      },
      {
        if: [{ skill: 'skill.tinkering', atLeast: 25 }],
        line: 'You are past clips and springs. Soon you will be building things that surprise me.',
      },
    ],
    events: {
      2: [
        'My shed is a mess, and I know where everything is. If you move one screw, I will notice.',
        'It is like the way a river knows its own bed. Nobody else would find the way.',
        'Do not worry. I will not hold it against you. You can touch the bench.',
        'Come in the evening. The lantern makes the brass look like fire.',
      ],
      4: [
        'I took the lock off our front door when I was six, and could not put it back. It was the middle of winter.',
        'My father put a chair against the door and said, well, now we both want to know how it works.',
        'I never stopped. Every broken thing is a question someone left me.',
        'You bring me the questions. That is why I like you around.',
        'Whatever you break, bring it here. We will see what it wants to become.',
      ],
    },
    partner: {
      scene: [
        'I have been building something in the shed. A lamp that lights itself when you come home.',
        'It is not done. The wire keeps sulking. But I know what it is for.',
        'It is for a house with two people in it. And I keep seeing yours.',
        'If you would like to share a home, I will bring the bench and the noise.',
        'Carve a hearth token if you mean it. I will know it when I see it.',
        'And if the answer is no, I will still build you a lamp.',
      ],
      offer: 'A hearth token! I recognize that. Are you sure? I snore, and I tinker at midnight.',
      yes: 'Then I will pack the bench tomorrow. Mind the sparks, and the second drawer.',
      wait: 'Yes, I would love to. But you have no house yet. I will keep the lamp warm until you do.',
      chat: {
        spring: 'The garden is waking up. I rigged a little trellis. Do not ask what it does.',
        summer: 'It is warm enough to work outside. I put the bench under the eaves.',
        autumn: 'The leaves came in on my boots again. I will sweep. Eventually.',
        winter: 'The stove ticks like a clock. I find it comforting. Do you?',
      },
      endAsk: 'Juniper, I think we are better as friends.',
      ended:
        'Ah. All right. Thank you for being straight with me. The lamp is still yours, and so is the shed.',
    },
  },
  {
    npc: 'npc.miller',
    reply: {
      loved: 'Well now. That is a fine thing. It will sit on the wheel shelf.',
      liked: 'Kindly done. Nothing goes to waste at the mill.',
      neutral: 'Thank you. It will find its sack.',
      disliked: 'Hm. No. But I will not say it twice.',
    },
    unlocks: [
      { at: 1, line: 'Aldo takes 5% off the goods at the mill.', discount: true },
      {
        at: 3,
        line: 'Aldo gives you five wheat seeds from the last harvest.',
        grant: { item: 'item.seed_wheat', qty: 5 },
      },
      {
        at: 5,
        line: 'Aldo sets aside three scoops of flour for you every day.',
        help: { kind: 'item', item: 'item.flour', qty: 3, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('gale')],
        line: 'You called the wind and it answered. The sails turned for a whole minute.',
      },
      {
        if: [done('pie_aldo')],
        line: "That pie, I still think about it. My mother's, almost to the crust.",
      },
    ],
    events: {
      2: [
        'The wheel has a sound for each season. Spring is a bright creak. Autumn is a low groan.',
        'You can tell when the water is right by listening. Not by looking.',
        'Stand here, near the gears. Close your eyes. Hear it?',
        'That is the mill saying it is working. Everything else is just flour.',
      ],
      4: [
        'I have ground grain for forty harvests. I remember them by the smell, not the year.',
        'This one smells of rain and warm straw. It is a good one.',
        'My knees say that I have perhaps ten more in me. My knees said that ten years ago.',
        'A miller depends on others. On the farmer, the stream, the wind.',
        'I am glad you are one of them.',
      ],
    },
  },
  {
    npc: 'npc.farmer',
    reply: {
      loved: 'Oh! That is lovely. Dad will pretend not to be jealous.',
      liked: 'Thank you. That will not last past supper.',
      neutral: 'Thanks. The farm takes everything.',
      disliked: 'Eh. Not really my thing. But it is sweet of you to think of me.',
    },
    unlocks: [
      { at: 1, line: 'Tamsin takes 5% off the goods at the farm.', discount: true },
      {
        at: 3,
        line: 'Tamsin gives you three pumpkin seeds from the big patch.',
        grant: { item: 'item.seed_pumpkin', qty: 3 },
      },
      {
        at: 5,
        line: 'Tamsin leaves three eggs for you every day.',
        help: { kind: 'item', item: 'item.egg', qty: 3, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('farming')],
        line: 'You plant a straight row now. Dad nodded at it. He does not nod at much.',
      },
      { if: [passed('husbandry')], line: 'The hens come to you. They never come to a stranger.' },
    ],
    events: {
      2: [
        'Dad says I should be in by supper. The barley says I should be out until dusk.',
        'I am never sure who to listen to. They are both a little right.',
        'So I eat my supper on the fence, looking at the barley. Nobody is happy, but everybody is fed.',
        'Come out at sunrise some morning. The whole farm is gold for an hour.',
      ],
      4: [
        'I wanted to be a rider once. Not a farmer. A rider on the long roads.',
        'Then the first spring I planted something, and it grew, and I stayed.',
        'I do not regret it. But I look at the road sometimes, in the evening.',
        'You make me feel like both are possible. The land and the road.',
        'I am glad you came to the farm. I mean it.',
      ],
    },
  },
  {
    npc: 'npc.fisher',
    reply: {
      loved: 'Ah. That is a good one. The river will be jealous.',
      liked: 'Thanks. That will sit well in the boat.',
      neutral: 'Thank you. I will find a use.',
      disliked: 'Hm. The fish would not touch it. But thank you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Nessa gives you an ash rod, worn smooth by her hands.',
        grant: { item: 'item.rod_ash', qty: 1 },
      },
      {
        at: 3,
        line: 'Nessa shows you a pocket of her own bait, three minnows.',
        grant: { item: 'item.fish_minnow', qty: 3 },
      },
      {
        at: 5,
        line: 'Nessa leaves three minnows in a bucket for you every day.',
        help: { kind: 'item', item: 'item.fish_minnow', qty: 3, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('fishing')],
        line: 'You waited for the bite without fidgeting. I thought you were asleep.',
      },
      { if: [done('net_nessa')], line: 'The net holds. Every time I mend it, I think of you.' },
    ],
    events: {
      2: [
        'Quiet, now. A fish can hear a boot.',
        'You are learning. You set your feet slowly. You breathe slowly.',
        'There is a pool below the reeds where the water goes still. That is where the old ones sit.',
        'Bring a flask of tea. We will wait together.',
      ],
      4: [
        'My mother taught me to fish from a stone by the shore. She never caught much.',
        'But she sat there every dawn for forty years, and the stone is smooth where she sat.',
        'I understood late that she was not fishing for fish.',
        'You sit by the water the same way. That is why I told you where the old ones sit.',
        'Come whenever. The stone has room for two.',
      ],
    },
  },
  {
    npc: 'npc.foreman',
    reply: {
      loved: 'Now that is a proper find. I will keep it close.',
      liked: 'Good. That will see use.',
      neutral: 'Thanks. The pit takes everything.',
      disliked: 'No use to a quarryman. But I will not complain.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Garrick hands you a small bag of coal from the face.',
        grant: { item: 'item.coal', qty: 3 },
      },
      {
        at: 3,
        line: 'Garrick passes you a worn copper pick from the old store.',
        grant: { item: 'item.pick_copper', qty: 1 },
      },
      {
        at: 5,
        line: 'Garrick sets aside three lumps of coal for you every day.',
        help: { kind: 'item', item: 'item.coal', qty: 3, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('mining')],
        line: 'You read the vein before you struck it. That is what keeps a quarry from taking people.',
      },
      {
        if: [passed('stone')],
        line: 'You can feel where the rock wants to split. Do not lose that.',
      },
    ],
    events: {
      2: [
        'Stand back from the lip. Every day I say it, and every day someone does not listen.',
        'You have still got all your toes, so you must listen. Or you are lucky. Listen anyway.',
        'It is a small thing. In a quarry, small things are the whole job.',
        'Come by at the shift change. I will show you how we read the face.',
      ],
      4: [
        'There was a collapse, years ago. I was a young hand. Nobody was lost, but it was close.',
        'I have the line of the crack in my head still. Every morning I check for it.',
        'People think I am gruff. I am afraid, that is all. Afraid for the crew.',
        'You make that easier. You are careful without being told.',
        'When the last cart is down, come sit with me at the gate. The stars are good from there.',
      ],
    },
  },
  {
    npc: 'npc.hermit',
    reply: {
      loved: 'Ah. That is a good thing to find on a cold day.',
      liked: 'Thank you. The wind will not take this.',
      neutral: 'Thank you. It will find its corner.',
      disliked: 'Hm. No. But the well will not mind.',
    },
    unlocks: [
      { at: 1, line: 'Old Fen takes 5% off the goods at the well.', discount: true },
      {
        at: 3,
        line: 'Old Fen gives you three glowcap seeds, kept dry in a jar.',
        grant: { item: 'item.seed_glowcap', qty: 3 },
      },
      {
        at: 5,
        line: 'Old Fen fills a dew vial for you every day.',
        help: { kind: 'item', item: 'item.dew_vial', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('survival')],
        line: 'You wintered a night on the downs and came back whole. The wind has respect for you now.',
      },
      {
        if: [passed('cartography')],
        line: 'Your map has the well on it, in the right place. That is more than most maps manage.',
      },
    ],
    events: {
      2: [
        'The weather here has habits. Wet in the morning, clear by noon, wind by dusk.',
        'I keep a tally on the well stones. Twenty years of days.',
        'You can tell a lot from a tally. Where the rain bends. When the frost breaks.',
        'Come and read it with me. Bring a flask. The stones are cold.',
      ],
      4: [
        'I came up here to be alone. I was good at it.',
        'The well taught me otherwise. It collects what falls into it. Coins, leaves, small birds.',
        'I think I am a bit like the well. I collect what comes, and give back what is clean.',
        'You come up the hill for no reason except to say hello. It is the best reason I know.',
        'Stay for tea. The wind will not mind waiting.',
      ],
    },
  },
  {
    npc: 'npc.reeve',
    reply: {
      loved: 'Oh, that is thoughtful. The town does not often get this kind of gift.',
      liked: 'Thank you. I will think of you when I use it.',
      neutral: 'Thank you. A reeve is glad of any kindness.',
      disliked: 'Hm. I will find someone it suits. Thank you for thinking of me.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Edda gives you a sealed note of thanks and a mug of tea.',
        grant: { item: 'item.herb_tea', qty: 1 },
      },
      {
        at: 3,
        line: 'Edda gives you two honeyvine seeds from the town garden.',
        grant: { item: 'item.seed_honeyvine', qty: 2 },
      },
      {
        at: 5,
        line: 'Edda has a bell charm cast for you each week.',
        help: { kind: 'item', item: 'item.bell_charm', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [done('tower_clock')],
        line: 'The tower clock keeps time again. People set their day by it. They do not know whom to thank.',
      },
      {
        if: [{ renown: { region: 'dawnmeadow', atLeast: 30 } }],
        line: 'Your name comes up at my table. Always kindly. That is rare.',
      },
    ],
    events: {
      2: [
        'The town brings me its troubles in a line. Today the line was long.',
        'Most are small. A fence, a cart, a quarrel over a gate latch.',
        'But a reeve who does not listen to the small ones will not hear the large ones when they come.',
        'Come up to the tower on a quiet day. I will show you the town from above.',
      ],
      4: [
        'There is a bench at the top of the bell tower, where nobody comes.',
        'I sit there when the day is heavy. From up there, the whole town looks like a thing someone made with care.',
        'I forget, in the ledger, that it is made of people.',
        'Then somebody waves from the square, and I have to wave back, and it is people again.',
        'Come up sometime. Bring bread. I will bring the view.',
      ],
    },
  },
];
