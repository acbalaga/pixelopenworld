import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 = 30) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const cleared = (boss: string) => ({ flag: `cleared:boss.${boss}` });
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Quill, Gannet, Ottilie, Sister Ebb, Dagny, Perrin, Vell, Halvard, Brannagh. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.quill',
    reply: {
      loved:
        'A bell charm. For me? It will hang in the tower and ring when the wind turns. Thank you.',
      liked: 'Good of you. The harbor keeps better for small kindnesses.',
      neutral: 'Thank you. I will find a hook for it.',
      disliked: 'I will not turn it away, but the tower is no place for that.',
    },
    unlocks: [
      {
        at: 1,
        line: "Quill gives you a ship's biscuit from the tower locker.",
        grant: { item: 'item.trail_biscuit', qty: 3 },
      },
      {
        at: 3,
        line: 'Quill gives you two lamp oil flasks from the harbor stores.',
        grant: { item: 'item.lantern_oil', qty: 2 },
      },
      {
        at: 5,
        line: 'Quill leaves a flask of water at the tower door for you every day.',
        help: { kind: 'item', item: 'item.water_flask', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('fishing')],
        line: 'Gannet tells me you land fish at dawn now. Good. A quiet pier is a safe pier.',
      },
      {
        if: [cleared('drowned_captain')],
        line: 'The harbor had a bad name for that wreck for years. It is quieter now, and I do not ask how.',
      },
    ],
    events: {
      2: [
        'The bell tower has ninety steps. I count them every morning so I know the day has started.',
        'A harbormaster does not steer ships. I write down who came in, who went out, and who did not.',
        'The last column is the short one, and I would like it to stay short.',
        'Come up some clear evening. You can see every light on the coast from the top.',
      ],
      4: [
        'My father kept this tower before me. He taught me to read the flats from up here.',
        'Brown means the tide is out and the crabs are busy. Silver means it is turning.',
        'Grey, he said, means go indoors and leave the sea to its business.',
        'I have never seen a grey he was wrong about. I hope you never need to check.',
      ],
    },
  },
  {
    npc: 'npc.gannet',
    reply: {
      loved:
        'Moonfish. I have fished twenty years and landed two. Thank you. I will tell nobody where you got it.',
      liked: 'A fine catch. The pier is richer for it.',
      neutral: 'Thank you. I will find a use for it.',
      disliked: 'That is not fit for a hook, let alone a plate. Take it away, gently.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Gannet gives you a handful of fat sardines from the morning bucket.',
        grant: { item: 'item.fish_sardine', qty: 4 },
      },
      {
        at: 3,
        line: 'Gannet gives you a spare yew rod, lightly used.',
        grant: { item: 'item.rod_yew', qty: 1 },
      },
      {
        at: 5,
        line: 'Gannet leaves a fish for you at the pier end every day.',
        help: { kind: 'item', item: 'item.fish_mackerel', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('fishing')],
        line: 'Six at dawn. You did not talk once. The pier noticed.',
      },
      {
        if: [passed('fishing', 50)],
        line: 'Two tuna, and you still have both arms. The Hooks will want to know your name.',
      },
    ],
    events: {
      2: [
        "Sit. Not there, that is Old Perch's board. There.",
        'Fishing is mostly sitting. People think the rod does the work. The rod does the holding.',
        'The work is not minding that nothing happens for an hour.',
        'That is the whole lesson. Most people leave before the second hour.',
      ],
      4: [
        'I keep a book of every fish landed from this pier. Weight, tide, weather, who held the rod.',
        'Forty years of it. The same fish come on the same tides, if you write it down long enough.',
        "The hall has a plaque by the door. Some of the old keepers' words are on it.",
        'Read it when you have a minute. They knew things about the water that are not in any book.',
      ],
    },
  },
  {
    npc: 'npc.ottilie',
    reply: {
      loved:
        'Silver. You have a good eye for what a thing is worth, and that is rarer than the silver.',
      liked: 'That is well chosen. The Company thanks you.',
      neutral: 'Noted, and appreciated. It goes in the ledger.',
      disliked:
        'I will take it, since refusing costs more than keeping. Do not repeat the mistake.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ottilie gives you a pinch of coast salt, which the Company sells by the ton.',
        grant: { item: 'item.salt', qty: 4 },
      },
      {
        at: 3,
        line: "Ottilie gives you a spool of good thread from the Company's stock.",
        grant: { item: 'item.thread_spool', qty: 2 },
      },
      {
        at: 5,
        line: 'Ottilie sets aside a measure of salt for you every day.',
        help: { kind: 'item', item: 'item.salt', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('bartering')],
        line: 'Three better prices in an afternoon. Orrin was not pleased. I was.',
      },
      {
        if: [passed('bartering', 50)],
        line: 'Ten sales in clean books. I have hired clerks who could not do that.',
      },
    ],
    events: {
      2: [
        'The Company was founded on a rule. Never sell a thing for less than it cost, even to a friend.',
        'People call that cold. Those people have never had a friend who could not pay twice.',
        'A good price is a kindness. It lets both sides come back tomorrow.',
        'Keep that and you will do well on any quay in the world.',
      ],
      4: [
        'Every ledger the Company has kept is in the cellar. Four hundred years of numbers.',
        'I read them the way other people read stories. A bad year has a particular handwriting.',
        'Shaky columns, rounded sums, a little too much ink on the zeros.',
        'I can tell you the winter the harbor froze from the margins alone. Come down and I will show you.',
      ],
    },
  },
  {
    npc: 'npc.ebb',
    reply: {
      loved: 'Tide essence. It still moves. Thank you, truly. The shrine will be glad of it.',
      liked: 'Kind. The sea takes and gives, and you have given.',
      neutral: 'Thank you. I will set it on the stone.',
      disliked: 'The water does not like that. I will see it goes back where it came from.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sister Ebb gives you a cup of mint water from the shrine spring.',
        grant: { item: 'item.mint_water', qty: 2 },
      },
      {
        at: 3,
        line: 'Sister Ebb gives you a small charm of bone and string, blessed at low water.',
        grant: { item: 'item.amulet_bone', qty: 1 },
      },
      {
        at: 5,
        line: 'Sister Ebb leaves a sprig of dewmint at the shrine for you every day.',
        help: { kind: 'item', item: 'item.dewmint', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tide')],
        line: 'Four crabs, turned with the tide alone. The flats were quiet for an hour after.',
      },
      {
        if: [skill('tide', 40)],
        line: 'You hold the water better now. It does not slip your hand the way it used to.',
      },
    ],
    events: {
      2: [
        'I came to the shrine as a girl, to leave a coin. I stayed to sweep it.',
        'The stone is older than the town. The town grew up around it, the way barnacles do.',
        'People ask what I pray for. Mostly I ask the water to be patient with us.',
        'It has been patient so far. I do not take that for granted.',
      ],
      4: [
        'The flats look empty at low water. They are not. Walk them slowly and you will find the whole sea has only stepped aside.',
        'I wade out when the ebb is lowest and I listen. There is a rhythm under the sand.',
        'It is the same one as my pulse, or I have been here too long.',
        'Come out with me one morning. Bring boots you do not care about.',
      ],
    },
  },
  {
    npc: 'npc.dagny',
    reply: {
      loved: 'Saffron fish. You spoil me. I will plate it myself and tell no one you brought it.',
      liked: "Lovely. That will find its way into tonight's pot.",
      neutral: 'Thank you. Everything finds a use in a kitchen.',
      disliked: 'Not that. Not ever. I will say no more, because I like you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Dagny gives you a hot bowl of chowder at the hearth, on the house.',
        grant: { item: 'item.silver_chowder', qty: 1 },
      },
      {
        at: 3,
        line: 'Dagny wraps two fish pies for the road.',
        grant: { item: 'item.fish_pie', qty: 2 },
      },
      {
        at: 5,
        line: 'Dagny keeps a plate back for you every day.',
        help: { kind: 'item', item: 'item.fish_baked', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('cooking')],
        line: 'A Fine chowder, first go. I would have hired you for the stove.',
      },
      {
        if: [skill('cooking', 40)],
        line: 'You season by feel now. I can tell. The salt goes in before you think about it.',
      },
    ],
    events: {
      2: [
        'The Anchor has been in my family for four generations. Every one of us hated the stairs.',
        'Cooking is arithmetic with salt. Too little and nobody notices. Too much and they never forget.',
        'I serve sailors, mostly. They eat fast and tip slow, and they remember a good bowl for years.',
        'Sit. Eat. Tell me what the sea looked like today.',
      ],
      4: [
        'My mother taught me the chowder. Her mother taught her. None of us wrote it down.',
        'I tried once. The page came out like a list of ingredients, which is not a recipe.',
        'A recipe is the order you do things and the moment you stop. That has to be learned with the hands.',
        'I would be glad to teach you, if you would be glad to burn a few pots.',
      ],
    },
    partner: {
      scene: [
        'I have been saving a little room above the kitchen. It has a window on the harbor.',
        'I never offered it to anyone, because nobody stayed long enough to see the sunrise from it.',
        'You stayed. You come in wet and tired, and you eat what I give you, and you say thank you.',
        'I am not a woman who says much. But I would like to cook for you every evening, if you would let me.',
        'A hearth token would do it. I will not ask twice.',
      ],
      offer:
        "That is a hearth token. You carved that for me? Then I will bring my knives and my mother's pot.",
      yes: 'Then the Anchor has a second cook. I will make the first meal tonight, and you will wash up.',
      wait: 'I said I would not ask twice, and I am not. But we need a house first. Find one. I will keep the stove warm.',
      chat: {
        spring:
          'The first mackerel are in. I am making a pie. You are eating it, and you are not arguing.',
        summer: 'Too hot to cook and too busy not to. Hand me that ladle.',
        autumn: 'Chowder weather. Come in and sit, and bring your feet to the fire.',
        winter: 'Snow on the quay. I made soup for the whole street. Yours is the biggest bowl.',
      },
      endAsk: 'Dagny, I think we should go back to being friends.',
      ended: 'I understand. Thank you for telling me plainly. The stove is still warm for you.',
    },
  },
  {
    npc: 'npc.perrin',
    reply: {
      loved: 'Silk. Do you know what you have given me? A month of evenings, if I am careful.',
      liked: 'That is good cloth. It will go straight to the loft.',
      neutral: 'Thank you. It will find a seam.',
      disliked: 'I cannot use that, and I cannot throw it out. I will have to hide it.',
    },
    unlocks: [
      {
        at: 1,
        line: "Perrin gives you a spool of sailmaker's thread, waxed.",
        grant: { item: 'item.thread_spool', qty: 3 },
      },
      {
        at: 3,
        line: 'Perrin gives you a length of linen from the loft floor.',
        grant: { item: 'item.linen_cloth', qty: 2 },
      },
      {
        at: 5,
        line: 'Perrin leaves a roll of rope at the loft door for you every day.',
        help: { kind: 'item', item: 'item.rope', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tailoring')],
        line: 'The canvas you made had no pucker in the seam. I held it up to the light twice.',
      },
      {
        if: [skill('tailoring', 40)],
        line: 'Your stitches are even now. The old hands will say you have been at it twenty years.',
      },
    ],
    events: {
      2: [
        'A sail is not cloth. It is a wall that leans into the wind and the wind leans back.',
        'Every seam is a decision. Too tight and it tears. Too loose and it flaps itself to threads.',
        'I learned from a woman who could make a mainsail with her eyes shut. I still cannot.',
        'I can make it with them open, and so will you.',
      ],
      4: [
        'Dunstan builds the boats, but a boat is a hull until someone makes it a sail.',
        'A good sail makes a poor boat good. A bad one makes a good boat poor.',
        'I have mended sails that crossed the whole ocean and came home in ribbons.',
        'Each one has a smell. Salt, tar and something faintly burnt. I never want to forget it.',
      ],
    },
    partner: {
      scene: [
        'I made something. Not for a ship.',
        'A quilt, from the off-cuts of every sail I have mended. Forty colors, none of them matched.',
        'I kept thinking the middle was too plain. Then I understood it was meant to be where two people lie.',
        'It is a clumsy way to say something. I would like to share a home, if you would.',
        'I would sew you a sail if you asked. I would rather sew you a bed.',
      ],
      offer: 'A hearth token. You made this? Then you have thought about it. So have I.',
      yes: 'Then I will bring the quilt, the shears and a very large basket of mending.',
      wait: 'Yes, but only once there is a roof. I will keep sewing. It is what I do while I wait.',
      chat: {
        spring:
          'New canvas has come in from the weavers. I made you a scarf from the end of the roll.',
        summer: 'The loft is a furnace by noon. I have taken to sewing on the quay.',
        autumn: 'Storm sails this month, all of them. I will be late, but I will be home.',
        winter: 'Snow is quiet. It is the one weather that does not tear a seam.',
      },
      endAsk: 'Perrin, I think we should go back to being friends.',
      ended:
        'Of course. Thank you for being honest. The quilt stays folded for you, whatever you decide.',
    },
  },
  {
    npc: 'npc.vell',
    reply: {
      loved: 'Clarity potion. Good colour, no sediment. You can brew. I am glad someone can.',
      liked: 'Useful. Thank you. The shelf is a little less bare.',
      neutral: 'Thank you. I will find a jar for it.',
      disliked: 'That is not a thing to give an apothecary. It is a thing to bury.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Vell gives you a small vial of antidote, sealed with wax.',
        grant: { item: 'item.antidote', qty: 1 },
      },
      {
        at: 3,
        line: 'Vell gives you a pair of health draughts for the road.',
        grant: { item: 'item.potion_health_s', qty: 2 },
      },
      {
        at: 5,
        line: 'Vell sets aside a sprig of dewmint for you every day.',
        help: { kind: 'item', item: 'item.dewmint', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('alchemy')],
        line: 'A ward draught, Fine, on the first try. I tasted it. I am a little jealous.',
      },
      {
        if: [skill('alchemy', 40)],
        line: 'Your hands are steadier at the table. A drop here, a drop there. That is the whole craft.',
      },
    ],
    events: {
      2: [
        'I had a captain in here who cured everything with rum. I asked him how he knew. He said, nobody has come back to complain.',
        'Every bottle on this shelf is a decision I made at a counter, with a scale and a bad temper.',
        'The art is not mixing. It is knowing when to stop.',
        'I stop sooner than most. That is why my customers are alive.',
      ],
      4: [
        'I came to Port Brine from the inland hills. I did not know what salt did to a leaf.',
        'It changes everything. A herb that heals in the hills will only sting here.',
        'I spent two years relearning my own shelf. It was the best two years I ever had.',
        'Do not assume you know a thing because you know it somewhere else.',
      ],
    },
  },
  {
    npc: 'npc.halvard',
    reply: {
      loved:
        'Steel spear. Properly weighted. I will keep it in the guard house, and you may borrow it.',
      liked: 'Good. A guard can use that.',
      neutral: 'Thank you. Appreciated.',
      disliked: 'I will not carry that, and neither should you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Halvard gives you a whetstone from the guard house rack.',
        grant: { item: 'item.whetstone', qty: 2 },
      },
      {
        at: 3,
        line: 'Halvard gives you a bundle of arrows, spare from the gate stores.',
        grant: { item: 'item.arrow_bundle', qty: 1 },
      },
      {
        at: 5,
        line: 'Halvard leaves a ration at the gate for you every day.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('polearms')],
        line: 'Three jackals, spear alone. I put it in the log. In ink.',
      },
      {
        if: [cleared('razorbeak_queen')],
        line: 'The cliff gulls have been quiet since you went up. Gate duty was boring today, and I am grateful.',
      },
    ],
    events: {
      2: [
        'The gate is not for keeping people out. It is for knowing who comes in.',
        'Most of what I do is nod. The rest is standing in the right place at the right moment.',
        'I have a spear I have not thrown in eleven years. That is the sign of a good watch.',
        'Sit down. Have a mug. Tell me what the road looked like.',
      ],
      4: [
        'I was a sailor first. I gave it up when a storm took the man beside me and left me standing.',
        'I took the gate because it does not move. The ground stays where it is.',
        'Some mornings I wish I were back out there. Then I look at the harbor and I am glad I am not.',
        'Do not ask a guard why he stays. Ask what the town would be like if he left.',
      ],
    },
  },
  {
    npc: 'npc.brannagh',
    reply: {
      loved: 'Vigor draught! Now that is a gift. I will fight twice as hard and brag half as much.',
      liked: 'Good. A dock hand takes what he can get.',
      neutral: 'Thanks. It goes in the bag.',
      disliked: 'I would give that back, but it would just be rude. Do not do it again.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Brannagh gives you a pair of wraps, taped for the quay ring.',
        grant: { item: 'item.wraps_cloth', qty: 1 },
      },
      {
        at: 3,
        line: 'Brannagh gives you a flask of liniment from the dock locker.',
        grant: { item: 'item.fire_salve', qty: 1 },
      },
      {
        at: 5,
        line: 'Brannagh passes you a ration from the quay every day.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('unarmed')],
        line: 'Three rats, bare hands, not a bite. I told the whole quay. They did not believe me.',
      },
      {
        if: [skill('unarmed', 40)],
        line: 'You keep your guard up now without thinking about it. That is when the fight really starts.',
      },
    ],
    events: {
      2: [
        'I carry crates by day and I hit people by night. Both are honest work.',
        'The ring is a barrel with a rope round it. Nobody pays to watch, but everybody does.',
        'I lost my first six fights. I won my seventh because I had learned what losing felt like.',
        'Come see a bout some night. Stand at the back and keep your hands in your pockets.',
      ],
      4: [
        'Sprat taught me to fall. Properly, I mean, rolling off the shoulder instead of landing flat.',
        'It saved my ribs more times than any shield. I never thanked her enough.',
        'I do not say thank you well. I carry her ropes across the quay on market days, and she lets me.',
        'That is how it works down here. You pay people back in the work you can do.',
      ],
    },
  },
];
