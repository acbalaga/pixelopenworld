import { OWN_WAY, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  onPath(
    'npc.quill',
    'sea_legs',
    "You stand on my steps as if they might move. They will not. But I did like to see it. I have put you down in the book under 'vessels'.",
  ),
  onPath(
    'npc.quill',
    'regular',
    'I write down who comes in and who goes out. I have got a whole page of you now. In, out. In, out. It reads like somebody breathing.',
  ),
  onPath(
    'npc.gannet',
    'patient_line',
    'I have looked in the book, and you have landed things off this coast that have only got the one entry. Forty years, one entry, and it is you. Sit wherever you like. Yes. Even there.',
  ),
  onPath(
    'npc.gannet',
    'big_voice',
    'I heard you from the hall with the doors shut. I do not say that you are loud. I say that the doors were shut.',
  ),
  onPath(
    'npc.ottilie',
    'haggler',
    'Do not open your mouth. I know who you are. Orrin has described you. I have set a fair price on everything in this room, and I would like to get through one morning.',
  ),
  onPath(
    'npc.ottilie',
    'merchant_prince',
    'There is a chair at the table that we keep for whoever has more money than the Company. It is a joke. It was a joke. Do sit down.',
  ),
  onPath(
    'npc.ottilie',
    'market_maker',
    'Half of the orders on that board come off it because of you. There is a family in the Row who eat because somebody filled an order that was not worth the walk. They do not know your name. I do.',
  ),
  onPath(
    'npc.ebb',
    'tidewatcher',
    'You were out there again, at the lowest water. I saw your light. We do not have to talk about it. I only wanted to say that I had seen your light.',
  ),
  onPath(
    'npc.ebb',
    'tidecaller',
    'It follows you. Only a little. The puddles lean. I do not think that you know that you are doing it.',
  ),
  onPath(
    'npc.ebb',
    'pacifist',
    'The crabs did not move when you walked across. They always move. I have lived here since I was a girl, and I have to shuffle.',
  ),
  onPath(
    'npc.dagny',
    'road_cook',
    'Three sailors came in today and told me about a stew that they had sitting on the ground, in the rain, with you. They had their feet by my fire, and a roof on, and they were telling me about the rain.',
  ),
  onPath(
    'npc.vell',
    'still_room',
    'I have tasted one of yours. I was sent a bottle by somebody who wanted to know if it was mine. I thought about that for a while. I said yes. I am sorry. I will tell them.',
  ),
  onPath(
    'npc.halvard',
    'bulwark',
    'I saw how you set that down. Face to the wall, and the strap where your hand can find it. My father did that. I have not seen anybody do it since.',
  ),
  onPath(
    'npc.brannagh',
    'challenger',
    'Twenty five of them! And nobody has come round crying, so you have been nice about it as well. Right. I am not fighting you. I am only going to stand next to you, in the street, where people can see.',
  ),
  onPath(
    'npc.brannagh',
    'untouched',
    'You have not got one mark on you. I have been looking. I do not trust it. I have got eleven, and I am proud of nine. What do you do in the evenings?',
  ),
  onPath(
    'npc.sprat',
    'cragfoot',
    "You take the wall! I saw you from up here! You went straight up the wall by the chandler's as if it was being rude to you! Come up on the rope. Come on. You would love it.",
  ),
  onPath(
    'npc.maren',
    'strong_stroke',
    'I saw somebody in the water, half way to the isle, and I ran for the boat, and it was you, and you were doing it on purpose. I have rowed out to you twice now. I am going to bring sandwiches.',
  ),
  onPath(
    'npc.abel',
    'stormchaser',
    'I saw you out there last night, in the worst of it, with no business to be there. I kept the lamp on you. I do not know if you noticed that it was not turning. I told the log that it had stuck.',
  ),
  onPath(
    'npc.ruth',
    'deep_roots',
    'You turned over a bit of my beet row with your foot, just now, to have a look at it. You did not even know that you had. What did you think? No, go on. I can take it.',
  ),
  onPath(
    'npc.dunstan',
    'sea_legs',
    'I looked her over when you came in. There is wear on the tiller, just where your hand goes. I could build a boat with everything else on it, and I could never put that in.',
  ),
  onLife(
    'npc.orrin',
    'own_way',
    OWN_WAY('saltreach'),
    'I have been through my ledgers, and I can find no record of anybody ever having told you what to do. There are only sales. Good ones. I did not know that you could do it like that. I have been a clerk since I was fifteen.',
  ),
  onLife(
    'npc.iona',
    'boat',
    [{ flag: 'boat.built.skiff' }],
    'You built that? The skiff? Out there, with the crooked pennant? I can see my nails in her from here. I make a lot of nails, and I hardly ever get to see where they go.',
  ),
];
