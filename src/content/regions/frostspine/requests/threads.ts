import { FS_REQUEST_FLAGS, FS_SITES } from '../../../pois/frostspineRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { bout, deliver, flag, KNOWN_HIGHHEARTH, use } from './shared';

/**
 * Frostspine's quest lines (POW-M9-05 part B, regions/06-frostspine section 10): longer jobs of about
 * 45 minutes, told in stages. A stage is an authored request offered once the stage before it is
 * done; the last stage pays the most. The ledger counts the line, not its stages.
 *
 * The last stage of Nine Bells opens the Ninth Bell hall's inner court (`fixture.fs_inner_court_door`).
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */

type Stage = Omit<AuthoredRequest, 'thread' | 'giver'>;
const stages = (thread: string, giver: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    giver,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

const SECOND = 30;

/** The stage that opens the inner court. */
export const COURT_REQUEST = 'request.bells_last_three';

export const FS_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.new_flame',
    title: 'The Fire That Never Went Out',
    blurb: 'The Great Hearth is failing, and Ursel has told nobody but you.',
    giver: 'npc.ursel',
    stages: ['flame_coal', 'flame_ask', 'flame_carry'],
    estMinutes: 45,
  },
  {
    id: 'thread.first_up',
    title: 'First Up',
    blurb: 'Sunniva wants a way to the summit that anyone can use, camp by camp.',
    giver: 'npc.sunniva',
    stages: ['up_foot', 'up_over', 'up_top'],
    estMinutes: 45,
  },
  {
    id: 'thread.nine_bells',
    title: 'Nine Bells',
    blurb: 'Nine duels in the yard, each with a rule of its own. Bram rings for every one.',
    giver: 'npc.bram',
    stages: ['bells_first_three', 'bells_middle_three', 'bells_last_three'],
    estMinutes: 45,
  },
  {
    id: 'thread.names_under_snow',
    title: 'Names Under Snow',
    blurb: 'Nils wants to know who lived in the valley with the chimney.',
    giver: 'npc.nils',
    stages: ['names_doors', 'names_dorte', 'names_wall'],
    estMinutes: 45,
  },
  {
    id: 'thread.winter_road',
    title: 'The Winter Road',
    blurb: "The pilgrims' huts have stood empty for years. Eirik means to open them again.",
    giver: 'npc.eirik',
    stages: ['road_south', 'road_glacier', 'road_pass'],
    estMinutes: 45,
  },
];

export const FS_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.new_flame', 'npc.ursel', [
    {
      key: 'flame_coal',
      row: 't1',
      title: 'Fire: feed it',
      ask: 'I want to ask you something, and I want you to keep your face still while I do. The Great Hearth is going out. It is slow. Nobody has noticed, because they stand closer and think it is the winter. Bring me twelve lumps of blue coal. If it is only hungry, that will tell us.',
      ways: [
        {
          id: 'coal',
          label: 'Bring twelve blue coal for the hearth',
          steps: [deliver('item.blue_coal', 12, 'npc.ursel')],
        },
      ],
      reward: { coin: 330, renown: 1 },
      estMinutes: 12,
      requires: [KNOWN_HIGHHEARTH],
      talk: {
        offer: 'You keep looking at the fire.',
        remind: 'About the coal.',
        accepted: 'If anybody asks, it is for the laundry.',
        progress: 'Twelve lumps of blue coal.',
        report:
          'It burned them. It was no brighter. So it is not hungry. I had hoped so much that it was hungry.',
      },
    },
    {
      key: 'flame_ask',
      row: 't1',
      title: 'Fire: ask the ringer',
      ask: 'Yrsa sees this whole mountain every night, and she never says what she sees unless she is asked. Take her something hot, a bowl of my porridge if you can make it, and ask her if there is another fire. Any other fire. One that has been lit as long as ours.',
      ways: [
        {
          id: 'ask',
          label: "Bring Yrsa a bowl of monk's porridge, and ask her",
          steps: [deliver('item.monks_porridge', 1, 'npc.yrsa'), { kind: 'talk', npc: 'npc.yrsa' }],
        },
      ],
      reward: { coin: 260, renown: 1 },
      estMinutes: 10,
      talk: {
        offer: 'If it is not hungry, what is it?',
        remind: 'About Yrsa.',
        accepted: 'Speak on her left side.',
        progress: "A bowl of monk's porridge for Yrsa, and a question.",
        report:
          'On the summit? In all that wind? Then it is the same fire. Somebody must have carried it one way, once. So it can be carried the other.',
      },
    },
    {
      key: 'flame_carry',
      row: 't1',
      title: 'Fire: bring it down',
      ask: 'Go up to the top, take a flame from the fire there, and bring it home alive. Water will kill it, and so will a blizzard, and it will not go by any Waystone. You will have to walk it down like a child. There is a bowl in front of the hearth. I have cleaned it. I have cleaned it three times.',
      ways: [
        {
          id: 'carry',
          label: 'Carry the summit flame down to the Great Hearth',
          steps: [flag(FS_REQUEST_FLAGS.hearth)],
        },
      ],
      reward: { coin: 720, renown: 4 },
      estMinutes: 23,
      talk: {
        offer: 'Then I will carry it.',
        remind: 'About the flame.',
        accepted: 'Watch the sky before you start. If Yrsa rings, wait. It has waited this long.',
        progress: 'A flame from the summit, given to the bowl before the hearth.',
        report:
          'Look at it. No, look at THEM. They have all taken a step back, and not one of them knows why. We will never tell them, you and I. Thank you, my dear. Sit down before I start.',
      },
    },
  ]),
  ...stages('thread.first_up', 'npc.sunniva', [
    {
      key: 'up_foot',
      row: 't2',
      title: 'First Up: camp one',
      ask: "Everyone goes up my way, and my way is horrible! I made it up when I was nineteen and angry. There is a better one. Camps, and marks, and a place to sit down. Bring me two ice ropes, and then put the first mark in, at the foot of the Guides' Wall.",
      ways: [
        {
          id: 'one',
          label: "Bring two ice ropes, then mark the camp at the wall's foot",
          steps: [deliver('item.ice_rope', 2, 'npc.sunniva'), use(FS_SITES.camp1)],
        },
      ],
      reward: { coin: 260, renown: 1 },
      estMinutes: 12,
      requires: [KNOWN_HIGHHEARTH],
      talk: {
        offer: 'Is there an easier way to the top?',
        remind: 'About camp one.',
        accepted:
          'I will be right behind you with the tent. Well. Ahead of you. I will be ahead of you.',
        progress: "Two ice ropes for Sunniva, then a mark at the foot of the Guides' Wall.",
        report:
          'Camp one! It has a bench! I sat on it. I did not like it, but I can see that a person might.',
      },
    },
    {
      key: 'up_over',
      row: 't2',
      title: 'First Up: camp two',
      ask: 'Two is over the top of the wall, where the wind starts, and three is right below the last climb. Mark them both on the same day, by daylight. If you cannot do both in a day then they are too far apart, and I have got it wrong, and I want to know.',
      ways: [
        {
          id: 'two',
          label: 'Mark the second camp, then the third, by day',
          steps: [
            use(FS_SITES.camp2, 1, { phases: ['dawn', 'day'] }),
            use(FS_SITES.camp3, 1, { phases: ['dawn', 'day'] }),
          ],
        },
      ],
      reward: { coin: 320, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'Where does the second one go?',
        remind: 'About the next two camps.',
        accepted: 'Dress warm! Warmer than that. I can see your wrists.',
        progress: "A mark over the Guides' Wall, then one below the summit, by day.",
        report:
          'Both in a day? And you stopped to eat? I have never once stopped to eat. Write down what you had.',
      },
    },
    {
      key: 'up_top',
      row: 't2',
      title: 'First Up: the book',
      ask: 'There is a book on the summit. You sign it, that is how we know. Go up by the new way, all of it, and sign. I am not going to time you. I am going to sit here on this bench and not time you, and it may be the hardest thing I have ever done.',
      ways: [
        {
          id: 'sign',
          label: 'Sign the book on the summit',
          steps: [use(FS_SITES.top)],
        },
      ],
      reward: { coin: 520, renown: 3 },
      estMinutes: 18,
      talk: {
        offer: 'So who goes first?',
        remind: 'About the book.',
        accepted: 'Look at the view, will you? Somebody ought to. I never have.',
        progress: 'Your name in the book on the summit.',
        report:
          'You were gone for hours. HOURS. And you look so happy! I went up after you, by the camps. I sat down at every one. I saw a bird. It took me all day, and I have written it on the board, right at the top.',
      },
    },
  ]),
  ...stages('thread.nine_bells', 'npc.bram', [
    {
      key: 'bells_first_three',
      row: 't3',
      title: 'Bells: one to three',
      ask: 'Nine bells in the yard, and nine duels, and each one has a rule, because anybody can win when they may do as they like. The first bell: simply win. The second: win inside thirty seconds. The third: win with no techniques, only your hands and your sense. Off you go. I shall be ringing.',
      ways: [
        {
          id: 'three',
          label: 'Win three duels in the yard, each by its rule',
          steps: [bout(), bout({ withinTicks: 30 * SECOND }), bout({ noTechnique: true })],
        },
      ],
      reward: { coin: 260, renown: 2 },
      estMinutes: 14,
      requires: [KNOWN_HIGHHEARTH],
      talk: {
        offer: 'What are the bells for?',
        remind: 'About the first three bells.',
        accepted: 'Anyone standing in that yard will say yes. It is why they are standing in it.',
        progress: 'A duel won, one won inside thirty seconds, and one won with no techniques.',
        report:
          'Three bells, and you have only annoyed two people. Promising. Do not smile, you look like Kasper.',
      },
    },
    {
      key: 'bells_middle_three',
      row: 't3',
      title: 'Bells: four to six',
      ask: 'Now you may not choose what you hold. The fourth bell is for a blade, and nothing else may touch them. The fifth is for the spear, or the pike, Ingrid does not mind which. The sixth is for bare hands. If you do not know how, you will by the end. That is rather the point.',
      ways: [
        {
          id: 'arms',
          label: 'Win with a blade, with a polearm and with bare hands',
          steps: [
            bout({ only: { weapon: 'blades' } }),
            bout({ only: { weapon: 'polearms' } }),
            bout({ only: { weapon: 'unarmed' } }),
          ],
        },
      ],
      reward: { coin: 320, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'What is the fourth?',
        remind: 'About the middle three.',
        accepted: 'You will be bad at one of them. I have a small bet on which.',
        progress: 'One duel with a blade, one with a polearm, one with bare hands, in that order.',
        report:
          'I lost my bet. Ingrid is being quiet about it, which is worse than laughing. Six bells.',
      },
    },
    {
      key: 'bells_last_three',
      row: 't3',
      title: 'Bells: seven to nine',
      ask: 'The seventh: you may not roll. Stand there and mean it. The eighth: win after dark, when all you have is their feet. And the ninth, which has rung eleven times since I came here: win, and do not be touched. Not once. If you do it, there is a door I have been wanting to open.',
      ways: [
        {
          id: 'last',
          label: 'Win without rolling, then at night, then untouched',
          steps: [
            bout({ noDodge: true }),
            { kind: 'duel', count: 1, at: 'bell_court.yard', phases: ['dusk', 'night'] },
            bout({ untouched: true }),
          ],
        },
      ],
      reward: { coin: 620, renown: 4 },
      estMinutes: 16,
      talk: {
        offer: 'And the last three?',
        remind: 'About the last three bells.',
        accepted: 'Take your time over the ninth. I took four years.',
        progress: 'One duel without rolling, one after dark, and one without a touch on you.',
        report:
          'Twelve times. It has rung twelve times. Ingrid heard it from the ledges and came running with her boots undone. The inner court is through the hall, and it is yours to use. I am going to go and be old somewhere for five minutes. Well done.',
      },
    },
  ]),
  ...stages('thread.names_under_snow', 'npc.nils', [
    {
      key: 'names_doors',
      row: 't4',
      title: 'Names: four doors',
      ask: 'East of here there is a chimney standing up out of the snow with a whole village under it. Everybody knows that. Nobody knows who. I keep thinking that somebody must have written something down, and where do you write your name? Beside your door. Go in, and copy four of them for me.',
      ways: [
        {
          id: 'doors',
          label: 'Copy four names beside the doors of Undersnow',
          steps: [use(FS_SITES.doorName, 4)],
        },
      ],
      reward: { coin: 420, renown: 2 },
      estMinutes: 18,
      requires: [KNOWN_HIGHHEARTH],
      talk: {
        offer: 'Whose chimney is that, in the valley?',
        remind: 'About the names.',
        accepted: 'Light their hearths, if you can. It seems only polite.',
        progress: 'Four names, copied from beside the doors of Undersnow.',
        report:
          'A baker. A smith. Two families. Look, this one had children, there are marks on the doorpost for how tall. Give me a moment.',
      },
    },
    {
      key: 'names_dorte',
      row: 't4',
      title: 'Names: somebody knows',
      ask: "One of these names I have heard before, and I have worked out where. Dorte's dog is called it. Nobody makes up a name like that for a dog. Take her the page, and a slice of her own toast with it. She will not talk until her mouth is full. Ask her who it was.",
      ways: [
        {
          id: 'dorte',
          label: "Take Dorte the page and some herder's toast",
          steps: [
            deliver('item.name_page', 1, 'npc.dorte'),
            deliver('item.herders_toast', 1, 'npc.dorte'),
          ],
        },
      ],
      give: [{ item: 'item.name_page', qty: 1 }],
      reward: { coin: 260, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'What will you do with them?',
        remind: 'About Dorte.',
        accepted: 'Do not say that it is sad. She cannot bear that. Say that it is interesting.',
        progress: "The page of names for Dorte, and a slice of herder's toast.",
        report:
          "Her grandmother's sister. She had stayed behind that week with a sick ewe, and that is the only reason there is a Dorte. She told you all of it? She has never told anyone. It must have been the toast.",
      },
    },
    {
      key: 'names_wall',
      row: 't4',
      title: 'Names: on the wall',
      ask: 'There is a wall in the cloister where the abbey writes down everyone it remembers, and there is a gap in it. I always thought that the plaster was bad. It is just the right size. Here is the paint. I would like you to do it. You are the one who went in and read them.',
      ways: [
        {
          id: 'paint',
          label: 'Paint the four names on the cloister wall',
          steps: [use(FS_SITES.wall, 4, { takes: 'item.name_paint' })],
        },
      ],
      give: [{ item: 'item.name_paint', qty: 4 }],
      reward: { coin: 560, renown: 4 },
      estMinutes: 15,
      talk: {
        offer: 'Is there anywhere to put them?',
        remind: 'About the wall.',
        accepted:
          'One pot to a name. The blue is the good blue. I was saving it, and now I know for what.',
        progress: 'Four names, painted on the cloister wall.',
        report:
          'Dorte came down. She has not been down in eleven years. She stood there with the dog, and read them out, and it wagged at one. I finished my chimney last night. It has smoke coming out of it now.',
      },
    },
  ]),
  ...stages('thread.winter_road', 'npc.eirik', [
    {
      key: 'road_south',
      row: 't5',
      title: 'Winter Road: two huts',
      ask: 'There used to be a hut every half day, from the Highgate to the pass. You could walk it in the dead of winter, with your grandmother. Now they are doors with snow behind them. I want them open again. Two packs of stores. The one by the south road first, and then the one in the pines.',
      ways: [
        {
          id: 'two',
          label: 'Stock the hut by the south road, then the one in the pines',
          steps: [
            use(FS_SITES.hut1, 1, { takes: 'item.hut_stores' }),
            use(FS_SITES.hut2, 1, { takes: 'item.hut_stores' }),
          ],
        },
      ],
      give: [{ item: 'item.hut_stores', qty: 2 }],
      reward: { coin: 260, renown: 1 },
      estMinutes: 14,
      requires: [KNOWN_HIGHHEARTH],
      talk: {
        offer: 'Who used the old huts?',
        remind: 'About the two huts.',
        accepted:
          'Knock the snow off the roof while you are there. A roof only ever complains once.',
        progress: 'Stores to the hut by the south road, then to the one in the cloud pines.',
        report:
          'Smoke from both of them last night. I stood out there and looked at it like a fool. Two.',
      },
    },
    {
      key: 'road_glacier',
      row: 't5',
      title: 'Winter Road: the ice',
      ask: "The third is by the glacier, and nothing stays dry there. It needs new boards before it needs bread. Four planks of cloud pine to me, I will cut them, and then the stores go in. Watch the edge. The ice moves a hand's width a week, and it does not send word.",
      ways: [
        {
          id: 'ice',
          label: 'Bring four cloud pine planks, then stock the hut by the glacier',
          steps: [
            deliver('item.cloud_pine_plank', 4, 'npc.eirik'),
            use(FS_SITES.hut3, 1, { takes: 'item.hut_stores' }),
          ],
        },
      ],
      give: [{ item: 'item.hut_stores', qty: 1 }],
      reward: { coin: 620, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'Which is next?',
        remind: 'About the hut by the ice.',
        accepted: 'If it groans at night, that is the glacier. If it groans in the daytime, leave.',
        progress: 'Four cloud pine planks, then stores to the hut by the glacier.',
        report:
          'Three. And a pilgrim in it already, Oswin says. An old lady. She told him the bread was good and the boards were better.',
      },
    },
    {
      key: 'road_pass',
      row: 't5',
      title: 'Winter Road: the pass',
      ask: "The last hut sits above the pass, and it is Oswin's, in a way. He walked in there as a boy, in a storm, and he walked out a monk. Stock it. Then go and tell him it is open. He will not say anything. Stay a minute anyway.",
      ways: [
        {
          id: 'pass',
          label: 'Stock the hut above the pass, then tell Oswin',
          steps: [
            use(FS_SITES.hut4, 1, { takes: 'item.hut_stores' }),
            { kind: 'talk', npc: 'npc.oswin' },
          ],
        },
      ],
      give: [{ item: 'item.hut_stores', qty: 1 }],
      reward: { coin: 640, renown: 4 },
      estMinutes: 16,
      talk: {
        offer: 'And the last one?',
        remind: 'About the hut above the pass.',
        accepted:
          'It is the highest of the four. You will know it. It is the one you are glad to see.',
        progress: 'Stores to the hut above the pass, and word of it to Oswin.',
        report:
          'He went up there. The same night, on his own, and he swept it. Then he sat down in it till morning. That is the whole road, then, from the Highgate to the pass. Somebody will walk it with their grandmother. Here. And thank you.',
      },
    },
  ]),
];
