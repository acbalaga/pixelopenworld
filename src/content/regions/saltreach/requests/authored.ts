import { SR_MINIS } from '../../../world/dungeons/saltreachMinis';
import { SR_REQUEST_FLAGS } from '../../../pois/saltreachRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { deliver, KNOWN_BRINE, reach, REGION } from './shared';
import { SR_THREAD_STAGES } from './threads';
import { BOAT_BUILT_FLAG } from '../../../balance/boats';

const [SM1, SM2, , , SM5, , , , SM9] = SR_MINIS;

/**
 * Saltreach's authored requests (POW-M8-06 part C2, regions/03-saltreach section 10). `row` is the
 * table's row. Where the table names a good the game does not have yet (kelp, razorbeak eggs,
 * nails, a seasickness tonic, shells), the job asks for what exists today; POW-M8-09 brings the rest.
 *
 * Givers: a person who may become a partner (Dagny, Perrin, Sprat, Iona) names no request
 * (design/13), so their rows are given by someone near their trade: Orrin (r2), Quill (r3), Dunstan
 * (r4), Brannagh (r19) and Tibbet (r21), as in Whisperwood. Row r20 (Market Day Rush) counts the Market Hall's
 * buy orders filled on a market day (part C2d).
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const SR_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'sr_fish_market',
    row: 'r1',
    giver: 'npc.gannet',
    title: 'Fresh for the Market',
    ask: 'The dawn market opens at first light and the stalls are short. Land six fish before the sun is up and I will see they go to the front of the table.',
    ways: [
      {
        id: 'dawn',
        label: 'Land six fish at dawn',
        steps: [{ kind: 'gather', tag: 'fishing', count: 6, phases: ['dawn'] }],
      },
    ],
    reward: { coin: 75, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Are the stalls full?',
      remind: 'About the dawn catch.',
      accepted: 'Any fish will do. Sea, pier or flats. The light is the hard part.',
      progress: 'Six fish, landed at dawn.',
      report: 'Still cold. That is how the market likes them. Here.',
    },
  },
  {
    key: 'sr_ice_house',
    row: 'r2',
    giver: 'npc.orrin',
    title: 'Rats in the Ice House',
    ask: 'Wreck rats have the Harbor Cellar, and the ice house is under it. Go down and clear the rooms, or leave three snares with me and I will set them myself.',
    ways: [
      {
        id: 'clear',
        label: 'Get down through the Harbor Cellar',
        steps: [reach(SM1, 'c1', 'c2')],
      },
      {
        id: 'snares',
        label: 'Bring three snares',
        steps: [deliver('item.snare', 3, 'npc.orrin')],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 10,
    marks: ['harbor_cellar'],
    talk: {
      offer: 'Is something in the stores?',
      remind: 'About the rats.',
      accepted: 'The cellar hatch is by the quay. Mind the ice, it does not stay put.',
      progress: 'The cellar cleared, or three snares.',
      report: 'Quiet below at last. Take this.',
    },
  },
  {
    key: 'sr_chowder',
    row: 'r3',
    giver: 'npc.quill',
    title: 'A Chowder Worth the Name',
    ask: 'The harbor feast needs a chowder that will not shame the port. Spiced chowder, Fine or better. I will pay for the pot and not ask what is in it.',
    ways: [
      {
        id: 'chowder',
        label: 'Bring a Fine spiced chowder',
        steps: [deliver('item.spiced_chowder', 1, 'npc.quill', 1)],
      },
    ],
    reward: { coin: 85, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'Is the feast planned?',
      remind: 'About the chowder.',
      accepted: 'Dagny at the Salted Anchor knows the pot. Ask her about the spice.',
      progress: 'A spiced chowder, Fine or better.',
      report: 'That will do the port proud. Thank you.',
    },
  },
  {
    key: 'sr_canvas',
    row: 'r4',
    giver: 'npc.dunstan',
    title: 'Canvas for the Merrow',
    ask: 'I am refitting a hull for the yard and it wants sail. Two lengths of sail canvas, Fine work or better, and I will not need to send to the loft twice.',
    ways: [
      {
        id: 'canvas',
        label: 'Bring Fine sail canvas',
        steps: [deliver('item.sail_canvas', 2, 'npc.dunstan', 1)],
      },
    ],
    reward: { coin: 110, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'Is the yard short of anything?',
      remind: 'About the canvas.',
      accepted: 'Perrin cuts it on Ropewalk Street, if you do not sew it yourself.',
      progress: 'Two lengths of Fine sail canvas.',
      report: 'Tight weave. She will take wind. Here.',
    },
  },
  {
    key: 'sr_hull_patch',
    row: 'r5',
    giver: 'npc.dunstan',
    title: 'A Hull Patch',
    ask: 'A coaster came in holed and the patch wants tarred planks. Six of them, and straight, or the seams will weep.',
    ways: [
      {
        id: 'planks',
        label: 'Bring tarred planks',
        steps: [deliver('item.tarred_plank', 6, 'npc.dunstan')],
      },
    ],
    reward: { coin: 100, coinBefore: 80, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.woodworking' }],
    talk: {
      offer: 'Is that hull still dry?',
      remind: 'About the planks.',
      accepted: 'Ash and pitch, and patience while it cures.',
      progress: 'Six tarred planks.',
      report: 'That will hold the sea out. Take this.',
    },
  },
  {
    key: 'sr_pitch',
    row: 'r6',
    giver: 'npc.dunstan',
    title: 'Pitch for the Yard',
    ask: 'The pitch pot is dry and every seam in the yard wants it. Four lumps of pitch, boiled and set, and I will not have to stop work.',
    ways: [
      {
        id: 'pitch',
        label: 'Bring pitch',
        steps: [deliver('item.pitch', 4, 'npc.dunstan')],
      },
    ],
    reward: { coin: 65, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the yard short of anything?',
      remind: 'About the pitch.',
      accepted: 'Boil it low. It burns if you look away.',
      progress: 'Four lumps of pitch.',
      report: 'Black and sticky, as it should be. Here.',
    },
  },
  {
    key: 'sr_harbor_seal',
    row: 'r7',
    giver: 'npc.quill',
    title: 'The Gull Thief',
    ask: 'A gull took the harbor seal off my desk, ring and all, and nested with it on the ledges. Climb up to where they roost and bring it home. Do not make a fuss about the gulls.',
    ways: [
      {
        id: 'ledges',
        label: "Climb to the gulls' top ledge",
        steps: [reach(SM5, 'g2', 'g3')],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 10,
    marks: ['gullrock'],
    requires: [{ awake: 'skill.athletics' }],
    talk: {
      offer: 'Is anything missing from your desk?',
      remind: 'About the seal.',
      accepted: 'The cliff ledges west of Gullrock. Climbing hands, and a steady stomach.',
      progress: 'The top ledge of the gull roost.',
      report: 'Not a scratch. I should have kept it in the drawer. Take this.',
    },
  },
  {
    key: 'sr_jackals',
    row: 'r8',
    giver: 'npc.ruth',
    title: 'Jackals at the Pens',
    ask: 'A pack of dune jackals comes down to the pens after dark, and I would like to keep my hens. Drive off five, and do it at night, when they are there.',
    ways: [
      {
        id: 'night',
        label: 'Put five Dune Jackals down at night',
        steps: [{ kind: 'defeat', creature: 'creature.dune_jackal', count: 5, phases: ['night'] }],
      },
    ],
    reward: { coin: 95, renown: 1 },
    estMinutes: 12,
    marks: ['brinefield'],
    talk: {
      offer: 'Is anything at the pens?',
      remind: 'About the jackals.',
      accepted: 'They come in off the dunes, on the west side. Bring a light.',
      progress: 'Five Dune Jackals, at night.',
      report: 'The hens slept through it. First time in a month. Here.',
    },
  },
  {
    key: 'sr_compost',
    row: 'r9',
    giver: 'npc.ruth',
    title: 'Kelp for the Fields',
    ask: 'Brinefield soil wants feeding and the old way is the tideline weed. I am short of hands for the hauling. Six sacks of compost does the same work, and keeps your boots dry.',
    ways: [
      {
        id: 'compost',
        label: 'Bring compost',
        steps: [deliver('item.compost', 6, 'npc.ruth')],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'How are the fields?',
      remind: 'About the compost.',
      accepted: 'Any heap will do. Farmers keep one by the gate.',
      progress: 'Six sacks of compost.',
      report: 'That feeds the next crop. Thank you.',
    },
  },
  {
    key: 'sr_salt_price',
    row: 'r10',
    giver: 'npc.ottilie',
    title: 'A Price on Salt',
    ask: 'Salt moves on the market all week. Buy it when it is cheap, hold it, and bring me ten that you did not pay full price for. A factor learns more from a haggle than from a ledger.',
    ways: [
      {
        id: 'salt',
        label: 'Win two better prices in Saltreach, then bring ten salt',
        steps: [
          { kind: 'perform', action: 'haggle', count: 2, land: 'saltreach' },
          deliver('item.salt', 10, 'npc.ottilie'),
        ],
      },
    ],
    reward: { coin: 95, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.bartering' }],
    talk: {
      offer: 'How is the market?',
      remind: 'About the salt.',
      accepted: 'Orrin posts the prices. Haggle twice, down here, and bring the salt to me.',
      progress: 'Two better prices, then ten salt.',
      report: 'You pay less than most, and you know why. Here.',
    },
  },
  {
    key: 'sr_short_ledger',
    row: 'r11',
    giver: 'npc.ottilie',
    title: 'The Short Ledger',
    ask: 'A page is missing from the Customs House ledger, and it has gone short for a year. The vault is behind three bells that ring in order. Find the page and I will find who owes it.',
    ways: [
      {
        id: 'vault',
        label: 'Reach the Customs House vault',
        steps: [reach(SM9, 'v1', 'v2')],
      },
    ],
    reward: { coin: 110, renown: 2 },
    estMinutes: 12,
    marks: ['customs_house'],
    requires: [KNOWN_BRINE],
    talk: {
      offer: 'Is the Ledger short?',
      remind: 'About the vault.',
      accepted: 'It is under the Customs House. The bells will tell you the order if you listen.',
      progress: 'The Customs House vault.',
      report: "Written in a clerk's own hand. That is all I needed. Thank you.",
    },
  },
  {
    key: 'sr_lamp_oil',
    row: 'r12',
    giver: 'npc.abel',
    title: 'Lamp Oil for Lampwick',
    ask: 'The lamp drinks a flask a night and the isle has no pots. Six flasks of lamp oil, carried over the causeway while the tide is out.',
    ways: [
      {
        id: 'oil',
        label: 'Bring lamp oil',
        steps: [deliver('item.lantern_oil', 6, 'npc.abel')],
      },
    ],
    reward: { coin: 75, renown: 1 },
    estMinutes: 10,
    marks: ['lampwick'],
    talk: {
      offer: 'Is the lamp lit?',
      remind: 'About the oil.',
      accepted: 'Orrin sells it at the Market Hall. Cross at low tide or wade.',
      progress: 'Six flasks of lamp oil.',
      report: 'That is six nights of light. Thank you.',
    },
  },
  {
    key: 'sr_signal_log',
    row: 'r13',
    giver: 'npc.abel',
    title: 'The Signal Log',
    ask: 'The old keepers logged their signals in a hand I cannot read. Two of the logs are down the coast. Read both, and tell me what a bright night was meant to say.',
    ways: [
      {
        id: 'read',
        label: 'Read two old logs',
        steps: [{ kind: 'read', fixtures: ['fixture.sm9_ledger', 'fixture.sm11_notes'], count: 2 }],
      },
    ],
    reward: { coin: 100, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.deciphering' }],
    talk: {
      offer: 'What are you reading?',
      remind: 'About the logs.',
      accepted: 'One is under the Customs House. The other is by the coast. Both are stone.',
      progress: 'Two logs, read through.',
      report: 'A flash for the tide, two for the pass. It is plain, once you see it. Here.',
    },
  },
  {
    key: 'sr_tonic',
    row: 'r14',
    giver: 'npc.vell',
    title: 'A Tonic for the Crossing',
    ask: 'Every ferry day I sell out of the seasick draught. I am low on antidote, which is the base. Three of them and I will brew the rest.',
    ways: [
      {
        id: 'antidote',
        label: 'Bring antidote',
        steps: [deliver('item.antidote', 3, 'npc.vell')],
      },
    ],
    reward: { coin: 65, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.alchemy' }],
    talk: {
      offer: 'Is the shelf bare?',
      remind: 'About the antidote.',
      accepted: 'Any apothecary can make it. Sunwort, salt and dew.',
      progress: 'Three antidotes.',
      report: 'Good. The crossing will be kinder to someone this week.',
    },
  },
  {
    key: 'sr_eggs',
    row: 'r15',
    giver: 'npc.maren',
    title: 'Eggs from the Ledges',
    ask: 'Razorbeak eggs sell in town, and the pairs nest on three ledges. I will not climb with the birds home. Go up the first two ledges, take what is spare, and come back without cracking any.',
    ways: [
      {
        id: 'climb',
        label: 'Climb to the second ledge',
        steps: [reach(SM5, 'g1', 'g2')],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.athletics' }],
    talk: {
      offer: 'Are the ledges busy?',
      remind: 'About the eggs.',
      accepted: 'Slow hands, soft feet. The birds forgive neither.',
      progress: 'The second ledge, and back.',
      report: 'Whole, every one. You have the knack. Take this.',
    },
  },
  {
    key: 'sr_causeway',
    row: 'r16',
    giver: 'npc.halvard',
    title: 'Crabs on the Causeway',
    ask: 'Saltcrabs come up the causeway on the ebb and take the marker posts for their own. Put six down before the tide turns, so the carts can cross.',
    ways: [
      {
        id: 'crabs',
        label: 'Put six Saltcrabs down',
        steps: [{ kind: 'defeat', creature: 'creature.saltcrab', count: 6 }],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 10,
    marks: ['causeway'],
    talk: {
      offer: 'Is the road clear?',
      remind: 'About the causeway.',
      accepted: 'South of the west gate, on the flats. Mind the claws, and the tide.',
      progress: 'Six Saltcrabs.',
      report: 'Carts will cross tonight. Good work. Here.',
    },
  },
  {
    key: 'sr_pike',
    row: 'r17',
    giver: 'npc.halvard',
    title: 'A Pike for the Watch',
    ask: 'A watchman broke his pike on a boarding hook. Bring me an iron spear, Fine work or better, and the watch will carry it with pride.',
    ways: [
      {
        id: 'pike',
        label: 'Bring a Fine iron spear',
        steps: [deliver('item.spear_iron', 1, 'npc.halvard', 1)],
      },
    ],
    reward: { coin: 115, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.smithing' }],
    talk: {
      offer: 'Does the watch need arms?',
      remind: 'About the pike.',
      accepted: 'Iron head, ash shaft, and a true weight. Do not skimp the balance.',
      progress: 'An iron spear, Fine or better.',
      report: 'It sits right in the hand. The watch thanks you.',
    },
  },
  {
    key: 'sr_quay_ring',
    row: 'r18',
    giver: 'npc.brannagh',
    title: "Brannagh's Challenge",
    ask: 'The quay ring wants a challenger. Three bouts, one after another, and you do not get hit between them. Do that and I will say you can fight.',
    ways: [
      {
        id: 'bouts',
        label: 'Win three bouts without being hit',
        steps: [{ kind: 'defeat', creature: 'creature.wreck_rat', count: 3, inARow: true }],
      },
    ],
    reward: { coin: 65, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Any takers on the quay?',
      remind: 'About the ring.',
      accepted:
        'After dark they come ashore north of the long pier, past the last houses. That is the ring. The rats will not wait.',
      progress: 'Three bouts, none of them hit.',
      report: 'Not bad. Not bad at all. Here.',
    },
  },
  {
    key: 'sr_rope_wire',
    row: 'r19',
    giver: 'npc.brannagh',
    title: "Sprat's Wire",
    ask: 'Sprat strung a loft over the harbor and dares everyone to cross. I lost three bets to it. Cross the Rope Loft top to bottom and do not fall, and I will tell her you did.',
    ways: [
      {
        id: 'cross',
        label: 'Cross the Rope Loft',
        steps: [reach(SM2, 'r1', 'r2')],
      },
    ],
    reward: { coin: 65, renown: 1 },
    estMinutes: 8,
    marks: ['rope_loft'],
    requires: [{ awake: 'skill.athletics' }],
    talk: {
      offer: 'What was the bet?',
      remind: 'About the wire.',
      accepted: 'The loft is by the ropewalk, high up. The ropes swing. Pick your time.',
      progress: 'The Rope Loft, top to bottom.',
      report: 'Across, and dry. I owe you a drink. Here, coin will do.',
    },
  },
  {
    key: 'sr_market_rush',
    row: 'r20',
    giver: 'npc.orrin',
    title: 'Market Day Rush',
    ask: 'Market day, and the Hall board is covered in orders nobody has time to fill. Take five off it, goods from your own bag, and the Travelers pay a little over the price for the trouble. I will add to it.',
    ways: [
      {
        id: 'orders',
        label: 'Fill five buy orders on market day',
        steps: [{ kind: 'perform', action: 'fillOrder', count: 5, onMarketDay: true }],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 10,
    marks: ['port_brine'],
    talk: {
      offer: 'Is the Hall board full?',
      remind: 'About the board.',
      accepted: 'The terminal in the Hall has an Orders tab. Market day is when they pile up.',
      progress: 'Five orders filled, on a market day.',
      report: 'That board has not been that clear in a year. Here.',
    },
  },
  {
    key: 'sr_nails',
    row: 'r21',
    giver: 'npc.tibbet',
    title: 'Nails and Rivets',
    ask: 'The yard burns through nails and the smithy cannot keep up. Eight iron ingots, and I will draw the wire and cut them myself.',
    ways: [
      {
        id: 'iron',
        label: 'Bring iron ingots',
        steps: [deliver('item.iron_ingot', 8, 'npc.tibbet')],
      },
    ],
    reward: { coin: 260, coinBefore: 80, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.smithing' }],
    talk: {
      offer: 'Is the shed busy?',
      remind: 'About the iron.',
      accepted: 'Iona at the smithy has the forge. Ask her about heat.',
      progress: 'Eight iron ingots.',
      report: 'Plenty of nails in that. Take this.',
    },
  },
  {
    key: 'sr_tide_board',
    row: 'r22',
    giver: 'npc.tibbet',
    title: 'Fix the Tide Board',
    ask: 'The tide board in the square slips a notch a week, and half the port plans around it. It wants new gears: two copper ingots and some scrap to cut them from.',
    ways: [
      {
        id: 'gears',
        label: 'Bring copper and scrap',
        steps: [
          deliver('item.copper_ingot', 2, 'npc.tibbet'),
          deliver('item.scrap', 4, 'npc.tibbet'),
        ],
      },
    ],
    reward: { coin: 85, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.tinkering' }],
    talk: {
      offer: 'Is the board running true?',
      remind: 'About the gears.',
      accepted: 'Copper for the wheels, scrap for the teeth. I will fit them tonight.',
      progress: 'Two copper ingots, then four scrap.',
      report: 'Right on the tide. The port will notice, and not say so. Here.',
    },
  },
  {
    key: 'sr_cliff_visitor',
    row: 'r23',
    giver: 'npc.maren',
    title: 'What Walks the Cliff',
    ask: 'Something big walks the cliff top. It is not a gull and it is not a goat. The eggs are fine, but I would sleep better if it went. Whatever it is, deal with it.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Slagback down',
        steps: [{ kind: 'defeat', creature: 'creature.slagback', count: 1 }],
      },
    ],
    reward: { coin: 160, renown: 3 },
    estMinutes: 15,
    requires: [KNOWN_BRINE],
    talk: {
      offer: 'What is on the cliff?',
      remind: 'About the visitor.',
      accepted:
        'The cliff top west of Gullrock, past the ledges. By day you will see it a long way off. Take food, and your best.',
      progress: 'The Slagback on the cliff top.',
      report: 'The cliff is quiet. Thank you. I mean it. Here.',
    },
  },
  {
    key: 'sr_shrine_offerings',
    row: 'r24',
    giver: 'npc.ebb',
    title: 'Offerings for the Shrine',
    ask: "The shrine is left an offering at each low tide, and the shells have gone out of reach. Bring me three lumps of salt for it. Salt is the sea's own, and it will do.",
    ways: [
      {
        id: 'salt',
        label: 'Bring three salt',
        steps: [deliver('item.salt', 3, 'npc.ebb')],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the shrine tended?',
      remind: 'About the offering.',
      accepted:
        'I will leave it at the next low water. The sea does not say thank you. It does not need to.',
      progress: 'Three salt.',
      report: 'Left, and taken. Go well.',
    },
  },
  {
    key: 'sr_pier_song',
    row: 'r25',
    giver: 'npc.gannet',
    title: 'A Song on the Pier',
    ask: 'The keepers used to sing a shanty on the long pier at dusk, and nobody has since. Learn it and sing it at the end of the pier when the light goes. The words are on the plaque outside the hall.',
    ways: [
      {
        id: 'sing',
        label: "Sing the keepers' shanty at the end of the pier at dusk",
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'song.keepers_shanty',
            count: 1,
            at: 'piers.long_pier',
            phases: ['dusk'],
          },
        ],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 6,
    marks: ['long_pier'],
    requires: [{ awake: 'skill.performance' }],
    talk: {
      offer: 'Is the pier quiet?',
      remind: 'About the shanty.',
      accepted:
        'At dusk, out at the end. The tune is in the plaque, if you can read a beat. It wants a flute and a practised breath.',
      progress: 'The shanty, at dusk, at the end of the pier.',
      report: 'I heard it from the hall. It came back off the water. Here.',
    },
  },
];

/** Every Saltreach authored request the builders and the dialogue read: the single ones, then Thread stages. */
export const SR_EVERY: readonly AuthoredRequest[] = [...SR_AUTHORED, ...SR_THREAD_STAGES];

export const srRequestDefs = (): Record<string, RequestDef> => requestDefs(SR_EVERY, REGION);

/** What the log shows for a step that waits on a flag a fixture sets. */
const FLAG_STEPS: Readonly<Record<string, string>> = {
  [`${BOAT_BUILT_FLAG}.skiff.step`]: 'Build a skiff at the dry dock',
  [`${SR_REQUEST_FLAGS.maiden}.step`]: "Put in at the Twins' beach",
  [`${SR_REQUEST_FLAGS.verseTwins}.step`]: 'Read the verse stone at the Twins',
  [`${SR_REQUEST_FLAGS.verseLampwick}.step`]: 'Read the verse stone on Lampwick Isle',
  [`${SR_REQUEST_FLAGS.verseWreck}.step`]: 'Read the verse stone on Wreck Isle',
  [`${SR_REQUEST_FLAGS.verseGannet}.step`]: 'Read the verse stone on Gannet Rock',
  'cleared:boss.drowned_captain.step': 'Put the Drowned Captain down',
  'flag.feeding_shanty.step': "Sing the keepers' shanty at the Feeding Pool",
};

export const srRequestStrings = (): Record<string, string> => ({
  ...requestStrings(SR_EVERY),
  ...FLAG_STEPS,
});
