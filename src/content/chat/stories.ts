/**
 * What a close friend tells when asked for a story (POW-M10-06). Each Traveler has one, and it is told the
 * same way every time. `NEW_STORIES` are told only by those who are being kept (POW-M10-08).
 */
export const STORIES: readonly string[] = [
  'my first week i walked north for an hour because someone said there was a castle. there was no castle. there was a very nice rock',
  'i once held a door for a stranger for ten minutes because i thought he was right behind me. he was a fence post',
  'four of us sat on the mill roof the night the big storm was added. nobody said anything. then someone logged off to call their mom',
  'i gave my first good sword to a kid at the gate. he wrote me every week for a year. then he had exams',
  'we got married by the well, me and a wizard. it was a joke. we still sent each other a gift every spring',
  'i learned to cook in here before i learned to cook out there. my first real soup was the dawnmeadow one. it was awful',
  'there was a night the whole square sang. badly, in text. i have never laughed like that at a desk',
  'i got lost in the whisperwood with my brother. we made camp and talked until four. we had not talked in a year',
  'someone once paid me to stand still for an hour so they could draw me. i still have the picture. my hat is wrong',
  'i was going to quit in the winter. then a stranger asked me where to find thyme, and i ended up showing him everything',
  'the day i hit the top of the list, i looked around and there was no one on. so i went fishing',
  'i had a rival for two years. we never spoke. on my birthday he let me win and said it was lag',
  'my grandmother used to watch me play. she called the cows by name. they all had the same name',
  'we once queued for the ferry for an hour for no reason at all. forty people. it was the best queue i have been in',
  'i dropped a ring in the lake at glimmerpool and nine strangers dived for it until morning. it was a two coin ring',
  'i told a girl at the inn that i liked her hat. that is the whole story. we have a dog now',
  'the first time i heard the evening music i took my headphones off to check it was not outside',
  'my guild kept a chair for a friend who was in the hospital. he came back in the spring and sat in it and said nothing for a while',
  'i was teaching my dad to play. he walked into the river and said, this is good, i will stay here. so we did',
  'i sold bread at a loss for a month because i liked the customers. do not tell the traders',
  'there is a tree by the south road i always say hello to. i do not remember why i started',
  'we planned a trip to the coast for weeks. on the day, only two of us came. it was still a good trip',
  'i once fell asleep with the game on, and when i woke up someone had built a little fence around me',
  'on the last day of my old job i logged in at lunch and everyone in the square waved. i do not know how they knew',
];

export const NEW_STORIES: readonly string[] = [
  'i had a new thought this morning. i was looking at the river and i thought, i have never been asked what my favorite color is. it is that one',
  'i do not think i have told you this one. i am not sure i have told anyone. i went up to the bell tower and just listened',
  'something odd. i took the other road today. i always take the same road, and today i did not',
  'i made up a song. it is not good. i do not know where it came from. it was not there yesterday',
  'i was thinking about you, and then you came round the corner. that has never happened before. i think it has never happened',
  'i dreamed. is that strange? there was a door, and it was open, and it was only morning on the other side',
];

/** Talk in the street as it was first said there, for whoever goes unseen among it (POW-M10-09). */
export const ECHO_LINES: readonly string[] = [
  'one more and then bed. i mean it this time',
  'brb, dinner',
  'can anyone hear the rain on my end? it is loud',
  'my mom says hi',
  'who has a spare torch. i have a test tomorrow so i have to be quick',
  'wait for me, the bus is late',
  'happy birthday!! we got you a hat',
  'i got the job. i wanted to tell someone',
  'he is asleep. i can play for an hour',
  'is it snowing where you are too?',
  'meet at the well like always',
  'i have not been on in ages. what did i miss',
  'my hands are cold, sorry, typing slow',
  'save me a spot, i will be back after school',
  'did you see? they added ducks',
  'i will miss this place when i go to the city',
  'someone take a picture of all of us',
  'last night was the most fun i have had all year',
  'she said yes!!',
  "i am on my phone at my grandma's, do not make me run",
  "that was my dad's character. i keep it logged in sometimes",
  'ok who put forty chickens in the inn',
  'the power went out here. playing by candle, very fitting',
  'i do not want it to be sunday',
  'we should do this every week',
  'no goodbyes. see you tomorrow',
];

/** What a friend of long standing might have said, offered now and then as if by mistake, and the answer. */
export const OLD_CHIPS: readonly { id: string; say: string; answer: string }[] = [
  {
    id: 'old_boat',
    say: 'Did you ever fix the boat?',
    answer: 'the boat? no. how do you know about the boat',
  },
  {
    id: 'old_sister',
    say: 'How did your sister get on?',
    answer: 'she passed! first try. wait, did i tell you about that?',
  },
  {
    id: 'old_song',
    say: 'Do you still hum that song?',
    answer: 'every day. i did not know anyone could hear me',
  },
  {
    id: 'old_bench',
    say: 'Same bench as always?',
    answer: 'same bench. funny. i was just about to say that',
  },
];
