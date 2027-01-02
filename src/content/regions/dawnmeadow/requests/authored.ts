import { REQUEST_BALANCE as RB } from '../../../balance/requests';
import { UNDERMILL_BUILT } from '../../../world/dungeons/undermill';
import { BELOW_REQUESTS } from './lamplighter';
import { THREAD_STAGES } from './threads';
import type { Cond } from '../../../dialogue/types';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef, RequestObjective } from '../../../requests/types';

/** The town has come to know the player: enough Renown at home for the far and weighty jobs. */
const KNOWN_TOWN: Cond = { renown: { region: RB.homeRegion, atLeast: RB.knownTownRenown } };

/**
 * Dawnmeadow's authored requests (POW-M4-12, regions/01-dawnmeadow section 10), the ones the
 * game can run today. Each is written once here: the job, the asker's words, one line per way to
 * finish, and what the giver says. `requests/index.ts` turns the jobs into `RequestDef`s,
 * `strings/dawnmeadowRequests.ts` the words into strings and `dialogue` the lines into
 * conversation. The rest of the table waits on places and mechanics that are not built (the
 * Undermill, carvings, the tower clock): see the PR for the list.
 *
 * Voice: plain, a little dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export type { AuthoredRequest };

const deliver = (
  item: string,
  qty: number,
  to: string,
  minQuality?: 1 | 2 | 3,
): RequestObjective => ({
  kind: 'deliver',
  item,
  qty,
  to,
  ...(minQuality ? { minQuality } : {}),
});

export const AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'bread_road',
    row: 'r1',
    giver: 'npc.cook',
    title: 'Bread for the road',
    ask: "There is a wagon out at first light and four carters on it, and somebody ate their bread. I am not saying who. It was very good bread. Three loaves will do, or one proper baker's loaf, and I can look them in the eye.",
    ways: [
      { id: 'bread', label: 'Bring bread', steps: [deliver('item.dish_bread', 3, 'npc.cook')] },
      {
        id: 'loaf',
        label: "Bring a baker's loaf",
        steps: [deliver('item.bakers_loaf', 1, 'npc.cook')],
      },
    ],
    reward: { coin: 40, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do the carters need feeding?',
      remind: "About the carters' bread.",
      accepted:
        'Flour, a pot and a bit of waiting. Use mine, if you like. Bring it to me and I will wrap it, so that it looks as if I planned it.',
      progress:
        "Three loaves of bread, or one baker's loaf. I had another slice. I am not proud of it.",
      report:
        'Still warm. That is going in a cloth before I can get at it. This is for you, and there is one missing, and I am sorry.',
    },
  },
  {
    key: 'song_inn',
    row: 'r11',
    giver: 'npc.cook',
    title: 'A song for the inn',
    ask: 'It has gone quiet in here. Nobody has fallen out. They have only run out of things to say, all on the same night, and now each of them is waiting for somebody else. Learn the Hum of Courage and sing it by the fire. It does not have to be good. It has to be first.',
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
            at: 'hearthford.inn',
          },
        ],
      },
    ],
    reward: { coin: 35, renown: 1 },
    estMinutes: 6,
    talk: {
      offer: 'Could the inn use a song?',
      remind: 'About the song.',
      accepted:
        'Low and steady. If you forget how it goes, go round again. They will only think that it is a long one.',
      progress:
        'The Hum of Courage, in the common room. Old Marl has started counting the beams. Out loud.',
      report:
        'Listen to that. He is telling the one about the goose. Nobody has ever let him get to the end of it, and nobody is going to tonight. Lovely. This is for you.',
    },
  },
  {
    key: 'wool_downs',
    row: 'r7',
    giver: 'npc.outfitter',
    title: 'Wool from the downs',
    ask: 'I have cut out five coats and I have got the wool for two. The rams up by Millbrook shed it all over the fences, and then look at you as if you had taken it. Six tufts, or two lengths of cloth if you have a loom handy.',
    ways: [
      {
        id: 'tufts',
        label: 'Bring wool tufts',
        steps: [deliver('item.wool_tuft', 6, 'npc.outfitter')],
      },
      {
        id: 'cloth',
        label: 'Bring wool cloth',
        steps: [deliver('item.wool_cloth', 2, 'npc.outfitter')],
      },
    ],
    reward: { coin: 45, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do you need wool?',
      remind: 'About the wool.',
      accepted:
        'Look on the fences before you look at the rams. It is the same wool, and the fences do not charge.',
      progress:
        'Six wool tufts, or two lengths of wool cloth. I have put a sleeve on one of them, to keep my spirits up.',
      report:
        'Oh, that is soft. Put your face in it. Go on, everybody does, and then they pretend that they did not. Here is your share, and come and see me before the frost.',
    },
  },
  {
    key: 'moss_poultice',
    row: 'r4',
    giver: 'npc.herbalist',
    title: 'Moss for the poultice',
    ask: 'A poultice is moss and good intentions, and I am out of moss. Eight tufts, from out on the Commons. It is for knees, mostly. This is a town that kneels on things.',
    ways: [
      {
        id: 'moss',
        label: 'Bring moss tufts',
        steps: [deliver('item.moss_tuft', 8, 'npc.herbalist')],
      },
    ],
    reward: { coin: 30, renown: 1 },
    estMinutes: 6,
    talk: {
      offer: 'Is there anything you need gathered?',
      remind: 'About the moss.',
      accepted: 'Clean ones. If a Mossling is sitting on it, that is not moss. That is a Mossling.',
      progress:
        'Eight tufts of moss. A man came in yesterday with a knee like a turnip. I gave him a turnip to compare it with. He felt better.',
      report:
        'Clean, and dry, and not one of them is looking at me. That is a month of knees. Here.',
    },
  },
  {
    key: 'kindling_forge',
    row: 'r9',
    giver: 'npc.smith',
    title: 'Kindling for the forge',
    ask: 'This forge eats like my brother. Ten logs, oak or ash, whichever you meet first. I could go myself, but then there would be nobody here to let it go out.',
    ways: [
      { id: 'oak', label: 'Bring oak logs', steps: [deliver('item.oak_log', 10, 'npc.smith')] },
      { id: 'ash', label: 'Bring ash logs', steps: [deliver('item.ash_log', 10, 'npc.smith')] },
    ],
    // The first pick, for a player with no coin for one: ore needs a pick (owner decision, 2026-12-21).
    reward: { coin: 45, renown: 1, items: [{ item: 'item.pick_copper', qty: 1 }] },
    estMinutes: 8,
    talk: {
      offer: 'Does the forge need fuel?',
      remind: 'About the logs.',
      accepted:
        'Stack them by the door. Dry, if you have the choice. Green wood smokes, and then I have to talk to the neighbors.',
      progress: 'Ten logs, oak or ash. He is a very nice man, my brother. He only eats.',
      report:
        'That will roar. Here is your coin, and have a pick with it. I made two. I always make two, in case I like the first one.',
    },
  },
  {
    key: 'copper_pots',
    row: 'r10',
    giver: 'npc.smith',
    title: 'Copper for pots',
    ask: 'The inn wants pots. Hesper drew me a picture of them. They have got faces on. I am going to leave the faces off and see if anybody mentions it. Three copper ingots, or eight ore, and I will do the smelting.',
    ways: [
      {
        id: 'ingots',
        label: 'Bring copper ingots',
        steps: [deliver('item.copper_ingot', 3, 'npc.smith')],
      },
      { id: 'ore', label: 'Bring copper ore', steps: [deliver('item.copper_ore', 8, 'npc.smith')] },
    ],
    reward: { coin: 55, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Any more metal work?',
      remind: 'About the copper.',
      accepted:
        'Ingots save me a morning. Ore saves you one. I have got more mornings than you have, so suit yourself.',
      progress: 'Three ingots, or eight ore. I did a face on a small one. Only to see.',
      report:
        'Good copper, and it takes a shine. They are going over tonight. I did faces on all of them, in the end. One looks like Garrick. Do not say that I said so.',
    },
  },
  {
    key: 'blade_orla',
    row: 'r3',
    giver: 'npc.guard',
    title: 'A blade for Orla',
    ask: 'We practice with four swords in the yard, and they have got about one edge between them. I want a bronze sword that is worth being careful with. Fine work, or better. People stand up straighter when they are holding something good.',
    ways: [
      {
        id: 'sword',
        label: 'Bring a Fine bronze sword',
        steps: [deliver('item.sword_bronze', 1, 'npc.guard', 1)],
      },
    ],
    reward: { coin: 80, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Does the yard need a blade?',
      remind: 'About the sword.',
      accepted: 'Take as long as it takes. I would sooner have it late than have it bent.',
      progress:
        'A bronze sword, Fine or better. Yesterday a recruit broke one of ours on a turnip. It was not even a large turnip.',
      report:
        'Look down that edge. I am going to have to make a rota. Nobody is going to want to go home. Thank you. This is from the watch.',
    },
  },
  {
    key: 'thornling_fernside',
    requires: [KNOWN_TOWN],
    row: 'r24',
    giver: 'npc.guard',
    title: 'Thornling at Fernside',
    ask: 'There is a Thornling Scout at Fernside Edge. They do not come out of the wood. One of them has, and it is standing about as if it was waiting for the rest. I would like it to be gone before they come and ask. It hits a good deal harder than it looks, so go in rested.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Thornling Scout down',
        steps: [{ kind: 'defeat', creature: 'creature.thornling_scout', count: 1 }],
      },
    ],
    reward: { coin: 90, renown: 3 },
    estMinutes: 15,
    talk: {
      offer: 'I heard something about Fernside.',
      remind: 'About the thornling.',
      accepted:
        'The west road, past the arch. Keep something solid beside you, so that it has to come round. And if you do not like the look of it, walk away. It will still be there when you are ready.',
      progress:
        'One Thornling Scout, at Fernside Edge. I go up the tower and look every morning. I have started to think that it looks back.',
      report:
        'Then that was the only one. I have slept with my boots on since Monday. I am going to take them off, and I do not want anybody to be near me when I do. Here.',
    },
  },
  {
    key: 'chapel_roof',
    row: 'r25',
    giver: 'npc.pilgrim',
    title: 'Mend the chapel roof',
    ask: 'There is a hole in the chapel roof. At night I lie under it and look at the stars, and I have got used to it, and I would leave it. But other people come in there, and some of them do not like to be rained on. Six planks. Oak, or ash.',
    ways: [
      {
        id: 'oak',
        label: 'Bring oak planks',
        steps: [deliver('item.oak_plank', 6, 'npc.pilgrim')],
      },
      {
        id: 'ash',
        label: 'Bring ash planks',
        steps: [deliver('item.ash_plank', 6, 'npc.pilgrim')],
      },
    ],
    reward: { coin: 50, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Does the chapel need anything?',
      remind: 'About the roof.',
      accepted:
        'The wayside chapel, south of the town. I will put them up. I have been asked not to, before now. It was a different roof.',
      progress:
        'Six planks, oak or ash. It rained in on a wedding. They were very nice about it. She said that she had wanted flowers, and something would come up.',
      report:
        'It is mended. I left a small gap, by the edge, about so wide. You can get one star in it. Nobody will be rained on who does not choose to be. Take this, and go well.',
    },
  },
  {
    key: 'boar_fence',
    row: 'r5',
    giver: 'npc.farmer',
    title: 'The boar at the fence',
    ask: 'A Bramble Boar keeps coming through our fence. Dad mends it, and the boar watches him do it, and then it comes through again just beside where he mended. I think that it might be lonely. You could put it down. Or you could feed it, and it might stop trying so hard to be noticed.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Bramble Boar down',
        steps: [{ kind: 'defeat', creature: 'creature.bramble_boar', count: 1 }],
      },
      {
        id: 'feed',
        label: 'Feed the Bramble Boar',
        steps: [{ kind: 'feed', creature: 'creature.bramble_boar', count: 1 }],
      },
    ],
    reward: { coin: 45, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is something wrong at the farm?',
      remind: 'About the boar.',
      accepted:
        'It comes round at dusk. Berries, and do not hurry it. I have got a name for it. I am not going to tell you, in case you have to do the other thing.',
      progress:
        'The boar by the fence. Put down, or fed. Dad has started to talk to it while he works. He says that he is swearing.',
      report:
        'The fence is still up! Dad went out and stood by it, and he looked a bit lost. He says he owes you a drink, and he does not say that, so go and get it before he remembers. This is from me.',
    },
  },
  {
    key: 'pie_aldo',
    row: 'r23',
    giver: 'npc.miller',
    title: 'A pie for Aldo',
    ask: 'My mother made a berry compote that people walked here from Hearthford for. She never told me how. She said that I would work it out. That was thirty years ago, and I have got a very good idea now of what it was not. Could you make me one? Fine work. I only want to sit down with it.',
    ways: [
      {
        id: 'compote',
        label: 'Bring a Fine berry compote',
        steps: [deliver('item.berry_compote', 1, 'npc.miller', 1)],
      },
    ],
    reward: { coin: 50, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is there something you miss?',
      remind: 'About the compote.',
      accepted:
        'There is a pot at the inn that you can use. I know that there are berries in it. After that I am guessing.',
      progress:
        'A berry compote, Fine or better. I have washed the blue bowl. It was always the blue bowl.',
      report:
        'Give me a minute. No. That is nearly it. She put something else in. But that is nearly it, and I had forgotten that I knew what it was like. I am going to have the rest of it on the step. Thank you.',
    },
  },
  {
    key: 'crabs_bait',
    row: 'r14',
    giver: 'npc.fisher',
    title: 'The crabs took my bait',
    ask: 'The reed crabs have had my bait again. They take the lid off. They put the lid BACK. I open it up in the morning like a fool, every time. Three of them off the jetty, and I might get to fish.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Reed Crabs down',
        steps: [{ kind: 'defeat', creature: 'creature.reed_crab', count: 3 }],
      },
    ],
    reward: { coin: 40, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is something bothering the fish?',
      remind: 'About the crabs.',
      accepted:
        'Go in close. They guard their own patch and they do not chase, so you can always step back and have a think. I have had a good many thinks.',
      progress: 'Three crabs, off the jetty. I put a stone on the lid. They have taken the stone.',
      report:
        'I opened it up just now, and there was bait in it. I nearly did not know what to do. Here is a little for your trouble. And come and sit, if you have nowhere to be.',
    },
  },
  {
    key: 'oil_quarry',
    marks: ['quarry'],
    requires: [KNOWN_TOWN],
    row: 'r16',
    giver: 'npc.foreman',
    title: 'Lamp oil for the quarry',
    ask: 'There are lamps all along the quarry lip, so that at night you can see where the quarry starts. They are dry. So at the moment we are finding out by memory. Three flasks of lantern oil.',
    ways: [
      {
        id: 'oil',
        label: 'Bring lantern oil',
        steps: [deliver('item.lantern_oil', 3, 'npc.foreman')],
      },
    ],
    reward: { coin: 45, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Anything the quarry is short of?',
      remind: 'About the oil.',
      accepted:
        'Brin has it by the flask, up in Hearthford. Or make it, I am not particular. Only do not be a hero and bring it in the dark.',
      progress:
        'Three flasks of lantern oil. I have got a man out there holding a candle. He has been told not to sneeze.',
      report:
        'That is the whole lip lit. I walked along it just now. It is a good deal nearer than any of us thought. Here. That is from everybody, and most of all from the one with the candle.',
    },
  },
  {
    key: 'moorhounds_dusk',
    requires: [KNOWN_TOWN],
    row: 'r19',
    giver: 'npc.hermit',
    title: 'Moorhounds at dusk',
    ask: 'When the light goes, the moorhounds come down off the moor. They hunt in a pack, and they sing first, so that you know. It is a very fine noise and I would like it to be further away. Two of them. The rest will take the hint.',
    ways: [
      {
        id: 'defeat',
        label: 'Put the Moorhounds down',
        steps: [{ kind: 'defeat', creature: 'creature.moorhound', count: 2 }],
      },
    ],
    reward: { coin: 60, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is anything troubling you up here?',
      remind: 'About the hounds.',
      accepted:
        'Find a wall and put your back on it. If you run, they think that it is a game, and they are much better at it than you are.',
      progress:
        'Two Moorhounds. They are out from dusk. Last night they sat all round the well and sang down it. I think that they liked the echo.',
      report:
        'It is quiet. I lay awake for a while, listening to it. They were singing a long way off, over by the Ring, and it was beautiful. That is the right distance for it. Here.',
    },
  },
  {
    key: 'rats_cellar',
    row: 'r2',
    giver: 'npc.cook',
    title: 'Rats in the cellar',
    ask: 'There are grain rats in my cellar, and they have been at the cheese. I do not mind them eating it. They are sorting it. There is a pile that they do not think much of, and I made that one. Six of them, please. The hatch is in the yard.',
    ways: [
      {
        id: 'defeat',
        label: 'Clear the Grain Rats from the cellar',
        steps: [{ kind: 'defeat', creature: 'creature.grain_rat', count: 6 }],
      },
    ],
    reward: { coin: 60, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is that scratching in the cellar?',
      remind: 'About the rats.',
      accepted:
        'The back corner of the yard. They come at you three at a time. The barrels will roll if you lean on them, and you may, as long as you do not lean on the good one. You will know it. It has a ribbon on.',
      progress:
        'Six Grain Rats, in the cellar under the yard. I went and tried the cheese from the pile. They have got a point.',
      report:
        'Not a scratch. I can hear the fire. Sit down, you have not been sat down all day. That is on the house, and so is this. Not the cheese.',
    },
  },
  {
    key: 'grist_sluice',
    marks: ['mill'],
    row: 'r6',
    giver: 'npc.miller',
    title: 'Grist and sluice',
    ask: 'There is a big wheel under the mill, in the dark, that sets the water. I have not been down to it since my knees went. I hear it. I know that it is there. But it is one thing to hear it, and I would like somebody to have seen it. Go to the wheel hall and just look, and come and tell me how it is.',
    ways: [
      {
        id: 'visit',
        label: 'Reach the wheel hall under the mill',
        steps: [
          {
            kind: 'reach',
            room: UNDERMILL_BUILT.roomId('u2'),
            from: UNDERMILL_BUILT.portal('u1', 'u2'),
            withinTicks: 3600,
            anyDoor: true,
          },
        ],
      },
    ],
    reward: { coin: 70, renown: 2 },
    estMinutes: 15,
    talk: {
      offer: 'Is anything wrong under the mill?',
      remind: 'About the wheel.',
      accepted:
        'The door is on the path south of the mill. Mind the crabs. Water gets in everywhere, and it brings its friends.',
      progress:
        'The wheel hall. Go down and have a look at it, and say hello. I know. Say it anyway.',
      report:
        'Still round? And wet, and green all down the one side? It was always green on that side. Oh, I am glad. You get to thinking that a thing has gone, when it is only that you have stopped going down to it. This is for you.',
    },
  },
  {
    key: 'net_nessa',
    requires: [{ awake: 'skill.tailoring' }],
    row: 'r13',
    giver: 'npc.fisher',
    title: "Nessa's net",
    ask: 'My net went out on the last flood, and I was holding it, and for a bit we both went. I let go. It did not. I could use another. Wool cloth and flax fiber, knotted up tight on a loom.',
    ways: [
      {
        id: 'net',
        label: 'Bring a fishing net',
        steps: [deliver('item.fishing_net', 1, 'npc.fisher')],
      },
    ],
    reward: { coin: 55, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Where is your net?',
      remind: 'About the net.',
      accepted:
        'Wool cloth, flax fiber and a loom. Tailors can do it before breakfast. I do not know what it is that fishers can do before breakfast. Sit there, I suppose.',
      progress:
        'A fishing net. I have been using my hat. I caught a fish. It was a surprise to both of us.',
      report:
        'Look at the knots on that. You could pull up the river with it. I will not let go of this one, and then we shall see where I end up. Here, you earned it.',
    },
  },
  {
    key: 'cart_wheels',
    marks: ['quarry'],
    requires: [KNOWN_TOWN],
    row: 'r15',
    giver: 'npc.foreman',
    title: 'Cart wheels',
    ask: 'Two of my carts are down to the rim, and you can hear them coming from Hearthford. People have started to sing along. Two wheels, oak planks with a leather strap, and I can have my quarry back.',
    ways: [
      {
        id: 'wheels',
        label: 'Bring two cart wheels',
        steps: [deliver('item.cart_wheel', 2, 'npc.foreman')],
      },
    ],
    reward: { coin: 65, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Those carts look lame.',
      remind: 'About the wheels.',
      accepted:
        'Two oak planks to a wheel, and a strip of leather for the strap. Any workbench will do. Pell has one, and does not mind company.',
      progress:
        'Two cart wheels. They have got a second verse now. The crew taught it to the carter.',
      report:
        'Round. You would be surprised how rare that is, in a wheel. She went by me just now and I never heard her, and I very nearly got run over. That is good work. Here.',
    },
  },
  {
    key: 'readings_wren',
    requires: [KNOWN_TOWN],
    row: 'r17',
    giver: 'npc.scholar',
    title: 'Readings for Wren',
    ask: 'There is an old man on the moor who writes things on tablets and puts them down his own well. I have asked him why, and he said, well, where do you put yours? I have thought about it ever since. I do not climb. Would you go down and read me three of the four?',
    ways: [
      {
        id: 'read',
        label: 'Read three of the carvings in the well',
        steps: [
          {
            kind: 'read',
            fixtures: ['a', 'b', 'c', 'd'].map((k) => `fixture.m9_note_${k}`),
            count: 3,
          },
        ],
      },
    ],
    reward: { coin: 70, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'What are you working on?',
      remind: 'About the carvings.',
      accepted:
        'Old Fen, up on Cairnmoor. The carvings are down the well. Ask him first. He will say yes, but he likes to be asked.',
      progress:
        'Three of the four carvings, in the well on Cairnmoor. I have sharpened four pens. I only need the one. I got carried away.',
      report:
        "Weather. It is all weather. And then just there, one line, 'somebody came up to see me.' He has put the date. I am going to go and see him. I will get as far as the hill, and shout. Here, and thank you.",
    },
  },
  {
    key: 'tower_clock',
    requires: [{ awake: 'skill.tinkering' }],
    row: 'r18',
    giver: 'npc.reeve',
    title: 'The bell tower clock',
    ask: 'The clock in the bell tower has been wrong since the spring, and everybody has just gone along with it. We are all about a quarter of an hour late for everything, together, and nobody minds. But there was a wedding with no groom at it for a while, and I think that we had better stop.',
    ways: [
      {
        id: 'tinker',
        label: 'Tinker with the tower clock',
        steps: [{ kind: 'flag', flag: 'request.clock' }],
      },
    ],
    reward: { coin: 70, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is the clock wrong?',
      remind: 'About the clock.',
      accepted:
        'You can get at the works from the foot of the tower. It wants somebody who has handled gears, and who does not mind a pigeon.',
      progress:
        'The tower clock. It wants somebody who has handled gears. I have got so used to it that I was early this morning, and I did not know what to do with myself.',
      report:
        'It struck, and I looked up, and so did everybody in the square, and for a moment they all looked at each other as if they had been caught out. Thank you. The town pays its debts. It pays them on time, now.',
    },
  },
  {
    key: 'pilgrim_errand',
    row: 'r20',
    giver: 'npc.pilgrim',
    title: "The Pilgrim's errand",
    ask: 'I have a letter here, and it is for the chapel steps, and it has got to be left there in the dark. No, nobody will be there to take it. That is quite all right. It is not that kind of a letter. I would take it myself, but I have been walking since yesterday, and I have only just got my boots off.',
    ways: [
      {
        id: 'carry',
        label: 'Take the letter to the chapel after dark',
        steps: [
          {
            kind: 'carry',
            item: 'item.pilgrim_letter',
            place: 'wayside.chapel',
            phases: ['night'],
          },
        ],
      },
    ],
    give: [{ item: 'item.pilgrim_letter', qty: 1 }],
    reward: { coin: 45, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'You look like you have somewhere to be.',
      remind: 'About the letter.',
      accepted:
        'Here. The chapel is on the south road. After dark, mind. Put it on the steps, and come away, and if you hear anything, it is only me being grateful, from here.',
      progress:
        'The letter, on the chapel steps, after dark. There is no hurry about it. It is not late yet. It has only been late once.',
      report:
        'It is there, then. I thought that I felt it go. You did not ask me who it was to. I was all ready for you to ask, and I had nothing ready to say, so that was a kindness. Here. Go well.',
    },
  },
  {
    key: 'barrow_lights',
    requires: [KNOWN_TOWN],
    row: 'r21',
    giver: 'npc.reeve',
    title: 'Barrow lights',
    ask: 'Three shepherds have been in to tell me that there are lights on the downs at night, by the old barrow. They have told me three different things, and they were all standing together at the time. I would like one account, from somebody who will only say what they saw.',
    ways: [
      {
        id: 'watch',
        label: "Watch the downs by the Shepherd's Barrow after dark",
        steps: [{ kind: 'flag', flag: 'request.barrow_lights' }],
      },
    ],
    reward: { coin: 90, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'I hear there are lights on the downs.',
      remind: 'About the lights.',
      accepted:
        'South west, out on the downs. Go after dark, and stay for a while. If it is nothing, then say that it was nothing. I have got a column for that.',
      progress:
        "The Shepherd's Barrow, after dark. A fourth one has been in. He says that they were green, and that they knew his name.",
      report:
        'Lights. Low down, moving slowly, and no harm in them, and you do not know what they were. Do you know, that is the best report I have had all year. I have put it in just like that. Here is something for your night.',
    },
  },
  {
    key: 'stock_stalls',
    row: 'r22',
    giver: 'npc.shopkeeper',
    title: 'Stock for the stalls',
    ask: 'I will tell you my trouble. I have got a market street, and four stalls, and on a good day there is a dog on one of them. Make things! I do not mind what. Sell ten of them to any shop in Dawnmeadow, and somebody will see you doing it, and have a go themselves. That is how a market works. It is mostly embarrassment.',
    ways: [
      {
        id: 'sell',
        label: 'Sell ten things you made to shops in Dawnmeadow',
        steps: [{ kind: 'sell', count: 10, land: 'dawnmeadow' }],
      },
    ],
    reward: { coin: 80, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'Slow day?',
      remind: 'About the stalls.',
      accepted:
        'Bread, planks, ingots, a hat. Anything that you made yourself. Sell them wherever you like in the land. I will hear about it. I hear about everything. I only pretend to be dusting.',
      progress:
        'Ten things that you made, sold to a shop in Dawnmeadow. Somebody tried to buy the dog.',
      report:
        'Look out there. Three stalls, and there is a man selling spoons. Spoons! I have bought one. I have a drawer full of spoons. I do not care. This is for you.',
    },
  },
  {
    key: 'wasps_orchard',
    row: 'r12',
    giver: 'npc.farmer',
    title: 'Wasps in the orchard',
    ask: 'Thistle wasps have got the old hive up on the hill. We had bees in there. The bees have gone and sat in our apple tree, all in a lump, looking at it. I feel awful for them. Five of the wasps, and I think that they would go home.',
    ways: [
      {
        id: 'defeat',
        label: 'Clear the Thistle Wasps from Hive Hill',
        steps: [{ kind: 'defeat', creature: 'creature.thistle_wasp', count: 5 }],
      },
    ],
    reward: { coin: 55, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'You look like you have been stung.',
      remind: 'About the wasps.',
      accepted:
        'Hive Hill, out on the downs. Let them come to you, and do not go swinging at the nest. I did. Ask me to show you my arm. Do not ask me to lift it.',
      progress:
        'Five Thistle Wasps, on Hive Hill. Dad put a little roof over the bees, for the rain. He says that he was only leaning it there.',
      report:
        'They went back! All in one go, about an hour ago, right over the barn. You could feel it. Dad took his hat off. We will have honey by the summer, and you are having some of it. And this is for now.',
    },
  },
];

/** The request defs the tables make. */
export const authoredDefs = (): Record<string, RequestDef> => requestDefs(EVERY, RB.homeRegion);

/** The strings the tables make: titles, asks, ways, and the giver's lines. They come with the pack. */
export const authoredStrings = (): Record<string, string> => requestStrings(EVERY);

/** Every authored request the builders and the dialogue read: the single ones, then Thread stages. */
export const EVERY: readonly AuthoredRequest[] = [...AUTHORED, ...THREAD_STAGES, ...BELOW_REQUESTS];
