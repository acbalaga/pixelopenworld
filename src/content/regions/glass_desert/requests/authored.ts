import { GD_SITES } from '../../../pois/glassDesertRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { GD_MINIS } from '../../../world/dungeons/glassDesertMinis';
import { deliver, KNOWN_MIRAGE, reach, REGION, use } from './shared';
import { GD_THREAD_STAGES } from './threads';

const [GM1, , , GM4, GM5] = GD_MINIS;

/**
 * The Glass Desert's authored requests (POW-M9-07 part B, regions/07-glass-desert). `row` is the order
 * they were written in.
 *
 * Givers: a person who may become a partner (Senna, Leda, Haddon, Farrow) names no request (design/13).
 * Cyprian and Linnet are awake at night, and can be woken by day.
 *
 * Twenty one of the twenty five can be done without a fight: only r2, r19, r22 and r23 ask for one.
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const GD_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'gd_ten_days_dates',
    row: 'r1',
    giver: 'npc.oriel',
    title: 'Ten Days of Dates',
    ask: 'A caravan runs on dates. Not wheels. Wheels are only how the dates get about. The bins are down to the bit that sticks to the wood. Twelve dune dates, please, and do not let the camels see you with them. They have opinions.',
    ways: [
      {
        id: 'dates',
        label: 'Bring twelve dune dates',
        steps: [deliver('item.dune_date', 12, 'npc.oriel')],
      },
    ],
    reward: { coin: 480, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is there anything the wagons need?',
      remind: 'About the dates.',
      accepted: 'The palms round the oasis are the best. Shake, and stand back. They are not soft.',
      progress: 'Twelve dune dates.',
      report:
        'Look at that. Ten days, if nobody has a birthday. Here. You have one on your shoulder.',
    },
  },
  {
    key: 'gd_night_watch',
    row: 'r2',
    giver: 'npc.oriel',
    title: 'The Night Watch',
    ask: 'We keep a watch when we camp. Two people, one lamp, all the coffee. Last night they counted eleven pairs of eyes, and we own nine camels. Thin the pack for me. Five Moon Jackals, after dark, and the rest will find somewhere quieter to be.',
    ways: [
      {
        id: 'jackals',
        label: 'Defeat five Moon Jackals after dark',
        steps: [
          { kind: 'defeat', creature: 'creature.moon_jackal', count: 5, phases: ['dusk', 'night'] },
        ],
      },
    ],
    reward: { coin: 580, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Does anything trouble you out here?',
      remind: 'About the jackals.',
      accepted: 'They laugh. Do not take it to heart. They laugh at everybody.',
      progress: 'Five Moon Jackals, after dark.',
      report: 'Nine pairs of eyes. I counted them myself, and I gave each one a date. Thank you.',
    },
  },
  {
    key: 'gd_flags_on_line',
    row: 'r3',
    giver: 'npc.oriel',
    title: 'Flags on the Line',
    ask: 'You see a pole, you walk to it, and you can see the next. That is all the road there is. But the wind has had the flags off some of them, and a bare pole at noon looks exactly like nothing. Here are five flags. Tie them on anywhere you find a pole without one.',
    ways: [
      {
        id: 'flags',
        label: "Tie five flags to bare poles on the Drover's Line",
        steps: [use(GD_SITES.pole, 5, { takes: 'item.line_flag' })],
      },
    ],
    give: [{ item: 'item.line_flag', qty: 5 }],
    reward: { coin: 330, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'How do you find the way?',
      remind: 'About the flags.',
      accepted: 'Two knots. One for the wind, and one for the fennecs.',
      progress: "Five flags, on the bare poles of the Drover's Line.",
      report:
        'A family came in this morning from the ford. First time out. They said it was easy. EASY. I nearly wept. Here.',
    },
  },
  {
    key: 'gd_supper_moves',
    row: 'r4',
    giver: 'npc.marlo',
    title: 'Supper Moves Tonight',
    ask: 'We roll at dawn, and I have a hundred people and one pot, and the pot is me. Three bowls of mirage stew, Fine or better, and I can stand them in the oven bed and call it a second pot. If they are not Fine then people will be polite about it. I cannot bear it when they are polite.',
    ways: [
      {
        id: 'stew',
        label: 'Bring three Fine bowls of mirage stew',
        steps: [deliver('item.mirage_stew', 3, 'npc.marlo', 1)],
      },
    ],
    reward: { coin: 1250, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'You look busy.',
      remind: 'About the stew.',
      accepted:
        'Meat, a date, an onion, and then walk away from it. The walking away is the skill.',
      progress: 'Three bowls of mirage stew, Fine or better.',
      report:
        'Somebody just licked a bowl. Not theirs! They leaned over! Take the money, take it, I am having a lovely time.',
    },
  },
  {
    key: 'gd_fish_in_desert',
    row: 'r5',
    giver: 'npc.marlo',
    title: 'Fish, in a Desert',
    ask: 'There is a table of merchants from the coast, and they have been telling me about fish. For an hour. They have asked me, very kindly, if I have ever SEEN one. Four oasis tilapia, please. I am going to put them down one at a time.',
    ways: [
      {
        id: 'fish',
        label: 'Bring four oasis tilapia',
        steps: [deliver('item.fish_oasis_tilapia', 4, 'npc.marlo')],
      },
    ],
    reward: { coin: 470, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.fishing' }],
    talk: {
      offer: 'Who are they?',
      remind: 'About the fish.',
      accepted: 'The oasis pools. In the early morning, before the camels have had their feet in.',
      progress: 'Four oasis tilapia.',
      report:
        'I did not say a word. I just put it down and walked away. Then the next one. By the third they were quite pale. Best night of my life.',
    },
  },
  {
    key: 'gd_dry_cistern',
    row: 'r6',
    giver: 'npc.marlo',
    title: 'What the Bucket Found',
    ask: 'I lost a bucket down the old cistern by South Well. Fine, I have buckets. But it came back up with a tooth mark in it. Would you go down and see if there is anything living in my water? Or bring me two cistern catfish, and then I will know what it was, and it can apologize.',
    ways: [
      {
        id: 'cistern',
        label: 'Get up through the Dry Cistern',
        steps: [reach(GM1, 'a', 'b')],
      },
      {
        id: 'fish',
        label: 'Bring two cistern catfish',
        steps: [deliver('item.fish_cistern_cat', 2, 'npc.marlo')],
      },
    ],
    reward: { coin: 300, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What happened to that bucket?',
      remind: 'About the cistern.',
      accepted: 'There are drains to shut. I do not know what that means. Joss told me to say it.',
      progress: 'The top of the Dry Cistern, or two cistern catfish.',
      report:
        'It was a CATFISH? With that mouth? I have named the bucket after you. It is an honor.',
    },
  },
  {
    key: 'gd_wheels',
    row: 'r7',
    giver: 'npc.joss',
    title: 'Four Spokes Short',
    ask: 'I have a wheel here with a gap in it that you could put a goat through. I know, because somebody did. Ironpalm is all that will stand up to this road. Four planks, sawn straight, and then I can stop telling the family that their wagon is resting.',
    ways: [
      {
        id: 'planks',
        label: 'Bring four ironpalm planks',
        steps: [deliver('item.ironpalm_plank', 4, 'npc.joss')],
      },
    ],
    reward: { coin: 780, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.woodworking' }],
    talk: {
      offer: 'Is that wheel all right?',
      remind: 'About the planks.',
      accepted: 'Oil the saw. If it starts to sing, stop, and oil it again.',
      progress: 'Four ironpalm planks.',
      report:
        'Listen to it go round. Nothing. That is the sound of a good wheel. And the goat is fine.',
    },
  },
  {
    key: 'gd_axles_deep',
    row: 'r8',
    giver: 'npc.joss',
    title: 'Up to the Axles',
    ask: 'There is a wagon stuck in the soft stuff, east of West Well. Been there three days. The owner keeps pulling it. Do NOT pull it. Dig the sand out from in front of each wheel, all four, in the cool of the morning, and it will roll out by itself and look surprised.',
    ways: [
      {
        id: 'dig',
        label: 'Dig out all four wheels at dawn or by day',
        steps: [use(GD_SITES.wheel, 4, { phases: ['dawn', 'day'] })],
      },
    ],
    reward: { coin: 240, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Do they ever get stuck?',
      remind: 'About the stuck wagon.',
      accepted:
        'In front of the wheel. Not behind. You would be amazed how many people dig behind.',
      progress: 'Four wheels, dug clear by daylight.',
      report:
        'It rolled! He was sitting on the back of it, eating a melon. He is about a mile off by now.',
    },
  },
  {
    key: 'gd_silk_at_dawn',
    row: 'r9',
    giver: 'npc.sabeth',
    title: 'Silk at Dawn',
    ask: 'Dune silk is one thing at noon and another at first light. At noon it snaps. At dawn there is a little damp in it, only a little, and it will let you do anything. Cut me eight hanks while the sun is still thinking about it. I shall see the difference, even if you do not.',
    ways: [
      {
        id: 'silk',
        label: 'Cut eight dune silk at dawn',
        steps: [{ kind: 'gather', item: 'item.dune_silk', count: 8, phases: ['dawn'] }],
      },
    ],
    reward: { coin: 330, renown: 2 },
    estMinutes: 10,
    requires: [{ awake: 'skill.foraging' }],
    talk: {
      offer: 'How is this so soft?',
      remind: 'About the silk.',
      accepted: 'Go the night before, dear, and sleep next to it. That is what we used to do.',
      progress: 'Eight dune silk, cut at dawn.',
      report:
        'Yes. Feel. That is the morning, still in it. Keep the silk, you will want it. This is for the getting up.',
    },
  },
  {
    key: 'gd_robe_for_road',
    row: 'r10',
    giver: 'npc.sabeth',
    title: 'A Robe for the Road',
    ask: 'There is a girl who came in off the drove road in a wool coat. Wool! She is as red as a brick, and too proud to say so. I would make her a robe, but she would want to know what she owed me. If YOU made one, Fine work, and I happened to have it lying about, then nobody need be proud at all.',
    ways: [
      {
        id: 'robe',
        label: 'Bring a Fine sunweave robe',
        steps: [deliver('item.robe_sunweave', 1, 'npc.sabeth', 1)],
      },
    ],
    reward: { coin: 1650, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'Who is that, in the coat?',
      remind: 'About the robe.',
      accepted: 'Not too fine, mind. No. What am I saying. As fine as you like.',
      progress: 'One sunweave robe, Fine or better.',
      report:
        'I said that it was a second. I said it had a fault in the hem. She looked for the fault for ten minutes, and then she put it on, and she cried. We are both very well, thank you.',
    },
  },
  {
    key: 'gd_thieves_with_ears',
    row: 'r11',
    giver: 'npc.sabeth',
    title: 'Thieves With Ears',
    ask: 'Something is taking the bobbins off my step at night, one at a time, and lining them up behind the wagon. Fennecs. They do not even want them. They are bored, and a little hungry. Feed three of them, by hand, out on the sand, and they will have something better to think about.',
    ways: [
      {
        id: 'feed',
        label: 'Feed three fennecs by hand',
        steps: [{ kind: 'feed', creature: 'creature.fennec', count: 3 }],
      },
    ],
    reward: { coin: 260, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Have you lost something?',
      remind: 'About the fennecs.',
      accepted: 'Sit down first. They do not like anything that is taller than a bush.',
      progress: 'Three fennecs, fed by hand.',
      report:
        'My bobbins are all back. In order of color. I do not know what to do with that, so I have decided to be delighted.',
    },
  },
  {
    key: 'gd_long_queue',
    row: 'r12',
    giver: 'npc.idris',
    title: 'Mind the Clerks',
    ask: 'There is an office in the old city where the Dust Clerks still keep a queue. I have stood in it twice, and both times I was sent to the back. I only want to know what is on the last desk! You look like somebody who can stand in a line. Would you?',
    ways: [
      {
        id: 'queue',
        label: 'Get to the end of the Long Queue',
        steps: [reach(GM5, 'a', 'b')],
      },
    ],
    reward: { coin: 300, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'You look as if you have been waiting.',
      remind: 'About the queue.',
      accepted: 'Move when they move. If you are looked at, look bored.',
      progress: 'The far end of the Long Queue.',
      report:
        'A bell, a stamp, and a sign that says Back Soon. Oh, that is the best thing that you could have told me.',
    },
  },
  {
    key: 'gd_rubbings',
    row: 'r13',
    giver: 'npc.idris',
    title: 'Four Rubbings',
    ask: 'The wind takes a hair off every wall, every year. In a hundred years there will be nothing here but very smooth stones. So I take rubbings. I cannot do them all, my knees will only do one wall a day. Here are four sheets. Any carved wall in the city, by daylight. Press hard, and do not tidy it up.',
    ways: [
      {
        id: 'rub',
        label: 'Take rubbings of four carved walls by day',
        steps: [use(GD_SITES.wall, 4, { takes: 'item.wax_paper', phases: ['dawn', 'day'] })],
      },
    ],
    give: [{ item: 'item.wax_paper', qty: 4 }],
    reward: { coin: 350, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'What are the sheets for?',
      remind: 'About the rubbings.',
      accepted: 'If there is a crack in it, I want the crack.',
      progress: 'Four carved walls of the buried city, rubbed by day.',
      report:
        'A laundry list. A rule about dogs. This one is only somebody practicing the letter S. And this... oh. This one I shall have to sit down with. Thank you.',
    },
  },
  {
    key: 'gd_breathing_jars',
    row: 'r14',
    giver: 'npc.idris',
    title: 'Jars That Breathe',
    ask: 'I sat down on a jar yesterday, and it sighed. There are Jar Lurkers about again after dark, and I do my best thinking after dark. You could put four of them down. Or there is a cellar where a potter kept forty jars, and if you found the one that breathes in there, I would at least know what to listen for.',
    ways: [
      {
        id: 'cellar',
        label: "Find the breathing jar in the Potter's Cellar",
        steps: [reach(GM4, 'a', 'b')],
      },
      {
        id: 'lurkers',
        label: 'Defeat four Jar Lurkers',
        steps: [{ kind: 'defeat', creature: 'creature.jar_lurker', count: 4 }],
      },
    ],
    reward: { coin: 460, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Why are you standing up?',
      remind: 'About the jars.',
      accepted: 'Knock before you sit on anything. It is only polite.',
      progress: "The breathing jar in the Potter's Cellar found, or four Jar Lurkers put down.",
      report:
        'So it is a small sound, and then it stops when you listen. I know several people like that.',
    },
  },
  {
    key: 'gd_shade_for_seedlings',
    row: 'r15',
    giver: 'npc.amara',
    title: 'Shade for Seedlings',
    ask: 'The little ones came up this morning, and they looked round, and you could see them think: oh no. They need an hour or two of shade till they get their second leaves. Here are five cloths. One over each bed, while the sun is up, and tuck in the corners.',
    ways: [
      {
        id: 'cloth',
        label: 'Put a shade cloth over five beds by day',
        steps: [use(GD_SITES.bed, 5, { takes: 'item.shade_cloth', phases: ['dawn', 'day'] })],
      },
    ],
    give: [{ item: 'item.shade_cloth', qty: 5 }],
    reward: { coin: 210, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is something coming up?',
      remind: 'About the seedlings.',
      accepted: 'Walk between the rows. They are only small, but they remember.',
      progress: 'Five beds in the oasis gardens, shaded by day.',
      report:
        'All asleep. Look at them! I could stand here till dark. I am going to. Here, take this.',
    },
  },
  {
    key: 'gd_night_blooms',
    row: 'r16',
    giver: 'npc.amara',
    title: 'Open Only at Night',
    ask: 'Night bloom will not have a garden. I have tried it with walls and without. It wants to be out there on its own, opening for nobody. All right. I respect that. But I would like some seed, and it only drops when it is open. Pick me six after dark, and shake them over my apron when you come back.',
    ways: [
      {
        id: 'blooms',
        label: 'Pick six night blooms after dark',
        steps: [
          {
            kind: 'gather',
            item: 'item.night_bloom',
            count: 6,
            phases: ['dusk', 'night'],
          },
        ],
      },
    ],
    reward: { coin: 320, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.foraging' }],
    talk: {
      offer: 'Is there anything that will not grow here?',
      remind: 'About the night blooms.',
      accepted: 'You will smell rain. It is not rain. Follow it.',
      progress: 'Six night blooms, picked after dark.',
      report:
        'Eleven seeds. Eleven! I shall put them somewhere, and I shall not look. Keep the flowers.',
    },
  },
  {
    key: 'gd_camels_in_beans',
    row: 'r17',
    giver: 'npc.amara',
    title: 'Camels in the Beans',
    ask: 'They come up out of the dunes and lean on my wall and look at the beans. That is all. They just look. But a wall can only take so much leaning. Go and find a couple of the wild ones, and give them something, dates or hay. A camel that has had its dinner leans on something else.',
    ways: [
      {
        id: 'feed',
        label: 'Feed two wild Saltback Camels',
        steps: [{ kind: 'feed', creature: 'creature.saltback_camel', count: 2 }],
      },
    ],
    reward: { coin: 240, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is that wall leaning?',
      remind: 'About the camels.',
      accepted: 'Come up on the side it is looking at. The other side is the side it kicks with.',
      progress: 'Two Saltback Camels, fed by hand.',
      report:
        'Not one of them this morning. I missed them, a bit. I have put a small bench by the wall.',
    },
  },
  {
    key: 'gd_oil_for_steps',
    row: 'r18',
    giver: 'npc.cyprian',
    title: 'Oil for the Steps',
    ask: 'I had a fall on Tuesday. It is only the ankle. But there are sixty one lamps, and the top ones are a long way up on one foot. Would you fill six for me, after dusk, when they are lit and you can see which are low? Here is the oil. A lamp should never have to ask.',
    ways: [
      {
        id: 'fill',
        label: 'Fill six lamps on the Steps after dusk',
        steps: [use(GD_SITES.lamp, 6, { takes: 'item.lantern_oil', phases: ['dusk', 'night'] })],
      },
    ],
    give: [{ item: 'item.lantern_oil', qty: 6 }],
    reward: { coin: 280, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'Are you limping?',
      remind: 'About the lamps.',
      accepted: 'From the bottom up, if you please. You may think me foolish. But try it.',
      progress: 'Six lamps at Lantern Steps, filled after dusk.',
      report:
        'I sat down there and watched them go steady, one after the other. I have never seen it from below. I always thought it was only a job.',
    },
  },
  {
    key: 'gd_stone_on_ledge',
    row: 'r19',
    giver: 'npc.cyprian',
    title: 'The Statue That Moved',
    ask: 'There is a statue on the cliff path. I have been here all my life, and there was never a statue on the cliff path. It was by the bend on Monday. It was by the well on Wednesday. I do not think that it means us any good, and it is a great deal bigger than I am. Would you ask it to leave?',
    ways: [
      {
        id: 'herald',
        label: 'Defeat a Stone Herald in the shade cliffs',
        steps: [{ kind: 'defeat', creature: 'creature.stone_herald', count: 1 }],
      },
    ],
    reward: { coin: 720, renown: 3 },
    estMinutes: 14,
    requires: [KNOWN_MIRAGE],
    talk: {
      offer: 'You keep looking up the path.',
      remind: 'About the statue.',
      accepted: 'It is slow until it is not. Take a lamp, and something heavy.',
      progress: 'One Stone Herald, in the shade cliffs.',
      report:
        'I walked up there with my supper, and there was nothing on the path at all. I ate it standing in the exact spot. Thank you.',
    },
  },
  {
    key: 'gd_song_by_day',
    row: 'r20',
    giver: 'npc.cyprian',
    title: 'A Lullaby at Noon',
    ask: 'You must understand that for us it is night when you are having your dinner. And the children cannot sleep. There is a wedding at Mirage, and they can hear drums, and it is so BRIGHT. Would you stand on the terrace, by day, and finish them a lullaby? Quietly. It is the middle of the night.',
    ways: [
      {
        id: 'song',
        label: 'Finish a Lullaby on the terrace by day',
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'technique.performance_lullaby',
            count: 1,
            at: 'lantern_steps.terrace',
            phases: ['day'],
          },
        ],
      },
    ],
    reward: { coin: 300, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.performance' }],
    talk: {
      offer: 'Is everyone asleep?',
      remind: 'About the lullaby.',
      accepted: 'Face the doors. And take your boots off, if you would.',
      progress: 'A Lullaby on the terrace of Lantern Steps, by day.',
      report:
        'Eleven children, and two grandmothers, and me. I missed the end. I am told that it was very nice.',
    },
  },
  {
    key: 'gd_read_the_sand',
    row: 'r21',
    giver: 'npc.linnet',
    title: 'Read the Sand',
    ask: 'You want to know who lives here? Do not look for them. Look at the ground, first thing, before the wind is up. There are tracks in the dunes west of the cliffs. Find four sets. Do not follow them. Just look at each until you know what it was in a hurry about. Then come and tell me.',
    ways: [
      {
        id: 'tracks',
        label: 'Study four sets of tracks at dawn',
        steps: [use(GD_SITES.track, 4, { phases: ['dawn'] })],
      },
    ],
    reward: { coin: 340, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'How do you find anything out there?',
      remind: 'About the tracks.',
      accepted: 'Walk round them. If you step on one, say sorry, and go and find another.',
      progress: 'Four sets of tracks in the dunes, at dawn.',
      report:
        'A skink that changed its mind. Two hoppers, arguing. And that one with the small feet, going in circles? That is me. I was thinking.',
    },
  },
  {
    key: 'gd_one_arrow_each',
    row: 'r22',
    giver: 'npc.linnet',
    title: 'Birds of a Bad Mind',
    ask: 'Cinder Vultures. They followed a boy for six miles last week because he was limping. They were not hungry. They were interested. Bring four of them down, with arrows, and nothing else. I want them to learn where the edge of interesting is.',
    ways: [
      {
        id: 'vultures',
        label: 'Defeat four Cinder Vultures with arrows alone',
        steps: [
          {
            kind: 'defeat',
            creature: 'creature.cinder_vulture',
            count: 4,
            only: { weapon: 'archery' },
          },
        ],
      },
    ],
    reward: { coin: 600, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'What are you looking at?',
      remind: 'About the vultures.',
      accepted: 'Limp a bit. They cannot resist it.',
      progress: 'Four Cinder Vultures, with arrows and nothing else.',
      report:
        'The boy went out today. He looked up the whole way. Nothing. He has stopped limping, too.',
    },
  },
  {
    key: 'gd_waits_in_shade',
    row: 'r23',
    giver: 'npc.linnet',
    title: 'What Waits in Shade',
    ask: 'The one rule out here is: get in the shade. And the Horned Vipers know the rule. They get there first. The canyon path has a good rock on it, and nobody has dared to sit by it since the new moon. Five of them. Look before you sit.',
    ways: [
      {
        id: 'vipers',
        label: 'Defeat five Horned Vipers',
        steps: [{ kind: 'defeat', creature: 'creature.horned_viper', count: 5 }],
      },
    ],
    reward: { coin: 560, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Where is it safe to sit?',
      remind: 'About the vipers.',
      accepted:
        'Two little horns, sticking up out of the sand. If you see one little horn, it is winking at you.',
      progress: 'Five Horned Vipers, in the red canyons.',
      report: 'I went and sat by the rock. It is a good rock. I had forgotten. Here.',
    },
  },
  {
    key: 'gd_white_on_map',
    row: 'r24',
    giver: 'npc.corvin',
    title: 'White on the Map',
    ask: 'The Society has a rule. A part of the sheet that nobody has walked is left white. It is not a failure. It is a statement. I am, however, a little tired of the statement. Walk three hundred blocks of the desert that you have not walked before, any part you like, and let us see some brown. If there is not so much of it left, I will take the sheet that you have.',
    ways: [
      {
        id: 'walk',
        label: 'Uncover three hundred new blocks of the map, or all of Glass Desert',
        steps: [{ kind: 'explore', blocks: 300, land: 'glass_desert' }],
      },
    ],
    reward: { coin: 380, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Why is that part blank?',
      remind: 'About the white.',
      accepted: 'Do not go in a straight line. Straight lines have been done.',
      progress: 'Three hundred blocks of the desert, uncovered, or the whole of it.',
      report:
        'A dune. Another dune. And what is this? A chair? I am going to have to call a meeting. How splendid.',
    },
  },
  {
    key: 'gd_survey_pegs',
    row: 'r25',
    giver: 'npc.corvin',
    title: 'Four Pegs',
    ask: "Everything on our map is measured from four brass pegs. Last month somebody measured the pegs. They have wandered. It is the sand, it is nobody's fault, but it does mean that the whole of the desert is eleven paces to the left. Here are four new ones. Set them where the old holes are, by daylight.",
    ways: [
      {
        id: 'pegs',
        label: 'Set four survey pegs round the hall by day',
        steps: [use(GD_SITES.marker, 4, { takes: 'item.survey_peg', phases: ['dawn', 'day'] })],
      },
    ],
    give: [{ item: 'item.survey_peg', qty: 4 }],
    reward: { coin: 340, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Is something the matter?',
      remind: 'About the pegs.',
      accepted: 'Plumb, please. If you do not know if it is plumb, it is not.',
      progress: 'Four survey pegs, set by daylight round the hall.',
      report:
        'Eleven paces. We are all back where we were. I have told the members, and two of them have asked if it will affect their houses.',
    },
  },
];

/** Every request and quest line stage in the region, in the order they are offered. */
export const GD_EVERY: readonly AuthoredRequest[] = [...GD_AUTHORED, ...GD_THREAD_STAGES];

export const gdRequestDefs = (): Record<string, RequestDef> => requestDefs(GD_EVERY, REGION);

/** What the log shows for a step at a site. */
const STEPS: Readonly<Record<string, string>> = {
  [`${GD_SITES.pole}.step`]: "Tie flags to the bare poles on the Drover's Line",
  [`${GD_SITES.wheel}.step`]: 'Dig out the wheels of the stuck wagon',
  [`${GD_SITES.wall}.step`]: 'Take rubbings of carved walls in the buried city',
  [`${GD_SITES.bed}.step`]: 'Shade the beds in the oasis gardens',
  [`${GD_SITES.lamp}.step`]: 'Fill the lamps of Lantern Steps',
  [`${GD_SITES.track}.step`]: 'Study the tracks west of the shade cliffs',
  [`${GD_SITES.marker}.step`]: "Set the pegs round the mapmakers' hall",
  [`${GD_SITES.gauge}.step`]: 'Read the gauge stone at each well',
  [`${GD_SITES.dig}.step`]: 'Dig where the palms lean together, far in the north west',
  [`${GD_SITES.names1}.step`]: 'Copy the names on the west side of the old gate',
  [`${GD_SITES.names2}.step`]: 'Copy the names on the east side of the old gate',
  [`${GD_SITES.fallen}.step`]: 'Find the stone that fell from the old gate',
  [`${GD_SITES.gate}.step`]: 'Read the forty names aloud at the old gate',
  [`${GD_SITES.tip}.step`]: 'Clear the wagon pole standing out of the dune',
  [`${GD_SITES.side}.step`]: 'Clear the side of the buried wagon',
  [`${GD_SITES.board}.step`]: 'Look at the step of the buried wagon',
  [`${GD_SITES.check}.step`]: 'Check the three marks on the sheet',
  [`${GD_SITES.spring}.step`]: 'Find what the map leaves out, north in the canyons',
  [`${GD_SITES.table}.step`]: 'Lay both ends of the table on the road under Lantern Steps',
};

export const gdRequestStrings = (): Record<string, string> => ({
  ...requestStrings(GD_EVERY),
  ...STEPS,
});
