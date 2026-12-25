import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Oriel, Idris, Marlo, Joss, Sabeth, Amara, Cyprian. Text only. */
export const FRIENDS_A: readonly FriendDef[] = [
  {
    npc: 'npc.oriel',
    reply: {
      loved: 'You thought about what a wagon needs. Do you know how few people do that?',
      liked: 'That goes in the front box, where I can reach it with one hand.',
      neutral: 'Thank you. I will find out what it is for. Everything is for something.',
      disliked: 'I have to pull everything I own, you know. I will not be pulling that.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Oriel takes 5 percent off everything at the trading wagon for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Oriel gives you two drafts of cooling tonic from the front box.',
        grant: { item: 'item.cooling_tonic', qty: 2 },
      },
      {
        at: 5,
        line: 'Oriel puts two date cakes by for you every day, wherever the wagons are.',
        help: { kind: 'item', item: 'item.date_cakes', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('survival')],
        line: 'Somebody told me you sat out a night on the White, up north. I would have you on a wagon tomorrow.',
      },
      {
        if: [skill('bartering', 60)],
        line: 'My cousin sold you a saddle and came home with no trousers. I laughed until I had to sit down.',
      },
    ],
    events: {
      2: [
        'People ask me where I live, and I point at the ground. It is not the right answer. It never has been.',
        'Three wells, seven days. When I was small I thought that was how a week worked for everybody.',
        'Then I met a man with a house. He told me that it had been in the same place all his life.',
        'I was so sorry for him. I gave him a date cake. He was very nice about it.',
      ],
      4: [
        'I count wheels. Every dawn, before I say good morning to anyone. A hundred and twelve.',
        'My mother counted heads, but heads wander off and come back. A wheel that is missing is missing.',
        'One morning it was a hundred and eight. We went back two days for that family. I did not ask anybody. I just turned round.',
        'I still do not know if the others were angry. Nobody said. They had all started turning before I did.',
      ],
    },
  },
  {
    npc: 'npc.idris',
    reply: {
      loved: 'Oh, this is wonderful. I shall write that down, and then I shall write down why.',
      liked: 'You remembered what I use. That is a kind of reading, too.',
      neutral:
        'Thank you. I will put it on the pile, between two other things I mean to think about.',
      disliked: 'Is there anything written on it? No? Then I am afraid that I cannot help it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Idris gives you two sheets of linen, cut square for rubbings.',
        grant: { item: 'item.linen_cloth', qty: 2 },
      },
      {
        at: 3,
        line: 'Idris gives you a piece of lapis. It fell out of a letter, and will not say which.',
        grant: { item: 'item.lapis', qty: 1 },
      },
      {
        at: 5,
        line: 'Idris leaves a cup of herb tea under a stone for you every day. It is usually still warm.',
        help: { kind: 'item', item: 'item.herb_tea', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('deciphering', 60)],
        line: 'You read the third line before I did. I pretended that I was looking at a bird.',
      },
      {
        if: [passed('cartography')],
        line: 'A thousand blocks of map! And did you read any of it on the way past? You did. Good.',
      },
    ],
    events: {
      2: [
        'Everyone wants the inscriptions to be secrets. Curses, or where the gold is.',
        'Do you want to know what this wall says? It says: please do not lean ladders here.',
        'I cried when I got to the end of it. Eleven weeks. Somebody was tired of people leaning ladders there!',
        'They were real, you see. I had known it, but I had not known it.',
      ],
      4: [
        'I taught in a school once. I was not good at it. I kept stopping to look at how the children held the chalk.',
        'One boy could not write his name. He drew a small fish, every time, in the corner. So I marked the fish.',
        'He sends me a letter each spring. He is a baker now. It is four lines, and at the bottom there is a fish.',
        'That is all I am doing out here, I think. I am looking for the fish.',
      ],
    },
  },
  {
    npc: 'npc.marlo',
    reply: {
      loved: 'Do not move. I need to smell that again. Who ARE you?',
      liked: 'Yes. Good. That is going in tonight, and I will tell everyone it was my idea.',
      neutral: 'I could probably cook that. Give me until West Well.',
      disliked: 'I have eaten worse. I was not happy, but I have eaten worse.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Marlo takes 5 percent off everything at the inn tent for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Marlo gives you a twist of saffron and tells you to hide it.',
        grant: { item: 'item.saffron', qty: 2 },
      },
      {
        at: 5,
        line: 'Marlo keeps a bowl of stew back for you every day.',
        help: { kind: 'item', item: 'item.mirage_stew', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('cooking')],
        line: 'I served your recipe on Tuesday. I had to hide in the flour. They wanted to carry me round the fire.',
      },
      {
        if: [skill('fishing', 60)],
        line: 'You can get a fish out of a hole in the salt? Then you and I are going to be very fat.',
      },
    ],
    events: {
      2: [
        'This pot has not been empty for nineteen years. It goes on the wagon hot. I sit beside it.',
        'So there is a bit of every well in it, and every guest. You had some of my wedding on Monday.',
        'It was a good wedding. A bit salty. My aunt was cooking.',
        'I put something in every day, and I take something out. It is the only diary I ever kept.',
      ],
      4: [
        'You know what the hardest thing to cook is? Breakfast, for somebody who is leaving.',
        'You want it to be good, so they will remember. You do not want it so good that it hurts.',
        'I have made it for my brother four times. He never says that he is going. He asks for eggs.',
        'You asked me for eggs last week and I dropped the pan. You only wanted eggs. I felt very stupid, and very glad.',
      ],
    },
  },
  {
    npc: 'npc.joss',
    reply: {
      loved: 'Knock on it. Go on. Hear that? That will outlast both of us and the camel.',
      liked: 'Useful! I had a hole just that shape.',
      neutral: 'It will do to stop a wheel with. That is not an insult. It is an important job.',
      disliked: 'That would not last a day out here. No offense to it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Joss gives you a tin of rivets, all the right way up.',
        grant: { item: 'item.rivets', qty: 4 },
      },
      {
        at: 3,
        line: 'Joss gives you two ironpalm planks with your name chalked on the end.',
        grant: { item: 'item.ironpalm_plank', qty: 2 },
      },
      {
        at: 5,
        line: 'Joss leaves an ironpalm log on your side of the yard every day.',
        help: { kind: 'item', item: 'item.ironpalm_log', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('woodworking')],
        line: 'I showed your bow to a man at South Well, and told him I had made it. I felt bad. I told him the truth on the way back.',
      },
      {
        if: [skill('logging', 60)],
        line: 'You fell ironpalm? On purpose? It took my father nine axes to teach me not to.',
      },
    ],
    events: {
      2: [
        'A wheel is a lie, you know. There is no such thing as round. There is only near enough, and grease.',
        'My father would spin one and put his ear to it. He said that he could hear the bad spoke.',
        'I have done it for thirty years, and I have never heard a thing. I just find the bad one by looking.',
        'I still put my ear to it. The customers like it. So do I.',
      ],
      4: [
        'There is one wagon I cannot mend. It is not broken. It is gone. The sand came over it.',
        'I was seven. I had left a wooden horse on the step. Everybody had got out, and I went on about the horse.',
        'My grandmother built that wagon. She said that she would build another, and she did, and it was better.',
        'She put a horse on the step of it. She never said a word. I found it when I was looking for a hammer.',
      ],
    },
  },
  {
    npc: 'npc.sabeth',
    reply: {
      loved: 'Hold it to the light. No, higher. There! Did you see it change its mind?',
      liked: 'How lovely. That is a color with a job to do.',
      neutral: 'Thank you, dear. I will find a corner that needs it.',
      disliked: 'It would come off on people. I am sure it means well.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Sabeth takes 5 percent off everything at the loom wagon for you.',
        discount: true,
      },
      {
        at: 3,
        line: 'Sabeth gives you a length of sunweave from the end of a roll.',
        grant: { item: 'item.sunweave', qty: 1 },
      },
      {
        at: 5,
        line: 'Sabeth leaves two hanks of dune silk on the wagon step for you every day.',
        help: { kind: 'item', item: 'item.dune_silk', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('tailoring')],
        line: 'Somebody asked me where I bought my robe. I said that I had a friend. It was a good thing to say.',
      },
      {
        if: [skill('foraging', 60)],
        line: 'You cut silk grass so that it grows again. My sister never learned that, and she had forty years.',
      },
    ],
    events: {
      2: [
        'I dye with what is under the wheels. Red at Old Gate, yellow at South Well, and at West Well a sort of blue.',
        'So when somebody buys a sail from me I can tell you which day of the week it was made on.',
        'There is a green that I have only had once. It rained at West Well, on market day, and a goat fell in.',
        'I have tried it since without the goat. It is not the same.',
      ],
      4: [
        'My eyes are going. Not badly. The near things have begun to run together, like wet dye.',
        'I have not told Oriel. Oriel would be kind, and I would have to be brave, and it would take all morning.',
        'My fingers know it, you see. I closed my eyes last week and did a whole border. There was one mistake.',
        'I left it in. It is a small bird, now. If you ever see a sail with a bird on it, that was a good afternoon.',
      ],
    },
  },
  {
    npc: 'npc.amara',
    reply: {
      loved:
        'You carried that all the way across the sand and did not spill it? Sit. Sit in the shade.',
      liked: 'The melons will be pleased. They do not show it. I will tell you when they are.',
      neutral: 'Thank you. I will plant it, and we will see what it thinks it is.',
      disliked: 'Take it outside the wall, please. The beans can hear you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Amara gives you three cactus figs, with the spines off.',
        grant: { item: 'item.cactus_fig', qty: 3 },
      },
      {
        at: 3,
        line: 'Amara gives you four vials of dew, collected before sunrise.',
        grant: { item: 'item.dew_vial', qty: 4 },
      },
      {
        at: 5,
        line: 'Amara puts two dune dates in a leaf for you every day.',
        help: { kind: 'item', item: 'item.dune_date', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('farming')],
        line: 'I told the beans about your eight crops. They have been standing up straighter since.',
      },
      {
        if: [skill('husbandry', 50)],
        line: 'You keep animals. Good. Then you know the best thing about them, and it goes on the beds in autumn.',
      },
    ],
    events: {
      2: [
        'Everyone says that nothing grows here. They say it standing on my onions.',
        'It wants to grow. That is what you have to know about a desert. It is all seeds, just lying there with their eyes shut.',
        'One wet night, and in the morning it is purple as far as you can see. For four days. Then it goes back to bed.',
        'I have seen it twice. I water one square, just there, so that it does not forget how.',
      ],
      4: [
        'I came here with my husband. He dug the first bed. He put it in the wrong place, and I told him so.',
        'It gets the wind. Nothing does well in it. I have moved all the others. I have never moved that one.',
        'I put the marigolds there. They do not mind. They look like him, a bit. All hair.',
        'You watered it last week without being asked. You did not know. I went behind the tent for a while.',
      ],
    },
  },
  {
    npc: 'npc.cyprian',
    reply: {
      loved: 'I will light the good lamp for that. It has only been lit five times.',
      liked: 'Thank you. That is an hour of light, or an hour of supper. Either way it is kind.',
      neutral: 'I will keep it on the sill. Things look better on a sill.',
      disliked: 'Not near the lamps, if you please.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Cyprian gives you a flask of the clean oil.',
        grant: { item: 'item.lantern_oil', qty: 4 },
      },
      {
        at: 3,
        line: 'Cyprian gives you a sunstone that has been warming a sill for years.',
        grant: { item: 'item.sunstone', qty: 1 },
      },
      {
        at: 5,
        line: 'Cyprian leaves a night bloom on the lowest step for you every day.',
        help: { kind: 'item', item: 'item.night_bloom', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('ember', 60)],
        line: 'You carry a flame as if it might wake up. That is how it should be carried.',
      },
      {
        if: [skill('stealth', 50)],
        line: 'I did not hear you on the stair. I have heard everybody on that stair for thirty years. Do it again.',
      },
    ],
    events: {
      2: [
        'There are sixty one lamps. I light them from the bottom up, so that I am always walking out of the dark.',
        'The old lamplighter did it from the top down. He said that he liked to see where he was going.',
        'We argued about it for nine years. Then he could not manage the steps, and I carried him up to see it done my way.',
        'He looked for a long time. Then he said: well, it is wrong, but it is very pretty.',
      ],
      4: [
        'I have never seen this village in daylight. Not properly. I know that sounds foolish.',
        'I was born at night, and I sleep by day, and I thought: what if it is ugly? I would have to know that.',
        'A child told me the cliff is red. I had always thought of it as blue. I had to go and sit down.',
        'I might look, one of these mornings. If somebody were to come and stand there with me. You need not say anything.',
      ],
    },
  },
];
