import { OWN_WAY, heardLast, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heardLast(
    'npc.yrsa',
    'flame_ask',
    "This side. That is my good ear. Porridge! Is this Ursel's? No. It has got some taste in it. Then it was you.",
    'Another fire? Well, of course there is. There is one right up on the top. I ring to it every night. It has never once gone out.',
    'I thought that everybody knew. Nobody ever asked me. People do not, you know. They only ask me what time it is.',
  ),
  heardLast(
    'npc.oswin',
    'road_pass',
    'Ah. Above the pass. With the roof on?',
    'I was nine. There was a storm, and there was a lamp in the window. I have never known who lit it.',
    'Would you sit here for a minute? You need not say anything. I am going to go up there tonight, and light it.',
  ),
  onPath(
    'npc.ursel',
    'hearth_cook',
    'I had yours, and I had ours, and I have told the kitchen that there was a vote. There was not a vote. It was only me. I voted twice.',
  ),
  onPath(
    'npc.eirik',
    'lone_road',
    'Twenty nights out, and you did not think to mention it. I had it from a shepherd. I am not going to tell you to be careful. I am only going to fill up your flask.',
  ),
  onPath(
    'npc.eirik',
    'wayfinder',
    'Every stone in every land, they tell me. There are guides who have been at it all their lives and have never left this mountain. I am one of them. What is the sea like?',
  ),
  onPath(
    'npc.sunniva',
    'cragfoot',
    'You took the left side? Nobody takes the left side! I took it ONCE and I told EVERYBODY! You did not even say! What is wrong with you? Show me!',
  ),
  onPath(
    'npc.sunniva',
    'downhill',
    'It is you! Somebody has beaten my time on the long run, and the track went right through the middle of the soft bit, and I said: no, whoever that is, they are mad, and I want to meet them.',
  ),
  onPath(
    'npc.bram',
    'challenger',
    'They come up to me and say, have you fought them? And I say, no. And they say, why not? And I say, have you seen the sun come up over the yard? It is lovely. I should like to go on seeing it.',
  ),
  onPath(
    'npc.kasper',
    'untouched',
    'I have watched you, and I cannot see how you do it. I told Bram that I could. I have been up for two nights. Please, just tell me which foot.',
  ),
  onPath(
    'npc.ingrid',
    'spellblade',
    'You do it on the same breath. The word, and then the cut. I thought that it was two people. I came round the corner to tell them to take turns.',
  ),
  onPath(
    'npc.oswin',
    'pacifist',
    'I have sat on a cushion for thirty years, trying to do no harm. You have walked across eight lands, and you did it on the way to somewhere. May I ask you what you think about? Is it soup?',
  ),
  onPath(
    'npc.yrsa',
    'busker',
    'You were singing on the stair. I could not hear it. I felt it in the rail. It was in three, and it was a happy one. I have been ringing in three all day. Nobody has noticed.',
  ),
  onPath(
    'npc.nils',
    'royal_surveyor',
    "I have got a map here with a white bit on it, and I have got yours, and yours has not got a white bit. I have held them up to the window, one on top of the other. I may have said a word. It was 'oh'.",
  ),
  onPath(
    'npc.dorte',
    'beast_warden',
    'They have told each other about you. I do not know how. I got a new ewe from over the pass last week, she had never set eyes on you, and she looked up when you came round the barn.',
  ),
  onPath(
    'npc.magnus',
    'road_cook',
    'People come over the pass, and I say sit, eat, and they say, we had something on the way. And they look so HAPPY. I want to know what it was. I want to know what was in it!',
  ),
  onPath(
    'npc.astrid',
    'clean_bench',
    'I have one student who cries when he sees your work, and one who throws things. I think that the one who throws things has got a future.',
  ),
  onPath(
    'npc.signe',
    'haggler',
    'No. No, I have got a cold. I cannot possibly haggle today. I would lose, and I would not even enjoy it. Come back on Friday. I will rest.',
  ),
  onPath(
    'npc.jonas',
    'clean_bench',
    'I took the back off it. I know that you said not to. It was finished behind. It was finished where nobody would EVER have looked. I have been sitting here with it. Hello.',
  ),
  onLife(
    'npc.ursel',
    'own_way',
    OWN_WAY('frostspine'),
    'People climb all this way to ask what it is that they ought to do. You have never asked me. You came up, and looked at the view, and mended something, and sold us some fish. I have been using you as an example.',
  ),
];
