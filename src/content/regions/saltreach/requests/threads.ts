import { BOAT_BUILT_FLAG } from '../../../balance/boats';
import { MERROW_BUILT, TIDEWELL_BUILT } from '../../../world/dungeons/saltreach';
import { SR_REQUEST_FLAGS } from '../../../pois/saltreachRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { deliver, KNOWN_BRINE, reach } from './shared';

/**
 * Saltreach's five Threads (POW-M8-06 part C2b, regions/03-saltreach section 10): longer jobs of
 * about 45 minutes, told in stages, as Dawnmeadow's and Whisperwood's are. A stage is an authored
 * request offered once the stage before it is done; the last stage pays the most. The ledger counts
 * the Thread, not its stages.
 *
 * Givers: Perrin (t1) and Dagny are partner-eligible, so Dunstan carries t1 alone and the sail is
 * told through him (design/13). Ottilie carries t3 and Orrin is named in her words. Sister Ebb
 * is named in t5 and Gannet gives it.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */

type Stage = Omit<AuthoredRequest, 'thread'>;
const stages = (thread: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

export const SR_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.first_keel',
    title: 'Your First Keel',
    blurb: 'Dunstan will help you build a first boat, from timber to a maiden run to the Twins.',
    giver: 'npc.dunstan',
    stages: ['keel_timber', 'keel_sail', 'keel_run'],
    estMinutes: 45,
  },
  {
    id: 'thread.light_goes_out',
    title: 'The Light Goes Out',
    blurb:
      "Lampwick's lamp fails on stormy nights, and Abel wants to know why before the next one.",
    giver: 'npc.abel',
    stages: ['lamp_why', 'lamp_lens', 'lamp_watch'],
    estMinutes: 45,
  },
  {
    id: 'thread.ledger_seat',
    title: 'A Seat at the Ledger',
    blurb: 'Ottilie will give a trading seat to someone who has made a week of honest deals.',
    giver: 'npc.ottilie',
    stages: ['seat_week', 'seat_rival', 'seat_bargain'],
    estMinutes: 45,
  },
  {
    id: 'thread.merrow_wreck',
    title: 'The Wreck of the Merrow',
    blurb: 'Quill wants to know what sank the Merrow, and who is still aboard.',
    giver: 'npc.quill',
    stages: ['merrow_reach', 'merrow_hold', 'merrow_captain'],
    estMinutes: 45,
  },
  {
    id: 'thread.keepers_shanty',
    title: "The Keepers' Shanty",
    blurb:
      "Gannet is gathering the keepers' shanty verse by verse from the islands, and wants it sung.",
    giver: 'npc.gannet',
    stages: ['shanty_near', 'shanty_far', 'shanty_pool'],
    estMinutes: 45,
  },
];

export const SR_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.first_keel', [
    {
      key: 'keel_timber',
      row: 't1',
      giver: 'npc.dunstan',
      title: 'Keel: timber',
      ask: 'A first boat starts with wood, and wood starts with an axe. Fell six logs, any oak, and I will tell you what a skiff wants. Come back with a hull in your head.',
      ways: [
        {
          id: 'logs',
          label: 'Fell six logs',
          steps: [{ kind: 'gather', tag: 'logging', count: 6 }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'How does a keel start?',
        remind: 'About the timber.',
        accepted: 'Oak by the coast road. Axe first, tell me how it went after.',
        progress: 'Six logs, felled.',
        report:
          'A skiff takes twelve planks, two of pitch, four of rope and one sail. Perrin on Ropewalk Street cuts the canvas.',
      },
    },
    {
      key: 'keel_sail',
      row: 't1',
      giver: 'npc.dunstan',
      title: 'Keel: sail',
      ask: 'You cannot sail without cloth. Make a length of sail canvas, Fine work or better. Keep it by you, it goes into the hull.',
      ways: [
        {
          id: 'canvas',
          label: 'Make Fine sail canvas',
          steps: [
            {
              kind: 'craft',
              recipe: 'recipe.sail_canvas',
              minQuality: 1,
              into: 'boat.built.skiff',
            },
          ],
        },
      ],
      reward: { coin: 75, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Is the canvas cut?',
        remind: 'About the sail.',
        accepted: 'Perrin will show you the weave, if you ask. A loom helps.',
        progress: 'A length of Fine sail canvas.',
        report: 'That will take wind. Now the hull: twelve planks, two pitch, four rope.',
      },
    },
    {
      key: 'keel_run',
      row: 't1',
      giver: 'npc.dunstan',
      title: 'Keel: first run',
      ask: "Planks, pitch, rope and a sail: build the skiff in my dry dock, then take her out and put her on the Twins' beach. A boat is not a boat until it has been somewhere.",
      ways: [
        {
          id: 'maiden',
          label: 'Build a skiff and sail it to the Twins',
          steps: [
            { kind: 'flag', flag: `${BOAT_BUILT_FLAG}.skiff` },
            { kind: 'flag', flag: SR_REQUEST_FLAGS.maiden },
          ],
        },
      ],
      reward: { coin: 160, renown: 3, items: [{ item: 'item.pitch', qty: 4 }] },
      estMinutes: 15,
      marks: ['port_brine', 'twins'],
      talk: {
        offer: 'Is the skiff built?',
        remind: 'About the maiden run.',
        accepted:
          'The dry dock is behind the yard. The Twins are east across the water. Keep the shore close.',
        progress: 'A skiff, built, and a landing at the Twins.',
        report: 'Salt on her bow already. She is yours now, and so is the coast. Here.',
      },
    },
  ]),
  ...stages('thread.light_goes_out', [
    {
      key: 'lamp_why',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: why',
      ask: 'On stormy nights the lamp dims, then goes. The wind is no worse here than at the pier. It is the water. Go down the Tidewell under the lighthouse and see what the flood does to the sluice.',
      ways: [
        {
          id: 'well',
          label: 'Reach the upper cave of the Tidewell',
          steps: [reach(TIDEWELL_BUILT, 't1', 't2')],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      marks: ['lampwick'],
      requires: [KNOWN_BRINE],
      talk: {
        offer: 'Why does the lamp fail?',
        remind: 'About the Tidewell.',
        accepted: 'The hatch is by the lighthouse. Go at low tide, and keep your feet dry.',
        progress: 'The upper cave of the Tidewell.',
        report: 'So the flood climbs the shaft and wets the works. Then the lens wants a seal.',
      },
    },
    {
      key: 'lamp_lens',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: the lens',
      ask: 'The lens housing leaks and the wick drowns in it. A good tight lantern is the pattern for a new seal. Make me one, Fine work or better, and I will copy the joints.',
      ways: [
        {
          id: 'lantern',
          label: 'Make a Fine lantern',
          steps: [{ kind: 'craft', recipe: 'recipe.lantern', minQuality: 1 }],
        },
      ],
      reward: { coin: 75, renown: 1 },
      estMinutes: 15,
      requires: [{ awake: 'skill.tinkering' }],
      talk: {
        offer: 'What does the lens need?',
        remind: 'About the lantern.',
        accepted: 'Tibbet on Ropewalk Street can show you a tight joint.',
        progress: 'A Fine lantern.',
        report: 'Look at that seam. I can copy it. Now we wait for weather.',
      },
    },
    {
      key: 'lamp_watch',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: storm watch',
      ask: 'The seal is in. I would like it tested by someone who is not me. Take this flask of oil to the lighthouse after dark and keep the lamp lit through the night.',
      ways: [
        {
          id: 'watch',
          label: 'Take the oil to Lampwick after dark',
          steps: [
            {
              kind: 'carry',
              item: 'item.lantern_oil',
              place: 'lampwick.lighthouse',
              phases: ['night'],
            },
          ],
        },
      ],
      give: [{ item: 'item.lantern_oil', qty: 1 }],
      reward: { coin: 160, renown: 3, items: [{ item: 'item.lantern', qty: 1 }] },
      estMinutes: 15,
      marks: ['lampwick'],
      talk: {
        offer: 'Is the lens sealed?',
        remind: 'About the night watch.',
        accepted: 'Lampwick, any dark night. Cross at low tide or take the boat.',
        progress: 'The oil, to the lighthouse, after dark.',
        report: 'Lit till dawn, and dry. Thank you. I could sleep, almost.',
      },
    },
  ]),
  ...stages('thread.ledger_seat', [
    {
      key: 'seat_week',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: a week of deals',
      ask: 'The Company gives its seats to people who have shown they can bargain. Win three better prices at any counter on the coast, and I will count them toward your seat.',
      ways: [
        {
          id: 'haggle',
          label: 'Win three better prices in Saltreach',
          steps: [{ kind: 'perform', action: 'haggle', count: 3, land: 'saltreach' }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      requires: [{ awake: 'skill.bartering' }],
      talk: {
        offer: 'How does one earn a seat?',
        remind: 'About the haggling.',
        accepted: 'Any shop on the coast. Offer low, hold, and let them come to you.',
        progress: 'Three better prices.',
        report: 'You do not flinch. Good. The rival house comes next.',
      },
    },
    {
      key: 'seat_rival',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: the rival house',
      ask: 'A rival house undercuts us on salt and says it is luck. Sell five of your own crafted goods to any shop on the coast, fairly, so the Company can show it is no worse a trader.',
      ways: [
        {
          id: 'sell',
          label: 'Sell five crafted goods to shops in Saltreach',
          steps: [{ kind: 'sell', count: 5, land: 'saltreach' }],
        },
      ],
      reward: { coin: 75, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Who is the rival?',
        remind: 'About the sales.',
        accepted: 'Orrin posts the prices. Mind he sees you at the counter.',
        progress: 'Five crafted goods, sold on the coast.',
        report: 'Orrin saw. He will not say so, but the clerk is on our side now.',
      },
    },
    {
      key: 'seat_bargain',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: the bargain',
      ask: "A seat is a bargain struck in public, and the public is in the Hall on market day. Win three better prices on a market day, then bring me ten salt as the Company's first stock under your name.",
      ways: [
        {
          id: 'strike',
          label: 'Win three better prices on a market day, then bring ten salt',
          steps: [
            { kind: 'perform', action: 'haggle', count: 3, onMarketDay: true, land: 'saltreach' },
            deliver('item.salt', 10, 'npc.ottilie'),
          ],
        },
      ],
      reward: { coin: 160, renown: 3 },
      estMinutes: 15,
      marks: ['port_brine'],
      talk: {
        offer: 'Is the bargain struck?',
        remind: 'About the seat.',
        accepted: 'Market day, where people watch. A seat is as much reputation as coin.',
        progress: 'Three better prices on a market day, then ten salt.',
        report: 'Your name is in the Ledger. Sit down, and mind the books.',
      },
    },
  ]),
  ...stages('thread.merrow_wreck', [
    {
      key: 'merrow_reach',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the deck',
      ask: 'The Merrow went down off Wreck Isle and nobody on her was ever named in my book. Take a boat out, find the hulk and go through the first deck. Tell me what is written there.',
      ways: [
        {
          id: 'deck',
          label: 'Reach the second room of the wreck',
          steps: [reach(MERROW_BUILT, 'm1', 'm2')],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      marks: ['wreck_isle'],
      requires: [KNOWN_BRINE],
      talk: {
        offer: 'What happened to the Merrow?',
        remind: 'About the wreck.',
        accepted: 'Wreck Isle, east of the harbor. Wait for a calm day.',
        progress: 'Through the first deck of the Merrow.',
        report: 'She did not break on rock. She was left. Go further in.',
      },
    },
    {
      key: 'merrow_hold',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the hold',
      ask: 'Her cargo was never claimed. Go down into the hold, and bring me what the sea has not taken, so I can name the owner.',
      ways: [
        {
          id: 'hold',
          label: 'Reach the hold of the Merrow',
          steps: [reach(MERROW_BUILT, 'm1', 'm5')],
        },
      ],
      reward: { coin: 75, renown: 1 },
      estMinutes: 15,
      marks: ['wreck_isle'],
      talk: {
        offer: 'Was there cargo?',
        remind: 'About the hold.',
        accepted: 'The breach drops to the hold. Mind the floor, it tips.',
        progress: 'The hold of the Merrow.',
        report:
          'Salted, and sealed, and not a fish in it. Someone took pains. One more thing: the captain.',
      },
    },
    {
      key: 'merrow_captain',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the captain',
      ask: 'There is a captain in the stern who has not left. Face him. Whatever he is, he cannot be allowed to hold the ship, and I would like the port to hear how it ended.',
      ways: [
        {
          id: 'captain',
          label: 'Put the Drowned Captain down',
          steps: [{ kind: 'flag', flag: 'cleared:boss.drowned_captain' }],
        },
      ],
      reward: { coin: 170, renown: 3 },
      estMinutes: 15,
      marks: ['wreck_isle'],
      talk: {
        offer: 'Is the wreck at rest?',
        remind: 'About the captain.',
        accepted: 'The stern. Tilt the deck and wait for him to slide.',
        progress: 'The Drowned Captain, put down.',
        report: 'It is done. I will write her name in the book today. Thank you.',
      },
    },
  ]),
  ...stages('thread.keepers_shanty', [
    {
      key: 'shanty_near',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: first verses',
      ask: 'The keepers left a verse of their shanty in a stone on each island. The Twins and Lampwick are the near ones. Stand by each stone and learn it. Sister Ebb says the tide knows the tune.',
      ways: [
        {
          id: 'verses',
          label: 'Find the verses at the Twins and Lampwick',
          steps: [
            { kind: 'flag', flag: SR_REQUEST_FLAGS.verseTwins },
            { kind: 'flag', flag: SR_REQUEST_FLAGS.verseLampwick },
          ],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      marks: ['twins', 'lampwick'],
      talk: {
        offer: 'What was the shanty?',
        remind: 'About the verses.',
        accepted: 'By the landing on each island, a step inland. A boat will do, or a long swim.',
        progress: 'The verse stones at the Twins and Lampwick.',
        report: 'That is half. Two stones left, the far ones.',
      },
    },
    {
      key: 'shanty_far',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: far verses',
      ask: 'Wreck Isle and Gannet Rock hold the other two. The rock is the harder landing. Bring me both and I will put the whole tune together.',
      ways: [
        {
          id: 'far',
          label: 'Find the verses at Wreck Isle and Gannet Rock',
          steps: [
            { kind: 'flag', flag: SR_REQUEST_FLAGS.verseWreck },
            { kind: 'flag', flag: SR_REQUEST_FLAGS.verseGannet },
          ],
        },
      ],
      reward: { coin: 75, renown: 1 },
      estMinutes: 15,
      marks: ['wreck_isle', 'gannet_rock'],
      requires: [KNOWN_BRINE],
      talk: {
        offer: 'Are the last verses found?',
        remind: 'About the far verses.',
        accepted: 'Wreck Isle south of the Twins, Gannet Rock far to the south. Pick the weather.',
        progress: 'The verse stones at Wreck Isle and Gannet Rock.',
        report: 'All four. The words are on the plaque at the hall, if you forgot any.',
      },
    },
    {
      key: 'shanty_pool',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: the pool',
      ask: 'The keepers sang it at one place only, a pool under the Wyrmstair where they fed what lives there. Sing it there, as they did, and the old thing will hear.',
      ways: [
        {
          id: 'pool',
          label: "Sing the keepers' shanty at the Feeding Pool",
          steps: [{ kind: 'flag', flag: 'flag.feeding_shanty' }],
        },
      ],
      reward: { coin: 170, renown: 3 },
      estMinutes: 15,
      requires: [{ awake: 'skill.performance' }],
      talk: {
        offer: 'Is the tune whole?',
        remind: 'About the pool.',
        accepted: 'The Wyrmstair. Feed it first, then sing. Five fish, each in its own weather.',
        progress: 'The shanty, sung at the Feeding Pool.',
        report: 'It heard you. I do not say that lightly. Here.',
      },
    },
  ]),
];
