import { ROAD_FLAG, SHAFT_FLAG, STREET_FLAG } from '../../../world/undercroftStairs';
import type { AuthoredRequest } from './authored';
import type { ThreadDef } from '../../../requests/types';

/**
 * The Lamplighter's Round (POW-M9-09, regions/09-the-undercroft): the Undercroft's one quest line, asked by Wren
 * in Hearthford, since nobody lives below. It follows the marks of whoever hung the lamps, a depth at a time.
 * A stage is done by lamps that are lit, so whoever has already been that way has already done it. The three
 * requests at the end are asked in Hearthford as well, once a lift comes up by the square.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const LAMPLIGHTER: ThreadDef = {
  id: 'thread.lamplighter',
  title: "The Lamplighter's Round",
  blurb:
    'Wren has found a tally on a lamp post, under the inn, and wants to know who was counting.',
  giver: 'npc.scholar',
  stages: [
    'round_first',
    'round_road',
    'round_roots',
    'round_lake',
    'round_street',
    'round_iron',
    'round_dark',
    'round_scales',
    'round_again',
    'round_bottom',
  ],
  estMinutes: 55,
};

const lamp = (name: string) => ({ kind: 'flag' as const, flag: `uc.lamp.${name}` });

export const LAMPLIGHTER_STAGES: readonly Omit<AuthoredRequest, 'thread'>[] = [
  {
    key: 'round_first',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: two more lamps',
    ask: 'You know the inn has a cellar. You may know the cellar has a cellar. There is a stair at the back of that, and a road at the bottom of it, and lamps along the road. I went down as far as the first one, and that one is burning, and I did not like to ask who for. Somebody has cut a tally in the post, neat as knitting. I would like to know if the next ones have it too. Light them, so you can see to look.',
    ways: [
      {
        id: 'lamps',
        label: 'Light the lamps on either side of the stair under the Inn Cellar',
        steps: [lamp('uc1_lamp_u10'), lamp('uc1_lamp_u12')],
      },
    ],
    reward: { coin: 140, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'What have you been looking at under the inn?',
      remind: 'About the lamps under the inn.',
      accepted: 'The third cellar, past the barrels, then down. I came up again rather quickly.',
      progress:
        'The next lamp along, both ways, from the one at the foot of the stair. There are things down there that do not like the light.',
      report:
        'A tally on every one. One stroke for each night, I suppose. They walked it every night, whoever they were, and they never missed a post.',
    },
  },
  {
    key: 'round_road',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: all the way',
    ask: 'I have been counting your strokes, and they do not match. Each post has a few more than the one before it, and then a few less. That is what you would get if the road went round in a ring, and I would dearly like it to. Light all of it. If you come back from the other side, I will know.',
    ways: [
      {
        id: 'road',
        label: 'Light every lamp on the Underway',
        steps: [{ kind: 'flag', flag: ROAD_FLAG }],
      },
    ],
    reward: { coin: 260, renown: 1 },
    estMinutes: 14,
    talk: {
      offer: 'What do the tallies say?',
      remind: 'About the road under everything.',
      accepted: 'Sixteen, if I have it right. Take something to eat.',
      progress: 'Every lamp on the road. It ought to bring you back to where you began.',
      report:
        'So it does go round. Under the wood, and the coast, and all of it. I have drawn maps of this town for twenty years, and I have been standing on that the whole time.',
    },
  },
  {
    key: 'round_roots',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: the next floor',
    ask: 'Here is a thing. On the last post there is an arrow under the tally, and it points down. I do not think the road was the round. I think the road was the start of the round. Go and see if there is a lamp at the end of the next floor, and if the same hand has been at it. And mend the lift if you can. Nobody walks that every night and then climbs.',
    ways: [
      {
        id: 'roots',
        label: 'Light the last lamp in the Taproots, and mend its lift',
        steps: [lamp('uc2_lamp_t7'), { kind: 'flag', flag: 'uc.lift.2' }],
      },
    ],
    reward: { coin: 340, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'Is there more than the road?',
      remind: 'About the floor below the road.',
      accepted: 'I am told there are roots. I do not know what I am supposed to do about roots.',
      progress: 'The lamp by the stair at the far end of the Taproots, and the lift beside it.',
      report:
        'The same knife, and the same hand. And look, here, where the root has grown round the post. It has grown round the cuts as well. It took its time.',
    },
  },
  {
    key: 'round_lake',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: by the water',
    ask: 'I have worked out how long it would take. Down and round and back, at a walk, with a pole and a can. It comes to a night. All of a night, with nothing left over to sit down in. So either there were two of them, or somebody was very stubborn. There should be one by the water. See if it is cut twice.',
    ways: [
      {
        id: 'lake',
        label: 'Light the last lamp of the Underlake',
        steps: [lamp('uc4_lamp_l6')],
      },
    ],
    reward: { coin: 420, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'Who could walk all that in a night?',
      remind: 'About the lamp by the water.',
      accepted: 'Do not fall in. I say that to everybody. You are the only one it has applied to.',
      progress: 'The last lamp of the Underlake, past the deep part.',
      report:
        'Once. Only once, and a bit crooked. I think they were tired. I should not like to have met them, and I should very much like to have made them some tea.',
    },
  },
  {
    key: 'round_street',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: the last window',
    ask: 'You say there is a street. Twenty houses, and a bed made up in most of them. Then I know what I want to know. Somebody who lights lamps all night goes home to one of those in the morning. Light the lamps at the far end, and the windows with them. Let us see what it looked like to come back to.',
    ways: [
      {
        id: 'street',
        label: 'Light every window at the far end of the street',
        steps: [
          { kind: 'flag', flag: STREET_FLAG },
          { kind: 'flag', flag: SHAFT_FLAG },
        ],
      },
    ],
    reward: { coin: 620, renown: 3, items: [{ item: 'item.lantern_oil', qty: 6 }] },
    estMinutes: 7,
    talk: {
      offer: 'There is a street down there. With houses.',
      remind: 'About the windows.',
      accepted: 'And knock first. I know. Knock anyway.',
      progress: 'Every window on the last stretch of the street, at the far end from the stair.',
      report:
        'I asked you which house, and you said they were all the same. Good. Then it was all of them. There are more floors, are there not? Leave me with this one for a while. I will find you when I have thought about it.',
    },
  },
  {
    key: 'round_iron',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: a bent post',
    ask: 'I said I would find you when I had thought about it. I have. A can of oil has a handle, and the handle is iron. So is the hook on the pole. You tell me the next floor down pulls at anything with iron in it. Then how did they get a can of oil across? Find me the last post on that floor, and tell me which way it leans.',
    ways: [
      {
        id: 'iron',
        label: 'Light the last lamp of the Lodestone Halls',
        steps: [lamp('uc6_lamp_m6')],
      },
    ],
    reward: { coin: 760, renown: 3 },
    estMinutes: 2,
    talk: {
      offer: 'You have been thinking about the floors below.',
      remind: 'About the floor that pulls.',
      accepted: 'Leave your good sword at home. Or do not, and tell me what happens.',
      progress: 'The last lamp of the Lodestone Halls, by the stair.',
      report:
        'It leans, and they cut the tally to lean with it, so that it reads straight. And the hook was wood. There is a splinter of it in the post. That is somebody who had done it the other way once.',
    },
  },
  {
    key: 'round_dark',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: one lamp there',
    ask: 'You say nothing will burn on the floor after that. I asked myself what a lamplighter does on a floor with no lamps, and I have been awake since. You also say there is one, right at the end, that takes. Light it. I want to know what is on the post.',
    ways: [
      {
        id: 'dark',
        label: 'Light the one lamp of the Listening Dark',
        steps: [lamp('uc7_lamp_e6')],
      },
    ],
    reward: { coin: 880, renown: 3 },
    estMinutes: 2,
    talk: {
      offer: 'There is a floor where nothing burns.',
      remind: 'About the one lamp in the dark.',
      accepted: 'Go softly. I am told it is that sort of place.',
      progress: 'One lamp, at the far end of the Listening Dark.',
      report:
        'The tally is worn smooth. Not by a knife, by a hand. They found that post by feeling for it, every night, and they put their palm on it when they got there. So would I.',
    },
  },
  {
    key: 'round_scales',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: how much oil',
    ask: 'If I knew how much they carried I would know how many lamps they meant to light, and then I would know how far down it goes. You tell me there is a floor that weighs people. It must have weighed them. See if anybody wrote it on the post.',
    ways: [
      {
        id: 'scales',
        label: 'Light the last lamp of the Weighing Rooms',
        steps: [lamp('uc8_lamp_w7')],
      },
    ],
    reward: { coin: 1020, renown: 4 },
    estMinutes: 2,
    talk: {
      offer: 'How much does a lamplighter carry?',
      remind: 'About the floor that weighs you.',
      accepted: 'I had a second breakfast on your behalf. I hope that helps.',
      progress: 'The last lamp of the Weighing Rooms, by the stair.',
      report:
        'Two numbers. One going down, and one coming up, and the second one is only ever a little less. They had oil for about five more lamps, and they brought most of it home. There is a floor where they did not light them.',
    },
  },
  {
    key: 'round_again',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: the same again',
    ask: 'Five lamps, and oil for five, and they brought it home again. Not every night. I have been through the numbers and there was one night they did not. I cannot get further than that from up here. You will have to go and see the last post before the bottom.',
    ways: [
      {
        id: 'again',
        label: 'Light the last lamp of the Long Straight',
        steps: [lamp('uc9_lamp_c5')],
      },
    ],
    reward: { coin: 1180, renown: 4 },
    estMinutes: 2,
    talk: {
      offer: 'What about the five lamps?',
      remind: 'About the last post before the bottom.',
      accepted: 'If you find yourself asking me this twice, turn round and look at the doors.',
      progress: 'The last lamp of the Long Straight, past the stair nobody can find.',
      report:
        'No strokes at all. A line of writing, and it says to mind the stair, and to go quietly. All that way with a can and a pole, and the last thing they did was ask people to keep their voices down.',
    },
  },
  {
    key: 'round_bottom',
    row: 't6',
    giver: 'npc.scholar',
    title: 'Round: the last post',
    ask: 'Then I think I have it, and I would like to be wrong. They did not forget those five lamps. They left them dark on purpose, every night, and stood there a while, and came home. There is one more post, under everything. It is the end of the round. Light it for me, and I will stop counting.',
    ways: [
      {
        id: 'bottom',
        label: 'Light the lamp under everything',
        steps: [lamp('uc10_lamp_z7')],
      },
    ],
    reward: { coin: 1600, renown: 5, items: [{ item: 'item.lantern_oil', qty: 12 }] },
    estMinutes: 2,
    talk: {
      offer: 'You think you know why they were left dark.',
      remind: 'About the last post.',
      accepted:
        'Whatever is asleep down there, try to leave it that way. They went to some trouble.',
      progress:
        'One lamp, past the Bottom. There is no floor after that one. I have checked what I can.',
      report:
        'One stroke. Only the one, and it is the first. So it was never the end of the round. They began down there, and worked their way up, and the last lamp of the night was the one under the inn. Well. That one was burning when I found it. I think I will go and sit with it for a while.',
    },
  },
];

/** Whoever has come up by the square in the lift has something to say about what is under it. */
const SHAFT_OPEN = { flag: SHAFT_FLAG };

export const BELOW_REQUESTS: readonly AuthoredRequest[] = [
  {
    key: 'below_lifts',
    row: 'u1',
    giver: 'npc.smith',
    title: 'One long shaft',
    ask: 'A lift that comes up beside the well and nobody told me. I have had my ear to it all week. There are ten landings on that rope and most of them are stuck. I can hear where. Get the bottom five moving and I will grease the top, and it will be the longest lift in the world, and it will be in our square.',
    ways: [
      {
        id: 'mend',
        label: 'Mend the lifts of the five lowest depths',
        steps: [6, 7, 8, 9, 10].map((n) => ({ kind: 'flag' as const, flag: `uc.lift.${n}` })),
      },
    ],
    reward: { coin: 1200, renown: 3, items: [{ item: 'item.brass_fittings', qty: 6 }] },
    estMinutes: 10,
    requires: [SHAFT_OPEN],
    talk: {
      offer: 'You keep looking at the lift.',
      remind: 'About the lift.',
      accepted: 'There is a wheel on every landing. Turn it until it argues, then once more.',
      progress: 'The lifts on the five lowest depths. The wheel is on your side of the gate.',
      report:
        'Listen to that. Ten landings and not a squeak. I rode it all the way down and all the way up, and I did not get out. I am not a fool.',
    },
  },
  {
    key: 'below_scales',
    row: 'u2',
    giver: 'npc.shopkeeper',
    title: 'An honest weight',
    ask: 'Somebody told a customer of mine that there is a pair of scales under this town that has never once been wrong. Now they all want to know about mine. Go down and settle with it. I do not mind how. Beat it or do business with it, and then come back and say, loudly, near the counter, that I am very nearly as good.',
    ways: [
      {
        id: 'settle',
        label: 'Settle with the Weigher, by force or by a fair trade',
        steps: [{ kind: 'flag', flag: 'cleared:boss.weigher' }],
      },
    ],
    reward: { coin: 1100, renown: 3 },
    estMinutes: 10,
    requires: [SHAFT_OPEN],
    talk: {
      offer: 'Has somebody been asking about your scales?',
      remind: 'About the other scales.',
      accepted: 'Travel light. I mean that as advice.',
      progress:
        'The Weigher, in the Weighing Rooms. By force or by a fair trade, it is all one to me.',
      report:
        'Very nearly as good. Thank you. A bit louder next time. No, that will do, they heard.',
    },
  },
  {
    key: 'below_same',
    row: 'u3',
    giver: 'npc.cook',
    title: 'The same guest twice',
    ask: 'I had a guest on Tuesday who paid, and said good night, and went up. Then the same guest came in and paid, and said good night, and went up. I looked in the morning and there was nobody in either bed. I am told there is a corridor down there where that sort of thing comes from. Two of them, please. I only make up beds for people.',
    ways: [
      {
        id: 'defeat',
        label: 'See off two of the Same Again',
        steps: [{ kind: 'defeat', creature: 'creature.same_again', count: 2 }],
      },
    ],
    reward: { coin: 900, renown: 3 },
    estMinutes: 10,
    requires: [SHAFT_OPEN],
    talk: {
      offer: 'You look like you have seen somebody twice.',
      remind: 'About the guest.',
      accepted: 'One is no trouble. I had one all evening. It is when there are two.',
      progress: 'Two Same Agains, in the lodge off the Long Straight.',
      report: 'Good. Then the next time I see you twice, I will charge you twice.',
    },
  },
];
