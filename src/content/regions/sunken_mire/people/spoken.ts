import { OWN_WAY, heardLast, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heardLast(
    'npc.crake',
    'planks_end',
    'It had better be hot.',
    'Eight planks. I heard you putting them in. I counted. The third one squeaks.',
    'A chair. What would I want with a chair? No. You can tell Col that I said no.',
    'Is there any more of this?',
  ),
  onPath(
    'npc.hettie',
    'lamplighter',
    'Somebody has been hanging lanterns out on the bad stretch. I thought it was lights, and I went in and shut the door. Then I thought, no, that one has been put up with a proper knot.',
  ),
  onPath(
    'npc.silas',
    'still_room',
    "You let it stand overnight. I can see it from here, there is no haze. I have had four apprentices. I have been trying to teach them 'overnight'.",
  ),
  onPath(
    'npc.lisbet',
    'shadow',
    'You are good. You are. I will tell you the one thing that you do wrong. You smile, when it works. I can hear it.',
  ),
  onPath(
    'npc.bede',
    'open_hand',
    'There is a blanket on every bed in there, and I did not buy them, and nobody will tell me who did. They all looked at the ceiling. Then one of them looked at you. Thank you.',
  ),
  onPath(
    'npc.nerys',
    'strong_stroke',
    'You swam it? Through the weed? In that? I have got a punt. I have got two punts. You only had to shout.',
  ),
  onPath(
    'npc.posy',
    'forager',
    'You have got a basket, and it is half empty, and you are smiling. Everyone I send out comes back with it full and looks miserable. You left the rest to grow. Oh, I could hug you.',
  ),
  onPath(
    'npc.roz',
    'patient_line',
    'I told a fellow yesterday about the one you caught. In my version it talked. He said, did it really, and I looked him in the eye, and I thought, I do not actually know. Did it?',
  ),
  onPath(
    'npc.petra',
    'hard_bargainer',
    'You had it off them under the going rate, and they went away thinking that they had robbed you. I was behind the eels. I saw the whole thing. I nearly clapped.',
  ),
  onPath(
    'npc.ivo',
    'big_voice',
    'I have shut the window, so that they have to come in to hear it. I have never once been able to shut that window. It was warped. I leaned on it. That is what you have done to my business.',
  ),
  onPath(
    'npc.gil',
    'anvil_hand',
    'You keep your fire the way I keep mine. A bit low, and nobody can tell you why. I did not say anything the first time. I went home and told the kettle.',
  ),
  onPath(
    'npc.morwen',
    'pacifist',
    'You have walked right through there and not one of them got up. I keep them quiet. It is my whole trade. You only said excuse me.',
  ),
  onPath(
    'npc.agnes',
    'beast_warden',
    'The ox moved over. He has got the one dry patch in the whole yard, and he looked at you, and he got up, and he moved over.',
  ),
  onLife(
    'npc.hettie',
    'own_way',
    OWN_WAY('sunken_mire'),
    "I keep a list of who owes me a plank, and who has done what for the village. You are not on either one. But everybody knows you, and nobody has a bad word. I have had to start a third list. It has only got you on it, and it is called 'others'.",
  ),
];
