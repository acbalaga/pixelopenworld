import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (id: string) => ({ trial: `trial.${id}.15`, is: 'passed' as const });
const done = (id: string) => ({ request: `request.${id}`, is: 'done' as const });

/** Brin, Tobin, Mara, Ilse, Hesper, Orla, Wren, the Pilgrim. Text only; the rules are in `friendship.ts`. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.shopkeeper',
    reply: {
      loved: 'Now that is a good piece. I will not pretend I am not pleased.',
      liked: 'Kind of you. That will find a home on my shelf.',
      neutral: 'Thank you. Everything is worth something to someone.',
      disliked: 'I will take it, because you meant well. It will not sell.',
    },
    unlocks: [
      { at: 1, line: 'Brin takes 5% off the goods at the counter.', discount: true },
      {
        at: 3,
        line: 'Brin gives you three strawberry seeds from the back shelf.',
        grant: { item: 'item.seed_strawberry', qty: 3 },
      },
      {
        at: 5,
        line: 'Brin sets a flask of lantern oil aside for you every day.',
        help: { kind: 'item', item: 'item.lantern_oil', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('bartering')],
        line: 'You passed my Bartering test. Most people haggle for sport. You haggle for a reason.',
      },
      {
        if: [done('anvil_metal')],
        line: 'Tobin says the anvil has not gone cold since you brought that metal. Good for both our counters.',
      },
    ],
    events: {
      2: [
        'You know, I keep the ledger in my head and the coin in a box. Today the box is lighter than the ledger.',
        'My father started this counter. He said anybody can sell a thing. The trick is to be open.',
        'So I open it. Every morning, early, before the baker next door has his bread out.',
        'Come by before the bell some day. I will show you how the shelves are set. There is more to it than it looks.',
      ],
      4: [
        'I will tell you what I tell nobody. I am a poor haggler.',
        'I price things fair, and people take advantage, and I let them. It keeps the street friendly.',
        'So now and then I put a price too high on purpose, to see if anybody will argue. Nobody does. They go home and feel bad.',
        'Sit a minute. The kettle is on, and the counter can wait.',
        'Whatever you build out there, you will always have a price from me that I am not ashamed of.',
      ],
    },
  },
  {
    npc: 'npc.smith',
    reply: {
      loved: 'Hm. That is well made. Better than most of what I see.',
      liked: 'Useful. I will find a use for it by dusk.',
      neutral: 'Fine. Put it on the bench.',
      disliked: 'Not for me, but I will not throw it at you.',
    },
    unlocks: [
      { at: 1, line: 'Tobin takes 5% off the goods at the smithy.', discount: true },
      {
        at: 3,
        line: 'Tobin hands you two copper ingots, rough from the first pour.',
        grant: { item: 'item.copper_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Tobin mends one of your items free, once a day.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('smithing')],
        line: 'You can draw out a bar without cracking it now. I remember when you could not.',
      },
      {
        if: [passed('heavy_arms')],
        line: 'Heavy arms and you stayed standing. The smithy hears about that.',
      },
    ],
    events: {
      2: [
        'People think the loud part is the work. The loud part is the easy part.',
        'The quiet part is the second before the strike, when you decide where the metal wants to go.',
        'Most people come in for the loud part. You are still standing here, so I am telling you about the other one.',
        'Come back when the forge is hot. I will let you hold the tongs.',
      ],
      4: [
        'There is a blade on that wall I never finished. Eleven years it has hung there.',
        'It is not a bad blade. It is a blade I could not decide about.',
        'I have started to think some things are meant to stay unfinished, so that you know what finishing feels like.',
        'Or else I am a coward about one sword. It could be that.',
        'If you ever want something made, say so. I will put the unfinished one aside and start fresh.',
      ],
    },
  },
  {
    npc: 'npc.outfitter',
    reply: {
      loved: 'Oh, the weave on this. Hold still while I admire it properly.',
      liked: 'How thoughtful. I can use that.',
      neutral: 'Thank you. I will find a corner for it.',
      disliked: 'Oh. Well. I will put it out of the light.',
    },
    unlocks: [
      { at: 1, line: 'Mara takes 5% off the goods at the tailor.', discount: true },
      {
        at: 3,
        line: 'Mara gives you three woad seeds for the blue dye.',
        grant: { item: 'item.seed_woad', qty: 3 },
      },
      {
        at: 5,
        line: 'Mara leaves a spool of thread for you every day.',
        help: { kind: 'item', item: 'item.thread_spool', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tailoring')],
        line: 'Your seams lie flat now. I checked, you know. I checked twice.',
      },
      {
        if: [{ skill: 'skill.tailoring', atLeast: 25 }],
        line: 'You are past the plain stitches. Soon I will have to hide my good thread.',
      },
    ],
    events: {
      2: [
        'Everyone comes in for the cloth. Hardly anyone asks about the thread.',
        'Thread is what holds it. The cloth gets the praise, and the thread holds the cloth.',
        'Go on, ask me about it. Nobody ever has. I have had the answer ready for six years.',
        'Come closer. Let me fit that sleeve. It has been bothering me since you walked in.',
      ],
      4: [
        'I made a coat once for someone who never came to collect it.',
        'It hangs in the back. Blue, with a plain collar. I take it out sometimes and press it.',
        'I used to think that was foolish. Now I think a coat can wait as long as it needs to.',
        'You are the sort who comes back for the things you ordered. That is a rarer gift than silk.',
        'Remember it when you pass my door. You are always expected here.',
      ],
    },
  },
  {
    npc: 'npc.herbalist',
    reply: {
      loved: 'Where did you find this? It is exactly what the shelf was missing.',
      liked: 'Good. I will steep something useful from it.',
      neutral: 'Thank you. I will dry it and see.',
      disliked: 'That belongs on the compost, dear. But I know you meant it kindly.',
    },
    unlocks: [
      { at: 1, line: 'Ilse takes 5% off the goods at the apothecary.', discount: true },
      {
        at: 3,
        line: 'Ilse gives you three sunwort seeds for a window box.',
        grant: { item: 'item.seed_sunwort', qty: 3 },
      },
      {
        at: 5,
        line: 'Ilse sets out a small health tonic for you every day.',
        help: { kind: 'item', item: 'item.potion_health_s', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('alchemy')],
        line: 'You measure by weight now, not by guess. That is how people stay alive in my trade.',
      },
      {
        if: [passed('mending')],
        line: 'A body mends slower than a coat, but you learned both. I approve.',
      },
    ],
    events: {
      2: [
        'Keep your fingers off the nightshade, and out of your mouth afterwards.',
        'I say that to everyone, and half of them roll their eyes. The other half I see again within the week.',
        'People think herbs are gentle. A herb is only as gentle as its dose.',
        'Stay a moment. I will show you which of the dried leaves are worth the trouble.',
      ],
      4: [
        'When I started, I brewed a tonic for my aunt that nearly did her harm.',
        'I measured wrong. One drop in the wrong direction. She forgave me before I finished apologizing.',
        'That is why my scale is brass and my hands shake only when I am pleased.',
        'You trust me with your bruises. I trust you with my shelves. It is a fair trade.',
        'Come in any hour. If the lamp is lit, the kettle is on.',
      ],
    },
  },
  {
    npc: 'npc.cook',
    reply: {
      loved: 'Oh, now we are cooking. Do you know what I could do with this?',
      liked: 'That will not go to waste. Nothing in my kitchen does.',
      neutral: 'Thank you. The pot takes everything, in the end.',
      disliked: 'Not that. Never that. But I will not scold a gift.',
    },
    unlocks: [
      { at: 1, line: 'Hesper takes 5% off the goods at the inn.', discount: true },
      {
        at: 3,
        line: 'Hesper hands you three garlic seeds, wrapped in a cloth.',
        grant: { item: 'item.seed_garlic', qty: 3 },
      },
      {
        at: 5,
        line: 'Hesper minds your stall for a day, once a week.',
        help: { kind: 'clerk', every: 'week' },
      },
    ],
    deeds: [
      { if: [passed('cooking')], line: 'You can season by taste now. A pot is lucky to have you.' },
      {
        if: [done('watch_supper')],
        line: 'The watch still talks about that supper. I let them. It is good for business.',
      },
    ],
    events: {
      2: [
        "There is a stool by the fire that nobody sits on. It was my mother's.",
        'I let travelers take it when the inn is full, but I watch who sits. It tells me something.',
        'You could have it, if you wanted. I was about to say not to. Then I heard myself not say it.',
        'Nobody has to be anybody, on that stool. Tell me what you want for supper, and I will see what the pot can do.',
      ],
      4: [
        'I have cooked for a thousand strangers and remembered maybe twenty faces.',
        "It is not that I forget. It is that a cook's memory lives in the taste, not the face.",
        'I can tell you who wanted more salt, in the year of the bad frost, and not what any of them were called.',
        'So if I forget your name one day, do not take it hard. I will know you by the soup.',
        'Sit. I will not ask what you want. I know.',
      ],
    },
  },
  {
    npc: 'npc.guard',
    reply: {
      loved: 'Excellent. A gift worth standing a watch for.',
      liked: 'Appreciated. It will be put to use.',
      neutral: 'Noted. Thank you.',
      disliked: 'Not suited to a guard. But the thought is noted.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Orla gives you two loaves from the guard mess.',
        grant: { item: 'item.dish_bread', qty: 2 },
      },
      {
        at: 3,
        line: 'Orla passes you two helpings of roast from the guard mess.',
        grant: { item: 'item.roast_meat', qty: 2 },
      },
      {
        at: 5,
        line: 'Orla leaves a whetstone for you at the gate every day.',
        help: { kind: 'item', item: 'item.whetstone', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('blades')],
        line: 'I saw the way you moved with that blade. Someone taught you to listen with your feet.',
      },
      {
        if: [done('cave_boar')],
        line: 'The boar in the cave is a story the yard tells new recruits now. They get your name wrong.',
      },
    ],
    events: {
      2: [
        'A gate is a sentence. It says who is welcome and who must wait.',
        'Most days I only say yes. A few days I must say no. I have never found a way to enjoy the second.',
        'You come and go and you nod to the watch. It is small. It matters more than you would think.',
        'Stop by the yard at dawn some day. The bread is fresh and the drill is quiet.',
      ],
      4: [
        'I was posted here young. I told myself it was a stop on the way to somewhere grander.',
        'I stayed. I learned the names of every cart and every stray dog that crosses at my gate.',
        'A post is a place that learns you back.',
        'You travel far, and you always return by this arch. That means more to the watch than a medal.',
        'If you ever need a hand at your back, say my name once. I will already be on my way.',
      ],
    },
  },
  {
    npc: 'npc.scholar',
    reply: {
      loved: 'Remarkable. I will have to rewrite a page to account for this.',
      liked: 'A fine addition. I shall catalogue it.',
      neutral: 'Thank you. I will note where it came from.',
      disliked: 'Hm. I cannot file this. But I appreciate the intent.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Wren gives you two cups of tea from the rune house kettle.',
        grant: { item: 'item.herb_tea', qty: 2 },
      },
      {
        at: 3,
        line: 'Wren passes you three pinches of rune dust from the spare jar.',
        grant: { item: 'item.rune_dust', qty: 3 },
      },
      {
        at: 5,
        line: 'Wren sweeps up rune dust for you every day.',
        help: { kind: 'item', item: 'item.rune_dust', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('ember')],
        line: 'You can hold a flame steady now. That is a good deal harder than lighting one.',
      },
      {
        if: [passed('deciphering')],
        line: 'You read a line I had given up on. I am not offended. I am delighted.',
      },
    ],
    events: {
      2: [
        'I measure the ink in a day by the page. Most days it is two pages and a smudge.',
        'People ask me what I am writing, and I say that it is nothing. It is not true.',
        'It is a list of the questions I do not yet know how to ask.',
        'The list is long. It is also the best thing I own. Come and read it some evening.',
      ],
      4: [
        'There is a gap in my shelf. A book should stand there. I have not found it.',
        'I do not mind. A gap is only the shape of something I have not read yet.',
        'You bring me things I did not know to ask for. Pages, scraps, a name.',
        'That is how a scholar is made, I think. Not by what she keeps. By what others bring her.',
        'Thank you. I mean it in the plain way.',
      ],
    },
  },
  {
    npc: 'npc.pilgrim',
    reply: {
      loved: 'Oh. That is a kind thing. I will carry it carefully.',
      liked: 'Thank you. The road is lighter for it.',
      neutral: 'Thank you. I will find a pocket for it.',
      disliked: 'I will carry it a while, and pass it to someone who needs it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'The Pilgrim gives you three seed pods from the road.',
        grant: { item: 'item.seed_pod', qty: 3 },
      },
      {
        at: 3,
        line: 'The Pilgrim presses a bell charm into your hand.',
        grant: { item: 'item.bell_charm', qty: 1 },
      },
      {
        at: 5,
        line: 'The Pilgrim leaves a cup of tea for you at the square every day.',
        help: { kind: 'item', item: 'item.herb_tea', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('stealth')],
        line: 'You walk without a sound now. Not even the gravel noticed.',
      },
      {
        if: [done('pilgrim_errand')],
        line: 'You carried my errand without being asked twice. I have not forgotten.',
      },
    ],
    events: {
      2: [
        'I walk in the mornings because the road is wide then, and no one asks where I am going.',
        'If anyone did, I would have to answer. I have been practicing. Ask me now.',
        'I am going toward the next hill. Past that, I will see.',
        'Walk with me a stretch if you like. I do not mind company.',
      ],
      4: [
        'I carry very little. A cup, a cloth, a few words I have not used yet.',
        "The cup was a friend's. I will not say more, but I keep it clean.",
        'You listen without trying to fix what I say. It is a rare kind of friend.',
        'When I move on, I will leave a mark in the chapel for you. A small one.',
        'That is not a goodbye. Only a promise to be findable.',
      ],
    },
  },
];
