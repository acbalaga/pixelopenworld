import type { AuthoredRequest } from '../../../requests/authored';
import type { ThreadDef } from '../../../requests/types';
import { deliver, flag, KNOWN_ANVIL } from './shared';

/**
 * Ironvale's Threads (POW-M8-08 part C2, regions/04-ironvale section 10): longer jobs of about 45
 * minutes, told in stages. A stage is an authored request offered once the stage before it is
 * done; the last stage pays the most. The ledger counts the Thread, not its stages.
 *
 * Two of the five are here. t2 (The Fire in Number Nine), t4 (The Lost Line) and t5 (The Master's
 * Anvil) end in Number Nine, the Switchyard and the Forge of Ash, and arrive with those dungeons
 * (parts B1 and B2).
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
      ask: 'Settle it one of two ways. Strike a better bargain for us at the counters, so the Union can afford to redo the work. Or make a Fine deepiron shield and show the Oath what Union work looks like.',
      ways: [
        {
          id: 'deal',
          label: 'Win three better prices at a counter',
          steps: [{ kind: 'perform', action: 'haggle', count: 3 }],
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
        progress: 'Three better prices won, or a Fine deepiron shield.',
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
];
