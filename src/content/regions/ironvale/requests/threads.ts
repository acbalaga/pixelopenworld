import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { NUMBER_NINE_BUILT } from '../../../world/dungeons/ironvale';
import { MASTER_NICHE_FLAG } from '../../../world/dungeons/forgeOfAsh';
import { TERMINUS_FLAG } from '../../../world/dungeons/switchyard';
import { deliver, flag, KNOWN_ANVIL, reach } from './shared';

/**
 * Ironvale's Threads (POW-M8-08 part C2, regions/04-ironvale section 10): longer jobs of about 45
 * minutes, told in stages. A stage is an authored request offered once the stage before it is
 * done; the last stage pays the most. The ledger counts the Thread, not its stages.
 *
 * t2 (The Fire in Number Nine), t4 (The Lost Line) and t5 (The Master's Anvil) end in Number
 * Nine, the Switchyard and the Forge of Ash, so they came last (POW-M8-10), once those were built.
 * t4 ends on the flag the terminus chest sets, t5 on the one the master smith's chest sets.
 *
 * t1 ends on the flag a Routine sets the first time it puts goods in an Ironvale claim's crate
 * (`claimYield:ironvale`, `sim/automation/routine.ts`), and starts on the one a first Ironvale
 * claim sets (`claimed:ironvale`).
 *
 * Voice: plain, a little gruff, no lore. No em dashes. Titles are at most 24 characters.
 */

type Stage = Omit<AuthoredRequest, 'thread'>;
const stages = (thread: string, list: Stage[]): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

export const IV_THREADS: readonly ThreadDef[] = [
  {
    id: 'thread.own_shaft',
    title: 'Your Own Shaft',
    blurb: 'Greta will lease you a shaft, once Dirk has seen it is safe to work.',
    giver: 'npc.greta',
    stages: ['shaft_lease', 'shaft_props', 'shaft_hands'],
    estMinutes: 45,
  },
  {
    id: 'thread.union_oath',
    title: 'The Union and the Oath',
    blurb:
      'The Brass Union and the Iron Oath have fallen out over a contract, and Ada wants it settled.',
    giver: 'npc.ada',
    stages: ['contract_hear', 'contract_terms', 'contract_seal'],
    estMinutes: 45,
  },
  {
    id: 'thread.fire_number_nine',
    title: 'The Fire in Number Nine',
    blurb: 'Nan wants to know why Number Nine burned, and who let the bad air in.',
    giver: 'npc.nan',
    stages: ['fire_witnesses', 'fire_levels', 'fire_firedamp'],
    estMinutes: 45,
  },
  {
    id: 'thread.lost_line',
    title: 'The Lost Line',
    blurb: 'Jory has an old rail map with a line on it that no cart has run in forty years.',
    giver: 'npc.jory',
    stages: ['line_map', 'line_yard', 'line_terminus'],
    estMinutes: 45,
  },
  {
    id: 'thread.masters_anvil',
    title: "The Master's Anvil",
    blurb: "Brannoc's old master left one commission unfinished. Brannoc means to finish it.",
    giver: 'npc.brannoc',
    stages: ['anvil_ore', 'anvil_heat', 'anvil_niche'],
    estMinutes: 45,
  },
];

export const IV_THREAD_STAGES: readonly AuthoredRequest[] = [
  ...stages('thread.own_shaft', [
    {
      key: 'shaft_lease',
      row: 't1',
      giver: 'npc.greta',
      title: 'Shaft: the lease',
      ask: 'Anvil Rest does not sell its shafts. It lends them to people. You do not have to be from here. You only have to be somebody that we would go down after. You are that now. I thought that you might like to be told. Pick one out, if you care to, and sign for it.',
      ways: [
        {
          id: 'lease',
          label: 'Lease a shaft from Greta',
          steps: [flag('claimed:ironvale')],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_ANVIL],
      talk: {
        offer: 'Could I work a shaft?',
        remind: 'About the lease.',
        accepted:
          'Ask me for the list when you have the coin. Some go down two levels and some go three. Choose the one that you would like to sit at the top of. You will do a lot of that.',
        progress:
          'One shaft, leased from me. There is no hurry. They have been there for three hundred years.',
        report:
          'Signed and stamped, and your name is on the shift board. It goes up under mine. Now go and see Dirk before you set foot in it. Dirk will want to stand under your roof, and frown.',
      },
    },
    {
      key: 'shaft_props',
      row: 't1',
      giver: 'npc.greta',
      title: 'Shaft: make it safe',
      ask: 'Dirk has been to see it. He says that the rats in there have been holding up more of the roof than the timber has. Put three of the rats out, and then take him six larch planks, and he will stand under it again, and we shall see how long he stands there.',
      ways: [
        {
          id: 'props',
          label: 'Clear three tunnel rats, then bring six larch planks',
          steps: [
            { kind: 'defeat', creature: 'creature.tunnel_rat', count: 3 },
            deliver('item.larch_plank', 6, 'npc.dirk'),
          ],
        },
      ],
      reward: { coin: 280, coinBefore: 120, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Is my shaft safe?',
        remind: 'About the props.',
        accepted:
          'Rats first. If you put a prop up in front of a rat, it only thinks that you have brought it some lunch.',
        progress:
          'Three tunnel rats, and then six larch planks, to Dirk. He has started asking me when. He likes you. It looks like that.',
        report:
          'He stood under it for a quarter of an hour, and then he ate his lunch there. I have known that man to sign for a good deal less. If you want it worked while you are off somewhere else, put hands to it. That is what the crate is for.',
      },
    },
    {
      key: 'shaft_hands',
      row: 't1',
      giver: 'npc.greta',
      title: 'Shaft: first ore',
      ask: 'You do not have to live down a hole to have a shaft. Set a Routine on it, and let the hands bring up the ore, and go and do whatever it is that you do. When there is something in the crate, come and tell me. I like to hear about a first one.',
      ways: [
        {
          id: 'routine',
          label: 'Have a Routine put ore in your crate',
          steps: [flag('claimYield:ironvale')],
        },
      ],
      reward: { coin: 290, coinBefore: 220, renown: 2 },
      estMinutes: 20,
      talk: {
        offer: 'Is my shaft paying?',
        remind: 'About the first ore.',
        accepted:
          'Put a pick in the crate, and a hand on the shaft, and then walk away. That is the hard part. People stand there and watch it.',
        progress:
          'The first ore from a Routine, in your crate. Dirk went to look. He says that he was passing. It is not on the way to anywhere.',
        report:
          'Let me see it. My grandmother kept her first lump on the mantelpiece. It was no good at all. It was mostly mud. So that is you, then. You are on the board, and you are in the book, and the town looks after its own. Here.',
      },
    },
  ]),
  ...stages('thread.union_oath', [
    {
      key: 'contract_hear',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: both sides',
      ask: 'The Iron Oath ordered a set of shield rims from us, and now they say that the rims are soft. We say that they are not. I wrote Gunnhild a letter about it. She wrote one back. I have read it, and I had to go and take a pump to pieces. Would you go up there, and just listen to her? I do not seem to be able to.',
      ways: [
        {
          id: 'talk',
          label: 'Hear Gunnhild out',
          steps: [{ kind: 'talk', npc: 'npc.gunnhild' }],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_ANVIL],
      talk: {
        offer: 'Is the Union in trouble?',
        remind: 'About the Oath.',
        accepted:
          'Up the north road, over the Fells. She is always in the yard. Let her get right to the end. I think that nobody has.',
        progress:
          'Hear Gunnhild out, at Oathhold. I am not waiting to find out. I am polishing this. It was already polished.',
        report:
          'A man was hurt? Behind one of ours? She never put that in the letter. She only put that they were soft. I would have gone up there on my KNEES. Right. They were not soft. But that is not really what we are talking about, is it. We had better put this straight.',
      },
    },
    {
      key: 'contract_terms',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: settle it',
      ask: 'There are two ways to do it. Win us some better prices at the counters down here, so that the Union can afford to make the whole lot over again for nothing. Or make a deepiron shield yourself, Fine work, and let them look at what it ought to have been. I do not mind which. I only want to be able to look up when she walks in.',
      ways: [
        {
          id: 'deal',
          label: 'Win three better prices at a counter in Ironvale',
          steps: [{ kind: 'perform', action: 'haggle', count: 3, land: 'ironvale' }],
        },
        {
          id: 'contest',
          label: 'Make a Fine deepiron shield',
          steps: [{ kind: 'craft', recipe: 'recipe.shield_deepiron', minQuality: 1 }],
        },
      ],
      reward: { coin: 120, renown: 1 },
      estMinutes: 20,
      talk: {
        offer: 'How do we settle it?',
        remind: 'About the contract.',
        accepted:
          'The coin is the apology, and the shield is the argument. Either one will do. Choose the one that you would rather carry up a hill.',
        progress:
          'Three better prices won in the valley, or a Fine deepiron shield. I have been through the drawings again. There is nothing wrong with them. I have never been so sorry to be right.',
        report:
          'Good. That is more than fair, and I want it to be. Now somebody has to go back up there and say it out loud, and if it is me I will start to explain about tempering.',
      },
    },
    {
      key: 'contract_seal',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: the handshake',
      ask: 'Go up and put it to her. Tell her that the Union will make them all again. Tell her that I asked after him, by name. His name is Anders. I found out. If she puts her hand out, take it for me, and do not wash until you have shown me.',
      ways: [
        {
          id: 'talk',
          label: 'Put the terms to Gunnhild',
          steps: [{ kind: 'talk', npc: 'npc.gunnhild' }],
        },
      ],
      reward: { coin: 240, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'Is the Oath ready to talk?',
        remind: 'About the handshake.',
        accepted: 'She may not say anything. I am told that is how you know it is going well.',
        progress:
          'Put the terms to Gunnhild, up at Oathhold. I have made Anders a hook for his coat. It is a silly thing to make for somebody.',
        report:
          'She shook on it? Show me. This hand? Well. Oh, she has sent the old rims back, with a note. It says, for the apprentices, so that they can see good work. I am going to have to take another pump to pieces. Here. You did that. We had eight months to do it in.',
      },
    },
  ]),
  ...stages('thread.fire_number_nine', [
    {
      key: 'fire_witnesses',
      row: 't2',
      giver: 'npc.nan',
      title: 'Number Nine: who saw it',
      ask: 'Number Nine burned the year that I came up for good. Nobody would ever tell me why. They would only look at my hands, and pass me the salt. Dirk was on the shift above. Marta weighed what came up in that last week. They will talk to you, love. You were not there. You do not have to be looked after.',
      ways: [
        {
          id: 'ask',
          anyOrder: 2,
          label: 'Ask Dirk and Marta what they saw',
          steps: [
            { kind: 'talk', npc: 'npc.dirk' },
            { kind: 'talk', npc: 'npc.marta' },
          ],
        },
      ],
      reward: { coin: 60, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_ANVIL],
      talk: {
        offer: 'Why did Number Nine burn?',
        remind: 'About the fire.',
        accepted:
          'Dirk will tell you that there is nothing to tell, and then he will tell you. Marta will have it written down. Let them be a bit short with you. It is an old sore place.',
        progress:
          'Ask Dirk, and ask Marta, what they remember. I am peeling the same potato. I have got it very small.',
        report:
          'Bad air, and a lamp left lit. That is what they all agreed on, is it? It is funny, how they agree on it, in the same words. I do not say that it is a lie. It is a thing with the corners rubbed off. I would like the corners.',
      },
    },
    {
      key: 'fire_levels',
      row: 't2',
      giver: 'npc.nan',
      title: 'Number Nine: below',
      ask: 'If the air went bad, then it came up the ladder from under the third level, from the old workings. Go down there, and look at the walls, and put your hand on them. Black with damp is one thing. Black with fire is something else. You will know by the smell. It never goes.',
      ways: [
        {
          id: 'down',
          label: "Go down the ladder to Number Nine's lower workings",
          steps: [reach(NUMBER_NINE_BUILT, 'n3', 'n6')],
        },
      ],
      reward: { coin: 120, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'What is down the ladder?',
        remind: 'About the lower levels.',
        accepted:
          'A lamp with a guard on it. And if it starts to smell sweet, like apples, you come away, love. You do not finish what you are doing. You come away.',
        progress:
          'Down the ladder, to the lower workings of Number Nine. I keep smelling apples. It is only the crumble.',
        report:
          "Scorched. Top to bottom. Then it did come up from there, and somebody's lamp was the least of it. It was not that boy's fault. They let his mother think that it was the boy's fault. And if the air went bad by itself, then it is still down there, being bad.",
      },
    },
    {
      key: 'fire_firedamp',
      row: 't2',
      giver: 'npc.nan',
      title: 'Number Nine: the bad air',
      ask: 'We used to call it the Firedamp, as if it was a person, and we used to tell it good morning. You would, too. I think it liked that we were frightened. It is down on the last level now with all my friends. Put it out. Put it right out, love. I have waited until I was old so that I could ask somebody.',
      ways: [
        {
          id: 'fight',
          label: 'Bring down the Firedamp',
          steps: [flag('cleared:boss.firedamp')],
        },
      ],
      reward: { coin: 250, renown: 2 },
      estMinutes: 20,
      talk: {
        offer: 'Is the fire out?',
        remind: 'About the Firedamp.',
        accepted:
          'It is clever, and it is very patient, and it is only air. Remember that it is only air. Do not let it get you talking.',
        progress:
          'The Firedamp, on the last level of Number Nine. I have got the kettle on. I am going to keep it on.',
        report:
          'Out? Quite out? I am going to go and tell the cairn, and then I am going to knock on a door, and tell an old woman that it was not her boy. I should have liked to have done it sooner. We all had a bit put by for whoever did it. It has been in the flour tin. Here, love. Mind, it is floury.',
      },
    },
  ]),
  ...stages('thread.lost_line', [
    {
      key: 'line_map',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: the old map',
      ask: 'Look at this! No, look! That is the yard, and that is the gorge line, and what is THAT? It goes right off the edge of the paper! There is a whole line here that nobody has ever told me about, and I have asked everyone, every day, for eleven years! The sleepers will be rotten. Two larch planks, and I can cut new ones.',
      ways: [
        {
          id: 'planks',
          label: 'Bring Jory two larch planks',
          steps: [deliver('item.larch_plank', 2, 'npc.jory')],
        },
      ],
      reward: { coin: 110, renown: 1 },
      estMinutes: 10,
      requires: [KNOWN_ANVIL],
      talk: {
        offer: 'What is that map?',
        remind: 'About the sleepers.',
        accepted:
          'Larch. Anything softer and she will sink in, and then you have not got a railway. You have got two long spoons.',
        progress:
          'Two larch planks. I have turned the map over to see if it carries on, on the back. It does not. I have checked several times.',
        report:
          'Lovely! Smell that! Sleepers, cut and tarred. Now all that there is between us and it is the Switchyard. And what is in the Switchyard.',
      },
    },
    {
      key: 'line_yard',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: clear the yard',
      ask: 'There is something on the rails in the Switchyard, and it is big, and it does not stop for signals. I have tried to put it on the timetable. I could not make it work. Stop it with a blade, or there is the old brake line, if you would sooner be clever. And then the way through is open!',
      ways: [
        {
          id: 'stop',
          label: 'Stop Clatterjaw in the Switchyard',
          steps: [flag('cleared:boss.clatterjaw')],
        },
      ],
      reward: { coin: 150, renown: 1 },
      estMinutes: 20,
      talk: {
        offer: 'Is the yard clear?',
        remind: 'About the Switchyard.',
        accepted:
          'Get off the rails when the bell rings. Everybody knows that, and everybody waits to see why.',
        progress:
          'Clatterjaw, stopped, in the Switchyard. Would you look at its couplings for me? Only if you have a moment. Nobody has ever seen its couplings.',
        report:
          'It has gone so quiet! I went down and stood in the middle of the yard, on the actual rails, and ate a sandwich. And there it is, right at the far side, going off into the dark. The line. It is the right gauge and everything. You ought to go first. I want to. You should.',
      },
    },
    {
      key: 'line_terminus',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: the end of it',
      ask: 'Take a cart down it! See where it goes! The old men used to say that there was a platform, and a strongbox that the company never came back for. I do not care about the strongbox. Well. A bit. What I want to know is whether there is a bench. You do not put in a bench unless you think that somebody is going to wait.',
      ways: [
        {
          id: 'ride',
          label: 'Ride to the terminus and open its strongbox',
          steps: [flag(TERMINUS_FLAG)],
        },
      ],
      reward: { coin: 240, renown: 2 },
      estMinutes: 15,
      talk: {
        offer: 'Where does the line end?',
        remind: 'About the terminus.',
        accepted:
          'You have to set every switch right, in the one run, or the cart never finds the tunnel. If you end up at the quarry, wave, and go round again.',
        progress:
          'Ride to the terminus, and open the strongbox. And the bench. Do not forget to look for a bench!',
        report:
          'There was a platform! And a BOX! And was there. No, do not tell me. I am going to go and see for myself, on the ten past four. I have put it on the board, in chalk. One train a day, and it does not go anywhere that anybody needs to go. It is the best thing that I have ever done. This is yours!',
      },
    },
  ]),
  ...stages('thread.masters_anvil', [
    {
      key: 'anvil_ore',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: three ores',
      ask: "My master died in the middle of a job. He had told everybody that his last piece would have all three of the valley's ores in it, and he had told nobody what it was. I have got the drawing. It is only a handle. Six iron, four cobalt, and three deepiron, and I will start from where he put the hammer down.",
      ways: [
        {
          id: 'ore',
          label: 'Bring Brannoc iron, cobalt and deepiron ore',
          steps: [
            deliver('item.iron_ore', 6, 'npc.brannoc'),
            deliver('item.cobalt_ore', 4, 'npc.brannoc'),
            deliver('item.deepiron_ore', 3, 'npc.brannoc'),
          ],
        },
      ],
      reward: { coin: 300, renown: 1 },
      estMinutes: 15,
      requires: [KNOWN_ANVIL],
      talk: {
        offer: 'What was his last piece?',
        remind: 'About the ore.',
        accepted:
          'Iron from the shallow shafts. Cobalt and deepiron, from the deep ones. Bring them together if you can. He used to say that they ought to get to know each other.',
        progress:
          'Six iron ore, four cobalt ore, and three deepiron ore. I have not moved his hammer. I have been working round it for twenty years.',
        report:
          'There they are. I had forgotten how they sound in the one bucket. Now I want a fire that is hotter than anything on this street, and there is only one thing that burns like that.',
      },
    },
    {
      key: 'anvil_heat',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: the heat',
      ask: 'He never told me what he burned. I asked him every week. He said, warm stones. I thought that he was being funny. It was ember coal, from right down at the bottom of the old mines, where the ground has not finished cooling. Dig me four pieces.',
      ways: [
        {
          id: 'coal',
          label: 'Dig four ember coal from the vents',
          steps: [{ kind: 'gather', item: 'item.ember_coal', count: 4 }],
        },
      ],
      reward: { coin: 140, renown: 1 },
      estMinutes: 15,
      talk: {
        offer: 'Is the forge hot enough?',
        remind: 'About the ember coal.',
        accepted:
          'Three levels down. The old works have it, and so does the second shaft at Copperbottom, and the first mine head. Take a good pick. It does not want to come up. I would not, either.',
        progress:
          'Four ember coal, from the vents. He used to come home with his sleeves singed, and say that he had been for a walk.',
        report:
          'Warm stones. He told me the truth, every week, for nine years. Right. That is hot enough to finish it. But it is not to be finished on my anvil. It was never meant for mine. His is still in the Forge of Ash.',
      },
    },
    {
      key: 'anvil_niche',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: his own anvil',
      ask: 'There is a door in the Forge of Ash that will not open to a key. It opens to a deepiron hammer, Fine work, and nothing else. He made it that way, so that whoever came through it would be somebody that he could talk to. I tried it with mine, when I was young. It was not Fine. I never told anyone. Go on in, and open the box beside the anvil.',
      ways: [
        {
          id: 'niche',
          label: "Reach the master's anvil and open his box",
          steps: [flag(MASTER_NICHE_FLAG)],
        },
      ],
      reward: { coin: 320, renown: 3 },
      estMinutes: 15,
      talk: {
        offer: 'Did you find his anvil?',
        remind: "About the master's anvil.",
        accepted:
          'Make the hammer first. Take as long as you want over it. He will wait. He is very good at it by now.',
        progress:
          "Through the master's door, and open his box. Whatever it is that is in there, it was never meant for me. I have had a long time to get used to that, and it turns out that I do not mind it.",
        report:
          'So that is what it was for. Of course it was. He would have liked you. He would not have said so. He would have given you something heavy to hold. Here. This is from both of us.',
      },
    },
  ]),
];
