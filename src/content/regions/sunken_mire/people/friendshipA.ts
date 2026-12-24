import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Hettie, Silas, Morwen, Lisbet, Bede, Nerys, Posy, Col. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.hettie',
    reply: {
      loved: 'Amber, with the light still in it. I will wear it to the next meeting and win.',
      liked:
        'That is kind. It will be used, which is the best thing I can say about anything here.',
      neutral: 'Thank you. I will find it a dry shelf, if there is one.',
      disliked: 'We have plenty of that already. It washes up under the boards.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hettie gives you three flasks from the lamp store.',
        grant: { item: 'item.lantern_oil', qty: 3 },
      },
      {
        at: 3,
        line: 'Hettie gives you two good planks, cut for the boards.',
        grant: { item: 'item.bog_oak_plank', qty: 2 },
      },
      {
        at: 5,
        line: 'Hettie leaves a flask of lamp oil by the mast for you every day.',
        help: { kind: 'item', item: 'item.lantern_oil', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tide')],
        line: 'Nerys let you near the wheel? Nerys does not let me near the wheel.',
      },
      {
        if: [skill('bartering', 50)],
        line: 'Petra says you are hard work at the counter. From Petra that is a compliment.',
      },
    ],
    events: {
      2: [
        'My grandmother drove the first post of this deck. It is still down there, holding up my feet.',
        'Every spring we lift a board and look at what the water has done. Every spring we put it back.',
        'People ask why we stay. I ask them what is wrong with a town that has to be kept.',
        'Anything you do not look after goes under. That is not a swamp rule. The swamp is only honest about it.',
      ],
      4: [
        'There were two villages out here when I was small. The other one had better boards than ours.',
        'They had a bad year and said they would mend it in the next one.',
        'You can see the tops of their posts from the south road, in a dry month. I make the children look.',
        'You mend things as soon as you see them. I noticed that before I noticed your name.',
      ],
    },
  },
  {
    npc: 'npc.silas',
    reply: {
      loved: 'Moonwort. Picked at the right hour, too. Give me a moment. I want to look at it.',
      liked: 'Yes. That has a use. Several, if one is careful.',
      neutral: 'Thank you. I shall put it with the things I have not understood yet.',
      disliked: 'Please hold that away from the bench. Further. Thank you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Silas takes 5 percent off everything on his shelves for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Silas gives you two of his better antidotes.',
        grant: { item: 'item.antidote_5', qty: 2 },
      },
      {
        at: 5,
        line: 'Silas leaves two vials of clean dew at the Stills for you every day.',
        help: { kind: 'item', item: 'item.dew_vial', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('alchemy')],
        line: 'I still have your Stillwater on the sill. It has not moved. I check.',
      },
      {
        if: [skill('foraging', 60)],
        line: 'Posy tells me you know what to leave in the ground. That is the rarer half of it.',
      },
    ],
    events: {
      2: [
        'I was a very quick student. It is not a thing I am proud of.',
        'Quick hands learn what works. Slow hands learn why, and what else it does.',
        'I spill about one flask a year now. I used to spill one a day and call it practice.',
        'Sit with me while this comes off the heat, if you have the time. It is better with company.',
      ],
      4: [
        'People bring me a cough and want it gone by evening. I can do that. It comes back by Thursday.',
        'So I ask how they sleep and where the damp gets in, and they look at me as if I were stalling.',
        'My own teacher never once gave me an answer on the day I asked for it.',
        'I was furious for years. Now I catch myself doing it to you. I hope you will forgive me by Thursday.',
      ],
    },
  },
  {
    npc: 'npc.morwen',
    reply: {
      loved: 'Jet. It drinks the light, look. I have a mark that has been waiting for this.',
      liked: 'You chose that. I can tell. Most people just bring what is in the bag.',
      neutral: 'Put it there. No, there. Now it is in the right place.',
      disliked: 'Sweet things make the ink run. Take it to Bede.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Morwen gives you a pinch of rune dust in a twist of paper.',
        grant: { item: 'item.rune_dust', qty: 2 },
      },
      {
        at: 3,
        line: 'Morwen gives you a piece of jet, already warm.',
        grant: { item: 'item.jet', qty: 1 },
      },
      {
        at: 5,
        line: 'Morwen leaves a hexcap on her step for you every day, safely dead.',
        help: { kind: 'item', item: 'item.hexcap', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('hexing')],
        line: 'Four of them, and none laid a hand on you. The peat is quieter this week. Thank you.',
      },
      {
        if: [skill('enchanting', 50)],
        line: 'You set runes now. Then you know the feeling when one takes. Like a key in the right door.',
      },
    ],
    events: {
      2: [
        'A hex is only a sentence that means it. Most people say things all day and mean about a third.',
        'I had to learn to talk less. My sister says I overdid it.',
        'She writes to me. Long letters, all of it weather and cousins. I read them twice.',
        'Do not tell her that. She would write longer ones.',
      ],
      4: [
        'I put a hex on a man once because he deserved it. He did deserve it. That is not in question.',
        'He limped for a year and he never knew why, and I was the only one who learned anything.',
        'I took it off in the end. I walked nine miles to do it and told him I was selling pins.',
        'He bought some. They are good pins. That is the whole story, and you are the first to have it.',
      ],
    },
  },
  {
    npc: 'npc.lisbet',
    reply: {
      loved:
        'You made these? They do not creak. Do you know how rare that is? Nobody has to know you did this.',
      liked: 'Good. That goes in the store, and the store does not have a list.',
      neutral: 'Thank you. I did not see you come in with it. I am choosing to be pleased.',
      disliked: 'That shines. Why would you bring me a thing that shines?',
    },
    unlocks: [
      {
        at: 1,
        line: 'Lisbet gives you two flasks of smoke. For doors you change your mind about.',
        grant: { item: 'item.flask_smoke', qty: 2 },
      },
      {
        at: 3,
        line: 'Lisbet gives you a Quiet draught from the hall store.',
        grant: { item: 'item.elixir_quiet', qty: 1 },
      },
      {
        at: 5,
        line: 'Lisbet leaves an antidote behind the third step for you every day.',
        help: { kind: 'item', item: 'item.antidote', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('stealth')],
        line: 'Five minutes, and nothing down there turned its head. I had someone counting. You did not see them.',
      },
      {
        if: [skill('athletics', 50)],
        line: 'You run well. Now learn to stop well. That is where people make the noise.',
      },
    ],
    events: {
      2: [
        'People think we creep about because we are up to something. We are. We are up to medicine.',
        'If a neighbor sees a healer at your door, by noon the whole deck has decided what is wrong with you.',
        'So we go at night, and we knock on nobody, and in the morning there is a bottle on the step.',
        'It is the only sort of sneaking I ever wanted to be good at.',
      ],
      4: [
        'I was nine. My mother was ill and too proud to say so, and we were getting thin.',
        'One morning there was a bottle on our step and half a loaf. Then every morning, for a month.',
        'I sat up to catch them. I sat up eleven nights. I never saw so much as a sleeve.',
        'She got well. I came out here to say thank you, and nobody would admit to it, so I stayed and joined.',
      ],
    },
  },
  {
    npc: 'npc.bede',
    reply: {
      loved:
        'That is a proper potion. There is a woman two decks over who can have it tonight. Thank you.',
      liked: 'Good, good. That will be on somebody by supper.',
      neutral: 'Thank you, friend. The shelf takes all kinds. So do I.',
      disliked: 'Ah. I know what that does. I spent last week undoing it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Bede gives you a bundle of clean cotton.',
        grant: { item: 'item.bog_cotton', qty: 5 },
      },
      {
        at: 3,
        line: 'Bede gives you a strong health potion, and tells you to eat something.',
        grant: { item: 'item.potion_health_5', qty: 1 },
      },
      {
        at: 5,
        line: 'Bede leaves dewmint drying by the door for you every day.',
        help: { kind: 'item', item: 'item.dewmint', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('mending')],
        line: 'Six, one after another. I told the ward about it. They want to know if you do house calls.',
      },
      {
        if: [skill('cooking', 50)],
        line: 'I hear you cook. Then we are in the same trade. Mine is only slower and tastes worse.',
      },
    ],
    events: {
      2: [
        'I have treated every foot in Stiltwater. I could tell you who is at the door by the limp.',
        'Folk apologize to me for being ill. Every single one. As if they had tracked mud in.',
        'I tell them the mud is on the outside of the door as well. It is everywhere. It is a swamp.',
        'They laugh, and then they let me look. That is the trick of it. There is no other trick.',
      ],
      4: [
        'You asked how I am. Do you know, I had to think about it.',
        'I am tired. I am well, and I am tired. Both of those are true, and I only ever say the first.',
        'I shall go to the Dry Boot tonight and let Ivo be loud at me, and I will not carry the bag.',
        'You see? One good question. You could do this work, if you did not mind feet.',
      ],
    },
  },
  {
    npc: 'npc.nerys',
    reply: {
      loved:
        'Waxed right to the seam. I have worn wet boots for thirty years and I am going to stop today.',
      liked: 'Useful. Set it by the wheel, not on the wheel.',
      neutral: 'Thank you. I will note it in the book. I note everything in the book.',
      disliked: 'That will not last a week up here. Nothing soft does.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Nerys gives you a coil of good rope.',
        grant: { item: 'item.rope', qty: 3 },
      },
      {
        at: 3,
        line: 'Nerys gives you two lengths of waxed cloth.',
        grant: { item: 'item.waxed_cloth', qty: 2 },
      },
      {
        at: 5,
        line: 'Nerys leaves a smoked eel at the gatehouse for you once a week.',
        help: { kind: 'item', item: 'item.peat_smoked_eel', qty: 1, every: 'week' },
      },
    ],
    deeds: [
      {
        if: [passed('tide')],
        line: 'Three eels, and all of it with water. I wrote it in the book. Under weather.',
      },
      {
        if: [skill('fishing', 50)],
        line: 'Roz says you fish. Then you know the water is never doing nothing.',
      },
    ],
    events: {
      2: [
        'Four times a day I read the gauge and write down the number. My father did it, and his aunt before him.',
        'There are sixty years of numbers on that shelf. Nobody has ever asked to see them.',
        'I read them in winter. You can see the bad years coming, if you know the hand they are written in.',
        'His sevens get very small before a flood. He never knew he did it.',
      ],
      4: [
        'I dream the wheel turns by itself. Everyone who has kept the Weir dreams it. It is in the book.',
        'I get up and I go down and I put my hand on it, and it is cold and it is still.',
        'Then I stand there a while, because I am up anyway, and listen to the whole Mire leaning on the wall.',
        'I used to find that frightening. Now I think it is only tired, like the rest of us.',
      ],
    },
  },
  {
    npc: 'npc.posy',
    reply: {
      loved:
        'For me? It is exactly the right one! How did you know? Did you ask someone? Do not tell me.',
      liked: 'Oh, lovely! That is going straight in the basket. The good basket.',
      neutral: 'Thank you! I do not know what it is for, but I will find out and tell you.',
      disliked: 'Oh. Um. Thank you. I will put it... outside.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Posy gives you a basket of cloudberries.',
        grant: { item: 'item.cloudberry', qty: 5 },
      },
      {
        at: 3,
        line: 'Posy gives you three moonwort, still curled.',
        grant: { item: 'item.moonwort', qty: 3 },
      },
      {
        at: 5,
        line: 'Posy leaves two cattail roots on the boards for you every day, washed.',
        help: { kind: 'item', item: 'item.cattail_root', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('foraging')],
        line: 'Eight, in one night! I got lost for my first eight. It took until Tuesday.',
      },
      {
        if: [skill('alchemy', 50)],
        line: 'You brew now? Then you will want the roots and not the flowers. Everyone starts with the flowers.',
      },
    ],
    events: {
      2: [
        'I never pick the first one I find. I pick the second. The first one is so I know there is a second.',
        'My gran taught me that. She said a greedy basket is only full once.',
        'Silas pays by weight, so I would earn more the other way. I did the sums. I still do not.',
        'There is always moonwort at my bend in the water. Always. Nobody else has a bend like that.',
      ],
      4: [
        'Do you ever find a really good patch and not want to tell anyone?',
        'I found one last spring and I kept it secret for a month and I felt awful. So I told Bede.',
        'He said a secret you feel awful about is not a secret, it is a stone in your shoe.',
        'So now I am telling you. Behind the third lamp, past the fallen pole. There. My shoe is empty.',
      ],
    },
  },
  {
    npc: 'npc.col',
    reply: {
      loved:
        'Look at the edge on that. I am going to hang the old one on the wall and feel sorry for it.',
      liked: 'That will do nicely. Good weight to it.',
      neutral: 'Ta. It will come in handy, or it will hold a door.',
      disliked: 'Bit fine for me, that. I would have it black by dinner.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Col gives you a stack of dry peat bricks.',
        grant: { item: 'item.peat_brick', qty: 6 },
      },
      {
        at: 3,
        line: 'Col gives you a piece of amber he found at the bottom of a cut.',
        grant: { item: 'item.amber', qty: 1 },
      },
      {
        at: 5,
        line: 'Col leaves two peat bricks by the kiln for you every day.',
        help: { kind: 'item', item: 'item.peat_brick', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('delving')],
        line: 'All the way to the cells and out again. I have been to the steps. The steps were enough for me.',
      },
      {
        if: [skill('mining', 50)],
        line: 'You swing from the hip now. Good. Your back will send you a letter of thanks in ten years.',
      },
    ],
    events: {
      2: [
        'You cut it in spring, you stack it, you turn it, and in autumn it is fuel. You cannot hurry one step.',
        'I had a clever cousin who dried his by a fire. It took. So did the hut.',
        'He laughs about it now. He lives in Hearthford and burns wood like a lord.',
        'I would not swap. You stand in a cut at first light and there is nobody ahead of you for a thousand years.',
      ],
      4: [
        'I found a shoe down there once. Little one. Good stitching. As fresh as the day it sank.',
        'I had it on the shelf a week, and it was all right in the daytime.',
        'Then I took it back, and dug the same hole, and put it where it had been. Agnes never said a word.',
        'She only stood there with me until it was filled in. That is what she is like. You are a bit like it too.',
      ],
    },
  },
];
