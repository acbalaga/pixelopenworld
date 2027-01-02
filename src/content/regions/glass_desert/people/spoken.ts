import { OWN_WAY, heardLast, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heardLast(
    'npc.amara',
    'well_amara',
    'Who is this for? For Oriel. I thought so. Your ears have gone red, and they are not even your ears that ought to.',
    'Look at the fin. It is bent, just there. Now look at the other one. I had one out of the third well with that, and I thought, poor thing. It is not a poor thing. It is a family.',
    'A fish does not walk. That is one water, under all of them. And it is not drying up. It is only going somewhere. I would like to see where. It must be lovely.',
  ),
  heardLast(
    'npc.linnet',
    'map_linnet',
    'Hold it up. No, the other way. Who drew this? It is so clean. I do not think that they took their shoes off.',
    'That is right. That is right. Ha! That bit there is right, I have been bitten there.',
    'You want to ask the fennecs where they drink. It is not on here. It is in the canyons, up at the north end. Somebody has drawn a beautiful bit of nothing just there, with a border round it.',
  ),
  onPath(
    'npc.oriel',
    'lone_road',
    'You slept out. In THAT. I lie awake in a wagon with four rugs and a camel. I want you to come and tell my drivers about it. No, I do not. They will all want to go.',
  ),
  onPath(
    'npc.oriel',
    'merchant_prince',
    'I have been counting your camels, and then I remembered that you have not got any. It only looks as if you should. People have started to bow to you, have you noticed? Bow back. It confuses them.',
  ),
  onPath(
    'npc.idris',
    'reader_of_walls',
    'We have both got the same crick in the neck. I saw you rub it. I have a cushion for it. I have two. I bought the second one before I knew what it was for.',
  ),
  onPath(
    'npc.marlo',
    'hearth_cook',
    'I made your one on Tuesday, and I told them that it was mine. I have not slept. There. I have said it. I am going to tell them tonight. I might wait until after they have eaten.',
  ),
  onPath(
    'npc.joss',
    'lamplighter',
    'I drove in by your lanterns last night. I have come in that way for twenty years, in the dark, by the smell. I had no idea that it was so pretty.',
  ),
  onPath(
    'npc.sabeth',
    'quick_needle',
    'There is no knot. I have looked. I have had it inside out. Where is the KNOT? Do not tell me. No, do tell me. Write it down, and I will not open it until I am dying.',
  ),
  onPath(
    'npc.amara',
    'deep_roots',
    'You smell of wet earth. Do you know how long it is since somebody came in here who smelled of wet earth? Stand there. Stand next to the beans. Let them have a bit of it.',
  ),
  onPath(
    'npc.cyprian',
    'lamplighter',
    'I can see one of yours from the top step. I asked who was paid to keep it, and nobody is. I have been doing this for thirty years, for wages. I had to sit down on the stair.',
  ),
  onPath(
    'npc.linnet',
    'shadow',
    'The fox walked past you. I watched it do it. It does not walk past anybody, it walks round. It thinks that you are a bush. I have been trying to be a bush for thirty years.',
  ),
  onPath(
    'npc.corvin',
    'royal_surveyor',
    'The Society has voted to make you a Fellow. It was unanimous. There was one against, but he had his hand up to ask where he was. You do not have to come to the dinner. I would not.',
  ),
  onPath(
    'npc.senna',
    'clean_bench',
    'I keep one of yours in the box with my own, and last night I could not tell which was which, and I was so happy, and then I was so cross. Here, look at these. Which one is you?',
  ),
  onPath(
    'npc.leda',
    'prospector',
    'You picked that one up, and turned it over, and put it back. That was the good one! You KNEW that it was the good one, and you put it back! Why? Oh. Because there is only one of it. Yes. All right.',
  ),
  onPath(
    'npc.haddon',
    'powder_hand',
    'I found a bit of one of yours, about a mile out. It had come apart in eleven equal pieces. Equal! I have got them on a string. They make a very nice noise.',
  ),
  onPath(
    'npc.farrow',
    'beast_warden',
    'The big one has learned your step. She puts her ears up, and it is you, and she puts them down again so that I will not see. She never does it for me. I have had her since she was born.',
  ),
  onLife(
    'npc.oriel',
    'own_way',
    OWN_WAY('glass_desert'),
    'Everyone with this caravan has got a job. I have got a list. And then there is you. You turn up, and you trade a bit, and you look at the sunset. I asked what you were for. Farrow said, company. I have put it on the list.',
  ),
];
