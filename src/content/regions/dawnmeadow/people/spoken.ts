import { OWN_WAY, heard, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heard(
    'npc.shopkeeper',
    'mill_flour',
    'It turns? It really turns? Say it again. I am just going to stand here.',
    'I have been selling flour from down the coast. It is good flour. It comes in a sack with a ship on it. I have never got used to the ship.',
    'Tell Aldo that I have cleared a shelf. The good one, by the door. It had spoons on it.',
  ),
  heard(
    'npc.shopkeeper',
    'ledger_prices',
    'What would I pay for Reedmouth fish? I could not possibly say. It would depend.',
    'Are you dusting that? You do not have to dust that. Really. It is fine how it is. Put the jar down.',
    'All right! There. I have written it on this. It is less than she wants and more than I like. Do not read it out. I can see you reading it.',
  ),
  heard(
    'npc.shopkeeper',
    'ledger_settled',
    'This has been in your bag for how long? And it is still like that? Well, I never.',
    'Hold on. If I have it at my price, and it keeps for a week, and then the cart comes back full of cloth. Hold on. I have run out of fingers.',
    'Do you know, I have just had a very good idea.',
  ),
  onPath(
    'npc.shopkeeper',
    'haggler',
    'Oh, it is you. I have been practicing. I did it in the mirror. I still lost.',
  ),
  onPath(
    'npc.shopkeeper',
    'fair_dealer',
    'You always take the first price I say, and it has made me terribly careful what I say. I think that I may be turning honest. I was nearly there anyway.',
  ),
  onPath(
    'npc.shopkeeper',
    'second_thoughts',
    'I have put it under the counter for you. You sold it to me an hour ago. I know you. I have not even written the ticket.',
  ),
  onPath(
    'npc.smith',
    'anvil_hand',
    'Let me see your hands. There. That one, and that one. You only get those from hitting things on purpose. Come round this side of the counter, if you like.',
  ),
  onPath(
    'npc.smith',
    'clean_bench',
    'I keep one of yours on the shelf. Somebody tried to buy it on Tuesday. I said, no, that is not for sale, I am looking at it.',
  ),
  onPath(
    'npc.outfitter',
    'quick_needle',
    'That is your own stitching, on your own back. I followed you down the street to look at it. I hope that was all right. It was the hem.',
  ),
  onPath(
    'npc.outfitter',
    'open_hand',
    'Everyone in this town has got something that you gave them. I have mended three of them. People will not throw them out.',
  ),
  onPath(
    'npc.herbalist',
    'forager',
    'You have got leaves in your hair, and two of them are worth money. Stand still.',
  ),
  onPath(
    'npc.herbalist',
    'still_room',
    'I can smell it on your coat. Three parts dew, and you let it rest. Most people do not let it rest. I am going to say colleague, and see how it sounds.',
  ),
  onPath(
    'npc.cook',
    'hearth_cook',
    'I had somebody in last night who sent the soup back, and said that it was not like yours. Mine! In my own inn! I have given you a hook for your apron. It is next to mine.',
  ),
  onPath(
    'npc.cook',
    'wild_eater',
    'I watched you eat a mushroom off a log this morning. Just like that. I had a knife and a pan and a lump of butter, and I have never felt so silly.',
  ),
  onPath(
    'npc.cook',
    'burnt_pot',
    'I know that smell. I do. It is the smell of somebody finding out. Scrape the pot, and have another go. Everybody I ever learned from had burned more than I had cooked.',
  ),
  onPath(
    'npc.cook',
    'busker',
    'There were two people in here last night who do not speak to each other, and they were both humming the same thing. It was one of yours. They noticed at the same moment. It was horrible. I loved it.',
  ),
  onPath(
    'npc.guard',
    'duelist',
    'The recruits have started to stand the way that you stand. It does not suit them. I have not said anything. It is the first time they have all stood the same.',
  ),
  onPath(
    'npc.guard',
    'bulwark',
    'You put your shield up just now because a pigeon went over. No, do not be embarrassed. It was a very good angle.',
  ),
  onPath(
    'npc.guard',
    'pestward',
    'The commons are very quiet. I asked for four. It is very, very quiet out there. I am not saying anything. I am only saying that I asked for four.',
  ),
  onPath(
    'npc.guard',
    'red_ledger',
    'People cross the road when you come up it. You will have noticed. I do not. But I thought that somebody ought to tell you, and say good morning while they were at it. Good morning.',
  ),
  onPath(
    'npc.scholar',
    'emberhand',
    'Your sleeves are singed. Both of them! I have worked here all my life and I have only ever managed the one. Come and sit down. Not by the paper.',
  ),
  onPath(
    'npc.scholar',
    'reader_of_walls',
    'You stopped on your way in to read the step. I have gone over that step every day for twenty years. What does it say? No, tell me slowly.',
  ),
  onPath(
    'npc.pilgrim',
    'lone_road',
    'You have been sleeping out. It gets into how a person sits down. I have a bench, and a hill, and you may have either of them, any time. I do not say that to people who have beds.',
  ),
  onPath(
    'npc.pilgrim',
    'wayfinder',
    'You have had your hand on a great many stones. They are all a little warm, did you find that? I have never met anybody else to ask.',
  ),
  onPath(
    'npc.pilgrim',
    'pacifist',
    'You have come all that way, and there is not a mark on you, nor on anything else. I met a fox who knew you. I had wondered if it could be done. Sit by me for a bit.',
  ),
  onPath(
    'npc.carpenter',
    'cragfoot',
    'I saw you go up that bank as if it had steps in it. I was going to put steps in it. I have got the wood. I shall make a bench.',
  ),
  onPath(
    'npc.tinker',
    'powder_hand',
    'Have you got one on you now? Put it down. Gently. On the cushion. Thank you. So, how do you stop the seam from splitting? I have got to know.',
  ),
  onPath(
    'npc.miller',
    'deep_roots',
    'I grind your wheat, and I can tell it from the rest by the way that it pours. I have not told anybody. They would think that I had been at the cider.',
  ),
  onPath(
    'npc.farmer',
    'deep_roots',
    'Dad asked me what you do about the far corner, where it gets wet. He asked ME to ask YOU. He has been farming for fifty years. I had to go and tell the barley.',
  ),
  onPath(
    'npc.farmer',
    'mossfriend',
    'There are four Mosslings sitting behind you. Did you know? They all sat down when you did. I did not want to say anything, and then I thought, no, somebody should.',
  ),
  onPath(
    'npc.fisher',
    'patient_line',
    'You have caught things out of that river that I have only ever told lies about. I am not cross. I have got to get some new lies, that is all.',
  ),
  onPath(
    'npc.fisher',
    'strong_stroke',
    'I saw you go past, in the water, when I was out on the jetty. You waved. I had been about to throw you a rope.',
  ),
  onPath(
    'npc.foreman',
    'prospector',
    'You have got quarry dust in your ears. It never comes out. I am not telling you so that you will do something about it. I am only saying hello.',
  ),
  onPath(
    'npc.foreman',
    'hand_miner',
    'They say that you dig it all yourself. By hand. You could hire it done, you know. No. You do not want to, do you. I do not either. Do not tell the crew.',
  ),
  onPath(
    'npc.hermit',
    'friend_of_strays',
    'There was a hound up here last night. It did not howl. It came and looked to see if I was you, and then it went away again. I felt that I had let it down.',
  ),
  onPath(
    'npc.hermit',
    'often_buried',
    'Back again? I heard that you were dead. I hear it about once a week. I have stopped taking my hat off. I put the kettle on.',
  ),
  onPath(
    'npc.reeve',
    'regular',
    'I met a carter from the coast today, and he asked after you by name. So did the one from the north. I said that you were well. I hope that is right. I told them that you had been eating.',
  ),
  onPath(
    'npc.reeve',
    'peacemaker',
    'I have had three letters about you this month, and every one says the same thing. They were sure that there would be a fight. I have read them out to people. I do not get many that I can read out.',
  ),
  onLife(
    'npc.reeve',
    'own_way',
    OWN_WAY('dawnmeadow'),
    'You know, in all this time I have hardly once seen your name on that board. But I see it everywhere else. Good work, a fair price, and good morning to everybody. I would not change it. There is a board for people who want a board.',
  ),
  onLife(
    'npc.reeve',
    'house',
    [{ house: true }],
    "So you have a front door now. I have written it in. It just says 'lives here'. It is my favorite thing to write. You do not have to do anything about it. You only have to come home to it, when you feel like it.",
  ),
  // To a newcomer, before any job: that there is nothing they have to do here.
  {
    npc: 'npc.reeve',
    id: 'newcomer',
    if: [{ jobs: { below: 1, idle: true } }, { flag: 'sp.reeve.own_way', not: true }],
    lines: [
      'You are new. I have got a form for that. It has your name at the top, and then a great deal of empty space.',
      'People here will ask you for things, and there is a board. You may say no to all of it. Nobody writes that down. I would know. I am the one who would have to write it down.',
      'One man came to fish. One woman came to look at the hill, for the afternoon. That was four years ago. So. Take your time.',
    ],
  },
];
