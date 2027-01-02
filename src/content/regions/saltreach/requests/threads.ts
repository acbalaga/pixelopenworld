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
      ask: 'Everybody who comes in here wants a boat by Tuesday. What you want first is a tree. Fell six logs, oak, whatever you like, and feel the weight of them. That is your boat. It is only in the wrong order.',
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
        accepted:
          'There is good oak along the coast road. Keep what you cut. You will be glad of it. And look at the grain when you are leaning on the axe. You will be asking it to float.',
        progress:
          'Six logs, felled. While you are out there, think about where you would go. That part is not silly. I build for it.',
        report:
          'Blisters? Good, let me see. Now. A skiff wants twelve planks, two of pitch, four of rope and one sail. Perrin on Ropewalk Street knows about the sail. Perrin will tell you that I said hull first. I did not. I said tree.',
      },
    },
    {
      key: 'keel_sail',
      row: 't1',
      giver: 'npc.dunstan',
      title: 'Keel: sail',
      ask: 'Without a sail it is a very nice trough. Make a length of sail canvas, Fine work or better, and keep hold of it, because it goes in with the rest when you build her. Sew it as if you were going to be a long way out when you needed it. You are.',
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
        accepted:
          'You will want a loom. Perrin will show you the weave if you ask, and will go on showing you after you have stopped asking.',
        progress: 'One length of Fine sail canvas. Keep it dry. Keep it away from that cat.',
        report:
          'Let me put my back against it. Yes. That will take you somewhere. Now the hull: twelve planks, two pitch, four rope. Do not rush at it. It is the only first boat that you will ever build.',
      },
    },
    {
      key: 'keel_run',
      row: 't1',
      giver: 'npc.dunstan',
      title: 'Keel: first run',
      ask: 'My dry dock is yours. Planks, pitch, rope, sail. Then take her out and put her nose up on the beach at the Twins, and get out, and stand there. I have built a lot of boats, and none of them was a boat until somebody stood on the other side and looked back at it.',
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
          'The dry dock is behind the yard, and the Twins are east across the water. Keep the shore close the first time. After that, I cannot stop you, and I would not want to.',
        progress:
          'A skiff, built by you, and a landing at the Twins. I am not watching for you. I have only moved my stool.',
        report:
          'There is salt on her already. Did you look back? They always look back. Then that is that. You can go anywhere there is water now, and nobody can tell you that you need a reason. Take these. She will want them, some day.',
      },
    },
  ]),
  ...stages('thread.light_goes_out', [
    {
      key: 'lamp_why',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: why',
      ask: 'On a bad night the lamp goes dim, and then it goes. I have changed the wick. I have changed the oil. I have apologized to it. Then I put my hand on the floor, and the floor was shaking. It is the water. Go down the Tidewell, under the tower, and see what the sea does in there when it thinks that nobody is about.',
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
        accepted:
          'The hatch is beside the lighthouse. Go at low tide. If you hear it breathe in, come up.',
        progress:
          'The upper cave of the Tidewell. I have been sitting with my hand flat on the floor. It is oddly good company.',
        report:
          'Right up the shaft, and into the works? So it has been putting its hand over the lamp. All this time I thought that it was something I had done. Then what we want is a better seal round the glass.',
      },
    },
    {
      key: 'lamp_lens',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: the lens',
      ask: 'The housing leaks, and the wick drowns in it. I cannot make a joint that tight. I have big hands. But I can copy one. Make a lantern, Fine work or better, and I will sit and look at how it is put together until I have got it.',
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
        accepted:
          'Tibbet, on Ropewalk Street, makes a tight joint. Ask to be shown. You will be handed the other end of something. That is how it starts.',
        progress:
          'One lantern, Fine or better. I have cleared the table, and found the table. I had forgotten that it was green.',
        report:
          'Look at that seam. You could keep soup in there. I have copied it, and I have filled the housing with water to test it, and it is still full, and I am so pleased that I have not poured it out. Now we want some weather.',
      },
    },
    {
      key: 'lamp_watch',
      row: 't2',
      giver: 'npc.abel',
      title: 'Lamp: storm watch',
      ask: 'The seal is in. I would like somebody else to light it. If it goes out with me standing there, I will think that it is me. If it goes out with you there, we will both know that it is not. Take this flask to the lighthouse, after dark.',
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
        accepted:
          'Lampwick, on any dark night. Cross at low tide, or come by boat. I have left the good chair out, and a blanket. You will not need to do anything. That is the job.',
        progress:
          'The oil, to the lighthouse, after dark. I am going to lie down. I am going to lie down and not listen.',
        report:
          "I slept. Do you understand me? I lay down and I shut my eyes, and it was morning, and there it still was, burning away in the sun like a fool. I have not done that in years. Take this one. I have written it up. 'Quiet night.' It was the best one yet.",
      },
    },
  ]),
  ...stages('thread.ledger_seat', [
    {
      key: 'seat_week',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: a week of deals',
      ask: 'There are nine chairs at our table, and one of them is empty. It was empty when I came. The Company does not sell it, and it does not give it away. Win three better prices, at any counter on this coast, and I will begin to wonder about you.',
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
        accepted:
          'Say a low number. Then say nothing. People will pay a great deal to end a silence. I have built a career on it.',
        progress:
          'Three better prices. I have had the chair dusted. It means nothing. It is dusted on Mondays.',
        report:
          'Three. And one of them was Orrin, who has not come down in price since before I got here. I was going to say well done. I think that I shall say, go on.',
      },
    },
    {
      key: 'seat_rival',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: the rival house',
      ask: 'There is another house that undersells us on salt, and they say it is luck. I want to show this coast what a fair trade looks like, in case it has forgotten. Sell five things that you made yourself, over any counter down here. Ask what they are worth. Not more. Nobody will know what to do.',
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
        accepted:
          'Any shop on the coast, and your own work. And sell one of them where Orrin can see. He will not say anything. He will say it to everybody.',
        progress:
          'Five things you made, sold on the coast. Their man came in to look at our prices, and he stayed for tea. He looked tired.',
        report:
          'Orrin told the fish stall, and the fish stall told the harbor. Honest weight, honest price, they said, as if it was a new invention. Their man has asked me for a job. Now there is only the last part, and it is done standing up.',
      },
    },
    {
      key: 'seat_bargain',
      row: 't3',
      giver: 'npc.ottilie',
      title: 'Seat: the bargain',
      ask: 'A seat is a bargain that you strike in public, so that nobody can say later that they did not see. On a market day, in front of everybody, win three better prices. Then bring me ten salt. It goes down in the book as the first stock ever held in your name. I have sharpened a pen.',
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
        accepted:
          'Market day, when the Hall is full. You will want to whisper. Do not. Let them hear you be fair.',
        progress:
          'Three better prices on a market day, then ten salt. I have had the chair dusted. Yes. I know what day it is.',
        report:
          'Sit. No, in the chair. There. Four hundred years of names in that book, and I have just written yours, and my hand was perfectly steady until the last letter. You need not come to the meetings. Nobody does. We only like to know that we could.',
      },
    },
  ]),
  ...stages('thread.merrow_wreck', [
    {
      key: 'merrow_reach',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the deck',
      ask: 'I write down who came in, and who went out, and who did not. There is one ship in the third column with no reason beside it. The Merrow, off Wreck Isle. I have left a space for it all my working life. Go out, and get through the first deck, and tell me how she lies.',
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
        accepted:
          'Wreck Isle, east of the harbor. Pick a calm day. I can see the isle from the tower. I shall not be able to see you, but I shall be looking.',
        progress:
          'Through the first deck of the Merrow. I have got the page open. I have put a cup on it, so that it stays open.',
        report:
          'Not broken on the rocks? Boats stowed, and everything tied down? Then nobody was wrecked at all. Somebody tidied up, and then left. You do not do that if you are frightened. Go further in, if you can bear to.',
      },
    },
    {
      key: 'merrow_hold',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the hold',
      ask: 'She was carrying something, and nobody ever came to ask for it. In my experience people will row out in a storm for a lost umbrella. Get down into the hold, and tell me what it was that nobody wanted to be asked about.',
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
        accepted:
          'There is a breach that drops you through to the hold. The floor tips. It will wait until you trust it.',
        progress:
          'The hold of the Merrow. I went through the old manifests. They say fish. They say it in very careful writing.',
        report:
          "Salted and sealed, and not one fish in it. Then whoever wrote 'fish' knew. I am going to have to think about that for a while. And you say that there is somebody still aboard.",
      },
    },
    {
      key: 'merrow_captain',
      row: 't4',
      giver: 'npc.quill',
      title: 'Merrow: the captain',
      ask: 'There is a captain in the stern, who did not leave when he could have. I have known a few like that. Nobody has ever told him that it is over, so he is still at it, poor man. Go and tell him. It will not be with words. I am sorry to ask.',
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
        accepted:
          'The stern. The deck tilts, and he slides with it, and that is your moment. Be quick about it. I think that he would want you to be.',
        progress:
          'The Drowned Captain, put to rest. I have filled the pen twice. I keep letting it dry.',
        report:
          'Then he has been relieved. I have written it in, the whole space, right to the edge. Merrow. Arrived. It is not strictly true. I am the harbormaster, and I say that it is. Thank you. Take this, and leave me here with the book for a minute.',
      },
    },
  ]),
  ...stages('thread.keepers_shanty', [
    {
      key: 'shanty_near',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: first verses',
      ask: 'There was a shanty that only the keepers knew, and they were so afraid of losing it that they cut it in stone, a verse to an island, and then they forgot to tell anybody. The near ones are at the Twins and at Lampwick. Stand by each one until you have got it.',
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
        accepted:
          'A step inland from the landing, on both of them. Go by boat, or it is a long swim. Learn it out loud. There is nobody out there to mind but the seals, and they are kinder than people.',
        progress:
          'The verse stones at the Twins and Lampwick. I have only ever known the one line, and I have been singing it since I was six. I would like to find out what it is about.',
        report:
          'Oh, that is where it goes. I had it going up, and it goes DOWN. Forty years I have sung that wrong, off this pier, to everybody. And nobody said. That is two. There are two more, and they are further.',
      },
    },
    {
      key: 'shanty_far',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: far verses',
      ask: 'Wreck Isle has the third verse, and Gannet Rock has the last, and the Rock does not like visitors. I was named for it. My mother said that it was because I was difficult to land on. Bring me both, and we can hear the whole of it.',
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
        accepted:
          'Wreck Isle is south of the Twins, and Gannet Rock is a long way south of that. Choose your weather. The stones are not going anywhere. That was the whole idea of them.',
        progress:
          'The verse stones at Wreck Isle and Gannet Rock. If the Rock will not let you land, go round the back and do not look at it.',
        report:
          'Sing it. Quietly. No. Wait. Let me shut the door. Again, from the top. Well. It was never about fish at all, was it. If you lose any of it, it is on the plaque by the hall. It was there the whole time, and I have been leaning on it.',
      },
    },
    {
      key: 'shanty_pool',
      row: 't5',
      giver: 'npc.gannet',
      title: 'Shanty: the pool',
      ask: 'There was only one place that they sang it right through. There is a pool under the Wyrmstair where they used to feed something, and it used to come up, and nobody now will tell me what it was. I do not think that it was ever for us to hear. Go and sing it where it belongs.',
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
        accepted:
          'The Wyrmstair. Feed it first. Five fish, each from its own weather. You would not sing at somebody on an empty stomach. Theirs, I mean.',
        progress:
          'The shanty, at the Feeding Pool, under the Wyrmstair. I have been sitting on the end of the pier with my feet in the water. I thought I might feel it.',
        report:
          'Do not tell me. Or do. No, do not. I was on the pier, and every fish in the harbor turned round and faced the same way, and then they went back to what they were doing. So somebody heard. This is for you. I am going to go and sing it, going down.',
      },
    },
  ]),
];
