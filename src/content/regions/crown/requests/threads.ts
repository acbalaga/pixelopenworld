import { FORGE_FLAG } from '../../../balance/crown';
import { CR_SITES } from '../../../pois/crownRequestSites';
import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { deliver, KNOWN_CROWN, use } from './shared';

/**
 * The Crown's quest lines (POW-M9-08, regions/08-the-crown): longer jobs of 45 to 60 minutes, told in
 * stages. A stage is an authored request offered once the stage before it is done; the last stage pays
 * the most. The ledger counts the line, not its stages.
 *
 * Each stage of The Fire in the Middle leaves a piece of camp by the forge for good
 * (`world/crownFixtures` CAMP_STEPS): the Crown has no town, so this is the one the player makes.
 *
 * Voice: plain, dry, no lore. No em dashes. Titles are at most 24 characters.
 */

type Stage = Omit<AuthoredRequest, 'thread' | 'giver'>;
const stages = (thread: string, giver: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    giver,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

export const CR_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.fire_in_middle',
    title: 'The Fire in the Middle',
    blurb: 'Winifred has a camp at the edge of things, and wants one in the middle.',
    giver: 'npc.winifred',
    stages: ['cr_fire_pot', 'cr_fire_bed', 'cr_fire_bench', 'cr_fire_table'],
    estMinutes: 60,
  },
  {
    id: 'thread.off_duty',
    title: 'Off Duty',
    blurb: 'Aldous has been waiting to be relieved for longer than anybody has kept count.',
    giver: 'npc.aldous',
    stages: ['duty_boards', 'duty_desk', 'duty_stand'],
    estMinutes: 50,
  },
  {
    id: 'thread.same_stone',
    title: 'The Same Stone',
    blurb: "Hester's garden is a little farther from the shore every year.",
    giver: 'npc.hester',
    stages: ['stone_chalk', 'stone_rope', 'stone_anchor'],
    estMinutes: 50,
  },
  {
    id: 'thread.eleven_home',
    title: 'Eleven Home',
    blurb: 'Winifred took eleven people up, and brought eleven down. She has counted.',
    giver: 'npc.winifred',
    stages: ['home_sack', 'home_letters', 'home_last'],
    estMinutes: 60,
  },
];

export const CR_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.fire_in_middle', 'npc.winifred', [
    {
      key: 'cr_fire_pot',
      row: 't1',
      title: 'Fire: something to boil',
      ask: 'This camp is in the wrong place. I put it here because this is where we fell over. It wants to be in the middle, and in the middle there is a forge, and the forge is OUT. Get that lit, and people will come to it. They cannot help it. And then hang this over the end of it. A fire is only a fire. A kettle is a place.',
      ways: [
        {
          id: 'pot',
          label: 'Light the Cold Forge, then hang the kettle by it',
          steps: [
            { kind: 'flag', flag: FORGE_FLAG },
            use(CR_SITES.kettle, 1, { takes: 'item.camp_kettle' }),
          ],
        },
      ],
      give: [{ item: 'item.camp_kettle', qty: 1 }],
      reward: { coin: 700, renown: 2 },
      estMinutes: 20,
      talk: {
        offer: 'Is this a good place for a camp?',
        remind: 'About the forge.',
        accepted:
          'Put your hand in it. It is an old forge, and it will tell you what it wants. Bring that, and do not argue.',
        progress: 'The Cold Forge lit, and the kettle hung beside it.',
        report:
          'I saw it. I was sitting here, and there was a bit of orange on the bottom of a cloud. I have looked at that sky for eight years. I had to go and tell somebody, and there was nobody, so I told the pot.',
      },
    },
    {
      key: 'cr_fire_bed',
      row: 't1',
      title: 'Fire: somewhere to lie',
      ask: 'You have a fire, and you have something hot. Do you know what happens next? They fall asleep where they are sitting, and they wake up with a neck. Two beds. I have marked out the places, over on the west side, out of the draft. Skycloth, a bolt to each. It is warm, and it does not mind the dew.',
      ways: [
        {
          id: 'bed',
          label: 'Lay a bolt of skycloth at both marks by the forge',
          steps: [use(CR_SITES.bedding, 2, { takes: 'item.skycloth' })],
        },
      ],
      reward: { coin: 900, renown: 2 },
      estMinutes: 12,
      talk: {
        offer: 'What does the camp want next?',
        remind: 'About the beds.',
        accepted: 'Feet to the fire. Not heads. I have seen it done, and it does not end well.',
        progress: 'Two beds of skycloth, laid by the forge.',
        report:
          'There was a girl asleep in one when I went by. I have never seen her before in my life. I tucked it in a bit. I have put a box there, too, for whatever you do not want to carry.',
      },
    },
    {
      key: 'cr_fire_bench',
      row: 't1',
      title: 'Fire: something to do',
      ask: "Now they are warm, and they have slept, and they are getting on each other's nerves. People want something to do with their hands. A bench. A loom, if I can get one up here in pieces, and I can, because I know somebody. You find me three planks of crownwood, and put them down where I have marked.",
      ways: [
        {
          id: 'bench',
          label: 'Set a crownwood plank at each of the three marks',
          steps: [use(CR_SITES.timber, 3, { takes: 'item.crownwood_plank' })],
        },
      ],
      reward: { coin: 1250, renown: 2 },
      estMinutes: 12,
      talk: {
        offer: 'How are they all getting along?',
        remind: 'About the planks.',
        accepted: 'Do not nail anything. Leave the nailing. That is what I want them for.',
        progress: 'Three crownwood planks, one at each mark by the forge.',
        report:
          'Four of them turned up to build it. One had a hammer, and the other three had opinions. It took all day. It is a lovely bench. It is not at all level.',
      },
    },
    {
      key: 'cr_fire_table',
      row: 't1',
      title: 'Fire: all of them',
      ask: "There are six of us up here, and we have never once all sat down in the same place. We wave, some of us. So I am going to ask. No, YOU are, because they will say yes to you. Aldous, and Hester, and Ambrose. The other two will come if there is shouting. Tell them dusk, by the forge. And be there, for heaven's sake.",
      ways: [
        {
          id: 'table',
          anyOrder: 3,
          label: 'Ask Aldous, Hester and Ambrose, then be at the forge at dusk',
          steps: [
            { kind: 'talk', npc: 'npc.aldous' },
            { kind: 'talk', npc: 'npc.hester' },
            { kind: 'talk', npc: 'npc.ambrose' },
            use(CR_SITES.supper, 1, { phases: ['dusk'] }),
          ],
        },
      ],
      reward: { coin: 2100, renown: 5 },
      estMinutes: 16,
      talk: {
        offer: 'Is there anything it still needs?',
        remind: 'About the supper.',
        accepted:
          'Do not tell Aldous that it is a party. Say that there will be an order of events.',
        progress: 'Aldous, Hester and Ambrose asked, and then the forge at dusk.',
        report:
          'Aldous read out the order of events. Hester brought the chair with her, in case. And Ambrose fell asleep, and nobody moved for two hours, so as not to wake him. I counted them. I went round twice. Everybody, and one over. That was you.',
      },
    },
  ]),
  ...stages('thread.off_duty', 'npc.aldous', [
    {
      key: 'duty_boards',
      row: 't2',
      title: 'Duty: the boards',
      ask: 'I have a question, and I would not put it to just anybody. A guard is relieved. That is how it works, somebody comes, and you say: all is well. I have been wondering who it was going to be. There used to be boards up in the courts, with the watches written on them. Would you see if I am on one?',
      ways: [
        {
          id: 'boards',
          label: 'Read three garrison boards in the outer courts',
          steps: [use(CR_SITES.roster, 3)],
        },
      ],
      reward: { coin: 460, renown: 1 },
      estMinutes: 16,
      requires: [KNOWN_CROWN],
      talk: {
        offer: 'When does your watch end?',
        remind: 'About the boards.',
        accepted:
          'One by the garrison, and one on either side of it. They were blue. I expect that they still are.',
        progress: 'Three garrison boards, in the outer courts.',
        report:
          'Western gate, first watch, A. That is me! Second watch, and then a line. Just a line? They had not got round to it. I see. Well, they were very busy.',
      },
    },
    {
      key: 'duty_desk',
      row: 't2',
      title: 'Duty: the order',
      ask: 'It would have been signed for. Everything was signed for. There was an office, down in the lower streets, and a desk, and whoever sat at it could have written one line, and I would be a retired man with a bad knee. I am not cross. I should only like to know if they ever started it.',
      ways: [
        {
          id: 'desk',
          label: 'Find the order desk in the undercity',
          steps: [use(CR_SITES.desk)],
        },
      ],
      reward: { coin: 620, renown: 2 },
      estMinutes: 16,
      talk: {
        offer: 'Who writes the boards?',
        remind: 'About the desk.',
        accepted:
          'It is in the north street, somewhere near the middle. There will be a great many drawers.',
        progress: 'The desk in the undercity where the orders were signed.',
        report:
          'It is a form. It has my name on it. The watch to be relieved by, and then a space. And the pen was there? In the ink? They were going to. They were going to write it, and something came up. Oh, that is a good deal better than I was afraid of.',
      },
    },
    {
      key: 'duty_stand',
      row: 't2',
      title: 'Duty: the second watch',
      ask: 'I have filled it in. I had to sit down twice. It says: to be relieved by, and then it says you. It is only for one night. I have had an invitation to look at a wood, and I have never seen it with the sun coming up. You stand just there. You look out, and you look in. You do not have to salute.',
      ways: [
        {
          id: 'stand',
          label: "Stand Aldous's post at the western gate, at night",
          steps: [use(CR_SITES.post, 1, { phases: ['night'] })],
        },
      ],
      reward: { coin: 1500, renown: 4 },
      estMinutes: 18,
      talk: {
        offer: 'Somebody ought to finish that form.',
        remind: 'About the second watch.',
        accepted:
          'All is well. The lamps are full. The hinge wants oil. You say: thank you, I have the gate. Yes. Like that. Good night.',
        progress: 'One night at the post by the western gate.',
        report:
          'Thank you. I have the gate. Oh, it was pink! All along the top. And there were birds, a perfect racket, no discipline at all. I shall be going again on Thursday. I have put you down for Thursday.',
      },
    },
  ]),
  ...stages('thread.same_stone', 'npc.hester', [
    {
      key: 'stone_chalk',
      row: 't3',
      title: 'Stone: the chalk',
      ask: 'You had to jump a little, at the end of the plank. Do not be polite. It used to reach, love. I put a line of chalk on the shore every spring, where the end of it comes to. I have not liked to look at them all together. Would you? At dawn, when the light is low. They show up better, and I shall still be asleep.',
      ways: [
        {
          id: 'chalk',
          label: 'Look at the chalk marks on the shore at dawn',
          steps: [use(CR_SITES.chalk, 3, { phases: ['dawn'] })],
        },
      ],
      reward: { coin: 480, renown: 1 },
      estMinutes: 16,
      requires: [KNOWN_CROWN],
      talk: {
        offer: 'That is quite a gap.',
        remind: 'About the chalk.',
        accepted:
          'On the shore, just where you step off. There are more of them than you would think.',
        progress: 'The chalk marks on the shore by the plank, at dawn.',
        report:
          'A hand every year. And two hands, this last one. Yes. I thought so. It is not that it moves, dear. It has always moved. It is that it used to come BACK.',
      },
    },
    {
      key: 'stone_rope',
      row: 't3',
      title: 'Stone: a long rope',
      ask: 'Now I am not going to live in a tent on the shore, so you can take that look off your face. A thing that goes round wants a string on it, that is all. Ambrose can splice. He did the plank. Two coils of ice rope, that is the only kind that does not mind the cold underneath, and take them to him, and tell him how far.',
      ways: [
        {
          id: 'rope',
          label: 'Take Ambrose two coils of ice rope, and tell him how far',
          steps: [deliver('item.ice_rope', 2, 'npc.ambrose'), { kind: 'talk', npc: 'npc.ambrose' }],
        },
      ],
      reward: { coin: 1100, renown: 2 },
      estMinutes: 14,
      talk: {
        offer: 'What would hold it?',
        remind: 'About the rope.',
        accepted:
          'Bring me a bit of news, too. He will not think to send any. You will have to look at him and make it up.',
        progress: 'Two coils of ice rope for Ambrose, and a word about how far.',
        report:
          'He has done it in one piece! You cannot feel the join. And he has put a bit of green ribbon at my end, so that I know which one is mine. He is a dear. He is a very quiet dear.',
      },
    },
    {
      key: 'stone_anchor',
      row: 't3',
      title: 'Stone: the other end',
      ask: 'So here is my end, round the pear tree. And the other end has got to go somewhere, and I have been thinking about it. This stone came out of a street. I have still got the doorstep. If you went down underneath, and stood about where I ought to be, there might be something left that it used to be fastened to.',
      ways: [
        {
          id: 'anchor',
          label: 'Find what the stone hung from, in the undercity',
          steps: [use(CR_SITES.anchor)],
        },
      ],
      reward: { coin: 1500, renown: 4 },
      estMinutes: 20,
      talk: {
        offer: 'And the other end?',
        remind: 'About the other end.',
        accepted: 'Look up, now and then. If you see a pear tree, you have gone a bit too far.',
        progress: 'Something for the rope to hold, in the streets underneath.',
        report:
          'A ring in the wall, and a number over it. Nine! We were number nine. I felt it go tight, about teatime. It gave a sort of a sigh. We shall still go round. But we shall come back, and the plank will be there. Would you like a pear? The tree is speaking to me again.',
      },
    },
  ]),
  ...stages('thread.eleven_home', 'npc.winifred', [
    {
      key: 'home_sack',
      row: 't4',
      title: 'Home: a sack of mail',
      ask: 'I took eleven up, and I brought eleven down. I say that to people, and it is true, and there is something wrong with it. We wrote letters, the last night, in case. We put them in a sack, and there was some running, and I had the people and not the sack. It is in the lower streets. South side, I think. I was counting heads.',
      ways: [
        {
          id: 'sack',
          label: 'Find the mail sack in the undercity',
          steps: [use(CR_SITES.sack)],
        },
      ],
      reward: { coin: 540, renown: 1 },
      estMinutes: 16,
      requires: [KNOWN_CROWN],
      talk: {
        offer: 'You said eleven. Is that all of them?',
        remind: 'About the mail sack.',
        accepted:
          'It is a big grey thing with a strap. If there is something asleep on it, you wait until it is done.',
        progress: 'The mail sack, in the streets under the drift.',
        report:
          'Oh, look at that. We were so sure that we were done for. I am not going to read them. I am going to read the outsides. Here is mine. I asked somebody to feed the cat.',
      },
    },
    {
      key: 'home_letters',
      row: 't4',
      title: 'Home: three letters',
      ask: 'Most of these can go in the fire, they are all home, they can say it themselves. But three of them were not to family. They were to people that somebody owed something to. Oriel, who runs the wagons in the desert. Greta, down at Anvil Rest. And Eirik, who takes people up the snow from base camp. Eight years late. Take them anyway.',
      ways: [
        {
          id: 'letters',
          anyOrder: 3,
          label: 'Take a letter each to Oriel, Greta and Eirik',
          steps: [
            deliver('item.late_letter', 1, 'npc.oriel'),
            deliver('item.late_letter', 1, 'npc.greta'),
            deliver('item.late_letter', 1, 'npc.eirik'),
          ],
        },
      ],
      give: [{ item: 'item.late_letter', qty: 3 }],
      reward: { coin: 1350, renown: 3 },
      estMinutes: 26,
      talk: {
        offer: 'What will you do with them?',
        remind: 'About the letters.',
        accepted: 'If they cry, stay for a minute. If they laugh, stay for two.',
        progress:
          'A letter for Oriel at Mirage, one for Greta at Anvil Rest, and one for Eirik at base camp in the snow.',
        report:
          'He owed her for a CAMEL? Eight years, and he has been past there twice a month with his hat pulled down. Oh, that is the best thing that I have heard since I got here. Sit down. There is one left, and I do not know the writing.',
      },
    },
    {
      key: 'home_last',
      row: 't4',
      title: 'Home: the eleventh',
      ask: "It is not addressed. It only says: to whoever is counting. And I thought, that is a joke, everybody knows that I count. So I went through them again. Everybody's hand, and where they live now. And I have got ten. I brought down eleven, and one of them was a man that we picked up on the ledge. I counted a STRANGER. Then who is still up here? He could always do things with wood.",
      ways: [
        {
          id: 'last',
          label: 'Take the last letter to the one who wrote it',
          steps: [deliver('item.last_letter', 1, 'npc.ambrose')],
        },
      ],
      give: [{ item: 'item.last_letter', qty: 1 }],
      reward: { coin: 1900, renown: 5 },
      estMinutes: 18,
      talk: {
        offer: 'Whose is the last one?',
        remind: 'About the last letter.',
        accepted: 'Do not frighten him. He will be up a tree. He was always up a tree.',
        progress: 'The last letter, for somebody who is good with wood and never came down.',
        report:
          'He said WHAT? That he had meant to catch us up. Eight years, he has been one hill over, and he can hear me shouting for people. No. No, I am not cross. I have it now. It was eleven and one over, and one short. It comes out. I am going to go and shout something nice at that wood.',
      },
    },
  ]),
];
