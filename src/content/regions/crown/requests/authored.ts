import { FORGE_FLAG } from '../../../balance/crown';
import { CR_SITES } from '../../../pois/crownRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { deliver, KNOWN_CROWN, REGION, use } from './shared';
import { CR_THREAD_STAGES } from './threads';

/**
 * The Crown's authored requests (POW-M9-08, regions/08-the-crown). `row` is the order they were
 * written in.
 *
 * Givers: Aldous at the western gate, Hester on her stone, Ambrose at the lodge and Winifred at First
 * Camp, four each. Maud and Roswell may become partners (design/13), so they name none.
 *
 * Thirteen of the sixteen can be done without a fight: only r2, r11 and r16 ask for one.
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */
export const CR_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'cr_lamps_at_gate',
    row: 'r1',
    giver: 'npc.aldous',
    title: 'Lamps to Be Lit',
    ask: 'Standing orders. Four lamps at the western gate, to be filled at dusk. I have not missed one yet. But I have a cold, and if I go up a ladder with a cold then there will be an incident, and I shall have to write the incident down. Here is the oil. At dusk or after, please. It does not count before.',
    ways: [
      {
        id: 'fill',
        label: 'Fill the four lamps of the western gate after dusk',
        steps: [
          use(CR_SITES.gateLamp, 4, { takes: 'item.lantern_oil', phases: ['dusk', 'night'] }),
        ],
      },
    ],
    give: [{ item: 'item.lantern_oil', qty: 4 }],
    reward: { coin: 360, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'Is there anything to do on a gate?',
      remind: 'About the lamps.',
      accepted:
        'Left, right, left, right. You may do it in another order. I would only ask that you do not tell me.',
      progress: 'Four lamps at the western gate, filled after dusk.',
      report:
        'I watched them come up from the guardroom, with a blanket on. All four. I have written: lamps lit, all well. And your name. It is the first name in there that is not mine.',
    },
  },
  {
    key: 'cr_who_goes_there',
    row: 'r2',
    giver: 'npc.aldous',
    title: 'Who Goes There',
    ask: 'There are suits of armor walking about in the courts. I have challenged them. Who goes there, I say. And they stop, and they think about it, and then they come at me. It is very poor discipline. Put five of the Footmen down. If one of them should answer the question first, let him go.',
    ways: [
      {
        id: 'footmen',
        label: 'Defeat five Footmen',
        steps: [{ kind: 'defeat', creature: 'creature.footman', count: 5 }],
      },
    ],
    reward: { coin: 780, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Have you had any trouble?',
      remind: 'About the Footmen.',
      accepted:
        'Inside the arm, and quickly. They were drilled to fight people of their own height.',
      progress: 'Five Footmen, in the outer courts.',
      report:
        'Not one answered? No. Well, I had to ask. Thank you. Under remarks, I have put: quiet.',
    },
  },
  {
    key: 'cr_inspection_tea',
    row: 'r3',
    giver: 'npc.aldous',
    title: 'Tea for an Inspection',
    ask: 'Regulations say that the gate may be inspected at any time, and that the inspector is to be given sandwiches. Nobody has come. That is not the point. If they came TODAY, I should have a biscuit. Two rounds of cress sandwiches, Fine or better, with the crusts off. I can make them last.',
    ways: [
      {
        id: 'sandwiches',
        label: 'Bring two Fine rounds of cress sandwiches',
        steps: [deliver('item.cress_sandwiches', 2, 'npc.aldous', 1)],
      },
    ],
    reward: { coin: 1350, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'Are you expecting somebody?',
      remind: 'About the sandwiches.',
      accepted: 'Thin. If you can see the cress through the bread, that is about right.',
      progress: 'Two rounds of cress sandwiches, Fine or better.',
      report:
        'I have had a thought. You came in by the gate, and you looked at the lamps, and you asked me questions. Sit down. I believe that you are the inspector. Would you care for a sandwich?',
    },
  },
  {
    key: 'cr_new_straps',
    row: 'r4',
    giver: 'npc.aldous',
    title: 'New Straps',
    ask: "This strap was my sergeant's, and it was his before that, and this morning it was in two pieces. I have tied it. It is a very good knot. But I heard it creak when I saluted. Storm leather is what the pattern asks for. Two pieces, and I shall sew it myself.",
    ways: [
      {
        id: 'leather',
        label: 'Bring two pieces of storm leather',
        steps: [deliver('item.storm_leather', 2, 'npc.aldous')],
      },
    ],
    reward: { coin: 900, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What happened to your strap?',
      remind: 'About the strap.',
      accepted: 'The wet side in. It will know what to do about the rain.',
      progress: 'Two pieces of storm leather.',
      report:
        'Listen. Nothing. I can salute all day. I have kept the old one, in the drawer. It was on duty for sixty years.',
    },
  },
  {
    key: 'cr_ferry_marks',
    row: 'r5',
    giver: 'npc.hester',
    title: 'What the Ferrymen Cut',
    ask: 'There were ferrymen once, dear, before anybody thought of jumping. They had poles, and long arms, and they cut a mark in the edge wherever they put in. I can see one from my garden, when I am round that way, and I have been trying to read it for years. It goes by too fast. Would you look at four of them for me?',
    ways: [
      {
        id: 'read',
        label: 'Read the marks at four landings round the drift',
        steps: [use(CR_SITES.mark, 4)],
      },
    ],
    reward: { coin: 460, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'What are you looking at, over there?',
      remind: 'About the ferry marks.',
      accepted:
        'Low down, by where the stones come in. They were cutting them lying on their stomachs.',
      progress: 'The marks at four landings, wherever the stones come in to the edge.',
      report:
        'Two short and a long. Two short and a long. Every one? Then it is not a name at all. It is the time! Two little ones go by, and then you jump. Oh, how KIND of them.',
    },
  },
  {
    key: 'cr_pears_in_apron',
    row: 'r6',
    giver: 'npc.hester',
    title: 'Pears That Go Up',
    ask: 'I had a tree here that did well, and then I had a dry summer, and I said something sharp to it. It has not fruited since. I have apologized. While it is thinking about that, would you bring me six sky pears? You have to pick them from the top. If you pick from the bottom you only frighten them.',
    ways: [
      {
        id: 'pears',
        label: 'Bring six sky pears',
        steps: [deliver('item.sky_pear', 6, 'npc.hester')],
      },
    ],
    reward: { coin: 430, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is that tree all right?',
      remind: 'About the pears.',
      accepted: 'Put a stone in the bag, love. Otherwise you will be walking home on your toes.',
      progress: 'Six sky pears.',
      report:
        'I put one on the wall, just there, where it could see. And do you know, there is a bud. I am not going to say anything. I am going to walk past with my nose in the air.',
    },
  },
  {
    key: 'cr_kites_up',
    row: 'r7',
    giver: 'npc.hester',
    title: 'Kites on the Edge',
    ask: 'I made these out of the good paper. You will have noticed that nobody up here waves. They are a long way off, that is why, and they are shy. But if there were a kite up over that side, I should know that somebody had been standing there with a string, looking silly. There are old posts, where the wind is good. Three will do.',
    ways: [
      {
        id: 'fly',
        label: 'Tie a kite to three wind posts',
        steps: [use(CR_SITES.kite, 3, { takes: 'item.paper_kite' })],
      },
    ],
    give: [{ item: 'item.paper_kite', qty: 3 }],
    reward: { coin: 470, renown: 2 },
    estMinutes: 14,
    talk: {
      offer: 'Do you ever see anybody?',
      remind: 'About the kites.',
      accepted: 'Let the string out slowly. It wants to go. That is the easy part.',
      progress: 'Three wind posts, up at the edges, each with a kite on it.',
      report:
        'I saw the red one! And then somebody WAVED. A tiny little person, by the wood. I waved the tablecloth. We went on for quite some time.',
    },
  },
  {
    key: 'cr_perch_for_supper',
    row: 'r8',
    giver: 'npc.hester',
    title: 'Three by Moonlight',
    ask: 'There is a pool on the high side with a fish in it that only comes up to look at the moon. My husband used to say that they were the only ones up here with any manners. He would never catch more than three. One for him, one for me, and one to talk about. Would you?',
    ways: [
      {
        id: 'perch',
        label: 'Bring three moon perch',
        steps: [deliver('item.fish_moon_perch', 3, 'npc.hester')],
      },
    ],
    reward: { coin: 620, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.fishing' }],
    talk: {
      offer: 'What do you have for supper?',
      remind: 'About the perch.',
      accepted: 'After dark, love, and do not hum. They will only want to know the rest of it.',
      progress: 'Three moon perch.',
      report:
        'I have set three places. No, I know. One of them is for you. It was always one to talk about, and I had nobody to talk about it to.',
    },
  },
  {
    key: 'cr_ten_logs_slow',
    row: 'r9',
    giver: 'npc.ambrose',
    title: 'Ten, and No Hurry',
    ask: 'There are some that want to come down. You can tell. They lean, and they look at you. I have done my side of the wood, and my shoulder has asked me to stop. Ten logs of crownwood, by your own hand, whichever ones look tired. You can keep the wood. It is only the doing of it that I need.',
    ways: [
      {
        id: 'cut',
        label: 'Cut ten crownwood logs',
        steps: [{ kind: 'gather', item: 'item.crownwood_log', count: 10 }],
      },
    ],
    reward: { coin: 520, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.logging' }],
    talk: {
      offer: 'Does the shoulder hurt?',
      remind: 'About the ten logs.',
      accepted:
        'Slope the cut, so that the rain runs off. Then sit on it for a minute. That is part of it.',
      progress: 'Ten crownwood logs, cut by your own hand.',
      report:
        'I went for a walk round, after you. That is a tidy wood. It has got its shoulders back.',
    },
  },
  {
    key: 'cr_five_small_trees',
    row: 'r10',
    giver: 'npc.ambrose',
    title: 'Five Small Trees',
    ask: 'You take ten, you put five back. The other five put themselves back, if you leave them be. I have the holes dug, in the clearing south of the lodge. I dug them last night, because I was excited. Here they are. Keep them out of the wind, they have never been outside.',
    ways: [
      {
        id: 'plant',
        label: 'Plant five saplings in the clearing by the lodge',
        steps: [use(CR_SITES.sapling, 5, { takes: 'item.crown_sapling' })],
      },
    ],
    give: [{ item: 'item.crown_sapling', qty: 5 }],
    reward: { coin: 330, renown: 2 },
    estMinutes: 8,
    talk: {
      offer: 'What have you got in the pots?',
      remind: 'About the saplings.',
      accepted: 'Heel it in, and then tell it where it is. They like to know.',
      progress: 'Five saplings, in the clearing by the lodge.',
      report:
        "I will not see those finished. Nor will you, come to that. Isn't it nice? Somebody will come through here in two hundred years and say: who put these in a line?",
    },
  },
  {
    key: 'cr_bark_with_teeth',
    row: 'r11',
    giver: 'npc.ambrose',
    title: 'Bark With Teeth',
    ask: 'I put my hand on a tree yesterday, to say good morning, and it opened an eye. Bark Drakes. I do not mind them, one or two, they keep the grubs down. But there is a whole family now, and they have started sitting in the trees that I was going to cut. Four fewer would do it.',
    ways: [
      {
        id: 'drakes',
        label: 'Defeat four Bark Drakes',
        steps: [{ kind: 'defeat', creature: 'creature.bark_drake', count: 4 }],
      },
    ],
    reward: { coin: 760, renown: 2 },
    estMinutes: 12,
    talk: {
      offer: 'Why are you tapping the trees?',
      remind: 'About the drakes.',
      accepted: 'Tap it first. If it taps back, that is a woodpecker, and you should say sorry.',
      progress: 'Four Bark Drakes, in the crownwood.',
      report:
        'I have been all round, and everything that looked like a tree was a tree. It is a weight off.',
    },
  },
  {
    key: 'cr_under_the_leaves',
    row: 'r12',
    giver: 'npc.ambrose',
    title: 'Under the Leaves',
    ask: 'I had a pig once that could find them. She is retired. She is behind the lodge, she is asleep, please do not mention it in front of her. Four crown truffles. They grow by the oldest trees, just under the leaves, and they smell like a cellar with a good story in it.',
    ways: [
      {
        id: 'truffles',
        label: 'Bring four crown truffles',
        steps: [deliver('item.crown_truffle', 4, 'npc.ambrose')],
      },
    ],
    reward: { coin: 640, renown: 1 },
    estMinutes: 12,
    requires: [{ awake: 'skill.foraging' }],
    talk: {
      offer: 'What is that smell?',
      remind: 'About the truffles.',
      accepted: 'Look where the ground is a bit too pleased with itself.',
      progress: 'Four crown truffles.',
      report:
        'Three for the pot, and one for her. She did not wake up. But she has moved over so that she is lying on it.',
    },
  },
  {
    key: 'cr_broth_for_climbers',
    row: 'r13',
    giver: 'npc.winifred',
    title: 'Something Hot, Now',
    ask: 'There are three people coming up the ledge, and I can tell from here that they have stopped talking to each other. That is cold, that is not an argument. Storm broth, three bowls, Fine or better. If it is only all right then they will say thank you. If it is Fine then they will start arguing again.',
    ways: [
      {
        id: 'broth',
        label: 'Bring three Fine bowls of storm broth',
        steps: [deliver('item.storm_broth', 3, 'npc.winifred', 1)],
      },
    ],
    reward: { coin: 1700, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'Who is that, on the ledge?',
      remind: 'About the broth.',
      accepted: 'Lid on. If you can smell it, it is getting out.',
      progress: 'Three bowls of storm broth, Fine or better.',
      report:
        'They are at it already. It is about whose idea it was. Listen to them! That is the sound of three warm people.',
    },
  },
  {
    key: 'cr_packs_below',
    row: 'r14',
    giver: 'npc.winifred',
    title: 'Packs Left Below',
    ask: 'The streets underneath. Everybody goes down there with a pack, and they put it down for a moment to look at the ceiling, and then something moves. They all got out. I made sure of it. But the packs are still sitting there, and I do not like a thing to be left. Four of them. Any four.',
    ways: [
      {
        id: 'packs',
        label: 'Find four lost packs in the undercity',
        steps: [use(CR_SITES.pack, 4)],
      },
    ],
    reward: { coin: 560, renown: 2 },
    estMinutes: 14,
    talk: {
      offer: 'Did everybody get out?',
      remind: 'About the packs.',
      accepted:
        'Any of the stairs by the edge will get you down. Take a lamp. And do not put it down.',
      progress: 'Four lost packs, in the streets under the drift.',
      report:
        'This one still has a sandwich in it. I know whose that is. She has been telling people for eight years that I ate that sandwich.',
    },
  },
  {
    key: 'cr_rope_on_ledge',
    row: 'r15',
    giver: 'npc.winifred',
    title: 'Something to Hold',
    ask: 'The caravan ledge. It is wide enough for two carts, everybody says so. I say, wide enough on a nice day. There are posts along the open side, and there has not been a rope on them since the last lot of wind. Five lengths. You will not need it. Somebody will.',
    ways: [
      {
        id: 'rope',
        label: 'Tie a guide rope to five posts on the caravan ledge',
        steps: [use(CR_SITES.ledge, 5, { takes: 'item.guide_rope' })],
      },
    ],
    give: [{ item: 'item.guide_rope', qty: 5 }],
    reward: { coin: 440, renown: 2 },
    estMinutes: 10,
    talk: {
      offer: 'Is the way up safe?',
      remind: 'About the guide rope.',
      accepted: 'Lean on every knot. Lean as if you did not like it.',
      progress: 'Five posts on the caravan ledge, roped.',
      report:
        'A man came in this morning, and he said that it was an easy road and he did not see what the rope was for. He had both hands on it. He still had some of it in his hand.',
    },
  },
  {
    key: 'cr_off_the_roof',
    row: 'r16',
    giver: 'npc.winifred',
    title: 'They Were Statues',
    ask: 'We came in past those rooftops in the evening, and I counted nine statues. I count things. And when I looked again there were seven. Gargoyles. By day they are part of the building. After dark they are part of whatever they land on. Four of them, please, and after dark, because it is no use hitting a statue.',
    ways: [
      {
        id: 'gargoyles',
        label: 'Defeat four Gargoyles after dark',
        steps: [
          { kind: 'defeat', creature: 'creature.gargoyle', count: 4, phases: ['dusk', 'night'] },
        ],
      },
    ],
    reward: { coin: 960, renown: 3 },
    estMinutes: 14,
    requires: [KNOWN_CROWN],
    talk: {
      offer: 'What are you counting?',
      remind: 'About the Gargoyles.',
      accepted: 'Listen for grit. They always knock a bit of grit off when they let go.',
      progress: 'Four Gargoyles, after dark.',
      report: 'Three on the roof last night, and three again this morning. I can sleep on a three.',
    },
  },
];

/** Every request and quest line stage in the region, in the order they are offered. */
export const CR_EVERY: readonly AuthoredRequest[] = [...CR_AUTHORED, ...CR_THREAD_STAGES];

export const crRequestDefs = (): Record<string, RequestDef> => requestDefs(CR_EVERY, REGION);

/** What the log shows for a step at a site, and for the forge. */
const STEPS: Readonly<Record<string, string>> = {
  [`${CR_SITES.gateLamp}.step`]: 'Fill the lamps of the western gate',
  [`${CR_SITES.mark}.step`]: 'Read the ferry marks at the landings round the drift',
  [`${CR_SITES.kite}.step`]: 'Tie a kite to the wind posts, up at the edges',
  [`${CR_SITES.sapling}.step`]: 'Plant the saplings in the clearing by the lodge',
  [`${CR_SITES.pack}.step`]: 'Find the lost packs in the undercity',
  [`${CR_SITES.ledge}.step`]: 'Rope the posts of the caravan ledge',
  [`${CR_SITES.kettle}.step`]: 'Hang the kettle by the relit forge',
  [`${CR_SITES.bedding}.step`]: 'Lay a bed at each of the two places by the forge',
  [`${CR_SITES.timber}.step`]: 'Set a plank at each of the three marks by the forge',
  [`${CR_SITES.supper}.step`]: 'Be at the forge fire at dusk',
  [`${CR_SITES.roster}.step`]: 'Read the garrison boards in the outer courts',
  [`${CR_SITES.desk}.step`]: 'Find the desk in the undercity where the orders were signed',
  [`${CR_SITES.post}.step`]: 'Stand the post at the western gate, at night',
  [`${CR_SITES.chalk}.step`]: 'Look at the chalk marks on the shore by the plank, at dawn',
  [`${CR_SITES.anchor}.step`]: 'Find what the stone used to hang from, in the undercity',
  [`${CR_SITES.sack}.step`]: 'Find the mail sack in the undercity',
  [`${FORGE_FLAG}.step`]: 'Bring the Cold Forge what it wants, and light it',
};

export const crRequestStrings = (): Record<string, string> => ({
  ...requestStrings(CR_EVERY),
  ...STEPS,
});
