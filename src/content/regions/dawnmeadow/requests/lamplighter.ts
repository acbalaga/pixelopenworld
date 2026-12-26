import { ROAD_FLAG, SHAFT_FLAG, STREET_FLAG } from '../../../world/undercroftStairs';
import type { AuthoredRequest } from './authored';
import type { ThreadDef } from '../../../requests/types';

/**
 * The Lamplighter's Round (POW-M9-09, regions/09-the-undercroft): the Undercroft's one quest line, asked by Wren
 * in Hearthford, since nobody lives below. It follows the marks of whoever hung the lamps, a depth at a time.
 * Depths 1 to 5 are here, and the rest come with depths 6 to 10. A stage is done by lamps that are lit, so
 * whoever has already been that way has already done it.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const LAMPLIGHTER: ThreadDef = {
  id: 'thread.lamplighter',
  title: "The Lamplighter's Round",
  blurb:
    'Wren has found a tally on a lamp post, under the inn, and wants to know who was counting.',
  giver: 'npc.scholar',
  stages: ['round_first', 'round_road', 'round_roots', 'round_lake', 'round_street'],
  estMinutes: 45,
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
];
