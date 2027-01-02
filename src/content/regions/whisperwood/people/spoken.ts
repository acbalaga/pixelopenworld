import { OWN_WAY, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  onPath(
    'npc.thessaly',
    'regular',
    'I keep a book of people who come here and stay. You do not stay. But you do keep coming back, so I have had to start another book.',
  ),
  onPath(
    'npc.sorrel',
    'forager',
    'You walked past the caps on that log. You saw them, and you left them for tomorrow. I have been waiting ten years for somebody to do that in front of me.',
  ),
  onPath(
    'npc.sorrel',
    'wild_eater',
    'You did not even wash it. I was going to tell you which ones to wash. Never mind. You have got the right idea. Most of it is only mud.',
  ),
  onPath(
    'npc.ysolde',
    'beast_warden',
    'I have been doing this since somebody handed me a bucket, and they come to you quicker. I watched from the rail. I was not jealous. I was a bit jealous. The cloak is on that hook, if you are ever cold.',
  ),
  onPath(
    'npc.ysolde',
    'mossfriend',
    'The Mosslings let you by. They do not do that for the cloak. I have asked the others how you did it, and the youngest one said: perhaps they just like being with somebody. I have been thinking about it all day.',
  ),
  onPath(
    'npc.hob',
    'duelist',
    'Put a bow in that hand some time. I do not say that to everyone with a sword. You look where you are going to hit before you hit it. That is all a bow is.',
  ),
  onPath(
    'npc.greythorn',
    'royal_surveyor',
    'I found a place on your map that is not on mine. I went out to see. I stood in it. Thirty years I have walked around that place, thinking that it was a puddle.',
  ),
  onPath(
    'npc.greythorn',
    'fogwalker',
    'You came through it in the thick, and you did not hurry. I heard you go past. I was lost at the time. I would be grateful if that went no further.',
  ),
  onPath(
    'npc.nightjar',
    'shadow',
    'I did not see you come in. I want you to know how long it is since I said that to anybody. Sit there, where I can look at you. Where did you go? Oh, very good.',
  ),
  onPath(
    'npc.nightjar',
    'every_door',
    'You tried the handle on your way past. You did not even want to go in. I do it as well. One day one of them is going to open, and then we will both be very embarrassed.',
  ),
  onPath(
    'npc.ondine',
    'reader_of_walls',
    'There is a line on the north stone that I have read one way all my life, and my mother read it another way. What do you make of it? I will not say which is which. Take your time.',
  ),
  onPath(
    'npc.liss',
    'often_buried',
    'Again? Sit. Show me. You are the only person I know who comes in with a different one every time. I have given you your own shelf.',
  ),
  onPath(
    'npc.liss',
    'pacifist',
    'I have been through your bag, for the salve, and there is nothing in there to hurt anybody with. In this wood! I am not going to ask how you do it. I am only going to tell people that it can be done.',
  ),
  onPath(
    'npc.wick',
    'lamplighter',
    'That is fifty, by my count. I have seen them from the top of the hill, going off through the trees where nobody has asked for one. Seventy two in the town, and then yours. I have started to walk home the long way.',
  ),
  onPath(
    'npc.kestrel',
    'stormchaser',
    'You like it too. Do not pretend. Everyone else goes in and shuts the door, and there you are out in the middle of it with your face turned up. I saw you from the pine. I was up the pine.',
  ),
  onPath(
    'npc.kestrel',
    'cragfoot',
    'You did not use the steps. There are steps. I have never met anybody else who did not use the steps.',
  ),
  onPath(
    'npc.tansy',
    'busker',
    'They asked for you last night. By name, and then by humming. I did the second verse, and a man said, it is very nice, but it is not the same. I gave him soup.',
  ),
  onPath(
    'npc.fidget',
    'clean_bench',
    'I turned your one over to find what was wrong with it. There is ALWAYS something wrong with it! I looked for an hour! It is the most annoying thing that I have ever seen, and may I keep it?',
  ),
  onPath(
    'npc.corran',
    'deep_roots',
    'You have got earth under your nails, and you do not notice it any more. That is how you tell. People who are only visiting always go and wash.',
  ),
  onLife(
    'npc.osric',
    'own_way',
    OWN_WAY('whisperwood'),
    'You have never once asked me for a job. You come in, you sell me something good, you look at the shelf, and you go off into the trees looking pleased. I have wondered if you know something. I have started to take Thursdays off.',
  ),
  onLife(
    'npc.wynn',
    'house',
    [{ house: true }],
    'You have a house. You smell of a house. Wood smoke, and your own soap. I am so glad. Have you got curtains? You do not have to have curtains. I only wondered.',
  ),
];
