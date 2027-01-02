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
    ask: 'Every post on the Root Walk drinks a flask a week. I know each of them by how it drinks. Number nine sips. The cellar is dry, so that is ten flasks of lamp oil, please, and I can stop rationing them like an aunt with the jam.',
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
      accepted: 'Osric sells it by the flask. He will tell you it is good oil. It is oil.',
      progress:
        'Ten flasks of lamp oil. Number nine is down to fumes and is being very brave about it.',
      report:
        'Ten. That is a month of light, if number four behaves. This is for your feet. I always pay for feet, it is mostly what I have spent.',
    },
  },
  {
    key: 'ww_squirrels',
    row: 'r2',
    giver: 'npc.sorrel',
    title: 'Squirrels in the stores',
    ask: 'I dry my caps in the inn cellar, and the nutcache squirrels have found the baskets. They do not even eat them. They move them. Chase four off for good, or feed three until they would rather sit than steal. I do not mind which. I would just like to know where things are.',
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
      accepted:
        'The cellar hatch is behind the inn. Berries hold their attention. So does a stick, but they remember a stick.',
      progress:
        'Four squirrels gone, or three of them fed. Yesterday I found a whole basket inside a smaller basket.',
      report:
        'Everything is where I left it. I stood and looked at it for a while, just for the pleasure. This is for you.',
    },
  },
  {
    key: 'ww_fletching',
    row: 'r3',
    giver: 'npc.hob',
    title: 'Fletching',
    ask: 'I am down to quills. Duck feathers make the best vanes, and the driftgulls on the lake drop the same sort and never come back for them. Eight, and straight. A bent feather will take an arrow to somebody you have to apologize to.',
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
      accepted:
        'Glimmerpool, on the lake side. You can wait for the gulls to drop them, if you have a day to spare. I have done it. I recommend it.',
      progress: 'Eight feathers. Hold each one up and look down it, like a road.',
      report:
        'Look at that. Not a kink in the lot. Somebody is going to hit what they aimed at for once, and be unbearable.',
    },
  },
  {
    key: 'ww_range_bow',
    row: 'r4',
    giver: 'npc.hob',
    title: 'A bow for the range',
    ask: 'The range bow cracked at the grip, and the young ones have been sharing a branch with a string on it. I want them to have a longbow, Fine work or better. You learn on a bad bow and you spend ten years learning it again.',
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
      accepted:
        'Ash for the staves, and a string you would trust with your own nose. Go slowly on the bend. The wood will tell you when it has had enough.',
      progress:
        'One longbow, Fine or better. They have named the branch. It is getting hard to take it away.',
      report:
        'Oh, that is sweet. Listen to it. I am going to let the smallest one have the first shot, and you may hear about a window.',
    },
  },
  {
    key: 'ww_glowcaps',
    row: 'r5',
    giver: 'npc.sorrel',
    title: 'Caps after rain',
    ask: 'After a wet night the old wood throws up caps, and nobody here will walk out for them before breakfast. Six glowcaps, clean, and I can have them on the stall while the town is still deciding whether it is awake.',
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
      accepted:
        'Look low, under the roots, on the side that never dries. If it is glowing at you, that is the one. It is not a trick. They are only vain.',
      progress: 'Six glowcaps. Brush them, do not wash them. They sulk.',
      report:
        'Look at them. I am going to keep one on the sill and call it a lamp, and Wick can shout at me. Your share.',
    },
  },
  {
    key: 'ww_lost_fawn',
    row: 'r6',
    giver: 'npc.ysolde',
    title: 'The lost fawn',
    ask: 'A Moss Deer fawn went out through a gap in the rail and into the fog, and it is too frightened to come when it is called. They follow each other. Feed any Moss Deer out there by hand, gently, and the word goes round that we are all right. The little one will walk in behind it.',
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
      accepted:
        'Crouch. Slow hands, and berries if you have them. If it bolts, let it, and sit down. They cannot bear not knowing what you are doing.',
      progress:
        'A Moss Deer, fed from your hand. I have left the gate open and I am pretending not to look at it.',
      report:
        'It walked in at dusk as if it had only been to the shops. I said nothing. I went and mended the rail and had a small cry. Do not put that about.',
    },
  },
  {
    key: 'ww_pen_wolves',
    row: 'r7',
    giver: 'npc.ysolde',
    title: 'Wolves at the pens',
    ask: 'Fog Wolves have been testing the rails at night. They are not wicked. They are good at sums, and they have worked out that nobody stands there after supper. Put three down, after dark, and they will do the sum again.',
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
        'They come up through the trees from the south, three at a time, and the one you can see is not the one to watch. Meet them out there. Do not wait at the rail.',
      progress: 'Three Fog Wolves, after dark. The deer are sleeping standing up.',
      report:
        'Every one of them is lying down tonight. I went round twice to look. Here, and go and lie down yourself.',
    },
  },
  {
    key: 'ww_sawpit_props',
    row: 'r8',
    giver: 'npc.corran',
    title: 'Props for the sawpit',
    ask: 'There are tunnels under the sawpit, and the roof has started to talk. Then the weasels moved in, which tells you what weasels know about roofs. Get through to the side gallery and see that it still holds, or shift two of the weasels and I will go down and do it myself.',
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
      accepted:
        'The hatch is by the pit. If it creaks, carry on. It is when it stops creaking that you want to walk faster.',
      progress:
        'The side gallery, or two weasels. My boy has offered to go down. I have told him that you are doing it.',
      report:
        'Good. He is furious. He had a helmet ready and everything. This is from me, and it would have been from his mother too if I had told her.',
    },
  },
  {
    key: 'ww_bridge_planks',
    row: 'r9',
    giver: 'npc.corran',
    title: 'A bridge plank short',
    ask: "The footbridge over the Hushbrook is missing planks. People have started taking a run at it. Six ash planks and it gets mended this week, before somebody's grandmother finds out that she can still jump.",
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
      accepted:
        'Any sawbench will do. Plane them on both sides. Somebody always turns one over and gets a splinter, and then there is a meeting.',
      progress:
        'Six ash planks. She jumped it, by the way. Yesterday. She has asked us not to hurry.',
      report:
        'Straight and flat. I will lay them tonight, and leave her a little gap at the far end.',
    },
  },
  {
    key: 'ww_deep_silk',
    row: 'r10',
    giver: 'npc.osric',
    title: 'Silk from the Deep',
    ask: "The looms here eat silk, and the best of it comes off the gloom spiders in Spinner's Deep. I have taken money for cloth that I have not got. I am telling you so that you know you are dealing with somebody honest, and in a hurry. Six bundles of silk floss.",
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
      accepted:
        'The Deep is out east of the Root Walk. Cut the webs or burn them, but take a light in. It is the ones who go in without a light that we have to go in for.',
      progress: 'Six bundles of silk floss. Two customers have been in. I hid.',
      report:
        'Clean, and the full six. I can stop using the back door. You have saved a small, sweating business, and here is your money.',
    },
  },
  {
    key: 'ww_fine_lantern',
    row: 'r11',
    giver: 'npc.fidget',
    title: 'A lantern that lasts',
    ask: 'I want to show the Wardens a lantern that does not gutter in fog! I have made eleven, and they all gutter, each in its own way. So you make one, Fine work, and I will take it apart and find out what you did that I did not. That is not cheating. That is science.',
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
      accepted:
        'Copper, quartz, a flask of oil. Everybody hurries the seam. I hurry the seam. Do not hurry the seam.',
      progress:
        'A lantern, Fine or better. Number twelve caught fire, which is at least not guttering!',
      report:
        'Oh. Oh, it is the SEAM. I can see it from here. Now I cannot bring myself to take it apart. I am going to have to just be told how you did it, like anybody else.',
    },
  },
  {
    key: 'ww_moth_season',
    row: 'r12',
    giver: 'npc.fidget',
    title: 'Moth season',
    ask: 'Lantern Moths! They shed a dust, and a pinch of it on a wick burns like noon. I would like three pinches. Spark dust is spark dust, so I do not mind where it is from. Or take three moths by night, and I will sweep up after them myself. I have a small broom.',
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
      accepted:
        'Hang a lantern out after dark and then sit still, which I am told is the hard part. They come to you.',
      progress:
        'Three pinches of spark dust, or three moths by night. I have been standing by the lantern. They land on my head.',
      report:
        'That is a year of wicks! Shade your eyes when you next pass the workshop. And afterwards. Possibly for a day or so.',
    },
  },
  {
    key: 'ww_jetty_crayfish',
    row: 'r13',
    giver: 'npc.ysolde',
    title: 'Crayfish on the jetty',
    ask: 'Pale Crayfish have taken the jetty at Glimmerpool, and the fishers are standing on the shore holding their rods and looking at us. The Wardens keep the paths. A jetty is a path that gave up. Put three of them off it.',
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
        'West, on the lake shore, and go by day. They go for the ankles, and they work in pairs. Keep the water where you can see it.',
      progress:
        'Three Pale Crayfish, off the jetty. One of the fishers has started fishing in a puddle, to make a point.',
      report:
        'The jetty is full of fishers again, all not talking to each other. Peace, they call it. They have sent you something, and so have I.',
    },
  },
  {
    key: 'ww_smoke_racks',
    row: 'r14',
    giver: 'npc.corran',
    title: 'Smoke for the racks',
    ask: 'Glimmerpool smokes its catch, and the racks want a wood that burns slow. Ash goes up like gossip. Eight oak logs, and I will cart them over. I like the drive. I come home smelling like supper, and the dog is very pleased with me.',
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
      accepted:
        'Oak. If it splits easily and looks pleased about it, that is ash, and you have been had.',
      progress: 'Eight oak logs. The dog has been sitting by the cart since you said yes.',
      report:
        'That is a winter of fish, near enough. Some of it is for you, if the dog does not get to the cart first. Take the coin now, in case.',
    },
  },
  {
    key: 'ww_greythorn_map',
    row: 'r15',
    giver: 'npc.greythorn',
    title: "Greythorn's lost map",
    ask: 'I had a map in my hand in the Wending, and then the fog came down, and then I did not. It is in the hall where the paths loop back. I do not want it fetched. I want to know if the hall is still there, because last time I was not certain of it. Go in, stand in it, and come and tell me.',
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
      accepted:
        'North of the Root Walk. The fog comes and goes, like breathing. Walk while it is breathing in. If you meet the same stump twice, the stump is not the one that is lost.',
      progress:
        'The fog hall in the Wending, where the paths loop back. I have drawn it from memory four times. They are all different, and I like all of them.',
      report:
        'It is there, then. Good. That is a great weight off an old mind. The map can stay where it is a while. It is the only one of mine that has ever been where it shows.',
    },
  },
  {
    key: 'ww_chart_sinks',
    row: 'r16',
    giver: 'npc.greythorn',
    title: 'A chart of the Sinks',
    ask: 'Nobody has mapped the Sinks since the water moved. So go and walk. I do not mind which way you go, and nor should you. Forty blocks of new ground, and I will ink in whatever you saw. If the wood has nothing new left to show you, I will copy the map you have, and be jealous.',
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
      accepted:
        'South of Barkhollow for the Sinks, but any new ground will do. Go the way that you would not have gone. That is the whole of the trade.',
      progress:
        'Forty new blocks of the map, or the whole of the wood. There is no wrong way to do it. I have tried to find one.',
      report:
        'Look at the edges on this. You went round the back of things. I am going to ink it tonight, and I am going to enjoy it.',
    },
  },
  {
    key: 'ww_ring_readings',
    row: 'r17',
    giver: 'npc.ondine',
    title: 'Readings at the Fog Ring',
    ask: 'There are carvings on the white stones of the Fog Ring, and in all these years nobody has copied them. I asked why. They said that they had always assumed somebody had. Read three of the four, and tell me what they say.',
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
      accepted:
        'North east, past the old wood. The stones stand round the Waystone. Put your hand flat on one before you read it. It does nothing. I only think it is polite.',
      progress: 'Three of the four carvings at the Fog Ring. Take your time. They have.',
      report:
        'Plain cuts, and deep. Somebody meant them to be read by a person who was cold and tired and did not want a poem. I like whoever it was. Sit a moment, if you can.',
    },
  },
  {
    key: 'ww_tonic',
    row: 'r18',
    giver: 'npc.liss',
    title: 'A remedy for Thessaly',
    ask: 'Thessaly has a cough. She says that she has not. I can hear it through two walls. A Health Potion, Fine work, and do not tell her what it is for, or we will have to have the conversation about her being perfectly well.',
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
      accepted:
        'If she asks, it is for the stores. She will not believe you, and she will be polite about it. That is how you will know that she is ill.',
      progress:
        'A Health Potion, Fine or better. She coughed in the middle of telling me that she does not cough.',
      report:
        'She drank it to prove that it would do nothing. It has done nothing so well that she has slept all night. Not a word to her. Thank you.',
    },
  },
  {
    key: 'ww_owl_tower',
    row: 'r19',
    giver: 'npc.kestrel',
    title: 'The owl in the tower',
    ask: 'There is a signal fire at the top of the old watchtower, and it has not been lit in my time, because there are owls on every floor under it. I do not blame them. It is a nice tower. Get to the top, past them or through them, and I will know that it can be done.',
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
      accepted:
        'Do not look at them on the stairs. An owl takes that as the start of a conversation.',
      progress:
        'The top floor of the Owl Tower. I can see the window from here. Wave, if you like. I will wave back.',
      report:
        'I saw you! Up there, against the sky, with owls coming out of every window under you. Then it can be lit, if we ever need it. I hope that we never do, but it is nice to know.',
    },
  },
  {
    key: 'ww_bough_stock',
    row: 'r20',
    giver: 'npc.osric',
    title: 'Stock for the Bough',
    ask: 'People come all this way to buy what Mossgate makes, and lately Mossgate has been making excuses. Make things. Anything. Sell ten of them over any counter in the wood, and I can go back to saying that trade is brisk without crossing my fingers.',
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
      accepted:
        'Whatever you like making. I have sold a great many spoons to people who came in for a bow. I will hear about it.',
      progress:
        'Ten things that you made, sold over a counter in the wood. I have told one customer that the empty shelf is a display.',
      report:
        'The stalls look as if somebody lives here. Two people had an argument over a stool this morning. I was so proud. Your cut.',
    },
  },
  {
    key: 'ww_honey',
    row: 'r21',
    giver: 'npc.osric',
    title: 'Honeygrapes for the road',
    ask: 'Honeygrapes. Dawnmeadow goes silly for them, and they will not grow there, because there is too much sky. Six, and I will send them down the road in a box with straw in it, and a letter saying that it was very difficult.',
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
      accepted:
        "They want a patch where the light gets in. Find a hole in the roof of the wood and look underneath it. And do not eat them on the way. I can always tell. Everybody's chin shines.",
      progress: 'Six honeygrapes. Show me your chin. Hm.',
      report:
        'Six, and a clean chin. I do not know how you did it. I have never once managed it myself. Here.',
    },
  },
  {
    key: 'ww_charcoal',
    row: 'r22',
    giver: 'npc.edwy',
    title: "Edwy's coal",
    ask: 'Wood burns. It does not WORK. For iron I need coal, eight lumps, and then the forge stays at heat all week and I can stop getting up at three to look at it.',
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
      accepted: 'Dry, if you can. Wet coal spits, and I have only the one pair of eyebrows.',
      progress:
        'Eight lumps of coal. I was up at three. It was fine. It is never the nights when I go that it goes out.',
      report:
        'Good and dry. I will sleep straight through. If you hear hammering at three it is because I woke up anyway.',
    },
  },
  {
    key: 'ww_sinks_visitor',
    row: 'r23',
    giver: 'npc.wick',
    title: 'The thing at the Sinks',
    ask: 'Something walks the Sinks in broad daylight and breaks my lamps. It does not take the oil. It does not even look at them. It breaks them and goes on, as you would with a cobweb. The Wardens say a Mireling. Put it down, would you. I have asked nicely. I left a note.',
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
      accepted:
        'South of Barkhollow. It is a good deal stronger than anything near it, so go rested, and eat first. I do not want to have to light a post for you.',
      progress:
        'The Mireling at the Sinks. It broke another. Number thirty one. That was a good lamp.',
      report:
        'All of them lit, and all of them still lit. I walked the whole row and said the numbers out loud. People looked at me. Let them look. They could see where they were going.',
    },
  },
  {
    key: 'ww_hollow_song',
    row: 'r24',
    giver: 'npc.thessaly',
    title: 'A song for the Hollow',
    ask: 'The fog came in early this year, and everybody is being sensible. It is dreadful. Nobody has dropped a tray in a month. Learn the Hum of Courage and sing it by the inn, where they cannot pretend they did not hear. I would do it, but they are used to me.',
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
      accepted:
        'It is the one everybody knows and nobody admits to knowing. Start it off. You only have to start it.',
      progress: 'The Hum of Courage, at the inn. If you feel foolish, you are doing it right.',
      report:
        'Did you hear them? Third row back, pretending to cough, in tune. Somebody dropped a tray. I am so very pleased. This is for you.',
    },
  },
  {
    key: 'ww_crown_wager',
    row: 'r25',
    giver: 'npc.nightjar',
    title: "Nightjar's wager",
    ask: 'I told the guards that you could cross the walk above the square, at night, without one lamp turning your way. They laughed. I do not enjoy being laughed at, so I put money on it. I ought to have asked you first. I see that now. Half of it is yours.',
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
      accepted:
        'Go up at night, and go soft. It takes a practised step. When a lamp swings, you are part of the tree. Believe it. It helps.',
      progress:
        'The crown, at night, unseen. They are being extra careful. I may have mentioned it to them. It is more of a win that way.',
      report:
        'They paid. One of them swore that he saw nothing and then listened to himself say it. Here is your half. I have rounded it in my own favor. I thought you would like to know that I said so.',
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
