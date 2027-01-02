import { OWN_WAY, heard, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heard(
    'npc.gunnhild',
    'contract_hear',
    'She has sent you. Good. I wrote a letter. I am no use at a letter. I put that the rims were soft.',
    'A boy called Anders was behind one of them. It bent. It held, but it bent, and the edge came round and caught him, here. He is nineteen. He says that it is nothing. He carries things on the other side now.',
    'I do not want the coin. I do not even want new rims. I want somebody down there to have asked.',
    'You let me get right to the end. Nobody has done that. You can tell her so.',
  ),
  heard(
    'npc.gunnhild',
    'contract_seal',
    'She asked after him? By his name?',
    'Hm.',
    'Give me your hand. No. That is not for you, that is for her. Carry it down the hill, and do not drop it. And take the old rims. Somebody ought to learn from them.',
  ),
  heard(
    'npc.dirk',
    'fire_witnesses',
    'Number Nine. There is nothing to tell.',
    'It was the back end of the shift. I was on the level above, and I was whistling. I stopped, because I could smell apples. There is not an apple tree in this valley.',
    'I rang the bell, and I ran. I have thought about it a good deal. I could have rung it for longer.',
    'Bad air, and a lamp left lit. That is what we said. All of us said it.',
  ),
  heard(
    'npc.marta',
    'fire_witnesses',
    'I have got it written down. I have got all of it written down. Tuesday, forty baskets. Wednesday, forty. Thursday, eleven.',
    'And the last one on the Wednesday was warm. I weighed it. I put down what it weighed, and I did not put down that it was warm. There was no column for it.',
    'There is now. I ruled one that same night. No, I do not want paying for that.',
  ),
  onPath(
    'npc.greta',
    'shaftmaster',
    'Three shafts! And you came in by the front door and wiped your boots. I have got people with one shaft who do not wipe their boots.',
  ),
  onPath(
    'npc.greta',
    'regular',
    'I was on the steps this morning with a list of forty things, and you went by and said good morning, and I lost my place, and I thought, good. It is a terrible list.',
  ),
  onPath(
    'npc.dirk',
    'deep_delver',
    'You have been to the bottom. Not just of ours. It makes a person talk a bit quieter. I noticed you doing it. The rest of us do it, too.',
  ),
  onPath(
    'npc.dirk',
    'hand_miner',
    'Two thousand, they tell me, and every one with your own pick. I have stood at the top of a good many shafts and looked at hands. Give me yours. I would just like to shake it.',
  ),
  onPath(
    'npc.brannoc',
    'anvil_hand',
    'I heard somebody working through the wall last night, and I thought, who is that, that is good. It was you. I had my ear on the wall for an hour. I thought that I had better tell you, before somebody else did.',
  ),
  onPath(
    'npc.ada',
    'union_hand',
    'There is a mug on the hook there with your name on it. Nobody decided it. It was just there one morning. That is the whole of how you join this Union, the rest is paper.',
  ),
  onPath(
    'npc.ada',
    'powder_hand',
    'I can hear you ticking. I am not frightened. I am only going to open this window, and move that lamp, and stand over there. So! How is work?',
  ),
  onPath(
    'npc.gunnhild',
    'oathsworn',
    'The bell went, and I looked along the wall, and there you were, and I did not feel glad. I felt nothing at all. You do not know what that is worth. It means that I had already counted you.',
  ),
  onPath(
    'npc.bjarte',
    'bulwark',
    'Forty! And most of them with your feet still. I am going to have you stand in front of the recruits. You do not have to say anything. Just stand there while I point.',
  ),
  onPath(
    'npc.teodor',
    'duelist',
    'You walked across the yard, and everybody in it moved a little. They did not know that they had. I remember that. It goes off, after a while, thank heaven. Would you like some soup?',
  ),
  onPath(
    'npc.teodor',
    'untouched',
    'A hundred and fifty. And nothing laid a hand on you. I will tell you something that nobody told me. You are allowed to be tired.',
  ),
  onPath(
    'npc.hask',
    'prospector',
    'It likes you. The stone. It has gone quiet, the way that you do when somebody comes in whom you were just talking about.',
  ),
  onPath(
    'npc.cass',
    'emberhand',
    'There is scorching all up your cuffs, and it stops, look, in a dead straight line. That is a person who tells it where to stop. I have got fellows who have been at it for thirty years and have no eyebrows.',
  ),
  onPath(
    'npc.vintor',
    'reader_of_walls',
    'You have been at the old marks. I can tell, you have got the squint. So do I. I am told that I look at people as if I was trying to get the date off them.',
  ),
  onPath(
    'npc.nan',
    'often_buried',
    'They brought you up again, did they? That is what I like to hear. It is not the going down, love, any fool can go down. Have some stew. I have put a bit of meat by for you. I do, now.',
  ),
  onPath(
    'npc.bryn',
    'beast_warden',
    'All of them have come over to the rail. All of them! They do not do that for me, and I have got the oats. Well, go on. Say hello. They will only sulk.',
  ),
  onPath(
    'npc.bryn',
    'friend_of_strays',
    'There is a thing that goes about at night up here, and it has never let anyone near it, and it has started leaving you alone. Did you feed it? You did. I can see it all over your face. I have been trying for six years.',
  ),
  onPath(
    'npc.hogg',
    'wild_eater',
    'You do not have to eat that. It fell on the floor. I have got a kitchen. It is right there. Oh, you have eaten it. Was it all right?',
  ),
  onPath(
    'npc.marta',
    'fair_dealer',
    'You have sold me sixty things, and you have never once told me what they were worth. You let the scale say. I have not got many friends. I thought that I would mention it.',
  ),
  onPath(
    'npc.marta',
    'merchant_prince',
    'I had to send out for more coin. I have never had to send out for more coin. I had to ask where you send.',
  ),
  onPath(
    'npc.jory',
    'first_in',
    'You have been right to the end of more tunnels than there are on my map, and I have got a LOT of maps. Would you tell me about one? It does not matter which. Start from the door.',
  ),
  onLife(
    'npc.greta',
    'own_way',
    OWN_WAY('ironvale'),
    'I sent somebody to ask what it was that you do here, for the book. They came back, and said, as far as I can tell, whatever they like. And it has done this town no end of good. So that is what I have put.',
  ),
  onLife(
    'npc.sulla',
    'house',
    [{ house: true }],
    'I hear that you have got a place of your own. Good. Everybody ought to have a door that they can shut. Now you want a bath to go with it. No? Then you shall have to keep on coming here.',
  ),
];
