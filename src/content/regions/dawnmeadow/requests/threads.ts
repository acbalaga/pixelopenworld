import { UNDERMILL_BUILT } from '../../../world/dungeons/undermill';
import type { RequestObjective, ThreadDef } from '../../../requests/types';
import type { AuthoredRequest } from './authored';
import { LAMPLIGHTER, LAMPLIGHTER_STAGES } from './lamplighter';

/** Reach the Undermill's wheel hall from the entry (no race: the time allowed is generous). */
const WHEEL_HALL: RequestObjective = {
  kind: 'reach',
  room: UNDERMILL_BUILT.roomId('u2'),
  from: UNDERMILL_BUILT.portal('u1', 'u2'),
  withinTicks: 3600,
  anyDoor: true,
};

/**
 * Dawnmeadow's Threads (POW-M4-12, regions/01-dawnmeadow section 10): longer jobs of about 45
 * minutes, told in stages. A stage is an authored request whose `requires` is the stage before
 * it, so it is offered only once that one is done; the last stage pays the Thread's reward. The
 * ledger counts the Thread, not its stages.
 *
 * Four of the five are here. Wren's Missing Pages (t4) needs the region's points of interest and
 * page items, which M4-11 builds. Parts of the others that lean on unbuilt places are told with
 * what exists (see the PR). Voice: plain, a little dry, no lore. No em dashes. Titles are at most
 * 24 characters.
 */

const deliver = (item: string, qty: number, to: string): RequestObjective => ({
  kind: 'deliver',
  item,
  qty,
  to,
});

type Stage = Omit<AuthoredRequest, 'thread'>;
const stages = (thread: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

export const THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.mill',
    title: 'The Mill Turns Again',
    blurb: 'Aldo wants the mill at Millbrook working again: gears, sails and a sluice.',
    giver: 'npc.miller',
    stages: ['mill_gears', 'mill_sails', 'mill_sluice', 'mill_flour'],
    estMinutes: 45,
  },
  {
    id: 'thread.watch',
    title: 'Hearthford Watch',
    blurb: 'Orla wants three nights of watch kept at the walls.',
    giver: 'npc.guard',
    stages: ['watch_1', 'watch_2', 'watch_3'],
    estMinutes: 45,
  },
  {
    id: 'thread.quarry',
    title: 'The Quarry Strike',
    blurb: 'Garrick cannot get the crew to go down, and wants to know why.',
    giver: 'npc.foreman',
    stages: ['strike_meal', 'strike_shoring', 'strike_below'],
    estMinutes: 45,
  },
  {
    id: 'thread.wren',
    title: "Wren's Missing Pages",
    blurb: "Pages of Wren's study were scattered over the region, and Wren wants them back.",
    giver: 'npc.scholar',
    stages: ['pages_wrecks', 'pages_hermits', 'pages_map'],
    estMinutes: 45,
  },
  {
    id: 'thread.ledger',
    title: "The Reeve's Ledger",
    blurb: 'Edda wants a trade with Reedmouth written into the town ledger.',
    giver: 'npc.reeve',
    stages: ['ledger_prices', 'ledger_goods', 'ledger_return', 'ledger_settled'],
    estMinutes: 45,
  },
  LAMPLIGHTER,
];

export const THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.mill', [
    {
      key: 'mill_gears',
      row: 't1',
      giver: 'npc.miller',
      title: 'Mill: new gears',
      ask: 'You will have noticed that it is quiet. A mill ought not to be. The gears wore down to nubs, and one morning she just stopped, quite politely, in the middle of a turn. I can cut new ones. I have only got nothing to cut them out of. Four iron ingots.',
      ways: [
        {
          id: 'iron',
          label: 'Bring iron ingots',
          steps: [deliver('item.iron_ingot', 4, 'npc.miller')],
        },
      ],
      reward: { coin: 130, coinBefore: 40, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'What is wrong with the mill?',
        remind: 'About the gears.',
        accepted:
          'You will want an anvil for it. Tobin lets people use the one at the smithy. There will be advice. It is good advice, but there is a lot of it.',
        progress:
          'Four iron ingots. I wake up at four every morning, to start her. I have not been able to stop doing it. I sit here.',
        report:
          'That is good iron. Hear it? I will get them cut tonight, I am up anyway. And then there are the sails, but you do not have to worry about that now. She has waited since last autumn. She is very patient, for a building.',
      },
    },
    {
      key: 'mill_sails',
      row: 't1',
      giver: 'npc.miller',
      title: 'Mill: new sails',
      ask: 'You can see daylight through the sails. So can the wind. It goes straight through and out the other side, and never even says good morning. Six lengths of linen, or wool, if that is what you have got, and it will have something to push.',
      ways: [
        {
          id: 'linen',
          label: 'Bring linen cloth',
          steps: [deliver('item.linen_cloth', 6, 'npc.miller')],
        },
        {
          id: 'wool',
          label: 'Bring wool cloth',
          steps: [deliver('item.wool_cloth', 6, 'npc.miller')],
        },
      ],
      reward: { coin: 65, coinBefore: 45, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'What about the sails?',
        remind: 'About the sails.',
        accepted:
          "You want a loom. Mara has got one at the tailor's, and does not mind sharing. Do not make them too tight. She likes a bit of slack to laugh in.",
        progress:
          'Six lengths of cloth, linen or wool. There is a sparrow living in one of the holes. I shall have to have a word.',
        report:
          'Hold that corner. Now let go. Did you see that? She moved! It was only an inch. I am not crying, there is flour in the air. There has not been flour in the air for a year. I suppose I am, then. Here.',
      },
    },
    {
      key: 'mill_sluice',
      row: 't1',
      giver: 'npc.miller',
      title: 'Mill: the sluice',
      ask: 'There is wind now, but she is a water mill when the wind drops, and the sluice has rotted right through. Go down to the wheel hall and have a look at what is left. And then eight planks, oak or ash, cut true. Then it will be finished, and I shall have to think of something else to worry about.',
      ways: [
        {
          id: 'oak',
          label: 'Bring oak planks',
          steps: [WHEEL_HALL, deliver('item.oak_plank', 8, 'npc.miller')],
        },
        {
          id: 'ash',
          label: 'Bring ash planks',
          steps: [WHEEL_HALL, deliver('item.ash_plank', 8, 'npc.miller')],
        },
      ],
      reward: { coin: 70, coinBefore: 50, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'And the water?',
        remind: 'About the sluice.',
        accepted:
          'Pell has got a bench, at the carpentry, for the sawing. Look at the wheel first, so that you can see what they are for. It is easier to cut a straight plank if you have met who it is for.',
        progress:
          'The wheel hall first, then eight planks, oak or ash. I have taken the sheet off the big stone. I have not seen it for so long that I said pardon.',
        report:
          'That is solid. Now listen. No, wait. Wait. THERE. That is the water, coming round the bend to see what we have done. I know that noise. I was born upstairs, to that noise. Sit down with me a minute. It is only going to get louder.',
      },
    },
    {
      key: 'mill_flour',
      row: 't1',
      giver: 'npc.miller',
      title: 'Mill: flour for Brin',
      ask: 'She is turning! Look at her! I have been up since four, and for once there was a reason! Would you go and tell Brin that there is going to be Millbrook flour again? I could send a note. But I would like him to hear it from somebody with flour in their hair.',
      ways: [
        {
          id: 'word',
          label: 'Tell Brin the mill turns',
          steps: [{ kind: 'talk', npc: 'npc.shopkeeper' }],
        },
      ],
      reward: {
        coin: 135,
        coinBefore: 120,
        renown: 3,
        items: [{ item: 'item.bakers_peel', qty: 1 }],
      },
      estMinutes: 9,
      talk: {
        offer: 'Is the mill turning?',
        remind: 'About the word for Brin.',
        accepted:
          'Brin is on Market Street, in the shop with the red roof. Tell him that she goes round. He will want to know how many sacks. Say, all of them.',
        progress: 'Brin ought to hear it from you. I would only go on about it.',
        report:
          'He cleared a shelf? For us? That is the good shelf, by the door. My mother had that shelf. Take this. It was hers as well. She used to say that it was for whoever got the bread out. That is you, as far as I can see.',
      },
    },
  ]),
  ...stages('thread.watch', [
    {
      key: 'watch_1',
      row: 't2',
      giver: 'npc.guard',
      title: 'Watch: first night',
      ask: 'Two of mine are down with the same cold, out of the same mug. So I have a gap on the wall tonight. It is mostly standing about. But things do come up to the town when the light has gone, to see if anybody is in. Be in. Two of them, after dark, and we can call that a night.',
      ways: [
        {
          id: 'watch',
          label: 'Put two creatures down after dark',
          steps: [{ kind: 'defeat', count: 2, phases: ['dusk', 'night'] }],
        },
      ],
      reward: { coin: 40, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Does the watch need another pair of hands?',
        remind: 'About the first watch.',
        accepted:
          'Stay near the walls, with the stones at your back. If it is a fox, let it by. That is only Gerald.',
        progress:
          "Two creatures, after dark. You can sit down between them. Everybody does. We put it in the book as 'vigilant'.",
        report:
          'Nobody in town heard a thing, and that is the whole idea. They will never know that you were there. I do, and so does Gerald. Here.',
      },
    },
    {
      key: 'watch_2',
      row: 't2',
      giver: 'npc.guard',
      title: 'Watch: second night',
      ask: 'How are your feet? That is what nobody tells you about. I have got another gap tonight, if you would like it. It is the quiet stretch, out past the gardens. Nothing ever happens there, so that is where it is going to happen. Two more.',
      ways: [
        {
          id: 'watch',
          label: 'Put two creatures down after dark',
          steps: [{ kind: 'defeat', count: 2, phases: ['dusk', 'night'] }],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'I can stand another watch.',
        remind: 'About the second watch.',
        accepted:
          'Walk it a different way from last night. They have only had the one look at you, and they have already told their friends where you stand.',
        progress:
          'Two more, after dark. Hesper leaves a light on in the kitchen for whoever is out there. You are not supposed to have noticed. You are supposed to have soup.',
        report:
          'A baker stopped me in the street and asked who it was on the gardens last night. She said that she had slept right through. She has not done that since her children were small. I said, just somebody. I thought that you would like that better. Here.',
      },
    },
    {
      key: 'watch_3',
      row: 't2',
      giver: 'npc.guard',
      title: 'Watch: third night',
      ask: 'This is the last one. It is the east gate, and it is mine. I have stood there every third night since I got here, and I have never let anybody else have it. My sister has had a baby. I would like to go and look at it. Two more, after dark. And then I shall owe you a night, and I do not like owing people, so come back in the morning.',
      ways: [
        {
          id: 'watch',
          label: 'Put two creatures down after dark',
          steps: [{ kind: 'defeat', count: 2, phases: ['dusk', 'night'] }],
        },
      ],
      reward: {
        coin: 100,
        renown: 3,
        items: [
          { item: 'item.shield_buckler', qty: 1 },
          { item: 'item.whetstone', qty: 3 },
        ],
      },
      estMinutes: 15,
      talk: {
        offer: 'One more night?',
        remind: 'About the third watch.',
        accepted:
          'There is a stone by the gate that is worn on the top. That is the one that you sit on. About an hour before dawn a bird starts up, always the same one, and you will think that it is over. It is not quite. But it is nice of it to say so.',
        progress:
          'Two more, after dark, at the walls. I am going tonight. I have got a hat for it. The baby. It is a very small hat.',
        report:
          'She has got my nose, poor thing. I held her all night, and I never once thought about the gate. You do not know what that is. Or you do, now. Take these, off the rack in the yard. It is what we give to people who have stood a watch. You have stood one.',
      },
    },
  ]),
  ...stages('thread.quarry', [
    {
      key: 'strike_meal',
      row: 't3',
      giver: 'npc.foreman',
      title: 'Strike: a hot meal',
      ask: 'They will not go down. I told them all the reasons why they ought to, one after another, in a loud voice, and that is how we got here. They have been sitting on the crane since Monday. I would like to start again, and I would like to start with lunch. Three hearty stews.',
      ways: [
        {
          id: 'stew',
          label: 'Bring hearty stew',
          steps: [deliver('item.hearty_stew', 3, 'npc.foreman')],
        },
      ],
      reward: { coin: 90, coinBefore: 45, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Why is the quarry quiet?',
        remind: 'About the stew.',
        accepted:
          'There is a pot at the inn. Do not tell them that it is from me. No, do tell them. I do not know. What would you do?',
        progress:
          'Three hearty stews. One of them waved at me this morning. I waved back, and then I thought that it might not have been a wave.',
        report:
          'They are eating. They budged up. There was a space, and it was about my size. So I sat in it, and I did not say anything, and nor did they, and then Hobb said that the props were rotten. And I said, tell me.',
      },
    },
    {
      key: 'strike_shoring',
      row: 't3',
      giver: 'npc.foreman',
      title: 'Strike: shoring up',
      ask: "I went down and had a look, on my own, with a lamp. They are right about the props. I put my thumb through one. They had told me. They had told me four times, and I had it written down, and I had written it down as 'grumbling'. Six planks, oak or ash.",
      ways: [
        {
          id: 'oak',
          label: 'Bring oak planks',
          steps: [deliver('item.oak_plank', 6, 'npc.foreman')],
        },
        {
          id: 'ash',
          label: 'Bring ash planks',
          steps: [deliver('item.ash_plank', 6, 'npc.foreman')],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What do the crew want?',
        remind: 'About the props.',
        accepted:
          'Plain planks. Nobody is going to look at the grain. They are going to look at whether I turn up with them.',
        progress:
          "Six planks, oak or ash. I have been practicing 'I was wrong.' It is quite short. It only feels long.",
        report:
          'I carried them in myself, and I said it. It went very quiet. Then Hobb said, well, you had better hold the other end, then. So I did. My back has gone. I have not been this happy since about March.',
      },
    },
    {
      key: 'strike_below',
      row: 't3',
      giver: 'npc.foreman',
      title: 'Strike: what is below',
      ask: 'Now they have told me the rest. It was never only the props. There is something deep down there, dropping stone on them, and it is not an accident. It is the old digger. The Engine. They thought that I would laugh. Stop it, whether you break it or jam the gears. Or bring six flasks of lantern oil, and we will light the way down and go and look at it, all of us, together.',
      ways: [
        {
          id: 'defeat',
          label: "Stop the Foreman's Engine, broken or jammed",
          steps: [{ kind: 'defeat', creature: 'creature.foremans_engine', count: 1 }],
        },
        {
          id: 'oil',
          label: 'Bring lantern oil',
          steps: [deliver('item.lantern_oil', 6, 'npc.foreman')],
        },
      ],
      reward: { coin: 110, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'Is the crew ready to go down?',
        remind: 'About what is below.',
        accepted:
          'It is right at the bottom of the Deeps, and it does not get tired. It has gears, and anything with gears has somewhere that it does not want you to put your hand. Or do it with the lamps. It is just a machine, when there are ten of you.',
        progress:
          'The Engine stopped, or six flasks of oil. I have told them that nobody goes down until they say so. It is odd. They keep saying so.',
        report:
          'First cart up at noon. They rang the bell for it, and nobody had asked them to. Hobb has painted my name on the side of it. It is spelled wrong. I am not going to say one word. Here. You sat down with us at the start, so this is yours as much as ours.',
      },
    },
  ]),
  ...stages('thread.ledger', [
    {
      key: 'ledger_prices',
      row: 't5',
      giver: 'npc.reeve',
      title: 'Ledger: the prices',
      ask: "This town has been selling things to people for two hundred years, and there is a village at the other end of our own river that has no column in the book. I looked. It just says 'fish, some'. I would like to do better than that. Ask Brin what he would pay for what they catch at Reedmouth, and bring me his figure.",
      ways: [
        {
          id: 'ask',
          label: 'Ask Brin his price',
          steps: [{ kind: 'talk', npc: 'npc.shopkeeper' }],
        },
      ],
      reward: { coin: 30, renown: 1 },
      estMinutes: 8,
      talk: {
        offer: 'Is there something the ledger needs?',
        remind: 'About the ledger.',
        accepted:
          'He will say that he could not possibly say. Dust something. He cannot bear it. He will tell you before you have finished the shelf.',
        progress:
          "Brin's figure, for Reedmouth fish. I have ruled the column. It is a good straight one. I got a bit ahead of myself.",
        report:
          'Lower than I hoped, and higher than he meant to say. Then that is a real number. I have put it in, in pencil. Now we had better find out what it is that they think of us.',
      },
    },
    {
      key: 'ledger_goods',
      row: 't5',
      giver: 'npc.reeve',
      title: 'Ledger: to Reedmouth',
      ask: 'Nobody likes to be told what they are worth and sent home. So we send something first. Three lengths of wool cloth, to Nessa, at Reedmouth. It is not a payment. It is a good morning. Tell her that, or do not. She will work it out.',
      ways: [
        {
          id: 'cloth',
          label: 'Bring wool cloth to Nessa',
          steps: [deliver('item.wool_cloth', 3, 'npc.fisher')],
        },
      ],
      reward: { coin: 40, renown: 1 },
      estMinutes: 12,
      talk: {
        offer: 'What next for the route?',
        remind: 'About the sample.',
        accepted:
          'East over the bridge, and then the cart track down along the river. It is longer than it looks on the map, and it is a great deal prettier. I would not hurry it.',
        progress:
          'Three lengths of wool cloth, to Nessa at Reedmouth. I have not had an excuse to send anybody a present since I took this job.',
        report:
          "She held it up to the wind? And said 'that will do'? From Reedmouth, that is a poem. And there was something she wanted us to try, was there?",
      },
    },
    {
      key: 'ledger_return',
      row: 't5',
      giver: 'npc.reeve',
      title: 'Ledger: the return',
      ask: 'Nessa says that their baked fish keeps for a week on the road. I have been a reeve for a long time, and I have been told a good many things about fish. Bring me three, and I shall leave them on this table, and we will find out which of us it is that gives in first.',
      ways: [
        {
          id: 'fish',
          label: 'Bring baked fish',
          steps: [deliver('item.fish_baked', 3, 'npc.reeve')],
        },
      ],
      reward: { coin: 75, coinBefore: 50, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Did Nessa have an answer?',
        remind: 'About the baked fish.',
        accepted:
          'There is a pot at the inn that you can use, and do not go easy on the salt. River fish will do. I want to see the idea of it.',
        progress: 'Three baked fish. I have moved my papers to the other end.',
        report:
          'It is four days now, and they are as good as when you brought them in. I had one. I had to, it is evidence. Then I had another to be certain. I am going to keep the last one to show to Brin.',
      },
    },
    {
      key: 'ledger_settled',
      row: 't5',
      giver: 'npc.reeve',
      title: 'Ledger: settled',
      ask: 'So. We know what he will pay, and we know that it keeps, and we know that she likes our cloth. All that is left is to put it in front of Brin and let him find out that it was his idea. Go and settle it, would you? If I go, he will stand up, and then it is a meeting.',
      ways: [
        {
          id: 'agree',
          label: 'Settle it with Brin',
          steps: [{ kind: 'talk', npc: 'npc.shopkeeper' }],
        },
      ],
      reward: { coin: 110, renown: 3 },
      estMinutes: 10,
      talk: {
        offer: 'Is the route settled?',
        remind: 'About the sum.',
        accepted:
          'Let him do the sum on his fingers. He will get to the right answer, and then he will do it again to enjoy it.',
        progress: 'Brin has to agree to the sum. Be surprised when he tells you.',
        report:
          'Look. Hearthford and Reedmouth. There it is, in ink. It is only the one line. But they will be carrying things up and down that river when none of us are here, and nobody will know why it started. I do like that. Here, and thank you for walking it.',
      },
    },
  ]),
  ...stages('thread.wren', [
    {
      key: 'pages_wrecks',
      row: 't4',
      giver: 'npc.scholar',
      title: 'Pages: the wrecks',
      ask: 'I left the study window open last autumn. It was only for a moment, and there was only one gust, and it was looking at me at the time. That was my whole year. It has been turning up all over the place ever since. Two of the pages are in wrecks: there is a cart in a ditch, and a tower that fell down. I would know my own blots anywhere.',
      ways: [
        {
          id: 'pages',
          label: 'Bring two torn pages from the wrecks',
          steps: [deliver('item.wren_page', 2, 'npc.scholar')],
        },
      ],
      reward: { coin: 50, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What happened to your notes?',
        remind: 'About the pages.',
        accepted:
          'The cart is in a ditch on the east road, and the tower fell on the commons. Look underneath. Paper always gets underneath.',
        progress:
          'Two pages, from the cart and the fallen tower. If you look at anything else interesting while you are there, I should like to hear about that, too.',
        report:
          'Mud, and a hoof print, right across my best sentence. Do you know, it is better. I had gone on a bit. There are more of them out there. I am in no hurry. I am rather enjoying finding out where I have been.',
      },
    },
    {
      key: 'pages_hermits',
      row: 't4',
      giver: 'npc.scholar',
      title: 'Pages: the camps',
      ask: 'Somebody tells me that two of them blew in on people who keep to themselves. There is a barn that burned, up in the north east, and a camp on the coast road where a traveler stopped. Ask nicely. If they have been using them to light the fire, then I hope that it was a good fire.',
      ways: [
        {
          id: 'pages',
          label: 'Bring two torn pages from the barn and the camp',
          steps: [deliver('item.wren_page', 2, 'npc.scholar')],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Any more pages?',
        remind: 'About the next pages.',
        accepted:
          'The burnt barn is north east, and the camp is out east. They will not mind your looking. People who live alone are hardly ever as alone as all that.',
        progress:
          'Two pages, from the burnt barn and the camp. I have left the window open again. I thought, well, something might come in.',
        report:
          'Somebody has corrected my spelling. In the margin. In a beautiful hand! And they are right! That is nearly all of it, now. There is only the one that I minded about. It was a map.',
      },
    },
    {
      key: 'pages_map',
      row: 't4',
      giver: 'npc.scholar',
      title: 'Pages: the map',
      ask: 'Nobody is going to find that one, and I have decided that it does not matter, because it was wrong. I drew it in here, from books. I have never been past the bridge. So would you go and walk about, and see what is there? Forty blocks of new ground, and I will copy it. If you have already seen it all, then yours is the map, and I will copy that.',
      ways: [
        {
          id: 'map',
          label: 'Uncover forty new blocks of the map, or all of Dawnmeadow',
          steps: [{ kind: 'explore', blocks: 40, land: 'dawnmeadow' }],
        },
      ],
      reward: { coin: 130, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'And the map?',
        remind: 'About the map.',
        accepted:
          'Wherever you have not been. I am not going to tell you where to go. I did that last time, in ink, and there was no lake there at all.',
        progress:
          "Forty new blocks of the map, or the whole of Dawnmeadow. I am sitting here with a clean sheet, and I have not dared to write 'north' on it.",
        report:
          'Oh, so THAT is where the river goes. I had it going politely round. Look at all of this that I left out. I shall be up all night copying it, and I am going to put your name where I used to put mine. Take this. And I might go as far as the bridge tomorrow. Just to stand on.',
      },
    },
  ]),
  ...stages(LAMPLIGHTER.id, [...LAMPLIGHTER_STAGES]),
];
