import type { DayPhase } from '../balance/time';

/**
 * Heart events (POW-M6-09, design/13 section 7): a short scene at 2 hearts and at 4 hearts for each
 * of the 16 people, 32 in all, and a third, the partner scene, at 5 hearts for the two people who may
 * become a partner. Each plays the next time the player talks to that person, in the phase it names,
 * after the hearts are reached. Text only, 4 to 8 lines of clear text, plain voices. Nothing here
 * explains the world's hidden layer (design/08, Delivery rules). No em dashes.
 */
export interface SceneDef {
  id: string;
  npc: string;
  /** Hearts at which it can play. */
  hearts: 2 | 4 | 5;
  /** The partner scene: only for a person flagged `partner`, and only while the player has none. */
  partner?: true;
  /** Plays only in these phases of the day, if named. */
  phases?: readonly DayPhase[];
  /** What the person says, one line at a time. */
  lines: readonly string[];
}

const list: SceneDef[] = [
  // Brin
  {
    id: 'scene.shopkeeper.2',
    npc: 'npc.shopkeeper',
    hearts: 2,
    phases: ['day', 'dusk'],
    lines: [
      'Come round the counter. Mind the crate.',
      'See that shelf? I stocked it with whatever I could not sell the first year.',
      'Now I keep a rule. Anything on that shelf, I would eat, wear or give to my sister.',
      'It took me a long time to learn that. Most of my mistakes were on that shelf.',
      'Anyway. You do not have to buy anything. I wanted someone to see it.',
    ],
  },
  {
    id: 'scene.shopkeeper.4',
    npc: 'npc.shopkeeper',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'Close the door a second. It is a quiet hour.',
      'My father kept this shop. He told me the secret to trade was to be a little bit poorer than you look.',
      'I thought that was a joke until I understood what he meant. You give a little, always, and people remember it.',
      'The coin comes back. Not always the same coin. Always from someone who remembered.',
      'So. Thank you for remembering. I mean the small things you brought, and the not-small ones.',
      'Tea? It is the cheap kind. I do not pretend otherwise with you.',
    ],
  },
  // Tobin
  {
    id: 'scene.smith.2',
    npc: 'npc.smith',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Stand there. Not there, there.',
      'You see the colour? That orange. Not yellow, not red.',
      'That is when it listens. Before, too hard. After, too soft.',
      'Took me ten years to see it. You saw it in one look. Hm.',
    ],
  },
  {
    id: 'scene.smith.4',
    npc: 'npc.smith',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'Sit. I do not say that often.',
      'My first blade broke on the first swing. A farmer brought it back, in two pieces.',
      'I wanted to hide. He said: make me another. So I did. It was worse.',
      'I made forty more. The forty-first is still in his barn. He has never needed it.',
      'That is the whole craft. Make another, and another, until one stays whole.',
      'I tell you because you have been making another. Keep on.',
    ],
  },
  // Mara
  {
    id: 'scene.outfitter.2',
    npc: 'npc.outfitter',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Hold out your arm. Just there.',
      'You stand with your weight on the left. I would cut the sleeve a hair longer on that side.',
      'Do not worry. It is the sort of thing I notice.',
      'I notice all of you, a little. It is a habit, not a judgement.',
    ],
  },
  {
    id: 'scene.outfitter.4',
    npc: 'npc.outfitter',
    hearts: 4,
    phases: ['dusk', 'day'],
    lines: [
      'I have been saving this. Look.',
      'It is a coat I made years ago. For a customer who never came back for it.',
      'I kept it for a long while, hoping. Then I stopped hoping, and it stayed.',
      'I think it was waiting for someone who would actually wear it.',
      'It fits you. I did not measure. It simply does.',
      'Take it as a loan, if a gift is too much. I will stop asking for it back at some point.',
    ],
  },
  // Ilse
  {
    id: 'scene.herbalist.2',
    npc: 'npc.herbalist',
    hearts: 2,
    phases: ['dawn', 'day'],
    lines: [
      'Would you smell this? Not the leaf. Crush it gently.',
      'There. That is dewmint at its best. By midday it has already begun to fade.',
      'I come out before the light to catch it. People think I am odd.',
      'It is the best hour. I wanted to share it with someone who would not laugh.',
    ],
  },
  {
    id: 'scene.herbalist.4',
    npc: 'npc.herbalist',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'I was afraid to ask. I will anyway.',
      'When I first opened the shop, I made a tonic that made a child sick. Nothing serious. A day in bed.',
      'I closed for a week. I read every book I owned, twice.',
      'Now I label everything and I weigh twice. I still wake up some nights thinking of it.',
      'You are the first person I have told. It did not feel as heavy, saying it.',
      'Thank you for listening. And for not saying it was fine.',
    ],
  },
  // Hesper
  {
    id: 'scene.cook.2',
    npc: 'npc.cook',
    hearts: 2,
    phases: ['dusk', 'night'],
    lines: [
      'Come into the kitchen, love. Not to help. To taste.',
      'Here. A bit more salt, or not?',
      'I have cooked for this inn since I was fifteen. I still ask someone, every time.',
      'It is not that I cannot taste it. I like hearing someone say it is right.',
    ],
  },
  {
    id: 'scene.cook.4',
    npc: 'npc.cook',
    hearts: 4,
    phases: ['dusk', 'night'],
    lines: [
      'Sit by the fire. The room will empty soon.',
      'My mother ran this kitchen. She never wrote a recipe down in her life.',
      'When she was gone, I stood here and could not remember how she made the broth.',
      'It took me a year of trying. Every bowl was nearly right and not quite.',
      'Then one night a traveller said, this tastes like my grandmother. And I knew it was close enough.',
      'It was never going to be hers. It is mine now. That is the better thing.',
      'Thank you for sitting. Eat. Please.',
    ],
  },
  // Orla
  {
    id: 'scene.guard.2',
    npc: 'npc.guard',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Stand at ease. You can look at the gate.',
      'See the notch on the left post? A cart took it, years back.',
      'I keep it. It reminds me that most trouble comes through the gate in the shape of a mistake.',
      'Not a monster. A cart. A child. A tired mule.',
      'That is the duty. Most of it is patience.',
    ],
  },
  {
    id: 'scene.guard.4',
    npc: 'npc.guard',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'Walk the wall with me. We will not be overheard.',
      'When I took this post I thought it would be fighting. It is mostly standing.',
      'There was a night I stood here and nothing came. Nothing at all. The whole night.',
      'I understood then that nothing happening is the job done right.',
      'You see the weight of it, I think. You step carefully on the road.',
      'I sleep better knowing you walk it. That is all I wanted to say.',
    ],
  },
  // Wren
  {
    id: 'scene.scholar.2',
    npc: 'npc.scholar',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Do not move the stack. It looks like disorder. It is not.',
      'This pile is spells I have not yet understood. That one, spells I understood wrongly.',
      'The wobbly one in the middle is my notes. I have not understood those, either.',
      'It is a very honest filing system. I recommend it.',
    ],
  },
  {
    id: 'scene.scholar.4',
    npc: 'npc.scholar',
    hearts: 4,
    phases: ['dusk', 'night'],
    lines: [
      'Light the second lamp, would you? I find I want company in the good light.',
      'I used to think a scholar was someone who knew things.',
      'Now I think a scholar is someone who is willing to be wrong in a more interesting way each year.',
      'You come in with questions that I cannot answer, and I am grateful for every one.',
      'The books never tell me when to stop. You do. Thank you for that.',
      'Now. Where were we? Ah. Yes. A very small mistake, on page nine.',
    ],
  },
  // Pilgrim
  {
    id: 'scene.pilgrim.2',
    npc: 'npc.pilgrim',
    hearts: 2,
    phases: ['day', 'dusk'],
    lines: [
      'ok random question',
      'do you ever just stand in the square and watch everyone go by',
      'i do it every day. i think i like it more than the actual stuff',
      'anyway thanks for stopping to talk. most people just run past',
    ],
  },
  {
    id: 'scene.pilgrim.4',
    npc: 'npc.pilgrim',
    hearts: 4,
    phases: ['dusk', 'night'],
    lines: [
      'come to the chapel steps, it is nice there at this hour',
      'i have a spot where the light comes through just right',
      'i keep thinking i should be somewhere. doing something',
      'but sitting here with you it feels fine to just be here',
      'ok that was soppy. forget i said it',
      'actually do not forget it. i meant it',
    ],
  },
  // Pell
  {
    id: 'scene.carpenter.2',
    npc: 'npc.carpenter',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Put your hand on this. Flat.',
      'Feel the grain? It runs one way. If you cut across it, it fights you.',
      'Most people never feel it. They push and wonder why it splits.',
      'I think that is the whole trade. Feel which way the wood wants to go, and go with it.',
    ],
  },
  {
    id: 'scene.carpenter.4',
    npc: 'npc.carpenter',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'I want to show you something I do not show customers.',
      'It is a chair. The first I made, at twelve. Look at the legs.',
      'They are uneven. I could not fix it, and I did not throw it out.',
      'Every chair I have made since sits on that one. It taught me what level is.',
      'You are the sort who keeps the uneven thing and learns from it. I thought you would understand.',
      'Sit in it, if you like. It still holds.',
    ],
  },
  // Juniper
  {
    id: 'scene.tinker.2',
    npc: 'npc.tinker',
    hearts: 2,
    phases: ['day', 'dusk'],
    lines: [
      'Quick, hold this. No, the other end.',
      'There. Now press. Not that hard, you will bend it.',
      'It does nothing. It never has. I built it on a bad day.',
      'But look how it spins! A thing does not have to be useful to be good.',
    ],
  },
  {
    id: 'scene.tinker.4',
    npc: 'npc.tinker',
    hearts: 4,
    phases: ['dusk', 'night'],
    lines: [
      'Close the shed door, will you? I am about to be serious, which is rare.',
      'I break things. On purpose, on accident, either way.',
      'People think a tinker fixes. Mostly a tinker breaks, and learns, and puts it back together better.',
      'It took me years to be fine with breaking. I used to feel it was a failure.',
      'You break things too, I have seen. Gear, mostly. And you come back, and you try again.',
      'That is not failure. That is the whole trade. I am glad you know it.',
    ],
  },
  // Aldo
  {
    id: 'scene.miller.2',
    npc: 'npc.miller',
    hearts: 2,
    phases: ['dawn', 'day'],
    lines: [
      'Come and hear the wheel. Close your eyes.',
      'There. That slow one, then the quick one, then the slow one. It has a tune.',
      'I have hummed along with it for thirty years.',
      'I am not sure which of us leads. I like it that way.',
    ],
  },
  {
    id: 'scene.miller.4',
    npc: 'npc.miller',
    hearts: 4,
    phases: ['day', 'dusk'],
    lines: [
      'Sit on the sacks. They are softer than they look.',
      'When I was young, I wanted to leave Millbrook. See the coast, the big towns.',
      'I stayed, because of the wheel, and then because of the people who brought their grain.',
      'It is a small place. I thought that meant a small life.',
      'It does not. It means I know whose bread I have helped make for thirty years.',
      'You came from elsewhere, and you stopped. That is a kindness to a place like this.',
    ],
  },
  // Tamsin
  {
    id: 'scene.farmer.2',
    npc: 'npc.farmer',
    hearts: 2,
    phases: ['day', 'dawn'],
    lines: [
      'Oh good, you are here. Come and see the barley!',
      'It is nearly the height of my chin. Last year it was only my shoulder.',
      'Dad says it is the weather. I say it is that I talk to it.',
      'Do not tell him I said that. He thinks I am sensible.',
    ],
  },
  {
    id: 'scene.farmer.4',
    npc: 'npc.farmer',
    hearts: 4,
    phases: ['dusk', 'day'],
    lines: [
      'Sit on the fence. It will hold.',
      'I used to want to be a runner. Properly. Races, a ribbon, the whole thing.',
      'Then Dad needed help, and the barley needed me, and I stopped running to the road.',
      'I still run in the field when no one is looking. You saw. You did not say anything.',
      'It means a lot, that you did not tease. I would have hidden, if you had.',
      'Race you to the gate? Not now. One day, when the barley is in.',
    ],
  },
  // Nessa
  {
    id: 'scene.fisher.2',
    npc: 'npc.fisher',
    hearts: 2,
    phases: ['dawn', 'day'],
    lines: [
      'Sit down. Slowly.',
      'Do you hear that? Nothing. That is the water being patient.',
      'It took me years to be as patient as the water.',
      'I am not there yet. But you are sitting very well.',
    ],
  },
  {
    id: 'scene.fisher.4',
    npc: 'npc.fisher',
    hearts: 4,
    phases: ['dusk', 'dawn'],
    lines: [
      'I rarely say this. I will say it quickly.',
      'I used to fish with someone. They moved away, to somewhere with bigger boats.',
      'I kept the second stool at the end of the jetty. For a long while no one sat on it.',
      'You sit on it now. I noticed the first day. I did not say.',
      'It is good to share a quiet with someone. That is all I wanted to tell you.',
    ],
  },
  // Garrick
  {
    id: 'scene.foreman.2',
    npc: 'npc.foreman',
    hearts: 2,
    phases: ['day'],
    lines: [
      'You. Come here. Look at the wall.',
      'See the lines in the stone, going down at a slant? That is a seam.',
      'Follow it, and you follow the good rock. Ignore it and you waste the day.',
      'Most of my crew learn it in a year. You took a morning. I will say no more.',
    ],
  },
  {
    id: 'scene.foreman.4',
    npc: 'npc.foreman',
    hearts: 4,
    phases: ['dusk', 'day'],
    lines: [
      'Sit by the tent. I have the kettle on.',
      'There was a day the lip gave way, years back. I was not hurt. Others were, a little.',
      'I stopped work for a month. The owner was furious. I did not care.',
      'Since then, every wall is checked by hand, every morning, even when it costs the day.',
      'You check the wall too. I have watched. It is the right habit.',
      'I trust the people who do. That is why you are here at my fire.',
    ],
  },
  // Old Fen
  {
    id: 'scene.hermit.2',
    npc: 'npc.hermit',
    hearts: 2,
    phases: ['day', 'dusk'],
    lines: [
      'Hush. Listen.',
      'The wind is in the east. It has been for three days.',
      'It brings the smell of the sea, if you stand just so.',
      'I have never seen the sea. I can smell it from here. Strange, is it not?',
    ],
  },
  {
    id: 'scene.hermit.4',
    npc: 'npc.hermit',
    hearts: 4,
    phases: ['dusk', 'night'],
    lines: [
      'Sit. The well keeps the heat a while after dusk.',
      'I came up here to be away from people. That was the plan.',
      'And then people came anyway, a few, now and then. Strange ones. Kind ones.',
      'I find I do not mind. I find I wait for the sound of boots on the path.',
      'You walk the way someone does who is not in a hurry. It is good company.',
      'Stay a while. Say nothing. We will both be better for it.',
    ],
  },
  // Edda
  {
    id: 'scene.reeve.2',
    npc: 'npc.reeve',
    hearts: 2,
    phases: ['day'],
    lines: [
      'Come up to the tower, if you like the stairs.',
      'From here, you see the whole town. The square, the market, the gate.',
      'I like to count the chimneys at dawn. If I count them all, the town has slept well.',
      'It is a silly habit. I do it every morning.',
      'Thank you for climbing up. Most of them send word instead.',
    ],
  },
  {
    id: 'scene.reeve.4',
    npc: 'npc.reeve',
    hearts: 4,
    phases: ['dusk', 'day'],
    lines: [
      'Sit, please. I have kept this a while.',
      'When I was made reeve, they told me it would be ceremony and paper.',
      'It was neither. It was a thousand small kindnesses, and the occasional sharp word.',
      'Some days I wonder if I am any good at it. Tonight is one of those days.',
      'You came by. You asked how I was. No one asks how the reeve is.',
      'I will remember that, long after the paper is forgotten.',
    ],
  },
  // Partner scenes (5 hearts). Only for people flagged `partner`.
  {
    id: 'scene.carpenter.5',
    npc: 'npc.carpenter',
    hearts: 5,
    partner: true,
    phases: ['day', 'dusk'],
    lines: [
      'I have made you something. Do not look at it yet.',
      'It is a small thing. A stool. For the corner of a house that is not mine.',
      'I have been thinking, these last weeks, about what a home needs.',
      'A good chair. A warm room. Someone to say the roof is fine and mean it.',
      'If you ever build one of your own, and you wanted someone to share it, I would like to be asked.',
      'No hurry. I will be at the bench, whatever you say. It is all warm either way.',
    ],
  },
  {
    id: 'scene.tinker.5',
    npc: 'npc.tinker',
    hearts: 5,
    partner: true,
    phases: ['dusk', 'night'],
    lines: [
      'Sit down. I made you something. It has a bug. I like it.',
      'It is a little music box. It plays the wrong tune on purpose.',
      'I have been thinking about a home. Mine is a shed with a kettle and a hundred half things.',
      'It would be nice to have a place that was quiet and a bit mad, with someone else in it.',
      'If you had a house, and wanted a tinker in it, I would like to be asked.',
      'No hurry. The shed is warm. So am I, in my own way.',
    ],
  },
];

export const SCENES: Readonly<Record<string, SceneDef>> = Object.fromEntries(
  list.map((s) => [s.id, s]),
);

export const SCENE_LIST: readonly SceneDef[] = list;
