import { SM_REQUEST_FLAGS, SM_SITES } from '../../../pois/sunkenMireRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { STILL_BUILT } from '../../../world/dungeons/sunkenMire';
import { SM_MINIS } from '../../../world/dungeons/sunkenMireMinis';
import { deliver, flag, KNOWN_STILTWATER, quietly, reach, REGION, use } from './shared';
import { SM_THREAD_STAGES } from './threads';

const [MM1, , MM3] = SM_MINIS;
const MIN = 1800;

/**
 * Sunken Mire's authored requests (POW-M9-03 part B, regions/05-sunken-mire section 10). `row` is the
 * table's row.
 *
 * Givers: a person who may become a partner (Tam, Ivo, Roz, Petra) names no request (design/13), so
 * their rows are given by someone near their trade: Hettie for the beer, the first stilts and the
 * market's stock (r2, r4, r24), Nerys for the waxed boots (r3), Posy for the eels and the lamp (r10,
 * r11) and Bede for the song (r25).
 *
 * Most rows can be done without a fight: only r7, r13, r17, r20 and r21 ask for one, or for a walk
 * past what lives in a dungeon.
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const SM_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'sm_duckwalk_lamps',
    row: 'r1',
    giver: 'npc.hettie',
    title: 'Lamps for the Duckwalk',
    ask: 'The walk is only safe while it is lit, and half the lamps are down to the wick. Here are ten flasks of oil. Fill ten of the lamps round the town before dark, and nobody goes in the water tonight.',
    ways: [
      {
        id: 'fill',
        label: 'Fill ten of the Duckwalk lamps by day',
        steps: [use(SM_SITES.lamp, 10, { takes: 'item.lantern_oil', phases: ['dawn', 'day'] })],
      },
    ],
    give: [{ item: 'item.lantern_oil', qty: 10 }],
    reward: { coin: 160, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'Are the lamps lit?',
      remind: 'About the lamps.',
      accepted:
        'They stand along the boards, on every side of town. You cannot miss one, except at night, which is the trouble.',
      progress: 'Ten lamps on the Duckwalk, filled by day.',
      report: 'I counted them from the deck. Ten, and burning clean. Here.',
    },
  },
  {
    key: 'sm_beer_leeches',
    row: 'r2',
    giver: 'npc.hettie',
    title: 'Leeches in the Beer',
    ask: 'Something has got into the cellar under the town, and the beer now looks back at you. Go down and see to it. Or bring me five measures of salt, and I will see to it myself, from the top of the ladder.',
    ways: [
      {
        id: 'clear',
        label: 'Get through the cellar under Stiltwater',
        steps: [reach(MM1, 'c1', 'c2')],
      },
      { id: 'salt', label: 'Bring five salt', steps: [deliver('item.salt', 5, 'npc.hettie')] },
    ],
    reward: { coin: 140, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is the beer all right?',
      remind: 'About the leeches.',
      accepted: 'The hatch is in the west boards, by the wash house. Do not taste anything.',
      progress: 'The cellar seen to, or five salt.',
      report: 'It has stopped looking at me. We will call that beer. Here.',
    },
  },
  {
    key: 'sm_waxed_boots',
    row: 'r3',
    giver: 'npc.nerys',
    title: 'Waxed Boots',
    ask: 'I stand in the race twice a day and my waders have given up before I have. A new pair of waxed waders, Fine work or better. If they leak I will know by noon.',
    ways: [
      {
        id: 'waders',
        label: 'Bring Fine waxed waders',
        steps: [deliver('item.waders_waxed', 1, 'npc.nerys', 1)],
      },
    ],
    reward: { coin: 470, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'Are your feet dry?',
      remind: 'About the waders.',
      accepted: 'Waxed cloth, and double the seams. Bog cotton takes the wax best.',
      progress: 'One pair of waxed waders, Fine or better.',
      report: 'Dry. I had forgotten what that was like. Here.',
    },
  },
  {
    key: 'sm_first_stilts',
    row: 'r4',
    giver: 'npc.hettie',
    title: 'A First Pair of Stilts',
    ask: 'Nobody belongs to this town until they have made a pair of stilts and fallen off them somewhere public. Make your own, then walk out over the eel shallows in the east. I will hear about it either way.',
    ways: [
      {
        id: 'walk',
        label: 'Make stilts and cross the eel shallows on them',
        steps: [
          { kind: 'craft', recipe: 'recipe.stilts', minQuality: 0 },
          flag(SM_REQUEST_FLAGS.crossing),
        ],
      },
    ],
    reward: { coin: 210, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.woodworking' }],
    talk: {
      offer: 'How do I become a local?',
      remind: 'About the stilts.',
      accepted:
        'Bog oak for the poles. Then east, past the end of the drowned wood. Do not look down.',
      progress: 'Stilts of your own make, and the eel shallows under them.',
      report: 'An eel fisher saw you go by and took his hat off. You are one of ours now. Here.',
    },
  },
  {
    key: 'sm_white_stakes',
    row: 'r5',
    giver: 'npc.nerys',
    title: 'White Stakes',
    ask: 'The white stakes in the drowned wood show where the ground turns bad at night. The old ones have sunk. Set five of them straight at dusk, when you can see where the edge is and still have time to leave.',
    ways: [
      {
        id: 'stakes',
        label: 'Set five stakes in the drowned wood at dusk',
        steps: [use(SM_SITES.stake, 5, { phases: ['dusk'] })],
      },
    ],
    reward: { coin: 150, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What are the stakes for?',
      remind: 'About the stakes.',
      accepted:
        'East of the town, both sides of the walk. If your boots start to tingle, you are late.',
      progress: 'Five white stakes set straight at dusk.',
      report: 'I can see them from the wheel. Somebody will get home because of that. Here.',
    },
  },
  {
    key: 'sm_tide_table',
    row: 'r6',
    giver: 'npc.nerys',
    title: 'The Tide Table Is Wrong',
    ask: 'My water table says one thing and my boots say another, and I trust the boots. There are three gauges: here by the steps, on the Lowlight jetty and on the deck at Halfway House. Read all three in one night and I can see which of us is lying.',
    ways: [
      {
        id: 'gauges',
        label: 'Read the three gauges in one night',
        steps: [use(SM_SITES.gauge, 3, { phases: ['dusk', 'night'], withinTicks: 14 * MIN })],
      },
    ],
    reward: { coin: 170, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'Is the table right?',
      remind: 'About the gauges.',
      accepted:
        'Start at dusk. The boards are quicker than the bog, and the Waystones quicker than either.',
      progress: 'Three gauges, read in one night.',
      report:
        'The table is wrong. The water is early, and it is early everywhere. Thank you. I think.',
    },
  },
  {
    key: 'sm_under_the_weir',
    row: 'r7',
    giver: 'npc.nerys',
    title: 'Something Under the Weir',
    ask: 'Something long has moved into the pools below the Weir, and it has bitten through two of my ropes. Two, because there are two of them. Deal with both, please, before I run out of rope.',
    ways: [
      {
        id: 'eels',
        label: 'Defeat two murk eels',
        steps: [{ kind: 'defeat', creature: 'creature.murk_eel', count: 2 }],
      },
    ],
    reward: { coin: 170, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What bit the rope?',
      remind: 'About the eels.',
      accepted: 'They come up to take, and that is when you can reach them. Mind the edge.',
      progress: 'Two murk eels.',
      report: 'The rope has lasted a whole day. I hardly know what to do with myself. Here.',
    },
  },
  {
    key: 'sm_moonwort',
    row: 'r8',
    giver: 'npc.posy',
    title: 'Moonwort',
    ask: 'Moonwort only opens at night, and I have picked every flower near the boards. There is more in the alder swamp, up north. Five would do! Pick them after dark or they are just leaves.',
    ways: [
      {
        id: 'pick',
        label: 'Gather five moonwort after dark',
        steps: [{ kind: 'gather', item: 'item.moonwort', count: 5, phases: ['dusk', 'night'] }],
      },
    ],
    reward: { coin: 130, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What are you looking for?',
      remind: 'About the moonwort.',
      accepted: 'They glow a bit. So do some things that are not flowers, so look twice.',
      progress: 'Five moonwort, picked after dark.',
      report: 'Oh, they are lovely ones. Keep them, I only wanted to know where they grow. Here!',
    },
  },
  {
    key: 'sm_hexcap_whole',
    row: 'r9',
    giver: 'npc.posy',
    title: 'Hexcap, Whole',
    ask: 'A Hexcap is fast asleep all day, and there is one just north of the drowned wood. I want to know how many gills it has. Creep up by daylight, count them, and do not wake it. It sulks.',
    ways: [
      {
        id: 'count',
        label: 'Look over a sleeping Hexcap by day',
        steps: [use(SM_SITES.hexcap, 1, { phases: ['day'] })],
      },
    ],
    reward: { coin: 100, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do you need anything odd?',
      remind: 'About the Hexcap.',
      accepted: 'Daylight only. At night it does the counting.',
      progress: 'A sleeping Hexcap, looked over by day.',
      report: 'Thirty-one? I guessed thirty. I was so close! Here, you earned it.',
    },
  },
  {
    key: 'sm_smoking_eels',
    row: 'r10',
    giver: 'npc.posy',
    title: 'Eels for Smoking',
    ask: 'Roz says the smoke loft is empty and Roz never says anything, so it must be bad. Three fen eels would fill it. If the eels are not in, six loaches will do, and we will call them short eels.',
    ways: [
      {
        id: 'eels',
        label: 'Bring three fen eels',
        steps: [deliver('item.fish_fen_eel', 3, 'npc.posy')],
      },
      {
        id: 'loach',
        label: 'Bring six loaches',
        steps: [deliver('item.fish_loach', 6, 'npc.posy')],
      },
    ],
    reward: { coin: 340, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.fishing' }],
    talk: {
      offer: 'Is there anything for supper?',
      remind: 'About the eels.',
      accepted: 'Off the jetty, or anywhere the water is black and slow. Which is everywhere.',
      progress: 'Three fen eels, or six loaches.',
      report: 'The loft is lit! It will smell wonderful by tomorrow, and so will we. Here.',
    },
  },
  {
    key: 'sm_lamp_eater',
    row: 'r11',
    giver: 'npc.posy',
    title: 'The One That Ate My Lamp',
    ask: 'Gulper ate my best lamp. The big toad, out in the bog, after dark. You can see it shining in there when it yawns. Get it to give the lamp back. It likes candleflies in a jar, if you would rather ask nicely.',
    ways: [
      {
        id: 'feed',
        label: 'Feed Gulper by hand after dark',
        steps: [{ kind: 'feed', creature: 'creature.gulper', count: 1 }],
      },
      {
        id: 'beat',
        label: 'Beat Gulper',
        steps: [{ kind: 'defeat', creature: 'creature.gulper', count: 1 }],
      },
    ],
    reward: { coin: 320, renown: 2 },
    estMinutes: 15,
    requires: [KNOWN_STILTWATER],
    talk: {
      offer: 'Where did the lamp go?',
      remind: 'About Gulper.',
      accepted: 'West, in the quaking bog. It sleeps in its wallow all day and it is very wide.',
      progress: 'The lamp back from Gulper, however you like.',
      report: 'It still works! It smells a bit, but it still works. Thank you! Here.',
    },
  },
  {
    key: 'sm_dry_peat',
    row: 'r12',
    giver: 'npc.agnes',
    title: 'Dry Peat',
    ask: 'The stacks want turning so the wet side sees the wind, and it has to be done while it is dry out. My lot are all in the cutting. Turn six of them for me before the rain comes back.',
    ways: [
      {
        id: 'turn',
        label: 'Turn six peat stacks while it is not raining',
        steps: [use(SM_SITES.stack, 6, { weather: ['clear', 'fog'] })],
      },
    ],
    reward: { coin: 110, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do you need a hand?',
      remind: 'About the stacks.',
      accepted:
        'From the south side, and lift with your knees. If it rains, come in and have some tea.',
      progress: 'Six stacks turned, in dry weather.',
      report:
        'That is a proper job. Those will burn by the end of the week. Here, and there is tea.',
    },
  },
  {
    key: 'sm_peat_hounds',
    row: 'r13',
    giver: 'npc.agnes',
    title: 'Hounds at the Stacks',
    ask: 'Mire hounds have been round the hut three nights running. They do not take much, but they are getting less shy about it. See four of them off after dark, when they come in.',
    ways: [
      {
        id: 'hounds',
        label: 'Defeat four mire hounds after dark',
        steps: [
          {
            kind: 'defeat',
            creature: 'creature.mire_hound',
            count: 4,
            phases: ['dusk', 'night'],
          },
        ],
      },
    ],
    reward: { coin: 190, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'What was that howling?',
      remind: 'About the hounds.',
      accepted: 'They hunt together. Put your back to the stacks and let them come to you.',
      progress: 'Four mire hounds, after dark.',
      report: 'Quiet last night. I slept so well I burned the porridge. Here.',
    },
  },
  {
    key: 'sm_stuck_ox',
    row: 'r14',
    giver: 'npc.agnes',
    title: "The Ox Won't Move",
    ask: 'A fen ox is standing on the boards and it has decided it lives there. Nobody can get a sledge past. Do not push it. Give one something good to eat, off to the side, and the rest will follow the smell.',
    ways: [
      {
        id: 'feed',
        label: 'Feed a fen ox by hand',
        steps: [{ kind: 'feed', creature: 'creature.fen_ox', count: 1 }],
      },
    ],
    reward: { coin: 110, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the road open?',
      remind: 'About the ox.',
      accepted: 'Come at it slowly, from the front, so it can see your hands.',
      progress: 'A fen ox, fed by hand.',
      report: 'It is in the reeds now, looking very pleased with itself. Thank you. Here.',
    },
  },
  {
    key: 'sm_old_cut',
    row: 'r15',
    giver: 'npc.col',
    title: 'Down the Old Cut',
    ask: 'There is an old cutting east of the camp that filled up before my time. If it goes where I think it does, we could drain it. Get through to the far end and tell me if the roof is sound.',
    ways: [
      {
        id: 'through',
        label: 'Get through the old cutting to its far end',
        steps: [reach(MM3, 'k1', 'k2')],
      },
    ],
    reward: { coin: 160, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'Is there more peat?',
      remind: 'About the old cut.',
      accepted: 'The mouth is an arch in the peat, up the road a way. Take a light and go slowly.',
      progress: 'The far end of the old cutting.',
      report: 'Sound, and wet. Two pumps, then. I will ask Agnes when she is in a good mood. Here.',
    },
  },
  {
    key: 'sm_dozen_antidotes',
    row: 'r16',
    giver: 'npc.silas',
    title: 'Antidotes, a Dozen',
    ask: 'It has been a wet season and a stupid one. Everybody has walked in the bad water, and everybody walks in here after. Twelve antidotes, the plain sort. Presentation is not important. Quantity is.',
    ways: [
      {
        id: 'brew',
        label: 'Bring twelve antidotes',
        steps: [deliver('item.antidote', 12, 'npc.silas')],
      },
    ],
    reward: { coin: 360, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.alchemy' }],
    talk: {
      offer: 'Is the shelf running low?',
      remind: 'About the antidotes.',
      accepted: 'Sunwort, salt, dew. It is a soup. Do not let anyone tell you it is an art.',
      progress: 'Twelve antidotes.',
      report: 'Twelve. They will be gone by the weekend, and so will my patience. Here.',
    },
  },
  {
    key: 'sm_still_sample',
    row: 'r17',
    giver: 'npc.silas',
    title: 'A Sample From the Still',
    ask: 'The works in the south marsh was a distillery once, and nobody drained it when they left. I want to know what is in those vats. Get down as far as the vat hall and look at it for me. From a distance.',
    ways: [
      {
        id: 'vats',
        label: 'Reach the far vats of the Still',
        steps: [reach(STILL_BUILT, 't3', 't4')],
      },
    ],
    reward: { coin: 240, renown: 2 },
    estMinutes: 15,
    requires: [KNOWN_STILTWATER],
    talk: {
      offer: 'What is in the Still?',
      remind: 'About the vats.',
      accepted: 'Do not drink it, do not touch it, and if it climbs out, do not name it.',
      progress: 'The far vats of the Still.',
      report: 'It moved? On purpose? Fascinating. I am never going there. Here.',
    },
  },
  {
    key: 'sm_bandages',
    row: 'r18',
    giver: 'npc.bede',
    title: 'Bandages',
    ask: 'I am down to tying people up with their own sleeves. Bog cotton makes the best dressing there is. Ten heads of it, and four lengths of linen to back it, and I can look the town in the eye again.',
    ways: [
      {
        id: 'cotton',
        label: 'Bring ten bog cotton, then four linen cloth',
        steps: [
          deliver('item.bog_cotton', 10, 'npc.bede'),
          deliver('item.linen_cloth', 4, 'npc.bede'),
        ],
      },
    ],
    reward: { coin: 330, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Do you have what you need?',
      remind: 'About the bandages.',
      accepted: 'The white tufts, out on the wet ground. Pick them dry if you can.',
      progress: 'Ten bog cotton and four linen cloth.',
      report: 'Twenty good dressings in that. That is twenty people. Thank you, friend. Here.',
    },
  },
  {
    key: 'sm_reed_fever',
    row: 'r19',
    giver: 'npc.bede',
    title: 'A Fever in the Reeds',
    ask: 'Somebody came in from the west two nights ago and never reached the town. A punter heard coughing in the reeds east of here. I cannot leave the house. Take an antidote, find them, and sit with them until it is down.',
    ways: [
      {
        id: 'treat',
        label: 'Find the sick traveler and give an antidote',
        steps: [use(SM_SITES.sick, 1, { takes: 'item.antidote' })],
      },
    ],
    give: [{ item: 'item.antidote', qty: 1 }],
    reward: { coin: 130, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is anyone unwell?',
      remind: 'About the fever.',
      accepted: 'East, beyond the drowned wood. Listen before you look.',
      progress: 'The traveler in the reeds, found and treated.',
      report: 'They walked in on their own feet and asked for soup. You did that. Here.',
    },
  },
  {
    key: 'sm_read_quietly',
    row: 'r20',
    giver: 'npc.morwen',
    title: 'Read This, Quietly',
    ask: "There is a mark in the clerks' chambers of the Bog Court that I have only ever had described to me, badly. Copy it for me. Copy it with your hand and not your mouth. Down there, it matters.",
    ways: [
      {
        id: 'copy',
        label: "Copy the mark in the clerks' chambers",
        steps: [use(SM_SITES.mark)],
      },
    ],
    reward: { coin: 240, renown: 2 },
    estMinutes: 15,
    requires: [KNOWN_STILTWATER],
    talk: {
      offer: 'Is there a mark you want?',
      remind: 'About the mark.',
      accepted:
        'The court is in the quaking bog, under what is left of its roof. Mind who asks you to rise.',
      progress: "The mark in the clerks' chambers, copied.",
      report: 'So the tail goes up. Forty years I have been drawing it going down. Here.',
    },
  },
  {
    key: 'sm_hex_for_hexer',
    row: 'r21',
    giver: 'npc.morwen',
    title: 'A Hex for a Hexer',
    ask: 'A Hexcap is a small, rude, talented thing, and it thinks nobody else can do what it does. Lay three of them down with hexes and nothing else. It is good for them. It is good for you.',
    ways: [
      {
        id: 'duel',
        label: 'Defeat three Hexcaps with hexes alone',
        steps: [
          {
            kind: 'defeat',
            creature: 'creature.hexcap',
            count: 3,
            only: { element: 'hexing' },
          },
        ],
      },
    ],
    reward: { coin: 200, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.hexing' }],
    talk: {
      offer: 'Could I practice on something?',
      remind: 'About the Hexcaps.',
      accepted: 'No blade, no fire. Only the hex, and patience.',
      progress: 'Three Hexcaps, laid down with hexes alone.',
      report: 'They will talk about you. In spores, but they will talk. Here.',
    },
  },
  {
    key: 'sm_unseen_delivery',
    row: 'r22',
    giver: 'npc.lisbet',
    title: 'Unseen Delivery',
    ask: 'This parcel goes to the punt market, tonight, and nobody sees it arrive. Not the watch, not the cat. People look the way they face. Be where they are not looking, and set it down.',
    ways: [
      {
        id: 'leave',
        label: 'Leave the parcel at the punt market after dark, unseen',
        steps: [quietly('item.night_parcel', 'stiltwater.punt_market')],
      },
    ],
    give: [{ item: 'item.night_parcel', qty: 1 }],
    reward: { coin: 170, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Do you have work for quiet feet?',
      remind: 'About the parcel.',
      accepted: 'After dark. If somebody is looking, wait. They always get bored first.',
      progress: 'The parcel, at the punt market, after dark, with nobody looking.',
      report:
        'They found it this morning and could not say when it came. That is the whole job. Here.',
    },
  },
  {
    key: 'sm_swamp_iron',
    row: 'r23',
    giver: 'npc.gil',
    title: 'Swamp Iron',
    ask: 'I have three orders on the board and no bar to beat. Six ingots of bog iron. It comes out of the ground looking like bread and it smells like a wet dog in the fire, so take your time and open a window.',
    ways: [
      {
        id: 'bars',
        label: 'Bring six bog iron ingots',
        steps: [deliver('item.bog_iron_ingot', 6, 'npc.gil')],
      },
    ],
    reward: { coin: 860, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.smithing' }],
    talk: {
      offer: 'Is the forge short?',
      remind: 'About the ingots.',
      accepted: 'Any anvil will do for the smelting. Mine is louder, if you like company.',
      progress: 'Six bog iron ingots.',
      report: 'Good weight. That is a week of noise you have bought this town. Here.',
    },
  },
  {
    key: 'sm_punt_stock',
    row: 'r24',
    giver: 'npc.hettie',
    title: 'Stock From the Punts',
    ask: 'A market with nothing on the counters is only a floor. The punts are late, so I am asking everybody with a trade. Make ten things, any ten, and sell them over a counter here. Keep the coin. I want the bustle.',
    ways: [
      {
        id: 'sell',
        label: 'Sell ten things you made to shops in Sunken Mire',
        steps: [{ kind: 'sell', count: 10, land: 'sunken_mire' }],
      },
    ],
    reward: { coin: 120, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is the market quiet?',
      remind: 'About the market.',
      accepted: 'Petra buys most things. Gil buys most of the rest.',
      progress: 'Ten things you made, sold over a counter in the Mire.',
      report: 'There was a queue this morning. An actual queue. Here.',
    },
  },
  {
    key: 'sm_wet_night_song',
    row: 'r25',
    giver: 'npc.bede',
    title: 'A Song for a Wet Night',
    ask: 'When it rains for three days people here go quiet, and it is not a good quiet. Go and play something soft at the Dry Boot, while the rain is on the roof. It does more than half of what I have in jars.',
    ways: [
      {
        id: 'song',
        label: 'Play a Lullaby at the Dry Boot in the rain',
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'technique.performance_lullaby',
            count: 1,
            at: 'stiltwater.inn',
            weather: ['rain', 'storm'],
          },
        ],
      },
    ],
    reward: { coin: 130, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.performance' }],
    talk: {
      offer: 'Everyone seems a bit low.',
      remind: 'About the song.',
      accepted: 'Slow, and not too clever. Let the rain do the drums.',
      progress: 'A Lullaby at the Dry Boot, while it rains.',
      report: 'I heard it from here. So did my patients. Two of them have gone home. Here.',
    },
  },
];

/** Every request and quest line stage in the region, in the order they are offered. */
export const SM_EVERY: readonly AuthoredRequest[] = [...SM_AUTHORED, ...SM_THREAD_STAGES];

export const smRequestDefs = (): Record<string, RequestDef> => requestDefs(SM_EVERY, REGION);

/** What the log shows for a step that waits on a flag, a site or a room. */
const STEPS: Readonly<Record<string, string>> = {
  [`${SM_REQUEST_FLAGS.crossing}.step`]: 'Cross the eel shallows on stilts',
  [`${SM_SITES.lamp}.step`]: 'Fill the lamps along the Duckwalk',
  [`${SM_SITES.stake}.step`]: 'Set the white stakes straight',
  [`${SM_SITES.gauge}.step`]: 'Read the water gauges',
  [`${SM_SITES.hexcap}.step`]: 'Look over the sleeping Hexcap',
  [`${SM_SITES.stack}.step`]: 'Turn the peat stacks',
  [`${SM_SITES.sick}.step`]: 'Find the traveler in the reeds',
  [`${SM_SITES.mark}.step`]: "Copy the mark in the clerks' chambers",
  [`${SM_SITES.figure}.step`]: 'Look at the figure in the peat',
  [`${SM_SITES.records}.step`]: "Search the Bog Court's record room",
  [`${SM_SITES.gate}.step`]: 'Free the jammed gate in the Weir',
  [`${SM_SITES.gap}.step`]: 'Lay planks over the gaps',
  'cleared:boss.old_proof.step': 'Defeat Old Proof in the Still',
  'dungeon.the_weir.w4.step': "Get to the Weir's drained race",
};

export const smRequestStrings = (): Record<string, string> => ({
  ...requestStrings(SM_EVERY),
  ...STEPS,
});
