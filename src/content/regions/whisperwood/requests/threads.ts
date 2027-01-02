import { WENDING_BUILT } from '../../../world/dungeons/whisperwood';
import { WW_REQUEST_FLAGS, WW_ROAD_MARKS } from '../../../pois/whisperwoodRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { deliver, KNOWN_WOOD, reach } from './shared';

/**
 * Whisperwood's Threads (POW-M8-03C2, regions/02-whisperwood section 10): longer jobs of about 45
 * minutes, told in stages, as Dawnmeadow's are. A stage is an authored request offered once the
 * stage before it is done; the last stage pays the most. The ledger counts the Thread, not its
 * stages.
 *
 * The Mapmaker's Road (t4) walks the region's points of interest, so it came with them in part C3.
 * Silk and Salt (t5) ends at Port Brine, so it came once the regions joined (POW-M8-10). Wynn is
 * partner-eligible, so t5 is Osric's alone (design/13), and Ottilie at the Brine Ledger takes the
 * silk at the other end.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */

type Stage = Omit<AuthoredRequest, 'thread'>;
const stages = (thread: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

export const WW_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.root_walk',
    title: 'Lights on the Root Walk',
    blurb: 'The lamps on the Root Walk keep going out, and Wick wants the road lit end to end.',
    giver: 'npc.wick',
    stages: ['rw_why', 'rw_refit', 'rw_relight'],
    estMinutes: 45,
  },
  {
    id: 'thread.wardens_oath',
    title: "The Wardens' Oath",
    blurb: 'Ysolde will take a new Warden who can tame, feed and stand a night at the pens.',
    giver: 'npc.ysolde',
    stages: ['oath_tame', 'oath_feed', 'oath_watch'],
    estMinutes: 45,
  },
  {
    id: 'thread.bowyers_yew',
    title: "The Bowyer's Yew",
    blurb:
      'Hob wants a stave from a yew old enough for a master bow, cut without killing the tree.',
    giver: 'npc.hob',
    stages: ['yew_find', 'yew_stave', 'yew_bow'],
    estMinutes: 45,
  },
  {
    id: 'thread.mapmakers_road',
    title: "The Mapmaker's Road",
    blurb:
      'A Warden went out to chart an old road across the wood and did not come back. Greythorn wants her map finished.',
    giver: 'npc.greythorn',
    stages: ['road_map', 'road_marks', 'road_end'],
    estMinutes: 45,
  },
  {
    id: 'thread.silk_and_salt',
    title: 'Silk and Salt',
    blurb:
      'Osric wants a trade run made: Whisperwood silk down to Port Brine, and salt back up the road.',
    giver: 'npc.osric',
    stages: ['silk_bolts', 'silk_brine', 'silk_salt'],
    estMinutes: 45,
  },
];

export const WW_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.root_walk', [
    {
      key: 'rw_why',
      row: 't1',
      giver: 'npc.wick',
      title: 'Root Walk: why',
      ask: 'The posts on the Root Walk go out before midnight. All of them, one after another, like people leaving a party. Wind does not do that. The fog does, and the fog comes off the Wending. I want somebody to stand in the first fog room in there and tell me what it is like. I would go. My knees would not.',
      ways: [
        {
          id: 'fog',
          label: 'Reach the first fog room of the Wending',
          steps: [reach(WENDING_BUILT, 'w1', 'w2')],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      marks: ['wending'],
      requires: [KNOWN_WOOD],
      talk: {
        offer: 'Why do the lamps keep going out?',
        remind: 'About the fog.',
        accepted:
          'North of the Root Walk. Go in while it is thin, and come back out by the way you went in, even if another way looks friendlier.',
        progress:
          'The first fog room in the Wending. Stand in it for a bit. I want to know if your sleeves get wet.',
        report:
          'Look at you, you are dripping. Then it is the damp, and it is not that I have been trimming them wrong for eleven years. You have no idea how glad I am that you are wet.',
      },
    },
    {
      key: 'rw_refit',
      row: 't1',
      giver: 'npc.wick',
      title: 'Root Walk: refit',
      ask: 'It is no good putting an open flame out there. Fidget has a hanging lantern that keeps the damp out. Fidget also has one that whistles, so be clear about which one you want. Six of the ones that do not whistle, and I will fit the posts.',
      ways: [
        {
          id: 'lanterns',
          label: 'Bring hanging lanterns',
          steps: [deliver('item.hanging_lantern', 6, 'npc.wick')],
        },
      ],
      reward: { coin: 110, coinBefore: 60, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What do the posts need?',
        remind: 'About the lanterns.',
        accepted:
          "Any tinker's bench will do. Fidget will show you how, and then show you three other things. Set aside an afternoon.",
        progress:
          'Six hanging lanterns. I have cleaned the hooks. Then I cleaned them again, to have something to do.',
        report:
          'Shake it. Go on. Not a rattle. I will have them up by dusk. I might not even sit down first.',
      },
    },
    {
      key: 'rw_relight',
      row: 't1',
      giver: 'npc.wick',
      title: 'Root Walk: relight',
      ask: 'They are up, and they are dry, and I find that I cannot do it. I have lit that road by myself for eleven years, and if they go out again I would like it not to be me who did it. Take this flask down to the Root Walk, after dark, and light the first post. If that one holds, the rest will.',
      ways: [
        {
          id: 'light',
          label: 'Take the oil to the Root Walk after dark',
          steps: [
            {
              kind: 'carry',
              item: 'item.lantern_oil',
              place: 'whisperwood.root_walk',
              phases: ['night'],
            },
          ],
        },
      ],
      give: [{ item: 'item.lantern_oil', qty: 1 }],
      reward: { coin: 140, renown: 3, items: [{ item: 'item.hanging_lantern', qty: 4 }] },
      estMinutes: 15,
      marks: ['root_walk'],
      talk: {
        offer: 'Are the lanterns ready?',
        remind: 'About the first post.',
        accepted:
          'North of Mossgate, where the road comes out from under the roots. At night. Light it, and then do not stand there watching it. It can tell.',
        progress:
          'The oil, to the Root Walk, after dark. I will be here. I am not looking out of the window. I am near the window.',
        report:
          'All of them. End to end. I went out at dawn, and there they still were, in broad daylight, looking silly. I did not put them out for an hour. Take these. They are spares. I have never in my life had spares.',
      },
    },
  ]),
  ...stages('thread.wardens_oath', [
    {
      key: 'oath_tame',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: a companion',
      ask: 'There is no test at a desk. A Warden is somebody that an animal has decided about. Win one over, any kind, and come back here with it. What you think of yourself I can hear later. I want to see what it thinks.',
      ways: [
        {
          id: 'tame',
          label: 'Tame a creature',
          steps: [{ kind: 'tame', conditions: 1 }],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      requires: [{ awake: 'skill.taming' }],
      talk: {
        offer: 'How does one become a Warden?',
        remind: 'About the companion.',
        accepted:
          'Find out what it wants, which is not always food. Then wait for longer than you think is sensible.',
        progress:
          'One creature, tamed. Mine took a whole winter. She bit me on the last day, just so that I knew.',
        report:
          'Look at where it is standing. Half a step behind you, and watching me. That will do. That will do very well. There is more, when you want it.',
      },
    },
    {
      key: 'oath_feed',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: feed the wolves',
      ask: 'People think that we hate the Fog Wolves. In a hard winter we carry meat out to them, at night, and nobody in the village knows, and now you do. They are less trouble to somebody they remember. Feed two, by hand.',
      ways: [
        {
          id: 'feed',
          label: 'Feed two Fog Wolves by hand',
          steps: [{ kind: 'feed', creature: 'creature.fog_wolf', count: 2 }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What next?',
        remind: 'About the wolves.',
        accepted:
          'Meat, held low, on a flat hand. Look at the ground in front of them. You are allowed to be frightened. They only mind if you pretend not to be.',
        progress:
          'Two Fog Wolves, fed from your hand. Count your fingers after the first one. It makes the second one easier.',
        report:
          'They ate, and they left, and they did not say thank you. Some day you will be out there in the fog, and one will look at you, and then it will look somewhere else. That is the thank you.',
      },
    },
    {
      key: 'oath_watch',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: the night watch',
      ask: 'The last of it is a night at the pens. Most of it is standing still. You will hear things, and nearly all of them will be you. Three creatures will come that are not you. See to them after dark, and then there are some words to say.',
      ways: [
        {
          id: 'watch',
          label: 'Put three creatures down after dark',
          steps: [{ kind: 'defeat', count: 3, phases: ['dusk', 'night'] }],
        },
      ],
      reward: { coin: 140, renown: 3, items: [{ item: 'item.potion_health_m', qty: 2 }] },
      estMinutes: 15,
      marks: ['wardens_lodge'],
      talk: {
        offer: 'Am I ready for the watch?',
        remind: 'About the watch.',
        accepted:
          "Keep a rail at your back. Eat before, not during. At about two o'clock you will feel certain that you are somewhere else. You are not. Stamp your feet.",
        progress:
          'Three creatures, after dark. I am awake too, if that helps. I am always awake. Nobody tells you that part until after.',
        report:
          'Say it after me. I will not be the only one. There, that is the whole oath. You thought that it would be longer. You are a Warden of the Fog, and you may go to bed. Take these.',
      },
    },
  ]),
  ...stages('thread.bowyers_yew', [
    {
      key: 'yew_find',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: find the tree',
      ask: 'Corran says that there is a yew in the old wood that was old when Mossgate was four huts and an argument. West of the north road. I have made bows all my life, and I have never cut one from a tree that had a say in the matter. Go and find out if it is really there.',
      ways: [
        {
          id: 'find',
          label: 'Stand under the old yew',
          steps: [{ kind: 'flag', flag: WW_REQUEST_FLAGS.yew }],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      requires: [KNOWN_WOOD],
      talk: {
        offer: 'Where would you get a master bow?',
        remind: 'About the yew.',
        accepted:
          'West of the north road, past the path to the Lodge. It is dark under it, and nothing grows there, and you will lower your voice.',
        progress: 'The old yew. Take nothing. Only stand there for a minute and tell me about it.',
        report:
          'You lowered your voice just now, telling me. It is real, then. Now I have to ask it for something, and I have never been any good at that.',
      },
    },
    {
      key: 'yew_stave',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: the stave',
      ask: 'I will not have that tree felled. I would sooner make spoons. But you can take one stave from the side of a living yew and it will close over, if you know timber, and if you ask. Do it the way that Corran would. He talks to them. He thinks that nobody knows.',
      ways: [
        {
          id: 'cut',
          label: 'Cut a stave from the living yew',
          steps: [{ kind: 'flag', flag: WW_REQUEST_FLAGS.stave }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      requires: [{ awake: 'skill.logging' }],
      talk: {
        offer: 'How do I take the stave?',
        remind: 'About the stave.',
        accepted:
          'From the side away from the wind, long and shallow. It wants a practised hand with an axe. Say something first. It does not matter what.',
        progress:
          'One stave, and the yew still standing. Tell it that the bow is going to be looked after.',
        report:
          'Smell that. No, closer. Four hundred years, and it smells like a cut apple. It goes up on the rack, and I am not to touch it until it is dry. Tell me if you see me touching it.',
      },
    },
    {
      key: 'yew_bow',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: the bow',
      ask: 'It is on the rack. I have touched it twice. While it dries, I want to see that there is somebody who can do right by it, because my hands shake now in the mornings, and I have not told the young ones. A longbow. Superior work. Take as long as you like.',
      ways: [
        {
          id: 'bow',
          label: 'Bring a Superior longbow',
          steps: [deliver('item.bow_long', 1, 'npc.hob', 2)],
        },
      ],
      reward: { coin: 160, renown: 3, items: [{ item: 'item.oil_keenness', qty: 2 }] },
      estMinutes: 15,
      talk: {
        offer: 'Is the stave ready?',
        remind: 'About the bow.',
        accepted:
          'Nobody ever made a good bow quickly. They made a bow, and then they made the good one.',
        progress:
          'A longbow, Superior or better. I am at the range. I am telling everybody that it is the cold that does it.',
        report:
          'Give it here. Oh, you did that. That was not luck, all the way down the belly like that. Then when the yew is dry it will be four hands, mine and yours. Yours for the fine work. Take these, and do not tell anybody that I sat down.',
      },
    },
  ]),
  ...stages('thread.mapmakers_road', [
    {
      key: 'road_map',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the map',
      ask: 'There was a Warden who went out to chart the old road, and she did not come back to the Lodge. That was before me. They kept her hook in the hall with nothing on it, and I have hung my coat beside it for thirty years. Her last camp was out west, past the pines. If there is anything left of her map, I would like to see her handwriting.',
      ways: [
        {
          id: 'camp',
          label: "Find the Warden's old camp",
          steps: [{ kind: 'flag', flag: WW_REQUEST_FLAGS.mapCamp }],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      requires: [KNOWN_WOOD, { awake: 'skill.cartography' }],
      talk: {
        offer: 'Who charted the old road?',
        remind: 'About the camp.',
        accepted:
          'West, and then a little north. You are looking for a cold fire, and a crate that nobody came back for.',
        progress: 'The old camp, west of the Lodge. Go gently. Nobody has been in to tidy.',
        report:
          'Half a map. Look, she pressed so hard that it went through. And she has put a duck on the lake. There is no need for a duck. She cut a mark at every turning. Let us go and find out where she was going.',
      },
    },
    {
      key: 'road_marks',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the marks',
      ask: 'She drew four marks. One by a giant tree that has fallen down, one by a stump with names cut in it, one by the stag stone and one by the deer stones. Three will do. With three I can draw the road between them, and I will know how she thought.',
      ways: [
        {
          id: 'read',
          label: 'Read three of the road marks',
          steps: [{ kind: 'read', fixtures: WW_ROAD_MARKS, count: 3 }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Where are the marks?',
        remind: 'About the marks.',
        accepted:
          'The fallen giant is north east of the Lodge. The stones are out east, past the Hushbrook. She cut them at the height of her own eyes. She was not tall.',
        progress:
          'Three of the four road marks. Touch the cut, and you can feel which way she was facing.',
        report:
          'She went round that bog. Nobody had told her that it was there. She worked it out from the grass. I have been doing this for thirty years, and I would have gone straight in. It runs east, then, right out to the edge of the wood.',
      },
    },
    {
      key: 'road_end',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the end',
      ask: 'So walk it. Walk wide of it, too, the way that she would have, looking at everything. It ends at the Fern ledge. I want the ground all round it, and then I want somebody to stand where she was going and look at what she wanted to see.',
      ways: [
        {
          id: 'walk',
          label: 'Chart the wood, then stand at the road end',
          steps: [
            { kind: 'explore', blocks: 40, land: 'whisperwood' },
            { kind: 'flag', flag: WW_REQUEST_FLAGS.roadEnd },
          ],
        },
      ],
      reward: { coin: 160, renown: 3, items: [{ item: 'item.potion_swift', qty: 2 }] },
      estMinutes: 15,
      talk: {
        offer: 'Where does the road end?',
        remind: 'About the road end.',
        accepted:
          'The Fern ledge, far out east. Chart as you go. Stop for things. She stopped for a duck.',
        progress:
          'Chart the wood, then stand on the Fern ledge. There is no hurry at all. It has waited longer than either of us.',
        report:
          'Is that what it looks like? All that sky. She would have sat down. Well. I have joined your half to hers, and I have put her name on it, and it is hanging on her hook. And I drew the duck in again. It seemed wrong to leave it out. These are for you.',
      },
    },
  ]),
  ...stages('thread.silk_and_salt', [
    {
      key: 'silk_bolts',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the bolts',
      ask: 'Port Brine will pay a silly price for silk. They have everything else down there. They have fish they cannot even name. Four lengths of silk cloth, and I am going to do something that I have been putting off for longer than I like, and trade with somebody I cannot see.',
      ways: [
        {
          id: 'weave',
          label: 'Bring Osric four silk cloth',
          steps: [deliver('item.silk_cloth', 4, 'npc.osric')],
        },
      ],
      reward: { coin: 130, renown: 1 },
      estMinutes: 15,
      requires: [KNOWN_WOOD],
      talk: {
        offer: 'What does the coast buy?',
        remind: 'About the silk.',
        accepted:
          'The webs hang in the dark, under the deep wood. Cut them whole. A torn one weaves up like a bad excuse.',
        progress:
          'Four lengths of silk cloth. I wrote her a letter. Then I wrote it again with fewer compliments.',
        report:
          'Feel that. It is like holding nothing. Now it has to go to the coast, and my cart lost a wheel the last time that it was asked to go downhill. So I wondered about you.',
      },
    },
    {
      key: 'silk_brine',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the run',
      ask: 'Here. I have wrapped it twice. It goes to Ottilie, at the Brine Ledger in Port Brine. Go through Dawnmeadow and down the coast road, or round by sea from the cove, if you have a boat. Look at things on the way. Just do not sell it to anybody, however nicely they ask. They will ask nicely.',
      ways: [
        {
          id: 'carry',
          label: 'Take four silk cloth to Ottilie in Port Brine',
          steps: [deliver('item.silk_cloth', 4, 'npc.ottilie')],
        },
      ],
      give: [{ item: 'item.silk_cloth', qty: 4 }],
      reward: { coin: 140, renown: 1 },
      estMinutes: 15,
      marks: ['port_brine'],
      talk: {
        offer: 'How do I get it to the coast?',
        remind: 'About the run.',
        accepted:
          'The coast road leaves Dawnmeadow on the east side. And when she starts to frown, that is only how she does sums.',
        progress:
          'Four silk cloth, into the hands of Ottilie. Not to the shop. Into her hands. I have a feeling about her.',
        report:
          'She paid! Every coin, and a note. It says, adequate, send more. I have put it in a frame. Now. I cannot have a road that only goes one way.',
      },
    },
    {
      key: 'silk_salt',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the salt',
      ask: 'Up here salt is dear. Down there they sweep it off the step. So bargain at a counter on the coast, win one better price, and then bring me back six salt. If you pay what they ask, they will worry that you are unwell.',
      ways: [
        {
          id: 'salt',
          label: 'Win a better price at a counter in Saltreach, then bring Osric six salt',
          steps: [
            { kind: 'perform', action: 'haggle', count: 1, land: 'saltreach' },
            deliver('item.salt', 6, 'npc.osric'),
          ],
        },
      ],
      reward: { coin: 220, renown: 3, items: [{ item: 'item.silk_cloth', qty: 2 }] },
      estMinutes: 15,
      marks: ['port_brine'],
      talk: {
        offer: 'What do I bring back?',
        remind: 'About the salt.',
        accepted:
          'The quay sells it by the sack. Name a price that makes you blush, and then wait. The waiting is the bargaining. Everything else is only talking.',
        progress:
          'One better price won on the coast, and six salt. I have cleared a shelf. I have labeled the shelf.',
        report:
          'Silk down and salt up, and coin at both ends. That is not a delivery. That is a trade road, and it has your boots on it. Keep two lengths. And there is a second note from her. It says, acceptable. I had to sit down.',
      },
    },
  ]),
];
