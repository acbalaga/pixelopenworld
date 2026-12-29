import { FS_REQUEST_FLAGS, FS_SITES } from '../../../pois/frostspineRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { FS_MINIS } from '../../../world/dungeons/frostspineMinis';
import { deliver, flag, KNOWN_HIGHHEARTH, reach, REGION, use } from './shared';
import { FS_THREAD_STAGES } from './threads';

const [FM1] = FS_MINIS;
const SECOND = 30;

/**
 * Frostspine's authored requests (POW-M9-05 part B, regions/06-frostspine section 10). `row` is the
 * table's row.
 *
 * Givers: a person who may become a partner (Magnus, Astrid, Jonas, Signe) names no request
 * (design/13), so their rows are given by someone near their trade: Ursel for the kitchen (r2, r3),
 * Nils for the coat (r4), Sunniva for the sleds (r13, r14), Bram for the forge (r15, r16), Ingrid for
 * the seam (r17) and Oswin for the stock (r24).
 *
 * Most rows can be done without a fight: only r7, r12, r17, r21 and r22 ask for one.
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const FS_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'fs_hearth_wood',
    row: 'r1',
    giver: 'npc.ursel',
    title: 'Wood for the Hearth',
    ask: 'The Great Hearth eats six logs a day and says nothing about it. Cloud pine burns the slowest. Fell six and carry them in, and forty people will have warm feet who never knew your name.',
    ways: [
      {
        id: 'logs',
        label: 'Bring six cloud pine logs',
        steps: [deliver('item.cloud_pine_log', 6, 'npc.ursel')],
      },
    ],
    reward: { coin: 320, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is there anything I can carry?',
      remind: 'About the wood.',
      accepted:
        'The pines are south of here, below Snowline. Leave the young ones. They are not ready.',
      progress: 'Six cloud pine logs.',
      report:
        'Put them down, put them down. There. Now hold your hands out to it. Go on. You earned that.',
    },
  },
  {
    key: 'fs_cheese_martens',
    row: 'r2',
    giver: 'npc.ursel',
    title: 'Martens in the Cheese',
    ask: 'Magnus went down for a cheese and something looked at him over the top of it. There are martens in the guesthouse cellar. Go down and see them off, or take these three box traps and set them round the hatch at dusk. They come up for the ham.',
    ways: [
      {
        id: 'cellar',
        label: 'Get through the guesthouse cellar',
        steps: [reach(FM1, 'c1', 'c2')],
      },
      {
        id: 'traps',
        label: 'Set three box traps round the hatch at dusk',
        steps: [use(FS_SITES.trap, 3, { takes: 'item.box_trap', phases: ['dusk'] })],
      },
    ],
    give: [{ item: 'item.box_trap', qty: 3 }],
    reward: { coin: 170, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What happened to the cheese?',
      remind: 'About the martens.',
      accepted:
        'The hatch is in the yard behind the guesthouse. If one bites you, do not take it as an opinion.',
      progress: 'The cellar seen to, or three traps set round the hatch at dusk.',
      report:
        'Three of them, in three boxes, all furious. We have let them go in the pines. Two came back for the ham. Here.',
    },
  },
  {
    key: 'fs_soup_for_forty',
    row: 'r3',
    giver: 'npc.ursel',
    title: 'Soup for Forty',
    ask: 'A whole caravan is stuck here till the pass clears, and Magnus has one pair of hands and a cold. Four bowls of hearth soup, and cook them properly, Fine or better. I can stretch four good bowls to forty. I cannot stretch bad soup at all.',
    ways: [
      {
        id: 'soup',
        label: 'Bring four Fine bowls of hearth soup',
        steps: [deliver('item.hearth_soup', 4, 'npc.ursel', 1)],
      },
    ],
    reward: { coin: 1000, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'There are a lot of people here today.',
      remind: 'About the soup.',
      accepted: 'Snowcaps for the bottom of it, and take your time. They have nowhere to be.',
      progress: 'Four bowls of hearth soup, Fine or better.',
      report:
        'Not one of them has said a word for ten minutes. That is the best thing a cook can hear.',
    },
  },
  {
    key: 'fs_coat_that_works',
    row: 'r4',
    giver: 'npc.nils',
    title: 'A Coat That Works',
    ask: 'I paint outdoors, and this coat was cut for somebody who does not. My fingers stop before the light does. A snowfelt robe, please, Fine work or better, with sleeves I can roll. I have the money. I have been too cold to spend it.',
    ways: [
      {
        id: 'robe',
        label: 'Bring a Fine snowfelt robe',
        steps: [deliver('item.robe_snowfelt', 1, 'npc.nils', 1)],
      },
    ],
    reward: { coin: 1260, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'You are shaking.',
      remind: 'About the coat.',
      accepted: 'Dorte has the wool, or the woolbacks do. It felts up on any loom.',
      progress: 'One snowfelt robe, Fine or better.',
      report: 'Oh. Oh, it is like being indoors. Look, I can hold a brush. Look at that line!',
    },
  },
  {
    key: 'fs_hut_three',
    row: 'r5',
    giver: 'npc.eirik',
    title: 'Hut Number Three',
    ask: 'Every hut on this mountain has bread, wood and a blanket in it, because one day it will be you. Number three is empty. It is on the Ledgewalk, north of Bell Court. Take this pack up and be there while there is still light. After dark you will be the one who needs it.',
    ways: [
      {
        id: 'stock',
        label: 'Restock the third hut before dusk',
        steps: [use(FS_SITES.shelf, 1, { takes: 'item.hut_stores', phases: ['dawn', 'day'] })],
      },
    ],
    give: [{ item: 'item.hut_stores', qty: 1 }],
    reward: { coin: 220, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Who looks after the huts?',
      remind: 'About hut three.',
      accepted: 'Start early. If you think that you have started early, you have not.',
      progress: 'The third hut on the Ledgewalk, stocked before dusk.',
      report:
        'Good. Somebody will curse the weather tonight, instead of the mountain. That is all a hut is for.',
    },
  },
  {
    key: 'fs_man_went_out',
    row: 'r6',
    giver: 'npc.eirik',
    title: 'The Man Who Went Out',
    ask: 'He told his friends he was going to look at the view. That was this morning. He took a stick and no rope. I have people on the south side already. Go up on the White, as far north as you can bear, and look for anything that is not snow.',
    ways: [
      {
        id: 'find',
        label: 'Find the lost climber, far out on the White',
        steps: [use(FS_SITES.climber)],
      },
    ],
    reward: { coin: 340, renown: 2 },
    estMinutes: 14,
    requires: [KNOWN_HIGHHEARTH],
    talk: {
      offer: 'Is somebody missing?',
      remind: 'About the climber.',
      accepted:
        'Shout every hundred steps, then stop and listen. The stopping is the important part.',
      progress: 'The climber, somewhere out on the White.',
      report:
        'He walked in an hour behind you and asked if there was soup. He says that the view was excellent. I have taken his stick away.',
    },
  },
  {
    key: 'fs_road_wolves',
    row: 'r7',
    giver: 'npc.eirik',
    title: 'Wolves on the Road',
    ask: 'There is a pack that has learned what a sled bell means. They come down to the road after dark and walk beside people. Just walk beside them. It is very bad for the nerves. Put four down, at night, and the rest will remember that they like hares.',
    ways: [
      {
        id: 'wolves',
        label: 'Defeat four Rime Wolves after dark',
        steps: [
          { kind: 'defeat', creature: 'creature.rime_wolf', count: 4, phases: ['dusk', 'night'] },
        ],
      },
    ],
    reward: { coin: 420, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is the road safe at night?',
      remind: 'About the wolves.',
      accepted: 'They will not come from the front. If you can see one, count again.',
      progress: 'Four Rime Wolves, after dark.',
      report:
        'Three sleds came up last night, and nobody walked with them. Thank you. Get some sleep. You look like the road.',
    },
  },
  {
    key: 'fs_braziers_out',
    row: 'r8',
    giver: 'npc.yrsa',
    title: 'Braziers Out',
    ask: 'When the blizzard comes, the road fires go out, and then people walk off the road without knowing they have. I ring for them, but a bell only says that there is a house. A light says where. Next time it blows, go out and light six. Here is the oil. You will hear me the whole way.',
    ways: [
      {
        id: 'light',
        label: 'Relight six road braziers in a blizzard',
        steps: [use(FS_SITES.brazier, 6, { takes: 'item.lantern_oil', weather: ['blizzard'] })],
      },
    ],
    give: [{ item: 'item.lantern_oil', qty: 6 }],
    reward: { coin: 420, renown: 3 },
    estMinutes: 14,
    requires: [KNOWN_HIGHHEARTH],
    talk: {
      offer: 'What happens to the road fires in a storm?',
      remind: 'About the braziers.',
      accepted:
        'I ring an hour before it starts. Drink something hot, and then go when everyone else is coming in.',
      progress: 'Six braziers on the Lantern Road, lit while the blizzard blows.',
      report:
        'I could see them from up here, one after the other. It was like watching somebody write their name. Come up a moment. I want to teach you something.',
    },
  },
  {
    key: 'fs_bell_rope',
    row: 'r9',
    giver: 'npc.yrsa',
    title: 'A Bell Rope',
    ask: 'There is a second bell, above the crags, for the people on the far side of the mountain. Its rope has rotted through. Make a new one from ice rope, climb up and tie it on. Give it one pull when you are done. I will be listening.',
    ways: [
      {
        id: 'rope',
        label: 'Make an ice rope and fit it to the crag bell',
        steps: [
          { kind: 'craft', recipe: 'recipe.ice_rope', minQuality: 0 },
          use(FS_SITES.beam, 1, { takes: 'item.ice_rope' }),
        ],
      },
    ],
    reward: { coin: 360, renown: 2 },
    estMinutes: 14,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'Is this the only bell?',
      remind: 'About the bell rope.',
      accepted:
        'Snow wool and horn glue, twisted tight. Then west, and up. It is over the crag wall.',
      progress: 'An ice rope of your own make, tied to the bell above the crags.',
      report: 'I heard it! It is a little sharp in the cold. It always was. I had missed it. Here.',
    },
  },
  {
    key: 'fs_storm_lambs',
    row: 'r10',
    giver: 'npc.dorte',
    title: 'Lambs in the Storm',
    ask: 'They were all here at noon. Then the snow came on and the silly things went five ways at once. They stand still when they are frightened, that is the only good part. Find five of the little ones while it is still snowing, and point them home. They know the way. They just want telling.',
    ways: [
      {
        id: 'lambs',
        label: 'Send five lambs home while it snows',
        steps: [use(FS_SITES.lamb, 5, { weather: ['snow', 'blizzard'] })],
      },
    ],
    reward: { coin: 280, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'You have lost some, I think.',
      remind: 'About the lambs.',
      accepted:
        'In the pines, and up the pasture. Look for the bit of snow that is looking at you.',
      progress: 'Five lambs, sent home while it snows.',
      report:
        'Forty one, and I counted twice. The smallest walked in last and went straight to sleep on my foot. I am not moving. The coin is in the tin.',
    },
  },
  {
    key: 'fs_combing_season',
    row: 'r11',
    giver: 'npc.dorte',
    title: 'Combing Season',
    ask: 'You do not shear a woolback. You comb it, and it leans on you, and that is most of the work. There are five in the pens and I have one good arm this week. Comb four, by day, when they can see it is only you.',
    ways: [
      {
        id: 'comb',
        label: 'Comb four woolbacks in the pens by day',
        steps: [use(FS_SITES.comb, 4, { phases: ['dawn', 'day'] })],
      },
    ],
    reward: { coin: 160, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do they need shearing?',
      remind: 'About the combing.',
      accepted:
        'Start at the shoulder. If she shuts her eyes, you are doing it right. If you shut yours, sit down.',
      progress: 'Four woolbacks in the pens, combed by day.',
      report:
        'Look at that, two sacks of it, and not a cross face among them. Here. And you have some on your hat.',
    },
  },
  {
    key: 'fs_thing_in_pasture',
    row: 'r12',
    giver: 'npc.dorte',
    title: 'The Thing in the Pasture',
    ask: 'It comes up from the south when the cold does, and it eats where mine should be eating. It has a back like a wall, and frost all down it. My dogs will not go near. I am not asking you to like it. I am asking you to see it off.',
    ways: [
      {
        id: 'rimeback',
        label: 'Defeat the Rimeback in the snow pasture',
        steps: [{ kind: 'defeat', creature: 'creature.pasture_rimeback', count: 1 }],
      },
    ],
    reward: { coin: 520, renown: 2 },
    estMinutes: 12,
    requires: [KNOWN_HIGHHEARTH],
    talk: {
      offer: 'Why is the pasture empty?',
      remind: 'About the thing in the pasture.',
      accepted: 'It is slow to turn. So was my mother in law. Never stand in front of either.',
      progress: 'The Rimeback, in the snow pasture.',
      report:
        'I heard it go down from here. The ewes looked up, all together, and then went back to eating. High praise, that.',
    },
  },
  {
    key: 'fs_first_run',
    row: 'r13',
    giver: 'npc.sunniva',
    title: 'First Run',
    ask: 'You walked down? You WALKED? Listen. Build a sled, Jonas will show you the bench, and take it down any of the marked runs, top to bottom. You will scream a bit. Everybody does. Then come back and tell me that you will ever walk down a hill again.',
    ways: [
      {
        id: 'build',
        label: 'Build a sled and ride a run to its foot',
        steps: [
          { kind: 'craft', recipe: 'recipe.sled', minQuality: 0 },
          { kind: 'sledRun', count: 1 },
        ],
      },
      {
        id: 'borrow',
        label: 'Bring your own sled and ride three runs to the foot',
        steps: [{ kind: 'sledRun', count: 3 }],
      },
    ],
    reward: { coin: 460, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is there a faster way down?',
      remind: 'About the sled.',
      accepted:
        'Lean where you want to go. Do not lean where you do not want to go! That is all of it.',
      progress: 'A sled of your own make, ridden to the foot of a run.',
      report:
        'You have snow in your EARS. How was it? No, do not tell me, I can see your face. Here!',
    },
  },
  {
    key: 'fs_second_run',
    row: 'r14',
    giver: 'npc.sunniva',
    title: 'Second Run, Faster',
    ask: 'Right. Now the Long White, and this time I am holding the watch. Jonas did it in twelve seconds when his knee was good, and he will tell you so whether you ask or not. Beat twelve. Then he will have to find something else to talk about.',
    ways: [
      {
        id: 'beat',
        label: 'Ride the Long White in under twelve seconds',
        steps: [{ kind: 'sledRun', count: 1, run: 'long_white', withinTicks: 12 * SECOND }],
      },
    ],
    reward: { coin: 300, renown: 2 },
    estMinutes: 10,
    requires: [{ request: 'request.fs_first_run', is: 'done' }],
    talk: {
      offer: 'Can it be done faster?',
      remind: 'About the time.',
      accepted: 'Every rock you hit is a second. Every wobble is half of one. Go!',
      progress: 'The Long White, top to foot, in under twelve seconds.',
      report:
        'YES! I have already told him. He said that the snow was slower in his day. I love him. Here.',
    },
  },
  {
    key: 'fs_blue_coal',
    row: 'r15',
    giver: 'npc.bram',
    title: 'Blue Coal',
    ask: 'Astrid feeds that forge on blue coal, and she is too proud to say that the bin is low. I noticed because she has started being polite. It lies along the edge of the glacier. Ten lumps, and take them to her door as if it were your own idea. No, bring them to me. She will only argue with you.',
    ways: [
      {
        id: 'coal',
        label: 'Bring ten blue coal',
        steps: [deliver('item.blue_coal', 10, 'npc.bram')],
      },
    ],
    reward: { coin: 270, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.mining' }],
    talk: {
      offer: 'Is something wrong at the forge?',
      remind: 'About the coal.',
      accepted:
        'West, where the ice meets the rock. It looks like a bruise. The coal, not the glacier. Well, both.',
      progress: 'Ten lumps of blue coal.',
      report:
        'I left them on her step and ran. She shouted something, so she must be feeling better. Here.',
    },
  },
  {
    key: 'fs_froststeel_once',
    row: 'r16',
    giver: 'npc.bram',
    title: 'Froststeel, Once',
    ask: 'A duelist ought to know what is in their hand. So, once in your life, you make a bar of froststeel yourself, at a forge that is hot enough, and there is only the one. Then you bring it here and you put it on my table, and I say something rude about it. It is a tradition. I started it on Tuesday.',
    ways: [
      {
        id: 'bar',
        label: 'Smelt a froststeel ingot and show it to Bram',
        steps: [
          { kind: 'craft', recipe: 'recipe.froststeel_ingot', minQuality: 0 },
          deliver('item.froststeel_ingot', 1, 'npc.bram'),
        ],
      },
    ],
    reward: { coin: 340, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.smithing' }],
    talk: {
      offer: 'What makes a blade good?',
      remind: 'About the froststeel.',
      accepted:
        'Rime ore, and coal enough to keep her in it. Astrid will pretend that she is not watching.',
      progress: 'A froststeel ingot of your own smelting.',
      report:
        'Well. It is straight, it rings, and it is a disgusting color. I am extremely proud of you. Do not repeat that.',
    },
  },
  {
    key: 'fs_seam_sprites',
    row: 'r17',
    giver: 'npc.ingrid',
    title: 'Sprites at the Seam',
    ask: 'Astrid has a good vein by the glacier, and it has Ice Sprites on it. They do not want the ore. They just like the hole. Clear six. I would do it, but Bram has me on footwork till the thaw.',
    ways: [
      {
        id: 'sprites',
        label: 'Defeat six Ice Sprites',
        steps: [{ kind: 'defeat', creature: 'creature.ice_sprite', count: 6 }],
      },
    ],
    reward: { coin: 380, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Anything need doing?',
      remind: 'About the sprites.',
      accepted: 'Do not follow one. There is always another behind you. Always.',
      progress: 'Six Ice Sprites.',
      report:
        'Quiet over there now. Astrid said to say thank you. She said it to me. I am saying it to you. Here.',
    },
  },
  {
    key: 'fs_three_views',
    row: 'r18',
    giver: 'npc.nils',
    title: 'Three Views',
    ask: 'I have the mountain from below. I have it from the side. I do not have it from the three high ledges of the Ledgewalk, because my knees and I have come to an agreement. I have left a board at each. Go and sketch what you see, on a clear day. Bad drawing is fine. Wrong drawing is not.',
    ways: [
      {
        id: 'views',
        label: 'Sketch the view from three high ledges on a clear day',
        steps: [use(FS_SITES.view, 3, { phases: ['dawn', 'day'], weather: ['clear'] })],
      },
    ],
    reward: { coin: 290, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'Your map has a gap in it.',
      remind: 'About the views.',
      accepted:
        'East, past Bell Court. Draw what is there, and leave a space for what you are not sure of.',
      progress: 'Three high ledges on the Ledgewalk, sketched by day in clear weather.',
      report:
        'You drew a goat. There. In the corner. There IS a goat there. I believe the whole of it now.',
    },
  },
  {
    key: 'fs_paint_from_stone',
    row: 'r19',
    giver: 'npc.nils',
    title: 'Paint From Stone',
    ask: 'Do you know what color shadow is on snow? Everybody says gray. It is blue, and then for about a minute it is something else that I have no paint for. Bring me a topaz for the blue, a moonstone for the minute, and I will grind them up. Please do not tell Signe what I do with them.',
    ways: [
      {
        id: 'stones',
        label: 'Bring a blue topaz, then a moonstone',
        steps: [
          deliver('item.blue_topaz', 1, 'npc.nils'),
          deliver('item.moonstone', 1, 'npc.nils'),
        ],
      },
    ],
    reward: { coin: 470, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.mining' }],
    talk: {
      offer: 'What color is that shadow?',
      remind: 'About the stones.',
      accepted:
        'They are in the crags, up west. The mountain keeps its colors in the hardest places. I would too.',
      progress: 'One blue topaz and one moonstone.',
      report:
        'That is it. That is the minute. I have been trying to catch it since I was nineteen. Sit down, I want to show it to somebody.',
    },
  },
  {
    key: 'fs_flags_on_wall',
    row: 'r20',
    giver: 'npc.sunniva',
    title: 'Flags on the Wall',
    ask: "New people look at the Guides' Wall and see a wall. If there were flags on it they would see a way! Five flags. One at the foot, one on each ledge, two at the top. Put them in, and somebody who is scared will go up it next week. I promise you they will.",
    ways: [
      {
        id: 'flags',
        label: "Plant five flags up the Guides' Wall",
        steps: [use(FS_SITES.flag, 5, { takes: 'item.route_flag' })],
      },
    ],
    give: [{ item: 'item.route_flag', qty: 5 }],
    reward: { coin: 260, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'Why does nobody climb that wall?',
      remind: 'About the flags.',
      accepted:
        'Rest on the ledges. That is what they are for. I do not, but that is what they are for.',
      progress: "Five flags, from the foot of the Guides' Wall to its top.",
      report:
        'I watched a lady of seventy go up it this morning. She touched every flag. I cried a bit! Here.',
    },
  },
  {
    key: 'fs_breakfast_bout',
    row: 'r21',
    giver: 'npc.kasper',
    title: 'A Bout Before Breakfast',
    ask: 'Nobody is at their best before breakfast, which is why it is the only fair time. Go out in the yard, find somebody who looks awake, ask them nicely, and win. Any time before dusk will do, if you must. I shall be at the window with an egg.',
    ways: [
      {
        id: 'bout',
        label: "Win a duel in Bell Court's yard by day",
        steps: [
          {
            kind: 'duel',
            count: 1,
            at: 'bell_court.yard',
            phases: ['dawn', 'day'],
          },
        ],
      },
    ],
    reward: { coin: 260, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'What do people do for fun here?',
      remind: 'About the bout.',
      accepted:
        'Tap them on the shoulder and say it. In the yard, nobody refuses. It would be like refusing bread.',
      progress: "One duel won in Bell Court's yard, before dusk.",
      report:
        'I saw it. You were late on the turn and you got away with it. The best ones always do. My egg went cold.',
    },
  },
  {
    key: 'fs_long_spear',
    row: 'r22',
    giver: 'npc.ingrid',
    title: 'The Long Spear',
    ask: 'Cairnlings come up on you from under the path. A sword is no good, you have to bend. Take a spear or a pike, stand on a ledge, and put five down with it. Nothing else. Do not go to them. Let them come.',
    ways: [
      {
        id: 'hold',
        label: 'Defeat five Cairnlings with a polearm alone',
        steps: [
          {
            kind: 'defeat',
            creature: 'creature.cairnling',
            count: 5,
            only: { weapon: 'polearms' },
          },
        ],
      },
    ],
    reward: { coin: 440, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Why a spear?',
      remind: 'About the Cairnlings.',
      accepted: 'Stand where only one can reach you. Then wait. Waiting is a blow too.',
      progress: 'Five Cairnlings, with a polearm and nothing else.',
      report:
        'You stood still. I went up and looked at the snow. Two footprints, both deep. That is what I wanted to see.',
    },
  },
  {
    key: 'fs_sit_still',
    row: 'r23',
    giver: 'npc.oswin',
    title: 'Sit Still',
    ask: 'On the north slopes under the summit there is a cell with a mat in it. Go and sit there for an hour. You do not have to think of anything. You do not have to not think of anything. It is only a mat. I will know if you scratched your nose.',
    ways: [
      {
        id: 'hour',
        label: 'Sit out an hour in the Quiet Cell',
        steps: [flag('fm11:hour')],
      },
    ],
    reward: { coin: 240, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'How do you stay so calm?',
      remind: 'About the cell.',
      accepted: 'If you find that you are bored, good. Keep going. It is just behind that.',
      progress: 'An hour in the Quiet Cell, without moving.',
      report:
        'You walked in here more slowly than you walked out. That is all it does. It is quite a lot, though, is it not.',
    },
  },
  {
    key: 'fs_southern_stock',
    row: 'r24',
    giver: 'npc.oswin',
    title: 'Stock From the South',
    ask: 'Signe says that nobody up here ever sells her anything but wool and rocks. She said it four times, and I began to feel that it was about me. Make ten things, anything you like, and sell them over a counter up here. It would do the whole house good to see something that is not wool.',
    ways: [
      {
        id: 'sell',
        label: 'Sell ten things you made to shops in Frostspine',
        steps: [{ kind: 'sell', count: 10, land: 'frostspine' }],
      },
    ],
    reward: { coin: 200, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is Signe all right?',
      remind: 'About the stock.',
      accepted: 'I would do it myself, but I only make tea, and she has had it.',
      progress: 'Ten things of your own make, sold up here.',
      report:
        'She sold a jar to a novice who does not know what it is for. He is delighted with it. So am I. Here.',
    },
  },
  {
    key: 'fs_hearth_song',
    row: 'r25',
    giver: 'npc.ursel',
    title: 'A Song for the Hearth',
    ask: 'The last of the bells goes, and then there is a long part of the night with nothing in it but wind. People sit up. They will not say why. Come into the court after dark and play them a lullaby, by the fire, where it carries. You need not play it well. You need only finish.',
    ways: [
      {
        id: 'song',
        label: 'Finish a Lullaby in the Hearth Court at night',
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'technique.performance_lullaby',
            count: 1,
            at: 'highhearth.hearth_court',
            phases: ['night'],
          },
        ],
      },
    ],
    reward: { coin: 220, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.performance' }],
    talk: {
      offer: 'Do people sleep well here?',
      remind: 'About the song.',
      accepted:
        'Stand with your back to the hearth. It keeps your hands loose, and they cannot see your face.',
      progress: 'A Lullaby in the Hearth Court, at night.',
      report:
        'The windows went dark one after another, like somebody walking down a corridor. I slept through the first bell. Do not tell Yrsa.',
    },
  },
];

/** Every request and quest line stage in the region, in the order they are offered. */
export const FS_EVERY: readonly AuthoredRequest[] = [...FS_AUTHORED, ...FS_THREAD_STAGES];

export const fsRequestDefs = (): Record<string, RequestDef> => requestDefs(FS_EVERY, REGION);

/** What the log shows for a step that waits on a flag, a site or a room. */
const STEPS: Readonly<Record<string, string>> = {
  [`${FS_REQUEST_FLAGS.hearth}.step`]:
    'Carry the summit flame down to the bowl before the Great Hearth',
  'fm11:hour.step': 'Sit still for an hour in the Quiet Cell',
  [`${FS_SITES.trap}.step`]: 'Set the box traps round the cellar hatch',
  [`${FS_SITES.shelf}.step`]: 'Restock the third hut',
  [`${FS_SITES.climber}.step`]: 'Find the lost climber on the White',
  [`${FS_SITES.brazier}.step`]: 'Relight the braziers on the Lantern Road',
  [`${FS_SITES.beam}.step`]: 'Fit the rope to the bell above the crags',
  [`${FS_SITES.lamb}.step`]: 'Send the lambs home',
  [`${FS_SITES.comb}.step`]: 'Comb the woolbacks in the pens',
  [`${FS_SITES.view}.step`]: 'Sketch from the high ledges',
  [`${FS_SITES.flag}.step`]: "Plant the flags up the Guides' Wall",
  [`${FS_SITES.camp1}.step`]: "Mark the camp at the foot of the Guides' Wall",
  [`${FS_SITES.camp2}.step`]: "Mark the camp over the Guides' Wall",
  [`${FS_SITES.camp3}.step`]: 'Mark the camp below the summit',
  [`${FS_SITES.top}.step`]: 'Sign the book on the summit',
  [`${FS_SITES.doorName}.step`]: 'Copy the names beside the doors of Undersnow',
  [`${FS_SITES.wall}.step`]: 'Paint the names on the cloister wall',
  [`${FS_SITES.hut1}.step`]: 'Stock the hut by the south road',
  [`${FS_SITES.hut2}.step`]: 'Stock the hut in the cloud pines',
  [`${FS_SITES.hut3}.step`]: 'Stock the hut by the glacier',
  [`${FS_SITES.hut4}.step`]: 'Stock the hut above the pass',
};

export const fsRequestStrings = (): Record<string, string> => ({
  ...requestStrings(FS_EVERY),
  ...STEPS,
});
