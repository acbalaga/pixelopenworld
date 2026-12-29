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
      ask: 'Anvil Rest leases its old shafts to people it trusts to dig them. You have done enough here to be trusted. Pick one and sign for it, and come back.',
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
        accepted: 'Ask me for a shaft when you have the coin. Two levels or three, your choice.',
        progress: 'A shaft leased from Greta.',
        report:
          'Signed and stamped. Now talk to Dirk before you go down. He will want to see it propped.',
      },
    },
    {
      key: 'shaft_props',
      row: 't1',
      giver: 'npc.greta',
      title: 'Shaft: make it safe',
      ask: 'Dirk will not sign a shaft as safe while it is full of rats and rotten timber. Clear three of the rats out, then take him six larch planks for props.',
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
        accepted: 'Rats first, Dirk says. They chew through anything you put up.',
        progress: 'Three tunnel rats, then six larch planks for Dirk.',
        report: 'Dirk has signed it. Now hire hands, if you mean to work it while you are away.',
      },
    },
    {
      key: 'shaft_hands',
      row: 't1',
      giver: 'npc.greta',
      title: 'Shaft: first ore',
      ask: 'A shaft pays when it is worked. Set a Routine on it and let your hands bring up the first ore. When the crate has something in it, come and tell me.',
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
        accepted: 'Put a pick in the crate and a hand on the shaft. The ore comes up on its own.',
        progress: 'The first ore from a Routine in your crate.',
        report: 'Your shaft is working. That makes you one of ours. Here, the town pays its own.',
      },
    },
  ]),
  ...stages('thread.union_oath', [
    {
      key: 'contract_hear',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: both sides',
      ask: 'The Iron Oath ordered a set of shield rims from the Union and now says the work is short. Gunnhild will not come down to argue. Go up to Oathhold and hear her side.',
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
        accepted: 'Up the north road, over the Fells. She is always in the yard.',
        progress: 'Hear Gunnhild out at Oathhold.',
        report: 'So she says the rims were soft. They were not. There is a way to settle this.',
      },
    },
    {
      key: 'contract_terms',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: settle it',
      ask: 'Settle it one of two ways. Strike a better bargain for us at the counters in the valley, so the Union can afford to redo the work. Or make a Fine deepiron shield and show the Oath what Union work looks like.',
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
        accepted: 'Either way, the Oath will have to admit we deliver.',
        progress: 'Three better prices won in the valley, or a Fine deepiron shield.',
        report: 'That will do. Now carry the word up to Gunnhild and see if she will shake on it.',
      },
    },
    {
      key: 'contract_seal',
      row: 't3',
      giver: 'npc.ada',
      title: 'Contract: the handshake',
      ask: 'Go back up to Oathhold and put it to Gunnhild. If she shakes on it, the Union and the Oath are square, and both halls will remember who did it.',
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
        accepted: 'Do not let her talk you down. The work was good.',
        progress: 'Put the terms to Gunnhild.',
        report: 'Square at last. You did what neither of us could. Here.',
      },
    },
  ]),
  ...stages('thread.fire_number_nine', [
    {
      key: 'fire_witnesses',
      row: 't2',
      giver: 'npc.nan',
      title: 'Fire: who saw it',
      ask: 'Number Nine burned the year I left the shafts, and nobody ever said why. Dirk was on the shift above, and Marta weighed what the men brought up that last week. Ask them both what they remember.',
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
        accepted: 'Dirk will grumble and Marta will want paying for her time. Listen to both.',
        progress: 'Ask Dirk and Marta what they saw.',
        report:
          'Bad air on the lower levels, and a lamp left lit. That is what they say. I want to know if it is true.',
      },
    },
    {
      key: 'fire_levels',
      row: 't2',
      giver: 'npc.nan',
      title: 'Fire: the lower levels',
      ask: 'If the air went bad, it went bad down the ladder from the third level, where the old workings are. Go down there and see if the walls are scorched or only black with damp.',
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
        offer: 'What did you find down there?',
        remind: 'About the lower levels.',
        accepted: 'Take a lamp with a guard on it. And do not linger where it smells sweet.',
        progress: "Go down the ladder to Number Nine's lower workings.",
        report:
          'Scorched, then. So it was the air. And if the air is still there, so is what lives in it.',
      },
    },
    {
      key: 'fire_firedamp',
      row: 't2',
      giver: 'npc.nan',
      title: 'Fire: the bad air',
      ask: 'The men called it the Firedamp, as if it were a thing and not a smell. Maybe it is. It is still down there on the last level. Put it out for good, and Number Nine can rest.',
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
        accepted: 'Go careful. It took better miners than either of us.',
        progress: 'Bring down the Firedamp.',
        report: 'Out, after all these years. I will tell the cairn. Here, this was put by for it.',
      },
    },
  ]),
  ...stages('thread.lost_line', [
    {
      key: 'line_map',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: the old map',
      ask: 'This map shows a line under the yards that runs off the edge of the paper. The old sleepers on it are rotten. Bring me two larch planks and I will cut new ones.',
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
        accepted: 'Larch, mind. Anything softer splits under a loaded cart.',
        progress: 'Two larch planks for Jory.',
        report: 'Sleepers cut. Now the line is only as good as the yard it runs out of.',
      },
    },
    {
      key: 'line_yard',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: clear the yard',
      ask: 'Something big runs the rails in the Switchyard and no cart gets past it. Stop it, with a blade or with the old brake line, and the way to the lost line is open.',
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
        accepted: 'Mind the rails when the bell rings. It means something is coming.',
        progress: 'Stop Clatterjaw in the Switchyard.',
        report: 'Quiet down there at last. The lost line is the one the map runs off. Ride it.',
      },
    },
    {
      key: 'line_terminus',
      row: 't4',
      giver: 'npc.jory',
      title: 'Line: the end of it',
      ask: 'Take a cart down the lost line and see where it stops. There was a platform at the end, the old men said, and a strongbox the company never came back for.',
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
        accepted: 'Set every switch right in one run, or the cart never finds the tunnel.',
        progress: 'Ride to the terminus and open its strongbox.',
        report: 'A whole line, and nobody knew. I will draw it on the board. This is yours.',
      },
    },
  ]),
  ...stages('thread.masters_anvil', [
    {
      key: 'anvil_ore',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: three ores',
      ask: "My master swore his last piece would be made from all three of the valley's ores. Bring me six iron ore, four cobalt ore and three deepiron ore, and I will start where he left off.",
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
        accepted: 'Iron from the shallow shafts, cobalt and deepiron from the deep ones.',
        progress: 'Six iron ore, four cobalt ore and three deepiron ore for Brannoc.',
        report: 'Good ore, all of it. Now it wants a heat no forge in town can give.',
      },
    },
    {
      key: 'anvil_heat',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: the heat',
      ask: 'He fired his best work with ember coal from the vents at the bottom of the old mines, three levels down. Dig me four pieces of it and I will have the heat he had.',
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
          "The old works have them, and Copperbottom's second shaft, and the first mine head. Take a good pick. The vents do not give it up easily.",
        progress: 'Dig four ember coal from the vents.',
        report:
          'Hot enough to finish it. But the piece was meant for his own anvil, and that is in the Forge of Ash.',
      },
    },
    {
      key: 'anvil_niche',
      row: 't5',
      giver: 'npc.brannoc',
      title: 'Anvil: his own anvil',
      ask: 'His anvil sits behind a door in the Forge of Ash that only opens for a Fine deepiron hammer. Get in, and open the box he kept beside it. Whatever he left in it, it is yours by right.',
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
        accepted: 'A Fine hammer. Nothing less, or the door stays shut.',
        progress: "Reach the master's anvil and open his box.",
        report: 'So it is finished. He would have liked you. Take this, from both of us.',
      },
    },
  ]),
];
