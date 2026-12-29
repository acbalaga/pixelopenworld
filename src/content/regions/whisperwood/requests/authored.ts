import { WENDING_BUILT } from '../../../world/dungeons/whisperwood';
import { WW_MINIS } from '../../../world/dungeons/whisperwoodMinis';
import { WW_REQUEST_FLAGS, WW_RING_CARVINGS } from '../../../pois/whisperwoodRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { deliver, KNOWN_WOOD, reach, REGION } from './shared';
import { WW_THREAD_STAGES } from './threads';

const [, WM2, WM3] = WW_MINIS;

/**
 * Whisperwood's authored requests (POW-M8-03C2, regions/02-whisperwood section 10). `row` is the
 * table's row. Where the table names a good the game does not have yet (morels, cherrywood, wild
 * honey, charcoal, a tier 2 tonic), the job asks for what exists today; POW-M8-09 brings the rest.
 *
 * Givers: a person who may become a partner (Pim, Wynn, Hale, Tansy) names no request (design/13),
 * so their rows are given by someone else in the same trade: Sorrel (r2), Corran (r9, r14), Osric
 * (r10), Ysolde (r13) and Thessaly (r24). The owner chose this on PR #257.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const WW_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'ww_lamp_oil',
    row: 'r1',
    giver: 'npc.wick',
    title: 'Lamp oil for the Walk',
    ask: 'Every post on the Root Walk drinks a flask a week, and the cellar is dry. Ten flasks of lamp oil and the road stays lit till the moon is new.',
    ways: [
      {
        id: 'oil',
        label: 'Bring lamp oil',
        steps: [deliver('item.lantern_oil', 10, 'npc.wick')],
      },
    ],
    reward: { coin: 85, coinBefore: 70, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Are the lamps short of anything?',
      remind: 'About the lamp oil.',
      accepted: 'Osric sells it by the flask. I am not proud about where it comes from.',
      progress: 'Ten flasks of lamp oil.',
      report: 'That is a month of light. Here, for your feet.',
    },
  },
  {
    key: 'ww_squirrels',
    row: 'r2',
    giver: 'npc.sorrel',
    title: 'Squirrels in the stores',
    ask: 'I keep my dry baskets in the inn cellar, and the nutcache squirrels have found them. Chase four of them off for good, or feed three until they would rather sit than steal.',
    ways: [
      {
        id: 'chase',
        label: 'Put four Nutcache Squirrels down',
        steps: [{ kind: 'defeat', creature: 'creature.nutcache_squirrel', count: 4 }],
      },
      {
        id: 'feed',
        label: 'Feed three Nutcache Squirrels',
        steps: [{ kind: 'feed', creature: 'creature.nutcache_squirrel', count: 3 }],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 10,
    marks: ['mossgate'],
    talk: {
      offer: 'Something wrong with the baskets?',
      remind: 'About the squirrels.',
      accepted: 'The cellar hatch is behind the inn. Berries keep them busy. So does a stick.',
      progress: 'Four squirrels gone, or three fed. They are not fussy about which.',
      report: 'Not a nut missing this morning. Take this.',
    },
  },
  {
    key: 'ww_fletching',
    row: 'r3',
    giver: 'npc.hob',
    title: 'Fletching',
    ask: 'Arrows want feathers and I am down to the quills. Duck feathers are best, and the driftgulls on the lake shed the same kind. Eight of them, as long as they are straight.',
    ways: [
      {
        id: 'feathers',
        label: 'Bring feathers',
        steps: [deliver('item.duck_feather', 8, 'npc.hob')],
      },
    ],
    reward: { coin: 55, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the range short of anything?',
      remind: 'About the feathers.',
      accepted: 'Glimmerpool has gulls, and gulls drop them. Take your time.',
      progress: 'Eight feathers, straight ones.',
      report: 'Good vanes. These will fly true. Here.',
    },
  },
  {
    key: 'ww_range_bow',
    row: 'r4',
    giver: 'npc.hob',
    title: 'A bow for the range',
    ask: 'The range bow cracked at the grip. I want a longbow, Fine work or better, so the young ones learn on something honest.',
    ways: [
      {
        id: 'bow',
        label: 'Bring a Fine longbow',
        steps: [deliver('item.bow_long', 1, 'npc.hob', 1)],
      },
    ],
    reward: { coin: 110, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.woodworking' }],
    talk: {
      offer: 'Do you need a bow made?',
      remind: 'About the longbow.',
      accepted: 'Ash staves and a good string. Do not rush the bend.',
      progress: 'A longbow, Fine or better.',
      report: 'That will teach a hundred hands. Thank you.',
    },
  },
  {
    key: 'ww_glowcaps',
    row: 'r5',
    giver: 'npc.sorrel',
    title: 'Caps after rain',
    ask: 'The old wood throws up caps after a wet night, and the stall wants them. Six glowcaps, clean, and I will set them out before the town is up.',
    ways: [
      {
        id: 'caps',
        label: 'Bring glowcaps',
        steps: [deliver('item.glowcap', 6, 'npc.sorrel')],
      },
    ],
    reward: { coin: 65, coinBefore: 55, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'What is growing out there?',
      remind: 'About the caps.',
      accepted: 'Look low, under the roots. The ones that glow are the ones I want.',
      progress: 'Six glowcaps.',
      report: 'Lovely. These will be gone by noon. Your share.',
    },
  },
  {
    key: 'ww_lost_fawn',
    row: 'r6',
    giver: 'npc.ysolde',
    title: 'The lost fawn',
    ask: 'A Moss Deer fawn wandered off from the pens and into the fog. It is hungry and it is frightened. Find a Moss Deer and feed it by hand, and it will come back to us of itself.',
    ways: [
      {
        id: 'feed',
        label: 'Feed a Moss Deer by hand',
        steps: [{ kind: 'feed', creature: 'creature.moss_deer', count: 1 }],
      },
    ],
    reward: { coin: 75, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is something missing from the pens?',
      remind: 'About the fawn.',
      accepted: 'Slow hands, low voice. Berries, if you have them.',
      progress: 'A Moss Deer, fed by hand. It will find its own way home.',
      report: 'She walked in at dusk as if nothing had happened. Thank you.',
    },
  },
  {
    key: 'ww_pen_wolves',
    row: 'r7',
    giver: 'npc.ysolde',
    title: 'Wolves at the pens',
    ask: 'Fog Wolves come to the pens after dark and test the rails. Drive off three of them, at night, and they will learn the pens are watched.',
    ways: [
      {
        id: 'defeat',
        label: 'Put three Fog Wolves down after dark',
        steps: [
          { kind: 'defeat', creature: 'creature.fog_wolf', count: 3, phases: ['dusk', 'night'] },
        ],
      },
    ],
    reward: { coin: 95, renown: 2 },
    estMinutes: 12,
    requires: [KNOWN_WOOD],
    talk: {
      offer: 'Do the pens need watching?',
      remind: 'About the wolves.',
      accepted:
        'They come up from the wood to the south, in threes. Meet them there, before they reach the rails.',
      progress: 'Three Fog Wolves, after dark.',
      report: 'Quiet nights. The deer can sleep. So can I.',
    },
  },
  {
    key: 'ww_sawpit_props',
    row: 'r8',
    giver: 'npc.corran',
    title: 'Props for the sawpit',
    ask: 'The tunnels under the sawpit are giving way and the weasels moved in. Prop the roof and get into the side gallery, or clear the weasels so I can do it myself.',
    ways: [
      {
        id: 'prop',
        label: 'Reach the side gallery under the sawpit',
        steps: [reach(WM2, 'p1', 'p2')],
      },
      {
        id: 'clear',
        label: 'Put two Root Weasels down',
        steps: [{ kind: 'defeat', creature: 'creature.root_weasel', count: 2 }],
      },
    ],
    reward: { coin: 70, renown: 1 },
    estMinutes: 10,
    marks: ['barkhollow'],
    talk: {
      offer: 'What is under the sawpit?',
      remind: 'About the tunnels.',
      accepted: 'The hatch is by the pit. Mind your head. The roof is not on your side.',
      progress: 'The side gallery, or two weasels. Either way I can go down again.',
      report: 'Good. I will not have to send the boy. Take this.',
    },
  },
  {
    key: 'ww_bridge_planks',
    row: 'r9',
    giver: 'npc.corran',
    title: 'A bridge plank short',
    ask: 'The footbridge over the Hushbrook is missing planks, and the carpenter is waiting on me. Six ash planks, sawn and planed, and it gets done this week.',
    ways: [
      {
        id: 'planks',
        label: 'Bring ash planks',
        steps: [deliver('item.ash_plank', 6, 'npc.corran')],
      },
    ],
    reward: { coin: 110, coinBefore: 60, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the bridge still short?',
      remind: 'About the planks.',
      accepted: 'Any bench will do. Plane them flat, people walk on these.',
      progress: 'Six ash planks.',
      report: 'Straight and true. The bridge will have them by dark.',
    },
  },
  {
    key: 'ww_deep_silk',
    row: 'r10',
    giver: 'npc.osric',
    title: 'Silk from the Deep',
    ask: "The looms here eat silk, and the best comes off the gloom spiders in Spinner's Deep. Six bundles of floss and I can fill the orders I already took.",
    ways: [
      {
        id: 'silk',
        label: 'Bring silk floss',
        steps: [deliver('item.silk_floss', 6, 'npc.osric')],
      },
    ],
    reward: { coin: 120, renown: 2 },
    estMinutes: 15,
    marks: ['spinners_deep'],
    requires: [KNOWN_WOOD],
    talk: {
      offer: 'What is the counter short of?',
      remind: 'About the silk.',
      accepted: 'The Deep is east of the Root Walk. Burn the webs or cut them, but bring a light.',
      progress: 'Six bundles of silk floss.',
      report: 'Clean floss, and plenty. The looms will be glad. So am I.',
    },
  },
  {
    key: 'ww_fine_lantern',
    row: 'r11',
    giver: 'npc.fidget',
    title: 'A lantern that lasts',
    ask: 'I want to show the Wardens a lantern that does not gutter in the fog. Make one, Fine work, and bring it. I will take it apart and learn something.',
    ways: [
      {
        id: 'lantern',
        label: 'Bring a Fine lantern',
        steps: [deliver('item.lantern', 1, 'npc.fidget', 1)],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.tinkering' }],
    talk: {
      offer: 'Working on something?',
      remind: 'About the lantern.',
      accepted: 'Copper, quartz, a flask of oil and patience. Mostly patience.',
      progress: 'A lantern, Fine or better.',
      report: 'Oh, that is neat work. I may not take it apart after all.',
    },
  },
  {
    key: 'ww_moth_season',
    row: 'r12',
    giver: 'npc.fidget',
    title: 'Moth season',
    ask: 'Lantern Moths leave a dust that makes a wick burn bright. Three pinches of spark dust, from moths or anywhere else. Or take three moths at night and I will sort the dust myself.',
    ways: [
      {
        id: 'dust',
        label: 'Bring spark dust',
        steps: [deliver('item.spark_dust', 3, 'npc.fidget')],
      },
      {
        id: 'moths',
        label: 'Take three Lantern Moths at night',
        steps: [{ kind: 'defeat', creature: 'creature.lantern_moth', count: 3, phases: ['night'] }],
      },
    ],
    reward: { coin: 55, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do you need anything caught?',
      remind: 'About the moths.',
      accepted: 'They come to a hung lantern after dark. Hang one and wait.',
      progress: 'Three pinches of spark dust, or three moths at night.',
      report: 'Plenty. The wicks will burn like noon.',
    },
  },
  {
    key: 'ww_jetty_crayfish',
    row: 'r13',
    giver: 'npc.ysolde',
    title: 'Crayfish on the jetty',
    ask: 'Pale Crayfish have taken the Glimmerpool jetty and the fishers cannot use it. The Wardens keep the paths, and the jetty is a path. Put three of them off it.',
    ways: [
      {
        id: 'defeat',
        label: 'Put three Pale Crayfish down',
        steps: [{ kind: 'defeat', creature: 'creature.pale_crayfish', count: 3 }],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 8,
    marks: ['glimmerpool'],
    talk: {
      offer: 'Anything wrong at Glimmerpool?',
      remind: 'About the jetty.',
      accepted:
        'West, on the lake shore. They come out by day, and they pinch. Do not let them get round you.',
      progress: 'Three Pale Crayfish, off the jetty.',
      report: 'The boards are clear. The fishers send their thanks, and so do I.',
    },
  },
  {
    key: 'ww_smoke_racks',
    row: 'r14',
    giver: 'npc.corran',
    title: 'Smoke for the racks',
    ask: 'Glimmerpool smokes its catch on racks, and the racks want hardwood that burns slow. Eight oak logs, and I will cart them over myself.',
    ways: [
      {
        id: 'logs',
        label: 'Bring oak logs',
        steps: [deliver('item.oak_log', 8, 'npc.corran')],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the camp short of wood?',
      remind: 'About the logs.',
      accepted: 'Oak, not ash. Ash burns too fast for smoking.',
      progress: 'Eight oak logs.',
      report: 'That will smoke a winter of fish. Here.',
    },
  },
  {
    key: 'ww_greythorn_map',
    row: 'r15',
    giver: 'npc.greythorn',
    title: "Greythorn's lost map",
    ask: 'I dropped a map in the Wending when the fog came down, somewhere in the hall where the paths loop back. Go in, find the hall, and tell me the way is still there.',
    ways: [
      {
        id: 'hall',
        label: 'Reach the fog hall in the Wending',
        steps: [reach(WENDING_BUILT, 'w2', 'w4')],
      },
    ],
    reward: { coin: 110, renown: 2 },
    estMinutes: 15,
    marks: ['wending'],
    requires: [KNOWN_WOOD],
    talk: {
      offer: 'You look like you lost something.',
      remind: 'About the map.',
      accepted: 'North of the Root Walk. The fog lifts and falls. Go when it is down.',
      progress: 'The fog hall in the Wending.',
      report: 'Still there, then. I will go back for the map myself. Take this.',
    },
  },
  {
    key: 'ww_chart_sinks',
    row: 'r16',
    giver: 'npc.greythorn',
    title: 'A chart of the Sinks',
    ask: 'Nobody has mapped the Sinks since the water moved. Walk new ground until you have uncovered forty blocks of it, and I will copy what you saw. If the wood has no more to show you, I will copy the map you have.',
    ways: [
      {
        id: 'map',
        label: 'Uncover forty new blocks of the map, or all of Whisperwood',
        steps: [{ kind: 'explore', blocks: 40, land: 'whisperwood' }],
      },
    ],
    reward: { coin: 80, renown: 2 },
    estMinutes: 12,
    marks: ['sinks'],
    talk: {
      offer: 'Is there ground you have not mapped?',
      remind: 'About the chart.',
      accepted: 'South of Barkhollow. Mind the sinkholes, they move.',
      progress: 'Forty new blocks of the map, or the whole of the wood.',
      report: 'Good ground. I will ink it tonight.',
    },
  },
  {
    key: 'ww_ring_readings',
    row: 'r17',
    giver: 'npc.ondine',
    title: 'Readings at the Fog Ring',
    ask: 'There are carvings on the white stones of the Fog Ring that nobody has copied. Read three of the four and tell me what they say.',
    ways: [
      {
        id: 'read',
        label: 'Read three of the carvings at the Fog Ring',
        steps: [{ kind: 'read', fixtures: WW_RING_CARVINGS, count: 3 }],
      },
    ],
    reward: { coin: 85, renown: 2 },
    estMinutes: 12,
    marks: ['fog_ring'],
    requires: [KNOWN_WOOD],
    talk: {
      offer: 'What are you reading?',
      remind: 'About the carvings.',
      accepted: 'North east, past the old wood. The stones stand round the Waystone.',
      progress: 'Three of the four carvings at the Fog Ring.',
      report: 'Good. Plain cuts, and old. I will sit with these a while.',
    },
  },
  {
    key: 'ww_tonic',
    row: 'r18',
    giver: 'npc.liss',
    title: 'A remedy for Thessaly',
    ask: 'The elder has a cough she will not admit to. A Health Potion, Fine quality, would do more than my scolding.',
    ways: [
      {
        id: 'draught',
        label: 'Bring a Fine Health Potion',
        steps: [deliver('item.potion_health_m', 1, 'npc.liss', 1)],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.alchemy' }],
    talk: {
      offer: 'Is somebody unwell?',
      remind: 'About the remedy.',
      accepted: 'Do not tell her it is for her. Tell her it is for the stores.',
      progress: 'A Health Potion, Fine or better.',
      report: 'She drank it to prove me wrong. The cough is quieter.',
    },
  },
  {
    key: 'ww_owl_tower',
    row: 'r19',
    giver: 'npc.kestrel',
    title: 'The owl in the tower',
    ask: 'The old watchtower has a signal fire at the top, and the owls have taken every floor below it. Get to the top floor, by fighting or by slipping past.',
    ways: [
      {
        id: 'top',
        label: 'Reach the top floor of the Owl Tower',
        steps: [reach(WM3, 'f2', 'f3')],
      },
    ],
    reward: { coin: 75, renown: 1 },
    estMinutes: 10,
    marks: ['old_watchtower'],
    talk: {
      offer: 'What is that tower to the west?',
      remind: 'About the tower.',
      accepted: 'Owls do not like being looked at. Keep your eyes down on the stairs.',
      progress: 'The top floor of the Owl Tower.',
      report: 'Then the fire can be laid again. Thank you.',
    },
  },
  {
    key: 'ww_bough_stock',
    row: 'r20',
    giver: 'npc.osric',
    title: 'Stock for the Bough',
    ask: 'The market here sells what Mossgate makes. Make things and sell them, ten of them, to any counter in the wood, and the stalls will have something to show.',
    ways: [
      {
        id: 'sell',
        label: 'Sell ten things you made to shops in Whisperwood',
        steps: [{ kind: 'sell', count: 10, land: 'whisperwood' }],
      },
    ],
    reward: { coin: 90, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'How is trade?',
      remind: 'About the stock.',
      accepted: 'Anything a recipe makes. I will hear about it.',
      progress: 'Ten things you made, sold to a counter in the wood.',
      report: 'The market looks lived in again. Your cut.',
    },
  },
  {
    key: 'ww_honey',
    row: 'r21',
    giver: 'npc.osric',
    title: 'Honeygrapes for the road',
    ask: 'Honeygrapes sell well in Dawnmeadow, and the old wood has them if you look. Six of them and I will send a crate down the road.',
    ways: [
      {
        id: 'grapes',
        label: 'Bring honeygrapes',
        steps: [deliver('item.honeygrape', 6, 'npc.osric')],
      },
    ],
    reward: { coin: 135, coinBefore: 55, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Anything that sells well?',
      remind: 'About the honeygrapes.',
      accepted: 'They grow where the light gets in. Not many places, here.',
      progress: 'Six honeygrapes.',
      report: 'Sweet as you like. They will travel. Here.',
    },
  },
  {
    key: 'ww_charcoal',
    row: 'r22',
    giver: 'npc.edwy',
    title: "Edwy's coal",
    ask: 'Iron wants a hotter fire than wood gives. Eight lumps of coal, and the forge stays at heat through the week.',
    ways: [
      {
        id: 'coal',
        label: 'Bring coal',
        steps: [deliver('item.coal', 8, 'npc.edwy')],
      },
    ],
    reward: { coin: 50, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Does the forge need fuel?',
      remind: 'About the coal.',
      accepted: 'Dry, if you can. Wet coal spits.',
      progress: 'Eight lumps of coal.',
      report: 'Hot work ahead, then. Thank you.',
    },
  },
  {
    key: 'ww_sinks_visitor',
    row: 'r23',
    giver: 'npc.wick',
    title: 'The thing at the Sinks',
    ask: 'Something bigger than it should be walks the Sinks in broad daylight and breaks my lamps. A Mireling, the Wardens say. Put it down, and go in rested.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Mireling down',
        steps: [{ kind: 'defeat', creature: 'creature.mireling', count: 1 }],
      },
    ],
    reward: { coin: 130, renown: 3 },
    estMinutes: 15,
    marks: ['sinks'],
    requires: [KNOWN_WOOD],
    talk: {
      offer: 'Who is breaking your lamps?',
      remind: 'About the Sinks.',
      accepted: 'South of Barkhollow. It is stronger than anything else out there. Eat first.',
      progress: 'The Mireling at the Sinks.',
      report: 'My lamps will stay lit. That is all I ask of anyone. Take this.',
    },
  },
  {
    key: 'ww_hollow_song',
    row: 'r24',
    giver: 'npc.thessaly',
    title: 'A song for the Hollow',
    ask: 'The Lantern Hollow has been quiet since the fog came in early this year. Learn the Hum of Courage and sing it where we can hear. The town remembers a song longer than a speech.',
    ways: [
      {
        id: 'sing',
        label: 'Sing the Hum of Courage',
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'technique.performance_hum',
            count: 1,
            at: 'mossgate.inn',
          },
        ],
      },
    ],
    reward: { coin: 45, renown: 1 },
    estMinutes: 6,
    marks: ['mossgate'],
    talk: {
      offer: 'Mossgate seems quiet.',
      remind: 'About the song.',
      accepted: 'Nothing grand. The tune most people know.',
      progress: 'The Hum of Courage, where people can hear it.',
      report: 'There. People are talking again. Thank you.',
    },
  },
  {
    key: 'ww_crown_wager',
    row: 'r25',
    giver: 'npc.nightjar',
    title: "Nightjar's wager",
    ask: 'I bet the guards you could cross the crown at night without a lamp turning your way. Do it, and we split the winnings.',
    ways: [
      {
        id: 'cross',
        label: "Cross Mossgate's crown at night unseen",
        steps: [{ kind: 'flag', flag: WW_REQUEST_FLAGS.crown }],
      },
    ],
    reward: { coin: 85, renown: 1 },
    estMinutes: 10,
    marks: ['mossgate'],
    requires: [{ awake: 'skill.stealth' }],
    talk: {
      offer: 'What are you watching?',
      remind: 'About the wager.',
      accepted: 'At night, the walk over the square. Soft feet. It takes a practised step.',
      progress: 'The crown, at night, unseen.',
      report: 'They paid up. They were not happy. Here is your half.',
    },
  },
];

/** Every Whisperwood authored request the builders and the dialogue read: the single ones, then Thread stages. */
export const WW_EVERY: readonly AuthoredRequest[] = [...WW_AUTHORED, ...WW_THREAD_STAGES];

export const wwRequestDefs = (): Record<string, RequestDef> => requestDefs(WW_EVERY, REGION);
/** What the log shows for a step that waits on a flag a fixture sets. */
const FLAG_STEPS: Readonly<Record<string, string>> = {
  [`${WW_REQUEST_FLAGS.crown}.step`]: "Cross Mossgate's crown at night unseen",
  [`${WW_REQUEST_FLAGS.yew}.step`]: 'Stand under the old yew in the old wood',
  [`${WW_REQUEST_FLAGS.stave}.step`]: 'Cut a stave from the living yew',
  [`${WW_REQUEST_FLAGS.mapCamp}.step`]: "Find the mapmaker's old camp on the west edge",
  [`${WW_REQUEST_FLAGS.roadEnd}.step`]: 'Follow the old road to where it ends',
};

export const wwRequestStrings = (): Record<string, string> => ({
  ...requestStrings(WW_EVERY),
  ...FLAG_STEPS,
});
