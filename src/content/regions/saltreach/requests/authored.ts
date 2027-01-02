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
    ask: 'The dawn market opens whether there is fish in it or not, and lately it has been mostly tables. Six fish, landed before the sun is properly up. They can be small. They can be ugly. I have sold uglier, and people thanked me.',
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
      accepted:
        'Sea, pier or flats, it is all one to the market. Get there while it is still dark and do nothing for a while. Doing nothing is when it happens.',
      progress:
        'Six fish, at first light. The gulls will be up before you. Do not race them. It only encourages them.',
      report:
        'Still cold, and that one is looking at me. They will go at the front of the table. And I saw you sit through the whole second hour. Not many do.',
    },
  },
  {
    key: 'sr_ice_house',
    row: 'r2',
    giver: 'npc.orrin',
    title: 'Rats in the Ice House',
    ask: 'There are wreck rats in the Harbor Cellar, and the ice house is under the Harbor Cellar. I have been asked to post a notice about it. The notice is not the problem. Go down and clear the way through, or bring me three snares, and I will deal with it personally, and we will not discuss how it went.',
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
      accepted:
        'The cellar hatch is by the quay. Mind the ice. It is stacked by somebody who has since left.',
      progress:
        'The way through the cellar, or three snares. I have put up the notice. They have eaten it.',
      report:
        'Nothing down there but ice, as advertised. I have taken down what was left of the notice. Your fee, and a receipt. Everybody gets a receipt.',
    },
  },
  {
    key: 'sr_chowder',
    row: 'r3',
    giver: 'npc.quill',
    title: 'A Chowder Worth the Name',
    ask: 'The harbor feast needs a chowder, and last year we served one that is still spoken of. I do not want it spoken of again. A spiced chowder, Fine or better, and I shall pay for the pot and stand beside it looking proud.',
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
      accepted:
        'Dagny at the Salted Anchor knows the spice. Do not tell her that the feast asked you first. I shall tell her. From some distance.',
      progress:
        'A spiced chowder, Fine or better. I have chosen my hat. That is the easy part done.',
      report:
        'Good heavens. Who taught you to do that to a fish? I am going to have a second bowl, for the record, and then I am going to write down that there was a second bowl.',
    },
  },
  {
    key: 'sr_canvas',
    row: 'r4',
    giver: 'npc.dunstan',
    title: 'Canvas for the Merrow',
    ask: 'I have a hull on the slip that is ready to go everywhere, and nothing to go there with. Two lengths of sail canvas, Fine work or better. If I send to the loft again, Perrin will want to talk about seams, and I will lose the whole morning. Gladly. But I will lose it.',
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
      offer: 'Is the yard short of canvas?',
      remind: 'About the canvas.',
      accepted:
        'If you do not sew your own, Perrin cuts it, on Ropewalk Street. Take a hat. There is a lot to hear.',
      progress:
        'Two lengths of Fine sail canvas. She keeps creaking at me. She knows what day it is.',
      report:
        'Hold that up to the light. Not a pinhole. She is going to lean on that and it is going to lean straight back. Here, and mind the pitch on the coin.',
    },
  },
  {
    key: 'sr_hull_patch',
    row: 'r5',
    giver: 'npc.dunstan',
    title: 'A Hull Patch',
    ask: 'A coaster limped in yesterday with a hole you could pass a cat through. Somebody did. Six tarred planks, and straight, because water is very good at finding the one that is not.',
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
      accepted:
        'Ash, and pitch, and then leave them be while they cure. That last part is a real step. People skip it. Then they swim.',
      progress: 'Six tarred planks. We got the cat back. It wants to stay.',
      report:
        'Straight, the lot of them. That will hold out the sea and keep in the cat. This is yours.',
    },
  },
  {
    key: 'sr_pitch',
    row: 'r6',
    giver: 'npc.dunstan',
    title: 'Pitch for the Yard',
    ask: 'The pitch pot is scraped clean and there are four hulls in the yard looking at me. Four lumps of pitch, boiled and set, and we can all stop listening to them drip.',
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
      offer: 'Is the yard short of pitch?',
      remind: 'About the pitch.',
      accepted:
        'Boil it low. It will sit there for an hour doing nothing, and the second that you look out of the window it goes up. I have been looking out of windows for a long time. I know.',
      progress:
        'Four lumps of pitch. I have got a bucket under each of them. I am starting to hear a tune.',
      report:
        'Black as a hat, and it sticks to everything. That is right, that is how you know. It will be on your hands until about Thursday.',
    },
  },
  {
    key: 'sr_harbor_seal',
    row: 'r7',
    giver: 'npc.quill',
    title: 'The Gull Thief',
    ask: 'A gull has taken the harbor seal off my desk. The stamp. It is brass, it is two hundred years old, and she has nested on it. I cannot sign a ship in without it, and I am told that there are eggs. Climb up to the top ledge and see if it is all right. Only look. I would not ask a mother to get up.',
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
      accepted:
        'The cliff ledges, west of Gullrock. You want climbing hands and a steady stomach. If she looks at you, look at something else.',
      progress:
        'The top ledge of the gull roost. I have been signing ships in with a potato. It is going very well.',
      report:
        'And it is under her, and it is warm, and there are three? Three! Then she may have the loan of it until they fly. I have written it in the book. Seal: on leave. This is for the climb.',
    },
  },
  {
    key: 'sr_jackals',
    row: 'r8',
    giver: 'npc.ruth',
    title: 'Jackals at the Pens',
    ask: 'Dune jackals come down to the pens after dark. I have nine hens. I had eleven. I am not sentimental about a hen, but I had got used to the number. Put down five of them, at night, when they are there to be put down.',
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
      accepted:
        'They come in off the dunes on the west side. Take a light. Not for them. For your feet. I have left things lying about.',
      progress:
        'Five Dune Jackals, by night. I am sitting up with the hens. They think that it is a party.',
      report:
        'I heard it all go quiet, and I counted, and then I counted again. Nine. One of them has laid an egg on my good coat. That is for you, and so is the coin. The egg, I mean. Not the coat.',
    },
  },
  {
    key: 'sr_compost',
    row: 'r9',
    giver: 'npc.ruth',
    title: 'Kelp for the Fields',
    ask: 'You feed this ground or it sulks. The old way is kelp off the tideline, and it works, and you smell of it until spring. My back has asked me to find another way. Six sacks of compost will do the same job and I can go indoors afterwards.',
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
      accepted:
        'Any heap will do, as long as it has been left alone. Put your hand in. If it is warm, it is ready. If something moves, give it another week.',
      progress:
        'Six sacks of compost. The beets have noticed. They have stopped growing and are waiting to see what I do.',
      report:
        'That is lovely stuff. Smell that. Well, do not. Come back in a month and I will show you a beet, and you may say something polite about the size.',
    },
  },
  {
    key: 'sr_salt_price',
    row: 'r10',
    giver: 'npc.ottilie',
    title: 'A Price on Salt',
    ask: 'Everybody buys salt. Hardly anybody notices what it costs. Win two better prices from a counter on this coast, and then bring me ten salt. I do not need the salt. I need to see your face when you have paid less for it than the person in front of you.',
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
      accepted:
        'Orrin posts the prices, and then has to stand beside them all day. Haggle twice, anywhere on the coast. Then the salt, to me.',
      progress:
        'Two better prices, then ten salt. I have eleven sacks of it downstairs. That is not the point, and you know that it is not.',
      report:
        'There it is. That is the face. You cannot teach it. I have tried, with charts. Here is your fee, and it is a fair one, and you ought to have asked me for more.',
    },
  },
  {
    key: 'sr_short_ledger',
    row: 'r11',
    giver: 'npc.ottilie',
    title: 'The Short Ledger',
    ask: 'The Customs House has come up short every month for a year, by the same amount. Thieves are not that tidy. There is a vault under the building, behind three bells. Get in there and look at the ledger with your own eyes. I want to know if a page has been torn out, or if it has been cut.',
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
      accepted:
        'Under the Customs House. The bells ring in an order, and they will tell you what it is, if you stop walking about and listen.',
      progress: 'The Customs House vault. Torn or cut. It matters a great deal. A thief tears.',
      report:
        'Cut. With a ruler. Then it was a clerk, and it was somebody who was ashamed of it, and I know who. I am going to go and talk, quietly, to an old man with a sick wife. The books can wait until I have. This is yours.',
    },
  },
  {
    key: 'sr_lamp_oil',
    row: 'r12',
    giver: 'npc.abel',
    title: 'Lamp Oil for Lampwick',
    ask: 'The lamp drinks a flask a night, and there is nowhere on this isle to buy one. I have started to do without one in the kitchen. I ate a candle yesterday. I thought that it was cheese. Six flasks of lamp oil, please, over the causeway while the tide is out.',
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
      accepted:
        'Orrin sells it at the Market Hall. Cross at low water, or wade, or come in a boat. If you hear me singing, that is the kettle.',
      progress: 'Six flasks of lamp oil. I had my supper by feel. It went all right, in the end.',
      report:
        "Six. That is nearly a week when I can see my own spoon. I will put you in the log tonight. 'Quiet night. Oil came.'",
    },
  },
  {
    key: 'sr_signal_log',
    row: 'r13',
    giver: 'npc.abel',
    title: 'The Signal Log',
    ask: 'The old keepers logged every signal that they sent, in a hand I cannot read, and there is one they used over and over that I have never seen in any book. Two of their logs are somewhere down the coast. Read both, and tell me what it was that they kept saying.',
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
      accepted:
        'One is under the Customs House. The other is further down the coast. They cut them in stone. They must have thought that somebody would want to know.',
      progress:
        'Two old logs, read right through. I have been flashing it from the lamp, just to see. Nobody has answered. I did feel rude.',
      report:
        'One flash for the tide, two for the pass. And the long one, at the end, every night, with no ship there. It only says good night. They were saying it to the next light along. I think I will start.',
    },
  },
  {
    key: 'sr_tonic',
    row: 'r14',
    giver: 'npc.vell',
    title: 'A Tonic for the Crossing',
    ask: 'It is ferry day, so by noon I will have sold every seasick draught on the shelf to people who swore last time that they did not need it. Antidote is the base, and I am low. Three of them, and I will do the rest, and the ferry will have a floor that you can walk on.',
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
      accepted:
        'Any apothecary can brew it. Sunwort, salt and dew. Measure the salt. Do not do it by feel. I can hear people doing it by feel from here.',
      progress:
        'Three antidotes. A man just told me that he has the stomach of a horse. I have sold him a bucket.',
      report:
        'Clear to the bottom, all three. I shook one to see if I could find anything to complain about. I could not. It has spoiled my morning. Here.',
    },
  },
  {
    key: 'sr_eggs',
    row: 'r15',
    giver: 'npc.maren',
    title: 'Eggs from the Ledges',
    ask: 'There are razorbeaks nesting all up the ledges, and I only ever take from a nest that has too many. To do that, I have to know which. My shoulder is strapped up, so it will have to be your shoulder. Climb as far as the second ledge and count for me. Do not touch. They know where I live.',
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
      accepted:
        'The cliff west of Gullrock. Slow hands, and talk to them on the way up, so that they hear you coming. I tell them about my mother. They seem to like it.',
      progress:
        'The second ledge, and a count. One of them has been walking up and down outside my window. She is checking.',
      report:
        'Four, and three, and a greedy one with six. Then I will have two off her in the spring, and she will never notice, because she cannot count. You can. That is worth paying for.',
    },
  },
  {
    key: 'sr_causeway',
    row: 'r16',
    giver: 'npc.halvard',
    title: 'Crabs on the Causeway',
    ask: 'Saltcrabs come up on to the causeway with the ebb. They have each picked a marker post, and they will not be told. No cart can get past, and there is a man out there with a load of cabbages who has started to cry. Six of them, before the water turns.',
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
      accepted:
        'South of the west gate, out on the flats. Watch the left claw. It is always the left. And watch the tide, which does not have a left.',
      progress:
        'Six Saltcrabs. I have had to write them up. Obstruction, six counts. None of them would give a name.',
      report:
        'The road is open, and the cabbages are through. He left you one. I have it in the guard house. It is a good one. And this, which is from the town.',
    },
  },
  {
    key: 'sr_pike',
    row: 'r17',
    giver: 'npc.halvard',
    title: 'A Pike for the Watch',
    ask: 'One of my watchmen broke his pike on a boarding hook, and he has been doing the night round with a broom. He does it very well, and that is the worst part. An iron spear, please. Fine work, or better.',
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
      accepted:
        'Iron head, ash shaft. Lay it across one finger when you are done. If it lies there and thinks about it, that is a spear.',
      progress: 'One iron spear, Fine or better. He has sharpened the broom.',
      report:
        'Look at that. Across one finger. He is going to walk taller, and he was not short. The broom is going up over the door. He asked me if it could.',
    },
  },
  {
    key: 'sr_quay_ring',
    row: 'r18',
    giver: 'npc.brannagh',
    title: "Brannagh's Challenge",
    ask: 'Nobody will get in the ring with me. I have started letting them win and they STILL will not. So you will have to do. Three bouts, one after another, and nobody lays a tooth on you between the first and the last. The other side is rats, yes. They turn up. I respect that.',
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
        'North of the long pier, past the last houses, after dark. That is where they come ashore. They do not wait for a bell, so do not stand there waiting for one.',
      progress:
        'Three bouts, and not one bite. I have put a chair out for myself. First time I have ever had to bring the chair.',
      report:
        "HA! Did you see the third one's face? I did. I was on the chair. I will say that you can fight, and I will say it loudly, and I will say it near people. Here.",
    },
  },
  {
    key: 'sr_rope_wire',
    row: 'r19',
    giver: 'npc.brannagh',
    title: "Sprat's Wire",
    ask: 'Sprat strung a loft over the harbor and bets people that they cannot cross it. I have lost three times. I am not built for it. I am built for the other thing, where you hit the water. Go across the Rope Loft, top to bottom, and do not fall. I want to see her face.',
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
      accepted:
        'By the ropewalk, high up. The ropes swing, and they swing together, so watch one of them and you have watched all of them. I worked that out on the way down.',
      progress:
        'The Rope Loft, top to bottom. She has asked me what I am grinning at. I said, teeth.',
      report:
        'She gave me back ALL of it. She said that you went over as if you were late for something. I will buy you a drink, but I would drink it, so here is the coin.',
    },
  },
  {
    key: 'sr_market_rush',
    row: 'r20',
    giver: 'npc.orrin',
    title: 'Market Day Rush',
    ask: 'It is market day, and the board in the Hall is covered in orders that nobody is filling, because everybody is at the board reading it. Take five of them, out of your own bag. The Travelers pay a little over the price for the trouble. I shall add something, and I shall not make a speech.',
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
      accepted:
        'The terminal in the Hall has an Orders tab. It is a market day job. On any other day the board is empty, and people stand and look at that.',
      progress:
        'Five buy orders, filled on a market day. Somebody has posted one for a hug. I am not counting that one.',
      report:
        'I can see the wood of the board. There is a picture under there. Somebody painted a fish. I have worked in this Hall for nineteen years. Here, before I become unlike myself.',
    },
  },
  {
    key: 'sr_nails',
    row: 'r21',
    giver: 'npc.tibbet',
    title: 'Nails and Rivets',
    ask: 'Do you know how many nails there are in a boat? Nor does Dunstan, because he keeps coming back. Eight iron ingots, and I will draw the wire and cut them myself. It is the only job where I can think about something else, and I have a great deal of something else.',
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
      accepted:
        'Iona has the forge, if you would rather not make your own. She will ask what it is for. Say nails, and watch a proud woman suffer.',
      progress:
        'Eight iron ingots. Dunstan has been in to borrow a nail. One nail. He has gone away happy, and that cannot last.',
      report:
        'Eight, and no slag in them. That is about four thousand nails. I am going to make the first one very slowly, with a little hat on it, and then I am going to be quick.',
    },
  },
  {
    key: 'sr_tide_board',
    row: 'r22',
    giver: 'npc.tibbet',
    title: 'Fix the Tide Board',
    ask: 'The tide board in the square slips a notch every week. Half the town plans its day by it, and the other half by the sea, and they meet at lunch and argue. It wants new gears. Two copper ingots for the wheels, and four scrap to cut the teeth from.',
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
      accepted:
        'Copper first, then the scrap. I will fit them tonight, when there is nobody about to tell me what time they think it is.',
      progress:
        'Two copper ingots, then four scrap. This morning it said high water, and there was a dog standing in the harbor looking at it.',
      report:
        'There. Listen to that tick. Right on the tide, and the port will notice by Friday, and it will not say a word to me. That is how I shall know. This is for you.',
    },
  },
  {
    key: 'sr_cliff_visitor',
    row: 'r23',
    giver: 'npc.maren',
    title: 'What Walks the Cliff',
    ask: 'Something walks about on the cliff top, by day, as if it owned it. It is not a gull and it is not a goat. I have said good morning to it from a long way off, and it looked round, and I have not said good morning to it since. See it off. I would like to have my cliff back.',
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
        'The cliff top west of Gullrock, past the ledges. You will see it a long way off, and that is the only kind thing I can say about it. Eat first. Take the best that you have got.',
      progress:
        'The Slagback, on the cliff top. The razorbeaks have all moved round to the one side. They look like people on a boat.',
      report:
        'I went up this morning and there was nothing there but wind. I sat down right in the middle of where it used to stand. I do not say this kind of thing, so I will say it quickly. Thank you. That is all. Take it.',
    },
  },
  {
    key: 'sr_shrine_offerings',
    row: 'r24',
    giver: 'npc.ebb',
    title: 'Offerings for the Shrine',
    ask: 'There is an offering left at each low tide, and it has always been shells. The sea has taken to giving them back. I found them in a row on the step this morning. I think it may be tired of shells. Bring me three salt. It is its own, and it may be glad to see it.',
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
        'I put it out at the next low water. After that it is between the two of them, the stone and the sea. I go indoors. I do not like to stare.',
      progress: 'Three salt. There were more shells today. It has started to sort them by size.',
      report:
        'It went in the night, and there was nothing on the step but one wet pebble, in the middle. I have put it on my windowsill. That makes two of us who have been thanked. This is from me.',
    },
  },
  {
    key: 'sr_pier_song',
    row: 'r25',
    giver: 'npc.gannet',
    title: 'A Song on the Pier',
    ask: 'The keepers used to stand on the end of the long pier at dusk and sing the lamps on. That is what they called it. Nobody does it now, because nobody wants to be the one doing it. Learn the shanty and sing it, out at the end, when the light goes. The words are on the plaque outside the hall.',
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
        'You want a flute and a practised breath. Dusk, at the far end. Sing it to the water, not to us. We will be there, and we will be looking at our boots.',
      progress:
        'The shanty, at the end of the pier, at dusk. Three people have asked me, quite casually, what time the sun goes down.',
      report:
        'It came back off the water a beat late, as if there was somebody out there joining in. Old Perch took his hat off. I have known that man since I could walk, and I did not know that he had hair. Here.',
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
