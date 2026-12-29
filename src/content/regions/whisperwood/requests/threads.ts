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
      ask: 'The posts on the Root Walk go out before midnight, every one, and the wind does not do that. The fog does. It comes off the Wending. Go into the first fog room and see what it is like in there.',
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
        accepted: 'North of the Root Walk. Go when the fog is down, and come back the same way.',
        progress: 'The first fog room of the Wending.',
        report: 'Wet enough to drown a wick. Then the posts want closed lanterns, not open flames.',
      },
    },
    {
      key: 'rw_refit',
      row: 't1',
      giver: 'npc.wick',
      title: 'Root Walk: refit',
      ask: 'Open flames will not do. Fidget showed me a hanging lantern that keeps the damp out. Make six of them and bring them here, and I will fit the posts.',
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
        accepted: 'Any tinker can make them. Fidget will show you, if you ask nicely.',
        progress: 'Six hanging lanterns.',
        report: 'Good and tight. I will have them up by dusk.',
      },
    },
    {
      key: 'rw_relight',
      row: 't1',
      giver: 'npc.wick',
      title: 'Root Walk: relight',
      ask: 'Lanterns up, and every one dry. Take this flask down the Root Walk after dark and light the first post. If it holds, the rest will.',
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
        accepted: 'North of Mossgate, where the road leaves the roots. Night, mind.',
        progress: 'The oil, to the Root Walk, after dark.',
        report:
          'Lit end to end, and still lit at dawn. That has not happened in years. Take these.',
      },
    },
  ]),
  ...stages('thread.wardens_oath', [
    {
      key: 'oath_tame',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: a companion',
      ask: 'A Warden keeps a beast that trusts them. Tame one, any of them, and bring yourself back here with it.',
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
        accepted: 'Patience and the right food. The beast decides, not you.',
        progress: 'A creature, tamed.',
        report: 'It looks at you the right way. Good. Next.',
      },
    },
    {
      key: 'oath_feed',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: feed the wolves',
      ask: 'We do not only drive the Fog Wolves off. We feed them when the winter is hard, so they remember us. Feed two by hand.',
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
        accepted: 'Meat, held low. Do not look them in the eye.',
        progress: 'Two Fog Wolves, fed by hand.',
        report: 'They ate and walked away. That is the whole of the craft.',
      },
    },
    {
      key: 'oath_watch',
      row: 't2',
      giver: 'npc.ysolde',
      title: 'Oath: the night watch',
      ask: 'Last, a night at the pens. Put down three creatures that come for them after dark, and the oath is yours.',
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
        accepted: 'Back to the rail. The dark is longer than it looks.',
        progress: 'Three creatures, after dark.',
        report: 'Then say the words after me. You are a Warden of the Fog now. Take these.',
      },
    },
  ]),
  ...stages('thread.bowyers_yew', [
    {
      key: 'yew_find',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: find the tree',
      ask: 'There is a yew in the old wood older than Mossgate, Corran says, west of the north road. A bow from that would outlive us both. Find it.',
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
        accepted: 'West of the north road, past the Lodge path. You will know it.',
        progress: 'The old yew, in the old wood.',
        report: 'Still standing. Good. Now the hard part.',
      },
    },
    {
      key: 'yew_stave',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: the stave',
      ask: 'I will not have that tree felled. A stave can be cut from the side of a living yew by someone who knows timber. Go back and take one, the way Corran would.',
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
        accepted: 'From the side away from the wind. It takes a practised hand with an axe.',
        progress: 'A stave cut from the yew, and the yew still standing.',
        report: 'Clean cut, and the tree will heal over it. Now season it and make the bow.',
      },
    },
    {
      key: 'yew_bow',
      row: 't3',
      giver: 'npc.hob',
      title: 'Yew: the bow',
      ask: 'The stave is seasoning on my rack. While it dries, show me you can make the bow it deserves. A longbow, Superior work.',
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
        accepted: 'Woodworking, and no hurry. A rushed bow is firewood.',
        progress: 'A longbow, Superior or better.',
        report:
          "That is a bowyer's work. Come and see the yew strung when it is dry. Take these meanwhile.",
      },
    },
  ]),
  ...stages('thread.mapmakers_road', [
    {
      key: 'road_map',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the map',
      ask: 'One of ours went out to chart the old road and never came back to the Lodge. Her last camp was west of here, past the pines. If anything of her map is left there, I want to see it.',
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
          'West, then a little north. Look for a cold fire and a crate nobody came back for.',
        progress: "The Warden's old camp, west of the Lodge.",
        report:
          'Half a map, and her marks on it. She cut a sign at every turn of the road. Find them.',
      },
    },
    {
      key: 'road_marks',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the marks',
      ask: 'Her map shows four marks: by a fallen giant, by a stump cut with names, by the stag stone and by the deer stones. Read three and I can draw the road between them.',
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
        accepted: 'The giant is north east of the Lodge. The stones are east, past the Hushbrook.',
        progress: 'Three of the four road marks.',
        report: 'That is the road, near enough. It runs east to the edge of the wood.',
      },
    },
    {
      key: 'road_end',
      row: 't4',
      giver: 'npc.greythorn',
      title: 'Road: the end',
      ask: 'Walk it, and walk wide of it, so the map has the ground round it as well. The road ends on the Fern ledge. Stand there with a mapmaker eye and tell me what you see.',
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
        accepted: 'The Fern ledge, far east. Chart as you go.',
        progress: 'Chart the wood, then the Fern ledge.',
        report: 'Her map is whole. It goes on the wall in the hall, with her name on it.',
      },
    },
  ]),
  ...stages('thread.silk_and_salt', [
    {
      key: 'silk_bolts',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the bolts',
      ask: 'Port Brine pays well for silk and has none of its own. Bring me four lengths of silk cloth. The webs in the wood give it, if you have the hands for it.',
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
        accepted: 'The webs hang in the dark under the deep wood. Cut them whole, not torn.',
        progress: 'Four silk cloth.',
        report:
          'Good cloth. Now take it down to her yourself. My cart is not fit for the coast road.',
      },
    },
    {
      key: 'silk_brine',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the run',
      ask: 'Here is your silk, wrapped for the road. Carry it to Ottilie at the Brine Ledger in Port Brine. Walk it through Dawnmeadow and down the coast road, or sail it from the cove if you have a boat. Do not sell it on the way.',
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
          'The coast road leaves Dawnmeadow on its east side. From the cove a boat goes round by sea.',
        progress: "Four silk cloth, in Ottilie's hands.",
        report:
          'She paid, and she wants more. Now bring me something back so the cart is not empty.',
      },
    },
    {
      key: 'silk_salt',
      row: 't5',
      giver: 'npc.osric',
      title: 'Silk: the salt',
      ask: 'Salt is dear up here and cheap on the coast. Bargain at a Port Brine counter, then bring me six salt. A good trade goes both ways.',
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
        accepted: 'The quay sells it by the sack. Haggle first, they expect it down there.',
        progress: 'A better price won, and six salt.',
        report:
          'Silk down, salt up, and coin both ways. That is a trade road. Keep two lengths for yourself.',
      },
    },
  ]),
];
