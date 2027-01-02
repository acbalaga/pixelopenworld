import { OWN_WAY, heard, heardLast, onLife, onPath, type SpokenLine } from '../../../people/spoken';

/** What this land's people say once, unasked (`people/spoken.ts`). Text only. No em dashes. */
export const SPOKEN: readonly SpokenLine[] = [
  heard(
    'npc.aldous',
    'cr_fire_table',
    'A supper. I could not possibly. Who would be on the gate?',
    'Is there an order of events? In writing? Somebody has gone to the trouble of an order of events?',
    'Then it is an official engagement. I shall attend. Dusk, less ten minutes. I shall have to see about these buttons.',
  ),
  heard(
    'npc.hester',
    'cr_fire_table',
    'By the forge? Over on the land? Oh, and I have nothing to wear that does not blow about.',
    'Yes, dear. Tell her yes, and tell her that I shall bring my own chair. I do not trust a chair that keeps still.',
  ),
  heard(
    'npc.ambrose',
    'cr_fire_table',
    'Tonight? With people?',
    'Yes. I said that too quickly. I have not had the practice.',
    'Would anybody mind if I only sat there? I am quite good at that.',
  ),
  heardLast(
    'npc.ambrose',
    'stone_rope',
    'That is good rope. That is the sort that does not mind. How far?',
    'As far as that? She never said. She only ever waves.',
    'I will do it in the one piece. It will take all night. Do not tell her that. I have got a bit of green ribbon somewhere.',
  ),
  onPath(
    'npc.maud',
    'bossbreaker',
    'I saw where it came down. That was all in one place. People who break big things generally make a mess. You took it down as if somebody had to walk past it afterwards.',
  ),
  onPath(
    'npc.aldous',
    'bulwark',
    'You came through the gate with your shield on the correct side. Nobody has ever done that. I have got a page for it. It was blank. It has got you on it.',
  ),
  onPath(
    'npc.aldous',
    'regular',
    "I have got it here in the book. 'Came in. Said good morning.' And again. And again. It is the best page. I read it over, on the quiet days. They are all quiet days.",
  ),
  onPath(
    'npc.hester',
    'cragfoot',
    'I saw you jump it! With your legs all up! I said to the pears, look at that. I used to jump it. I was a great jumper. You would not think so now, dear, but that is your mistake.',
  ),
  onPath(
    'npc.ambrose',
    'lone_road',
    'You slept under the old one, by the wall. I found the flat place in the grass. I did not touch it. I went round it on my way home. It was nice to have somebody to go round.',
  ),
  onPath(
    'npc.winifred',
    'road_cook',
    'They came through the gate warm. I always ask them, when did you last eat, and they said, just now, and they said, with you. All of them! I did not know what to do with myself. I had the ladle in my hand.',
  ),
  onPath(
    'npc.winifred',
    'pacifist',
    'I asked how many of you there were, and you said one. And I asked how many you had left behind you on the road, and you said, all of them, and they were fine. I have had to go and stand outside.',
  ),
  onPath(
    'npc.roswell',
    'friend_of_strays',
    'You fed the one with the ear! She told me. Well. She came in with crumbs on. NOBODY feeds the one with the ear. She bites. Did she bite you? She did! She likes you!',
  ),
  onPath(
    'npc.roswell',
    'beast_warden',
    'They all stopped. Did you hear that? You came in, and every one of them stopped, and looked, and then they went on. They do not do that for me. I am only furniture. I am so PROUD of you.',
  ),
  onLife(
    'npc.winifred',
    'own_way',
    OWN_WAY('crown'),
    'Everybody who comes up here is on their way to do something. They tell me all about it. You just said that you thought you would have a look. Do you know, you are the first one who has ever sat down properly.',
  ),
];
