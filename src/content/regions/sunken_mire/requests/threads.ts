import { SM_SITES, SM_WATER_POSTS } from '../../../pois/sunkenMireRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { WEIR_BUILT } from '../../../world/dungeons/sunkenMire';
import { deliver, flag, KNOWN_STILTWATER, quietly, reach, use } from './shared';

/**
 * Sunken Mire's quest lines (POW-M9-03 part B, regions/05-sunken-mire section 10): longer jobs of
 * about 45 minutes, told in stages. A stage is an authored request offered once the stage before it
 * is done; the last stage pays the most. The ledger counts the line, not its stages.
 *
 * The last stage of The Night Post opens the upper floor of the Stiltwalkers' hall
 * (`fixture.sm_hall_loft_door`). Silas's Last Cure ends on a choice: the one dose goes to Bede or to
 * Nerys, and whoever is given it, it is spent.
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

/** The stage that opens the hall's upper floor. */
export const LOFT_REQUEST = 'request.post_three_doors';

export const SM_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.water_climbs',
    title: 'The Water Climbs',
    blurb: 'The bad water comes up higher every night, and Hettie wants to know why.',
    giver: 'npc.hettie',
    stages: ['water_posts', 'water_still', 'water_gate'],
    estMinutes: 45,
  },
  {
    id: 'thread.night_post',
    title: 'The Night Post',
    blurb: 'Lisbet has a round of doors, and a place for someone nobody sees.',
    giver: 'npc.lisbet',
    stages: ['post_first', 'post_far', 'post_three_doors'],
    estMinutes: 45,
  },
  {
    id: 'thread.last_cure',
    title: "Silas's Last Cure",
    blurb: 'Silas can brew one dose of something that has not been brewed in years. One.',
    giver: 'npc.silas',
    stages: ['cure_root', 'cure_base', 'cure_dose'],
    estMinutes: 45,
  },
  {
    id: 'thread.peat_kept',
    title: 'What the Peat Kept',
    blurb:
      "The cutters found somebody in the peat, and Agnes won't have them buried without a name.",
    giver: 'npc.agnes',
    stages: ['peat_figure', 'peat_ring', 'peat_name'],
    estMinutes: 45,
  },
  {
    id: 'thread.last_planks',
    title: 'Planks to the Last Posts',
    blurb: 'Col means to mend the walk west, as far as the land goes.',
    giver: 'npc.col',
    stages: ['planks_timber', 'planks_lay', 'planks_end'],
    estMinutes: 45,
  },
];

export const SM_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.water_climbs', 'npc.hettie', [
    {
      key: 'water_posts',
      row: 't1',
      title: 'Water: read the posts',
      ask: 'The bad water is a hand higher than it was last month. Everybody tells me it is the rain, and it is always the rain, until it is not. There are three marked posts on the way south. Read them, and tell me which one is worst.',
      ways: [
        {
          id: 'read',
          label: 'Read the three water posts south of the town',
          steps: [{ kind: 'read', fixtures: [...SM_WATER_POSTS], count: 3 }],
        },
      ],
      reward: { coin: 90, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_STILTWATER],
      talk: {
        offer: 'You look worried.',
        remind: 'About the water posts.',
        accepted:
          'One by the road, one in the marsh, one near the old works. Look for the film on them.',
        progress: 'The three water posts, south of the town.',
        report:
          'So it is worst by the Still. Rain does not start at a building. Something in there does.',
      },
    },
    {
      key: 'water_still',
      row: 't1',
      title: 'Water: the Still',
      ask: 'If the Still is leaking, somebody has to shut it off, and there is an old boiler in there that thinks it still works for a living. Go down and put it to rest, however you can. Then we will see if the water listens.',
      ways: [
        {
          id: 'still',
          label: 'Settle Old Proof in the Still',
          steps: [flag('cleared:boss.old_proof')],
        },
      ],
      reward: { coin: 260, renown: 2 },
      estMinutes: 20,
      talk: {
        offer: 'What do we do about the Still?',
        remind: 'About the Still.',
        accepted: 'Take antidotes. Take Silas, if he will go. He will not go.',
        progress: 'The boiler in the Still, put to rest.',
        report:
          'The film is thinner already. But the level has not dropped. The dirt was the Still. The height is something else.',
      },
    },
    {
      key: 'water_gate',
      row: 't1',
      title: 'Water: the jammed gate',
      ask: 'Nerys has a gate in the Weir that has been stuck since spring, and she did not like to mention it. All the water that should go out through it comes to us. Get into the race and free it, please, before I have to move the town up a step.',
      ways: [
        {
          id: 'gate',
          label: "Get to the Weir's drained race and free the gate",
          steps: [reach(WEIR_BUILT, 'w2', 'w4'), use(SM_SITES.gate)],
        },
      ],
      reward: { coin: 420, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'If not the Still, then what?',
        remind: 'About the gate.',
        accepted:
          'You will want the water low to walk in there. Nerys can tell you about the wheels.',
        progress: "The jammed gate in the Weir's race, freed.",
        report:
          'It went down a hand in the night. A whole hand. I stood on the deck and watched it go. Here, and thank you.',
      },
    },
  ]),
  ...stages('thread.night_post', 'npc.lisbet', [
    {
      key: 'post_first',
      row: 't2',
      title: 'Night Post: one door',
      ask: 'We carry medicine to people who will not ask for it. They know it comes. They do not know who. One parcel, one door, on the west side of town, after dark. If you are seen, it is only a visit.',
      ways: [
        {
          id: 'door',
          label: 'Leave a parcel at the west houses after dark, unseen',
          steps: [quietly('item.night_parcel', 'stiltwater.home_4')],
        },
      ],
      give: [{ item: 'item.night_parcel', qty: 1 }],
      reward: { coin: 110, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_STILTWATER],
      talk: {
        offer: 'What is it you do here?',
        remind: 'About the door.',
        accepted: 'Step where the boards are nailed. The middle of a board talks.',
        progress: 'One parcel, at the west houses, after dark, unseen.',
        report: 'She thought it was the wind. Good. Be the wind again.',
      },
    },
    {
      key: 'post_far',
      row: 't2',
      title: 'Night Post: out of town',
      ask: 'Two parcels, and further. One to the fishers at Lowlight, who sit out late, and one to the warm hut at Peatcut, where nobody sits out at all but the dogs. Not both in one night, if your feet are tired. Loud feet are worse than late ones.',
      ways: [
        {
          id: 'far',
          label: 'Leave parcels at Lowlight and Peatcut, unseen',
          steps: [
            quietly('item.night_parcel', 'lowlight.fishers_house'),
            quietly('item.night_parcel', 'peatcut.warm_hut'),
          ],
        },
      ],
      give: [{ item: 'item.night_parcel', qty: 2 }],
      reward: { coin: 190, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Is there another door?',
        remind: 'About the two parcels.',
        accepted:
          'Lowlight first. The lamps there are kind to the back of a house and cruel to the front.',
        progress: "The fishers' house at Lowlight, then the warm hut at Peatcut.",
        report: 'Both found, both puzzled. Agnes has blamed Col. He is flattered.',
      },
    },
    {
      key: 'post_three_doors',
      row: 't2',
      title: 'Night Post: the round',
      ask: 'This is the whole round, the one I walk. The healer, the inn, and last the watch at the Weir, who is paid to look. Do that, and you do not work for us any more. You are us, and the upstairs is yours to use.',
      ways: [
        {
          id: 'round',
          label: 'Walk the whole round, three doors, unseen',
          steps: [
            quietly('item.night_parcel', 'stiltwater.healers_house'),
            quietly('item.night_parcel', 'stiltwater.inn'),
            quietly('item.night_parcel', 'weir.gatehouse'),
          ],
        },
      ],
      give: [{ item: 'item.night_parcel', qty: 3 }],
      reward: { coin: 360, renown: 3 },
      estMinutes: 20,
      talk: {
        offer: 'What is the whole round?',
        remind: 'About the round.',
        accepted: 'Nerys looks north more than south. Everybody has a side they trust.',
        progress: "The healer's house, the inn, then the Weir gatehouse.",
        report:
          'Nerys wrote it in her book as "nothing to report". That is the best thing anyone has ever said about us. The door at the back is open. Mind the third step.',
      },
    },
  ]),
  ...stages('thread.last_cure', 'npc.silas', [
    {
      key: 'cure_root',
      row: 't3',
      title: 'Last Cure: what grows',
      ask: 'My teacher made a cure that worked on everything, once, and wrote the receipt on a napkin. I have the napkin. I do not have the parts. Six moonwort to begin with, and three candleflies, alive if you can and annoyed if you must.',
      ways: [
        {
          id: 'grown',
          label: 'Bring six moonwort, then three candleflies',
          steps: [
            deliver('item.moonwort', 6, 'npc.silas'),
            deliver('item.candlefly', 3, 'npc.silas'),
          ],
        },
      ],
      reward: { coin: 330, renown: 1 },
      estMinutes: 15,
      requires: [KNOWN_STILTWATER],
      talk: {
        offer: 'What is that napkin?',
        remind: 'About the moonwort.',
        accepted: 'Night flowers, and lights from the reeds. I am aware of how that sounds.',
        progress: 'Six moonwort and three candleflies.',
        report:
          'It has gone the right color, which has never happened to me before. I am going to sit down.',
      },
    },
    {
      key: 'cure_base',
      row: 't3',
      title: 'Last Cure: what sinks',
      ask: 'Now the heavy half. Two pieces of jet, ground fine, and a blind carp from the deep pools, for the oil. The fish that has never seen light makes the oil that never clouds. I did not write it. I only believe it.',
      ways: [
        {
          id: 'sunk',
          label: 'Bring two jet, then a blind carp',
          steps: [
            deliver('item.jet', 2, 'npc.silas'),
            deliver('item.fish_blind_carp', 1, 'npc.silas'),
          ],
        },
      ],
      reward: { coin: 480, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What else does it need?',
        remind: 'About the jet and the carp.',
        accepted: 'Jet comes up with the peat and the iron. The carp comes up when it likes.',
        progress: 'Two jet and one blind carp.',
        report:
          'There. That is it. That is all of it. One dose, and the napkin has caught fire, so there will not be another.',
      },
    },
    {
      key: 'cure_dose',
      row: 't3',
      title: 'Last Cure: the one dose',
      ask: 'One dose, and two people I would give it to. Bede has a child upstairs who has not got up in a month. Nerys has a cough she calls the weather, and nobody else can keep that Weir. I cannot choose. I have tried all night. You do it, and do not tell me it was easy.',
      ways: [
        {
          id: 'bede',
          label: 'Give the dose to Bede, for the child',
          steps: [deliver('item.last_cure', 1, 'npc.bede')],
        },
        {
          id: 'nerys',
          label: 'Give the dose to Nerys',
          steps: [deliver('item.last_cure', 1, 'npc.nerys')],
        },
      ],
      give: [{ item: 'item.last_cure', qty: 1 }],
      reward: { coin: 520, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'Who is it for?',
        remind: 'About the dose.',
        accepted: 'Take it out of my sight, before I drink it myself out of nerves.',
        progress: 'The one dose, given to Bede for the child, or to Nerys.',
        report:
          'I know who you gave it to. I would have wondered about the other one for the rest of my life, and so will you. Thank you for doing it instead of me. I will look after whoever is left. I am quite good, you know, the ordinary way.',
      },
    },
  ]),
  ...stages('thread.peat_kept', 'npc.agnes', [
    {
      key: 'peat_figure',
      row: 't4',
      title: 'Peat: someone down there',
      ask: "We have cut into somebody. It's an old one, nobody we knew. Peat keeps a person very well, and nobody here wants to be the one to look. South in the cutting. Would you? Just to see if there's anything to say who it was.",
      ways: [
        {
          id: 'look',
          label: 'Look at the figure in the south cutting',
          steps: [use(SM_SITES.figure)],
        },
      ],
      reward: { coin: 90, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_STILTWATER],
      talk: {
        offer: 'Why has the digging stopped?',
        remind: 'About the cutting.',
        accepted: 'We left a cloth over. Put it back after, will you?',
        progress: 'The figure in the south cutting.',
        report:
          'A ring? With writing on? Then somebody gave it to them. That settles it. They are not going in the ground without a name.',
      },
    },
    {
      key: 'peat_ring',
      row: 't4',
      title: 'Peat: the ring',
      ask: "Take the ring in to Morwen. She reads things nobody else can, and she's kinder than she lets on. If she can't tell you a name, she can tell you where to look for one.",
      ways: [
        {
          id: 'morwen',
          label: 'Take the ring to Morwen in Stiltwater',
          steps: [deliver('item.peat_ring', 1, 'npc.morwen')],
        },
      ],
      give: [{ item: 'item.peat_ring', qty: 1 }],
      reward: { coin: 120, renown: 1 },
      estMinutes: 10,
      talk: {
        offer: 'Who could read it?',
        remind: 'About the ring.',
        accepted: 'Keep it in your pocket, not on your finger. I am not superstitious. Still.',
        progress: 'The ring, taken to Morwen.',
        report:
          'A clerk of the old court. Well. Then the court would have written them down. They wrote everything down, that lot.',
      },
    },
    {
      key: 'peat_name',
      row: 't4',
      title: 'Peat: a name',
      ask: "The Bog Court kept a book of its clerks, Morwen says, in the record room. It's a horrible place and I would not ask if there was another way. Find who had that ring, and come home. We'll have the kettle on.",
      ways: [
        {
          id: 'name',
          label: "Find the clerk's name in the Bog Court's record room",
          steps: [use(SM_SITES.records)],
        },
      ],
      reward: { coin: 380, renown: 3 },
      estMinutes: 25,
      talk: {
        offer: 'Is there a book of names?',
        remind: 'About the name.',
        accepted: 'If anybody in there tells you to stand, you stand. That is what I have heard.',
        progress: "The clerk's name, in the record room of the Bog Court.",
        report:
          'Wenna Tarrow. Second clerk. Went out one evening to post a letter. We buried her this morning, with the ring on, and Col said a few words, and they were nearly all the right ones. Thank you.',
      },
    },
  ]),
  ...stages('thread.last_planks', 'npc.col', [
    {
      key: 'planks_timber',
      row: 't5',
      title: 'Planks: the timber',
      ask: 'There used to be a walk from here to the end of the land. An old fellow still lives out there. I mean to mend it before he is too old to walk back. Six bog oak planks and I can cut the rest from what we have.',
      ways: [
        {
          id: 'planks',
          label: 'Bring six bog oak planks',
          steps: [deliver('item.bog_oak_plank', 6, 'npc.col')],
        },
      ],
      reward: { coin: 520, renown: 1 },
      estMinutes: 12,
      requires: [KNOWN_STILTWATER],
      talk: {
        offer: 'What are you building?',
        remind: 'About the planks.',
        accepted: 'Bog oak does not rot. It has already done all the rotting it is going to do.',
        progress: 'Six bog oak planks.',
        report: 'Lovely stuff. Give me a minute with the saw.',
      },
    },
    {
      key: 'planks_lay',
      row: 't5',
      title: 'Planks: lay them',
      ask: 'Eight gaps between here and the Last Posts. Eight planks. I would go myself, but the last time I went west of the stacks I lost a boot and most of a sandwich. Lay one at each gap and stand on it. If it holds you, it will hold him.',
      ways: [
        {
          id: 'lay',
          label: 'Lay eight planks on the way to the Last Posts',
          steps: [use(SM_SITES.gap, 8, { takes: 'item.walk_plank' })],
        },
      ],
      give: [{ item: 'item.walk_plank', qty: 8 }],
      reward: { coin: 240, renown: 2 },
      estMinutes: 18,
      talk: {
        offer: 'Are they cut?',
        remind: 'About laying the planks.',
        accepted: 'South, then west. Where the ground shakes, keep moving.',
        progress: 'Eight gaps, a plank in each, out to the Last Posts.',
        report: 'All eight? You never even got wet. No, you did. I can see. Well done anyway.',
      },
    },
    {
      key: 'planks_end',
      row: 't5',
      title: 'Planks: the last one',
      ask: 'Now somebody has to tell him. His name is Crake. Take him something hot. A fen stew, he will not open the door for less. Tell him the walk is mended and there is a chair here with nobody in it. He will say no. Tell him anyway.',
      ways: [
        {
          id: 'tell',
          label: 'Bring Crake a fen stew, and tell him',
          steps: [deliver('item.fen_stew', 1, 'npc.crake'), { kind: 'talk', npc: 'npc.crake' }],
        },
      ],
      reward: { coin: 420, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'Does he know?',
        remind: 'About Crake.',
        accepted: 'Do not let the stew get cold. He will mention it.',
        progress: 'A fen stew for Crake, and the news.',
        report:
          'He said no? He has been twice since. He sat in the chair, ate half my supper and told me the third plank squeaks. Best day we have had out here in years. Here.',
      },
    },
  ]),
];
