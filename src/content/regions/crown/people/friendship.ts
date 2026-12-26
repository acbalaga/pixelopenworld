import type { FriendDef } from '../../../people/friendshipTypes';

/**
 * The text and unlock data for the Crown's six hermits (POW-M9-08, design/13 section 7). The likes are on
 * the person in `./people`. Text only here: nothing explains anything about the hidden layer.
 */
const passed = (skill: string, rank: 30 | 50 | 75 = 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

export const FRIEND_LIST: readonly FriendDef[] = [
  {
    npc: 'npc.maud',
    reply: {
      loved: 'Oh, that is a proper thing. Somebody meant that. I am going to need a minute.',
      liked: 'Good weight. I will find a use for it before dinner.',
      neutral: 'Thank you. I will put it down here, where nothing is about to land on it.',
      disliked: 'If I leaned on this, it would go. So I will not lean on it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Maud gives you a bar of skysteel, pulled out of a ceiling before it came down.',
        grant: { item: 'item.skysteel_ingot', qty: 1 },
      },
      {
        at: 3,
        line: 'Maud gives you a coil of gold wire. It was holding up a cherub. It is not now.',
        grant: { item: 'item.gold_wire', qty: 3 },
      },
      {
        at: 5,
        line: 'Maud leaves two lumps of white coal by your things every day, out of whatever fell.',
        help: { kind: 'item', item: 'item.white_coal', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('heavy_arms', 60)],
        line: 'I saw where you hit that thing. You looked for the crack first. Nobody looks for the crack first.',
      },
      {
        if: [skill('mining', 60)],
        line: 'Your wall is shored on the left side only. That is right. Most people do both, to be polite.',
      },
    ],
    events: {
      2: [
        'My mother built walls. Every Sunday we went for a walk, and looked at them, and they were still up.',
        'I was eleven when one was not. Nobody hurt. It had just had enough. It lay down across the lane.',
        'She sat on it and ate her lunch. She said: well, now I know how long I am good for. Forty one years.',
        'So I went the other way. Somebody has to be there on the day. I like it to be on purpose.',
      ],
      4: [
        'There is a wall down by the lower streets that I ought to have had down three years ago.',
        'It is not safe. It leans. I go and look at it, and I pick up the hammer, and I put it down.',
        'There are lines on the plaster, by the door. Somebody was measuring a child. It goes up, and up, and it stops.',
        'It only stops because they moved, I expect. That is what I tell it. I have put a rope round so that nobody walks under.',
      ],
    },
    partner: {
      scene: [
        'I do this thing where I look at a room, and I know what is holding it up. I cannot help it.',
        'I did it with my own life last week. I went round it and knocked on everything.',
        'And there is one post, in the middle, and I do not remember putting it in. It is you. You came in with the door open.',
        'I would like to build something. I have never done that. You would need a hearth token, I am told, and I would need to sit down.',
      ],
      offer: 'Is that a hearth token? Hold it level. You have to hold it LEVEL. All right. Say it.',
      yes: 'Yes. Good. That is sound, that is. I have been round it twice, and I cannot find the crack.',
      wait: 'Yes. But there wants to be a house, with a roof I have looked at. Then I will bring the hammer, and hang it up.',
      chat: {
        spring: 'I put up a shelf. UP. I stood and looked at it for an hour. It is still there.',
        summer:
          'The bricks are warm all night. I went and sat against them. You should come and try.',
        autumn:
          'That chimney wants pointing before the frost. I will do it. I just like saying it.',
        winter: 'Snow on a roof is about the weight of a cow. I have been counting cows all day.',
      },
      endAsk: 'Maud, I think we should go back to being friends.',
      ended:
        'All right. You take the weight off slowly, that is all, a bit each side. Then nobody gets hurt. Come and eat lunch on the wall.',
    },
  },
  {
    npc: 'npc.aldous',
    reply: {
      loved:
        'I am on duty, and may not accept this. I am going to look at that statue for a count of ten.',
      liked: 'That will be entered under sundries. It is the best page in the book.',
      neutral: 'Received. In good order. By me.',
      disliked: 'I will have to write to somebody about this, and there is nobody to write to.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Aldous gives you two whetstones, signed for in triplicate.',
        grant: { item: 'item.whetstone', qty: 2 },
      },
      {
        at: 3,
        line: 'Aldous gives you a piece of storm leather that was meant for a new strap.',
        grant: { item: 'item.storm_leather', qty: 1 },
      },
      {
        at: 5,
        line: 'Aldous puts by one ration a day in your name. It is always two biscuits.',
        help: { kind: 'item', item: 'item.trail_biscuit', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('shieldcraft')],
        line: 'I have been told how you stand. Weight on the back foot. I have written it in the book. Under remarks.',
      },
      {
        if: [skill('survival', 60)],
        line: 'You slept out on the ledge. In that wind. And you said good morning to me as if it were one.',
      },
    ],
    events: {
      2: [
        'There were two of us, at first. You need two. One looks out, and one looks in.',
        'Then the other fellow asked me if I would mind looking both ways, just for the afternoon. There was a girl in the wood.',
        'I said go on. That was twenty six years ago. They have a boy who is a baker.',
        'They send a cake at midsummer. I have never said that I am still looking both ways. It would only spoil the cake.',
      ],
      4: [
        'I practice handing over. When there is nobody about. All is well, I say, the lamps are full, the hinge wants oil.',
        'And then I go round to the other side, and I say: thank you, I have the gate.',
        'I heard myself do it last week in two different voices. I had given him a cold.',
        'You laughed. No, please. It is the first time that it has been funny. It wanted somebody else here for that.',
      ],
    },
  },
  {
    npc: 'npc.hester',
    reply: {
      loved:
        'It goes round and round, and it always comes back to somebody. Today it came back to me!',
      liked:
        'There, that has just the weight of a thing that stays put. I will keep it by the door.',
      neutral: 'Thank you. I shall see whether it is still here tomorrow. Most things are.',
      disliked: 'Put it on the step, love. The wind will know what to do with it.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hester gives you four sky pears, with a stone in the bag so that you get them home.',
        grant: { item: 'item.sky_pear', qty: 4 },
      },
      {
        at: 3,
        line: 'Hester gives you a lump of skystone out of the garden wall. The wall is a little lower now.',
        grant: { item: 'item.skystone_ore', qty: 4 },
      },
      {
        at: 5,
        line: 'Hester leaves a bunch of cloudcress on the plank for you every day.',
        help: { kind: 'item', item: 'item.cloudcress', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('stone', 60)],
        line: 'You asked that rock before you moved it. I saw your lips go. That is all there is to it, and nobody believes me.',
      },
      {
        if: [skill('athletics', 60)],
        line: 'I watched you jump the wide gap. I had my hand over my eyes, and I watched you through it.',
      },
    ],
    events: {
      2: [
        'They told me that it moves. A very kind young man, with a chart. He showed me where I had been.',
        'I asked him where I was now, and he looked at the chart, and he looked at the garden. He had some tea.',
        'I know that it moves, dear. I have eyes. The palace is on the left at breakfast.',
        'But it is the same stone. The pear tree is where I put it. How far would a person have to go before it was a different one?',
      ],
      4: [
        'My husband went over to the land one morning to see about a hinge. He said that he would be back for supper.',
        'And he was! Every supper for thirty years. I thought that you were going to be sad, just then. I saw your face.',
        'He is in the garden now, under the pears. So he goes wherever I go. We have been right round the palace.',
        'I do not hold with people who say that a thing is gone. It is only on the other side, just at present.',
      ],
    },
  },
  {
    npc: 'npc.ambrose',
    reply: {
      loved: 'Well now. Well. I shall sit down on this log, and hold that for a bit.',
      liked: 'That is a good one. That has been looked after.',
      neutral: 'I will put it in the shed. The shed likes to be asked.',
      disliked: 'I do not think that ever grew. Did it? No.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Ambrose gives you three crownwood logs off the dry end of the stack.',
        grant: { item: 'item.crownwood_log', qty: 3 },
      },
      {
        at: 3,
        line: 'Ambrose gives you a cup of silver sap, and tells you not to hurry it.',
        grant: { item: 'item.silver_sap', qty: 2 },
      },
      {
        at: 5,
        line: 'Ambrose leaves a crownwood log by the stack for you every day.',
        help: { kind: 'item', item: 'item.crownwood_log', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('logging', 60)],
        line: 'I found your stump by the lower path. Clean, and sloped, so that the rain runs off. I took my hat off to it.',
      },
      {
        if: [skill('woodworking', 60)],
        line: 'They say that you can hear when a board is unhappy. I thought that was only me.',
      },
    ],
    events: {
      2: [
        'You plant one, and you will not see it finished. That is the job. Somebody told me that, and I said: fine.',
        'I was twenty. I did not know what he meant. I thought he meant that I would be busy.',
        'There is one by the gate that I put in that same week. It is up to here on me. It is a very good tree.',
        'I say good morning to it. It is not going to remember me, and I find I do not mind it at all.',
      ],
      4: [
        'I did not come up here for the wood. I was walking with some people, and my boots gave out.',
        'I said, you go on, I will catch you up. There was an axe in the lodge. I thought that I would do one day, for the bed.',
        'I heard them go by on the way down. They were singing. I was up a tree. I kept very quiet.',
        'It was not that I did not like them. I had only got the shed half tidy. Do you know, it is still only half.',
      ],
    },
  },
  {
    npc: 'npc.winifred',
    reply: {
      loved:
        'Now THAT is what I call thinking ahead. Everybody, look at this. There is only us. Look anyway.',
      liked: 'That goes in the good pack. The one that I would grab first.',
      neutral:
        'Thank you. Somebody will want that at the worst possible moment, and I will have it.',
      disliked:
        'I have carried a great many useless things up a great many hills. I will add it to the list.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Winifred gives you a coil of ice rope, checked by hand, every foot of it.',
        grant: { item: 'item.ice_rope', qty: 1 },
      },
      {
        at: 3,
        line: 'Winifred gives you two drafts of the strong tonic, for whoever is slowest. It may be you.',
        grant: { item: 'item.potion_health_8', qty: 2 },
      },
      {
        at: 5,
        line: 'Winifred puts a hot cordial by for you every day. She says that it is for morale.',
        help: { kind: 'item', item: 'item.pear_cordial', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('leadership', 60)],
        line: 'I saw you wait for the slow one at the ford. You pretended to be tying your boot. That is exactly how it is done.',
      },
      {
        if: [skill('cartography', 60)],
        line: 'Your map has where the shade is. Mine only ever had where the road is. I have copied yours.',
      },
    ],
    events: {
      2: [
        'Eleven people. I counted them so often that I still do it. I count the spoons. I count you.',
        'You think that you will remember the view. I remember who had wet socks.',
        'We got to the top, and everybody cheered, and I was standing there with my lips moving. Nine. Ten.',
        'I got to eleven, and I looked up, and the sun had gone in. They told me that it had been lovely.',
      ],
      4: [
        'I took them all home. One at a time, to the door. I would not go until I had seen the light go on.',
        'And then it was only me, on a road, at night, and I turned round to check behind me.',
        'I had not known until then who I was doing it for. I thought that it was them.',
        'So I came back up. People come through the gate, and they are tired, and I say: how many of you are there? I do like that part.',
      ],
    },
  },
  {
    npc: 'npc.roswell',
    reply: {
      loved: 'Oh! Wait, wait. Let me put the owl down first. There. NOW let me see it.',
      liked: 'This smells of outside. Everybody in the pens is going to want to know who you are.',
      neutral: 'Thank you! I will find out who wants to sleep on it.',
      disliked: 'I showed it to the goat, and the goat left. I am so sorry.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Roswell gives you two bales of hay, and somebody asleep in one of them, who stays.',
        grant: { item: 'item.hay', qty: 4 },
      },
      {
        at: 3,
        line: 'Roswell gives you a storm hide, shed on the stairs and never asked for back.',
        grant: { item: 'item.stormhide', qty: 2 },
      },
      {
        at: 5,
        line: 'Roswell leaves you two gilt minnows a day, in case you meet somebody hungry.',
        help: { kind: 'item', item: 'item.fish_gilt_minnow', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('taming', 60)],
        line: 'You sat down before you put your hand out. I nearly shouted! I did not shout. But I nearly did.',
      },
      {
        if: [skill('husbandry', 50)],
        line: 'I heard about your pens. Clean straw twice a day. Do you know that they talk about you?',
      },
    ],
    events: {
      2: [
        'It is struck on purpose. People never believe that. I put it UP there. I polish it.',
        'It has to go somewhere, do you see? It comes down whether you like it or not.',
        'If it comes here, then it does not go to the wood, and there is a doe in the wood with a bad leg.',
        'And it does make your hair stand up. I will not say that I do not enjoy that. Every time! Whoomph.',
      ],
      4: [
        'I was frightened of thunder. When I was little. Under the bed, with both hands over my ears.',
        'My grandfather got in there with me. He was seventy. He did not say that there was nothing to be afraid of.',
        'He said: well, it is a lot worse for the dog. And there was the dog. And I had to look after the dog.',
        'I have been looking after the dog ever since, really. It has been a great many different animals.',
      ],
    },
    partner: {
      scene: [
        'I have worked out what I want to say, and I have said it to everyone in the pens, and they all approve.',
        'It is this. When it strikes, I count. One, two, three. To see how far off it is.',
        'I noticed last week that I count for you. When you go off down the track. I count until I cannot see you.',
        'I would like to stop counting. You would have to be here. Or I would have to be there. There is a token, I believe. I looked it up.',
      ],
      offer: 'Is that it? Do not let the goat see it, the goat will eat it. Quick. Ask me!',
      yes: 'Yes! YES. Oh, I have frightened the owl. Yes. Quietly. Yes.',
      wait: 'Yes! But they will all want to come and see me settled in, so there had better be a house. A roof, a door, a rod. That is all.',
      chat: {
        spring: 'Everyone has had babies. I have been up since Tuesday. Is it still Tuesday?',
        summer: 'Dry storms. All noise. I sat on the step and clapped at the end.',
        autumn:
          'The geese went over, and the owl watched them go, and then it looked at me and stayed.',
        winter: 'Nine of them are in the kitchen. I counted. You will have to climb over the deer.',
      },
      endAsk: 'Roswell, I think we should go back to being friends.',
      ended:
        'Oh. Yes. All right. Would you still come on Sundays? They will ask where you are, and I am not good at explaining.',
    },
  },
];

/** The morning gift a partner leaves, one per day: the goods the partner makes or finds. */
export const PARTNER_GIFTS: Readonly<Record<string, { item: string; qty: number }>> = {
  'npc.maud': { item: 'item.gold_wire', qty: 1 },
  'npc.roswell': { item: 'item.stormhide', qty: 1 },
};
