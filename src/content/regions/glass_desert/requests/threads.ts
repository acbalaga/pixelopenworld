import { GD_SITES } from '../../../pois/glassDesertRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { deliver, KNOWN_MIRAGE, use } from './shared';

/**
 * The Glass Desert's quest lines (POW-M9-07 part B, regions/07-glass-desert): longer jobs of about 45
 * minutes, told in stages. A stage is an authored request offered once the stage before it is done;
 * the last stage pays the most. The ledger counts the line, not its stages.
 *
 * The last stage of The Fourth Well leaves a well where there was none (`fixture.gd_fourth_well`).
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

export const GD_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.fourth_well',
    title: 'The Fourth Well',
    blurb: "The caravan's three wells are going down, and Oriel has not told anyone else.",
    giver: 'npc.oriel',
    stages: ['well_gauge', 'well_amara', 'well_dig'],
    estMinutes: 45,
  },
  {
    id: 'thread.forty_names',
    title: 'Forty Names',
    blurb: "Idris is reading the names over the old city's gate, a few at a time.",
    giver: 'npc.idris',
    stages: ['names_west', 'names_east', 'names_last'],
    estMinutes: 45,
  },
  {
    id: 'thread.storm_took',
    title: 'What the Storm Took',
    blurb: 'After every storm, a wagon lost years ago is a little less buried.',
    giver: 'npc.joss',
    stages: ['storm_pole', 'storm_side', 'storm_step'],
    estMinutes: 45,
  },
  {
    id: 'thread.corrected_map',
    title: 'A Corrected Map',
    blurb: "The Society's best sheet has one mistake in it, and it was made on purpose.",
    giver: 'npc.corvin',
    stages: ['map_marks', 'map_linnet', 'map_spring'],
    estMinutes: 45,
  },
  {
    id: 'thread.lamplight_bread',
    title: 'Bread by Lamplight',
    blurb: 'Lantern Steps and Mirage have not shared a table in a generation.',
    giver: 'npc.cyprian',
    stages: ['bread_down', 'bread_up', 'bread_table'],
    estMinutes: 45,
  },
];

export const GD_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.fourth_well', 'npc.oriel', [
    {
      key: 'well_gauge',
      row: 't1',
      title: 'Wells: read the gauges',
      ask: 'I want you to do something, and not tell anybody that I asked. There is a gauge stone by each well, with marks on it. I read them every week. I have started to read them twice. Go round all three, and read them for me, and tell me the numbers without any expression on your face.',
      ways: [
        {
          id: 'gauge',
          label: 'Read the gauge stone at all three wells',
          steps: [use(GD_SITES.gauge, 3)],
        },
      ],
      reward: { coin: 320, renown: 1 },
      estMinutes: 14,
      requires: [KNOWN_MIRAGE],
      talk: {
        offer: 'You have been very quiet today.',
        remind: 'About the gauges.',
        accepted:
          'They are on the west side of the well, low down. Look as if you were tying a boot.',
        progress: 'The gauge stones at South Well, West Well and Old Gate Well.',
        report:
          'Yes. Those are my numbers. A hand lower than last year, and a hand lower than that the year before. All right. It is much worse when somebody else says it, but it is also a little better.',
      },
    },
    {
      key: 'well_amara',
      row: 't1',
      title: 'Wells: ask the gardener',
      ask: 'Amara knows water. I have never asked, because Amara would look at me, and know. But you could ask. Take two barbs out of any well, she has some idea about the fish. And say that it is for you. No. Do not say that. Say that it is for me.',
      ways: [
        {
          id: 'amara',
          label: 'Bring Amara two well barbs, and ask about the water',
          steps: [
            deliver('item.fish_well_barb', 2, 'npc.amara'),
            { kind: 'talk', npc: 'npc.amara' },
          ],
        },
      ],
      reward: { coin: 360, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'What can be done about it?',
        remind: 'About Amara.',
        accepted: 'In the morning, when the watering is over.',
        progress: 'Two well barbs for Amara, and a question.',
        report:
          'The same fish, in all three? With the same bent fin? So it is one water. One water, and it is going somewhere else. Where is there something green with no well in it? That is not a riddle. I am asking you.',
      },
    },
    {
      key: 'well_dig',
      row: 't1',
      title: 'Wells: the one unmapped',
      ask: 'My mother used to talk about two palms, far up in the north west, past the last of the canyon, that leaned on each other. She said that they had been drinking. I thought it was a joke. Nobody goes there, there is nothing there to go to. Go and dig between them. Then bring me a bowl of whatever comes up.',
      ways: [
        {
          id: 'dig',
          label: 'Dig between the leaning palms, then bring Oriel a bowl of water',
          steps: [
            use(GD_SITES.dig, 1, { gives: { item: 'item.water_bowl', qty: 1 } }),
            deliver('item.water_bowl', 1, 'npc.oriel'),
          ],
        },
      ],
      reward: { coin: 860, renown: 4 },
      estMinutes: 19,
      talk: {
        offer: 'I think that I know where to look.',
        remind: 'About the two palms.',
        accepted: 'Take a skin with you, and drink half of it on the way there. Only half.',
        progress: 'A hole between the two leaning palms, then a bowl of water for Oriel.',
        report:
          'It is cold. It is so cold! Drink some. No, go on, you first. I am going to tell them tonight, at the fire. That the wells were going down, and that they are not, any more, because there are four. I shall say it in that order. You might stand where I can see you.',
      },
    },
  ]),
  ...stages('thread.forty_names', 'npc.idris', [
    {
      key: 'names_west',
      row: 't2',
      title: 'Forty: the west side',
      ask: 'There are forty names on the old gate. I have been at them for two years, and I have nine. They are very worn, and I am very short. The west side is the clearest. Four stones, by daylight. Copy what is there, please, and not what you think ought to be there. I made that mistake for the whole of the first winter.',
      ways: [
        {
          id: 'west',
          label: 'Copy the four stones on the west side by day',
          steps: [use(GD_SITES.names1, 4, { phases: ['dawn', 'day'] })],
        },
      ],
      reward: { coin: 300, renown: 1 },
      estMinutes: 12,
      requires: [KNOWN_MIRAGE],
      talk: {
        offer: 'Whose names are those?',
        remind: 'About the west side.',
        accepted: 'It is just down there, south of the hall. You will have walked under it.',
        progress: 'Four stones on the west side of the old gate, copied by day.',
        report:
          'Nineteen! Look, they are not kings. There is a trade after each one. Plasterer. Plasterer. Carter. This one just says: carried water. They are the people who built it.',
      },
    },
    {
      key: 'names_east',
      row: 't2',
      title: 'Forty: the east side',
      ask: 'The east side is nearly smooth. I had given it up. And then last night I was packing away my things, and the sun came in flat along the wall, and it was all THERE. For about ten minutes. Go at dusk. Have your chalk ready. Do not stop to be amazed, there is no time, you can do that afterwards.',
      ways: [
        {
          id: 'east',
          label: 'Copy the four stones on the east side at dusk',
          steps: [use(GD_SITES.names2, 4, { phases: ['dusk'] })],
        },
      ],
      reward: { coin: 360, renown: 2 },
      estMinutes: 14,
      talk: {
        offer: 'And the other side?',
        remind: 'About the east side.',
        accepted:
          'Stand to one side of it. If you stand in front, all that you will copy is yourself.',
        progress: 'Four stones on the east side of the old gate, copied at dusk.',
        report:
          'Thirty nine. I have counted it four times. And it says forty at the top, it says it quite clearly. Somebody is missing. After all this time, somebody is LATE.',
      },
    },
    {
      key: 'names_last',
      row: 't2',
      title: 'Forty: the last stone',
      ask: 'There is a gap by the lintel, and it is just the size of a stone. It fell. It must have rolled, there is a slope to the south, or there was. Find it. And then, would you do something for me? Go back at dusk and stand in the gate, and read them out. All of them. I would do it, but I would not get to the end.',
      ways: [
        {
          id: 'last',
          label: 'Find the fallen stone, then read the names at the gate at dusk',
          steps: [use(GD_SITES.fallen), use(GD_SITES.gate, 1, { phases: ['dusk'] })],
        },
      ],
      reward: { coin: 760, renown: 4 },
      estMinutes: 19,
      talk: {
        offer: 'Where would a stone go?',
        remind: 'About the fortieth.',
        accepted: 'South of the gate. It will be face down. They always are.',
        progress: 'The fallen stone, south of the old gate, then forty names read out at dusk.',
        report:
          'I heard you. I was behind the wall. The fortieth one only had a trade on it, did you see? No name. It says: made the tea. They did not know the name, and they put it up there all the same. Excuse me. It is the dust. Thank you.',
      },
    },
  ]),
  ...stages('thread.storm_took', 'npc.joss', [
    {
      key: 'storm_pole',
      row: 't3',
      title: 'Storm: a pole',
      ask: 'You will think that I am seeing things. I was coming down from the Hourglass road, and there was a wagon pole standing up out of a dune. Just the end of it. I know that notch. Would you go and clear round it, early, before the wind gets up? I would go. I got as far as the last wagon this morning, and I came back.',
      ways: [
        {
          id: 'pole',
          label: 'Clear round the pole in the dune at dawn',
          steps: [use(GD_SITES.tip, 1, { phases: ['dawn'] })],
        },
      ],
      reward: { coin: 260, renown: 1 },
      estMinutes: 12,
      requires: [KNOWN_MIRAGE],
      talk: {
        offer: 'Are you all right, Joss?',
        remind: 'About the pole.',
        accepted: 'West of the road, north of the salt. It is the only straight thing out there.',
        progress: 'The wagon pole in the dune, cleared at dawn.',
        report:
          "Two notches, and a bit of blue. Then it is ours. That is my grandmother's wagon. I was seven. I do not know what I thought. I thought that it had gone somewhere.",
      },
    },
    {
      key: 'storm_side',
      row: 't3',
      title: 'Storm: go while it blows',
      ask: 'You cannot dig a wagon out of a dune. I have done the sum. But a storm can, it is a storm that put it there. When the next one blows, the sand will come off that side of it like a blanket. Somebody has to be there to keep it clear, or it will all be back by supper. I am sorry. I know what I am asking.',
      ways: [
        {
          id: 'side',
          label: 'Clear the side of the wagon while a sandstorm blows',
          steps: [use(GD_SITES.side, 1, { weather: ['sandstorm'] })],
        },
      ],
      reward: { coin: 460, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'How do we get the rest of it?',
        remind: 'About the storm.',
        accepted:
          'Tie something over your face. And stay on the side away from the wind until you have to.',
        progress: 'The side of the buried wagon, cleared while a sandstorm blows.',
        report:
          'You are full of sand. You are more sand than person. And the side is clear? The whole side? Is there... no. Never mind. It was forty years ago. Sit down, let me get you some water.',
      },
    },
    {
      key: 'storm_step',
      row: 't3',
      title: 'Storm: the step',
      ask: 'I left something on the step of it. It was only a toy. I made a fuss at the time, and I have been a bit ashamed of that. Would you look? And then I am going to need three good planks, because if that axle is sound I am bringing her home. I do not care how long it takes.',
      ways: [
        {
          id: 'step',
          label: 'Look at the step of the wagon, then bring three ironpalm planks',
          steps: [use(GD_SITES.board), deliver('item.ironpalm_plank', 3, 'npc.joss')],
        },
      ],
      reward: { coin: 1150, renown: 4 },
      estMinutes: 18,
      talk: {
        offer: 'What was on it, Joss?',
        remind: 'About the step.',
        accepted: 'It would be on the left. I expect that it is long gone.',
        progress: 'The step of the buried wagon, then three ironpalm planks for Joss.',
        report:
          'There were TWO? One on the step, and one inside the door, wrapped in a cloth, not finished. She was making me another. She was making it when the storm came. Forty years I have thought that she was cross with me. Would you stay a bit? I want to show you how she did the ears.',
      },
    },
  ]),
  ...stages('thread.corrected_map', 'npc.corvin', [
    {
      key: 'map_marks',
      row: 't4',
      title: 'Map: three marks',
      ask: 'This is the best map of the desert ever made. It is sixty years old. On the back, in the corner, in very small writing, it says: there is one mistake on this sheet, and I am proud of it. You will understand that I have not slept. Go and stand at these three places, and tell me if they are where it says that they are.',
      ways: [
        {
          id: 'marks',
          label: 'Check three marks on the old sheet',
          steps: [use(GD_SITES.check, 3)],
        },
      ],
      reward: { coin: 340, renown: 2 },
      estMinutes: 15,
      requires: [KNOWN_MIRAGE],
      talk: {
        offer: 'What is that sheet?',
        remind: 'About the three marks.',
        accepted: 'One south of Old Gate Well, one south of the canyons, and one east of the salt.',
        progress: 'The three marks on the old sheet, checked where they stand.',
        report:
          'Right, right, and right. To the pace. Then it is not a thing that is in the wrong place. It is worse than that. It is a thing that is not there.',
      },
    },
    {
      key: 'map_linnet',
      row: 't4',
      title: 'Map: ask a hunter',
      ask: 'I have asked every member, and they have formed a committee. So I should like to ask somebody who does not use a map. There is a hunter at Lantern Steps, Linnet, who is said to know the ground by its feet. Take the sheet. Be careful of the folds. Ask what is missing.',
      ways: [
        {
          id: 'linnet',
          label: 'Take Linnet the old sheet, and ask what is missing',
          steps: [deliver('item.old_sheet', 1, 'npc.linnet'), { kind: 'talk', npc: 'npc.linnet' }],
        },
      ],
      give: [{ item: 'item.old_sheet', qty: 1 }],
      reward: { coin: 300, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'Who would know?',
        remind: 'About the hunter.',
        accepted: 'Go in the evening. I understand that before then one is told to go away.',
        progress: 'The old sheet for Linnet at Lantern Steps, and a question.',
        report:
          'She laughed? And she said: ask the fennecs where they drink. In the canyons. North, right at the top. There is nothing on the sheet there at all. There is a very well drawn nothing.',
      },
    },
    {
      key: 'map_spring',
      row: 't4',
      title: 'Map: the nothing',
      ask: 'Then go and look at the nothing. It is at the north end of the canyons. I ought to go myself. I find that I am afraid it will only be a smudge. Whatever it is, bring me a drawing. Or bring me a cactus fig, if there is one, since a drawing can be mistaken, and a fig has to have grown somewhere.',
      ways: [
        {
          id: 'spring',
          label: 'Find what the map leaves out, then bring Corvin a cactus fig',
          steps: [use(GD_SITES.spring), deliver('item.cactus_fig', 1, 'npc.corvin')],
        },
      ],
      reward: { coin: 700, renown: 4 },
      estMinutes: 18,
      talk: {
        offer: 'I will go and look at nothing.',
        remind: 'About the nothing.',
        accepted: 'If anything is living there, please be brief with it.',
        progress: 'The north end of the canyons, then a cactus fig for Corvin.',
        report:
          'A spring. The size of a table, you say, and every small animal in the desert sitting round it. So that was the mistake. She left it off, so that nobody would come. I have thought about the correction for some time, and I have made it. I have written on the back, under hers: there are now two of us.',
      },
    },
  ]),
  ...stages('thread.lamplight_bread', 'npc.cyprian', [
    {
      key: 'bread_down',
      row: 't5',
      title: 'Bread: take it down',
      ask: 'When my mother was young, Mirage used to stop under our cliff one night in seven. We brought bread, and they brought stew. Then there was a quarrel, about a lamp, or a camel. Nobody is sure. It was sixty years ago. Would you take two loaves of our bread to their cook? You need not explain. Bread explains itself.',
      ways: [
        {
          id: 'down',
          label: 'Take two loaves of lamp bread to Marlo',
          steps: [deliver('item.lamp_bread', 2, 'npc.marlo')],
        },
      ],
      reward: { coin: 780, renown: 1 },
      estMinutes: 13,
      requires: [KNOWN_MIRAGE],
      talk: {
        offer: 'Do people from Mirage ever come up here?',
        remind: 'About the bread.',
        accepted:
          'Flour, and a night bloom, baked after dark. Keep it wrapped. It does not like the sun.',
        progress: 'Two loaves of lamp bread for Marlo, at the inn tent.',
        report:
          'And what did the cook say? Nothing? For how long? Oh. Oh, that is a very good sign.',
      },
    },
    {
      key: 'bread_up',
      row: 't5',
      title: 'Bread: bring some up',
      ask: 'I have had a note. It says: my grandmother talked about this bread till the day she died, who ARE you people. It has gravy on it. I think that we ought to answer in kind. Would you bring us two bowls of their stew? I should like to put one down in front of the council, and watch.',
      ways: [
        {
          id: 'up',
          label: 'Bring Cyprian two bowls of mirage stew',
          steps: [deliver('item.mirage_stew', 2, 'npc.cyprian')],
        },
      ],
      reward: { coin: 780, renown: 2 },
      estMinutes: 13,
      talk: {
        offer: 'Has there been an answer?',
        remind: 'About the stew.',
        accepted:
          'Any good cook can make it. But if it has been near that pot, so much the better.',
        progress: 'Two bowls of mirage stew for Cyprian.',
        report:
          'Old Tobiah had one spoonful, and put it down, and said: it was a camel. The quarrel. It was our camel, and it was our fault. And then he finished the bowl.',
      },
    },
    {
      key: 'bread_table',
      row: 't5',
      title: 'Bread: one table',
      ask: 'We are going to lay a table on the road, halfway. It is a very long table. We start from this end, and they start from that one. We need somebody who belongs to neither, to put the first dish down at each end, at dusk, so that nobody has to be first. It ought to be a feast. Would you do that for us?',
      ways: [
        {
          id: 'table',
          label: 'Set a caravan feast at each end of the table at dusk',
          steps: [use(GD_SITES.table, 2, { takes: 'item.caravan_feast', phases: ['dusk'] })],
        },
      ],
      reward: { coin: 1400, renown: 4 },
      estMinutes: 19,
      talk: {
        offer: 'What happens now?',
        remind: 'About the table.',
        accepted: 'On the road, just under the cliff. We will have the lamps lit.',
        progress: 'A caravan feast at each end of the table on the road, at dusk.',
        report:
          'They sat down at each end, and nobody would look up. And then a child from your end walked the whole length of it, and asked one of ours what we eat for breakfast, if we get up at night. It went on until sunrise. I saw it, you know. The sunrise. It IS red. It is quite beautiful.',
      },
    },
  ]),
];
